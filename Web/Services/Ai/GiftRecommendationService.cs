using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai;

public sealed class GiftPreferencesInput
{
    public string? Occasion { get; set; }
    public string? OccasionOther { get; set; }
    public decimal? Budget { get; set; }
    public int? RecipientAge { get; set; }
    public string? AgeGroup { get; set; }
    public List<string>? Exclusions { get; set; }
    public bool RestrictCategories { get; set; }
    public string? PreviousRunId { get; set; }
    public string? Relationship { get; set; }
    public string? RelationshipOther { get; set; }
    public List<string>? Interests { get; set; }
    public List<string>? Categories { get; set; }
    public string? Notes { get; set; }
    public string? Language { get; set; }
}

/// <summary>Validated, normalised preferences. This is all the AI sees about the request: no customer name, email or id.</summary>
public sealed record GiftPreferences(string Occasion, decimal Budget, int? RecipientAge, string Relationship,
    List<string> Interests, List<string> Categories, string Notes, string Language = "en", string AgeGroup = "Not Sure", List<string>? Exclusions = null, bool RestrictCategories = false, string? PreviousRunId = null);

public sealed record GiftRecommendationItem(string ProductId, string Name, string Category, string ShopName, string? Description,
    decimal Price, decimal? OriginalPrice, string? ImageUrl, bool Available, int StockLeft, string Availability,
    int? MatchScore, string Reason, List<string> MatchedPreferences, bool BestMatch, bool WithinBudget, bool RequiresVariant = false, string MatchLabel = "Alternative Pick", List<string>? Evidence = null);

public sealed record GiftRecommendationResult(string Id, string Source, string? Model, string Summary, GiftPreferences Preferences,
    int CandidateCount, List<GiftRecommendationItem> Recommendations, string? Notice, DateTime CreatedAt, string? Contract = null);

public sealed class GiftRecommendationException(string message, int status = 400) : Exception(message)
{
    public int Status { get; } = status;
}

/// <summary>Personalised gift recommendations: the local Ollama model reads the person's character, the database selects
/// eligible products, and they are ranked from their own descriptions (or by the model, see RankGiftsWithModel). Every pick
/// is validated against the database again before it is shown.</summary>
public sealed class GiftRecommendationService(AppDbContext db, IAiService ai, AiMetrics metrics, ILogger<GiftRecommendationService> log,
    GiftPersonality? personality = null, IOptions<AiOptions>? aiOptions = null)
{
    public static readonly string[] Occasions = ["Birthday", "Graduation", "Wedding", "Anniversary", "Engagement", "Mother's Day", "Congratulations", "Thank You", "Just Because", "Other"];
    public static readonly string[] Relationships = ["Friend", "Mother", "Father", "Sister", "Brother", "Partner", "Colleague", "Other"];
    const int MaxCandidates = 15, MaxPicks = 6, MinPicks = 3;

    // Generation slots, duplicate-request and per-customer rate limits are central (AiRequestGate, "Ai:Features:GiftRecommendation").
    const string Feature = AiFeatures.GiftRecommendation;

    public static GiftPreferences Validate(GiftPreferencesInput input)
    {
        static string Clean(string? s, int max)
        {
            var v = Regex.Replace(s ?? "", @"[\u0000-\u001F<>{}]", " ").Trim();
            return v.Length > max ? v[..max].Trim() : v;
        }
        var ar = input.Language == "ar";
        string T(string en, string arabic) => ar ? arabic : en;
        var occasion = Occasions.FirstOrDefault(o => o.Equals(input.Occasion?.Trim(), StringComparison.OrdinalIgnoreCase))
                       ?? throw new GiftRecommendationException(T("Please choose the occasion.", "يرجى اختيار المناسبة."));
        if (occasion == "Other")
        {
            var other = Clean(input.OccasionOther, 40);
            occasion = other.Length >= 2 ? other : throw new GiftRecommendationException(T("Please describe the occasion.", "يرجى وصف المناسبة."));
        }
        if (input.Budget is not { } budget || budget < 1 || budget > 5000) throw new GiftRecommendationException(T("Enter a budget between 1 and 5000 JOD.", "أدخل ميزانية بين 1 و5000 دينار."));
        var age = input.RecipientAge;
        if (age is < 1 or > 110) throw new GiftRecommendationException(T("Enter an age from 1 to 110, or leave it blank.", "أدخل عمرًا من 1 إلى 110، أو اترك الحقل فارغًا."));
        var ageGroup = input.AgeGroup ?? "Not Sure";
        if (!new[]{"Under 12","12–17","18–25","26–35","36–50","51+","Not Sure"}.Contains(ageGroup)) throw new GiftRecommendationException(T("Choose a valid age group.", "اختر فئة عمرية صحيحة."));
        var relationship = Relationships.FirstOrDefault(r => r.Equals(input.Relationship?.Trim(), StringComparison.OrdinalIgnoreCase))
                           ?? throw new GiftRecommendationException(T("Please choose your relationship with the recipient.", "يرجى اختيار صلة القرابة بالمستلم."));
        if (relationship == "Other")
        {
            var other = Clean(input.RelationshipOther, 40);
            relationship = other.Length >= 2 ? other : throw new GiftRecommendationException(T("Please describe your relationship with the recipient.", "يرجى وصف صلتك بالمستلم."));
        }
        var interests = (input.Interests ?? []).Select(i => Clean(i, 40)).Where(i => i.Length > 0)
            .Distinct(StringComparer.OrdinalIgnoreCase).Take(12).ToList();
        if (interests.Count == 0) throw new GiftRecommendationException(T("Add at least one interest or hobby.", "أضف اهتمامًا أو هواية واحدة على الأقل."));
        var categories = (input.Categories ?? []).Select(c => EventBox.Web.Services.Sync.ProductProjector.CanonicalCategory(Clean(c, 24)) ?? Clean(c, 24)).Where(c => c.Length > 0).Distinct(StringComparer.OrdinalIgnoreCase).Take(10).ToList();
        return new(occasion, Math.Round(budget, 2), age, relationship, interests, categories, Clean(input.Notes, 500), input.Language == "ar" ? "ar" : "en", ageGroup, (input.Exclusions??[]).Select(x=>Clean(x,60)).Where(x=>x.Length>0).Take(12).ToList(), input.RestrictCategories, Clean(input.PreviousRunId,64));
    }

    public Task<List<string>> CategoryNamesAsync(CancellationToken ct = default) => Eligible().Select(p=>p.Category.Name).Distinct().OrderBy(n=>n).ToListAsync(ct);

    /// <summary>Whether recommendations can use the AI right now (for the form's status line).</summary>
    public async Task<(bool Ok, string? Model, string Message)> StatusAsync(CancellationToken ct)
    {
        var status = await ai.StatusAsync(Feature, ct);
        return status.Failure switch
        {
            AiFailureKind.None => (true, status.Model, "AI ready"),
            AiFailureKind.ModelUnavailable => (false, null, "The configured AI model is unavailable."),
            AiFailureKind.Disabled => (false, null, "The AI assistant is turned off. Catalogue matching remains available."),
            _ => (false, null, "The AI assistant is offline. Catalogue matching remains available.")
        };
    }

    // ---------- candidates ----------

    sealed record Candidate(int Id, string ClientId, string Name, string Category, string ShopName, string? Description,
        decimal Price, decimal? OriginalPrice, int Stock, List<string> Tags, double Relevance);

    // Match the existing catalogue / checkout rules, including required variants.
    public static System.Linq.Expressions.Expression<Func<Product,bool>> EligiblePredicate => p =>
        p.ArchivedAt == null && !SyncHelpers.HiddenProductStatuses.Contains(p.Status) && p.StockQuantity > 0 && p.Price > 0 &&
        p.ShopOwner.AccountApprovalStatus == "Approved" && p.ShopOwner.AccountAccessStatus == "Active" && p.ShopOwner.DeletedAt == null &&
        (!p.Variants.Any() || p.Variants.Any(v=>v.Available && v.StockQuantity>0 && (v.Price ?? p.Price)>0));
    IQueryable<Product> Eligible() => db.Products.AsNoTracking().Where(EligiblePredicate);
    public static decimal PurchasePrice(Product p, GiftPreferences prefs) => p.Variants.Count==0?p.Price:p.Variants.Where(v=>v.Available&&v.StockQuantity>0&&(v.Price??p.Price)>0&&GiftEvidence.Allowed($"{p.Name} {p.Description} {v.Name}",p.Category.Name,prefs)).Select(v=>v.Price??p.Price).DefaultIfEmpty(decimal.MaxValue).Min();
    public static decimal PurchasePrice(Product p) => p.Variants.Count == 0 ? p.Price :
        p.Variants.Where(v=>v.Available&&v.StockQuantity>0&&(v.Price??p.Price)>0).Select(v=>v.Price??p.Price).DefaultIfEmpty(p.Price).Min();

    static readonly Regex Word = new(@"[\p{L}\p{N}]{3,}", RegexOptions.Compiled);
    static HashSet<string> Words(string s) => Word.Matches(s.ToLowerInvariant()).Select(m => m.Value.TrimEnd('s')).ToHashSet();

    internal static List<string> TagsOf(string? clientJson)
    {
        if (string.IsNullOrEmpty(clientJson)) return [];
        try
        {
            using var doc = JsonDocument.Parse(clientJson);
            var tags = new List<string>();
            foreach (var key in new[] { "tags", "occasions", "occasion", "keywords", "subcategory", "type" })
            {
                if (!doc.RootElement.TryGetProperty(key, out var v)) continue;
                if (v.ValueKind == JsonValueKind.Array) tags.AddRange(v.EnumerateArray().Where(x => x.ValueKind == JsonValueKind.String).Select(x => x.GetString()!));
                else if (v.ValueKind == JsonValueKind.String) tags.AddRange(v.GetString()!.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
            }
            return tags.Where(t => t.Length is > 0 and <= 40).Distinct(StringComparer.OrdinalIgnoreCase).Take(12).ToList();
        }
        catch (JsonException) { return []; }
    }

    async Task<Dictionary<string, string>> ShopNamesAsync(IEnumerable<string> ownerIds, CancellationToken ct = default)
    {
        var ids = ownerIds.Distinct().ToList();
        var profiles = await db.ProviderProfiles.AsNoTracking().Where(p => ids.Contains(p.UserId) && p.BusinessName != "")
            .Select(p => new { p.UserId, p.BusinessName }).ToListAsync(ct);
        var users = await db.Users.AsNoTracking().Where(u => ids.Contains(u.Id)).Select(u => new { u.Id, u.Name }).ToListAsync(ct);
        return ids.ToDictionary(id => id, id => profiles.FirstOrDefault(p => p.UserId == id)?.BusinessName
                                                 ?? users.FirstOrDefault(u => u.Id == id)?.Name ?? "Élora shop");
    }

    async Task<(List<Candidate> Candidates, int BudgetMatches)> CandidatesAsync(GiftPreferences prefs, string customerId, CancellationToken ct, IReadOnlyCollection<string>? excludedProducts = null, IReadOnlyList<string>? traits = null)
    {
        var budget = prefs.Budget;
        var rows = await Eligible().Select(p=>new { p.Id,p.ClientId,p.Name,Category=p.Category.Name,p.Description,
            Price=p.Variants.Any()?p.Variants.Where(v=>v.Available&&v.StockQuantity>0&&(v.Price??p.Price)>0).OrderBy(v=>v.Price??p.Price).Select(v=>v.Price??p.Price).FirstOrDefault():p.Price,
            p.StockQuantity,p.ShopOwnerId,p.ClientJson, BasePrice=p.Price, Variants=p.Variants.Select(v=>new {v.Name,v.Price,v.StockQuantity,v.Available}).ToList() })
            .Where(p=>p.Price<=budget).OrderBy(p=>p.Id).ToListAsync(ct);
        if (excludedProducts != null) rows.RemoveAll(r => excludedProducts.Contains(r.ClientId));
        if (rows.Count == 0) return ([], 0);
        var shops = await ShopNamesAsync(rows.Select(r => r.ShopOwnerId), ct);
        rows=rows.Where(r=>GiftEvidence.Allowed($"{r.Name} {r.Description} {r.Category} {string.Join(' ',TagsOf(r.ClientJson))}",r.Category,prefs)&&(!prefs.RestrictCategories||prefs.Categories.Contains(r.Category,StringComparer.OrdinalIgnoreCase))).ToList();
        var preferred = prefs.Categories;
        var all = rows.Select(r =>
        {
            var tags = TagsOf(r.ClientJson);
            var text = Words($"{r.Name} {r.Description} {r.Category} {string.Join(' ', tags)}");
            double score = GiftEvidence.MatchesFor($"{r.Name} {r.Description} {r.Category} {string.Join(' ',tags)}",r.Category,prefs).Count;

            var price = r.Variants.Count==0?r.Price:r.Variants.Where(v=>v.Available&&v.StockQuantity>0&&(v.Price??r.BasePrice)>0&&GiftEvidence.Allowed($"{r.Name} {r.Description} {v.Name}",r.Category,prefs)).Select(v=>v.Price??r.Price).DefaultIfEmpty(decimal.MaxValue).Min();
            // Price is an eligibility constraint, not evidence of relevance.
            return new Candidate(r.Id, r.ClientId, r.Name, r.Category, shops[r.ShopOwnerId], r.Description,
                price, null, r.StockQuantity, tags, score);
        }).Where(c=>c.Price<=budget).ToList();
        var previous = string.IsNullOrEmpty(prefs.PreviousRunId)?null:await GetAsync(new ApplicationUser{Id=customerId},prefs.PreviousRunId,ct);
        var old=previous?.Recommendations.Select(r=>r.ProductId).ToHashSet()??[];
        if (traits != null)
        {
            var about = AboutPerson(prefs);
            var wanted = prefs.Categories.Count > 0;
            var suited = GiftPersonality.Rank(GiftPersonality.HasCat(about) && all.Any(c => !GiftPersonality.HasLily($"{c.Name} {c.Description}")) ? all.Where(c => !GiftPersonality.HasLily($"{c.Name} {c.Description}")) : all, traits, prefs.Occasion, GiftPersonality.Age(prefs.AgeGroup, traits, about),
                c => (c.Name, $"{c.Name} {c.Description} {c.Category} {string.Join(' ', c.Tags)}", c.Category),
                c => GiftPersonality.Tact($"{c.Name} {c.Description}", c.Price, prefs.Budget, GiftVoice.OfRelationship(prefs.Relationship, about), traits, prefs.Interests.Any(i => i.Contains("Flower", StringComparison.OrdinalIgnoreCase)) || prefs.Categories.Contains("Flowers")) + InterestWorth * InterestsOf(c, prefs) + 2 * (c.Relevance - InterestsOf(c, prefs)) - (old.Contains(c.ClientId) ? 6 : 0), mix: !wanted);
            return (suited.Select(r => r.Item with { Relevance = Math.Round(r.Score, 2) }).Take(MaxCandidates).ToList(), all.Count);
        }
        var ranked=all.OrderByDescending(c=>c.Relevance).ThenBy(c=>old.Contains(c.ClientId)).ThenBy(c=>c.Price).ToList();
        var selected=new List<Candidate>();
        while(ranked.Count>0&&selected.Count<MaxCandidates){
            var best=ranked.Max(c=>c.Relevance);
            var pick=ranked.Where(c=>c.Relevance>=best).OrderBy(c=>old.Contains(c.ClientId)).ThenBy(c=>selected.Count(x=>x.Category==c.Category)).ThenBy(c=>selected.Count(x=>x.ShopName==c.ShopName)).ThenBy(c=>c.Price).First();
            selected.Add(pick);ranked.Remove(pick);
        }
        return (selected,all.Count);
    }

    /// <summary>A stated interest ("Flowers") outweighs any single trait match.</summary>
    const double InterestWorth = 9;
    static int InterestsOf(Candidate c, GiftPreferences prefs) => prefs.Interests.Count(i => GiftEvidence.Matches($"{c.Name} {c.Description} {c.Category} {string.Join(' ', c.Tags)}", i));

    /// <summary>What the form says about the person, in the customer's own words where there are any.</summary>
    static string AboutPerson(GiftPreferences p) => string.Join(", ", p.Interests.Where(i => i != "Not Sure").Append(p.Notes).Where(x => x.Length > 0));

    static string? Short(string? s, int max)
    {
        if (string.IsNullOrWhiteSpace(s)) return null;
        s = Regex.Replace(s, @"\s+", " ").Trim();
        return s.Length > max ? s[..max] + "…" : s;
    }

    // ---------- AI ----------

    // Prompt text: Prompts/GiftRecommendationPrompt.cs. This class owns the response contract and its validation.

    static JsonObject Schema(IEnumerable<string> refs) => new()
    {
        ["type"] = "object",
        ["additionalProperties"] = false,
        ["properties"] = new JsonObject
        {
            ["summary"] = new JsonObject { ["type"] = "string", ["maxLength"] = 300 },
            ["recommendations"] = new JsonObject
            {
                ["type"] = "array",
                ["maxItems"] = MaxPicks,
                ["minItems"] = 1,
                ["items"] = new JsonObject
                {
                    ["type"] = "object",
                    ["additionalProperties"] = false,
                    ["properties"] = new JsonObject
                    {
                        ["productId"] = new JsonObject { ["type"] = "string", ["enum"] = new JsonArray(refs.Select(r => (JsonNode)r!).ToArray()) },
                        ["matchScore"] = new JsonObject { ["type"] = "integer", ["minimum"] = 0, ["maximum"] = 100 },
                        ["reason"] = new JsonObject { ["type"] = "string", ["maxLength"] = 220 },
                        ["matchedPreferences"] = new JsonObject { ["type"] = "array", ["items"] = new JsonObject { ["type"] = "string" } }
                    },
                    ["required"] = new JsonArray("productId", "matchScore", "reason", "matchedPreferences")
                }
            }
        },
        ["required"] = new JsonArray("summary", "recommendations")
    };

    /// <summary>The untrusted DATA block: the validated request (no customer identity) and the candidate products.</summary>
    static JsonObject PromptData(GiftPreferences p, List<Candidate> candidates)
    {
        return new JsonObject
        {
            ["request"] = new JsonObject
            {
                ["occasion"] = p.Occasion,
                ["budgetJod"] = p.Budget,
                ["outputLanguage"] = p.Language == "ar" ? "Arabic" : "English",
                ["recipientAge"] = p.RecipientAge,
                ["ageGroup"] = p.AgeGroup,
                ["relationship"] = p.Relationship,
                ["interests"] = new JsonArray(p.Interests.Select(i => (JsonNode)i!).ToArray()),
                ["preferredCategories"] = new JsonArray(p.Categories.Select(i => (JsonNode)i!).ToArray()),
                ["customerNotes"] = p.Notes,
                ["exclusions"] = new JsonArray(GiftEvidence.Exclusions(p).Select(x=>(JsonNode)x!).ToArray())
            },
            ["candidates"] = new JsonArray(candidates.Select((c, i) => (JsonNode)new JsonObject
            {
                ["ref"] = "P" + (i + 1),
                ["name"] = c.Name,
                ["category"] = c.Category,
                ["priceJod"] = c.Price,
                ["tags"] = new JsonArray(c.Tags.Select(t => (JsonNode)t!).ToArray()),
                ["description"] = c.Description ?? ""
            }).ToArray())
        };
    }

    sealed record Pick(int CandidateIndex, int Score, string Reason, List<string> Matched);

    /// <summary>Typed model answer: verified candidate positions (never a product id) and text that holds no prices.</summary>
    public sealed record RecommendationAnswer(string Summary, IReadOnlyList<(int CandidateIndex, int Score, string Reason, List<string> Matched)> Picks);

    public const string AnswerContractName = "gift-recommendation-answer";

    /// <summary>Response contract v1 (the schema is the one sent to Ollama since Phase 2; v1 names it). Text fields keep
    /// their old rule: over-long text is shortened, not rejected. Semantic stage: a duplicate pick or a pick without a
    /// reason is dropped and reported; no usable pick, or a price/percentage in the text, rejects the answer. Product ids,
    /// prices, stock, variants and availability come from SQL Server afterwards (candidate index → SQL row).</summary>
    public static AiContract<RecommendationAnswer> AnswerContract(int candidateCount) => new(AnswerContractName, 1,
        Schema(Enumerable.Range(1, candidateCount).Select(i => "P" + i)),
        json =>
        {
            var picks = new List<(int, int, string, List<string>)>();
            foreach (var node in (JsonArray)json["recommendations"]!)
            {
                var id = AiJson.Str(node!["productId"]) ?? "";
                var m = Regex.Match(id, @"^P(\d+)$");
                if (!m.Success || !int.TryParse(m.Groups[1].Value, out var n) || n < 1 || n > candidateCount)
                    throw new AiContractException(AiValidationStage.Schema, "Unverified product reference.");
                var matched = AiJson.Strings(node["matchedPreferences"]).Where(x => x.Length <= 40).Distinct(StringComparer.OrdinalIgnoreCase).Take(4).ToList();
                picks.Add((n - 1, Math.Clamp((int)Math.Round(AiJson.Dec(node["matchScore"]) ?? 0), 0, 100), StripRefs(Short(AiJson.Str(node["reason"]), 260) ?? ""), matched));
            }
            return new RecommendationAnswer(StripRefs(Short(AiJson.Str(json["summary"]), 400) ?? ""), picks);
        },
        (answer, check) =>
        {
            var kept = new List<(int CandidateIndex, int Score, string Reason, List<string> Matched)>();
            foreach (var pick in answer.Picks)
            {
                if (kept.Any(k => k.CandidateIndex == pick.CandidateIndex)) { check.Warn($"duplicate product P{pick.CandidateIndex + 1} removed"); continue; }
                if (string.IsNullOrWhiteSpace(pick.Reason)) { check.Warn($"P{pick.CandidateIndex + 1} has no usable reason and was removed"); continue; }
                if (kept.Count == MaxPicks) { check.Warn("extra picks beyond the limit removed"); break; }
                kept.Add(pick);
            }
            if (kept.Count == 0) check.Reject("no verified recommendations");
            if (AiResponseValidator.ContainsMonetaryClaim(answer.Summary + " " + string.Join(" ", kept.Select(p => p.Reason)))) check.Reject("unverified monetary claim");
            return answer with { Picks = kept };
        },
        maxResponseCharacters: 6000, strictLengths: false);

    /// <summary>The contract pipeline as the earlier (summary, picks) pair; kept for the Phase 1–3 test suites.</summary>
    static (string Summary, List<Pick> Picks) Parse(string content, int candidateCount)
    {
        var answer = AnswerContract(candidateCount).Parse(content).Value;
        return (answer.Summary, answer.Picks.Select(p => new Pick(p.CandidateIndex, p.Score, p.Reason, p.Matched)).ToList());
    }

    /// <summary>Removes candidate refs and any JSON debris a small model sometimes leaves inside a text field.</summary>
    static string StripRefs(string s)
    {
        var cut = Regex.Match(s, "[\"”“]\\s*[,:}\\]]|[\"“”]?\\b(matchedPreferences|matchScore|productId|recommendations|reason)\\b[\"”]?\\s*:");
        if (cut.Success) s = s[..cut.Index];
        s = Regex.Replace(s, @"\s*\(?\bP\d{1,2}\b\)?", "");
        return s.Trim().Trim('"', '“', '”', ',', ' ');
    }

    // ---------- public flow ----------

    public async Task<GiftRecommendationResult> RecommendAsync(ApplicationUser customer, GiftPreferences prefs, CancellationToken ct, IReadOnlyCollection<string>? excludedProducts = null)
    {
        IDisposable lease;
        try { lease = ai.BeginUserRequest(Feature, customer.Id); }
        catch (AiRequestRejectedException ex) when (ex.Status == 409) { throw new GiftRecommendationException(prefs.Language == "ar" ? "يتم تجهيز اقتراحاتك الآن. يرجى الانتظار." : "A recommendation is already being prepared. Please wait.", 409); }
        catch (AiRequestRejectedException) { throw new GiftRecommendationException(prefs.Language == "ar" ? "طلبت اقتراحات كثيرة خلال وقت قصير. حاول مرة أخرى بعد بضع دقائق." : "You've asked for many recommendations in a short time. Please wait a few minutes and try again.", 429); }
        using var _ = lease;
        var watch = Stopwatch.StartNew();
        var rank = personality != null && aiOptions is { Value.RankGiftsWithModel: false };
        // Only the person's description is read; without one there is nothing to analyse and nothing is claimed.
        var about = AboutPerson(prefs);
        var person = rank && about.Length > 0 ? await personality!.ReadAsync($"{prefs.Relationship}{(prefs.AgeGroup == "Not Sure" ? "" : ", " + prefs.AgeGroup)}: {about}", ct) : GiftPersonality.Reading.None;
        var (candidates, budgetMatches) = await CandidatesAsync(prefs, customer.Id, ct, excludedProducts, rank ? person.Traits : null);

        string source = "AI", summary;
        string? model = null, notice = null;
        List<Pick> picks;

        if (candidates.Count == 0)
        {
            var anyProducts = await Eligible().AnyAsync(ct);
            summary = anyProducts
                ? $"We couldn't find an available gift within {prefs.Budget:0.##} JOD. Try a higher budget or other categories."
                : "There are no gifts available in the shop right now. Please check back soon.";
            return await SaveAsync(customer, prefs, "Database", null, summary, [], [], 0, "No AI recommendation was generated because there were no eligible catalogue matches.", watch, ct);
        }

        if (rank)
        {
            var best = candidates.Max(c => c.Relevance);
            picks = candidates.Select((c, i) => new Pick(i, 0, "", RuleMatches(c, prefs))).Where((p, i) => i < MinPicks || candidates[i].Relevance >= best * 0.4).Take(MaxPicks).ToList();
            summary = $"{picks.Count} available gift{(picks.Count == 1 ? "" : "s")} within {prefs.Budget:0.##} JOD.";
            var why = person.AiUsed ? null : about.Length == 0 ? "No interests or character were given, so these gifts are chosen by occasion and budget, not by AI."
                : "The AI assistant is unavailable. These suggestions are matched by catalogue filters, not by AI.";
            if (!person.AiUsed && about.Length > 0) metrics.RecordFallback(Feature);
            return await SaveAsync(customer, prefs, person.AiUsed ? "AI" : "Database", person.Model, summary, candidates, picks, budgetMatches, why, watch, ct, person.Traits);
        }

        // Central AI service: prompt assembly, generation slot, bounded retries (one extra attempt for an invalid answer,
        // as before), timeouts, logging and metrics. Parse is this feature's own contract validation.
        var request = new AiRequest(Feature, Prompts.GiftRecommendationPrompt.Instruction, PromptData(prefs, candidates)) { Language = prefs.Language };
        var answer = await ai.GenerateAsync(request, AnswerContract(candidates.Count), ct);
        if (answer.Success)
        {
            model = answer.Model;
            summary = answer.Value!.Value.Summary;
            picks = answer.Value.Value.Picks.Select(p => new Pick(p.CandidateIndex, p.Score, p.Reason, p.Matched)).ToList();
            var chosen = picks.Count;
            picks = KeepMatches(picks, candidates, prefs);
            if (picks.Any(p => p.Score < 0)) log.LogInformation("Gift AI answer {RequestId}: {Added} matching product(s) added to {Count} pick(s)", answer.RequestId, picks.Count(p => p.Score < 0), chosen);
            if (answer.Value.Warnings.Count > 0) log.LogInformation("Gift AI answer {RequestId} accepted with {Count} semantic correction(s): {Warnings}", answer.RequestId, answer.Value.Warnings.Count, string.Join("; ", answer.Value.Warnings));
        }
        else
        {
            if (!ai.FeatureOptions(Feature).AllowFallback)
                throw new GiftRecommendationException(prefs.Language == "ar" ? "المساعد الذكي غير متاح الآن. حاول مرة أخرى لاحقًا." : "The AI assistant is unavailable right now. Please try again later.", 503);
            log.LogWarning("Gift AI unavailable; using catalogue matches ({Failure}, request {RequestId})", answer.Failure, answer.RequestId);
            metrics.RecordFallback(Feature);
            source = "Database";
            notice = answer.Failure switch
            {
                AiFailureKind.Disabled or AiFailureKind.Unavailable or AiFailureKind.ModelUnavailable or AiFailureKind.ProviderRejected
                    => "The AI assistant is unavailable. These suggestions are matched by catalogue filters, not by AI.",
                AiFailureKind.Timeout or AiFailureKind.Busy => "The AI assistant took too long. These suggestions are matched by catalogue filters, not by AI.",
                _ => "The AI answer could not be verified. These suggestions are matched by our catalogue filters, not by AI."
            };
            picks = candidates.Take(MaxPicks).Select((c, i) => new Pick(i, 0, RuleReason(c, prefs), RuleMatches(c, prefs))).ToList();
            summary = $"{picks.Count} available gift{(picks.Count == 1 ? "" : "s")} within {prefs.Budget:0.##} JOD that match your filters.";
        }

        if (source == "AI" && picks.Count < Math.Min(MinPicks, candidates.Count))
            log.LogInformation("AI returned {Count} picks out of {Candidates} candidates", picks.Count, candidates.Count);
        if (string.IsNullOrWhiteSpace(summary))
            summary = $"Here are our best gift matches for this {prefs.Occasion.ToLowerInvariant()}.";
        return await SaveAsync(customer, prefs, source, model, summary, candidates, picks, budgetMatches, notice, watch, ct);
    }

    /// <summary>The model may leave out a product that documents what the customer asked for (seen with Arabic requests).
    /// Such a product is added when one of its interests has no pick yet, or when a weaker match was picked. Candidates are
    /// already within budget, in stock and free of exclusions. Added picks have score -1; the page never shows scores.</summary>
    static List<Pick> KeepMatches(List<Pick> picks, List<Candidate> candidates, GiftPreferences prefs)
    {
        List<string> Interests(Candidate c) => prefs.Interests.Where(i => GiftEvidence.Matches($"{c.Name} {c.Description} {c.Category} {string.Join(' ', c.Tags)}", i)).ToList();
        var covered = picks.SelectMany(p => Interests(candidates[p.CandidateIndex])).ToHashSet(StringComparer.OrdinalIgnoreCase);
        var weakest = picks.Min(p => candidates[p.CandidateIndex].Relevance);
        var result = picks.ToList();
        for (var i = 0; i < candidates.Count; i++)
        {
            if (picks.Any(p => p.CandidateIndex == i)) continue;
            var interests = Interests(candidates[i]);
            if (interests.Count == 0 || interests.All(covered.Contains) && candidates[i].Relevance <= weakest) continue;
            covered.UnionWith(interests);
            result.Add(new Pick(i, -1, "", RuleMatches(candidates[i], prefs)));
        }
        return result.OrderByDescending(p => candidates[p.CandidateIndex].Relevance).ThenByDescending(p => Interests(candidates[p.CandidateIndex]).Count).Take(MaxPicks).ToList();
    }

    static string RuleReason(Candidate c, GiftPreferences p)
    {
        var hits = p.Interests.Where(i => Words($"{c.Name} {c.Description} {string.Join(' ', c.Tags)}").Overlaps(Words(i))).ToList();
        return hits.Count > 0
            ? $"Mentions {string.Join(", ", hits)}, and it is in stock within your {p.Budget:0.##} JOD budget."
            : $"An available {c.Category.ToLowerInvariant()} gift within your {p.Budget:0.##} JOD budget.";
    }

    static List<string> RuleMatches(Candidate c, GiftPreferences p)
    {
        var list = new List<string> { "Within budget" };
        if (p.Categories.Any(x => x.Equals(c.Category, StringComparison.OrdinalIgnoreCase))) list.Add(c.Category);
        list.AddRange(p.Interests.Where(i => Words($"{c.Name} {c.Description} {string.Join(' ', c.Tags)}").Overlaps(Words(i))).Take(2));
        return list;
    }

    async Task<GiftRecommendationResult> SaveAsync(ApplicationUser customer, GiftPreferences prefs, string source, string? model, string summary,
        List<Candidate> candidates, List<Pick> picks, int budgetMatches, string? notice, Stopwatch watch, CancellationToken ct, IReadOnlyList<string>? traits = null)
    {
        if (traits == null) picks=picks.OrderByDescending(p=>candidates[p.CandidateIndex].Relevance).ToList();
        var stored = new JsonObject
        {
            ["summary"] = summary,
            ["notice"] = notice,
            ["contract"] = source != "AI" ? null : traits == null ? $"{AnswerContractName}/1" : GiftPersonality.Contract.Name + "/3",
            ["traits"] = traits == null ? null : new JsonArray(traits.Select(t => (JsonNode)t!).ToArray()),
            ["budgetMatches"] = budgetMatches,
            ["recommendations"] = new JsonArray(picks.Select(p => (JsonNode)new JsonObject
            {
                ["productId"] = candidates[p.CandidateIndex].ClientId,
                ["matchScore"] = null,
                ["reason"] = GiftEvidence.Reason(candidates[p.CandidateIndex].Name,$"{candidates[p.CandidateIndex].Name} {candidates[p.CandidateIndex].Description} {candidates[p.CandidateIndex].Category} {string.Join(' ',candidates[p.CandidateIndex].Tags)}",candidates[p.CandidateIndex].Category,prefs),
                ["matchedPreferences"] = new JsonArray(p.Matched.Select(m => (JsonNode)m!).ToArray())
            }).ToArray())
        };
        var run = new GiftRecommendationRun
        {
            ClientId = Json.NewId("gift"), CustomerId = customer.Id, Source = source, Model = model,
            PreferencesJson = JsonSerializer.Serialize(prefs), ResultJson = stored.ToJsonString(),
            CandidateCount = candidates.Count, DurationMs = (int)watch.ElapsedMilliseconds
        };
        db.GiftRecommendationRuns.Add(run);
        await db.SaveChangesAsync(ct);
        return await BuildAsync(run, ct);
    }

    /// <summary>The customer's latest run (or a specific one of theirs), with product data re-read from the database.</summary>
    /// <summary>A saved run with current product data. <paramref name="language"/> ("en"/"ar") renders the server-written
    /// texts (summary, reasons, labels, notice) in the language the customer is viewing now.</summary>
    public async Task<GiftRecommendationResult?> GetAsync(ApplicationUser customer, string? runId, CancellationToken ct = default, string? language = null)
    {
        var q = db.GiftRecommendationRuns.AsNoTracking().Where(r => r.CustomerId == customer.Id);
        var run = string.IsNullOrWhiteSpace(runId)
            ? await q.OrderByDescending(r => r.CreatedAt).FirstOrDefaultAsync(ct)
            : await q.FirstOrDefaultAsync(r => r.ClientId == runId, ct);
        return run == null ? null : await BuildAsync(run, ct, language);
    }

    async Task<GiftRecommendationResult> BuildAsync(GiftRecommendationRun run, CancellationToken ct, string? language = null)
    {
        var prefs = JsonSerializer.Deserialize<GiftPreferences>(run.PreferencesJson)!;
        if (language is "ar" or "en") prefs = prefs with { Language = language };
        var stored = JsonNode.Parse(run.ResultJson) as JsonObject ?? new JsonObject();
        var traits = AiJson.Strings(stored["traits"]).Where(t => GiftPersonality.Find(t) != null).ToList();
        var arabic = prefs.Language == "ar";
        var entries = (stored["recommendations"] as JsonArray ?? []).OfType<JsonObject>().ToList();
        var ids = entries.Select(e => e["productId"]?.GetValue<string>()).Where(i => i != null).Select(i => i!).ToList();

        // Source of truth: current product rows (price, stock, status, shop) — never the stored copy.
        var products = await db.Products.AsNoTracking().Include(p=>p.Category).Include(p=>p.Variants).Include(p=>p.ShopOwner)
            .Where(p=>ids.Contains(p.ClientId)).ToListAsync(ct);
        var shops = await ShopNamesAsync(products.Select(p => p.ShopOwnerId), ct);
        var items = new List<GiftRecommendationItem>();
        var who = GiftVoice.OfRelationship(prefs.Relationship, AboutPerson(prefs)); var used = new HashSet<string>();
        foreach (var e in entries)
        {
            var p = products.FirstOrDefault(x => x.ClientId == e["productId"]?.GetValue<string>());
            if (p == null) continue; // removed from the database
            var visible = ProductProjector.CatalogueVisible(p);
            var available = visible && p.StockQuantity > 0 && p.Price > 0 && (p.Variants.Count==0 || p.Variants.Any(v=>v.Available&&v.StockQuantity>0&&(v.Price??p.Price)>0));
            var price = PurchasePrice(p,prefs);
            var evidenceText=$"{p.Name} {p.Description} {p.Category.Name} {string.Join(' ',TagsOf(p.ClientJson))}";
            if (!available || price>prefs.Budget || (prefs.RestrictCategories&&!prefs.Categories.Contains(p.Category.Name,StringComparer.OrdinalIgnoreCase)) || !GiftEvidence.Allowed(evidenceText,p.Category.Name,prefs)) continue;
            var evidence = GiftEvidence.MatchesFor($"{p.Name} {p.Description} {p.Category.Name}",p.Category.Name,prefs);
            var reason = GiftEvidence.Reason(GiftVoice.Once(p.Name),$"{p.Name} {p.Description} {p.Category.Name}",p.Category.Name,prefs);
            var signs = GiftPersonality.Score(evidenceText, traits).Signs;
            if (signs.Count > 0)
            {
                reason = (GiftVoice.Reason(traits, signs, who, arabic, used) is { Length: > 0 } said ? said : GiftPersonality.Why(traits, signs, arabic)) + "." + (evidence.Count == 0 ? "" : arabic ? $" ويطابق طلبك: {string.Join("، ", evidence.Take(3).Select(GiftEvidence.Arabic))}." : $" It also matches: {string.Join(", ", evidence.Take(3))}.");
                evidence = [.. evidence, .. GiftPersonality.Matching(traits, signs).Select(t => GiftPersonality.Names([t], arabic))];
            }
            items.Add(new(p.ClientId, GiftVoice.Once(p.Name), p.Category.Name, shops[p.ShopOwnerId], Short(p.Description, 400), price, null,
                ImageOf(p.ImageUrl), available, Math.Max(0, p.StockQuantity),
                !available ? "Out of Stock" : p.StockQuantity <= 5 ? $"Only {p.StockQuantity} left" : "In Stock",
                null, reason, evidence,
                false, price <= prefs.Budget, p.Variants.Count > 0, GiftEvidence.Label(evidence.Count,prefs.Language), evidence));
        }
        var best = items.FirstOrDefault(i => i.Available && i.WithinBudget);
        if (best != null) items[items.IndexOf(best)] = best with { BestMatch = true };
        var character = traits.Count == 0 ? "" : arabic ? $"الشخصية من وصفك: {GiftPersonality.Names(traits, true)}. " : $"What we read about this person: {GiftPersonality.Names(traits, false)}. ";
        return new(run.ClientId, run.Source, run.Model, character + (prefs.Language=="ar"?$"{items.Count} اقتراحات من المنتجات المتاحة ضمن ميزانيتك. رسوم التوصيل غير مشمولة.":$"{items.Count} suggestions from available products within your budget. Delivery is excluded."), prefs, run.CandidateCount, items,
            (prefs.Language=="ar"?(run.Source=="AI"?"التفسير وتسميات المطابقة مبنية على معلومات موثقة؛ راجع التفاصيل للتأكد من الملاءمة.":"اقتراحات حسب فلاتر الكتالوج، وليست نتيجة ذكاء اصطناعي. لا يمكن ضمان سلامة الحساسية."):stored["notice"]?.GetValue<string>()), DateTime.SpecifyKind(run.CreatedAt, DateTimeKind.Utc), stored["contract"]?.GetValue<string>());
    }

    /// <summary>Only http(s), site-relative or image data URLs are passed to the page.</summary>
    static string? ImageOf(string? url) =>
        string.IsNullOrWhiteSpace(url) ? null
        : url.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase) || url.StartsWith("https://", StringComparison.OrdinalIgnoreCase)
          || url.StartsWith("http://", StringComparison.OrdinalIgnoreCase) || url.StartsWith('/') || url.StartsWith("../") ? url : null;
}

