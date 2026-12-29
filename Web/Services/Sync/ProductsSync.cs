using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

public static class ProductProjector
{
    static readonly Dictionary<string, string> LegacyCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        ["gifts"] = "Gifts", ["flowers"] = "Flowers", ["cakes"] = "Cakes", ["chocolate"] = "Chocolate", ["الشوكولاتة"] = "Chocolate",
        // Same legacy mapping as Share/eventbox-categories.js
        ["birthday gifts"] = "Gifts", ["gift boxes"] = "Gifts"
    };

    public static string? CanonicalCategory(string? value) =>
        value != null && LegacyCategories.TryGetValue(value.Trim(), out var name) ? name : null;

    public static bool CatalogueVisible(Product p) =>
        p.ArchivedAt == null && !SyncHelpers.HiddenProductStatuses.Contains(p.Status) && SyncHelpers.ActiveApproved(p.ShopOwner);

    /// <summary>Which of these products the catalogue shows, without reading the shops' own pictures.</summary>
    public static async Task<HashSet<int>> VisibleIdsAsync(EventBox.Web.Data.AppDbContext db, IEnumerable<int> productIds)
    {
        var ids = productIds.Distinct().ToList();
        if (ids.Count == 0) return [];
        return (await db.Products.AsNoTracking().Where(p => ids.Contains(p.Id) && p.ArchivedAt == null && !SyncHelpers.HiddenProductStatuses.Contains(p.Status)
            && p.ShopOwner.AccountApprovalStatus == "Approved" && p.ShopOwner.AccountAccessStatus == "Active" && p.ShopOwner.DeletedAt == null)
            .Select(p => p.Id).ToListAsync()).ToHashSet();
    }

    public static JsonObject Project(Product p, IEnumerable<InventoryMovement>? movements = null)
    {
        var o = Json.Parse(p.ClientJson);
        var owner = p.ShopOwner;
        var providerKey = owner.ProviderProfile?.ProviderKey ?? owner.Id;
        o["id"] = p.ClientId;
        o.Remove("productId");
        o["name"] = p.Name;
        if (o.ContainsKey("productName")) o["productName"] = p.Name;
        o["category"] = p.Category.Name;
        if (o.ContainsKey("categoryName")) o["categoryName"] = p.Category.Name;
        o["price"] = p.Price;
        o["discountPrice"] = Json.Node(p.DiscountPrice);
        o["stockQuantity"] = p.StockQuantity;
        o["stock"] = p.StockQuantity;
        if (o.ContainsKey("inventory")) o["inventory"] = p.StockQuantity;
        o["availability"] = p.StockQuantity > 0;
        if (p.LowStockLimit != null) o["lowStockLimit"] = p.LowStockLimit;
        o["sku"] = p.Sku ?? "";
        o["description"] = p.Description ?? "";
        o["status"] = p.Status;
        o["image"] = p.ImageUrl ?? "";
        var images = new JsonArray();
        foreach (var i in p.Images.OrderBy(i => i.SortOrder)) images.Add(i.Url);
        o["images"] = images;
        if (p.Variants.Count > 0 || o.ContainsKey("variants"))
        {
            var oldVariants = (o["variants"] as JsonArray)?.OfType<JsonObject>().ToDictionary(v => v.Str("id") ?? "", v => v) ?? [];
            var variants = new JsonArray();
            foreach (var v in p.Variants.OrderBy(v => v.Id))
            {
                var vo = oldVariants.TryGetValue(v.ClientId, out var existing) ? (JsonObject)existing.DeepClone() : new JsonObject();
                vo["id"] = v.ClientId; vo["name"] = v.Name; vo["price"] = Json.Node(v.Price);
                vo["stockQuantity"] = v.StockQuantity; vo["stock"] = v.StockQuantity; vo["available"] = v.Available;
                variants.Add(vo);
            }
            o["variants"] = variants;
        }
        o["providerId"] = providerKey;
        o["shopOwnerId"] = owner.Id;
        if (o.ContainsKey("ownerId")) o["ownerId"] = owner.Id;
        if (o.ContainsKey("storeId")) o["storeId"] = providerKey;
        o["providerName"] = owner.ProviderProfile?.BusinessName ?? owner.Name;
        o["archived"] = p.ArchivedAt != null;
        o["archivedAt"] = Json.Iso(p.ArchivedAt);
        if (p.AdminNote != null) o["adminNote"] = p.AdminNote;
        o["createdAt"] = Json.Iso(p.CreatedAt);
        o["updatedAt"] = Json.Iso(p.UpdatedAt);
        if (movements != null)
        {
            var history = new JsonArray();
            foreach (var m in movements.OrderBy(m => m.CreatedAt)) history.Add(InventoryProjector.Project(m, p, providerKey));
            o["stockAdjustmentHistory"] = history;
        }
        else o.Remove("stockAdjustmentHistory");
        return o;
    }
}

public static class InventoryProjector
{
    public static JsonObject Project(InventoryMovement m, Product p, string providerKey) => new()
    {
        ["id"] = m.ClientId, ["productId"] = p.ClientId, ["providerId"] = providerKey, ["quantity"] = m.QuantityDelta,
        ["previousStock"] = m.PreviousStock, ["stock"] = m.NewStock, ["reason"] = m.Reason, ["actorId"] = m.ActorUserId,
        ["orderId"] = m.Order?.ClientId, ["timestamp"] = Json.Iso(m.CreatedAt), ["variantId"] = m.Variant?.ClientId
    };
}

/// <summary>
/// <c>shopProducts</c>. Customers and coordinators get the public catalogue; a Shop Owner gets only its
/// own products; Admin gets everything. Writes: a Shop Owner may create/edit only its own products,
/// Admin may edit any. Removing a product from the list never deletes it (archive instead), and every
/// stock change is recorded in <see cref="InventoryMovement"/>.
/// </summary>
public sealed class ProductsSync : ISyncHandler
{
    public string Key => "shopProducts";

    /// <summary>Products with everything a card shows. Each shop is read once: a joined query repeats the shop's
    /// whole profile, pictures included, for every one of its products.</summary>
    internal static List<Product> Read(SyncContext ctx, IQueryable<Product> filter)
    {
        var products = SyncHelpers.ReadWithPictures(filter.Include(p => p.Category).Include(p => p.Images).Include(p => p.Variants).AsSplitQuery());
        var ownerIds = products.Select(p => p.ShopOwnerId).Distinct().ToList();
        var owners = ctx.Db.Users.Include(u => u.ProviderProfile).Where(u => ownerIds.Contains(u.Id));
        var tracked = products.Count > 0 && ctx.Db.Entry(products[0]).State != EntityState.Detached;
        var byId = SyncHelpers.ReadWithPictures(tracked ? owners : owners.AsNoTracking()).ToDictionary(u => u.Id);
        foreach (var product in products) product.ShopOwner = byId[product.ShopOwnerId];
        return products;
    }

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.Is(AppRoles.ShopOwner) || ctx.IsAdmin)
        {
            var q = ctx.Db.Products.AsNoTracking();
            if (!ctx.IsAdmin) q = q.Where(p => p.ShopOwnerId == ctx.UserId);
            var products = Read(ctx, q);
            var ids = products.Select(p => p.Id).ToList();
            var movements = (await ctx.Db.InventoryMovements.AsNoTracking().Include(m => m.Order).Include(m => m.Variant)
                .Where(m => ids.Contains(m.ProductId)).ToListAsync()).ToLookup(m => m.ProductId);
            return Json.ToArray(products.Select(p =>
            {
                var row = ProductProjector.Project(p, movements[p.Id]);
                if (ctx.IsAdmin) AdminMedia.Product(row);
                return row;
            }));
        }
        var visible = Read(ctx, ctx.Db.Products.AsNoTracking()
            .Where(p => p.ArchivedAt == null && !SyncHelpers.HiddenProductStatuses.Contains(p.Status)
                        && p.ShopOwner.AccountApprovalStatus == "Approved" && p.ShopOwner.AccountAccessStatus == "Active" && p.ShopOwner.DeletedAt == null));
        return Json.ToArray(visible.Select(p => ProductProjector.Project(p).Without("adminNote"))); // the admin's note is for the shop only
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        // Customers and coordinators cannot change products (checkout stock changes are made by OrderService).
        if (!(ctx.IsAdmin || (ctx.Is(AppRoles.ShopOwner) && ctx.IsApprovedProvider))) return;
        var db = ctx.Db;
        var categories = await db.Categories.ToDictionaryAsync(c => c.Name);
        var records = incoming.Objects().ToList();
        var clientIds = records.Select(r => r.FirstStr("id", "productId")).Where(id => id != null).ToList();
        SyncHelpers.Require(clientIds.Count == clientIds.Distinct().Count(), "Product identity is ambiguous. No products were changed.");
        var existing = Read(ctx, ctx.Db.Products.Where(p => clientIds.Contains(p.ClientId))).ToDictionary(p => p.ClientId);

        foreach (var r in records)
        {
            var clientId = r.FirstStr("id", "productId");
            if (clientId == null) continue;
            existing.TryGetValue(clientId, out var product);
            if (product != null)
            {
                if (!ctx.IsAdmin && product.ShopOwnerId != ctx.UserId) continue; // never touch another shop's product
                if (ctx.IsAdmin) AdminMedia.RestoreProduct(r, ProductProjector.Project(product));
                if (Same(product, r)) continue;
                Update(ctx, product, r, categories);
            }
            else
            {
                var owner = await ResolveOwner(ctx, r);
                if (owner == null) continue; // records of other shops present in an Admin list are not created here
                product = new Product { ClientId = clientId.Length <= 64 ? clientId : Json.NewId("prd"), ShopOwnerId = owner.Id, ShopOwner = owner, CreatedAt = r.Date("createdAt") ?? DateTime.UtcNow };
                Update(ctx, product, r, categories, isNew: true);
                db.Products.Add(product);
                db.AuditLogs.Add(new AuditLog { Type = "PRODUCT_CREATED", ActorId = ctx.UserId, EntityType = "Product", EntityId = product.ClientId });
            }
        }
    }

    static bool Same(Product p, JsonObject r)
    {
        var current = ProductProjector.Project(p);
        foreach (var k in new[] { "stockAdjustmentHistory", "updatedAt", "availability", "providerName", "archived", "archivedAt" }) { current.Remove(k); }
        var incoming = (JsonObject)r.DeepClone();
        foreach (var k in new[] { "stockAdjustmentHistory", "updatedAt", "availability", "providerName", "archived", "archivedAt", "__source" }) incoming.Remove(k);
        return JsonNode.DeepEquals(current, incoming);
    }

    async Task<ApplicationUser?> ResolveOwner(SyncContext ctx, JsonObject r)
    {
        if (ctx.Is(AppRoles.ShopOwner))
        {
            // A new record must not claim another shop.
            var claims = new[] { "providerId", "shopOwnerId", "ownerId", "storeId" }.Select(name => r.Str(name)).Where(v => v != null).ToList();
            var me = await ctx.Db.Users.Include(u => u.ProviderProfile).FirstAsync(u => u.Id == ctx.UserId);
            SyncHelpers.Require(claims.All(c => c == me.Id || c == me.ProviderProfile?.ProviderKey), "A product can only be added to your own shop.");
            return me;
        }
        var claim = r.FirstStr("shopOwnerId", "providerId", "ownerId", "storeId");
        if (claim == null) return null;
        var owner = await ctx.Db.Users.Include(u => u.ProviderProfile)
            .FirstOrDefaultAsync(u => u.AppRole == AppRoles.ShopOwner && (u.Id == claim || u.ProviderProfile!.ProviderKey == claim));
        SyncHelpers.Require(owner != null && SyncHelpers.ActiveApproved(owner), "Select one approved, active Shop Owner.");
        return owner;
    }

    static void Update(SyncContext ctx, Product p, JsonObject r, Dictionary<string, Category> categories, bool isNew = false)
    {
        var name = r.FirstStr("name", "productName");
        var category = ProductProjector.CanonicalCategory(r.FirstStr("category", "categoryName"));
        var status = r.Str("status", 16) ?? "Active";
        SyncHelpers.Require(name != null && name.Length <= 180, "Product name is required (180 characters at most).");
        SyncHelpers.Require(category != null, "Choose one of the categories: Gifts, Cakes, Chocolate or Flowers.");
        if (ctx.Is(AppRoles.ShopOwner))
            SyncHelpers.Require(ProviderProductCategories.CanAssign(p.ShopOwner, category), "This product category is not approved for your shop. Choose one of your approved business activities.");
        var price = r.Dec("price");
        SyncHelpers.Require(price is >= 0 and < 100_000_000m, "Enter a valid non-negative price.");
        var stockValue = r.Dec("stockQuantity") ?? r.Dec("stock") ?? r.Dec("inventory") ?? 0;
        SyncHelpers.Require(stockValue >= 0 && stockValue == decimal.Truncate(stockValue) && stockValue <= int.MaxValue, "Stock must be a non-negative whole number.");
        var discount = r.Dec("discountPrice");
        SyncHelpers.Require(discount is null or >= 0, "Enter a valid discount price.");

        p.Name = name!;
        p.Category = categories[category!];
        p.Price = decimal.Round(price!.Value, 2);
        p.DiscountPrice = discount is null ? null : decimal.Round(discount.Value, 2);
        p.Sku = r.Str("sku", 80);
        p.Description = r.Str("description", 4000);
        p.LowStockLimit = r.Int("lowStockLimit");
        var previousImages = p.Images.Select(i => i.Url).Append(p.ImageUrl).Where(v => v != null).ToHashSet();
        var processed = new Dictionary<string, string>();
        string? NormalizeImage(string? value)
        {
            if (string.IsNullOrWhiteSpace(value)) return value;
            if (value == "🎁") return null; // The existing optional-image placeholder is not an upload.
            // Do not re-encode or reject historical images when editing other product fields.
            if (previousImages.Contains(value)) return value;
            if (!processed.TryGetValue(value, out var normalized))
                processed[value] = normalized = ProductImageProcessor.Normalize(value);
            return normalized;
        }
        p.ImageUrl = NormalizeImage(r.Str("image", ProductImageProcessor.MaxDataUrlLength + 1) ?? r.Str("imageUrl", ProductImageProcessor.MaxDataUrlLength + 1));
        if (r.ContainsKey("image")) r["image"] = p.ImageUrl;
        if (r.ContainsKey("imageUrl")) r["imageUrl"] = p.ImageUrl;
        if (r.ContainsKey("adminNote") && ctx.IsAdmin) p.AdminNote = r.Str("adminNote", 1000);
        var archived = status == "Archived" || r.Bool("archived");
        // A product the admin hides stays hidden until the admin shows it again. Kept in ClientJson as "adminHold".
        var hides = archived || SyncHelpers.HiddenProductStatuses.Contains(status);
        var wasHidden = p.ArchivedAt != null || SyncHelpers.HiddenProductStatuses.Contains(p.Status);
        var hold = !isNew && Json.Parse(p.ClientJson).Bool("adminHold");
        if (ctx.IsAdmin) hold = !isNew && hides && (hold || !wasHidden);
        else SyncHelpers.Require(!hold || hides, $"\"{p.Name}\" was hidden by the Élora team. Contact support to show it again.");
        p.Status = status;
        p.ArchivedAt = archived ? p.ArchivedAt ?? DateTime.UtcNow : null;
        p.UpdatedAt = DateTime.UtcNow;

        // Images (replaceable: they are presentation data, not history).
        SyncHelpers.Require(!r.ContainsKey("images") || r["images"] is JsonArray, "Product images must be a list.");
        var urls = r["images"] is JsonArray suppliedImages
            ? suppliedImages.Select(n => n?.GetValueKind() == System.Text.Json.JsonValueKind.String ? n.GetValue<string>() : (n as JsonObject)?.Str("url", ProductImageProcessor.MaxDataUrlLength + 1) ?? (n as JsonObject)?.Str("src", ProductImageProcessor.MaxDataUrlLength + 1)).Where(u => !string.IsNullOrWhiteSpace(u)).ToList()
            : p.Images.OrderBy(i => i.SortOrder).Select(i => (string?)i.Url).ToList();
        // Six distinct photos including the cover. Historical larger galleries remain editable.
        var previousCount = previousImages.Count;
        SyncHelpers.Require(urls.Count <= Math.Max(6, p.Images.Count), "Use at most six product images.");
        SyncHelpers.Require(urls.Append(p.ImageUrl).Where(u => !string.IsNullOrWhiteSpace(u)).Distinct().Count() <= Math.Max(6, previousCount), "Use at most six product images including the main photo.");
        urls = urls.Select(u => NormalizeImage(u)).ToList();
        urls = urls.Where(u => !string.IsNullOrWhiteSpace(u)).Distinct().ToList();
        if (string.IsNullOrWhiteSpace(p.ImageUrl) && urls.Count > 0) p.ImageUrl = urls[0];
        if (r.ContainsKey("images")) r["images"] = new JsonArray(urls.Select(u => (JsonNode?)JsonValue.Create(u)).ToArray());
        var currentUrls = p.Images.OrderBy(i => i.SortOrder).Select(i => i.Url).ToList();
        if (!urls.SequenceEqual(currentUrls))
        {
            foreach (var old in p.Images.ToList()) ctx.Db.ProductImages.Remove(old);
            p.Images.Clear();
            for (var i = 0; i < urls.Count; i++) p.Images.Add(new ProductImage { Url = urls[i]!, SortOrder = i });
        }

        // Variants: matched by id, never deleted (they may be referenced by orders) - missing ones become unavailable.
        if (r["variants"] is JsonArray variants)
        {
            var seen = new HashSet<string>();
            foreach (var v in variants.OfType<JsonObject>())
            {
                var vid = v.Str("id", 64) ?? Json.NewId("var");
                seen.Add(vid);
                var variant = p.Variants.FirstOrDefault(x => x.ClientId == vid);
                if (variant == null) { variant = new ProductVariant { ClientId = vid }; p.Variants.Add(variant); }
                variant.Name = v.FirstStr("name", "label", "value") ?? "Option";
                var vp = v.Dec("price");
                SyncHelpers.Require(vp is null or >= 0, "Enter a valid variant price.");
                variant.Price = vp;
                var vs = v.Dec("stockQuantity") ?? v.Dec("stock") ?? 0;
                SyncHelpers.Require(vs >= 0 && vs == decimal.Truncate(vs), "Variant stock must be a non-negative whole number.");
                variant.StockQuantity = (int)vs;
                variant.Available = !(v.TryGetPropertyValue("available", out var a) && a?.GetValueKind() == System.Text.Json.JsonValueKind.False);
            }
            foreach (var missing in p.Variants.Where(x => !seen.Contains(x.ClientId))) missing.Available = false;
        }

        var newStock = (int)stockValue;
        if (isNew || newStock != p.StockQuantity)
        {
            var reason = (r["stockAdjustmentHistory"] as JsonArray)?.OfType<JsonObject>().LastOrDefault()?.Str("reason", 120)
                         ?? (isNew ? "Initial stock" : "Stock adjustment");
            if (!isNew || newStock != 0)
                ctx.Db.InventoryMovements.Add(new InventoryMovement
                {
                    ClientId = Json.NewId("mov"), Product = p, ActorUserId = ctx.UserId!, QuantityDelta = newStock - (isNew ? 0 : p.StockQuantity),
                    PreviousStock = isNew ? 0 : p.StockQuantity, NewStock = newStock, Reason = reason
                });
            p.StockQuantity = newStock;
        }

        var stored = (JsonObject)r.DeepClone();
        foreach (var k in new[] { "stockAdjustmentHistory", "__source", "password", "adminHold" }) stored.Remove(k);
        if (hold) stored["adminHold"] = true;
        p.ClientJson = stored.ToJsonString();
    }
}

/// <summary><c>eb.inventoryMovements</c>: read-only. Movements are written only by the server.</summary>
public sealed class InventorySync : ISyncHandler
{
    public string Key => "eb.inventoryMovements";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!(ctx.IsAdmin || ctx.Is(AppRoles.ShopOwner))) return new JsonArray();
        var q = ctx.Db.InventoryMovements.AsNoTracking().Include(m => m.Order).Include(m => m.Variant)
            .Include(m => m.Product).ThenInclude(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile).AsQueryable();
        if (!ctx.IsAdmin) q = q.Where(m => m.Product.ShopOwnerId == ctx.UserId);
        var list = await q.OrderBy(m => m.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(m => InventoryProjector.Project(m, m.Product, m.Product.ShopOwner.ProviderProfile?.ProviderKey ?? m.Product.ShopOwnerId)));
    }

    public Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming) => Task.CompletedTask;
}
