using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>Shared lookups: the pages refer to providers by user id or by ProviderKey ("provider_..."/"coord_...").</summary>
static class Lookup
{
    public static async Task<ApplicationUser?> ProviderAsync(AppDbContext db, string? idOrKey)
    {
        if (string.IsNullOrWhiteSpace(idOrKey)) return null;
        return await db.Users.Include(u => u.ProviderProfile)
            .FirstOrDefaultAsync(u => u.Id == idOrKey || (u.ProviderProfile != null && u.ProviderProfile.ProviderKey == idOrKey));
    }
    public static string ProviderKey(ApplicationUser? u) => u?.ProviderProfile?.ProviderKey ?? u?.Id ?? "";
    public static string ProviderName(ApplicationUser? u) => u?.ProviderProfile?.BusinessName ?? u?.Name ?? "";
}

// =====================================================================================================
// reviews: Review table, linked to Customer, Provider, Product, CoordinatorService, Order and Booking.
// =====================================================================================================
public sealed class ReviewsSync : ISyncHandler
{
    public string Key => "reviews";
    static readonly string[] Public = ["Published", "Approved"];

    IQueryable<Review> Query(AppDbContext db) => db.Reviews
        .Include(r => r.Customer).Include(r => r.Provider).ThenInclude(p => p!.ProviderProfile)
        .Include(r => r.Product).Include(r => r.Service).Include(r => r.Order).Include(r => r.Booking);

    JsonObject Project(Review r, SyncContext ctx)
    {
        var mine = r.CustomerId == ctx.UserId;
        var o = new JsonObject
        {
            ["id"] = r.ClientId, ["customerId"] = r.CustomerId, ["customerName"] = r.Customer.Name,
            ["type"] = r.TargetType, ["targetType"] = r.TargetType,
            ["targetId"] = r.Product?.ClientId ?? r.Service?.ClientId ?? Lookup.ProviderKey(r.Provider),
            ["targetName"] = r.TargetName ?? r.Product?.Name ?? r.Service?.Name ?? Lookup.ProviderName(r.Provider),
            ["providerId"] = r.Provider == null ? null : Lookup.ProviderKey(r.Provider),
            ["providerName"] = Lookup.ProviderName(r.Provider),
            ["rating"] = r.Rating, ["title"] = r.Title, ["comment"] = r.Comment ?? "", ["status"] = r.Status,
            ["providerReply"] = r.ProviderReply, ["createdAt"] = Json.Iso(r.CreatedAt), ["updatedAt"] = Json.Iso(r.UpdatedAt)
        };
        if (r.Product != null) { o["productId"] = r.Product.ClientId; o["productSourceKey"] = "shopProducts"; }
        if (r.Service != null) o["serviceId"] = r.Service.ClientId;
        if (r.Order != null) o["orderId"] = r.Order.ClientId;
        if (r.Booking != null) o["bookingId"] = r.Booking.ClientId;
        if (ctx.IsAdmin || mine) o["customerEmail"] = r.Customer.Email;
        if (ctx.IsAdmin) o["adminNote"] = r.AdminNote ?? "";
        return o;
    }

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        var q = Query(ctx.Db).AsNoTracking().AsSplitQuery().Where(r => r.Status != "Removed");
        if (!ctx.IsAdmin)
        {
            var uid = ctx.UserId;
            q = q.Where(r => Public.Contains(r.Status) || (uid != null && (r.CustomerId == uid || r.ProviderId == uid)));
        }
        var list = await q.OrderBy(r => r.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(r => Project(r, ctx)));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null) return;
        var db = ctx.Db;
        var ids = incoming.Objects().Select(o => o.Str("id", 64)).Where(i => i != null).ToList();
        var existing = await db.Reviews.Where(r => ids.Contains(r.ClientId)).ToDictionaryAsync(r => r.ClientId);
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 64);
            if (id == null || o.Bool("isDemo")) continue;
            if (existing.TryGetValue(id, out var r))
            {
                var changed = false;
                if (ctx.IsAdmin)
                {
                    var status = o.Str("status", 16);
                    if (status != null && status != r.Status) { r.Status = status; changed = true; }
                    var note = o.Str("adminNote", 1000);
                    if (note != r.AdminNote) { r.AdminNote = note; changed = true; }
                }
                if (r.ProviderId != null && r.ProviderId == ctx.UserId)
                {
                    var reply = o.FirstStr("providerReply", "reply");
                    if (reply != null && reply.Length <= 2000 && reply != r.ProviderReply) { r.ProviderReply = reply; changed = true; }
                }
                if (r.CustomerId == ctx.UserId && r.Status == "Pending")
                {
                    var rating = o.Int("rating");
                    if (rating is >= 1 and <= 5 && rating != r.Rating) { r.Rating = (byte)rating; changed = true; }
                    var comment = o.Str("comment", 2000);
                    if (comment != null && comment != r.Comment) { r.Comment = comment; changed = true; }
                }
                if (changed) r.UpdatedAt = DateTime.UtcNow;
                continue;
            }
            if (!ctx.Is(AppRoles.Customer)) continue;
            if (o.Str("customerId") is { } claimed && claimed != ctx.UserId) continue;
            if (await db.Reviews.AnyAsync(x => x.ClientId == id)) continue;
            var ratingNew = o.Int("rating");
            SyncHelpers.Require(ratingNew is >= 1 and <= 5, "Choose a rating from 1 to 5.");
            var review = new Review
            {
                ClientId = id, CustomerId = ctx.UserId!, Rating = (byte)ratingNew!.Value,
                Comment = o.Str("comment", 2000), Title = o.Str("title", 180), Status = "Pending",
                TargetType = o.FirstStr("targetType", "type") is { } t && t.Length <= 16 ? t : "Product",
                TargetName = o.Str("targetName", 180), CreatedAt = o.Date("createdAt") ?? DateTime.UtcNow
            };
            if (o.Str("productId", 64) is { } pid)
            {
                var product = await db.Products.FirstOrDefaultAsync(p => p.ClientId == pid);
                if (product != null) { review.ProductId = product.Id; review.ProviderId = product.ShopOwnerId; }
            }
            if (o.Str("serviceId", 64) is { } sid)
            {
                var service = await db.CoordinatorServices.FirstOrDefaultAsync(s => s.ClientId == sid);
                if (service != null) { review.ServiceId = service.Id; review.ProviderId = service.ProviderId; }
            }
            if (o.Str("orderId", 64) is { } oid)
            {
                var order = await db.Orders.FirstOrDefaultAsync(x => x.ClientId == oid && x.CustomerId == ctx.UserId);
                if (order != null) review.OrderId = order.Id;
            }
            if (o.Str("bookingId", 64) is { } bid)
            {
                var booking = await db.Bookings.FirstOrDefaultAsync(b => b.ClientId == bid && b.CustomerId == ctx.UserId);
                SyncHelpers.Require(booking != null && booking.Status == "Completed", "Coordinator reviews are available only for your completed bookings.");
                SyncHelpers.Require(!await db.Reviews.AnyAsync(x => x.BookingId == booking!.Id && x.CustomerId == ctx.UserId), "You have already submitted a review for this completed booking.");
                review.BookingId = booking!.Id; review.ProviderId ??= booking.ProviderId;
                if (booking.ServiceId > 0 && review.ServiceId == null) review.ServiceId = booking.ServiceId;
            }
            if (review.ProviderId == null && (await Lookup.ProviderAsync(db, o.Str("providerId"))) is { } provider) review.ProviderId = provider.Id;
            db.Reviews.Add(review);
        }
    }
}

// =====================================================================================================
// eb.wishlist.{customerId}: WishlistItem rows linked to Customer and Product.
// =====================================================================================================
public sealed class WishlistSync : ISyncHandler
{
    public string Key => "eb.wishlist.";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.Customer) || key != Key + ctx.UserId) return new JsonArray();
        var rows = await ctx.Db.WishlistItems.AsNoTracking().Where(w => w.CustomerId == ctx.UserId)
            .Include(w => w.Product).ThenInclude(p => p.Category)
            .Include(w => w.Product).ThenInclude(p => p.Images)
            .Include(w => w.Product).ThenInclude(p => p.Variants)
            .Include(w => w.Product).ThenInclude(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile)
            .AsSplitQuery().OrderBy(w => w.AddedAt).ToListAsync();
        var result = new JsonArray();
        foreach (var w in rows)
        {
            var o = ProductProjector.Project(w.Product);
            o["productSourceKey"] = "shopProducts";
            o["quantity"] = w.Quantity;
            o["addedAt"] = Json.Iso(w.AddedAt);
            result.Add(o);
        }
        return result;
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.Is(AppRoles.Customer) || key != Key + ctx.UserId) return;
        var db = ctx.Db;
        var current = await db.WishlistItems.Where(w => w.CustomerId == ctx.UserId).ToListAsync();
        var keep = new HashSet<int>();
        foreach (var o in incoming.Objects())
        {
            var pid = o.FirstStr("productId", "id");
            var product = pid == null ? null : await db.Products.FirstOrDefaultAsync(p => p.ClientId == pid);
            if (product == null || !keep.Add(product.Id)) continue;
            var qty = Math.Clamp(o.Int("quantity") ?? 1, 1, 99);
            var row = current.FirstOrDefault(w => w.ProductId == product.Id);
            if (row == null) db.WishlistItems.Add(new WishlistItem { CustomerId = ctx.UserId!, ProductId = product.Id, Quantity = qty });
            else row.Quantity = qty;
        }
        db.WishlistItems.RemoveRange(current.Where(w => !keep.Contains(w.ProductId)));
    }
}

// =====================================================================================================
// eventCoordinatorAvailability: ProviderAvailability rows (weekly hours, blocked dates, blocked hours)
// plus ProviderProfile.AcceptBookings.
// =====================================================================================================
/// <summary>Weekly hours and blocked dates of providers of one role (coordinators: eventCoordinatorAvailability, shops: shopAvailability).</summary>
public sealed class AvailabilitySync(string key, string role) : ISyncHandler
{
    public AvailabilitySync() : this("eventCoordinatorAvailability", AppRoles.EventCoordinator) { }
    public string Key => key;
    string OwnerField => role == AppRoles.ShopOwner ? "shopOwnerId" : "coordinatorId";
    static readonly string[] Days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    static bool Clock(string? s) => s is { Length: 5 } && TimeOnly.TryParseExact(s, "HH:mm", out _);
    static bool DateKey(string? s) => s is { Length: 10 } && DateOnly.TryParseExact(s, "yyyy-MM-dd", out _);

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User != null && !ctx.IsAdmin && ctx.User.AppRole != role && ctx.User.AppRole != AppRoles.Customer) return new JsonArray();
        var db = ctx.Db;
        var q = db.Users.AsNoTracking().Include(u => u.ProviderProfile).Where(u => u.AppRole == role);
        if (ctx.Is(role)) q = q.Where(u => u.Id == ctx.UserId);
        else if (!ctx.IsAdmin) q = q.Where(u => u.AccountApprovalStatus == "Approved" && u.AccountAccessStatus == "Active" && u.DeletedAt == null);
        var coordinators = await q.ToListAsync();
        var ids = coordinators.Select(c => c.Id).ToList();
        var rules = await db.ProviderAvailability.AsNoTracking().Where(a => ids.Contains(a.ProviderId)).ToListAsync();
        var result = new JsonArray();
        foreach (var c in coordinators)
        {
            var mine = rules.Where(r => r.ProviderId == c.Id).ToList();
            if (mine.Count == 0) continue;
            var weekly = new JsonArray();
            for (byte d = 0; d < 7; d++)
            {
                var w = mine.FirstOrDefault(r => r.RuleType == "Weekly" && r.DayOfWeek == d);
                weekly.Add(new JsonObject { ["day"] = Days[d], ["enabled"] = w?.IsEnabled ?? false, ["start"] = w?.StartTime ?? "09:00", ["end"] = w?.EndTime ?? "17:00" });
            }
            var dates = new JsonArray();
            foreach (var r in mine.Where(r => r.RuleType == "BlockedDate").OrderBy(r => r.BlockedDate)) dates.Add(new JsonObject { ["date"] = r.BlockedDate });
            var slots = new JsonArray();
            foreach (var r in mine.Where(r => r.RuleType == "BlockedSlot").OrderBy(r => r.BlockedDate).ThenBy(r => r.StartTime))
                slots.Add(new JsonObject { ["date"] = r.BlockedDate, ["start"] = r.StartTime, ["end"] = r.EndTime });
            result.Add(new JsonObject
            {
                ["id"] = "availability_" + Lookup.ProviderKey(c), ["providerId"] = Lookup.ProviderKey(c), [OwnerField] = c.Id,
                ["weeklySchedule"] = weekly, ["blockedDates"] = dates, ["blockedSlots"] = slots,
                ["acceptBookings"] = c.ProviderProfile?.AcceptBookings ?? true, ["updatedAt"] = Json.Iso(mine.Max(r => r.UpdatedAt))
            });
        }
        return result;
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!(ctx.Is(role) && ctx.IsApprovedProvider)) return;
        var db = ctx.Db;
        var user = await db.Users.Include(u => u.ProviderProfile).FirstAsync(u => u.Id == ctx.UserId);
        var mineKey = Lookup.ProviderKey(user);
        var o = incoming.Objects().FirstOrDefault(x => x.Str(OwnerField) == user.Id || x.Str("providerId") == mineKey);
        if (o == null) return;
        var rows = new List<ProviderAvailability>();
        foreach (var d in (o["weeklySchedule"] as JsonArray)?.OfType<JsonObject>() ?? [])
        {
            var day = Array.IndexOf(Days, (d.Str("day") ?? "").ToLowerInvariant());
            if (day < 0) continue;
            var start = d.Str("start"); var end = d.Str("end");
            SyncHelpers.Require(Clock(start) && Clock(end) && string.CompareOrdinal(start, end) < 0, "Working hours must have a start time before the end time.");
            rows.Add(new ProviderAvailability { ProviderId = user.Id, RuleType = "Weekly", DayOfWeek = (byte)day, StartTime = start, EndTime = end, IsEnabled = d["enabled"]?.GetValue<bool?>() != false });
        }
        foreach (var d in (o["blockedDates"] as JsonArray) ?? [])
        {
            var date = d is JsonObject dobj ? dobj.Str("date") : d?.ToString();
            if (DateKey(date)) rows.Add(new ProviderAvailability { ProviderId = user.Id, RuleType = "BlockedDate", BlockedDate = date });
        }
        foreach (var s in (o["blockedSlots"] as JsonArray)?.OfType<JsonObject>() ?? [])
        {
            var date = s.Str("date"); var start = s.Str("start"); var end = s.Str("end");
            SyncHelpers.Require(DateKey(date) && Clock(start) && Clock(end) && string.CompareOrdinal(start, end) < 0, "Each blocked time needs a date and a start before the end.");
            rows.Add(new ProviderAvailability { ProviderId = user.Id, RuleType = "BlockedSlot", BlockedDate = date, StartTime = start, EndTime = end });
        }
        db.ProviderAvailability.RemoveRange(db.ProviderAvailability.Where(a => a.ProviderId == user.Id));
        db.ProviderAvailability.AddRange(rows);
        if (user.ProviderProfile != null) user.ProviderProfile.AcceptBookings = o["acceptBookings"]?.GetValue<bool?>() != false;
    }
}

// =====================================================================================================
// customerFeedback: CustomerFeedback rows linked to the Customer.
// =====================================================================================================
public sealed class FeedbackSync : ISyncHandler
{
    public string Key => "customerFeedback";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!(ctx.IsAdmin || ctx.Is(AppRoles.Customer))) return new JsonArray();
        var q = ctx.Db.CustomerFeedback.AsNoTracking().Include(f => f.Customer).AsQueryable();
        if (!ctx.IsAdmin) q = q.Where(f => f.CustomerId == ctx.UserId);
        var list = await q.OrderBy(f => f.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(f => new JsonObject
        {
            ["id"] = f.ClientId, ["customerId"] = f.CustomerId, ["customerName"] = f.Customer.Name, ["customerEmail"] = f.Customer.Email,
            ["type"] = f.Type, ["subject"] = f.Subject, ["message"] = f.Message, ["rating"] = Json.Node((int?)f.Rating),
            ["status"] = f.Status, ["adminResponse"] = f.AdminResponse ?? "", ["createdAt"] = Json.Iso(f.CreatedAt), ["updatedAt"] = Json.Iso(f.UpdatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!(ctx.IsAdmin || ctx.Is(AppRoles.Customer))) return;
        var db = ctx.Db;
        var ids = incoming.Objects().Select(o => o.Str("id", 64)).Where(i => i != null).ToList();
        var existing = await db.CustomerFeedback.Where(f => ids.Contains(f.ClientId)).ToDictionaryAsync(f => f.ClientId);
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 64);
            if (id == null || o.Bool("isDemo")) continue;
            if (existing.TryGetValue(id, out var f))
            {
                if (!ctx.IsAdmin) continue;
                f.Status = o.Str("status", 16) ?? f.Status;
                f.AdminResponse = o.Str("adminResponse", 2000);
                f.UpdatedAt = DateTime.UtcNow;
                continue;
            }
            if (!ctx.Is(AppRoles.Customer) || await db.CustomerFeedback.AnyAsync(x => x.ClientId == id)) continue;
            var message = o.Str("message", 4000);
            SyncHelpers.Require(message != null, "Write your feedback first.");
            var rating = o.Int("rating");
            db.CustomerFeedback.Add(new CustomerFeedback
            {
                ClientId = id, CustomerId = ctx.UserId!, Type = o.Str("type", 40) ?? "General", Subject = o.Str("subject", 180) ?? "Feedback",
                Message = message!, Rating = rating is >= 1 and <= 5 ? (byte)rating : null, Status = "New", CreatedAt = o.Date("createdAt") ?? DateTime.UtcNow
            });
        }
    }
}

// =====================================================================================================
// contactMessages: ContactMessage rows (linked to the user when signed in; visitors may send too).
// =====================================================================================================
public sealed class ContactMessagesSync(NotificationService notifications) : ISyncHandler
{
    public string Key => "contactMessages";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null) return new JsonArray();
        var q = ctx.Db.ContactMessages.AsNoTracking().AsQueryable();
        if (!ctx.IsAdmin) q = q.Where(m => m.UserId == ctx.UserId);
        var list = await q.OrderBy(m => m.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(m => new JsonObject
        {
            ["id"] = m.ClientId, ["fullName"] = m.FullName, ["email"] = m.Email, ["phone"] = m.Phone, ["inquiryType"] = m.InquiryType,
            ["message"] = m.Message, ["status"] = m.Status, ["createdAt"] = Json.Iso(m.CreatedAt)
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        var db = ctx.Db;
        var added = 0;
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 64);
            if (id == null) continue;
            var row = await db.ContactMessages.FirstOrDefaultAsync(m => m.ClientId == id);
            if (row != null)
            {
                if (ctx.IsAdmin && o.Str("status", 16) is { } status) row.Status = status;
                continue;
            }
            if (++added > 5) break; // a page only adds one message at a time
            var name = o.FirstStr("fullName", "name"); var email = o.Str("email", 254); var message = o.Str("message", 4000);
            SyncHelpers.Require(name != null && email != null && message is { Length: >= 10 and <= 500 }, "Enter your name, email and a message of 10–500 characters.");
            SyncHelpers.Require(System.Net.Mail.MailAddress.TryCreate(email, out var parsedEmail) && parsedEmail.Address == email, "Enter a valid email address.");
            var phone=o.Str("phone",32);SyncHelpers.Require(string.IsNullOrEmpty(phone)||System.Text.RegularExpressions.Regex.IsMatch(phone,@"^\+?[0-9 ()-]{7,32}$"),"Enter a valid phone number.");
            SyncHelpers.Require(new[]{"Products","Services","Providers","AI Planner","General"}.Contains(o.Str("inquiryType",60)),"Choose a supported inquiry type.");
            var cutoff=DateTime.UtcNow.AddHours(-1);SyncHelpers.Require(await db.ContactMessages.CountAsync(m=>m.Email==email&&m.CreatedAt>=cutoff)<10,"Too many inquiries. Please try again later.");
            db.ContactMessages.Add(new ContactMessage
            {
                ClientId = id, UserId = ctx.UserId, FullName = name!.Length > 120 ? name[..120] : name, Email = email!,
                Phone = o.Str("phone", 32), InquiryType = o.Str("inquiryType", 60), Message = message!, Status = "New"
            });
            foreach (var adminId in await notifications.ActiveAdminIdsAsync())
                await notifications.NotifyAsync(adminId, AppRoles.Admin, "SUPPORT_MESSAGE", "New contact inquiry", "A new inquiry is available in Messages & Support.", id, "contact:" + id);
        }
    }
}

// =====================================================================================================
// deliveryReviewPrompts: ReviewPromptDismissal rows linked to Customer, Order and Product.
// =====================================================================================================
public sealed class ReviewPromptsSync : ISyncHandler
{
    public string Key => "deliveryReviewPrompts";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.Customer)) return new JsonArray();
        var rows = await ctx.Db.ReviewPromptDismissals.AsNoTracking().Where(p => p.CustomerId == ctx.UserId).OrderBy(p => p.DismissedAt).ToListAsync();
        return Json.ToArray(rows.Select(p => new JsonObject { ["id"] = p.PromptKey, ["dismissedAt"] = Json.Iso(p.DismissedAt) }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.Is(AppRoles.Customer)) return;
        var db = ctx.Db;
        var have = (await db.ReviewPromptDismissals.Where(p => p.CustomerId == ctx.UserId).Select(p => p.PromptKey).ToListAsync()).ToHashSet();
        foreach (var o in incoming.Objects())
        {
            var promptKey = o.Str("id", 240);
            if (promptKey == null || !have.Add(promptKey)) continue;
            var parts = promptKey.Split(':');
            long? orderId = null; int? productId = null;
            if (parts.Length >= 3)
            {
                var oc = parts[1]; var pc = parts[2];
                orderId = await db.Orders.Where(x => x.ClientId == oc && x.CustomerId == ctx.UserId).Select(x => (long?)x.Id).FirstOrDefaultAsync();
                productId = await db.Products.Where(x => x.ClientId == pc).Select(x => (int?)x.Id).FirstOrDefaultAsync();
            }
            db.ReviewPromptDismissals.Add(new ReviewPromptDismissal
            {
                CustomerId = ctx.UserId!, PromptKey = promptKey, OrderId = orderId, ProductId = productId, DismissedAt = o.Date("dismissedAt") ?? DateTime.UtcNow
            });
        }
    }
}
