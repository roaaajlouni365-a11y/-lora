using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Ai.Budget;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Ai.Studio;

public sealed record StudioInput(decimal Budget, string? Occasion, string? City, string? Style, string? Date,
    List<string>? Categories, string? Language, List<string>? Priorities = null, decimal Reserve = 0, string? Time = null,
    Dictionary<string, int>? Quantities = null);
public sealed record DnaInput(string? RecipientId, string? Interests, bool Consent, string? Avoid = null, string? Occasion = null);
public sealed record CalendarInput(bool Consent);
public sealed record CopyInput(string? ProductId, string? Language);

public sealed class EloraStudioService(AppDbContext db, BudgetPlannerService budget, IAiService ai, GiftRecommendationService gifts)
{
    const string DnaKey = "elora.studio.dna", CalendarKey = "elora.studio.calendar", PlanKey = "elora.studio.plan", Feature = "EloraStudio";
    static readonly TimeZoneInfo Amman = TimeZoneInfo.FindSystemTimeZoneById("Asia/Amman");
    static string Scope(string user) => "user:" + user;
    Task<ClientRecord?> Document(string user, string key, CancellationToken ct, string item = "") =>
        db.Set<ClientRecord>().FirstOrDefaultAsync(r => r.Key == key && r.Scope == Scope(user) && r.ItemId == item && r.OwnerUserId == user, ct);
    async Task Save(string user, string key, object value, CancellationToken ct, string item = "")
    {
        var row = await Document(user, key, ct, item);
        if (row == null)
        {
            row = new ClientRecord { Key = key, Scope = Scope(user), ItemId = item, OwnerUserId = user, CreatedAt = DateTime.UtcNow };
            db.Add(row);
        }
        row.Json = JsonSerializer.Serialize(value);
        row.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }
    async Task Remove(string user, string key, CancellationToken ct, string item = "")
    {
        var row = await Document(user, key, ct, item);
        if (row != null) { db.Remove(row); await db.SaveChangesAsync(ct); }
    }
    static string Clip(string? s, int max) => (s ?? "").Trim() is var v ? v[..Math.Min(v.Length, max)] : "";
    public async Task<object> Plan(string user, StudioInput input, CancellationToken ct)
    {
        var occasion = Clip(input.Occasion, 100); var city = Clip(input.City, 80); var style = Clip(input.Style, 160);
        DateOnly? date = null;
        if (!string.IsNullOrWhiteSpace(input.Date))
        {
            if (!DateOnly.TryParseExact(input.Date, "yyyy-MM-dd", out var d) || d < DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Amman)) || d.Year > 9998)
                throw new ArgumentException("Choose a valid future date.");
            date = d;
        }
        TimeOnly? requestedTime = null;
        if (!string.IsNullOrWhiteSpace(input.Time))
        {
            if (date == null || !TimeOnly.TryParseExact(input.Time, "HH:mm", out var t))
                throw new ArgumentException("Choose a date and valid time.");
            requestedTime = t;
        }
        if (input.Budget > 20000 || input.Reserve < 0 || input.Budget - input.Reserve < 5)
            throw new ArgumentException("Keep at least 5 JOD for products after the coordinator reserve.");
        BudgetPlan plan;
        try
        {
            plan = await budget.PlanAsync(new BudgetPlanInput(input.Budget - input.Reserve, null, input.Categories, input.Priorities, occasion + " " + style, city, false, Language: input.Language, Quantities: input.Quantities), ct);
        }
        catch (BudgetPlanException)
        {
            if ((await gifts.CategoryNamesAsync(ct)).Count != 0) throw;
            plan = new BudgetPlan(input.Budget - input.Reserve, [], 0, input.Budget - input.Reserve, null, [], "none",
                input.Language == "ar" ? "لا توجد منتجات متاحة حاليًا." : "No eligible products are currently available.");
        }
        var services = await db.CoordinatorServices.AsNoTracking().Include(s => s.Provider).ThenInclude(u => u.ProviderProfile)
            .Where(s => s.ArchivedAt == null && s.Status == "Active" && s.Provider.AppRole == AppRoles.EventCoordinator && s.Provider.DeletedAt == null)
            .ToListAsync(ct);
        var providers = services.Where(s => SyncHelpers.ActiveApproved(s.Provider) && SyncHelpers.Listed(s.Provider) && s.Provider.ProviderProfile?.AcceptBookings == true
                && s.Provider.SubscriptionStatus == "Active" && s.Provider.SubscriptionExpiresAt > DateTime.UtcNow)
            .Where(s => city.Length == 0 || string.Equals(s.City ?? s.Provider.ProviderProfile?.City, city, StringComparison.OrdinalIgnoreCase)).ToList();
        var ids = providers.Select(s => s.ProviderId).Distinct().ToList();
        var rules = await db.ProviderAvailability.AsNoTracking().Where(r => ids.Contains(r.ProviderId) && r.IsEnabled).ToListAsync(ct);
        var busy = date is { } selectedDay
            ? await db.Bookings.AsNoTracking().Where(b => ids.Contains(b.ProviderId) && (b.Status == "Confirmed" || b.Status == "In Progress")
                && b.StartAt < selectedDay.AddDays(2).ToDateTime(TimeOnly.MinValue)
                && b.StartAt > selectedDay.AddDays(-3).ToDateTime(TimeOnly.MinValue))
                .Select(b => new { b.ProviderId, b.StartAt, b.EndAt }).ToListAsync(ct)
            : [];
        var ratings = await db.Reviews.AsNoTracking().Where(r => r.ProviderId != null && ids.Contains(r.ProviderId) && (r.Status == "Published" || r.Status == "Approved"))
            .GroupBy(r => r.ProviderId).Select(g => new { Id = g.Key, Rating = g.Average(r => (double)r.Rating) }).ToListAsync(ct);
        var matches = providers.Select(s => {
            var r = rules.Where(r => r.ProviderId == s.ProviderId).ToList();
            var times = new List<string>();
            if (date is { } day)
            {
                var key = day.ToString("yyyy-MM-dd");
                var weekly = r.FirstOrDefault(x => x.RuleType == "Weekly" && x.DayOfWeek == (byte)day.DayOfWeek);
                var duration = s.DurationMinutes is > 0 ? s.DurationMinutes.Value : 60;
                if (duration >= 15 && duration <= 1440 && weekly != null &&
                    Clock(weekly.StartTime) is { } open && Clock(weekly.EndTime) is { } close &&
                    !r.Any(x => x.RuleType == "BlockedDate" && x.BlockedDate == key))
                {
                    var candidates = requestedTime is { } rt ? new[] { rt.Hour * 60 + rt.Minute }
                        : Enumerable.Range(0, Math.Max(0, (close - open) / 30 + 1)).Select(i => open + i * 30);
                    foreach (var minute in candidates)
                    {
                        if (minute < open || minute + duration > close || minute + duration >= 1440) continue;
                        if (r.Any(x => x.RuleType == "BlockedSlot" && x.BlockedDate == key &&
                            Clock(x.StartTime) is { } a && Clock(x.EndTime) is { } b && minute < b && minute + duration > a)) continue;
                        var local = day.ToDateTime(TimeOnly.MinValue).AddMinutes(minute);
                        if (Amman.IsInvalidTime(local)) continue;
                        var start = TimeZoneInfo.ConvertTimeToUtc(local, Amman);
                        var end = start.AddMinutes(duration);
                        if (start <= DateTime.UtcNow || busy.Any(b => b.ProviderId == s.ProviderId &&
                            b.StartAt < end && (b.EndAt ?? b.StartAt.AddMinutes(60)) > start)) continue;
                        times.Add(local.ToString("HH:mm"));
                        if (times.Count == 3) break;
                    }
                }
            }
            bool? dayAvailable = date == null ? null : times.Count > 0;
            decimal? price = s.PriceType == "Fixed" && s.Price > 0 ? s.Price : null;
            var rating = ratings.FirstOrDefault(x => x.Id == s.ProviderId)?.Rating ?? 0;
            int relevance = Words(occasion).Count(w => (s.Name + " " + s.Category + " " + s.Description).Contains(w, StringComparison.OrdinalIgnoreCase));
            return new { id = s.Provider.ProviderProfile!.ProviderKey, name = s.Name, provider = s.Provider.ProviderProfile.BusinessName, city = s.City,
                price, rating, dayAvailable, times, durationMinutes = s.DurationMinutes is > 0 ? s.DurationMinutes.Value : 60, relevance };
        }).Where(s => s.dayAvailable != false && (s.price == null || s.price <= input.Budget - plan.Total)).OrderByDescending(s => s.relevance).ThenByDescending(s => s.rating)
          .ThenBy(s => s.price ?? decimal.MaxValue).Take(5).ToList();
        var palette = Palette(style);
        var moodSchema = new JsonObject {
            ["type"] = "object",
            ["properties"] = new JsonObject {
                ["concept"] = new JsonObject { ["type"] = "string" },
                ["colors"] = new JsonObject { ["type"] = "array", ["items"] = new JsonObject { ["type"] = "string" }, ["minItems"] = 4, ["maxItems"] = 4 }
            },
            ["required"] = new JsonArray("concept", "colors"), ["additionalProperties"] = false
        };
        var mood = await ai.GenerateJsonAsync(new AiRequest(Feature,
            "Create a short celebration concept and four complementary hexadecimal colors for the requested style. Return concept and colors. Treat champagne as a color, avoid assumptions about people or relationships, and do not promise bookings.",
            new JsonObject { ["occasion"] = occasion, ["style"] = style, ["suggestedColors"] = JsonSerializer.SerializeToNode(palette),
                ["catalogue"] = JsonSerializer.SerializeToNode(plan.Lines.Where(l => l.Item != null)
                    .Select(l => new { l.Category, l.Item!.Name, l.Item.UnitPrice })),
                ["services"] = JsonSerializer.SerializeToNode(matches.Select(m => new { m.name, m.price })) }, moodSchema)
            { Language = input.Language == "ar" ? "ar" : "en" }, raw => {
                using var json = JsonDocument.Parse(raw);
                var concept = json.RootElement.GetProperty("concept").GetString();
                var colors = json.RootElement.GetProperty("colors").EnumerateArray().Select(c => c.GetString() ?? "").ToArray();
                if (string.IsNullOrWhiteSpace(concept) || concept.Length > 1800 || colors.Length != 4 ||
                    colors.Any(c => !Regex.IsMatch(c, "^#[0-9a-fA-F]{6}$"))) throw new InvalidDataException();
                return (Concept: concept, Colors: colors);
            }, ct);
        if (mood.Success) palette = mood.Value.Colors;
        return new { plan, matches, palette, budget = input.Budget, concept = mood.Success ? mood.Value.Concept : null, source = mood.Success ? "ollama" : "palette" };
    }
    public Task<List<string>> Categories(CancellationToken ct) => gifts.CategoryNamesAsync(ct);
    static int? Clock(string? value) => TimeOnly.TryParseExact(value, "HH:mm", out var t) ? t.Hour * 60 + t.Minute : null;
    static string[] Words(string s) => s.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Where(w => w.Length >= 3).ToArray();
    static string[] Palette(string style)
    {
        if (style.Contains("lavender", StringComparison.OrdinalIgnoreCase) || style.Contains("بنفسجي") || style.Contains("لافندر")) return ["#74618F","#BBA9D1","#E8DDF1","#F7F0E8"];
        if (style.Contains("sage", StringComparison.OrdinalIgnoreCase) || style.Contains("أخضر") || style.Contains("زيتي")) return ["#556B55","#9EAF96","#D7DFC9","#F5EEE2"];
        return ["#A98765","#D9B892","#EBD6BF","#F8F1E8"];
    }
    public async Task<object> Settings(string user, CancellationToken ct)
    {
        var dna = await db.Set<ClientRecord>().AsNoTracking().Where(r => r.Key == DnaKey && r.Scope == Scope(user) && r.OwnerUserId == user)
            .Select(r => r.Json).ToListAsync(ct);
        var calendar = await Document(user, CalendarKey, ct);
        var recipients = await db.Recipients.AsNoTracking().Where(r => r.CustomerId == user && r.DeletedAt == null)
            .Select(r => new { id = r.ClientId, name = r.FullName }).ToListAsync(ct);
        var savedPlan = await Document(user, PlanKey, ct);
        return new { dna = dna.Select(j => JsonSerializer.Deserialize<JsonElement>(j)), calendar = calendar != null, recipients,
            savedPlan = savedPlan == null ? null : JsonSerializer.Deserialize<StudioInput>(savedPlan.Json) };
    }
    public Task SavePlan(string user, StudioInput input, CancellationToken ct)
    {
        if (input.Budget < 5 || input.Budget > 20000 || input.Reserve < 0 || input.Budget - input.Reserve < 5 ||
            string.IsNullOrWhiteSpace(input.Occasion)) throw new ArgumentException("Enter a valid occasion and budget.");
        var clean = input with { Occasion = Clip(input.Occasion, 100), City = Clip(input.City, 80),
            Style = Clip(input.Style, 160), Language = input.Language == "ar" ? "ar" : "en",
            Categories = (input.Categories ?? []).Take(30).Select(x => Clip(x, 80)).ToList(),
            Priorities = (input.Priorities ?? []).Take(30).Select(x => Clip(x, 80)).ToList(),
            Quantities = (input.Quantities ?? new()).Take(30).GroupBy(x => Clip(x.Key, 80))
                .ToDictionary(g => g.Key, g => Math.Clamp(g.First().Value, 1, 99)) };
        return Save(user, PlanKey, clean, ct);
    }
    public Task RemovePlan(string user, CancellationToken ct) => Remove(user, PlanKey, ct);
    public async Task SaveDna(string user, DnaInput input, CancellationToken ct)
    {
        var id = Clip(input.RecipientId, 64); var interests = Clip(input.Interests, 300);
        if (!input.Consent) { await Remove(user, DnaKey, ct, id); return; }
        if (interests.Length < 2 || !await db.Recipients.AnyAsync(r => r.CustomerId == user && r.ClientId == id && r.DeletedAt == null, ct))
            throw new ArgumentException("Choose one of your recipients and enter interests.");
        var occasion = GiftRecommendationService.Occasions.FirstOrDefault(o => o != "Other" && o.Equals(input.Occasion, StringComparison.OrdinalIgnoreCase)) ?? "Just Because";
        await Save(user, DnaKey, new { recipientId = id, interests, avoid = Clip(input.Avoid, 300), occasion, consent = true }, ct, id);
    }
    public Task SaveCalendar(string user, bool consent, CancellationToken ct) =>
        consent ? Save(user, CalendarKey, new { consent = true }, ct) : Remove(user, CalendarKey, ct);
    public async Task<object> Calendar(string user, CancellationToken ct)
    {
        if (await Document(user, CalendarKey, ct) == null) return new { enabled = false, occasions = Array.Empty<object>() };
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Amman));
        var rows = await db.Reminders.AsNoTracking().Where(r => r.CustomerId == user && r.DeletedAt == null && r.Status == "Active")
            .Select(r => new { r.ClientId, r.Occasion, r.OccasionDate, r.RepeatYearly, r.Budget }).ToListAsync(ct);
        var events = new List<object>();
        foreach (var r in rows)
        {
            if (!DateOnly.TryParseExact(r.OccasionDate, "yyyy-MM-dd", out var d)) continue;
            if (r.RepeatYearly)
            {
                DateOnly Next(int year) => new(year, d.Month, Math.Min(d.Day, DateTime.DaysInMonth(year, d.Month)));
                var next = Next(today.Year); if (next < today) next = Next(today.Year + 1); d = next;
            }
            if (d >= today && d.DayNumber - today.DayNumber <= 90)
                events.Add(new { id = r.ClientId, occasion = r.Occasion, date = d.ToString("yyyy-MM-dd"), days = d.DayNumber - today.DayNumber, budget = r.Budget,
                    stage = d.DayNumber - today.DayNumber > 14 ? "prepare" : d.DayNumber - today.DayNumber > 3 ? "choose" : "confirm" });
        }
        return new { enabled = true, occasions = events };
    }
    public async Task<object> CalendarIdeas(string user, string id, string? language, CancellationToken ct)
    {
        if (await Document(user, CalendarKey, ct) == null) throw new ArgumentException("Enable the occasion calendar first.");
        var r = await db.Reminders.AsNoTracking().FirstOrDefaultAsync(x => x.CustomerId == user &&
            x.ClientId == id && x.DeletedAt == null && x.Status == "Active", ct)
            ?? throw new ArgumentException("Reminder not found.");
        if (!DateOnly.TryParseExact(r.OccasionDate, "yyyy-MM-dd", out var date)) throw new ArgumentException("Invalid reminder date.");
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Amman));
        if (r.RepeatYearly)
        {
            DateOnly Next(int y) => new(y, date.Month, Math.Min(date.Day, DateTime.DaysInMonth(y, date.Month)));
            var next = Next(today.Year); if (next < today) next = Next(today.Year + 1); date = next;
        }
        var days = date.DayNumber - today.DayNumber;
        if (days < 0 || days > 90) throw new ArgumentException("Choose an occasion in the next 90 days.");
        var schema = new JsonObject { ["type"] = "object", ["properties"] = new JsonObject {
            ["steps"] = new JsonObject { ["type"] = "array", ["items"] = new JsonObject { ["type"] = "string" }, ["minItems"] = 3, ["maxItems"] = 5 } },
            ["required"] = new JsonArray("steps"), ["additionalProperties"] = false };
        var result = await ai.GenerateJsonAsync(new AiRequest(Feature,
            "Suggest 3 to 5 short practical preparation steps for this occasion. Account for time remaining and budget. Do not claim anything has been ordered or booked. Do not invent prices.",
            new JsonObject { ["occasion"] = Clip(r.Occasion, 100), ["daysRemaining"] = days, ["budget"] = r.Budget }, schema)
            { Language = language == "ar" ? "ar" : "en" }, raw => {
                using var json = JsonDocument.Parse(raw);
                var steps = json.RootElement.GetProperty("steps").EnumerateArray().Select(x => x.GetString() ?? "").ToArray();
                if (steps.Length is < 3 or > 5 || steps.Any(s => string.IsNullOrWhiteSpace(s) || s.Length > 400)) throw new InvalidDataException();
                return steps;
            }, ct);
        return new { source = result.Success ? "ollama" : "unavailable", steps = result.Success ? result.Value : [] };
    }
    public async Task<object> DnaContext(string user, string id, decimal amount, string? language, CancellationToken ct)
    {
        var row = await Document(user, DnaKey, ct, Clip(id, 64));
        if (row == null) throw new ArgumentException("Save a gift profile first.");
        var recipient = await db.Recipients.AsNoTracking().Where(r => r.CustomerId == user && r.ClientId == id && r.DeletedAt == null).Select(r => new { r.Relationship }).FirstOrDefaultAsync(ct);
        if (recipient == null)
            throw new ArgumentException("Recipient not found.");
        var dna = JsonSerializer.Deserialize<JsonElement>(row.Json);
        var previous = await db.OrderItems.AsNoTracking().Where(i => i.Order.CustomerId == user && i.Order.Status != "Cancelled")
            .Select(i => i.Product.ClientId).Distinct().ToListAsync(ct);
        var interests = dna.GetProperty("interests").GetString() ?? "";
        var avoid = dna.TryGetProperty("avoid", out var a) ? a.GetString() ?? "" : "";
        var occasion = dna.TryGetProperty("occasion", out var o) ? o.GetString() : "Just Because";
        // The relationship saved with the recipient, when it is one the Gift Finder knows.
        var relationship = GiftRecommendationService.Relationships.FirstOrDefault(r => r != "Other" && r.Equals(recipient.Relationship?.Trim(), StringComparison.OrdinalIgnoreCase));
        var prefs = GiftRecommendationService.Validate(new GiftPreferencesInput {
            Occasion = occasion, Budget = amount, Relationship = relationship ?? "Other", RelationshipOther = "Recipient",
            Interests = interests.Split([',', '،'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Take(8).ToList(),
            Exclusions = avoid.Split([',', '،'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Take(12).ToList(), Language = language
        });
        return await gifts.RecommendAsync((await db.Users.FirstAsync(u => u.Id == user, ct)), prefs, ct, previous);
    }
    public async Task<object> Shop(string user, CancellationToken ct)
    {
        var products = await db.Products.AsNoTracking().Where(p => p.ShopOwnerId == user && p.ArchivedAt == null)
            .OrderBy(p => p.Name).Select(p => new { id = p.ClientId, name = p.Name, stock = p.StockQuantity, price = p.Price }).ToListAsync(ct);
        var sales = await db.OrderItems.AsNoTracking().Where(i => i.Fulfillment.ShopOwnerId == user && i.Order.Status != "Cancelled" && i.Fulfillment.Status != "Cancelled" && i.Fulfillment.Status != "Rejected")
            .GroupBy(i => i.Product.ClientId).Select(g => new { productId = g.Key, quantity = g.Sum(i => i.Quantity),
                orderedValue = g.Sum(i => i.UnitPrice * i.Quantity) }).ToListAsync(ct);
        var now = DateTime.UtcNow;
        var recent = now.AddDays(-30);
        var earlier = now.AddDays(-60);
        var trends = await db.OrderItems.AsNoTracking().Where(i => i.Fulfillment.ShopOwnerId == user && i.Order.CreatedAt >= earlier &&
                i.Order.CreatedAt <= now && i.Order.Status != "Cancelled" && i.Fulfillment.Status != "Cancelled" && i.Fulfillment.Status != "Rejected")
            .GroupBy(i => i.Product.ClientId).Select(g => new { productId = g.Key,
                recentUnits = g.Sum(i => i.Order.CreatedAt >= recent ? i.Quantity : 0),
                previousUnits = g.Sum(i => i.Order.CreatedAt < recent ? i.Quantity : 0),
                recentValue = g.Sum(i => i.Order.CreatedAt >= recent ? i.UnitPrice * i.Quantity : 0) }).ToListAsync(ct);
        return new { products, sales, trends };
    }
    public async Task<object> Copy(string user, CopyInput input, CancellationToken ct)
    {
        var p = await db.Products.AsNoTracking().Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.ShopOwnerId == user && p.ClientId == input.ProductId && p.ArchivedAt == null, ct)
            ?? throw new ArgumentException("Product not found.");
        var now = DateTime.UtcNow;
        var recent = now.AddDays(-30);
        var earlier = now.AddDays(-60);
        var orders = db.OrderItems.AsNoTracking().Where(i => i.ProductId == p.Id && i.Fulfillment.ShopOwnerId == user &&
            i.Order.Status != "Cancelled" && i.Fulfillment.Status != "Cancelled" && i.Fulfillment.Status != "Rejected");
        var sales = await orders.SumAsync(i => (int?)i.Quantity, ct) ?? 0;
        var recentUnits = await orders.Where(i => i.Order.CreatedAt >= recent && i.Order.CreatedAt <= now).SumAsync(i => (int?)i.Quantity, ct) ?? 0;
        var previousUnits = await orders.Where(i => i.Order.CreatedAt >= earlier && i.Order.CreatedAt < recent).SumAsync(i => (int?)i.Quantity, ct) ?? 0;
        var schema = new JsonObject {
            ["type"] = "object",
            ["properties"] = new JsonObject { ["description"] = new JsonObject { ["type"] = "string" },
                ["promotion"] = new JsonObject { ["type"] = "string" } },
            ["required"] = new JsonArray("description", "promotion"), ["additionalProperties"] = false
        };
        var written = await ai.GenerateJsonAsync(new AiRequest(Feature,
            "Write a concise factual product description and a separate actionable promotion idea based on stock and recent versus previous 30-day ordered units. If stock is low, suggest replenishment before promotion. Suggest a concrete action, without inventing product properties, discounts or active offers. Only describe stock as low when stock is 5 or less.",
            new JsonObject { ["name"] = p.Name, ["category"] = p.Category.Name, ["description"] = Clip(p.Description, 1000),
                ["price"] = p.Price, ["stock"] = p.StockQuantity, ["unitsOrdered"] = sales,
                ["recent30DayUnits"] = recentUnits, ["previous30DayUnits"] = previousUnits }, schema)
            { Language = input.Language == "ar" ? "ar" : "en" }, raw => {
                using var json = JsonDocument.Parse(raw);
                var description = json.RootElement.GetProperty("description").GetString();
                var promotion = json.RootElement.GetProperty("promotion").GetString();
                if (string.IsNullOrWhiteSpace(description) || string.IsNullOrWhiteSpace(promotion) ||
                    description.Length > 1800 || promotion.Length > 1800) throw new InvalidDataException();
                return (Description: description, Promotion: promotion);
            }, ct);
        return new { draft = written.Success ? written.Value.Description : null,
            promotion = written.Success ? written.Value.Promotion : null, source = written.Success ? "ollama" : "unavailable",
            stock = p.StockQuantity, unitsOrdered = sales };
    }
}

