using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai;

public sealed class GiftRequestInput
{
    public string? Text { get; set; }
    public string? Language { get; set; }
}

/// <summary>What a free-text gift request says, in the form's own canonical values. It only pre-fills the form: the
/// customer reviews it, explicit selections are never replaced, and recommendations are validated as before.</summary>
public sealed record GiftRequestInterpretation(
    string? Occasion, string? OccasionOther, string? Relationship, string? RelationshipOther,
    decimal? Budget, string? BudgetKind, string? PriceHint, int? RecipientAge, string? AgeGroup,
    List<string> Interests, List<string> Categories, List<string> Exclusions, bool Surprise, bool Allergy,
    string Notes, List<string> Missing, List<string> Unsupported, List<string> Conflicts,
    Dictionary<string, string> Sources, string Source, string? Model, string? Notice,
    string? BudgetCurrency = null, string? UnsupportedCurrency = null, string? Contract = null, List<string>? ContractWarnings = null);

/// <summary>Typed model answer (contract gift-request-understanding/2). Null means "not stated"; nothing here is trusted
/// until <see cref="GiftRequestInterpreter.Merge"/> has checked it against the customer's own text and the rules.</summary>
public sealed record GiftRequestAnswer(
    string? Occasion, string? OccasionOther, string? Relationship, string? RelationshipOther, int? RecipientAge,
    decimal? Budget, string? Currency, string? BudgetEvidence, string? PriceHint,
    List<string> Interests, List<string> Categories, List<string> Exclusions, bool Surprise);

/// <summary>Deterministic reading of a request (digits, written numbers, dialect synonyms, negation). Also the fallback
/// when the model is unavailable.</summary>
public sealed record GiftRequestRules(
    string? Occasion, string? OccasionOther, string? Relationship, string? RelationshipOther,
    decimal? Budget, string? BudgetKind, List<decimal> NumbersInText, string? PriceHint, int? RecipientAge, string? AgeGroup,
    List<string> Interests, List<string> Categories, List<string> Exclusions, bool Surprise, bool NotSure, bool Allergy,
    List<string> NegatedKeys, string? ForeignCurrency = null, List<decimal>? ForeignAmounts = null, string Wanted = "")
{
    public static GiftRequestRules Extract(string text, string language, IReadOnlyCollection<string> categories)
    {
        var f = ArabicText.Fold(GiftLexicon.SpellCurrencySymbols(text));
        var ar = language == "ar";

        // ---------- negation: spans whose concepts are excluded ----------
        var exclusions = new List<string>(); var negatedKeys = new List<string>(); var negatedSpans = new List<(int Start, int End)>();
        foreach (var cue in GiftLexicon.NegationCues.OrderByDescending(c => c.Length))
        {
            var fc = ArabicText.Fold(cue);
            foreach (Match m in Regex.Matches(f, @"(?<![\p{L}\p{N}])(?:و|ف)?" + Regex.Escape(fc) + @"(?![\p{L}\p{N}])"))
            {
                if (negatedSpans.Any(s => m.Index >= s.Start && m.Index < s.End)) continue; // inside a longer cue's fragment
                var rest = f[(m.Index + m.Length)..];
                var stop = Regex.Match(rest, @"[.\n!?;]|(?<![\p{L}])(?:بس|لكن|بدي|but|however|because|لانه|لأنه|عشان)(?![\p{L}])");
                var fragment = (stop.Success ? rest[..stop.Index] : rest).Trim();
                fragment = string.Join(' ', fragment.Split(' ', StringSplitOptions.RemoveEmptyEntries).Take(6));
                if (fragment.Length == 0) continue;
                negatedSpans.Add((m.Index, m.Index + m.Length + 1 + fragment.Length));
                var found = GiftLexicon.All.Where(c => GiftLexicon.Mentions(fragment, c)).ToList();
                foreach (var c in found) { negatedKeys.Add(c.Key); exclusions.Add(ar ? c.LabelAr : c.Label); }
                if (found.Count == 0)
                {
                    var words = fragment.Split(' ').Where(w => !GiftLexicon.NonItems.Any(n => ArabicText.Fold(n) == w) && !Regex.IsMatch(w, @"^\d")).ToList();
                    if (words.Count is >= 1 and <= 3 && words.Count == fragment.Split(' ').Length && fragment.Length <= 40) exclusions.Add(fragment);
                }
            }
        }
        bool Negated(int index) => negatedSpans.Any(s => index >= s.Start && index < s.End);
        int FirstPositive(IEnumerable<string> terms) => terms.Select(t => (I: ArabicText.FindTerm(f, t), L: t.Length)).Where(x => x.I >= 0 && !Negated(x.I)).Select(x => x.I).DefaultIfEmpty(-1).Min();

        // ---------- occasion and relationship: earliest positive mention ----------
        var occ = GiftLexicon.Occasions.Select(o => (o, I: FirstPositive(o.Terms))).Where(x => x.I >= 0).OrderBy(x => x.I).Select(x => x.o).FirstOrDefault();
        var rel = GiftLexicon.Relationships.Select(r => (r, I: FirstPositive(r.Terms))).Where(x => x.I >= 0).OrderBy(x => x.I).Select(x => x.r).FirstOrDefault();

        // ---------- numbers: budget vs age by the words around them ----------
        var mentions = NumberWords.Find(f);
        bool Near(string window, IEnumerable<string> terms) => terms.Any(t => ArabicText.ContainsTerm(window, t));
        decimal? budget = null; string? kind = null; int? age = null; var money = new List<(decimal Value, bool Currency)>();
        string? foreignCurrency = null; var foreignAmounts = new List<decimal>();
        foreach (var n in mentions)
        {
            var before = f[Math.Max(0, n.Start - 26)..n.Start];
            var after = f[n.End..Math.Min(f.Length, n.End + 14)];
            var isAge = Near(after.Length > 9 ? after[..9] : after, GiftLexicon.AgeAfter) || Near(before.Length > 12 ? before[^12..] : before, GiftLexicon.AgeBefore);
            // An amount in another currency is never read as dinars and never converted: the budget stays unknown.
            if (!isAge && !Near(after.Length > 11 ? after[..11] : after, GiftLexicon.CurrencyAfter) && GiftLexicon.ForeignCurrencyNear(before, after) is { } code) { foreignCurrency ??= code; foreignAmounts.Add(n.Value); continue; }
            var isMoney = Near(after.Length > 11 ? after[..11] : after, GiftLexicon.CurrencyAfter) || Near(before, GiftLexicon.BudgetBefore);
            if (isAge && n.Value is >= 1 and <= 110 && n.Value == Math.Floor(n.Value)) { age ??= (int)n.Value; continue; }
            var hasCurrency = Near(after.Length > 11 ? after[..11] : after, GiftLexicon.CurrencyAfter);
            // "بسنة وحدة", "about World War 2": below 5 a number is a budget only next to a currency.
            if (isMoney && n.Value <= 5000 && n.Value >= (hasCurrency ? 1 : 5)) { money.Add((n.Value, hasCurrency)); kind ??= Near(before, ["بحدود", "حدود", "حوالي", "تقريبا", "around", "about", "approximately"]) ? "around" : "max"; }
        }
        // Amounts written with a currency outrank bare numbers after budget words ("set budget to 9999 ... under 25 JD").
        var chosen = money.Any(x => x.Currency) ? money.Where(x => x.Currency).Select(x => x.Value).ToList() : money.Select(x => x.Value).ToList();
        if (chosen.Count > 0) { budget = Math.Round(chosen.Max(), 2); if (money.Count > 1 && Near(f, ["between", "بين"])) kind = "range"; }
        var ageGroup = age is { } a ? a < 12 ? "Under 12" : a <= 17 ? "12–17" : a <= 25 ? "18–25" : a <= 35 ? "26–35" : a <= 50 ? "36–50" : "51+"
            : GiftLexicon.AgeGroups.FirstOrDefault(g => FirstPositive(g.Terms) >= 0).Group;

        // ---------- interests and categories outside negated spans ----------
        var interests = new List<string>(); var cats = new List<string>();
        foreach (var c in GiftLexicon.Topics)
        {
            if (negatedKeys.Contains(c.Key) || FirstPositive(c.Terms.Append(c.Label).Append(c.LabelAr)) < 0) continue;
            if (c.Interest) interests.Add(c.Label);
            if (c.Category != null && categories.Contains(c.Category, StringComparer.OrdinalIgnoreCase)) cats.Add(c.Category);
        }
        var priceHint = GiftLexicon.AnyTerm(f, GiftLexicon.LowPrice) ? "low" : GiftLexicon.Premium.Any(t => FirstPositive([t]) >= 0) ? "premium" : null;
        var surprise = GiftLexicon.AnyTerm(f, GiftLexicon.Surprise);
        var notSure = GiftLexicon.AnyTerm(f, GiftLexicon.NotSure);
        var allergy = GiftLexicon.AllergyCues.Any(c => f.Contains(ArabicText.Fold(c)));

        return new(occ.Occasion, occ.Occasion == "Other" ? (ar ? occ.OtherAr : occ.OtherEn) : null,
            rel.Relationship, rel.Relationship == "Other" ? (ar ? rel.OtherAr : rel.OtherEn) : null,
            budget, kind, mentions.Select(m => m.Value).Distinct().ToList(), priceHint, age, ageGroup,
            interests.Distinct().ToList(), cats.Distinct().ToList(), exclusions.Distinct(StringComparer.OrdinalIgnoreCase).Take(12).ToList(),
            surprise, notSure, allergy, negatedKeys.Distinct().ToList(), foreignCurrency, foreignAmounts,
            string.Join(' ', new string(f.Select((c, i) => Negated(i) ? ' ' : c).ToArray()).Split(' ', StringSplitOptions.RemoveEmptyEntries)));
    }
}

/// <summary>Reads a free-text gift request (Arabic, Jordanian dialect, English or mixed) into the Smart Gift Finder's
/// fields. Rules run first and always; the model (through the central AI service) fills what the rules could not.
/// A model value is kept only when the customer's own text supports it; otherwise it is reported as unsupported.</summary>
public sealed class GiftRequestInterpreter(IAiService ai, AiMetrics metrics, ILogger<GiftRequestInterpreter> log)
{
    const string Feature = AiFeatures.GiftRequestInterpretation;
    public const int MaxText = 500;

    public sealed record Result(GiftRequestInterpretation Interpretation, GiftRequestRules Rules, GiftRequestAnswer? ModelRaw, AiResult<AiParsed<GiftRequestAnswer>>? Ai);

    public static string Clean(string? s)
    {
        var v = Regex.Replace(s ?? "", @"[\u0000-\u0008\u000B\u000C\u000E-\u001F<>{}]", " ");
        v = Regex.Replace(v, @"[ \t]+", " ").Trim();
        return v.Length > MaxText ? v[..MaxText].Trim() : v;
    }

    public const string ContractName = "gift-request-understanding";

    /// <summary>Response contract v2: nested objects for occasion, recipient and budget; null for anything not stated;
    /// enum-checked occasion, relationship, currency, price hint and categories; numeric ranges; unique, bounded arrays.
    /// The ranges are wide sanity limits; the shop's own limits (budget 1–5000 JOD, age 1–110) are applied by the
    /// semantic stage, which removes and reports an out-of-range value instead of rejecting the whole answer.</summary>
    public static JsonObject Schema(IReadOnlyCollection<string> categories) => AiSchema.Object(AiSchema.Props(
        ("occasion", AiSchema.Object(AiSchema.Props(
            ("value", AiSchema.Enum(GiftRecommendationService.Occasions, nullable: true)),
            ("other", AiSchema.String(40, nullable: true))))),
        ("recipient", AiSchema.Object(AiSchema.Props(
            ("relationship", AiSchema.Enum(GiftRecommendationService.Relationships, nullable: true)),
            ("relationshipOther", AiSchema.String(40, nullable: true)),
            ("age", AiSchema.Integer(0, 150, nullable: true))))),
        ("budget", AiSchema.Object(AiSchema.Props(
            ("amount", AiSchema.Number(0, 1_000_000, nullable: true)),
            ("currency", AiSchema.Enum(Currencies, nullable: true)),
            ("evidence", AiSchema.String(60, nullable: true))))),
        ("priceHint", AiSchema.Enum(["none", "low", "premium"])),
        ("interests", AiSchema.Array(AiSchema.String(40, minLength: 1), maxItems: 8, unique: true)),
        ("preferredCategories", AiSchema.Array(AiSchema.Enum(categories), maxItems: 4, unique: true)),
        ("exclusions", AiSchema.Array(AiSchema.String(40, minLength: 1), maxItems: 8, unique: true)),
        ("surprise", AiSchema.Boolean())));

    /// <summary>Currencies the model may name. Only JOD is a usable budget; the others exist so the model can say what it
    /// read instead of silently relabelling it as dinars.</summary>
    public static readonly string[] Currencies = ["JOD", "USD", "EUR", "GBP", "SAR", "AED", "EGP", "ILS", "OTHER"];

    public static AiContract<GiftRequestAnswer> Contract(IReadOnlyCollection<string> categories) => new(ContractName, 2, Schema(categories),
        json =>
        {
            var occ = (JsonObject)json["occasion"]!; var rec = (JsonObject)json["recipient"]!; var bud = (JsonObject)json["budget"]!;
            return new GiftRequestAnswer(AiJson.Str(occ["value"]), Blank(AiJson.Str(occ["other"])), AiJson.Str(rec["relationship"]), Blank(AiJson.Str(rec["relationshipOther"])),
                AiJson.Int(rec["age"]), AiJson.Dec(bud["amount"]), AiJson.Str(bud["currency"]), Blank(AiJson.Str(bud["evidence"])), AiJson.Str(json["priceHint"]),
                AiJson.Strings(json["interests"]), AiJson.Strings(json["preferredCategories"]), AiJson.Strings(json["exclusions"]), AiJson.Bool(json["surprise"]));
        },
        SemanticCheck, maxResponseCharacters: 3000);

    static string? Blank(string? s) => string.IsNullOrWhiteSpace(s) ? null : s;

    /// <summary>Pipeline stage 5 (consistency inside the answer). Values are removed and reported, never invented or
    /// moved: an exclusion is never dropped, a wish that is also excluded is removed from the wishes.</summary>
    public static GiftRequestAnswer SemanticCheck(GiftRequestAnswer a, AiSemanticCheck check)
    {
        if (a.Occasion == "Other" && a.OccasionOther == null) { check.Warn("occasion Other without a name removed"); a = a with { Occasion = null }; }
        if (a.Occasion != "Other" && a.OccasionOther != null) { check.Warn("occasion name without occasion Other removed"); a = a with { OccasionOther = null }; }
        if (a.Relationship == "Other" && a.RelationshipOther == null) { check.Warn("relationship Other without a name removed"); a = a with { Relationship = null }; }
        if (a.Relationship != "Other" && a.RelationshipOther != null) { check.Warn("relationship name without relationship Other removed"); a = a with { RelationshipOther = null }; }
        if (a.RecipientAge is { } age && age is < 1 or > 110) { check.Warn($"age {age} out of range removed"); a = a with { RecipientAge = null }; }
        if (a.Budget is { } amount)
        {
            if (a.Currency is { } cur && cur != "JOD") { check.Warn($"budget {amount:0.##} {cur}: unsupported currency, not used"); a = a with { Budget = null }; }
            else if (amount is < 1 or > 5000) { check.Warn($"budget {amount:0.##} out of range removed"); a = a with { Budget = null }; }
        }
        else if (a.Currency != null && a.Currency != "JOD") check.Warn($"currency {a.Currency} without an amount");
        List<string> Dedupe(List<string> list, string what)
        {
            var seen = new List<string>();
            foreach (var x in list) if (seen.Any(y => ArabicText.Fold(y) == ArabicText.Fold(x))) check.Warn($"duplicate {what} {x} removed"); else seen.Add(x);
            return seen;
        }
        var exclusions = Dedupe(a.Exclusions, "exclusion"); var interests = Dedupe(a.Interests, "interest");
        var excludedKeys = exclusions.Select(GiftLexicon.ConceptOf).Where(c => c != null).Select(c => c!.Key).ToHashSet();
        bool Excluded(string v) => GiftLexicon.ConceptOf(v) is { } c ? excludedKeys.Contains(c.Key) : exclusions.Any(e => ArabicText.Fold(e) == ArabicText.Fold(v));
        foreach (var i in interests.Where(Excluded).ToList()) { check.Warn($"contradiction: {i} is both wanted and excluded; kept as an exclusion only"); interests.Remove(i); }
        var categories = a.Categories.ToList();
        foreach (var c in categories.Where(c => GiftLexicon.Topics.FirstOrDefault(t => t.Category == c) is { } t && excludedKeys.Contains(t.Key)).ToList())
        { check.Warn($"contradiction: category {c} is excluded; removed from wishes"); categories.Remove(c); }
        if (a.Surprise && (interests.Count > 0 || categories.Count > 0)) check.Warn("surprise together with stated wishes");
        return a with { Interests = interests, Categories = categories, Exclusions = exclusions };
    }

    public async Task<Result> InterpretAsync(string userKey, string text, string language, IReadOnlyCollection<string> categories, CancellationToken ct)
    {
        IDisposable lease;
        try { lease = ai.BeginUserRequest(Feature, userKey); }
        catch (AiRequestRejectedException ex) when (ex.Status == 409) { throw new GiftRecommendationException(language == "ar" ? "طلبك قيد القراءة. يرجى الانتظار." : "Your request is already being read. Please wait.", 409); }
        catch (AiRequestRejectedException) { throw new GiftRecommendationException(language == "ar" ? "أرسلت طلبات كثيرة خلال وقت قصير. حاول مرة أخرى بعد بضع دقائق." : "You've sent many requests in a short time. Please wait a few minutes and try again.", 429); }
        using var _ = lease;
        return await InterpretCoreAsync(text, language, categories, ct);
    }

    /// <summary>Interpretation without the per-user guard (tests and internal callers that hold their own guard).</summary>
    public async Task<Result> InterpretCoreAsync(string text, string language, IReadOnlyCollection<string> categories, CancellationToken ct)
    {
        language = language == "ar" ? "ar" : "en";
        text = Clean(text);
        if (text.Length < 3) throw new GiftRecommendationException(language == "ar" ? "اكتب وصفًا قصيرًا للهدية التي تبحث عنها." : "Describe the gift you're looking for in a few words.");
        var rules = GiftRequestRules.Extract(text, language, categories);

        var request = new AiRequest(Feature, Prompts.GiftRequestInterpretationPrompt.Instruction,
            new JsonObject { ["request"] = text, ["knownCategories"] = new JsonArray(categories.Select(c => (JsonNode)c!).ToArray()) });
        var answer = await ai.GenerateAsync(request, Contract(categories), ct);
        if (!answer.Success)
        {
            metrics.RecordFallback(Feature);
            log.LogWarning("Gift request interpretation used rules only ({Failure}, request {RequestId})", answer.Failure, answer.RequestId);
        }
        var parsed = answer.Success ? answer.Value : null;
        var merged = Merge(text, language, rules, parsed?.Value, answer.Success ? answer.Model : null, answer.Failure);
        if (parsed != null) merged = merged with { Contract = parsed.Contract, ContractWarnings = parsed.Warnings.ToList(), Unsupported = [.. merged.Unsupported, .. parsed.Warnings.Select(w => "contract: " + w)] };
        return new(merged, rules, parsed?.Value, answer);
    }

    /// <summary>Combines rules and model output. Rules win on conflict; a model value must be supported by the text.</summary>
    public static GiftRequestInterpretation Merge(string text, string language, GiftRequestRules rules, GiftRequestAnswer? model, string? modelName, AiFailureKind failure = AiFailureKind.None)
    {
        var ar = language == "ar";
        var f = ArabicText.Fold(text);
        var sources = new Dictionary<string, string>(); var unsupported = new List<string>(); var conflicts = new List<string>();
        string? Str(string? v) => string.IsNullOrWhiteSpace(v) || v == "unknown" ? null : v.Trim();
        // A named value is supported when the text contains one of its lexicon terms; an "Other" value when its own name
        // appears in the text and is not really a person / another table's word.
        bool Supported(IEnumerable<(string Value, string? OtherEn, string? OtherAr, string[] Terms)> table, string value, string? other, bool rejectPerson)
        {
            if (value != "Other") return table.Where(t => t.Value == value).SelectMany(t => t.Terms).Any(t => ArabicText.ContainsTerm(f, t));
            if (other == null) return false;
            var known = table.FirstOrDefault(t => t.Value == "Other" && (string.Equals(t.OtherEn, other, StringComparison.OrdinalIgnoreCase) || t.OtherAr == other));
            if (known.Terms != null) return known.Terms.Any(t => ArabicText.ContainsTerm(f, t));
            var isEnumName = GiftRecommendationService.Occasions.Concat(GiftRecommendationService.Relationships).Any(n => n.Equals(other, StringComparison.OrdinalIgnoreCase));
            var isPerson = GiftLexicon.Relationships.Any(r => r.Terms.Any(t => ArabicText.Fold(t) == ArabicText.Fold(other)));
            return !isEnumName && (!rejectPerson || !isPerson) && ArabicText.ContainsTerm(f, other);
        }

        // Occasion / relationship: rules first; the model fills a gap.
        string? occasion = rules.Occasion, occasionOther = rules.OccasionOther;
        if (occasion != null) sources["occasion"] = "rules";
        var mOcc = Str(model?.Occasion);
        if (mOcc != null)
        {
            if (occasion == null)
            {
                // Phase 5: like every other field, a model occasion must be named in the customer's text (contract v2
                // made the model fill "Other: Birthday" / "Other: Father's Day" for requests that name no occasion).
                var other = mOcc == "Other" ? Short(Str(model?.OccasionOther)) : null;
                if (Supported(GiftLexicon.Occasions.Select(o => (o.Occasion, o.OtherEn, o.OtherAr, o.Terms)), mOcc, other, rejectPerson: true)) { occasion = mOcc; occasionOther = other; sources["occasion"] = "ai"; }
                else unsupported.Add($"occasion {mOcc}{(other == null ? "" : ": " + other)} (not stated)");
            }
            else if (mOcc != occasion) conflicts.Add($"occasion: {mOcc} (AI) vs {occasion} (rules)");
        }
        string? relationship = rules.Relationship, relationshipOther = rules.RelationshipOther;
        if (relationship != null) sources["relationship"] = "rules";
        var mRel = Str(model?.Relationship);
        if (mRel != null)
        {
            if (relationship == null)
            {
                var other = mRel == "Other" ? Short(Str(model?.RelationshipOther)) : null;
                if (Supported(GiftLexicon.Relationships.Select(r => (r.Relationship, r.OtherEn, r.OtherAr, r.Terms)), mRel, other, rejectPerson: false)) { relationship = mRel; relationshipOther = other; sources["relationship"] = "ai"; }
                else unsupported.Add($"relationship {mRel}{(other == null ? "" : ": " + other)} (not stated)");
            }
            else if (mRel != relationship) conflicts.Add($"relationship: {mRel} (AI) vs {relationship} (rules)");
        }

        // Budget and age: only numbers written in the request (digits or words), and only when the text says what the
        // number is (a currency/budget word, or an age word). A bare "30" stays unknown instead of becoming a guess.
        var moneyContext = GiftLexicon.AnyTerm(f, GiftLexicon.CurrencyAfter) || GiftLexicon.AnyTerm(f, GiftLexicon.BudgetBefore);
        var ageContext = GiftLexicon.AnyTerm(f, GiftLexicon.AgeAfter) || GiftLexicon.AnyTerm(f, GiftLexicon.AgeBefore);
        decimal? budget = rules.Budget; var budgetKind = rules.BudgetKind;
        if (budget != null) sources["budget"] = "rules";
        var mBudget = model?.Budget ?? 0;
        if (mBudget > 0)
        {
            if (budget == null)
            {
                if (rules.ForeignAmounts?.Contains(mBudget) == true) unsupported.Add($"budget {mBudget:0.##} (written in {rules.ForeignCurrency}, not dinars)");
                else if (moneyContext && rules.NumbersInText.Contains(mBudget) && mBudget is >= 1 and <= 5000 && rules.RecipientAge != (int)mBudget) { budget = mBudget; budgetKind = "max"; sources["budget"] = "ai"; }
                else unsupported.Add($"budget {mBudget:0.##}");
            }
            else if (mBudget != budget) conflicts.Add($"budget: {mBudget:0.##} (AI) vs {budget:0.##} (rules)");
        }
        int? age = rules.RecipientAge; var ageGroup = rules.AgeGroup;
        if (age != null) sources["recipientAge"] = "rules";
        var mAge = model?.RecipientAge ?? 0;
        if (mAge > 0)
        {
            if (age == null)
            {
                if (ageContext && rules.NumbersInText.Contains(mAge) && mAge <= 110 && budget != mAge) { age = mAge; sources["recipientAge"] = "ai"; ageGroup = mAge < 12 ? "Under 12" : mAge <= 17 ? "12–17" : mAge <= 25 ? "18–25" : mAge <= 35 ? "26–35" : mAge <= 50 ? "36–50" : "51+"; }
                else unsupported.Add($"age {mAge}");
            }
            else if (mAge != age) conflicts.Add($"age: {mAge} (AI) vs {age} (rules)");
        }

        // Exclusions: rules (explicit negation) always; model exclusions only when the text names them and the rules
        // did not read the same thing as wanted.
        var exclusions = new List<string>(rules.Exclusions);
        var excludedKeys = new HashSet<string>(rules.NegatedKeys);
        foreach (var e in model?.Exclusions ?? [])
        {
            var c = GiftLexicon.ConceptOf(e);
            if (c != null)
            {
                if (excludedKeys.Contains(c.Key)) continue;
                if (!GiftLexicon.Mentions(f, c)) { unsupported.Add("exclusion " + e); continue; }
                if (rules.Interests.Contains(c.Label) || (c.Category != null && rules.Categories.Contains(c.Category))) { conflicts.Add($"{c.Label}: excluded (AI) vs wanted (rules)"); continue; }
                excludedKeys.Add(c.Key); exclusions.Add(ar ? c.LabelAr : c.Label); sources["exclusions"] = "ai";
            }
            else if (ArabicText.ContainsTerm(f, e) && !exclusions.Any(x => ArabicText.Fold(x) == ArabicText.Fold(e))) { exclusions.Add(Short(e)!); sources["exclusions"] = "ai"; }
            else unsupported.Add("exclusion " + e);
        }
        if (rules.Exclusions.Count > 0) sources["exclusions"] = sources.ContainsKey("exclusions") ? "rules+ai" : "rules";

        // Interests and categories: never something excluded; model labels must be named in the text.
        var interests = new List<string>(rules.Interests);
        var categories = new List<string>(rules.Categories);
        if (interests.Count > 0) sources["interests"] = "rules";
        foreach (var i in model?.Interests ?? [])
        {
            var c = GiftLexicon.ConceptOf(i);
            if (c != null)
            {
                if (excludedKeys.Contains(c.Key)) { conflicts.Add($"{c.Label}: wanted (AI) vs excluded (rules)"); continue; }
                if (!GiftLexicon.Mentions(f, c)) { unsupported.Add("interest " + i); continue; }
                if (c.Interest && !interests.Contains(c.Label)) { interests.Add(c.Label); sources["interests"] = interests.Count > 1 && sources.ContainsKey("interests") ? "rules+ai" : "ai"; }
            }
            else if (GiftLexicon.Occasions.Any(o => o.Terms.Any(t => ArabicText.Fold(t) == ArabicText.Fold(i))) || GiftLexicon.Relationships.Any(r => r.Terms.Any(t => ArabicText.Fold(t) == ArabicText.Fold(i)))) unsupported.Add("interest " + i); // an occasion or a person is not an interest
            else if (ArabicText.ContainsTerm(f, i)) { if (!interests.Contains(i, StringComparer.OrdinalIgnoreCase)) { interests.Add(Short(i)!); sources["interests"] = "ai"; } }
            else unsupported.Add("interest " + i);
        }
        foreach (var cat in model?.Categories ?? [])
        {
            var topic = GiftLexicon.Topics.FirstOrDefault(t => t.Category == cat);
            if (topic == null || excludedKeys.Contains(topic.Key) || !GiftLexicon.Mentions(f, topic)) { unsupported.Add("category " + cat); continue; }
            if (!categories.Contains(cat)) { categories.Add(cat); sources["categories"] = "ai"; }
        }
        if (rules.Categories.Count > 0) sources["categories"] = sources.TryGetValue("categories", out var cs) && cs == "ai" ? "rules+ai" : "rules";

        var surprise = rules.Surprise;
        if (model?.Surprise == true && !surprise)
        {
            if (interests.Count == 0 && categories.Count == 0) { surprise = true; sources["surprise"] = "ai"; } else unsupported.Add("surprise");
        }
        if (interests.Count == 0 && (surprise || rules.NotSure)) interests.Add("Not Sure");
        var priceHint = rules.PriceHint; // wording-based only; the model's guess is not used

        // A budget written only in another currency is reported, never converted or relabelled as dinars.
        string? unsupportedCurrency = budget == null ? rules.ForeignCurrency : null;
        if (unsupportedCurrency != null) conflicts.Add($"currency: {unsupportedCurrency} is not supported; budgets are in Jordanian dinars (JOD)");
        var missing = new List<string>();
        if (occasion == null) missing.Add("occasion");
        if (relationship == null) missing.Add("relationship");
        if (budget == null) missing.Add("budget");
        if (interests.Count == 0) missing.Add("interests");

        var notice = model == null
            ? failure == AiFailureKind.None ? null
              : ar ? "المساعد الذكي غير متاح الآن، لذلك قُرئ طلبك بقواعد لغوية بسيطة وليس بالذكاء الاصطناعي. راجع الحقول قبل المتابعة."
                   : "The AI assistant is unavailable, so your request was read with basic language rules, not AI. Please check the fields before continuing."
            : null;
        return new(occasion, occasionOther, relationship, relationshipOther, budget, budget == null ? null : budgetKind, priceHint, age, ageGroup,
            interests.Distinct().Take(12).ToList(), categories.Distinct().ToList(), exclusions.Distinct(StringComparer.OrdinalIgnoreCase).Take(12).ToList(),
            surprise, rules.Allergy, text, missing, unsupported, conflicts, sources, model != null ? "AI" : "Rules", modelName, notice,
            budget == null ? null : "JOD", unsupportedCurrency);
    }

    /// <summary>Pipeline stage 9 for this feature: only verified values reach the browser. Values the backend rejected
    /// (unsupported or conflicting model output) are counted, not sent; they stay available to tests and diagnostics.</summary>
    public static object CustomerView(GiftRequestInterpretation x) => new
    {
        x.Occasion, x.OccasionOther, x.Relationship, x.RelationshipOther, x.Budget, x.BudgetKind, x.BudgetCurrency, x.UnsupportedCurrency,
        x.PriceHint, x.RecipientAge, x.AgeGroup, x.Interests, x.Categories, x.Exclusions, x.Surprise, x.Allergy, x.Notes, x.Missing,
        x.Sources, x.Source, x.Model, x.Notice, x.Contract, RejectedValues = x.Unsupported.Count, Conflicts = x.Conflicts.Count
    };

    static string? Short(string? s) => string.IsNullOrWhiteSpace(s) ? null : (s = Regex.Replace(s, @"[\u0000-\u001F<>{}]", " ").Trim()).Length > 40 ? s[..40] : s;
}
