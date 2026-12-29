using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>Builds the order JSON shape created by createOrder() in js/eventbox-transactions.js.</summary>
public static class OrderProjector
{
    public static string ImageUrl(string? snapshot, string? current = null)
    {
        var value = string.IsNullOrWhiteSpace(snapshot) ? current ?? "" : snapshot.Trim();
        if (value.StartsWith("<", StringComparison.Ordinal)) {
            var match = System.Text.RegularExpressions.Regex.Match(value, "src\\s*=\\s*[\"']([^\"']+)", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
            value = match.Success ? System.Net.WebUtility.HtmlDecode(match.Groups[1].Value) : current ?? "";
        }
        return value;
    }

    /// <summary>Gives each fulfilment its shop without the shop's own pictures: only its id and key are shown.</summary>
    public static async Task AttachShopsAsync(EventBox.Web.Data.AppDbContext db, IReadOnlyCollection<Order> orders)
    {
        var fulfillments = orders.SelectMany(o => o.Fulfillments).ToList();
        var ids = fulfillments.Select(f => f.ShopOwnerId).Distinct().ToList();
        if (ids.Count == 0) return;
        var shops = await db.Users.AsNoTracking().Where(u => ids.Contains(u.Id)).Select(u => new ApplicationUser
        {
            Id = u.Id, ProviderProfile = u.ProviderProfile == null ? null : new ProviderProfile { ProviderKey = u.ProviderProfile.ProviderKey }
        }).ToDictionaryAsync(u => u.Id);
        foreach (var f in fulfillments) f.ShopOwner = shops[f.ShopOwnerId];
    }

    static string Picture(OrderItem i, IReadOnlySet<int>? catalogue)
    {
        var image = ImageUrl(i.ImageUrl, i.Product.ImageUrl);
        // The catalogue address always shows the product's current picture, so an older order picture stays as it was bought.
        return catalogue?.Contains(i.ProductId) == true && image == i.Product.ImageUrl ? CatalogueMedia.Cover(i.Product.ClientId, image) : image;
    }

    /// <param name="catalogue">Ids of products customers can see now; their pictures are sent as catalogue addresses.</param>
    public static JsonObject Project(Order o, string? onlyShopOwnerId = null, IReadOnlySet<int>? catalogue = null)
    {
        var fulfillments = o.Fulfillments.Where(f => onlyShopOwnerId == null || f.ShopOwnerId == onlyShopOwnerId).ToList();
        var shownIds = fulfillments.Select(f => f.Id).ToHashSet();
        var items = new JsonArray();
        foreach (var i in o.Items.Where(i => shownIds.Contains(i.FulfillmentId)).OrderBy(i => i.Id))
        {
            var f = fulfillments.First(x => x.Id == i.FulfillmentId);
            var owner = f.ShopOwner;
            var providerKey = owner.ProviderProfile?.ProviderKey ?? owner.Id;
            items.Add(new JsonObject
            {
                ["id"] = i.Product.ClientId, ["productId"] = i.Product.ClientId, ["productSourceKey"] = "shopProducts",
                ["name"] = i.ProductName, ["description"] = i.Product.Description ?? "", ["category"] = i.CategoryName ?? "",
                ["sku"] = i.Sku ?? "", ["image"] = Picture(i, catalogue), ["images"] = new JsonArray(),
                ["price"] = i.UnitPrice, ["quantity"] = i.Quantity,
                ["options"] = JsonNode.Parse(i.OptionsJson ?? "{}"), ["customization"] = JsonNode.Parse(i.CustomizationJson ?? "{}"),
                ["variantId"] = i.Variant?.ClientId, ["providerId"] = providerKey, ["shopOwnerId"] = owner.Id, ["providerRole"] = AppRoles.ShopOwner,
                ["providerName"] = f.StoreName, ["stockReserved"] = true, ["stockRestored"] = i.StockRestored
            });
        }
        var fo = new JsonObject();
        foreach (var f in fulfillments)
        {
            var history = new JsonArray();
            foreach (var h in f.History.OrderBy(h => h.Timestamp).ThenBy(h => h.Id))
                history.Add(new JsonObject { ["status"] = h.Status, ["timestamp"] = Json.Iso(h.Timestamp), ["actorId"] = h.ActorId, ["providerId"] = f.ShopOwner.ProviderProfile?.ProviderKey ?? f.ShopOwnerId, ["reason"] = h.Reason ?? "" });
            var entry = new JsonObject { ["providerId"] = f.ShopOwner.ProviderProfile?.ProviderKey ?? f.ShopOwnerId, ["storeName"] = f.StoreName, ["status"] = f.Status, ["history"] = history };
            if (f.TrackingNumber != null) entry["trackingNumber"] = f.TrackingNumber;
            fo[f.ShopOwnerId] = entry;
        }
        var delivery = Json.Parse(o.DeliveryJson);
        delivery["fullName"] = o.DeliveryName; delivery["phone"] = o.DeliveryPhone; delivery["email"] = o.DeliveryEmail;
        delivery["city"] = o.DeliveryCity; delivery["address"] = o.DeliveryAddress;

        if (delivery["method"] == null && delivery["type"] != null) delivery["method"] = delivery["type"]!.DeepClone();
        delivery["notes"] = o.DeliveryNotes ?? delivery["notes"]?.GetValue<string>() ?? "";

        // A Shop Owner sees only its own part: totals are its own items, and the overall status is its fulfilment's status.
        decimal subtotal = onlyShopOwnerId == null ? o.Subtotal : o.Items.Where(i => shownIds.Contains(i.FulfillmentId)).Sum(i => i.UnitPrice * i.Quantity);
        var status = onlyShopOwnerId == null ? (o.Fulfillments.Count > 0 ? OrderService.Aggregate(o) : o.Status) : fulfillments.FirstOrDefault()?.Status ?? o.Status;
        var statusHistory = new JsonArray();
        foreach (var h in o.History.Where(h => h.FulfillmentId == null).OrderBy(h => h.Timestamp).ThenBy(h => h.Id))
            statusHistory.Add(new JsonObject { ["status"] = h.Status, ["timestamp"] = Json.Iso(h.Timestamp), ["actorId"] = h.ActorId, ["reason"] = h.Reason ?? "" });

        var result = new JsonObject
        {
            ["id"] = o.ClientId, ["orderNumber"] = o.OrderNumber, ["requestId"] = o.RequestId, ["customerId"] = o.CustomerId,
            ["customer"] = new JsonObject { ["id"] = o.CustomerId, ["fullName"] = o.DeliveryName, ["email"] = o.DeliveryEmail, ["phone"] = o.DeliveryPhone },
            ["items"] = items, ["delivery"] = delivery, ["paymentMethod"] = o.PaymentMethod, ["paymentStatus"] = o.PaymentStatus,
            ["subtotal"] = decimal.Round(subtotal, 2), ["deliveryPrice"] = onlyShopOwnerId == null ? o.DeliveryFee : 0m,
            ["total"] = onlyShopOwnerId == null ? o.Total : decimal.Round(subtotal, 2),
            ["status"] = status, ["fulfillments"] = fo, ["createdAt"] = Json.Iso(o.CreatedAt), ["updatedAt"] = Json.Iso(o.UpdatedAt),
            ["statusHistory"] = statusHistory
        };
        if (o.CancellationReason != null) result["cancellationReason"] = o.CancellationReason;
        if (fulfillments.Count == 1 && fulfillments[0].TrackingNumber != null) result["trackingNumber"] = fulfillments[0].TrackingNumber;
        return result;
    }
}

/// <summary><c>eb.orders</c>: read-only projection. Orders are created and changed only through
/// <see cref="OrderService"/> (the page functions are routed there by the bridge script).</summary>
public sealed class OrdersSync : ISyncHandler
{
    public string Key => "eb.orders";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || ctx.Is(AppRoles.EventCoordinator)) return new JsonArray();
        var q = ctx.Db.Orders.AsNoTracking().AsSplitQuery()
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .Include(o => o.Items).ThenInclude(i => i.Variant)
            .Include(o => o.Fulfillments).ThenInclude(f => f.History)
            .Include(o => o.History).AsQueryable();
        if (ctx.Is(AppRoles.Customer)) q = q.Where(o => o.CustomerId == ctx.UserId);
        else if (ctx.Is(AppRoles.ShopOwner)) q = q.Where(o => o.Fulfillments.Any(f => f.ShopOwnerId == ctx.UserId));
        var orders = SyncHelpers.ReadWithPictures(q.OrderBy(o => o.CreatedAt));
        await OrderProjector.AttachShopsAsync(ctx.Db, orders);
        var catalogue = ctx.Is(AppRoles.Customer) ? await ProductProjector.VisibleIdsAsync(ctx.Db, orders.SelectMany(o => o.Items).Select(i => i.ProductId)) : null;
        return Json.ToArray(orders.Select(o =>
        {
            var row = OrderProjector.Project(o, ctx.Is(AppRoles.ShopOwner) ? ctx.UserId : null, catalogue);
            if (ctx.IsAdmin) AdminMedia.Order(row);
            return row;
        }));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}
