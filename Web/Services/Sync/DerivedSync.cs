using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

// =====================================================================================================
// Retired keys: old copies of data that now lives in real tables under another key (adminOrders mirrors
// eb.orders, shopOwnerProducts mirrors shopProducts, ...). The pages already merge the real key with these,
// so they return nothing and writes are ignored. Nothing is stored as JSON for them any more.
// =====================================================================================================
public sealed class RetiredKeySync(string key) : ISyncHandler
{
    public string Key => key;
    public Task<JsonNode> ProjectAsync(SyncContext ctx, string key) => Task.FromResult<JsonNode>(new JsonArray());
    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}

// =====================================================================================================
// adminCustomers / adminProviders: real accounts for Admin pages that list people (read-only here;
// status changes go through eb.users and the Admin actions).
// =====================================================================================================
public sealed class AdminPeopleSync(string key, bool providers) : ISyncHandler
{
    public string Key => key;

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.IsAdmin) return new JsonArray();
        var db = ctx.Db;
        var q = db.Users.AsNoTracking().Include(u => u.ProviderProfile).Where(u => u.DeletedAt == null);
        q = providers ? q.Where(u => u.AppRole == AppRoles.ShopOwner || u.AppRole == AppRoles.EventCoordinator) : q.Where(u => u.AppRole == AppRoles.Customer);
        var users = SyncHelpers.ReadWithPictures(q.OrderBy(u => u.CreatedAt));
        var ids = users.Select(u => u.Id).ToList();
        var orders = providers
            ? await db.OrderFulfillments.AsNoTracking().Where(f => ids.Contains(f.ShopOwnerId)).GroupBy(f => f.ShopOwnerId).Select(g => new { Id = g.Key, N = g.Count() }).ToListAsync()
            : await db.Orders.AsNoTracking().Where(o => ids.Contains(o.CustomerId)).GroupBy(o => o.CustomerId).Select(g => new { Id = g.Key, N = g.Count() }).ToListAsync();
        var spent = providers ? [] : await db.Orders.AsNoTracking().Where(o => ids.Contains(o.CustomerId) && o.Status != "Cancelled" && o.Status != "Rejected")
            .GroupBy(o => o.CustomerId).Select(g => new { Id = g.Key, T = g.Sum(o => o.Total) }).ToListAsync();
        var bookings = await db.Bookings.AsNoTracking().Where(b => ids.Contains(providers ? b.ProviderId : b.CustomerId))
            .GroupBy(b => providers ? b.ProviderId : b.CustomerId).Select(g => new { Id = g.Key, N = g.Count() }).ToListAsync();
        return Json.ToArray(users.Select(u => new JsonObject
        {
            ["id"] = u.Id, ["providerId"] = u.ProviderProfile?.ProviderKey, ["role"] = u.AppRole, ["type"] = providers ? (u.AppRole == AppRoles.ShopOwner ? "Shop Owner" : "Event Coordinator") : "Regular",
            ["name"] = providers ? (u.ProviderProfile?.BusinessName ?? u.Name) : u.Name, ["fullName"] = u.Name, ["ownerName"] = u.Name,
            ["businessName"] = u.ProviderProfile?.BusinessName, ["email"] = u.Email, ["phone"] = u.PhoneNumber ?? "", ["city"] = u.City ?? u.ProviderProfile?.City ?? "",
            ["status"] = u.AccountAccessStatus, ["accountAccessStatus"] = u.AccountAccessStatus, ["accountApprovalStatus"] = u.AccountApprovalStatus,
            ["verificationStatus"] = u.AccountApprovalStatus, ["joinedAt"] = Json.Iso(u.CreatedAt), ["createdAt"] = Json.Iso(u.CreatedAt),
            ["orders"] = orders.FirstOrDefault(x => x.Id == u.Id)?.N ?? 0, ["bookings"] = bookings.FirstOrDefault(x => x.Id == u.Id)?.N ?? 0,
            ["totalSpent"] = spent.FirstOrDefault(x => x.Id == u.Id)?.T ?? 0m
        }));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}

// =====================================================================================================
// adminCategories: the Categories table. Admin edits description / icon; categories in use are never deleted.
// =====================================================================================================
public sealed class CategoriesSync : ISyncHandler
{
    public string Key => "adminCategories";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        var list = await ctx.Db.Categories.AsNoTracking().Select(c => new { c.Id, c.Name, c.Description, c.Icon, Products = c.Products.Count }).OrderBy(c => c.Id).ToListAsync();
        return Json.ToArray(list.Select(c => new JsonObject
        {
            ["id"] = "cat_" + c.Id, ["name"] = c.Name, ["description"] = c.Description, ["icon"] = c.Icon, ["status"] = "Active", ["productCount"] = c.Products
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.IsAdmin) return;
        // The product categories are fixed: shop approvals, the customer pages and the assistant all rely on them.
        // Description and icon can be edited; anything else is refused instead of being dropped silently.
        var cats = await ctx.Db.Categories.ToListAsync();
        var sent = incoming.Objects().ToList();
        SyncHelpers.Require(cats.All(c => sent.Any(o => o.Str("id", 64) == "cat_" + c.Id)), "Product categories cannot be deleted. Products and shops use them.");
        foreach (var o in sent)
        {
            var name = o.Str("name", 24)?.Trim();
            var c = cats.FirstOrDefault(x => "cat_" + x.Id == o.Str("id", 64));
            SyncHelpers.Require(c != null, "New product categories cannot be added. Use Gifts, Flowers, Cakes or Chocolate.");
            SyncHelpers.Require(name == null || name == c!.Name, "The category name cannot be changed. You can edit its description and icon.");
            SyncHelpers.Require(o.Str("status") is null or "Active", "Product categories are always active. Make the products inactive instead.");
            c!.Description = o.Str("description", 200); c.Icon = o.Str("icon", 40);
        }
    }
}

// =====================================================================================================
// Shop Owner views calculated from that shop's real orders and bookings.
// =====================================================================================================
static class ShopData
{
    public static readonly string[] Closed = ["Cancelled", "Rejected"];

    public sealed record Line(string OrderClientId, string OrderNumber, string CustomerId, string CustomerName, string? Email, string? Phone,
        DateTime CreatedAt, string Status, string PaymentStatus, decimal Amount, string Products);

    /// <summary>The shop's part of each order (its own items only).</summary>
    public static async Task<List<Line>> LinesAsync(AppDbContext db, string shopId)
    {
        var rows = await db.OrderFulfillments.AsNoTracking().Where(f => f.ShopOwnerId == shopId)
            .Select(f => new
            {
                f.Order.ClientId, f.Order.OrderNumber, f.Order.CustomerId, CustomerName = f.Order.Customer.Name, f.Order.DeliveryEmail, f.Order.DeliveryPhone,
                f.Order.CreatedAt, f.Status, f.Order.PaymentStatus,
                Amount = f.Items.Sum(i => i.UnitPrice * i.Quantity), Names = f.Items.Select(i => i.ProductName).ToList()
            }).ToListAsync();
        return rows.Select(r => new Line(r.ClientId, r.OrderNumber, r.CustomerId, r.CustomerName, r.DeliveryEmail, r.DeliveryPhone, r.CreatedAt, r.Status,
            r.PaymentStatus, r.Amount, string.Join(", ", r.Names))).ToList();
    }
}

public sealed class ShopCustomersSync : ISyncHandler
{
    public string Key => "shopOwnerCustomers";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var lines = await ShopData.LinesAsync(ctx.Db, ctx.UserId!);
        var bookings = await ctx.Db.Bookings.AsNoTracking().Where(b => b.ProviderId == ctx.UserId).GroupBy(b => b.CustomerId).Select(g => new { g.Key, N = g.Count() }).ToListAsync();
        var ids = lines.Select(l => l.CustomerId).Union(bookings.Select(b => b.Key)).Distinct().ToList();
        var people = await ctx.Db.Users.AsNoTracking().Where(u => ids.Contains(u.Id)).Select(u => new { u.Id, u.Name, u.Email, u.PhoneNumber, u.CreatedAt }).ToListAsync();
        return Json.ToArray(people.Select(p =>
        {
            var mine = lines.Where(l => l.CustomerId == p.Id).ToList();
            var spent = mine.Where(l => !ShopData.Closed.Contains(l.Status)).Sum(l => l.Amount);
            var orders = mine.Count;
            return new JsonObject
            {
                ["id"] = p.Id, ["customerId"] = p.Id, ["name"] = p.Name, ["email"] = p.Email, ["phone"] = mine.LastOrDefault()?.Phone ?? p.PhoneNumber ?? "",
                ["orders"] = orders, ["bookings"] = bookings.FirstOrDefault(b => b.Key == p.Id)?.N ?? 0, ["totalSpent"] = spent,
                ["joinedAt"] = ListSync.Day(p.CreatedAt), ["lastOrderAt"] = Json.Iso(mine.Count == 0 ? null : mine.Max(l => l.CreatedAt)),
                ["type"] = orders >= 5 ? "VIP" : orders >= 2 ? "Returning" : "New"
            };
        }).OrderByDescending(o => (decimal)o["totalSpent"]!));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}

public sealed class ShopTransactionsSync : ISyncHandler
{
    public string Key => "shopOwnerTransactions";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var lines = await ShopData.LinesAsync(ctx.Db, ctx.UserId!);
        var bookings = await ctx.Db.Bookings.AsNoTracking().Where(b => b.ProviderId == ctx.UserId && b.Price != null)
            .Select(b => new { b.ClientId, b.BookingNumber, b.CreatedAt, b.Status, b.Price, Service = b.Service.Name }).ToListAsync();
        var list = lines.Select(l => new JsonObject
        {
            ["id"] = "tx_" + l.OrderClientId, ["type"] = "Order", ["reference"] = "#" + l.OrderNumber, ["referenceId"] = l.OrderClientId, ["source"] = l.Products,
            ["date"] = ListSync.Day(l.CreatedAt), ["amount"] = l.Amount,
            ["status"] = ShopData.Closed.Contains(l.Status) ? "Cancelled" : l.Status is "Delivered" or "Completed" ? "Completed" : "Pending"
        }).Concat(bookings.Select(b => new JsonObject
        {
            ["id"] = "tx_" + b.ClientId, ["type"] = "Booking", ["reference"] = "#" + b.BookingNumber, ["referenceId"] = b.ClientId, ["source"] = b.Service,
            ["date"] = ListSync.Day(b.CreatedAt), ["amount"] = b.Price,
            ["status"] = b.Status is "Cancelled" or "Rejected" ? "Cancelled" : b.Status == "Completed" ? "Completed" : "Pending"
        })).OrderByDescending(o => (string?)o["date"]);
        return Json.ToArray(list);
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}

/// <summary>Daily revenue of the shop (non-cancelled order lines) for its charts.</summary>
public sealed class ShopAnalyticsSync : ISyncHandler
{
    public string Key => "shopOwnerAnalyticsHistory";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var lines = await ShopData.LinesAsync(ctx.Db, ctx.UserId!);
        return Json.ToArray(lines.Where(l => !ShopData.Closed.Contains(l.Status)).GroupBy(l => l.CreatedAt.Date).OrderBy(g => g.Key)
            .Select(g => new JsonObject { ["date"] = ListSync.Day(g.Key), ["revenue"] = g.Sum(l => l.Amount), ["orders"] = g.Count() }));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}

/// <summary>Bookings of the shop's own services, for its calendar (status changes go through eb.bookings).</summary>
public sealed class ShopBookingsSync : ISyncHandler
{
    public string Key => "shopOwnerBookings";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var list = await ctx.Db.Bookings.AsNoTracking().Where(b => b.ProviderId == ctx.UserId)
            .Select(b => new { b.ClientId, b.BookingNumber, b.CustomerId, Customer = b.Customer.Name, Service = b.Service.Name, b.StartAt, b.Status, b.Price, b.Location })
            .OrderBy(b => b.StartAt).ToListAsync();
        return Json.ToArray(list.Select(b => new JsonObject
        {
            ["id"] = b.ClientId, ["bookingNumber"] = b.BookingNumber, ["customerId"] = b.CustomerId, ["customerName"] = b.Customer, ["serviceName"] = b.Service,
            ["date"] = b.StartAt.ToString("yyyy-MM-dd"), ["time"] = b.StartAt.ToString("HH:mm"), ["status"] = b.Status, ["price"] = b.Price, ["location"] = b.Location
        }));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}

/// <summary>What customers said about the shop: its reviews. The shop can answer (saved as the review reply).</summary>
public sealed class ShopFeedbackSync : ISyncHandler
{
    public string Key => "shopOwnerFeedback";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var list = await ctx.Db.Reviews.AsNoTracking().Where(r => r.ProviderId == ctx.UserId && r.Status != "Removed")
            .Select(r => new { r.ClientId, Customer = r.Customer.Name, r.Customer.Email, r.TargetType, r.TargetName, Product = r.Product != null ? r.Product.Name : null, r.Comment, r.Title, r.Rating, r.CreatedAt, r.ProviderReply })
            .OrderByDescending(r => r.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(r => new JsonObject
        {
            ["id"] = r.ClientId, ["customerName"] = r.Customer, ["email"] = r.Email, ["type"] = r.Rating >= 4 ? "Compliment" : r.Rating <= 2 ? "Complaint" : "Suggestion",
            ["relatedTo"] = r.Product ?? r.TargetName ?? r.TargetType, ["message"] = string.IsNullOrWhiteSpace(r.Comment) ? r.Title : r.Comment, ["rating"] = r.Rating,
            ["date"] = ListSync.Day(r.CreatedAt), ["status"] = string.IsNullOrWhiteSpace(r.ProviderReply) ? "New" : "Responded", ["response"] = r.ProviderReply
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.Is(AppRoles.ShopOwner)) return;
        var ids = incoming.Objects().Select(o => o.Str("id", 64)).Where(i => i != null).ToList();
        var reviews = await ctx.Db.Reviews.Where(r => r.ProviderId == ctx.UserId && ids.Contains(r.ClientId)).ToDictionaryAsync(r => r.ClientId);
        foreach (var o in incoming.Objects())
            if (o.Str("id", 64) is { } id && reviews.TryGetValue(id, out var r) && o.Str("response", 2000) is { } reply && reply != r.ProviderReply)
            { r.ProviderReply = reply; r.UpdatedAt = DateTime.UtcNow; }
    }
}

// =====================================================================================================
// adminReminders / adminContactMessages: the real Reminders and ContactMessages tables for Admin.
// =====================================================================================================
public sealed class AdminRemindersSync : ISyncHandler
{
    public string Key => "adminReminders";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.IsAdmin) return new JsonArray();
        var list = await ctx.Db.Reminders.AsNoTracking()
            .Select(r => new { r.ClientId, r.CustomerId, Customer = r.Customer.Name, r.Occasion, r.RecipientName, r.OccasionDate, r.RepeatYearly, r.ReminderDays, r.Budget })
            .OrderBy(r => r.OccasionDate).ToListAsync();
        return Json.ToArray(list.Select(r => new JsonObject
        {
            ["id"] = r.ClientId, ["customerId"] = r.CustomerId, ["customerName"] = r.Customer, ["occasionType"] = r.Occasion,
            ["title"] = string.IsNullOrWhiteSpace(r.RecipientName) ? r.Occasion : $"{r.RecipientName}'s {r.Occasion}", ["eventDate"] = r.OccasionDate,
            ["notifyBefore"] = int.TryParse(r.ReminderDays.Split(',', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault(), out var d) ? d : 0,
            ["notificationChannel"] = "In-app", ["recurring"] = r.RepeatYearly, ["budget"] = r.Budget,
            ["status"] = string.CompareOrdinal(r.OccasionDate, DateTime.UtcNow.ToString("yyyy-MM-dd")) < 0 && !r.RepeatYearly ? "Completed" : "Active"
        }));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask; // customers own their reminders
}

public sealed class AdminContactMessagesSync : ISyncHandler
{
    public string Key => "adminContactMessages";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.IsAdmin) return new JsonArray();
        var list = await ctx.Db.ContactMessages.AsNoTracking().OrderByDescending(m => m.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(m => new JsonObject
        {
            ["id"] = m.ClientId, ["customerId"] = m.UserId, ["name"] = m.FullName, ["email"] = m.Email, ["phone"] = m.Phone,
            ["subject"] = m.Subject ?? m.InquiryType ?? "Contact message", ["category"] = m.InquiryType, ["message"] = m.Message,
            ["status"] = m.Status, ["adminReply"] = m.AdminReply, ["createdAt"] = Json.Iso(m.CreatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.IsAdmin) return;
        var ids = incoming.Objects().Select(o => o.Str("id", 64)).Where(i => i != null).ToList();
        var rows = await ctx.Db.ContactMessages.Where(m => ids.Contains(m.ClientId)).ToDictionaryAsync(m => m.ClientId);
        foreach (var o in incoming.Objects())
        {
            if (o.Str("id", 64) is not { } id || !rows.TryGetValue(id, out var m)) continue;
            m.Status = ListSync.OneOf(o.Str("status", 16), m.Status, "New", "Read", "In Progress", "Replied", "Resolved", "Closed");
            m.AdminReply = o.Str("adminReply", 2000); m.UpdatedAt = DateTime.UtcNow;
        }
    }
}
