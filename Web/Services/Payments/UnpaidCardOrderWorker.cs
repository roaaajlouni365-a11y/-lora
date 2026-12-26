using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Payments;

/// <summary>Cancels card orders that stay unpaid for 24 hours, so their stock is available again. It asks Stripe first and
/// never cancels an order that is paid. Without a configured gateway this can't be checked, so nothing is cancelled.</summary>
public sealed class UnpaidCardOrderWorker(IServiceScopeFactory scopes, IConfiguration config, ILogger<UnpaidCardOrderWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken token)
    {
        var every = TimeSpan.FromSeconds(Math.Max(1, config.GetValue("Orders:UnpaidCardCheckSeconds", 600)));
        try
        {
            while (true)
            {
                await Task.Delay(every, token);
                try { await CancelExpiredAsync(token); }
                catch (Exception ex) when (!token.IsCancellationRequested) { log.LogError(ex, "Unpaid card orders could not be checked"); }
            }
        }
        catch (OperationCanceledException) when (token.IsCancellationRequested) { }
    }

    async Task CancelExpiredAsync(CancellationToken token)
    {
        List<string> expired;
        using (var scope = scopes.CreateScope())
        {
            if (!scope.ServiceProvider.GetRequiredService<PaymentService>().CardEnabled) return;
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            DateTime before = DateTime.UtcNow.AddHours(-24), recent = DateTime.UtcNow.AddHours(-1);
            expired = await db.Orders.Where(o => o.PaymentMethod == PaymentService.CardMethod && o.PaymentStatus == "Unpaid" && o.Status == "Pending" && o.CreatedAt < before
                    && o.Fulfillments.All(f => f.Status == "Pending" || f.Status == "Rejected" || f.Status == "Cancelled")
                    && !db.Payments.Any(p => p.OrderId == o.Id && p.CreatedAt > recent)) // the customer may be paying now
                .OrderBy(o => o.Id).Select(o => o.ClientId).Take(50).ToListAsync(token);
        }
        foreach (var id in expired)
        {
            if (token.IsCancellationRequested) return;
            using var scope = scopes.CreateScope();
            var services = scope.ServiceProvider;
            var payments = services.GetRequiredService<PaymentService>();
            if (!await payments.CloseUnpaidAsync(id)) continue;
            var customer = await services.GetRequiredService<AppDbContext>().Orders.AsNoTracking().Where(o => o.ClientId == id).Select(o => o.Customer).SingleAsync(token);
            var result = await services.GetRequiredService<OrderService>().CancelAsync(customer, id, "Not paid within 24 hours");
            if (result.Ok) await payments.OrderClosedAsync(id);
            else log.LogWarning("Unpaid card order {Order} was not cancelled: {Reason}", id, result.Message);
        }
    }
}
