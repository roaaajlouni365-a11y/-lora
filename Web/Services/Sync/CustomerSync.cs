using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary><c>eb.notifications.v1</c>: own notifications only. The browser may mark its own notifications
/// read/dismissed and add reminder notifications addressed to itself; notifications for other people are
/// created only by the server (orders, bookings, applications).</summary>
public sealed class NotificationsSync : ISyncHandler
{
    public string Key => "eb.notifications.v1";

    static JsonObject Project(Notification n) => new()
    {
        ["id"] = n.ClientId, ["recipientId"] = n.RecipientId, ["recipientRole"] = n.RecipientRole, ["type"] = n.Type,
        ["title"] = n.Title, ["message"] = n.Message, ["relatedEntityId"] = n.RelatedEntityId, ["eventKey"] = n.EventKey,
        ["timestamp"] = Json.Iso(n.CreatedAt), ["read"] = n.ReadAt != null, ["isRead"] = n.ReadAt != null,
        ["dismissed"] = n.DismissedAt != null
    };

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null) return new JsonArray();
        var list = await ctx.Db.Notifications.AsNoTracking().Where(n => n.RecipientId == ctx.UserId).OrderBy(n => n.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(Project));
    }

    /// <summary>True when ReminderDeliveryWorker already announced this occasion for the same year and number of days.</summary>
    static bool AlreadyReminded(JsonObject o, IEnumerable<Notification> sent)
    {
        var reminder = o.Str("relatedEntityId", 80);
        var prefix = $"app_event_annual_reminder_{reminder}_";
        if (reminder == null || o.Str("id") is not { } id || !id.StartsWith(prefix, StringComparison.Ordinal)) return false;
        var parts = id[prefix.Length..].Split('_');
        return parts.Length > 1 && sent.Any(n => n.EventKey != null && n.EventKey.StartsWith($"occasion:{reminder}:{parts[0]}-", StringComparison.Ordinal) && n.EventKey.EndsWith(":" + parts[1], StringComparison.Ordinal));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null) return;
        var mine = await ctx.Db.Notifications.Where(n => n.RecipientId == ctx.UserId).ToDictionaryAsync(n => n.ClientId);
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 64);
            if (id == null) continue;
            if (mine.TryGetValue(id, out var n))
            {
                if (o.Str("id") != id) continue; // announced again under its full id: an answered reminder stays read
                var read = o.Bool("read") || o.Bool("isRead");
                if (read && n.ReadAt == null) n.ReadAt = DateTime.UtcNow;
                if (!read && n.ReadAt != null && o.ContainsKey("read")) n.ReadAt = null;
                if (o.Bool("dismissed") && n.DismissedAt == null) n.DismissedAt = DateTime.UtcNow;
            }
            else if (o.Str("recipientId") == ctx.UserId && o.Str("type", 40) is { } type)
            {
                var eventKey = o.Str("eventKey", 200);
                if (eventKey != null && await ctx.Db.Notifications.AnyAsync(x => x.RecipientId == ctx.UserId && x.EventKey == eventKey)) continue;
                if (await ctx.Db.Notifications.AnyAsync(x => x.ClientId == id)) continue;
                if (type == "REMINDER" && (AlreadyReminded(o, mine.Values) || !await NotificationService.WantsAsync(ctx.Db, ctx.UserId!, type))) continue;
                ctx.Db.Notifications.Add(new Notification
                {
                    ClientId = id, RecipientId = ctx.UserId!, RecipientRole = ctx.User.AppRole, Type = type,
                    Title = o.Str("title", 180) ?? "", Message = o.Str("message", 1000) ?? "", RelatedEntityId = o.Str("relatedEntityId", 80),
                    EventKey = eventKey, CreatedAt = o.Date("timestamp") ?? DateTime.UtcNow
                });
            }
        }
    }
}

/// <summary><c>customerRecipients</c>: a customer's own recipients (Admin can read all). Delete = soft delete.</summary>
public sealed class RecipientsSync : ISyncHandler
{
    public string Key => "customerRecipients";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!(ctx.Is(AppRoles.Customer) || ctx.IsAdmin)) return new JsonArray();
        var q = ctx.Db.Recipients.AsNoTracking().Where(r => r.DeletedAt == null);
        if (!ctx.IsAdmin) q = q.Where(r => r.CustomerId == ctx.UserId);
        var list = await q.OrderBy(r => r.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(Project));
    }

    static JsonObject Project(Recipient r)
    {
        var o = Json.Parse(r.ClientJson);
        o["id"] = r.ClientId; o["name"] = r.FullName; o["fullName"] = r.FullName; o["relationship"] = r.Relationship;
        o["birthday"] = r.Birthday; o["gender"] = r.Gender; o["age"] = r.Age; o["notes"] = r.Notes ?? "";
        o["interests"] = r.InterestsJson != null ? JsonNode.Parse(r.InterestsJson) : new JsonArray();
        o["customerId"] = r.CustomerId; o["createdAt"] = Json.Iso(r.CreatedAt); o["updatedAt"] = Json.Iso(r.UpdatedAt);
        return o;
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.Is(AppRoles.Customer)) return; // only the owner edits; Admin view is read-only
        var db = ctx.Db;
        var mine = await db.Recipients.Where(r => r.CustomerId == ctx.UserId && r.DeletedAt == null).ToDictionaryAsync(r => r.ClientId);
        var seen = new HashSet<string>();
        foreach (var o in incoming.Objects())
        {
            var owner = o.Str("customerId");
            if (owner != null && owner != ctx.UserId) continue; // other customers' rows in the shared key are not ours
            var id = o.Str("id", 64);
            if (id == null) continue;
            seen.Add(id);
            var name = o.FirstStr("fullName", "name");
            SyncHelpers.Require(name != null && name.Length <= 160, "Recipient name is required.");
            if (!mine.TryGetValue(id, out var r))
            {
                if (await db.Recipients.AnyAsync(x => x.ClientId == id)) continue;
                r = new Recipient { ClientId = id, CustomerId = ctx.UserId!, CreatedAt = o.Date("createdAt") ?? DateTime.UtcNow };
                db.Recipients.Add(r);
            }
            r.FullName = name!;
            r.Relationship = o.Str("relationship", 80);
            r.Birthday = o.Str("birthday", 10);
            r.Gender = o.Str("gender", 24);
            r.Age = o.Int("age") is int age && age is >= 0 and <= 150 ? age : null;
            r.InterestsJson = o["interests"] is JsonArray interests ? interests.ToJsonString() : null;
            r.Notes = o.Str("notes", 2000);
            r.UpdatedAt = DateTime.UtcNow;
            r.ClientJson = o.ToJsonString();
        }
        foreach (var removed in mine.Values.Where(r => !seen.Contains(r.ClientId))) removed.DeletedAt = DateTime.UtcNow;
    }
}

/// <summary><c>customerReminders</c>: a customer's own occasion reminders and optional gift plan.</summary>
public sealed class RemindersSync : ISyncHandler
{
    public string Key => "customerReminders";
    static readonly int[] AllowedDays = [30, 14, 7, 1];

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!(ctx.Is(AppRoles.Customer) || ctx.IsAdmin)) return new JsonArray();
        var q = ctx.Db.Reminders.AsNoTracking().Include(r => r.Recipient).Include(r => r.GiftProduct).Where(r => r.DeletedAt == null);
        if (!ctx.IsAdmin) q = q.Where(r => r.CustomerId == ctx.UserId);
        var list = await q.OrderBy(r => r.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(Project));
    }

    static JsonObject Project(Reminder r)
    {
        var o = Json.Parse(r.ClientJson);
        o["id"] = r.ClientId; o["customerId"] = r.CustomerId;
        o["recipientId"] = r.Recipient?.ClientId ?? o.Str("recipientId"); o["recipientName"] = r.RecipientName;
        o["occasion"] = r.Occasion; o["date"] = r.OccasionDate; o["budget"] = r.Budget ?? 0m; o["repeatYearly"] = r.RepeatYearly;
        var days = new JsonArray();
        foreach (var d in r.ReminderDays.Split(',', StringSplitOptions.RemoveEmptyEntries)) days.Add(int.Parse(d));
        o["reminderDays"] = days; o["notes"] = r.Notes ?? ""; o["status"] = r.Status;
        o["giftPlanEnabled"] = r.GiftPlanEnabled; o["giftProductId"] = r.GiftProduct?.ClientId ?? (r.GiftPlanEnabled ? o.Str("giftProductId") : "") ?? "";
        o["giftVariantId"] = r.GiftVariantClientId ?? ""; o["giftDeliveryMode"] = r.GiftDeliveryMode;
        o["giftDeliveryAddress"] = r.GiftDeliveryAddress ?? ""; o["giftDeliveryTiming"] = r.GiftDeliveryTiming ?? "occasion";
        o["automaticGiftConsent"] = r.AutomaticGiftConsent;
        o["createdAt"] = Json.Iso(r.CreatedAt); o["updatedAt"] = Json.Iso(r.UpdatedAt);
        return o;
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.Is(AppRoles.Customer)) return;
        var db = ctx.Db;
        var mine = await db.Reminders.Where(r => r.CustomerId == ctx.UserId && r.DeletedAt == null).ToDictionaryAsync(r => r.ClientId);
        var recipients = await db.Recipients.Where(r => r.CustomerId == ctx.UserId).ToDictionaryAsync(r => r.ClientId);
        var seen = new HashSet<string>();
        foreach (var o in incoming.Objects())
        {
            var owner = o.Str("customerId");
            if (owner != null && owner != ctx.UserId) continue;
            var id = o.Str("id", 64);
            if (id == null) continue;
            seen.Add(id);
            var occasion = o.Str("occasion", 100);
            var date = o.FirstStr("date", "occasionDate");
            SyncHelpers.Require(occasion != null && date != null && DateOnly.TryParse(date[..Math.Min(10, date.Length)], out _), "Reminder occasion and date are required.");
            var days = (o["reminderDays"] as JsonArray)?.Select(n => n?.GetValueKind() == System.Text.Json.JsonValueKind.Number ? n.GetValue<int>() : -1).ToList() ?? [];
            SyncHelpers.Require(days.All(d => AllowedDays.Contains(d)), "Select valid reminder intervals.");
            var budget = o.Dec("budget");
            SyncHelpers.Require(budget is null or >= 0, "Enter a valid budget.");

            if (!mine.TryGetValue(id, out var r))
            {
                if (await db.Reminders.AnyAsync(x => x.ClientId == id)) continue;
                r = new Reminder { ClientId = id, CustomerId = ctx.UserId!, CreatedAt = o.Date("createdAt") ?? DateTime.UtcNow };
                db.Reminders.Add(r);
            }
            r.Recipient = o.Str("recipientId") is { } rid && recipients.TryGetValue(rid, out var rec) ? rec : null;
            r.RecipientName = o.Str("recipientName", 160);
            r.Occasion = occasion!;
            r.OccasionDate = date![..Math.Min(10, date!.Length)];
            r.Budget = budget;
            r.RepeatYearly = o.Bool("repeatYearly");
            r.ReminderDays = string.Join(',', days.Distinct().OrderByDescending(d => d));
            r.Notes = o.Str("notes", 2000);
            r.Status = o.Str("status", 16) ?? "Active";
            r.GiftPlanEnabled = o.Bool("giftPlanEnabled");
            var giftProductId = o.Str("giftProductId", 64);
            r.GiftProductId = r.GiftPlanEnabled && giftProductId != null ? await db.Products.Where(p => p.ClientId == giftProductId).Select(p => (int?)p.Id).FirstOrDefaultAsync() : null;
            r.GiftVariantClientId = r.GiftPlanEnabled ? o.Str("giftVariantId", 64) : null;
            r.GiftDeliveryMode = o.Str("giftDeliveryMode") == "Automatic" ? "Automatic" : "Reminder";
            r.GiftDeliveryAddress = r.GiftDeliveryMode == "Automatic" ? o.Str("giftDeliveryAddress", 500) : null;
            r.GiftDeliveryTiming = o.Str("giftDeliveryTiming", 24);
            r.AutomaticGiftConsent = r.GiftDeliveryMode == "Automatic" && o.Bool("automaticGiftConsent");
            // A saved card in this project is browser-only demo data, so the server keeps no payment-method link.
            r.GiftPaymentMethodId = null;
            r.UpdatedAt = DateTime.UtcNow;
            r.ClientJson = o.ToJsonString();
        }
        foreach (var removed in mine.Values.Where(r => !seen.Contains(r.ClientId))) removed.DeletedAt = DateTime.UtcNow;
    }
}

/// <summary><c>eb.cart.{customerId}</c>: the signed-in customer's cart, validated against the catalogue.</summary>
public sealed class CartSync : ISyncHandler
{
    public string Key => "eb.cart.";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!ctx.Is(AppRoles.Customer) || key != Key + ctx.UserId) return new JsonArray();
        var lines = SyncHelpers.ReadWithPictures(ctx.Db.CartItems.AsNoTracking().Include(c => c.Product).ThenInclude(p => p.Variants).Include(c => c.Variant)
            .Where(c => c.CustomerId == ctx.UserId).OrderBy(c => c.AddedAt).ThenBy(c => c.Id));
        var visible = await ProductProjector.VisibleIdsAsync(ctx.Db, lines.Select(c => c.ProductId));
        var result = new JsonArray();
        foreach (var c in lines)
        {
            var o = Json.Parse(c.ClientJson);
            o["id"] = c.Product.ClientId; o["productSourceKey"] = "shopProducts"; o["name"] = c.Product.Name;
            o["image"] = visible.Contains(c.ProductId) ? CatalogueMedia.Cover(c.Product.ClientId, c.Product.ImageUrl) : c.Product.ImageUrl ?? ""; o["price"] = c.Variant?.Price ?? c.Product.Price; o["quantity"] = (decimal)c.Quantity;
            if (c.Variant != null) { o["variantId"] = c.Variant.ClientId; o["variantName"] = c.Variant.Name; }
            if (c.OptionsJson != null) o["options"] = JsonNode.Parse(c.OptionsJson);
            if (c.CustomizationJson != null) o["customization"] = JsonNode.Parse(c.CustomizationJson);
            result.Add(o);
        }
        return result;
    }

    private static JsonNode? Canonical(JsonNode? value) => value switch
    {
        JsonObject obj => new JsonObject(obj.OrderBy(pair => pair.Key, StringComparer.Ordinal).Select(pair => new KeyValuePair<string, JsonNode?>(pair.Key, Canonical(pair.Value)))),
        JsonArray array => new JsonArray(array.Select(Canonical).ToArray()),
        _ => value?.DeepClone()
    };

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!ctx.Is(AppRoles.Customer) || key != Key + ctx.UserId) return;
        var db = ctx.Db;
        var lines = await BuildLinesAsync(db, incoming, ctx.UserId!);
        // The cart is working data, not history, so it is replaced as a whole.
        db.CartItems.RemoveRange(db.CartItems.Where(c => c.CustomerId == ctx.UserId));
        db.CartItems.AddRange(lines);
    }
    public static async Task<List<CartItem>> BuildLinesAsync(EventBox.Web.Data.AppDbContext db, JsonArray incoming, string customerId)
    {
        SyncHelpers.Require(incoming.Count <= 60, "Your cart can contain at most 60 selections.");
        var lines = new List<CartItem>();
        foreach (var o in incoming.Objects())
        {
            SyncHelpers.Require((o["options"] is null or JsonObject) && (o["customization"] is null or JsonObject), "Invalid product options.");
            var productId = o.FirstStr("id", "productId");
            var qty = o.Int("quantity");
            SyncHelpers.Require(qty is >= 1, "Cart quantities must be positive whole numbers.");
            var product = SyncHelpers.ReadWithPictures(db.Products.Include(p => p.Variants).Include(p => p.ShopOwner).AsSplitQuery().Where(p => p.ClientId == productId)).FirstOrDefault();
            SyncHelpers.Require(product != null && ProductProjector.CatalogueVisible(product), "This product is unavailable.");
            var variantId = o.Str("variantId") ?? (o["options"] as JsonObject)?.Str("variantId");
            var variant = variantId == null ? null : product!.Variants.FirstOrDefault(v => v.ClientId == variantId);
            SyncHelpers.Require(variantId == null || variant != null, "The selected option is invalid.");
            SyncHelpers.Require(product!.Variants.Count == 0 || variant != null, "Choose a product option.");
            SyncHelpers.Require(variant == null || variant.Available, "This option is unavailable.");
            var selectedOptions = (o["options"] as JsonObject)?.DeepClone().AsObject() ?? new JsonObject();
            if (variant != null) { selectedOptions.Remove("variantId"); selectedOptions.Remove("label"); selectedOptions.Remove("variantName"); }
            var options = Canonical(selectedOptions)!.ToJsonString();
            var customization = Canonical(o["customization"] ?? new JsonObject())!.ToJsonString();
            var existing = lines.FirstOrDefault(line => line.ProductId == product!.Id && line.VariantId == variant?.Id && line.OptionsJson == options && line.CustomizationJson == customization);
            if (existing != null) { existing.Quantity = checked(existing.Quantity + qty!.Value); continue; }
            lines.Add(new CartItem
            {
                CustomerId = customerId, ProductId = product!.Id, VariantId = variant?.Id, Quantity = qty!.Value,
                OptionsJson = options, CustomizationJson = customization,
                ClientJson = o.ToJsonString()
            });
        }
        foreach (var group in lines.GroupBy(l => l.ProductId))
        {
            var stock = await db.Products.Where(p => p.Id == group.Key).Select(p => p.StockQuantity).FirstAsync();
            SyncHelpers.Require(group.Sum(l => l.Quantity) <= stock, $"Only {stock} units are available.");
        }
        foreach (var group in lines.Where(line => line.VariantId != null).GroupBy(line => line.VariantId))
        {
            var variant = await db.ProductVariants.FirstAsync(v => v.Id == group.Key);
            SyncHelpers.Require(variant.Available && group.Sum(line => line.Quantity) <= variant.StockQuantity, "The selected option has insufficient stock.");
        }
        return lines;
    }

}
