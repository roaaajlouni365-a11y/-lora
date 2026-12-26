using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

// =====================================================================================================
// eb.subscriptionPlans: SubscriptionPlans + SubscriptionPlanFeatures. Everyone reads active plans;
// only an Admin can create or edit plans (price, duration, features, status).
// =====================================================================================================
public sealed class SubscriptionPlansSync : ISyncHandler
{
    public string Key => "eb.subscriptionPlans";

    static JsonObject Project(SubscriptionPlan p) => new()
    {
        ["id"] = p.PlanKey, ["name"] = p.Name, ["audience"] = p.Audience, ["price"] = p.Price, ["currency"] = p.Currency,
        ["durationDays"] = (int)p.DurationDays, ["description"] = p.Description, ["status"] = p.Status, ["sortOrder"] = p.SortOrder,
        ["benefits"] = new JsonArray(p.Features.OrderBy(f => f.SortOrder).Select(f => (JsonNode)f.Text!).ToArray()),
        ["updatedAt"] = Json.Iso(p.UpdatedAt)
    };

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        var q = ctx.Db.SubscriptionPlans.AsNoTracking().Include(p => p.Features).AsQueryable();
        if (!ctx.IsAdmin) q = q.Where(p => p.Status == "Active");
        return Json.ToArray((await q.OrderBy(p => p.SortOrder).ToListAsync()).Select(Project));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.IsAdmin) return; // pages of other roles may write the list back unchanged; they can't edit plans
        var db = ctx.Db;
        var plans = await db.SubscriptionPlans.Include(p => p.Features).ToDictionaryAsync(p => p.PlanKey);
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 40);
            if (string.IsNullOrWhiteSpace(id)) continue;
            var name = o.Str("name", 100);
            var price = o.Dec("price");
            var days = o.Int("durationDays");
            var status = o.Str("status", 12) ?? "Active";
            var audience = o.Str("audience", 16) ?? "Provider";
            SyncHelpers.Require(!string.IsNullOrWhiteSpace(name), "Every plan needs a name.");
            SyncHelpers.Require(price is >= 0 and <= 10000, "Plan prices must be between 0 and 10000 JOD.");
            SyncHelpers.Require(days is >= 1 and <= 3660, "Plan duration must be between 1 and 3660 days.");
            SyncHelpers.Require(status is "Active" or "Inactive" or "Archived", "Plan status must be Active, Inactive or Archived.");
            SyncHelpers.Require(audience is "Provider" or "Customer", "Plan audience must be Provider or Customer.");
            if (!plans.TryGetValue(id, out var plan))
            {
                plan = new SubscriptionPlan { PlanKey = id };
                db.SubscriptionPlans.Add(plan);
                plans[id] = plan;
            }
            plan.Name = name!; plan.Price = price!.Value; plan.DurationDays = (short)days!.Value; plan.Status = status; plan.Audience = audience;
            plan.Currency = "JOD"; plan.Description = o.Str("description", 300); plan.SortOrder = o.Int("sortOrder") ?? plan.SortOrder; plan.UpdatedAt = DateTime.UtcNow;
            var benefits = (o["benefits"] as JsonArray ?? []).Select(b => b?.GetValueKind() == System.Text.Json.JsonValueKind.String ? b.GetValue<string>().Trim() : null)
                .Where(b => !string.IsNullOrEmpty(b)).Take(20).ToList();
            db.SubscriptionPlanFeatures.RemoveRange(plan.Features);
            plan.Features = benefits.Select((t, i) => new SubscriptionPlanFeature { PlanKey = id, Text = t!.Length > 160 ? t[..160] : t, SortOrder = i }).ToList();
        }
        // Plans are never deleted (subscriptions refer to them); removing one from the list archives it.
        var kept = incoming.Objects().Select(o => o.Str("id", 40)).Where(i => i != null).ToHashSet();
        foreach (var p in plans.Values.Where(p => !kept.Contains(p.PlanKey) && p.Status != "Archived")) { p.Status = "Archived"; p.UpdatedAt = DateTime.UtcNow; }
    }
}

// =====================================================================================================
// shopSubscriptions / coordinatorSubscriptions: ProviderSubscriptions (owner's own; Admin sees all).
// Status, dates and payment are set only by the server after Stripe confirms; owners may change auto-renew.
// =====================================================================================================
public sealed class ProviderSubscriptionsSync(string key, string role) : ISyncHandler
{
    public string Key => key;

    public static JsonObject Project(ProviderSubscription s, Payment? pay)
    {
        var o = new JsonObject
        {
            ["id"] = s.ClientId, ["ownerId"] = s.ProviderId, ["providerId"] = s.Provider.ProviderProfile?.ProviderKey ?? s.ProviderId,
            ["providerRole"] = s.Provider.AppRole, ["providerName"] = s.Provider.ProviderProfile?.BusinessName ?? s.Provider.Name,
            ["planId"] = s.PlanKey, ["planName"] = s.Plan.Name, ["plan"] = s.Plan.Name,
            ["price"] = s.Amount, ["amount"] = s.Amount, ["currency"] = s.Plan.Currency,
            ["startAt"] = Json.Iso(s.StartsAt), ["startDate"] = Json.Iso(s.StartsAt), ["expiresAt"] = Json.Iso(s.EndsAt), ["endDate"] = Json.Iso(s.EndsAt),
            ["status"] = s.Status == "Active" && s.EndsAt <= DateTime.UtcNow ? "Expired" : s.Status,
            ["paymentStatus"] = pay?.Status ?? "Unpaid", ["paymentId"] = pay?.ClientId, ["paymentReference"] = pay?.TransactionReference,
            ["autoRenew"] = s.AutoRenew, ["createdAt"] = Json.Iso(s.CreatedAt)
        };
        if (s.Provider.AppRole == AppRoles.ShopOwner) o["shopOwnerId"] = s.ProviderId;
        return o;
    }

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !(ctx.IsAdmin || ctx.Is(role))) return new JsonArray();
        var q = ctx.Db.ProviderSubscriptions.AsNoTracking().Include(s => s.Plan).Include(s => s.Provider).ThenInclude(p => p.ProviderProfile)
            .Where(s => s.Provider.AppRole == role && s.Status != "Failed");
        if (!ctx.IsAdmin) q = q.Where(s => s.ProviderId == ctx.UserId);
        var subs = await q.OrderBy(s => s.CreatedAt).ToListAsync();
        var ids = subs.Select(s => s.Id).ToList();
        var pays = await ctx.Db.Payments.AsNoTracking().Where(p => p.ProviderSubscriptionId != null && ids.Contains(p.ProviderSubscriptionId.Value))
            .OrderBy(p => p.CreatedAt).ToListAsync();
        return Json.ToArray(subs.Select(s => Project(s, pays.LastOrDefault(p => p.ProviderSubscriptionId == s.Id))));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !ctx.Is(role)) return;
        var mine = await ctx.Db.ProviderSubscriptions.Where(s => s.ProviderId == ctx.UserId).ToDictionaryAsync(s => s.ClientId);
        foreach (var o in incoming.Objects())
            if (o.Str("id", 64) is { } id && mine.TryGetValue(id, out var s)) s.AutoRenew = o.Bool("autoRenew");
    }
}

// =====================================================================================================
// customerSubscription: CustomerSubscriptions of the signed-in customer (Admin sees all).
// =====================================================================================================
public sealed class CustomerSubscriptionSync : ISyncHandler
{
    public string Key => "customerSubscription";

    public static JsonObject Project(CustomerSubscription s) => new()
    {
        ["id"] = s.ClientId, ["customerId"] = s.CustomerId, ["customerName"] = s.Customer.Name,
        ["plan"] = s.PlanKey == "plus" ? "Plus" : s.Plan.Name, ["planId"] = s.PlanKey, ["planName"] = s.Plan.Name,
        ["billingCycle"] = s.Plan.DurationDays >= 365 ? "Yearly" : "Monthly", ["price"] = s.Price, ["currency"] = "JOD",
        ["status"] = s.Status == "Active" && s.EndsAt <= DateTime.UtcNow ? "Expired" : s.Status, ["paymentStatus"] = s.PaymentStatus,
        ["autoRenew"] = s.AutoRenew, ["startDate"] = Json.Iso(s.StartsAt), ["startedAt"] = Json.Iso(s.StartsAt), ["endDate"] = Json.Iso(s.EndsAt), ["renewalDate"] = Json.Iso(s.EndsAt), ["createdAt"] = Json.Iso(s.CreatedAt)
    };

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null) return new JsonArray();
        var q = ctx.Db.CustomerSubscriptions.AsNoTracking().Include(s => s.Plan).Include(s => s.Customer).Where(s => s.Status != "Failed");
        if (!ctx.IsAdmin) q = q.Where(s => s.CustomerId == ctx.UserId);
        return Json.ToArray((await q.OrderBy(s => s.CreatedAt).ToListAsync()).Select(Project));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !ctx.Is(AppRoles.Customer)) return;
        var mine = await ctx.Db.CustomerSubscriptions.Where(s => s.CustomerId == ctx.UserId).ToDictionaryAsync(s => s.ClientId);
        foreach (var o in incoming.Objects())
            if (o.Str("id", 64) is { } id && mine.TryGetValue(id, out var s)) s.AutoRenew = o.Bool("autoRenew");
    }
}

// =====================================================================================================
// eb.payments: Payments of the signed-in user (Admin sees all). Read-only: payments are created by the server.
// =====================================================================================================
public sealed class PaymentsSync : ISyncHandler
{
    public string Key => "eb.payments";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null) return new JsonArray();
        var q = ctx.Db.Payments.AsNoTracking().Include(p => p.PayerUser).Include(p => p.Order)
            .Include(p => p.ProviderSubscription).ThenInclude(s => s!.Plan).Include(p => p.CustomerSubscription).ThenInclude(s => s!.Plan).AsQueryable();
        if (!ctx.IsAdmin) q = q.Where(p => p.PayerUserId == ctx.UserId);
        var list = await q.OrderBy(p => p.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(p =>
        {
            var source = p.OrderId != null ? "Order" : p.BookingId != null ? "Booking" : "Subscription";
            var plan = p.ProviderSubscription?.Plan ?? p.CustomerSubscription?.Plan;
            return new JsonObject
            {
                ["id"] = p.ClientId, ["ownerId"] = p.PayerUserId, ["customerId"] = p.PayerUserId, ["customerName"] = p.PayerUser.Name,
                ["source"] = source, ["referenceId"] = p.Order?.ClientId ?? p.ProviderSubscription?.ClientId ?? p.CustomerSubscription?.ClientId,
                ["subscriptionId"] = p.ProviderSubscription?.ClientId ?? p.CustomerSubscription?.ClientId, ["planId"] = plan?.PlanKey,
                ["amount"] = p.Amount, ["currency"] = p.Currency,
                // The site's own price, so totals never add dollars to dinars.
                ["amountJod"] = p.Currency == "JOD" ? p.Amount : p.Order?.Total ?? p.ProviderSubscription?.Amount ?? p.CustomerSubscription?.Price, ["method"] = p.Provider == "Stripe" ? "Card (Stripe)" : p.Method,
                ["status"] = p.Status, ["transactionId"] = p.TransactionReference, ["failureReason"] = p.FailureReason,
                ["timestamp"] = Json.Iso(p.CreatedAt), ["confirmedAt"] = Json.Iso(p.PaidAt), ["demo"] = false
            };
        }));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask; // server-created only
}
