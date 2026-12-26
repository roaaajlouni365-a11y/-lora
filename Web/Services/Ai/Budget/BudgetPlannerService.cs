using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Ai.Search;
using EventBox.Web.Services.Ai.Tools;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Ai.Budget;

public sealed record BudgetPlanInput(decimal Budget, int? Guests, List<string>? Categories, List<string>? Priorities, string? Occasion, string? City,
    bool IncludeServices = false, int Variation = 0, string? Language = null, Dictionary<string, int>? Quantities = null);
public sealed record BudgetItem(string ProductId, string Name, string? Shop, string? ImageUrl, decimal UnitPrice, int Quantity, decimal LineTotal, bool HasOptions);
public sealed record BudgetLine(string Category, decimal Allocation, int Percent, bool Priority, BudgetItem? Item, List<BudgetItem> LowerCost, decimal? ShortBy, string? Note);
/// <summary>A coordinator service. Fixed = the provider's listed price, shown as an estimate; otherwise a quote is needed. Never added to the total.</summary>
public sealed record BudgetServiceOption(string Name, string? Category, string Provider, string ProviderId, decimal? ListedPrice, bool FitsRemaining);
public sealed record BudgetPlan(decimal Budget, List<BudgetLine> Lines, decimal Total, decimal Remaining, decimal? PerGuest, List<BudgetServiceOption> Services, string RankedBy, string Note);
public sealed class BudgetPlanException(string message) : Exception(message);

/// <summary>Budget Planner: splits a JOD budget over real, purchasable products. All arithmetic is decimal and done here —
/// no model is asked for a price or a sum. The embedding model only orders equally valid products by the occasion text
/// (keyword order when it is unavailable). Read-only: creates no event, order or booking. The total never exceeds the budget.</summary>
public sealed class BudgetPlannerService(AppDbContext db, SemanticProductSearch search)
{
    public const decimal MinBudget = 5, MaxBudget = 20000;

    public static Dictionary<string, decimal> Allocate(decimal budget, IReadOnlyList<string> categories, IReadOnlyCollection<string> priorities)
    {
        var weights = categories.ToDictionary(c => c, c => priorities.Contains(c) ? 2 : 1);
        var sum = weights.Values.Sum();
        var result = new Dictionary<string, decimal>();
        decimal used = 0;
        foreach (var c in categories) { var a = Math.Floor(budget * weights[c] / sum * 100) / 100; result[c] = a; used += a; }
        result[categories[0]] += budget - used; // rounding cents: shares always add up to the budget
        return result;
    }

    public async Task<BudgetPlan> PlanAsync(BudgetPlanInput input, CancellationToken ct)
    {
        var ar = input.Language == "ar";
        if (input.Budget < MinBudget || input.Budget > MaxBudget)
            throw new BudgetPlanException(ar ? $"أدخل ميزانية بين {MinBudget:0} و{MaxBudget:0} دينار." : $"Enter a budget between {MinBudget:0} and {MaxBudget:0} JOD.");
        if (input.Guests is < 1 or > 2000) throw new BudgetPlanException(ar ? "أدخل عدد ضيوف بين 1 و2000." : "Enter between 1 and 2000 guests.");
        var budget = Math.Round(input.Budget, 2);

        var rows = await db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants).Include(p => p.Images)
            .Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile).Where(GiftRecommendationService.EligiblePredicate).OrderBy(p => p.Id).Take(2000).ToListAsync(ct);
        var available = rows.Select(p => (P: p, Price: Math.Round(GiftRecommendationService.PurchasePrice(p), 2))).Where(x => x.Price > 0 && ProductProjector.CatalogueVisible(x.P)).ToList();
        var known = available.Select(x => x.P.Category.Name).Distinct().OrderBy(n => n).ToList();
        var categories = (input.Categories ?? []).Where(c => c != null).Select(c => known.FirstOrDefault(k => string.Equals(k, c, StringComparison.OrdinalIgnoreCase))).OfType<string>().Distinct().ToList();
        if (input.Categories is not { Count: > 0 }) categories = known;
        if (categories.Count == 0) throw new BudgetPlanException(ar ? "اختر فئة واحدة متوفرة على الأقل." : "Choose at least one available category.");
        var priorities = categories.Where(c => (input.Priorities ?? []).Contains(c, StringComparer.OrdinalIgnoreCase)).ToList();
        var allocation = Allocate(budget, categories, priorities);

        // Relevance order for the occasion (meaning + keywords). It only orders; price and eligibility decide what fits.
        var rank = new Dictionary<int, int>(); var rankedBy = "price";
        var occasion = (input.Occasion ?? "").Trim();
        if (occasion.Length > 100) occasion = occasion[..100];
        if (occasion.Length > 1)
        {
            var found = await search.SearchAsync(occasion, null, 200, ct);
            rankedBy = found.Mode == "hybrid" ? "meaning" : "keywords";
            for (var i = 0; i < found.Hits.Count; i++) rank[found.Hits[i].Product.Id] = i;
        }
        int Rank(Product p) => rank.TryGetValue(p.Id, out var r) ? r : int.MaxValue;
        var variation = Math.Clamp(input.Variation, 0, 1000);
        int Qty(string c) => Math.Clamp(input.Quantities?.GetValueOrDefault(c, 1) ?? 1, 1, 99);
        BudgetItem Item(Product p, decimal price, int q) => new(p.ClientId, p.Name, ProductLookup.Shop(p),
            p.ImageUrl ?? p.Images.OrderBy(i => i.SortOrder).Select(i => i.Url).FirstOrDefault(), price, q, price * q, p.Variants.Count > 0);
        // Stock must cover the quantity; a product with options needs one option that covers it at the shown price.
        bool Enough(Product p, decimal price, int q) => p.Variants.Count == 0 ? p.StockQuantity >= q : p.Variants.Any(v => v.Available && v.StockQuantity >= q && Math.Round(v.Price ?? p.Price, 2) == price);

        var picks = new Dictionary<string, (Product P, decimal Price)>();
        var pool = categories.ToDictionary(c => c, c => available.Where(x => x.P.Category.Name == c && Enough(x.P, x.Price, Qty(c))).ToList());
        decimal spent = 0;
        var order = categories.OrderByDescending(priorities.Contains).ToList();
        foreach (var c in order)
        {
            var fits = pool[c].Where(x => x.Price * Qty(c) <= allocation[c]).OrderBy(x => Rank(x.P)).ThenByDescending(x => x.Price).ThenBy(x => x.P.Id).ToList();
            if (fits.Count == 0) continue;
            picks[c] = fits[variation % fits.Count];
            spent += picks[c].Price * Qty(c);
        }
        // A category whose share was too small may still fit in what the others left over (its cheapest product).
        foreach (var c in order.Where(c => !picks.ContainsKey(c)))
        {
            var cheapest = pool[c].OrderBy(x => x.Price).ThenBy(x => x.P.Id).FirstOrDefault();
            if (cheapest.P == null || spent + cheapest.Price * Qty(c) > budget) continue;
            picks[c] = cheapest; spent += cheapest.Price * Qty(c);
        }

        var lines = categories.Select(c =>
        {
            var q = Qty(c);
            var has = picks.TryGetValue(c, out var pick);
            var lower = has ? pool[c].Where(x => x.Price < pick.Price).OrderByDescending(x => x.Price).Take(2).Select(x => Item(x.P, x.Price, q)).ToList() : [];
            decimal? shortBy = null; string? note = null;
            if (!has)
            {
                if (pool[c].Count == 0) note = ar ? "لا يوجد منتج متوفر بهذه الكمية." : "Nothing is in stock in this quantity.";
                else
                {
                    shortBy = pool[c].Min(x => x.Price) * q - (budget - spent);
                    note = ar ? $"أرخص خيار يحتاج {shortBy:0.##} دينار إضافية فوق المتبقي." : $"The lowest-priced option needs {shortBy:0.##} JOD more than what is left.";
                }
            }
            else if (pick.Price * q > allocation[c]) note = ar ? "تجاوز حصة الفئة، وغُطي الفرق من الفئات الأخرى." : "Above this category's share; covered by what other categories left.";
            return new BudgetLine(c, allocation[c], (int)Math.Round(allocation[c] / budget * 100), priorities.Contains(c), has ? Item(pick.P, pick.Price, q) : null, lower, shortBy, note);
        }).ToList();

        var remaining = budget - spent;
        var services = input.IncludeServices ? await ServicesAsync(input.City, remaining, ct) : [];
        return new(budget, lines, spent, remaining, input.Guests is { } g ? Math.Round(spent / g, 2) : null, services, rankedBy,
            ar ? "الأسعار من المتجر الآن، ولا تشمل التوصيل الذي يُحسب عند الدفع. لم تتم إضافة أي شيء إلى سلتك." : "Prices are live from the store and exclude delivery, which is calculated at checkout. Nothing has been added to your cart.");
    }

    async Task<List<BudgetServiceOption>> ServicesAsync(string? city, decimal remaining, CancellationToken ct)
    {
        var rows = await db.CoordinatorServices.AsNoTracking().Include(s => s.Provider).ThenInclude(u => u.ProviderProfile)
            .Where(s => s.ArchivedAt == null && s.Status == "Active" && s.Provider.AppRole == AppRoles.EventCoordinator && s.Provider.DeletedAt == null).ToListAsync(ct);
        var list = rows.Where(s => SyncHelpers.ActiveApproved(s.Provider) && SyncHelpers.Listed(s.Provider)).ToList();
        if (!string.IsNullOrWhiteSpace(city))
        {
            var local = list.Where(s => string.Equals((s.City ?? s.Provider.ProviderProfile?.City ?? "").Trim(), city.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
            if (local.Count > 0) list = local;
        }
        return list.Select(s =>
        {
            decimal? price = s.PriceType == "Fixed" && s.Price > 0 ? s.Price : null;
            return new BudgetServiceOption(s.Name, s.Category, s.Provider.ProviderProfile?.BusinessName is { Length: > 0 } n ? n : s.Provider.Name, s.ProviderId, price, price <= remaining);
        }).OrderByDescending(s => s.FitsRemaining).ThenBy(s => s.ListedPrice ?? decimal.MaxValue).Take(4).ToList();
    }
}
