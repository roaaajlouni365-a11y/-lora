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
                new("studio", "AI Studio / استوديو المناسبات", "Celebration planner, moodboard, budget allocation, coordinator matching, gift profiles and occasion calendar. مخطط المناسبات ولوحة الألوان والميزانية والهدايا والتقويم.", "/Customer/customer-ai-studio"),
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
        var missing = sources.Select(SourceText).Distinct().Where(t => !cache.TryGetValue<float[]>(VectorKey(t), out _)).ToList();
        foreach (var batch in missing.Chunk(Math.Max(1, options.Value.BatchSize)))
        {
            var vectors = await embeddings.EmbedAsync(batch, TimeSpan.FromSeconds(options.Value.TimeoutSeconds), ct);
            for (int i = 0; i < batch.Length; i++)
                cache.Set(VectorKey(batch[i]), vectors[i], TimeSpan.FromMinutes(30));
        }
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
    public async Task<SiteAnswer?> AnswerAsync(string question, string language, CancellationToken ct, bool useModel = true)
    {
        var ranked = await Rank(question, ct, useModel);
        if (ranked.Count == 0 || ranked[0].Score < 2) return null;
        var selected = ranked.Take(4).Select(x => x.Source).ToList();
        if (!useModel) return new(selected[0].Title + Environment.NewLine + selected[0].Text, [selected[0]], false);
        var data = new JsonObject {
            ["question"] = Short(question, 500),
            ["sources"] = JsonSerializer.SerializeToNode(selected.Select(s => new { s.Id, s.Title, s.Text }))
        };
        var schema = new JsonObject {
            ["type"] = "object", ["properties"] = new JsonObject {
                ["answer"] = new JsonObject { ["type"] = "string" },
                ["citations"] = new JsonObject { ["type"] = "array", ["items"] = new JsonObject { ["type"] = "string" } }
            }, ["required"] = new JsonArray("answer", "citations"), ["additionalProperties"] = false
        };
        var response = await ai.GenerateJsonAsync(new AiRequest("EloraSiteKnowledge",
            "Answer the marketplace question using the sources. Include only source IDs that support the answer.", data, schema)
            { Language = language }, raw => {
                using var json = JsonDocument.Parse(raw);
                var answer = json.RootElement.GetProperty("answer").GetString() ?? "";
                var ids = json.RootElement.GetProperty("citations").EnumerateArray().Select(x => x.GetString() ?? "").Distinct().ToList();
                if (answer.Length > 2000 || ids.Any(id => !selected.Any(s => s.Id == id))) throw new InvalidDataException();
                return (Answer: answer, Ids: ids);
            }, ct);
        if (response.Success && !string.IsNullOrWhiteSpace(response.Value.Answer) && response.Value.Ids.Count > 0)
            return new(response.Value.Answer, selected.Where(s => response.Value.Ids.Contains(s.Id)).ToList(), true);
        // Show a source excerpt when the local model is unavailable.
        return new(selected[0].Title + Environment.NewLine + selected[0].Text, [selected[0]], false);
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

