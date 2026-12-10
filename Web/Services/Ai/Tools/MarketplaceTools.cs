using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Ai.Tools;

// The Phase 6 read-only tools. Every one reuses the marketplace's existing rules instead of its own:
//  products  → ProductProjector.CatalogueVisible (what the catalogue shows), GiftRecommendationService.EligiblePredicate
//              (purchasable: active, approved shop, stock, valid price, available option) and PurchasePrice (the price
//              checkout charges: base price or the cheapest available option);
//  orders    → CustomerOrdersQueryService (always scoped to the signed-in customer);
//  bookings  → BookingsSync.ProjectAsync (customer-scoped read used by the bookings pages).
// The customer is always context.User (server session). No tool takes a customer id, and none writes anything.

/// <summary>Arguments shared by the three single-product tools. "current" = the product page the customer is on;
/// "named" = a product whose catalogue name the customer wrote.</summary>
public sealed record ProductRefArgs(string Product, string? ProductName);

static class ProductLookup
{
    public static readonly Func<Product, bool> Purchasable = GiftRecommendationService.EligiblePredicate.Compile();

    public static JsonObject Schema() => AiSchema.Object(AiSchema.Props(
        ("product", AiSchema.Enum(["current", "named"])),
        ("productName", AiSchema.String(80, nullable: true, minLength: 1))));

    public static ProductRefArgs Map(JsonObject a) => new(AiJson.Str(a["product"])!, AiJson.Str(a["productName"]));

    static IQueryable<Product> Rows(AppDbContext db) => db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants)
        .Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile);

    /// <summary>Finds one catalogue-visible product. Hidden, archived or unapproved-shop products are reported exactly like
    /// a product that does not exist, so nothing about them leaks.</summary>
    public static async Task<(Product? Product, AiToolResult? Problem)> ResolveAsync(AppDbContext db, ProductRefArgs args, AiToolContext c, CancellationToken ct)
    {
        if (args.Product == "current")
        {
            if (c.CurrentProductId == null) return (null, AiToolResult.Clarify(c.Arabic ? "أي منتج تقصد؟ افتح صفحة المنتج أو اكتب اسمه." : "Which product do you mean? Open the product page or write its name."));
            var p = await Rows(db).FirstOrDefaultAsync(x => x.ClientId == c.CurrentProductId, ct);
            return p != null && ProductProjector.CatalogueVisible(p) ? (p, null) : (null, NotFound(c));
        }
        var name = args.ProductName?.Trim();
        if (string.IsNullOrEmpty(name)) return (null, AiToolResult.Clarify(c.Arabic ? "اكتب اسم المنتج الذي تسأل عنه." : "Please write the name of the product you're asking about."));
        var rows = (await Rows(db).Where(p => p.Name.Contains(name)).Take(20).ToListAsync(ct)).Where(ProductProjector.CatalogueVisible).ToList();
        var exact = rows.Where(p => string.Equals(p.Name.Trim(), name, StringComparison.OrdinalIgnoreCase)).ToList();
        var matches = exact.Count > 0 ? exact : rows;
        if (matches.Count == 0) return (null, NotFound(c));
        if (matches.Count > 1)
            return (null, AiToolResult.Clarify(c.Arabic ? "وجدت أكثر من منتج بهذا الاسم. أيها تقصد؟" : "More than one product matches that name. Which one do you mean?",
                new JsonObject { ["candidates"] = new JsonArray(matches.Take(3).Select(p => (JsonNode)p.Name).ToArray()) }));
        return (matches[0], null);
    }

    static AiToolResult NotFound(AiToolContext c) => AiToolResult.NotFound(c.Arabic ? "لم أجد هذا المنتج في المتجر." : "I couldn't find that product in the shop.");

    public static string Shop(Product p) => p.ShopOwner.ProviderProfile?.BusinessName is { Length: > 0 } b ? b : p.ShopOwner.Name;

    public static (bool Available, string Label) Stock(Product p, bool arabic)
    {
        var available = Purchasable(p);
        var stock = p.Variants.Count == 0 ? p.StockQuantity : Math.Min(p.StockQuantity, p.Variants.Where(v => v.Available && v.StockQuantity > 0).Sum(v => v.StockQuantity));
        var label = !available ? (arabic ? "غير متوفر حاليًا" : "Out of stock")
            : stock <= 5 ? (arabic ? $"متبقٍ {stock} فقط" : $"Only {stock} left") : (arabic ? "متوفر" : "In stock");
        return (available, label);
    }

    /// <summary>The price checkout charges (base price, or the cheapest available option). Null when the stored price
    /// is not valid; a zero or negative price is never shown.</summary>
    public static decimal? Price(Product p)
    {
        var price = GiftRecommendationService.PurchasePrice(p);
        return price > 0 && p.Price > 0 ? decimal.Round(price, 2) : null;
    }

    public static (decimal Min, decimal Max)? OptionRange(Product p)
    {
        var prices = p.Variants.Where(v => v.Available && v.StockQuantity > 0 && (v.Price ?? p.Price) > 0).Select(v => v.Price ?? p.Price).ToList();
        return prices.Count == 0 ? null : (prices.Min(), prices.Max());
    }

    public static string Short(string? s, int max) => string.IsNullOrWhiteSpace(s) ? "" : (s = Regex.Replace(s.Trim(), @"\s+", " ")).Length <= max ? s : s[..max].TrimEnd() + "…";
}

public sealed class SearchProductsTool(AppDbContext db, Search.SemanticProductSearch search) : AiTool<SearchProductsTool.Args>
{
    public sealed record Args(string? SearchText, string? Category, decimal? MaxPrice, int Limit);
    public const string ToolName = "SearchProducts";
    public override string Name => ToolName;
    public override string Description => "Find available products by words, category and/or maximum price (JOD).";
    public override IReadOnlyCollection<string> Roles { get; } = [AppRoles.Customer];
    public override JsonObject ArgumentsSchema { get; } = AiSchema.Object(AiSchema.Props(
        ("searchText", AiSchema.String(60, nullable: true, minLength: 1)),
        ("category", AiSchema.String(40, nullable: true, minLength: 1)),
        ("maxPrice", AiSchema.Number(1, 100_000, nullable: true)),
        ("limit", AiSchema.Integer(1, 5, nullable: true))));

    protected override Args Map(JsonObject a) => new(AiJson.Str(a["searchText"]), AiJson.Str(a["category"]), AiJson.Dec(a["maxPrice"]), AiJson.Int(a["limit"]) ?? 5);

    protected override async Task<AiToolResult> ExecuteAsync(Args a, AiToolContext c, CancellationToken ct)
    {
        if (a.SearchText == null && a.Category == null && a.MaxPrice == null)
            return AiToolResult.Clarify(c.Arabic ? "ما نوع المنتج الذي تبحث عنه؟" : "What kind of product are you looking for?");
        var category = a.Category;
        var explicitCategory = a.Category != null;
        var words = new List<string>();
        if (a.SearchText != null)
        {
            // A known concept ("كيك", "roses") becomes its catalogue category; otherwise its English terms are searched.
            var concept = GiftLexicon.Topics.FirstOrDefault(t => GiftLexicon.Mentions(ArabicText.Fold(a.SearchText), t));
            if (concept?.Category != null && category == null) category = concept.Category;
            else words.AddRange(concept == null ? [ArabicText.Fold(a.SearchText)] : concept.Terms.Where(t => t.All(ch => ch < 128)).Take(6));
        }
        var categories = await db.Categories.AsNoTracking().Select(x => x.Name).ToListAsync(ct);
        if (category != null)
        {
            var known = categories.FirstOrDefault(n => string.Equals(n, category, StringComparison.OrdinalIgnoreCase));
            if (known == null) return AiToolResult.NotFound(c.Arabic ? "هذا التصنيف غير موجود في المتجر." : "That category isn't in the shop.");
            category = known;
        }
        if (a.SearchText != null)
        {
            // Search text → hybrid keyword + meaning ranking inside the same purchasable set, category and budget filters.
            // A category implied by a concept ("بوكس" → Gifts) only ranks; an explicitly requested category filters.
            var outcome = await search.SearchAsync(a.SearchText, new Search.SearchFilters(explicitCategory ? category : null, a.MaxPrice), 50, ct);
            return AiToolResult.Ok(new JsonObject
            {
                ["count"] = outcome.Hits.Count, ["mode"] = outcome.Mode,
                ["filters"] = new JsonObject { ["searchText"] = a.SearchText, ["category"] = explicitCategory ? category : null, ["maxPrice"] = a.MaxPrice, ["currency"] = "JOD" },
                ["results"] = new JsonArray(outcome.Hits.Take(a.Limit).Select(h => (JsonNode)new JsonObject
                {
                    ["productId"] = h.Product.ClientId, ["name"] = h.Product.Name, ["category"] = h.Product.Category.Name, ["shop"] = ProductLookup.Shop(h.Product),
                    ["price"] = decimal.Round(h.Price, 2), ["hasOptions"] = h.Product.Variants.Count > 0, ["stock"] = ProductLookup.Stock(h.Product, c.Arabic).Label
                }).ToArray())
            });
        }
        var query = db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants).Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile)
            .Where(GiftRecommendationService.EligiblePredicate);
        if (category != null) query = query.Where(p => p.Category.Name == category);
        var rows = await query.OrderBy(p => p.Id).Take(500).ToListAsync(ct);
        var found = rows.Where(p => words.Count == 0 || words.Any(w => ArabicText.ContainsTerm(ArabicText.Fold($"{p.Name} {p.Description} {p.Category.Name}"), w)))
            .Select(p => (P: p, Price: ProductLookup.Price(p)))
            .Where(x => x.Price != null && (a.MaxPrice == null || x.Price <= a.MaxPrice))
            .OrderBy(x => x.Price).ThenBy(x => x.P.Name).ToList();
        return AiToolResult.Ok(new JsonObject
        {
            ["count"] = found.Count,
            ["filters"] = new JsonObject { ["searchText"] = words.Count == 0 ? null : a.SearchText, ["category"] = category, ["maxPrice"] = a.MaxPrice, ["currency"] = "JOD" },
            ["results"] = new JsonArray(found.Take(a.Limit).Select(x => (JsonNode)new JsonObject
            {
                ["productId"] = x.P.ClientId, ["name"] = x.P.Name, ["category"] = x.P.Category.Name, ["shop"] = ProductLookup.Shop(x.P),
                ["price"] = x.Price, ["hasOptions"] = x.P.Variants.Count > 0, ["stock"] = ProductLookup.Stock(x.P, c.Arabic).Label
            }).ToArray())
        });
    }
}

public sealed class GetProductDetailsTool(AppDbContext db) : AiTool<ProductRefArgs>
{
    public const string ToolName = "GetProductDetails";
    public override string Name => ToolName;
    public override string Description => "Describe one product: name, category, shop, short description, price and availability.";
    public override IReadOnlyCollection<string> Roles { get; } = [AppRoles.Customer];
    public override JsonObject ArgumentsSchema { get; } = ProductLookup.Schema();
    protected override ProductRefArgs Map(JsonObject a) => ProductLookup.Map(a);

    protected override async Task<AiToolResult> ExecuteAsync(ProductRefArgs a, AiToolContext c, CancellationToken ct)
    {
        var (p, problem) = await ProductLookup.ResolveAsync(db, a, c, ct);
        if (p == null) return problem!;
        var (available, label) = ProductLookup.Stock(p, c.Arabic);
        return AiToolResult.Ok(new JsonObject
        {
            ["productId"] = p.ClientId, ["name"] = p.Name, ["category"] = p.Category.Name, ["shop"] = ProductLookup.Shop(p),
            ["description"] = ProductLookup.Short(p.Description, 300), ["price"] = ProductLookup.Price(p), ["currency"] = "JOD",
            ["hasOptions"] = p.Variants.Count > 0, ["available"] = available, ["stock"] = label
        });
    }
}

public sealed class CheckProductAvailabilityTool(AppDbContext db) : AiTool<ProductRefArgs>
{
    public const string ToolName = "CheckProductAvailability";
    public override string Name => ToolName;
    public override string Description => "Whether one product can be ordered now, and how many options are available.";
    public override IReadOnlyCollection<string> Roles { get; } = [AppRoles.Customer];
    public override JsonObject ArgumentsSchema { get; } = ProductLookup.Schema();
    protected override ProductRefArgs Map(JsonObject a) => ProductLookup.Map(a);

    protected override async Task<AiToolResult> ExecuteAsync(ProductRefArgs a, AiToolContext c, CancellationToken ct)
    {
        var (p, problem) = await ProductLookup.ResolveAsync(db, a, c, ct);
        if (p == null) return problem!;
        var (available, label) = ProductLookup.Stock(p, c.Arabic);
        return AiToolResult.Ok(new JsonObject
        {
            ["productId"] = p.ClientId, ["name"] = p.Name, ["available"] = available, ["stock"] = label,
            ["options"] = p.Variants.Count, ["availableOptions"] = p.Variants.Count(v => v.Available && v.StockQuantity > 0 && (v.Price ?? p.Price) > 0)
        });
    }
}

public sealed class GetProductPriceTool(AppDbContext db) : AiTool<ProductRefArgs>
{
    public const string ToolName = "GetProductPrice";
    public override string Name => ToolName;
    public override string Description => "The current price of one product in JOD (the price checkout charges).";
    public override IReadOnlyCollection<string> Roles { get; } = [AppRoles.Customer];
    public override JsonObject ArgumentsSchema { get; } = ProductLookup.Schema();
    protected override ProductRefArgs Map(JsonObject a) => ProductLookup.Map(a);

    protected override async Task<AiToolResult> ExecuteAsync(ProductRefArgs a, AiToolContext c, CancellationToken ct)
    {
        var (p, problem) = await ProductLookup.ResolveAsync(db, a, c, ct);
        if (p == null) return problem!;
        var price = ProductLookup.Price(p);
        if (price == null) return AiToolResult.Unavailable(c.Arabic ? "سعر هذا المنتج غير متاح حاليًا." : "This product's price isn't available right now.");
        var range = ProductLookup.OptionRange(p);
        return AiToolResult.Ok(new JsonObject
        {
            ["productId"] = p.ClientId, ["name"] = p.Name, ["price"] = price, ["currency"] = "JOD",
            ["hasOptions"] = p.Variants.Count > 0, ["optionPriceMin"] = range?.Min, ["optionPriceMax"] = range?.Max,
            ["available"] = ProductLookup.Stock(p, c.Arabic).Available
        });
    }
}

/// <summary>Order and booking references the customer may write. Anything else is not a reference.</summary>
public static partial class CustomerRefs
{
    [GeneratedRegex(@"\b(?:EV-[A-Z0-9]{6,24}|ord_[a-z0-9]{6,40})\b", RegexOptions.IgnoreCase)] public static partial Regex Order();
    [GeneratedRegex(@"\b(?:BK-[A-Z0-9]{6,24}|booking_[a-z0-9]{6,40})\b", RegexOptions.IgnoreCase)] public static partial Regex Booking();
}

public sealed class GetCustomerOrderStatusTool(AppDbContext db) : AiTool<GetCustomerOrderStatusTool.Args>
{
    public sealed record Args(string? OrderNumber);
    public const string ToolName = "GetCustomerOrderStatus";
    public override string Name => ToolName;
    public override string Description => "Status of the signed-in customer's order (by order number), or of their latest orders.";
    public override IReadOnlyCollection<string> Roles { get; } = [AppRoles.Customer];
    public override JsonObject ArgumentsSchema { get; } = AiSchema.Object(AiSchema.Props(("orderNumber", AiSchema.String(40, nullable: true, minLength: 3))));

    protected override Args Map(JsonObject a)
    {
        var n = AiJson.Str(a["orderNumber"])?.Trim();
        if (n != null && !CustomerRefs.Order().IsMatch(n)) throw new AiToolArgumentException("orderNumber is not an order reference");
        return new(n);
    }

    protected override async Task<AiToolResult> ExecuteAsync(Args a, AiToolContext c, CancellationToken ct)
    {
        // Same customer-scoped query as the My Orders page: another customer's order is simply not found.
        var page = await new CustomerOrdersQueryService(db).ListAsync(c.UserId, new CustomerOrderQuery { Search = a.OrderNumber }, ct);
        var orders = (page["orders"] as JsonArray ?? []).OfType<JsonObject>()
            .Where(o => a.OrderNumber == null || string.Equals(o.Str("orderNumber"), a.OrderNumber, StringComparison.OrdinalIgnoreCase) || string.Equals(o.Str("id"), a.OrderNumber, StringComparison.OrdinalIgnoreCase))
            .Take(3).ToList();
        if (orders.Count == 0)
            return AiToolResult.NotFound(a.OrderNumber != null
                ? (c.Arabic ? "لم أجد طلبًا بهذا الرقم في حسابك." : "I couldn't find an order with that number in your account.")
                : (c.Arabic ? "لا توجد طلبات في حسابك بعد." : "You don't have any orders yet."));
        return AiToolResult.Ok(new JsonObject
        {
            ["requested"] = a.OrderNumber,
            ["orders"] = new JsonArray(orders.Select(o => (JsonNode)new JsonObject
            {
                ["orderNumber"] = o.Str("orderNumber"), ["status"] = o.Str("status"), ["paymentStatus"] = o.Str("paymentStatus"),
                ["placedOn"] = o.Str("createdAt") is { Length: >= 10 } d ? d[..10] : null, ["items"] = (o["items"] as JsonArray)?.Count ?? 0,
                ["total"] = o["total"]?.DeepClone(), ["currency"] = "JOD"
            }).ToArray())
        });
    }
}

public sealed class GetCustomerBookingStatusTool(AppDbContext db, BookingsSync bookings) : AiTool<GetCustomerBookingStatusTool.Args>
{
    public sealed record Args(string? BookingNumber);
    public const string ToolName = "GetCustomerBookingStatus";
    public override string Name => ToolName;
    public override string Description => "Status of the signed-in customer's booking (by booking number), or of their latest bookings.";
    public override IReadOnlyCollection<string> Roles { get; } = [AppRoles.Customer];
    public override JsonObject ArgumentsSchema { get; } = AiSchema.Object(AiSchema.Props(("bookingNumber", AiSchema.String(40, nullable: true, minLength: 3))));

    protected override Args Map(JsonObject a)
    {
        var n = AiJson.Str(a["bookingNumber"])?.Trim();
        if (n != null && !CustomerRefs.Booking().IsMatch(n)) throw new AiToolArgumentException("bookingNumber is not a booking reference");
        return new(n);
    }

    protected override async Task<AiToolResult> ExecuteAsync(Args a, AiToolContext c, CancellationToken ct)
    {
        // BookingsSync scopes the read by role; this tool is Customer-only, checked again here as defence in depth.
        if (c.Role != AppRoles.Customer) return new(AiToolStatus.Forbidden);
        var all = (await bookings.ProjectAsync(new SyncContext(db, SiteAreas.Customer, c.User), "eb.bookings") as JsonArray ?? []).OfType<JsonObject>().ToList();
        var list = all.Where(b => a.BookingNumber == null || string.Equals(b.Str("bookingNumber"), a.BookingNumber, StringComparison.OrdinalIgnoreCase) || string.Equals(b.Str("id"), a.BookingNumber, StringComparison.OrdinalIgnoreCase))
            .Reverse().Take(3).ToList();
        if (list.Count == 0)
            return AiToolResult.NotFound(a.BookingNumber != null
                ? (c.Arabic ? "لم أجد حجزًا بهذا الرقم في حسابك." : "I couldn't find a booking with that number in your account.")
                : (c.Arabic ? "لا توجد حجوزات في حسابك بعد." : "You don't have any bookings yet."));
        return AiToolResult.Ok(new JsonObject
        {
            ["requested"] = a.BookingNumber,
            ["bookings"] = new JsonArray(list.Select(b => (JsonNode)new JsonObject
            {
                ["bookingNumber"] = b.Str("bookingNumber"), ["status"] = b.Str("status"), ["paymentStatus"] = b.Str("paymentStatus"),
                ["service"] = ProductLookup.Short(b.Str("serviceName"), 80), ["coordinator"] = ProductLookup.Short(b.Str("providerName"), 80),
                ["startsAt"] = b.Str("startAt"), ["endsAt"] = b.Str("endAt")
            }).ToArray())
        });
    }
}
