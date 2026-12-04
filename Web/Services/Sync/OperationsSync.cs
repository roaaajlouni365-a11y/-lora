using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>Helpers for list keys backed by one table: upsert by client id inside the caller's scope,
/// and delete the scoped rows the page removed from its list.</summary>
static class ListSync
{
    public static async Task ApplyAsync<T>(DbSet<T> set, IQueryable<T> scoped, JsonArray incoming, Func<T, string> idOf,
        Func<string, T> create, Action<T, JsonObject, bool> map, bool allowDelete = true, Action<T>? beforeDelete = null) where T : class
    {
        var rows = await scoped.ToListAsync();
        var byId = rows.ToDictionary(idOf);
        var seen = new HashSet<string>();
        foreach (var o in incoming.Objects())
        {
            if (o.Bool("isDemo") || o.Bool("demo")) continue;
            var id = o.Str("id", 64);
            if (string.IsNullOrWhiteSpace(id) || !seen.Add(id)) continue;
            if (byId.TryGetValue(id, out var row)) map(row, o, false);
            else
            {
                row = create(id);
                map(row, o, true);
                set.Add(row);
            }
        }
        if (allowDelete) foreach (var r in rows.Where(r => !seen.Contains(idOf(r)))) { beforeDelete?.Invoke(r); set.Remove(r); }
    }

    public static string Clean(string? s, int max, string fallback = "") =>
        string.IsNullOrWhiteSpace(s) ? fallback : (s.Trim().Length > max ? s.Trim()[..max] : s.Trim());

    public static string OneOf(string? value, string fallback, params string[] allowed) =>
        allowed.FirstOrDefault(a => string.Equals(a, value?.Trim(), StringComparison.OrdinalIgnoreCase)) ?? fallback;

    public static decimal Money(decimal? v, decimal max = 1_000_000) => Math.Clamp(Math.Round(v ?? 0, 2), 0, max);
    public static string? Day(DateTime? d) => d?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}

// =====================================================================================================
// adminCoupons (platform, OwnerId null) and shopOwnerCoupons (the signed-in shop's own coupons).
// =====================================================================================================
public sealed class CouponsSync(string key, bool platform) : ISyncHandler
{
    public string Key => key;
    static readonly string[] Statuses = ["Active", "Inactive", "Scheduled", "Expired", "Disabled", "Paused"];

    bool Allowed(SyncContext ctx) => platform ? ctx.IsAdmin : ctx.Is(AppRoles.ShopOwner) || ctx.IsAdmin;
    IQueryable<Coupon> Scope(SyncContext ctx) => platform ? ctx.Db.Coupons.Where(c => c.OwnerId == null)
        : ctx.IsAdmin ? ctx.Db.Coupons.Where(c => c.OwnerId != null) : ctx.Db.Coupons.Where(c => c.OwnerId == ctx.UserId);

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !Allowed(ctx)) return new JsonArray();
        var list = await Scope(ctx).AsNoTracking().OrderByDescending(c => c.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(c => new JsonObject
        {
            ["id"] = c.ClientId, ["ownerId"] = c.OwnerId, ["code"] = c.Code, ["name"] = c.Name, ["type"] = c.Type,
            ["value"] = c.Value, ["discountValue"] = c.Value, ["targetType"] = c.TargetType, ["targetName"] = c.TargetName,
            ["minimumOrder"] = c.MinimumOrder, ["usageLimit"] = c.UsageLimit, ["used"] = c.UsedCount, ["usedCount"] = c.UsedCount,
            ["perCustomerLimit"] = c.PerCustomerLimit, ["startDate"] = ListSync.Day(c.StartDate), ["endDate"] = ListSync.Day(c.EndDate),
            ["status"] = c.Status, ["description"] = c.Description, ["createdAt"] = Json.Iso(c.CreatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !(platform ? ctx.IsAdmin : ctx.Is(AppRoles.ShopOwner))) return;
        var codes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        await ListSync.ApplyAsync(ctx.Db.Coupons, Scope(ctx), incoming, c => c.ClientId,
            id => new Coupon { ClientId = id, OwnerId = platform ? null : ctx.UserId },
            (c, o, _) =>
            {
                var code = ListSync.Clean(o.Str("code", 40), 40).ToUpperInvariant();
                SyncHelpers.Require(code.Length >= 3, "Every coupon needs a code of at least 3 characters.");
                SyncHelpers.Require(codes.Add(code), $"The coupon code {code} is used twice.");
                var type = ListSync.OneOf(o.Str("type", 16), "Percentage", "Percentage", "Fixed", "Fixed Amount");
                var value = ListSync.Money(o.Dec("value") ?? o.Dec("discountValue"));
                SyncHelpers.Require(value > 0 && (type != "Percentage" || value <= 100), "Coupon values must be above 0 (percentages up to 100).");
                var start = o.Date("startDate"); var end = o.Date("endDate");
                SyncHelpers.Require(start == null || end == null || end >= start, "A coupon can't end before it starts.");
                c.Code = code; c.Name = o.Str("name", 120); c.Type = type; c.Value = value;
                c.TargetType = o.Str("targetType", 24); c.TargetName = o.Str("targetName", 160);
                c.MinimumOrder = o.Dec("minimumOrder") is { } m ? ListSync.Money(m) : null;
                c.UsageLimit = o.Int("usageLimit") is { } u && u > 0 ? u : null;
                c.UsedCount = Math.Max(0, o.Int("usedCount") ?? o.Int("used") ?? c.UsedCount);
                c.PerCustomerLimit = o.Int("perCustomerLimit") is { } p && p > 0 ? p : null;
                c.StartDate = start; c.EndDate = end;
                c.Status = ListSync.OneOf(o.Str("status", 16), "Active", Statuses);
                c.Description = o.Str("description", 500); c.UpdatedAt = DateTime.UtcNow;
            });
    }
}

// =====================================================================================================
// adminPromotions (platform) and shopOwnerPromotions (own).
// =====================================================================================================
public sealed class PromotionsSync(string key, bool platform) : ISyncHandler
{
    public string Key => key;
    static readonly string[] Statuses = ["Active", "Inactive", "Scheduled", "Expired", "Paused", "Draft"];

    IQueryable<Promotion> Scope(SyncContext ctx) => platform ? ctx.Db.Promotions.Where(c => c.OwnerId == null)
        : ctx.IsAdmin ? ctx.Db.Promotions.Where(c => c.OwnerId != null) : ctx.Db.Promotions.Where(c => c.OwnerId == ctx.UserId);

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !(platform ? ctx.IsAdmin : ctx.Is(AppRoles.ShopOwner) || ctx.IsAdmin)) return new JsonArray();
        var list = await Scope(ctx).AsNoTracking().OrderByDescending(c => c.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(p => new JsonObject
        {
            ["id"] = p.ClientId, ["ownerId"] = p.OwnerId, ["name"] = p.Name, ["type"] = p.Type, ["value"] = p.Value, ["discountValue"] = p.Value,
            ["targetType"] = p.TargetType, ["target"] = p.TargetName ?? p.TargetType, ["targetName"] = p.TargetName,
            ["startDate"] = ListSync.Day(p.StartDate), ["endDate"] = ListSync.Day(p.EndDate), ["usageLimit"] = p.UsageLimit, ["usedCount"] = p.UsedCount,
            ["status"] = p.Status, ["description"] = p.Description, ["createdAt"] = Json.Iso(p.CreatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !(platform ? ctx.IsAdmin : ctx.Is(AppRoles.ShopOwner))) return;
        await ListSync.ApplyAsync(ctx.Db.Promotions, Scope(ctx), incoming, p => p.ClientId,
            id => new Promotion { ClientId = id, OwnerId = platform ? null : ctx.UserId },
            (p, o, _) =>
            {
                var name = ListSync.Clean(o.Str("name", 120), 120);
                SyncHelpers.Require(name.Length > 0, "Every promotion needs a name.");
                var type = ListSync.OneOf(o.Str("type", 16), "Percentage", "Percentage", "Fixed", "Fixed Amount", "Free Delivery", "Buy X Get Y");
                var value = ListSync.Money(o.Dec("value") ?? o.Dec("discountValue"));
                SyncHelpers.Require(type != "Percentage" || value <= 100, "Percentage promotions can be at most 100%.");
                var start = o.Date("startDate"); var end = o.Date("endDate");
                SyncHelpers.Require(start == null || end == null || end >= start, "A promotion can't end before it starts.");
                p.Name = name; p.Type = type; p.Value = value;
                p.TargetType = o.Str("targetType", 24); p.TargetName = o.Str("targetName", 160) ?? o.Str("target", 160);
                p.StartDate = start; p.EndDate = end;
                p.UsageLimit = o.Int("usageLimit") is { } u && u > 0 ? u : null; p.UsedCount = Math.Max(0, o.Int("usedCount") ?? p.UsedCount);
                p.Status = ListSync.OneOf(o.Str("status", 16), "Active", Statuses); p.Description = o.Str("description", 500); p.UpdatedAt = DateTime.UtcNow;
            });
    }
}

// =====================================================================================================
// adminComplaints (Admin only).
// =====================================================================================================
public sealed class ComplaintsSync : ISyncHandler
{
    public string Key => "adminComplaints";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.IsAdmin) return new JsonArray();
        var list = await ctx.Db.Complaints.AsNoTracking().OrderByDescending(c => c.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(c => new JsonObject
        {
            ["id"] = c.ClientId, ["customerId"] = c.CustomerId, ["customerName"] = c.CustomerName, ["type"] = c.Type, ["referenceId"] = c.ReferenceId,
            ["providerId"] = c.ProviderId, ["providerName"] = c.ProviderName, ["subject"] = c.Subject, ["message"] = c.Message,
            ["priority"] = c.Priority, ["status"] = c.Status, ["resolutionNote"] = c.ResolutionNote, ["createdAt"] = Json.Iso(c.CreatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.IsAdmin) return;
        var db = ctx.Db;
        var users = await db.Users.AsNoTracking().Select(u => u.Id).ToListAsync();
        await ListSync.ApplyAsync(db.Complaints, db.Complaints, incoming, c => c.ClientId, id => new Complaint { ClientId = id },
            (c, o, isNew) =>
            {
                var subject = ListSync.Clean(o.Str("subject", 180), 180);
                SyncHelpers.Require(subject.Length > 0, "Every complaint needs a subject.");
                var cust = o.Str("customerId", 450); var prov = o.Str("providerId", 450);
                c.CustomerId = cust != null && users.Contains(cust) ? cust : null; c.CustomerName = o.Str("customerName", 160);
                c.ProviderId = prov != null && users.Contains(prov) ? prov : null; c.ProviderName = o.Str("providerName", 160);
                c.Type = ListSync.Clean(o.Str("type", 24), 24, "General"); c.ReferenceId = o.Str("referenceId", 64);
                c.Subject = subject; c.Message = ListSync.Clean(o.Str("message", 4000), 4000);
                c.Priority = ListSync.OneOf(o.Str("priority", 12), "Medium", "Low", "Medium", "High", "Urgent");
                c.Status = ListSync.OneOf(o.Str("status", 16), "Open", "Open", "In Progress", "Resolved", "Closed", "Rejected");
                c.ResolutionNote = o.Str("resolutionNote", 2000); c.UpdatedAt = DateTime.UtcNow;
            });
    }
}

// =====================================================================================================
// adminReturnsRefunds (Admin, all) and shopOwnerReturnsRefunds (the shop's own requests).
// =====================================================================================================
public sealed class ReturnsSync(string key, bool admin) : ISyncHandler
{
    public string Key => key;
    static readonly string[] Statuses = ["Pending", "Approved", "Rejected", "Refunded", "Completed", "In Review", "Received"];

    IQueryable<ReturnRequest> Scope(SyncContext ctx) => ctx.IsAdmin ? ctx.Db.ReturnRequests : ctx.Db.ReturnRequests.Where(r => r.ShopOwnerId == ctx.UserId);

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !(ctx.IsAdmin || (!admin && ctx.Is(AppRoles.ShopOwner)))) return new JsonArray();
        var list = await Scope(ctx).AsNoTracking().OrderByDescending(r => r.RequestedAt).ToListAsync();
        return Json.ToArray(list.Select(r => new JsonObject
        {
            ["id"] = r.ClientId, ["orderId"] = r.OrderReference, ["shopOwnerId"] = r.ShopOwnerId, ["customerId"] = r.CustomerId, ["customerName"] = r.CustomerName,
            ["phone"] = r.Phone, ["productId"] = r.ProductReference, ["productName"] = r.ProductName, ["product"] = r.ProductName, ["type"] = r.Type,
            ["reason"] = r.Reason, ["requestedAmount"] = r.RequestedAmount, ["amount"] = r.RequestedAmount, ["refundAmount"] = r.RefundAmount,
            ["status"] = r.Status, ["adminNote"] = r.AdminNote, ["shopNote"] = r.ShopNote,
            ["requestedAt"] = Json.Iso(r.RequestedAt), ["date"] = ListSync.Day(r.RequestedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        var isAdmin = admin && ctx.IsAdmin;
        if (ctx.User == null || !(isAdmin || (!admin && ctx.Is(AppRoles.ShopOwner)))) return;
        var db = ctx.Db;
        await ListSync.ApplyAsync(db.ReturnRequests, Scope(ctx), incoming, r => r.ClientId,
            id => new ReturnRequest { ClientId = id, ShopOwnerId = isAdmin ? null : ctx.UserId },
            (r, o, isNew) =>
            {
                r.Status = ListSync.OneOf(o.Str("status", 16), "Pending", Statuses);
                if (isAdmin) { r.AdminNote = o.Str("adminNote", 1000); r.RefundAmount = o.Dec("refundAmount") is { } ra ? ListSync.Money(ra) : r.RefundAmount; }
                else r.ShopNote = o.Str("shopNote", 1000);
                if (!isNew && !isAdmin) { r.UpdatedAt = DateTime.UtcNow; return; } // shops update the decision only
                r.OrderReference = o.Str("orderId", 64); r.CustomerName = o.Str("customerName", 160); r.Phone = o.Str("phone", 40);
                r.ProductReference = o.Str("productId", 64); r.ProductName = o.Str("productName", 180) ?? o.Str("product", 180);
                r.Type = ListSync.Clean(o.Str("type", 24), 24, "Return"); r.Reason = o.Str("reason", 1000);
                r.RequestedAmount = (o.Dec("requestedAmount") ?? o.Dec("amount")) is { } a ? ListSync.Money(a) : null;
                r.UpdatedAt = DateTime.UtcNow;
            }, allowDelete: isAdmin);
        // Link to the real order when the reference matches one.
        foreach (var r in db.ChangeTracker.Entries<ReturnRequest>().Select(e => e.Entity).Where(r => r.OrderId == null && r.OrderReference != null))
        {
            var order = await db.Orders.Where(x => x.ClientId == r.OrderReference || x.OrderNumber == r.OrderReference).Select(x => new { x.Id, x.CustomerId }).FirstOrDefaultAsync();
            if (order != null) { r.OrderId = order.Id; r.CustomerId ??= order.CustomerId; }
        }
    }
}

// =====================================================================================================
// adminPayouts (Admin records/updates payouts) and shopPayouts (a shop sees its payouts and can request one).
// =====================================================================================================
public sealed class PayoutsSync(string key, bool admin) : ISyncHandler
{
    public string Key => key;
    static readonly string[] Statuses = ["Pending", "Processing", "Paid", "Completed", "Failed", "Rejected", "Cancelled"];

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !(ctx.IsAdmin || (!admin && ctx.Is(AppRoles.ShopOwner)))) return new JsonArray();
        var q = ctx.Db.Payouts.AsNoTracking().Include(p => p.Provider).ThenInclude(u => u.ProviderProfile).AsQueryable();
        if (!ctx.IsAdmin) q = q.Where(p => p.ProviderId == ctx.UserId);
        var list = await q.OrderByDescending(p => p.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(p => new JsonObject
        {
            ["id"] = p.ClientId, ["providerId"] = Lookup.ProviderKey(p.Provider), ["shopOwnerId"] = p.ProviderId, ["providerName"] = Lookup.ProviderName(p.Provider),
            ["grossAmount"] = p.GrossAmount, ["amount"] = p.NetAmount, ["commissionRate"] = p.CommissionRate, ["commissionAmount"] = p.CommissionAmount,
            ["netAmount"] = p.NetAmount, ["currency"] = p.Currency, ["method"] = p.Method, ["status"] = p.Status, ["reference"] = p.Reference,
            ["note"] = p.Note, ["adminNote"] = p.AdminNote, ["createdAt"] = Json.Iso(p.CreatedAt), ["updatedAt"] = Json.Iso(p.UpdatedAt), ["processedAt"] = Json.Iso(p.ProcessedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        var isAdmin = admin && ctx.IsAdmin;
        if (ctx.User == null || !(isAdmin || (!admin && ctx.Is(AppRoles.ShopOwner)))) return;
        var db = ctx.Db;
        var scoped = isAdmin ? db.Payouts : db.Payouts.Where(p => p.ProviderId == ctx.UserId);
        var providers = new Dictionary<string, string?>();
        foreach (var o in incoming.Objects())
        {
            var pid = o.Str("providerId", 450) ?? o.Str("shopOwnerId", 450);
            if (isAdmin && pid != null && !providers.ContainsKey(pid)) providers[pid] = (await Lookup.ProviderAsync(db, pid))?.Id;
        }
        await ListSync.ApplyAsync(db.Payouts, scoped, incoming, p => p.ClientId,
            id => new Payout { ClientId = id, ProviderId = ctx.UserId! },
            (p, o, isNew) =>
            {
                if (isAdmin)
                {
                    var pid = o.Str("providerId", 450) ?? o.Str("shopOwnerId", 450);
                    var real = pid != null && providers.TryGetValue(pid, out var r) ? r : null;
                    SyncHelpers.Require(real != null || !isNew, "Choose a real provider for this payout.");
                    if (real != null) p.ProviderId = real;
                    var gross = ListSync.Money(o.Dec("grossAmount") ?? o.Dec("amount"));
                    var rate = Math.Clamp(o.Dec("commissionRate") ?? 0, 0, 100);
                    p.GrossAmount = gross; p.CommissionRate = rate;
                    p.CommissionAmount = Math.Round(gross * rate / 100, 2); p.NetAmount = gross - p.CommissionAmount;
                    var status = ListSync.OneOf(o.Str("status", 16), "Pending", Statuses);
                    if (status is "Paid" or "Completed" && p.Status is not ("Paid" or "Completed")) p.ProcessedAt = DateTime.UtcNow;
                    p.Status = status; p.Method = o.Str("method", 40); p.Reference = o.Str("reference", 100);
                    p.Note = o.Str("note", 1000); p.AdminNote = o.Str("adminNote", 1000);
                }
                else
                {
                    // Shops can request a payout and cancel a pending one; Admin decides the rest.
                    if (isNew)
                    {
                        var amount = ListSync.Money(o.Dec("amount"));
                        SyncHelpers.Require(amount > 0, "Enter a payout amount above 0.");
                        p.GrossAmount = amount; p.NetAmount = amount; p.Status = "Pending"; p.Note = o.Str("note", 1000);
                    }
                    else if (p.Status == "Pending" && o.Str("status", 16) == "Cancelled") p.Status = "Cancelled";
                }
                p.UpdatedAt = DateTime.UtcNow;
            }, allowDelete: isAdmin);
    }
}

// =====================================================================================================
// adminRoles + permissions (Admin only).
// =====================================================================================================
public sealed class AdminRolesSync : ISyncHandler
{
    public string Key => "adminRoles";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.IsAdmin) return new JsonArray();
        var admins = await ctx.Db.Users.CountAsync(u => u.AppRole == AppRoles.Admin && u.DeletedAt == null);
        var list = await ctx.Db.AdminRoles.AsNoTracking().Include(r => r.Permissions).OrderBy(r => r.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(r => new JsonObject
        {
            ["id"] = r.ClientId, ["name"] = r.Name, ["description"] = r.Description, ["accessLevel"] = r.AccessLevel, ["systemRole"] = r.SystemRole,
            ["permissions"] = new JsonArray(r.Permissions.Select(p => (JsonNode)p.Permission!).ToArray()),
            // Every admin account currently has full access, so they all count under the system role.
            ["userCount"] = r.SystemRole ? admins : 0, ["createdAt"] = Json.Iso(r.CreatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.IsAdmin) return;
        var db = ctx.Db;
        await ListSync.ApplyAsync(db.AdminRoles, db.AdminRoles.Include(r => r.Permissions), incoming, r => r.ClientId,
            id => new AdminRole { ClientId = id },
            (r, o, isNew) =>
            {
                var name = ListSync.Clean(o.Str("name", 80), 80);
                SyncHelpers.Require(name.Length > 0, "Every role needs a name.");
                r.Name = name; r.Description = o.Str("description", 300); r.AccessLevel = ListSync.Clean(o.Str("accessLevel", 24), 24, "Limited");
                if (isNew) r.SystemRole = false; // system roles can't be created from the page
                var perms = (o["permissions"] as JsonArray ?? []).Select(p => p?.GetValueKind() == JsonValueKind.String ? p.GetValue<string>().Trim() : null)
                    .Where(p => !string.IsNullOrEmpty(p) && p.Length <= 60).Distinct().ToList();
                db.AdminRolePermissions.RemoveRange(r.Permissions);
                r.Permissions = perms.Select(p => new AdminRolePermission { Permission = p! }).ToList();
            }, beforeDelete: r => { if (!r.SystemRole) db.AdminRolePermissions.RemoveRange(r.Permissions); });
        // System roles can't be deleted.
        foreach (var e in db.ChangeTracker.Entries<AdminRole>().Where(e => e.State == EntityState.Deleted && e.Entity.SystemRole)) e.State = EntityState.Unchanged;
    }
}

// =====================================================================================================
// adminSettings: general / business / notifications / system sections as typed PlatformSettings rows.
// adminContent: hero / about / policies fields as PlatformSettings + HomepageSections + FaqItems tables.
// =====================================================================================================
static class SettingValues
{
    public static JsonNode? ToNode(PlatformSetting s) => s.Kind switch
    {
        "Boolean" => JsonValue.Create(s.Value == "true"),
        "Number" => decimal.TryParse(s.Value, NumberStyles.Any, CultureInfo.InvariantCulture, out var d) ? JsonValue.Create(d) : null,
        _ => s.Value
    };

    public static (string kind, string? value)? FromNode(JsonNode? n) => n?.GetValueKind() switch
    {
        JsonValueKind.True => ("Boolean", "true"),
        JsonValueKind.False => ("Boolean", "false"),
        JsonValueKind.Number => ("Number", n!.GetValue<decimal>().ToString(CultureInfo.InvariantCulture)),
        JsonValueKind.String => ("String", n!.GetValue<string>() is var s && s.Length > 4000 ? s[..4000] : n.GetValue<string>()),
        JsonValueKind.Null => ("String", null),
        _ => null // nested objects/arrays are not stored as text
    };

    public static async Task<JsonObject> SectionsAsync(AppDbContext db, string prefix, string[] sections)
    {
        var rows = await db.PlatformSettings.AsNoTracking().Where(s => s.Section.StartsWith(prefix)).ToListAsync();
        var o = new JsonObject();
        foreach (var section in sections)
        {
            var part = new JsonObject();
            foreach (var r in rows.Where(r => r.Section == prefix + section).OrderBy(r => r.Id)) part[r.Key] = ToNode(r);
            o[section] = part;
        }
        if (rows.Count > 0) o["updatedAt"] = Json.Iso(rows.Max(r => r.UpdatedAt));
        return o;
    }

    public static async Task SaveSectionsAsync(AppDbContext db, string prefix, string[] sections, JsonObject incoming)
    {
        var rows = await db.PlatformSettings.Where(s => s.Section.StartsWith(prefix)).ToListAsync();
        foreach (var section in sections)
        {
            if (incoming[section] is not JsonObject part) continue;
            foreach (var (k, v) in part)
            {
                if (k.Length > 60 || FromNode(v) is not { } val) continue;
                var row = rows.FirstOrDefault(r => r.Section == prefix + section && r.Key == k);
                if (row == null) { row = new PlatformSetting { Section = prefix + section, Key = k }; db.PlatformSettings.Add(row); rows.Add(row); }
                if (row.Kind != val.kind || row.Value != val.value) { row.Kind = val.kind; row.Value = val.value; row.UpdatedAt = DateTime.UtcNow; }
            }
        }
    }
}

public sealed class AdminSettingsSync : IObjectSyncHandler
{
    public string Key => "adminSettings";
    static readonly string[] Sections = ["general", "business", "notifications", "system"];
    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key) => ctx.IsAdmin ? await SettingValues.SectionsAsync(ctx.Db, "", Sections) : new JsonObject();
    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
    public async Task ApplyObjectAsync(SyncContext ctx, string key, JsonObject incoming)
    {
        if (!ctx.IsAdmin) return;
        await SettingValues.SaveSectionsAsync(ctx.Db, "", Sections, incoming);
    }
}

public sealed class AdminContentSync : IObjectSyncHandler
{
    public string Key => "adminContent";
    static readonly string[] Sections = ["hero", "about", "policies"];

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.IsAdmin) return new JsonObject();
        var o = await SettingValues.SectionsAsync(ctx.Db, "content.", Sections);
        o["homepageSections"] = Json.ToArray((await ctx.Db.HomepageSections.AsNoTracking().OrderBy(s => s.SortOrder).ToListAsync()).Select(s => new JsonObject
        {
            ["id"] = s.ClientId, ["name"] = s.Name, ["heading"] = s.Heading, ["description"] = s.Description, ["visible"] = s.Visible
        }));
        o["faq"] = Json.ToArray((await ctx.Db.FaqItems.AsNoTracking().OrderBy(f => f.SortOrder).ToListAsync()).Select(f => new JsonObject
        {
            ["id"] = f.ClientId, ["question"] = f.Question, ["answer"] = f.Answer, ["published"] = f.Published
        }));
        return o;
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;

    public async Task ApplyObjectAsync(SyncContext ctx, string key, JsonObject incoming)
    {
        if (!ctx.IsAdmin) return;
        var db = ctx.Db;
        await SettingValues.SaveSectionsAsync(db, "content.", Sections, incoming);
        if (incoming["homepageSections"] is JsonArray sections)
        {
            var order = 0;
            await ListSync.ApplyAsync(db.HomepageSections, db.HomepageSections, sections, s => s.ClientId, id => new HomepageSection { ClientId = id },
                (s, o, _) => { s.Name = ListSync.Clean(o.Str("name", 80), 80, "Section"); s.Heading = o.Str("heading", 160); s.Description = o.Str("description", 600); s.Visible = o.Bool("visible"); s.SortOrder = order++; });
        }
        if (incoming["faq"] is JsonArray faq)
        {
            var order = 0;
            await ListSync.ApplyAsync(db.FaqItems, db.FaqItems, faq, f => f.ClientId, id => new FaqItem { ClientId = id },
                (f, o, _) =>
                {
                    var q = ListSync.Clean(o.Str("question", 300), 300);
                    SyncHelpers.Require(q.Length > 0, "Every FAQ entry needs a question.");
                    f.Question = q; f.Answer = ListSync.Clean(o.Str("answer", 2000), 2000); f.Published = o.Bool("published"); f.SortOrder = order++;
                });
        }
    }
}

// =====================================================================================================
// shopOwnerServicePackages (own) with features in their own table.
// =====================================================================================================
public sealed class ServicePackagesSync : ISyncHandler
{
    public string Key => "shopOwnerServicePackages";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !(ctx.Is(AppRoles.ShopOwner) || ctx.IsAdmin)) return new JsonArray();
        var q = ctx.Db.ServicePackages.AsNoTracking().Include(p => p.Features).AsQueryable();
        if (!ctx.IsAdmin) q = q.Where(p => p.OwnerId == ctx.UserId);
        var list = await q.OrderBy(p => p.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(p => new JsonObject
        {
            ["id"] = p.ClientId, ["ownerId"] = p.OwnerId, ["name"] = p.Name, ["price"] = p.Price, ["description"] = p.Description, ["status"] = p.Status,
            ["features"] = new JsonArray(p.Features.OrderBy(f => f.SortOrder).Select(f => (JsonNode)f.Text!).ToArray())
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !ctx.Is(AppRoles.ShopOwner)) return;
        var db = ctx.Db;
        await ListSync.ApplyAsync(db.ServicePackages, db.ServicePackages.Include(p => p.Features).Where(p => p.OwnerId == ctx.UserId), incoming, p => p.ClientId,
            id => new ServicePackage { ClientId = id, OwnerId = ctx.UserId! },
            (p, o, _) =>
            {
                var name = ListSync.Clean(o.Str("name", 120), 120);
                SyncHelpers.Require(name.Length > 0, "Every package needs a name.");
                p.Name = name; p.Price = ListSync.Money(o.Dec("price")); p.Description = o.Str("description", 1000);
                p.Status = ListSync.OneOf(o.Str("status", 16), "Active", "Active", "Inactive", "Draft"); p.UpdatedAt = DateTime.UtcNow;
                var feats = (o["features"] as JsonArray ?? []).Select(f => f?.GetValueKind() == JsonValueKind.String ? f.GetValue<string>().Trim() : null)
                    .Where(f => !string.IsNullOrEmpty(f)).Take(30).ToList();
                db.ServicePackageFeatures.RemoveRange(p.Features);
                p.Features = feats.Select((t, i) => new ServicePackageFeature { Text = t!.Length > 160 ? t[..160] : t, SortOrder = i }).ToList();
            }, beforeDelete: p => db.ServicePackageFeatures.RemoveRange(p.Features));
    }
}

// =====================================================================================================
// Support tickets: shopSupportTickets (Support), shopOwnerContactRequests (Contact), adminHelpTickets (Help).
// The requester sees and creates their own; Admin sees all channels and answers them.
// =====================================================================================================
public sealed class SupportTicketsSync(string key, string channel) : ISyncHandler
{
    public string Key => key;

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null) return new JsonArray();
        var q = ctx.Db.SupportTickets.AsNoTracking().Include(t => t.Requester).ThenInclude(u => u!.ProviderProfile).Where(t => t.Channel == channel);
        if (!ctx.IsAdmin) q = q.Where(t => t.RequesterId == ctx.UserId);
        var list = await q.OrderByDescending(t => t.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(t => new JsonObject
        {
            ["id"] = t.ClientId, ["providerId"] = t.Requester == null ? null : Lookup.ProviderKey(t.Requester), ["shopOwnerId"] = t.RequesterId,
            ["providerName"] = t.Requester == null ? t.Name : Lookup.ProviderName(t.Requester), ["name"] = t.Name ?? t.Requester?.Name, ["email"] = t.Email ?? t.Requester?.Email,
            ["submittedBy"] = t.Name ?? t.Requester?.Name, ["category"] = t.Category, ["type"] = t.Category, ["priority"] = t.Priority,
            ["subject"] = t.Subject, ["message"] = t.Message, ["status"] = t.Status, ["adminResponse"] = t.AdminResponse,
            ["createdAt"] = Json.Iso(t.CreatedAt), ["date"] = ListSync.Day(t.CreatedAt), ["updatedAt"] = Json.Iso(t.UpdatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null) return;
        var db = ctx.Db;
        var admin = ctx.IsAdmin;
        var scoped = admin ? db.SupportTickets.Where(t => t.Channel == channel) : db.SupportTickets.Where(t => t.Channel == channel && t.RequesterId == ctx.UserId);
        await ListSync.ApplyAsync(db.SupportTickets, scoped, incoming, t => t.ClientId,
            id => new SupportTicket { ClientId = id, Channel = channel, RequesterId = ctx.UserId, Name = ctx.User.Name, Email = ctx.User.Email },
            (t, o, isNew) =>
            {
                if (isNew || t.RequesterId == ctx.UserId)
                {
                    var subject = ListSync.Clean(o.Str("subject", 180), 180);
                    SyncHelpers.Require(subject.Length > 0, "Please add a subject.");
                    t.Subject = subject; t.Message = ListSync.Clean(o.Str("message", 4000), 4000);
                    t.Category = o.Str("category", 40) ?? o.Str("type", 40);
                    t.Priority = ListSync.OneOf(o.Str("priority", 12), "Medium", "Low", "Medium", "High", "Urgent");
                }
                if (admin) t.AdminResponse = o.Str("adminResponse", 2000);
                // The requester may close their own ticket; Admin may set any status.
                var status = ListSync.OneOf(o.Str("status", 16), t.Status, "Open", "In Progress", "Resolved", "Closed", "Pending");
                if (admin || status == "Closed" || isNew) t.Status = isNew && !admin ? "Open" : status;
                t.UpdatedAt = DateTime.UtcNow;
            }, allowDelete: admin);
    }
}

// =====================================================================================================
// shopOwnerSettings / customerSettings: the signed-in user's own preferences (typed key/value rows).
// Only known preference names are kept; anything like "password" is ignored.
// =====================================================================================================
public sealed class UserSettingsSync(string key, string role, string[] allowed) : ISyncHandler
{
    public string Key => key;

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !ctx.Is(role)) return new JsonArray();
        var rows = await ctx.Db.UserSettings.AsNoTracking().Where(s => s.UserId == ctx.UserId).ToListAsync();
        var o = new JsonObject();
        foreach (var r in rows.Where(r => allowed.Contains(r.Key)))
            o[r.Key] = r.Kind == "Boolean" ? JsonValue.Create(r.Value == "true") : r.Kind == "Number" && decimal.TryParse(r.Value, NumberStyles.Any, CultureInfo.InvariantCulture, out var d) ? JsonValue.Create(d) : r.Value;
        if (rows.Count > 0) o["updatedAt"] = Json.Iso(rows.Max(r => r.UpdatedAt));
        if (role == AppRoles.Customer) { o["customerId"] = ctx.UserId; o["customerEmail"] = ctx.User.Email; } else o["providerId"] = ctx.UserId;
        return rows.Count == 0 ? new JsonArray() : new JsonArray(o);
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray list)
    {
        if (ctx.User == null || !ctx.Is(role)) return;
        // The list holds one record per account; only the signed-in user's own record is saved.
        var owner = role == AppRoles.Customer ? "customerId" : "providerId";
        var incoming = list.Objects().LastOrDefault(o => o.Str(owner, 450) == ctx.UserId);
        if (incoming == null) return;
        var rows = await ctx.Db.UserSettings.Where(s => s.UserId == ctx.UserId).ToListAsync();
        foreach (var (k, v) in incoming)
        {
            if (!allowed.Contains(k) || SettingValues.FromNode(v) is not { } val) continue;
            var value = val.value is { Length: > 400 } s ? s[..400] : val.value;
            var row = rows.FirstOrDefault(r => r.Key == k);
            if (row == null) { row = new UserSetting { UserId = ctx.UserId!, Key = k }; ctx.Db.UserSettings.Add(row); rows.Add(row); }
            if (row.Kind != val.kind || row.Value != value) { row.Kind = val.kind; row.Value = value; row.UpdatedAt = DateTime.UtcNow; }
        }
    }
}

// =====================================================================================================
// adminProfile: the signed-in Admin's own account (ApplicationUser). Only name, phone and bio can change here.
// =====================================================================================================
public sealed class AdminProfileSync : IObjectSyncHandler
{
    public string Key => "adminProfile";

    public Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.IsAdmin) return Task.FromResult<JsonNode>(new JsonObject());
        var u = ctx.User!;
        return Task.FromResult<JsonNode>(new JsonObject
        {
            ["id"] = u.Id, ["name"] = u.Name, ["email"] = u.Email, ["phone"] = u.PhoneNumber ?? "", ["role"] = u.AppRole, ["bio"] = u.Bio ?? "",
            ["createdAt"] = Json.Iso(u.CreatedAt), ["permissionLevel"] = "Full Access", ["accountApprovalStatus"] = u.AccountApprovalStatus,
            ["accountAccessStatus"] = u.AccountAccessStatus
        });
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;

    public async Task ApplyObjectAsync(SyncContext ctx, string key, JsonObject incoming)
    {
        if (!ctx.IsAdmin) return;
        var u = await ctx.Db.Users.FirstAsync(x => x.Id == ctx.UserId);
        if (incoming.Str("name", 160) is { Length: > 0 } name) u.Name = name;
        if (incoming.Str("phone", 40) is { } phone) u.PhoneNumber = phone;
        if (incoming.Str("bio", 1200) is { } bio) u.Bio = bio;
    }
}
