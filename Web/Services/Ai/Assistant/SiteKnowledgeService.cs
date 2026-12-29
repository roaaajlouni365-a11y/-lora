using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Ai.Search;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using Microsoft.AspNetCore.Hosting;

namespace EventBox.Web.Services.Ai.Assistant;

public sealed record SiteSource(string Id, string Title, string Text, string Url);
public sealed record SiteAnswer(string Text, IReadOnlyList<SiteSource> Sources, bool AiUsed);

/// <summary>Read-only retrieval over public marketplace information. Private account data is deliberately
/// excluded; existing authenticated tools handle orders and bookings for the current customer.</summary>
public sealed class SiteKnowledgeService(AppDbContext db, SupportKnowledge support, IMemoryCache cache,
    OllamaEmbeddingClient embeddings, ProductVectorIndex productsIndex, IOptions<AiEmbeddingOptions> options, IAiService ai,
    IWebHostEnvironment environment)
{
    static readonly string[] Stop = ["the","and","how","can","what","does","with","for","about","is","are","do","you","your","في","من","عن","شو","كيف","هل","عند","عندكم","الموقع"];
    static readonly (string[] Triggers, string English)[] Aliases = [
        (["ورد","ورود","زهور"], "flowers roses"),
        (["كيك","كعك"], "cake cakes"),
        (["شوكولاته","شوكولاتة"], "chocolate"),
        (["هدايا","هديه","هدية"], "gift gifts"),
        (["تنسيق","منسق"], "coordinator event planning"),
        (["تصوير"], "photography"),
        (["مناسبات","مناسبة"], "occasion celebration event"),
        (["حجز","حجوزات"], "booking"),
        (["توصيل"], "delivery shipping"),
        (["اشتراك"], "subscription")
    ];
    /// <summary>Services a customer can request now: published, from an approved provider with an active subscription.</summary>
    public static readonly System.Linq.Expressions.Expression<Func<CoordinatorService, bool>> BookableService = s =>
        s.ArchivedAt == null && s.Status == "Active" && s.Provider.AppRole == AppRoles.EventCoordinator
        && s.Provider.DeletedAt == null && s.Provider.AccountApprovalStatus == "Approved" && s.Provider.AccountAccessStatus == "Active"
        && (s.Provider.ProviderProfile == null || s.Provider.ProviderProfile.ListingStatus != "Hidden")
        && s.Provider.SubscriptionStatus == "Active" && s.Provider.SubscriptionExpiresAt > DateTime.UtcNow;
    static HashSet<string> Words(string text)
    {
        var folded = ArabicText.Fold(text);
        foreach (var (triggers, english) in Aliases)
            if (triggers.Any(t => folded.Contains(ArabicText.Fold(t), StringComparison.Ordinal))) folded += " " + english;
        return System.Text.RegularExpressions.Regex.Split(folded, @"[^\p{L}\p{N}]+")
            .Where(w => w.Length >= 3 && !Stop.Contains(w)).ToHashSet();
    }
    static string Short(string? text, int max)
    {
        var value = (text ?? "").Trim();
        return value.Length <= max ? value : value[..max];
    }
    async Task<List<SiteSource>> Sources(CancellationToken ct, bool includeProducts = true)
    {
        {
            var list = support.Entries.Select(e => new SiteSource("help-" + e.Id, e.Title, Short(e.Text, 1200), "/Customer/customer.html/" + e.Page)).ToList();
            list.AddRange([
                new("studio", "AI Studio / استوديو المناسبات", "Gift DNA: save what each of your people likes and what to avoid, then get gift suggestions for them within your budget. ملفات ذوق الهدايا: احفظ ذوق كل شخص واحصل على هدايا تناسبه ضمن ميزانيتك.", "/Customer/customer-ai-studio"),
                new("catalog", "Marketplace / السوق", "Élora offers products and event services. Customers can browse categories, view prices and availability on product pages, and review checkout totals. السوق يعرض المنتجات وخدمات المناسبات والأسعار والتوفر.", "/Customer/customer-categories"),
                new("providers", "Event services / خدمات المناسبات", "Customers can browse coordinators, photographers and other event services and request a booking from the service page. يمكن تصفح خدمات المناسبات وطلب الحجز من صفحة الخدمة.", "/Customer/customer-coordinators")
            ]);
            var categories = await db.Categories.AsNoTracking().OrderBy(c => c.Name)
                .Select(c => new { c.Id, c.Name, c.Description }).ToListAsync(ct);
            list.AddRange(categories.Select(c => new SiteSource("category-" + c.Id, c.Name, Short(c.Description, 500), "/Customer/customer-categories")));
            if (includeProducts)
            {
                var products = await db.Products.AsNoTracking().Where(GiftRecommendationService.EligiblePredicate).OrderBy(p => p.Id)
                    .Select(p => new { p.Id, p.ClientId, p.Name, Category = p.Category.Name, p.Description }).ToListAsync(ct);
                list.AddRange(products.Select(p => new SiteSource("product-" + p.Id,
                    p.Name, p.Category + ". " + Short(p.Description, 700), "/Customer/customer-product-details?id=" + Uri.EscapeDataString(p.ClientId))));
            }
            var services = await db.CoordinatorServices.AsNoTracking()
                .Where(BookableService)
                .OrderBy(s => s.Id).Select(s => new { s.Id, s.ClientId, s.Name, s.Category, s.City, s.Description,
                    ProviderKey = s.Provider.ProviderProfile != null && s.Provider.ProviderProfile.ProviderKey != ""
                        ? s.Provider.ProviderProfile.ProviderKey : s.ProviderId }).ToListAsync(ct);
            list.AddRange(services.Select(s => new SiteSource("service-" + s.Id,
                s.Name, (s.Category ?? "") + " " + (s.City ?? "") + ". " + Short(s.Description, 700),
                "/Customer/customer-coordinator-details?id=" + Uri.EscapeDataString(s.ProviderKey) + "&service=" + Uri.EscapeDataString(s.ClientId))));
            return list;
        }
    }
    static float Cosine(float[] a, float[] b)
    {
        if (a.Length != b.Length || a.Length == 0) return 0;
        double dot = 0, aa = 0, bb = 0;
        for (int i = 0; i < a.Length; i++) { dot += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
        return aa == 0 || bb == 0 ? 0 : (float)(dot / Math.Sqrt(aa * bb));
    }
    string VectorKey(string text) => "elora.knowledge.vector." + options.Value.Model + "." +
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)));
    static string SourceText(SiteSource s) => s.Title + ". " + s.Text;
    string IndexPath => Path.Combine(environment.ContentRootPath, "App_Data", "ai-knowledge", "public-v1.json");
    sealed record PublicIndex(string Model, Dictionary<string, float[]> Vectors);

    /// <summary>Export only hashes and vectors derived from currently public sources. No account data is read.</summary>
    public async Task<int> ExportPublicIndexAsync(CancellationToken ct)
    {
        var sources = await Sources(ct);
        var texts = sources.Select(SourceText).Distinct().ToList();
        var vectors = new Dictionary<string, float[]>();
        foreach (var batch in texts.Chunk(Math.Max(1, options.Value.BatchSize)))
        {
            var embedded = await embeddings.EmbedAsync(batch, TimeSpan.FromSeconds(options.Value.TimeoutSeconds), ct);
            for (int i = 0; i < batch.Length; i++) vectors[VectorKey(batch[i])] = embedded[i];
        }
        Directory.CreateDirectory(Path.GetDirectoryName(IndexPath)!);
        var temporary = IndexPath + ".tmp";
        await using (var file = File.Create(temporary))
            await JsonSerializer.SerializeAsync(file, new PublicIndex(options.Value.Model, vectors), cancellationToken: ct);
        File.Move(temporary, IndexPath, true);
        return vectors.Count;
    }

    async Task LoadPublicIndexAsync(CancellationToken ct)
    {
        if (!File.Exists(IndexPath)) return;
        await using var file = File.OpenRead(IndexPath);
        var index = await JsonSerializer.DeserializeAsync<PublicIndex>(file, cancellationToken: ct);
        if (index?.Model != options.Value.Model) return;
        foreach (var (key, vector) in index.Vectors)
            if (key.StartsWith("elora.knowledge.vector." + options.Value.Model + ".", StringComparison.Ordinal))
                cache.Set(key, vector, TimeSpan.FromMinutes(30));
    }

    /// <summary>Populate vectors for public help, categories and services. Product vectors are maintained
    /// by the existing product embedding worker. Content hashes make edits invalidate cached vectors.</summary>
    public async Task WarmAsync(CancellationToken ct)
    {
        if (!options.Value.Enabled) return;
        await LoadPublicIndexAsync(ct);
        var sources = await Sources(ct, false);
        // Texts of the shop can change; the example sentences cannot. Embedding those takes minutes on a processor and slows every answer meanwhile, so it happens once.
        var changing = sources.Select(SourceText).ToHashSet();
        var missing = changing.Concat(QuestionMeaning.Examples.SelectMany(x => x.Said)).Concat(PersonExamples.All.Select(x => x.Said)).Concat(TalkMeaning.All.SelectMany(x => x.Said)).Concat(SiteFaq.All.SelectMany(x => x.Asked.Append(x.Ar))).Distinct().Where(t => !cache.TryGetValue<float[]>(VectorKey(t), out _)).ToList();
        foreach (var batch in missing.Chunk(Math.Max(1, options.Value.BatchSize)))
        {
            var vectors = await embeddings.EmbedAsync(batch, TimeSpan.FromSeconds(options.Value.TimeoutSeconds), ct);
            for (int i = 0; i < batch.Length; i++)
                if (changing.Contains(batch[i])) cache.Set(VectorKey(batch[i]), vectors[i], TimeSpan.FromMinutes(30));
                else cache.Set(VectorKey(batch[i]), vectors[i], new Microsoft.Extensions.Caching.Memory.MemoryCacheEntryOptions { Priority = Microsoft.Extensions.Caching.Memory.CacheItemPriority.NeverRemove });
        }
    }
    /// <summary>Measured on the test questions: from here the nearest example was always the right meaning. Below it the language model decides.</summary>
    const double SameMeaning = 0.86;

    /// <summary>The site questions nearest in meaning to the last message, the likeliest first. Offered as buttons when the answer is not certain.</summary>
    public List<SiteFaq.Entry> FaqNear { get; private set; } = [];
    /// <summary>The nearest one when it is likely but not certain: it answers only what nothing else has answered.</summary>
    public SiteFaq.Entry? FaqLikely { get; private set; }
    /// <summary>The site question with the same meaning when that is clear, otherwise null. Measured on 189 reworded questions, each left out of
    /// what it was compared with: 102 of the 104 taken here were right. The language model is not asked: it chose worse, and slowly.</summary>
    public async Task<SiteFaq.Entry?> FaqAsync(string question, CancellationToken ct)
    {
        FaqNear = []; FaqLikely = null;
        var rival = (await NearestAsync(question, 1, ct, people: true)).FirstOrDefault(); if (rival.Said == null) return null;
        float[]? Known(string said) => cache.TryGetValue<float[]>(VectorKey(said), out var v) ? v : null;
        var answers = SiteFaq.All.Select(x => (Entry: x, Asked: x.Asked.Select(Known).ToList(), Answer: Known(x.Ar))).ToList();
        if (answers.Any(x => x.Answer == null || x.Asked.Contains(null)) || await QuestionAsync(question, ct) is not { } asked) return null;
        // What is answered counts a little too: it separates questions that share most of their words.
        var near = answers.Select(x => { var said = x.Asked.Max(v => (double)Cosine(asked, v!)); return (x.Entry, Said: said, Score: 0.7 * said + 0.3 * Cosine(asked, x.Answer!)); }).OrderByDescending(x => x.Score).Take(3).ToList();
        var (best, lead) = (near[0], near[0].Score - near[1].Score);
        FaqNear = near.Where(x => x.Score >= 0.55 && x.Score > rival.Score - 0.16).Select(x => x.Entry).ToList();
        if (best.Said >= SameMeaning && best.Said >= rival.Score) return best.Entry;
        if (best.Score < 0.62 || lead < 0.02) return null;
        // It has to be clearly nearer than what the assistant already knows how to answer: shopping, a person, an order, everyday questions.
        if (best.Said >= rival.Score + 0.02 && rival.Meaning is not ("shop" or "service" or "person" or "orders")) FaqLikely = best.Entry;
        return best.Said >= rival.Score + 0.045 ? best.Entry : null;
    }
    (string Text, float[] Vector)? lastQuestion;
    /// <summary>One message is compared with several lists; it is embedded once.</summary>
    async Task<float[]?> QuestionAsync(string question, CancellationToken ct)
    {
        if (lastQuestion is { } last && last.Text == question) return last.Vector;
        float[]? vector;
        try { vector = (await embeddings.EmbedAsync([question], TimeSpan.FromSeconds(options.Value.QueryTimeoutSeconds), ct)).FirstOrDefault(); }
        catch (AiProviderException) { return null; }
        if (vector != null) lastQuestion = (question, vector);
        return vector;
    }
    /// <summary>Which everyday question this is, or null when none is close enough, or when it is about shopping, a person or an order.</summary>
    /// <param name="asks">A question: only a clear request for a gift is not sent to the language model. A plain "بدي شوكولاتة فاخرة" never waits for it.</param>
    /// <summary>Other meanings the last question may have had, the likeliest first. Empty when the examples agree with the answer:
    /// on 106 new questions no wrong meaning was ever given while they agreed.</summary>
    public List<string> Doubts { get; private set; } = [];
    /// <summary>The meaning last read, also when the assistant answers it elsewhere ("orders") or not at all ("none").</summary>
    public string? Meant { get; private set; }
    public async Task<string?> MeaningAsync(string question, bool asks, bool person, CancellationToken ct)
    {
        Doubts = []; Meant = null;
        var wide = await NearestAsync(question, 12, ct); var near = wide.Take(5).ToList();
        if (near.Count == 0) return null;
        var (_, meaning, score) = near[0];
        // A described person is not a question: only what is about sending or making the gift counts, and only when it is clear.
        if (person)
        {
            var like = (await NearestAsync(question, 1, ct, people: true)).FirstOrDefault();
            if (like.Score < 0.66 || !QuestionMeaning.AboutTheGift.Contains(like.Meaning)) return null;
        }
        if (score < SameMeaning)
        {
            // Plainly shopping: the closest examples agree, so the model is not asked.
            var shopping = near.Count(x => x.Meaning is "shop" or "service");
            if (Names(question) && meaning is ("shop" or "service") && (!asks || shopping >= 2)) return null;
            if (near.Take(3).All(x => x.Meaning is "shop" or "service") && score >= (asks ? 0.7 : Names(question) ? 0.58 : 0.66)) return null;
            var named = await NamedAsync(question, near, ct);
            // The model did not answer in time: a request for a gift is left to the gift search, not guessed to be a question.
            if (named == null && !asks && Names(question)) return null;
            meaning = named is not (null or "none") ? named : score >= 0.7 ? meaning : null;
            Meant = meaning ?? named;
            if (near[0].Meaning != meaning || score < 0.7 && near.Count(x => x.Meaning == meaning) < 3)
                Doubts = wide.Select(x => x.Meaning).Distinct().Where(m => m != meaning && QuestionMeaning.Buttons.ContainsKey(m)).Take(3).ToList();
        }
        Meant ??= meaning;
        return meaning == null || QuestionMeaning.Unanswered.Contains(meaning) || QuestionMeaning.SmallTalk.Contains(meaning) && GiftLexicon.AnyTerm(ArabicText.Fold(question).Replace("ما بدي", "").Replace("اللي بدي", ""), ["gift", "هدية", "بدي", "want", "need", "looking for"]) ? null : meaning;
    }
    /// <summary>The described people closest in meaning to this one, the closest last. Empty until the start-up indexing is finished.</summary>
    public async Task<List<(string Said, string Trait)>> SimilarPeopleAsync(string text, int count, CancellationToken ct)
    {
        if (!options.Value.Enabled) return [];
        var known = PersonExamples.All.Select(x => (x.Said, x.Trait, Vector: cache.TryGetValue<float[]>(VectorKey(x.Said), out var v) ? v : null)).Where(x => x.Vector != null).ToList();
        if (known.Count < PersonExamples.All.Length) return [];
        try
        {
            var asked = (await embeddings.EmbedAsync([text], TimeSpan.FromSeconds(options.Value.QueryTimeoutSeconds), ct)).FirstOrDefault();
            return asked == null ? [] : known.OrderByDescending(x => Cosine(asked, x.Vector!)).Take(count).Reverse().Select(x => (x.Said, x.Trait)).ToList();
        }
        catch (AiProviderException) { return []; }
    }
    public static bool Names(string question) { var f = ArabicText.Fold(question); return GiftLexicon.AnyTerm(f, ["هدية", "هدايا", "gift", "gifts"]) || GiftLexicon.Topics.Any(t => GiftLexicon.Mentions(f, t)); }
    /// <summary>The situation of a message that asks the store for nothing ("خطبت اليوم"), or null when it is about a gift, a person or the shop.</summary>
    /// <param name="slack">How much closer another meaning may be. 0: talk has to be the closest, so questions and described people keep their own
    /// answers (on 960 messages of the other tests 100 are left for the model to decide). 1: nothing else could answer it.</param>
    /// <param name="person">Someone else is named: only what touches the customer is talk, the rest describes who gets the gift.</param>
    public async Task<(string Key, bool AiUsed)?> TalkAsync(string text, IReadOnlyList<string> before, double slack, bool person, CancellationToken ct)
    {
        if (!options.Value.Enabled || !ai.IsFeatureEnabled(TalkMeaning.Feature)) return null;
        var talk = TalkMeaning.All.SelectMany(x => x.Said.Select(s => (Said: s, Meaning: x.Key, Vector: cache.TryGetValue<float[]>(VectorKey(s), out var v) ? v : null))).Where(x => x.Vector != null).ToList();
        if (talk.Count < TalkMeaning.All.Sum(x => x.Said.Length)) return null;
        var other = await NearestAsync(text, 4, ct, people: true);
        float[]? asked;
        try { asked = (await embeddings.EmbedAsync([text], TimeSpan.FromSeconds(options.Value.QueryTimeoutSeconds), ct)).FirstOrDefault(); }
        catch (AiProviderException) { return null; }
        if (asked == null) return null;
        var near = talk.Select(x => (x.Said, x.Meaning, Score: (double)Cosine(asked, x.Vector!))).OrderByDescending(x => x.Score).Take(5).ToList();
        var rival = other.Count > 0 ? other[0].Score : 0;
        // Clearly about a gift, a person or the shop: the model is not asked, so those answers stay as fast as before.
        if (rival >= SameMeaning && rival > near[0].Score || near[0].Score < rival - slack) return null;
        bool Fits(string key) => !person || key is "quarrel" or "loss" or "love" or "solved" or "achievement" or "worried" || key == "wedding" && near[0].Score >= rival + 0.1;
        if (near[0].Score >= SameMeaning && near[0].Score > rival && Fits(near[0].Meaning)) return (near[0].Meaning, false);
        // The model is off or too slow: a clearly closest example still answers.
        (string, bool)? Nearest() => near[0].Score >= 0.7 && near[0].Score > rival && Fits(near[0].Meaning) ? (near[0].Meaning, false) : null;
        var like = near.Concat(other.Take(2).Select(x => (x.Said, Meaning: x.Meaning is "person" or "shop" or "service" ? "gift" : "shop", x.Score)))
            .OrderBy(x => x.Score).Select(x => (x.Said, x.Meaning));
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct); limit.CancelAfter(TimeSpan.FromSeconds(12));
        try
        {
            var answer = await ai.GenerateAsync(new AiRequest(TalkMeaning.Feature, TalkMeaning.Like(like), new JsonObject { ["before"] = string.Join(" / ", before), ["text"] = Short(text, 300) }), TalkMeaning.Contract, limit.Token);
            if (!answer.Success) return Nearest();
            return TalkMeaning.Of(answer.Value!.Value) != null && Fits(answer.Value.Value) ? (answer.Value.Value, true) : null;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { return Nearest(); }
    }
    async Task<string?> NamedAsync(string question, List<(string Said, string Meaning, double Score)> near, CancellationToken ct)
    {
        if (!ai.IsFeatureEnabled(QuestionMeaning.Feature)) return null;
        var key = "elora.meaning." + Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(question)));
        if (cache.TryGetValue<string>(key, out var known)) return known;
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct); limit.CancelAfter(TimeSpan.FromSeconds(8));
        try
        {
            var answer = await ai.GenerateAsync(new AiRequest(QuestionMeaning.Feature, QuestionMeaning.Like(near.AsEnumerable().Reverse().Select(x => (x.Said, x.Meaning))), new JsonObject { ["text"] = Short(question, 300) }), QuestionMeaning.Contract, limit.Token);
            if (!answer.Success) return null;
            cache.Set(key, answer.Value!.Value, TimeSpan.FromMinutes(30));
            return answer.Value.Value;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { return null; }
    }
    async Task<List<(string Said, string Meaning, double Score)>> NearestAsync(string question, int count, CancellationToken ct, bool people = false)
    {
        if (!options.Value.Enabled) return [];
        var known = QuestionMeaning.Examples.SelectMany(x => x.Said.Select(s => (Said: s, x.Meaning, Vector: cache.TryGetValue<float[]>(VectorKey(s), out var v) ? v : null))).Where(x => x.Vector != null).ToList();
        if (people) known.AddRange(PersonExamples.All.Select(x => (x.Said, Meaning: "person", Vector: cache.TryGetValue<float[]>(VectorKey(x.Said), out var v) ? v : null)).Where(x => x.Vector != null));
        // Until the start-up indexing is finished there is nothing to compare with.
        if (known.Count < QuestionMeaning.Examples.Sum(x => x.Said.Length)) return [];
        if (await QuestionAsync(question, ct) is not { } asked) return [];
        return known.Select(x => (x.Said, x.Meaning, Score: (double)Cosine(asked, x.Vector!))).OrderByDescending(x => x.Score).Take(count).ToList();
    }
    async Task<List<(SiteSource Source, double Score)>> Rank(string question, CancellationToken ct, bool useEmbeddings)
    {
        var words = Words(question);
        if (words.Count == 0) return [];
        var sources = await Sources(ct);
        float[]? query = null;
        if (useEmbeddings && options.Value.Enabled)
        {
            try { query = (await embeddings.EmbedAsync([question], TimeSpan.FromSeconds(options.Value.QueryTimeoutSeconds), ct)).FirstOrDefault(); }
            catch (AiProviderException) { /* Keyword search remains available. */ }
        }
        var shortlist = sources.Select(s => {
            var title = Words(s.Title); var body = Words(s.Text);
            var score = words.Sum(w => title.Contains(w) ? 3.0 : body.Contains(w) ? 1.0 : 0);
            if (query != null && productsIndex.Model == options.Value.Model && s.Id.StartsWith("product-", StringComparison.Ordinal)
                && int.TryParse(s.Id.AsSpan(8), out var id) && productsIndex.TryGet(id, out var vector))
            {
                var similarity = Cosine(query, vector);
                if (similarity >= options.Value.MinSemanticScore) score += 4 * similarity;
            }
            else if (query != null && cache.TryGetValue<float[]>(VectorKey(SourceText(s)), out var cached) && cached != null)
            {
                var similarity = Cosine(query, cached);
                if (similarity >= options.Value.MinSemanticScore) score += 4 * similarity;
            }
            return (Source: s, Score: score);
        }).Where(x => x.Score > 0).OrderByDescending(x => x.Score).Take(24).ToList();
        return shortlist;
    }
    /// <summary>One known page of the site, in the customer's language.</summary>
    public async Task<SiteAnswer?> PageAsync(string id, string language, CancellationToken ct) => (await Sources(ct, false)).FirstOrDefault(s => s.Id == id) is { } page ? Excerpt(page, language) : null;
    public async Task<SiteAnswer?> AnswerAsync(string question, string language, CancellationToken ct, bool useModel = true)
    {
        // A product or a service is shown as a card with its live price, never quoted. Only the site's own pages answer a question.
        var ranked = (await Rank(question, ct, useModel)).Where(x => !x.Source.Id.StartsWith("product-", StringComparison.Ordinal) && !x.Source.Id.StartsWith("service-", StringComparison.Ordinal) && !x.Source.Id.StartsWith("category-", StringComparison.Ordinal)).ToList();
        if (ranked.Count == 0 || ranked[0].Score < 2) return null;
        var selected = ranked.Take(4).Select(x => x.Source).ToList();
        if (!useModel) return Excerpt(selected[0], language);
        // The model only chooses the page. What the customer reads is the page's own text, so nothing can be made up.
        var data = new JsonObject { ["question"] = Short(question, 500), ["pages"] = JsonSerializer.SerializeToNode(selected.Select(s => new { s.Id, s.Title, Text = Short(s.Text, 500) })) };
        var schema = AiSchema.Object(AiSchema.Props(("page", AiSchema.Enum([.. selected.Select(s => s.Id), "none"]))));
        var response = await ai.GenerateJsonAsync(new AiRequest("EloraSiteKnowledge", "Which page answers the question?", data, schema) { Language = language }, raw =>
        {
            using var json = JsonDocument.Parse(raw);
            return json.RootElement.GetProperty("page").GetString() ?? "none";
        }, ct);
        if (!response.Success) return Excerpt(selected[0], language);
        return selected.FirstOrDefault(s => s.Id == response.Value) is { } page && Excerpt(page, language) is { } said ? said with { AiUsed = true } : null;
    }
    /// <summary>What a page says, in the customer's language. The name of a category answers nothing.</summary>
    static SiteAnswer? Excerpt(SiteSource source, string language)
    {
        if (source.Id.StartsWith("category-", StringComparison.Ordinal)) return null;
        var (title, text) = language == "ar" && SupportArabic.Of(source.Title) is { } arabic ? arabic : (source.Title, source.Text);
        return new(title + Environment.NewLine + text, [source], false);
    }
}

public sealed class SiteKnowledgeWorker(IServiceScopeFactory scopes, IOptions<AiEmbeddingOptions> options,
    ILogger<SiteKnowledgeWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Value.Enabled) return;
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopes.CreateScope();
                await scope.ServiceProvider.GetRequiredService<SiteKnowledgeService>().WarmAsync(stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { return; }
            catch (Exception ex)
            {
                log.LogWarning("Public site knowledge indexing deferred ({Failure}); keyword lookup remains available.", ex.GetType().Name);
            }
            try { await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken); }
            catch (OperationCanceledException) { return; }
        }
    }
}

