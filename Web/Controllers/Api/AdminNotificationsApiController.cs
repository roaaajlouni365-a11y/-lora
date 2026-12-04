using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Controllers.Api;

public sealed class SendNotificationRequest
{
    /// <summary>All Customers, All Providers (Shop Owners), All Coordinators, Customer, Provider.</summary>
    public string? Audience { get; set; }
    public string? RecipientId { get; set; }
    public string? Type { get; set; }
    public string? Title { get; set; }
    public string? Message { get; set; }
    public string? ReferenceId { get; set; }
}

/// <summary>Admin "Send notification": writes real notifications for the chosen accounts (they appear in their bell).</summary>
[Route("{areaPrefix:regex(^Admin$)}/api/notifications")]
public sealed class AdminNotificationsApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery,
    AppDbContext db, NotificationService notifications) : AreaApiController(accounts, sync, antiforgery)
{
    [HttpPost("send")]
    public async Task<IActionResult> Send([FromBody] SendNotificationRequest request)
    {
        var admin = await CurrentUserAsync();
        if (admin == null || admin.AppRole != AppRoles.Admin) return Unauthorized();
        var title = request.Title?.Trim();
        var message = request.Message?.Trim();
        if (string.IsNullOrEmpty(title) || title.Length > 180) return Ok(new { ok = false, message = "Enter a title (up to 180 characters)." });
        if (string.IsNullOrEmpty(message) || message.Length > 1000) return Ok(new { ok = false, message = "Enter a message (up to 1000 characters)." });

        var people = db.Users.AsNoTracking().Where(u => u.DeletedAt == null && u.AccountAccessStatus == "Active");
        people = request.Audience switch
        {
            "All Customers" => people.Where(u => u.AppRole == AppRoles.Customer),
            "All Providers" => people.Where(u => u.AppRole == AppRoles.ShopOwner),
            "All Coordinators" => people.Where(u => u.AppRole == AppRoles.EventCoordinator),
            "Customer" => people.Where(u => u.Id == request.RecipientId && u.AppRole == AppRoles.Customer),
            "Provider" => people.Where(u => u.Id == request.RecipientId && (u.AppRole == AppRoles.ShopOwner || u.AppRole == AppRoles.EventCoordinator)),
            _ => people.Where(_ => false)
        };
        var recipients = await people.Select(u => new { u.Id, u.AppRole }).ToListAsync();
        if (recipients.Count == 0) return Ok(new { ok = false, message = "No active account matches this audience." });

        var kind = request.Type is "Order" or "Booking" or "Payment" or "Provider" ? request.Type.ToUpperInvariant() : "SYSTEM";
        var batch = Guid.NewGuid().ToString("N");
        foreach (var r in recipients)
            await notifications.NotifyAsync(r.Id, r.AppRole, "ADMIN_" + kind, title, message, request.ReferenceId?.Trim() is { Length: > 0 and <= 64 } refId ? refId : null, $"admin-msg:{batch}");
        db.AuditLogs.Add(new AuditLog { Type = "ADMIN_NOTIFY", ActorId = admin.Id, EntityType = "Notification", EntityId = batch, DataJson = System.Text.Json.JsonSerializer.Serialize(new { request.Audience, count = recipients.Count, title }) });
        await db.SaveChangesAsync();
        return Ok(new { ok = true, count = recipients.Count, message = recipients.Count == 1 ? "Notification sent." : $"Notification sent to {recipients.Count} accounts." });
    }
}
