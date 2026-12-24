using System.Collections.Concurrent;
using System.Diagnostics;
using System.Net.Http.Json;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai.Search;

// Semantic product search (Customer AI Stage A). bge-m3 (Ollama) embeds each product's own text once; vectors live in
// SQL Server (ProductEmbeddings) and in a small in-memory index. A query is ranked by a hybrid of keyword evidence and
// meaning, and ONLY over products the marketplace already allows (GiftRecommendationService.EligiblePredicate: visible,
// approved shop, stock, valid price, available option). Similarity orders results; it never admits a product, a price or
// an availability the business rules reject. When the embedding model is unavailable, ranking is keyword-only.

public sealed class AiEmbeddingOptions
{
    public const string Section = "Ai:Embeddings";
    public bool Enabled { get; set; } = true;
    public string Model { get; set; } = "bge-m3";
    /// <summary>Timeout for a batch of product texts (background sync).</summary>
    public int TimeoutSeconds { get; set; } = 60;
    /// <summary>Timeout for one search query; on expiry the search is keyword-only.</summary>
    public int QueryTimeoutSeconds { get; set; } = 3;
    /// <summary>How long Ollama keeps the (small) embedding model loaded, so a search after a quiet period is not a cold start.</summary>
    public int KeepAliveMinutes { get; set; } = 240;
    public int SyncIntervalSeconds { get; set; } = 60;
    public int BatchSize { get; set; } = 16;
    /// <summary>Cosine similarity a product needs to be included on meaning alone (no keyword evidence).</summary>
    public double MinSemanticScore { get; set; } = 0.45;
    /// <summary>Products within this distance of the best semantic score are kept (relative cut-off).</summary>
    public double RelativeWindow { get; set; } = 0.12;
}

/// <summary>Ollama /api/embed transport. Separate from IAiModelClient so chat features and their test doubles are unchanged.</summary>
public sealed class OllamaEmbeddingClient(HttpClient http, IOptions<AiOptions> ai, IOptions<AiEmbeddingOptions> options, ILogger<OllamaEmbeddingClient> log)
{
    string? digest; DateTime digestAt;

    Uri Url(string path) => new(ai.Value.BaseUrl.TrimEnd('/') + path);

    public async Task<float[][]> EmbedAsync(IReadOnlyList<string> inputs, TimeSpan timeout, CancellationToken ct)
    {
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        cts.CancelAfter(timeout);
        try
        {
            using var response = await http.PostAsJsonAsync(Url("/api/embed"), new { model = options.Value.Model, input = inputs, truncate = true, keep_alive = options.Value.KeepAliveMinutes * 60 }, cts.Token);
            if (!response.IsSuccessStatusCode) throw new AiProviderException(AiFailureKind.ProviderRejected, (int)response.StatusCode >= 500);
            var json = await response.Content.ReadFromJsonAsync<JsonObject>(cts.Token);
            var rows = json?["embeddings"] as JsonArray ?? throw new AiProviderException(AiFailureKind.InvalidResponse, false);
            var result = rows.Select(r => (r as JsonArray ?? []).Select(v => v!.GetValue<float>()).ToArray()).ToArray();
            if (result.Length != inputs.Count || result.Any(v => v.Length == 0)) throw new AiProviderException(AiFailureKind.InvalidResponse, false);
            return result;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { throw new AiProviderException(AiFailureKind.Timeout, true); }
        catch (HttpRequestException ex) { log.LogDebug(ex, "Embedding request failed"); throw new AiProviderException(AiFailureKind.Unavailable, true, ex); }
    }

    /// <summary>The installed model's digest (its version). Cached for five minutes.</summary>
    public async Task<string?> ModelVersionAsync(CancellationToken ct)
    {
        if (digest != null && DateTime.UtcNow - digestAt < TimeSpan.FromMinutes(5)) return digest;
        try
        {
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct); cts.CancelAfter(TimeSpan.FromSeconds(5));
            var tags = await http.GetFromJsonAsync<JsonObject>(Url("/api/tags"), cts.Token);
            var name = options.Value.Model;
            var model = (tags?["models"] as JsonArray ?? []).OfType<JsonObject>().FirstOrDefault(m =>
                m["name"]?.GetValue<string>() is { } n && (n == name || n == name + ":latest"));
            digest = model?["digest"]?.GetValue<string>()?[..Math.Min(80, model["digest"]!.GetValue<string>().Length)];
            digestAt = DateTime.UtcNow;
            return digest;
        }
        catch (Exception ex) when (ex is HttpRequestException or OperationCanceledException or System.Text.Json.JsonException) { return null; }
    }
}

/// <summary>In-memory copy of the stored vectors (product id → unit vector) for fast cosine ranking.</summary>
public sealed class ProductVectorIndex
{
    ConcurrentDictionary<int, float[]> vectors = new();
    public string? Model { get; private set; }
    public DateTime? LoadedAt { get; private set; }
    public int Count => vectors.Count;
    public bool TryGet(int productId, out float[] v) => vectors.TryGetValue(productId, out v!);
    public void Replace(IEnumerable<(int ProductId, float[] Vector)> rows, string model)
    {
        vectors = new ConcurrentDictionary<int, float[]>(rows.Select(r => KeyValuePair.Create(r.ProductId, r.Vector)));
        Model = model; LoadedAt = DateTime.UtcNow;
    }
}

public sealed record EmbeddingSyncResult(int Products, int Embedded, int Unchanged, int Removed, bool ModelAvailable, long DurationMs);

/// <summary>Keeps ProductEmbeddings in step with products. A row is (re)embedded only when the product's indexed text
/// (hash) or the model/version changes; archived products lose their row. Visibility is not baked in: hidden or
/// rejected-shop products keep a vector but are filtered out at query time, so a visibility change needs no re-embedding.</summary>
public sealed class ProductEmbeddingService(AppDbContext db, OllamaEmbeddingClient client, ProductVectorIndex index,
    IOptions<AiEmbeddingOptions> options, ILogger<ProductEmbeddingService> log)
{
    /// <summary>Only what the index text needs. ClientJson and ImageUrl hold base64 images (hundreds of KB per product), so
    /// the periodic sync must never read them.</summary>
    sealed record IndexedProduct(int Id, string Name, string? Description, string Category, DateTime? ArchivedAt);
    sealed record TagProperty(int ProductId, string Name, string Value, int Type);

    static string IndexText(IndexedProduct p, string? tagJson) =>
        $"{p.Name.Trim()}. {p.Category}. {Regex(p.Description)} {string.Join(", ", GiftRecommendationService.TagsOf(tagJson))}".Trim();

    /// <summary>The ClientJson properties read by <see cref="GiftRecommendationService.TagsOf"/>, extracted by SQL Server and
    /// rebuilt as a small JSON object per product (type 1 = string, 4 = array).</summary>
    async Task<Dictionary<int, string>> TagJsonAsync(CancellationToken ct)
    {
        var rows = await db.Database.SqlQuery<TagProperty>($"""
            SELECT p.Id AS ProductId, j.[key] AS Name, j.[value] AS Value, CAST(j.[type] AS int) AS Type
            FROM Products p CROSS APPLY OPENJSON(CASE WHEN ISJSON(p.ClientJson) = 1 THEN p.ClientJson ELSE N'[]' END) j
            WHERE p.ArchivedAt IS NULL AND j.[type] IN (1, 4)
              AND j.[key] IN (N'tags', N'occasions', N'occasion', N'keywords', N'subcategory', N'type')
            """).ToListAsync(ct);
        return rows.GroupBy(r => r.ProductId).ToDictionary(g => g.Key, g =>
        {
            var o = new JsonObject();
            foreach (var r in g) o[r.Name] = r.Type == 4 ? JsonNode.Parse(r.Value) : JsonValue.Create(r.Value);
            return o.ToJsonString();
        });
    }

    static string Regex(string? s)
    {
        var text = System.Text.RegularExpressions.Regex.Replace((s ?? "").Trim(), @"\s+", " ");
        return text[..Math.Min(1500, text.Length)];
    }

    public static string Hash(string text) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)));

    public static byte[] Pack(float[] v) => MemoryMarshal.AsBytes(v.AsSpan()).ToArray();
    public static float[] Unpack(byte[] b) => MemoryMarshal.Cast<byte, float>(b).ToArray();
    public static float[] Normalize(float[] v)
    {
        var n = Math.Sqrt(v.Sum(x => (double)x * x));
        return n == 0 ? v : v.Select(x => (float)(x / n)).ToArray();
    }

    public async Task<EmbeddingSyncResult> SyncAsync(CancellationToken ct)
    {
        var sw = Stopwatch.StartNew();
        var o = options.Value;
        var products = await db.Products.AsNoTracking()
            .Select(p => new IndexedProduct(p.Id, p.Name, p.Description, p.Category.Name, p.ArchivedAt)).ToListAsync(ct);
        var rows = await db.ProductEmbeddings.ToListAsync(ct);
        var byProduct = rows.ToDictionary(r => r.ProductId);

        // Archived products (the marketplace's delete) lose their vector.
        var removed = 0;
        foreach (var r in rows.Where(r => products.FirstOrDefault(p => p.Id == r.ProductId) is not { ArchivedAt: null }))
        { db.ProductEmbeddings.Remove(r); removed++; }

        var version = o.Enabled ? await client.ModelVersionAsync(ct) : null;
        var embedded = 0; var unchanged = 0;
        if (version != null)
        {
            var tags = await TagJsonAsync(ct);
            var pending = new List<(IndexedProduct P, string Text, string Hash)>();
            foreach (var p in products.Where(p => p.ArchivedAt == null))
            {
                var text = IndexText(p, tags.GetValueOrDefault(p.Id)); var hash = Hash(text);
                if (byProduct.TryGetValue(p.Id, out var e) && e.ContentHash == hash && e.Model == o.Model && e.ModelVersion == version) { unchanged++; continue; }
                pending.Add((p, text, hash));
            }
            foreach (var batch in pending.Chunk(Math.Max(1, o.BatchSize)))
            {
                float[][] vectors;
                try { vectors = await client.EmbedAsync(batch.Select(b => b.Text).ToList(), TimeSpan.FromSeconds(o.TimeoutSeconds), ct); }
                catch (AiProviderException ex) { log.LogWarning("Product embedding batch skipped ({Failure}); keyword search stays available.", ex.Kind); break; }
                for (var i = 0; i < batch.Length; i++)
                {
                    var (p, _, hash) = batch[i];
                    var unit = Normalize(vectors[i]);
                    if (!byProduct.TryGetValue(p.Id, out var e)) { e = new ProductEmbedding { ProductId = p.Id }; db.ProductEmbeddings.Add(e); byProduct[p.Id] = e; }
                    e.Model = o.Model; e.ModelVersion = version; e.ContentHash = hash; e.Dimensions = unit.Length; e.Vector = Pack(unit); e.UpdatedAt = DateTime.UtcNow;
                    embedded++;
                }
            }
        }
        if (removed > 0 || embedded > 0) await db.SaveChangesAsync(ct);
        await ReloadAsync(ct);
        if (embedded > 0 || removed > 0) log.LogInformation("Product embeddings: {Embedded} embedded, {Unchanged} unchanged, {Removed} removed in {Ms} ms", embedded, unchanged, removed, sw.ElapsedMilliseconds);
        return new(products.Count, embedded, unchanged, removed, version != null, sw.ElapsedMilliseconds);
    }

    public async Task ReloadAsync(CancellationToken ct)
    {
        var model = options.Value.Model;
        var stored = await db.ProductEmbeddings.AsNoTracking().Where(e => e.Model == model).Select(e => new { e.ProductId, e.Vector }).ToListAsync(ct);
        index.Replace(stored.Select(s => (s.ProductId, Unpack(s.Vector))), model);
    }
}

/// <summary>Runs <see cref="ProductEmbeddingService.SyncAsync"/> at start-up and every SyncIntervalSeconds, so products
/// created, edited, archived or re-shown through any page are picked up without touching the product save paths.</summary>
public sealed class ProductEmbeddingWorker(IServiceScopeFactory scopes, IOptions<AiEmbeddingOptions> options, ILogger<ProductEmbeddingWorker> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Value.Enabled) return;
        try { await Task.Delay(TimeSpan.FromSeconds(3), stoppingToken); } catch (OperationCanceledException) { return; }
        // Load the model once, so the first customer search is not a cold start (which would be keyword-only).
        try
        {
            using var warm = scopes.CreateScope();
            await warm.ServiceProvider.GetRequiredService<OllamaEmbeddingClient>().EmbedAsync(["warm-up"], TimeSpan.FromSeconds(options.Value.TimeoutSeconds), stoppingToken);
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { return; }
        catch (Exception ex) { log.LogWarning("Embedding model not ready ({Error}); keyword search stays available.", ex.GetType().Name); }
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopes.CreateScope();
                await scope.ServiceProvider.GetRequiredService<ProductEmbeddingService>().SyncAsync(stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { return; }
            catch (Exception ex) { log.LogWarning("Product embedding sync failed ({Error}); keyword search stays available.", ex.GetType().Name); }
            try { await Task.Delay(TimeSpan.FromSeconds(Math.Max(10, options.Value.SyncIntervalSeconds)), stoppingToken); } catch (OperationCanceledException) { return; }
        }
    }
}

public sealed record SearchFilters(string? Category = null, decimal? MaxPrice = null, IReadOnlyCollection<string>? Exclusions = null);
public sealed record SearchHit(Product Product, decimal Price, double Score, double Semantic, double Keyword, bool ExactName);
/// <summary><see cref="Mode"/>: "hybrid" (meaning + keywords) or "keyword" (embedding model unavailable or disabled).</summary>
public sealed record SearchOutcome(string Mode, IReadOnlyList<SearchHit> Hits, long DurationMs, string? Fallback = null);

/// <summary>Hybrid keyword + semantic ranking over purchasable products only.</summary>
public sealed class SemanticProductSearch(AppDbContext db, OllamaEmbeddingClient client, ProductVectorIndex index,
    IOptions<AiEmbeddingOptions> options, ILogger<SemanticProductSearch> log)
{
    public const int MaxQueryLength = 200;

    public async Task<SearchOutcome> SearchAsync(string query, SearchFilters? filters, int max, CancellationToken ct, bool useSemantic = true)
    {
        var sw = Stopwatch.StartNew();
        filters ??= new();
        query = (query ?? "").Trim();
        if (query.Length > MaxQueryLength) query = query[..MaxQueryLength];
        var q = ArabicText.Fold(GiftLexicon.SpellCurrencySymbols(query));

        // Business rules first: only purchasable products, then the caller's category, budget and exclusions.
        var rows = await db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants).Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile)
            .Where(GiftRecommendationService.EligiblePredicate).OrderBy(p => p.Id).Take(2000).ToListAsync(ct);
        var candidates = rows.Select(p => (P: p, Price: GiftRecommendationService.PurchasePrice(p), Text: ArabicText.Fold($"{p.Name} {p.Category.Name} {p.Description} {string.Join(' ', GiftRecommendationService.TagsOf(p.ClientJson))}")))
            .Where(c => c.Price > 0)
            .Where(c => filters.Category == null || string.Equals(c.P.Category.Name, filters.Category, StringComparison.OrdinalIgnoreCase))
            .Where(c => filters.MaxPrice == null || c.Price <= filters.MaxPrice)
            .Where(c => filters.Exclusions == null || !filters.Exclusions.Any(x => GiftLexicon.TermsFor(x).Any(t => ArabicText.ContainsTerm(c.Text, t))))
            .ToList();

        // Keyword evidence (always available): exact name, name phrase, lexicon concepts, words.
        var concepts = GiftLexicon.Topics.Where(t => GiftLexicon.Mentions(q, t)).ToList();
        var words = q.Split(' ', StringSplitOptions.RemoveEmptyEntries).Where(w => w.Length >= 3 && !Stop.Contains(w)).Distinct().ToList();
        double Keyword((Product P, decimal Price, string Text) c, out bool exact)
        {
            var name = ArabicText.Fold(c.P.Name);
            exact = q.Length > 0 && (name == q || (q.Length >= 6 && ArabicText.ContainsTerm(q, name)));
            if (exact) return 1.0;
            if (q.Length >= 4 && ArabicText.ContainsTerm(name, q)) return 0.9;
            double s = 0;
            if (concepts.Any(t => t.Category != null && string.Equals(t.Category, c.P.Category.Name, StringComparison.OrdinalIgnoreCase))) s = Math.Max(s, 0.6);
            if (concepts.Any(t => GiftLexicon.Mentions(c.Text, t))) s = Math.Max(s, 0.55);
            if (words.Count > 0) s = Math.Max(s, 0.7 * words.Count(w => ArabicText.ContainsTerm(c.Text, w)) / words.Count);
            return s;
        }

        float[]? qv = null; string? fallback = null;
        var o = options.Value;
        if (!useSemantic || !o.Enabled) fallback = "disabled";
        else if (index.Count == 0) fallback = "index-empty";
        else if (q.Length > 0)
        {
            try { qv = ProductEmbeddingService.Normalize((await client.EmbedAsync([query], TimeSpan.FromSeconds(o.QueryTimeoutSeconds), ct))[0]); }
            catch (AiProviderException ex) { fallback = ex.Kind.ToString(); log.LogWarning("Semantic search fell back to keywords ({Failure})", ex.Kind); }
        }

        var scored = candidates.Select(c =>
        {
            var k = Keyword(c, out var exact);
            double sem = 0;
            if (qv != null && index.TryGet(c.P.Id, out var v) && v.Length == qv.Length) { double d = 0; for (var i = 0; i < v.Length; i++) d += v[i] * qv[i]; sem = d; }
            return (c, k, sem, exact);
        }).ToList();

        List<SearchHit> hits;
        if (qv == null)
            hits = scored.Where(x => q.Length == 0 || x.k > 0).OrderByDescending(x => x.k).ThenBy(x => x.c.Price)
                .Select(x => new SearchHit(x.c.P, x.c.Price, x.k, 0, x.k, x.exact)).ToList();
        else
        {
            var best = scored.Count == 0 ? 0 : scored.Max(x => x.sem);
            hits = scored.Where(x => x.exact || x.k >= 0.5 || (x.sem >= o.MinSemanticScore && x.sem >= best - o.RelativeWindow))
                .Select(x => new SearchHit(x.c.P, x.c.Price, x.exact ? 2 : 0.65 * x.sem + 0.35 * x.k, x.sem, x.k, x.exact))
                .OrderByDescending(h => h.Score).ThenBy(h => h.Price).ToList();
        }
        return new(qv == null ? "keyword" : "hybrid", hits.Take(Math.Clamp(max, 1, 200)).ToList(), sw.ElapsedMilliseconds, fallback);
    }

    static readonly HashSet<string> Stop = ["the", "and", "for", "with", "gift", "gifts", "some", "something", "want", "need", "show", "find", "please",
        "بدي", "اريد", "ابغى", "هدية", "هديه", "اشي", "شي", "عشان", "الى", "على", "من", "في", "مع", "تحت", "اقل", "دينار"];
}
