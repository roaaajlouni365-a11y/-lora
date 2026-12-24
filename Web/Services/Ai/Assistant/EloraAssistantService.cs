using System.Diagnostics;
using System.Globalization;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Ai.Search;
using EventBox.Web.Services.Ai.Tools;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Ai.Assistant;

// Élora AI Assistant — shopping + customer support in one conversation (Customer only).
// Every answer comes from the Phase 6 read-only tools (through the validating, auditing dispatcher), semantic search over
// purchasable products, or verified Help Center / policy text. Replies, prices and statuses are written by the backend from
// that data; the model (gemma3:4b) only proposes which lookup to run, exactly as in Phase 6. Nothing is bought, paid,
// cancelled, refunded or changed here: cards link to the existing product, cart, wishlist, order and messaging flows.

/// <summary>Bounded conversation context sent back by the browser: the products last shown (≤ 6 ids) and the last topic.
/// It is untrusted; every id is re-validated (format + catalogue visibility) before use.</summary>
public sealed record AssistantChatContext(List<string>? Products, string? Topic);
public sealed record AssistantChatInput(string? Text, string? Language, string? ProductId, AssistantChatContext? Context);
public sealed record AssistantCard(string ProductId, string Name, string Category, string? Shop, decimal Price, string Stock, bool Available, bool HasOptions, string? ImageUrl, string Why);
public sealed record AssistantChip(string Label, string Prompt);
public sealed record AssistantLink(string Label, string Href, string? SupportChat = null);
/// <summary><see cref="Kind"/>: menu, products, product, compare, orders, bookings, support, clarify, unsupported, text.
/// <see cref="Verified"/>: the reply is built from database records or quoted site text.</summary>
public sealed record AssistantChatResponse(string Kind, string Reply, List<AssistantCard> Cards, JsonObject? Data, List<AssistantChip> Chips,
    List<AssistantLink> Links, bool Verified, bool AiUsed, string? Notice, string? Tool, string SelectedBy, AssistantChatContext Context, string RequestId, long DurationMs);

public sealed partial class EloraAssistantService(AssistantToolService tools, AiToolDispatcher dispatcher, SupportKnowledge support,
    SemanticProductSearch search, AppDbContext db, IAiService ai, SiteKnowledgeService knowledge, ILogger<EloraAssistantService> log)
{
    public const int MaxContextProducts = 6;

    public async Task<AssistantChatResponse> ChatAsync(ApplicationUser user, AssistantChatInput input, CancellationToken ct)
    {
        var language = input.Language == "ar" ? "ar" : "en";
        var ar = language == "ar";
        if (user.AppRole != AppRoles.Customer || !SyncHelpers.ActiveApproved(user))
            throw new AssistantToolException(ar ? "هذه الخدمة متاحة لحسابات العملاء فقط." : "This assistant is available to customer accounts only.", 403);
        if ((input.Text?.Length ?? 0) > AssistantToolService.MaxTextLength)
            throw new AssistantToolException(ar ? $"الرسالة طويلة جدًا (الحد {AssistantToolService.MaxTextLength} حرف)." : $"The message is too long (maximum {AssistantToolService.MaxTextLength} characters).");
        var text = GiftRequestInterpreter.Clean(input.Text);
        if (text.Length < 2) throw new AssistantToolException(ar ? "اكتب رسالتك." : "Please type your message.");
        IDisposable lease;
        try { lease = ai.BeginUserRequest(AssistantToolService.Feature, user.Id); }
        catch (AiRequestRejectedException ex) when (ex.Status == 409) { throw new AssistantToolException(ar ? "رسالتك السابقة قيد المعالجة. يرجى الانتظار." : "Your previous message is still being answered. Please wait.", 409); }
        catch (AiRequestRejectedException) { throw new AssistantToolException(ar ? "أرسلت رسائل كثيرة خلال وقت قصير. حاول بعد بضع دقائق." : "You've sent a lot of messages in a short time. Please try again in a few minutes.", 429); }
        using var _ = lease;
        return await ChatCoreAsync(user, text, language, input.ProductId, input.Context, ct);
    }

    /// <summary>The whole flow without the per-user guard (tests).</summary>
    public async Task<AssistantChatResponse> ChatCoreAsync(ApplicationUser user, string text, string language, string? productId, AssistantChatContext? context, CancellationToken ct, bool useModel = true)
    {
        var sw = Stopwatch.StartNew();
        var ar = language == "ar";
        var rid = Guid.NewGuid().ToString("N")[..12];
        text = GiftRequestInterpreter.Clean(text);
        // Answer in the language the customer wrote in, whatever the page language is.
        if (HasArabic(text)) language = "ar"; else if (text.Any(char.IsAsciiLetter)) language = "en";
        ar = language == "ar";
        var f = ArabicText.Fold(text);
        var overview = ServicesQuestions.Any(q => ArabicText.Fold(q) == f);
        var ctxProducts = overview ? [] : await ContextProductsAsync(context?.Products, ct);
        var current = overview ? null : await tools.CurrentProductAsync(productId, ct);
        R Make(string kind, string reply, bool verified, string selectedBy = "Rules") => new(kind, reply, verified, selectedBy);
        R result;

        bool Has(string[] terms) => GiftLexicon.AnyTerm(f, terms);
        var refundOrCancel = Has(RefundTerms) || Has(CancelTerms);
        var compare = Has(CompareTerms);

        if (overview) result = ServicesOverview(ar);
        else if (IsGreeting(f)) result = Menu(ar);
        else if (GiftLexicon.AnyTerm(f, ["ai studio", "gift dna", "moodboard", "celebration planner", "استوديو المناسبات", "لوحة الألوان", "مخطط المناسبات", "ذوق الهدايا"]) &&
                 await knowledge.AnswerAsync(text, language, ct, useModel) is { } studioAnswer)
            result = KnowledgeReply(studioAnswer, ar);
        else if (refundOrCancel || (Has(SupportTerms) && !compare && !Has(ShoppingTerms))) result = Support(text, f, ar, refundOrCancel);
        else if (compare) result = await CompareAsync(user, text, f, language, ctxProducts, rid, ct);
        else if (ctxProducts.Count > 0 && Pick(f, ctxProducts) is { } picked) result = await ProductQuestionAsync(user, f, language, picked, rid, ct);
        else
        {
            var categories = await db.Categories.AsNoTracking().Select(c => c.Name).OrderBy(n => n).ToListAsync(ct);
            var names = await tools.VisibleProductNamesAsync(ct);
            var rules = AssistantToolService.Route(text, language, categories, names, current != null);
            if (rules.Action == "no_action" && !Has(ShoppingTerms) &&
                await knowledge.AnswerAsync(text, language, ct, useModel) is { } siteAnswer)
                result = KnowledgeReply(siteAnswer, ar);
            else if (rules.Action == "call_tool" && rules.Tool == SearchProductsTool.ToolName || rules.Action == "no_action")
                result = await DiscoverAsync(user, text, f, language, rules, rid, ct);
            else
            {
                // Product, order and booking lookups: the Phase 6 flow (rules + validated model proposal → dispatcher).
                var trace = await tools.HandleCoreAsync(user, text, language, productId, ct, useModel);
                result = await FromTraceAsync(user, trace, language, ct);
            }
        }

        var ctxOut = new AssistantChatContext(result.Cards.Count > 0 ? result.Cards.Select(c => c.ProductId).Take(MaxContextProducts).ToList()
            : result.KeepContext ? ctxProducts.Select(p => p.ClientId).ToList() : [], result.Kind);
        log.LogInformation("Élora assistant: request {RequestId} kind {Kind} tool {Tool} by {Source}, cards {Cards}, {Ms} ms", rid, result.Kind, result.Tool, result.SelectedBy, result.Cards.Count, sw.ElapsedMilliseconds);
        return new(result.Kind, result.Reply, result.Cards, result.Data, result.Chips, result.Links, result.Verified, result.AiUsed, result.Notice, result.Tool,
            result.SelectedBy, ctxOut, rid, sw.ElapsedMilliseconds);
    }

    sealed class R(string kind, string reply, bool verified, string selectedBy = "Rules")
    {
        public string Kind = kind, Reply = reply, SelectedBy = selectedBy; public bool Verified = verified, AiUsed, KeepContext;
        public List<AssistantCard> Cards = []; public JsonObject? Data; public List<AssistantChip> Chips = []; public List<AssistantLink> Links = [];
        public string? Notice, Tool;
    }

    static R KnowledgeReply(SiteAnswer answer, bool ar)
    {
        var r = new R("support", answer.Text, !answer.AiUsed, answer.AiUsed ? "SiteKnowledgeAI" : "SiteKnowledge");
        r.AiUsed = answer.AiUsed;
        foreach (var source in answer.Sources)
            r.Links.Add(new(ar ? "المصدر: " + source.Title : "Source: " + source.Title, source.Url));
        return r;
    }

    // ---------- menu ----------

    static readonly string[] ServicesQuestions = ["شو خدمات إيلورا", "شو خدمات ايلورا", "شو خدمات الورا", "شو خدماتكم", "ما هي خدمات إيلورا", "شو بقدم موقع إيلورا", "what services does elora offer", "what are elora services", "what services do you offer", "what is elora"];

    static R ServicesOverview(bool ar)
    {
        var r = new R("support", ar
            ? "إيلورا تجمع التسوّق وخدمات المناسبات بمكان واحد:\n• شراء الورود والهدايا والكيك والشوكولاتة.\n• حجز خدمات تنسيق المناسبات والتصوير والأنشطة وورش العمل.\n• التواصل مع المتاجر ومقدّمي الخدمات، ومتابعة طلباتك وحجوزاتك وتقييمها.\nتصفّحي الصفحات التالية لمعرفة الخيارات والأسعار والتوفّر الحالي."
            : "Élora brings shopping and event services together:\n• Shop for flowers, gifts, cakes and chocolate.\n• Book event coordination, photography, activities and workshops.\n• Message shops and providers, track your orders and bookings, and leave reviews.\nBrowse the pages below for current options, prices and availability.", true);
        r.Links.Add(new(ar ? "تصفّح المنتجات" : "Browse products", "customer-categories.html"));
        r.Links.Add(new(ar ? "تصفّح خدمات المناسبات" : "Browse event providers", "customer-coordinators.html"));
        return r;
    }

    static R Menu(bool ar)
    {
        var r = new R("menu", ar ? "أهلًا! أنا مساعد إيلورا. أستطيع مساعدتك في إيجاد الهدايا والمنتجات ومقارنتها، والتحقق من الأسعار والتوفر، ومتابعة طلباتك وحجوزاتك، والإجابة عن أسئلة الاستخدام والسياسات."
            : "Hi! I'm the Élora assistant. I can find and compare gifts and products, check prices and availability, track your orders and bookings, and answer questions about using Élora and its policies.", false, "Rules");
        r.Chips.AddRange(StarterChips(ar));
        return r;
    }

    public static List<AssistantChip> StarterChips(bool ar) => ar
        ? [new("ابحث لي عن هدية", "بدي هدية حلوة"), new("ساعدني أختار منتج", "ساعدني أختار هدية تحت 30 دينار"), new("قارن المنتجات", "قارن بينهم"),
           new("وين طلبي؟", "وين صار طلبي؟"), new("حالة حجزي", "شو وضع حجزي؟"), new("كيف أستخدم إيلورا؟", "كيف ألغي طلب؟")]
        : [new("Find me a gift", "Find me a gift"), new("Help me choose a product", "Help me choose a gift under 30 JD"), new("Compare products", "Compare them"),
           new("Track my order", "Where is my order?"), new("Check my booking", "What's the status of my booking?"), new("Help me use Élora", "How do I cancel an order?")];

    static bool IsGreeting(string f)
    {
        var words = f.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return words.Length <= 4 && GiftLexicon.AnyTerm(f, GreetingTerms) || GiftLexicon.AnyTerm(f, MenuTerms);
    }

    // ---------- support (verified Help Center / policy text only) ----------

    R Support(string text, string f, bool ar, bool refundOrCancel)
    {
        var extra = SupportMap.Where(kv => GiftLexicon.AnyTerm(f, kv.Value)).Select(kv => kv.Key).ToList();
        var match = support.Match(text, extra);
        R r;
        if (match is { } m)
        {
            var e = m.Entry;
            r = new R("support", (ar ? "من صفحة «" + (e.Page.Contains("refund") ? "سياسة الاسترجاع والإلغاء" : "مركز المساعدة") + "»:\n" : $"From the {e.PageTitle}:\n") + $"{e.Title}\n{e.Text}", true);
            r.Data = new JsonObject { ["source"] = e.PageTitle, ["entry"] = e.Id };
            r.Links.Add(new(ar ? "فتح المصدر" : $"Open {e.PageTitle}", e.Link ?? e.Page));
            if (e.Link != null && e.LinkLabel != null && e.Link != e.Page) r.Links.Add(new(e.LinkLabel, e.Link));
        }
        else
        {
            r = new R("support", ar ? "ليس لدي معلومات موثّقة عن هذا السؤال. يمكنك مراجعة مركز المساعدة أو مراسلة فريق الدعم."
                : "I don't have verified information about that. Please check the Help Center or message our support team.", false);
        }
        if (refundOrCancel)
        {
            r.Reply += ar ? "\n\nلا أستطيع إلغاء أي طلب أو حجز أو إصدار استرداد بنفسي. يتم ذلك من صفحة الطلب أو الحجز، وتعتمد الأهلية على حالته."
                          : "\n\nI can't cancel an order or booking or issue a refund myself. That's done from the order or booking page, and eligibility depends on its status.";
            r.Links.Add(new(ar ? "طلباتي" : "My Orders", "customer-orders.html"));
            r.Links.Add(new(ar ? "حجوزاتي" : "My Bookings", "customer-bookings.html"));
        }
        r.Links.Add(new(ar ? "مراسلة الدعم" : "Message support", "customer-help.html", "Help request"));
        r.Links = r.Links.DistinctBy(l => l.Href + l.SupportChat).ToList();
        return r;
    }

    // ---------- shopping discovery (semantic search over purchasable products) ----------

    async Task<R> DiscoverAsync(ApplicationUser user, string text, string f, string language, ToolDecision rules, string rid, CancellationToken ct)
    {
        var ar = language == "ar";
        var a = rules.Args;
        var searchText = text.Length > 60 ? text[..60] : text;
        // Only a category the customer actually named filters; a concept ("بوكس", "ورد") ranks through search instead.
        // "Gifts" is every product here ("gift" also matches it by typo tolerance), so it never filters.
        var named = a.Category != null && a.Category != "Gifts" && ArabicText.ContainsTerm(f, ArabicText.Fold(a.Category)) ? a.Category : null;
        // "Find me a gift (under 30 JD)" says nothing to search for: with a budget list what fits it, otherwise ask.
        var generic = f.Split(' ', StringSplitOptions.RemoveEmptyEntries).All(w => GenericWords.Contains(w.Trim('?', '؟', '.', '!', ',')) || w.All(char.IsDigit));
        if (generic && a.MaxPrice == null && named == null)
        {
            var ask = new R("clarify", ar ? "أكيد! لأي مناسبة أو شو نوع الهدية، وكم ميزانيتك تقريبًا؟" : "Happy to help! What's the occasion or type of gift, and roughly what budget?", false);
            if (rules.Conflicts.Any(c => c.StartsWith("currency"))) ask.Notice = ar ? "الأسعار في إيلورا بالدينار الأردني فقط؛ لم أطبّق ميزانيتك بعملة أخرى." : "Élora prices are in JOD only; your budget in another currency was not applied.";
            ask.Chips.AddRange(ar ? [new("ورد", "بدي ورد"), new("شوكولاتة", "بدي شوكولاتة"), new("كيك", "بدي كيك"), new("تحت 25 دينار", "بدي هدية تحت 25 دينار")]
                : [new AssistantChip("Flowers", "Flowers"), new("Chocolate", "Chocolate"), new("Cakes", "Cakes"), new("Under 25 JD", "Gift under 25 JD")]);
            ask.Links.Add(new(ar ? "مساعد الهدايا الذكي" : "Smart Gift Finder", "customer-ai-recommendation.html"));
            return ask;
        }
        var args = new JsonObject { ["searchText"] = generic ? null : searchText, ["category"] = named, ["maxPrice"] = a.MaxPrice, ["limit"] = 3 };
        var exec = await dispatcher.DispatchAsync(new AiToolCall(SearchProductsTool.ToolName, args, "Rules"), new AiToolContext(user, language, rid), ct);
        var budget = a.MaxPrice;
        var r = new R("products", "", true) { Tool = exec.Tool };
        if (rules.Conflicts.FirstOrDefault(c => c.StartsWith("currency")) is { } cur)
            r.Notice = ar ? "الأسعار في إيلورا بالدينار الأردني فقط؛ لم أطبّق ميزانيتك بعملة أخرى." : "Élora prices are in JOD only; your budget in another currency was not applied.";
        if (exec.Status != AiToolStatus.Ok || exec.Data?["results"] is not JsonArray results)
        {
            r.Kind = "text"; r.Verified = false;
            r.Reply = exec.Message ?? (ar ? "تعذر البحث الآن. حاول مرة أخرى." : "Search isn't available right now. Please try again.");
            return r;
        }
        var semantic = generic || exec.Data["mode"]?.GetValue<string>() == "hybrid";
        if (rules.Action == "no_action" && results.Count == 0)
        {
            var menu = Menu(ar);
            menu.Reply = ar ? "لم أفهم طلبك تمامًا. أستطيع البحث عن المنتجات، ومتابعة طلباتك وحجوزاتك، والإجابة عن أسئلة الاستخدام. جرّب أحد الاقتراحات:"
                            : "I didn't quite get that. I can search products, track your orders and bookings, and answer questions about Élora. Try one of these:";
            menu.Kind = "clarify";
            return menu;
        }
        r.Cards = await CardsAsync(results.OfType<JsonObject>().Select(o => o["productId"]!.GetValue<string>()).ToList(), f, budget, named, semantic, ct);
        if (!semantic) r.Notice = (r.Notice == null ? "" : r.Notice + " ") + (ar ? "بحث بالكلمات فقط (البحث الذكي غير متاح حاليًا)." : "Keyword search only (smart search is unavailable right now).");
        if (r.Cards.Count == 0)
        {
            r.Kind = "text";
            r.Reply = budget != null
                ? (ar ? $"لم أجد منتجًا مناسبًا بسعر {budget:0.##} دينار أو أقل." : $"I couldn't find a matching product at {budget:0.##} JD or less.")
                : (ar ? "لم أجد منتجًا مطابقًا. جرّب كلمات أخرى." : "I couldn't find a matching product. Try different words.");
            if (budget != null)
            {
                var wider = await search.SearchAsync(searchText, new SearchFilters(named), 50, ct);
                if (wider.Hits.MinBy(x => x.Price) is { } h)
                    r.Reply += ar ? $" أقرب خيار متاح: {h.Product.Name} بسعر {h.Price:0.##} دينار. هل تريد رفع الميزانية؟" : $" The closest available option is {h.Product.Name} at {h.Price:0.##} JD. Would you like to raise your budget?";
            }
            r.Chips.Add(new(ar ? "اكتشف الهدايا" : "Open Smart Gift Finder", ar ? "بدي هدية" : "Find me a gift"));
            r.Links.Add(new(ar ? "مساعد الهدايا الذكي" : "Smart Gift Finder", "customer-ai-recommendation.html"));
            return r;
        }
        var total = exec.Data["count"]?.GetValue<int>() ?? r.Cards.Count;
        r.Reply = ar
            ? $"وجدت {total} منتج{(budget != null ? $" بسعر {budget:0.##} دينار أو أقل" : "")}. هذه أنسبها؛ الأسعار والتوفر من المتجر الآن:"
            : $"I found {total} product{(total == 1 ? "" : "s")}{(budget != null ? $" at {budget:0.##} JD or less" : "")}. Here are the closest matches — prices and availability are live from the store:";
        r.Chips.Add(new(ar ? "قارن أول اثنين" : "Compare the first two", ar ? "قارن بين الأول والتاني" : "Compare the first and second"));
        r.Chips.Add(new(ar ? "الأرخص؟" : "Which is cheapest?", ar ? "شو الأرخص؟" : "Which one is the cheapest?"));
        if (total > r.Cards.Count) r.Links.Add(new(ar ? "عرض كل النتائج" : "See all results", "customer-search-results.html?q=" + Uri.EscapeDataString(searchText)));
        return r;
    }

    async Task<List<AssistantCard>> CardsAsync(List<string> ids, string f, decimal? budget, string? category, bool semantic, CancellationToken ct)
    {
        var rows = await db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants).Include(p => p.Images).Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile)
            .Where(p => ids.Contains(p.ClientId)).ToListAsync(ct);
        var cards = new List<AssistantCard>();
        foreach (var id in ids)
        {
            var p = rows.FirstOrDefault(x => x.ClientId == id);
            if (p == null || !ProductProjector.CatalogueVisible(p)) continue;
            var price = GiftRecommendationService.PurchasePrice(p);
            if (price <= 0) continue;
            var (available, label) = ProductLookup.Stock(p, HasArabic(f));
            cards.Add(new(p.ClientId, p.Name, p.Category.Name, ProductLookup.Shop(p), decimal.Round(price, 2), label, available, p.Variants.Count > 0,
                p.ImageUrl ?? p.Images.OrderBy(i => i.SortOrder).Select(i => i.Url).FirstOrDefault(), Why(p, f, budget, category, semantic, price)));
        }
        return cards;
    }

    /// <summary>Deterministic, evidence-based explanation — never a confidence percentage.</summary>
    static string Why(Product p, string f, decimal? budget, string? category, bool semantic, decimal price)
    {
        var ar = HasArabic(f);
        var parts = new List<string>();
        var text = ArabicText.Fold($"{p.Name} {p.Description} {p.Category.Name}");
        var matched = GiftLexicon.Topics.Where(t => GiftLexicon.Mentions(f, t) && GiftLexicon.Mentions(text, t)).Select(t => ar ? t.LabelAr : t.Label).Distinct().Take(2).ToList();
        if (matched.Count > 0) parts.Add((ar ? "يطابق: " : "Matches: ") + string.Join(ar ? "، " : ", ", matched));
        else if (category != null && p.Category.Name == category) parts.Add(ar ? $"من فئة {category}" : $"In {category}");
        else if (semantic) parts.Add(ar ? "قريب من معنى طلبك" : "Close in meaning to your request");
        if (budget != null) parts.Add(ar ? $"ضمن ميزانيتك ({budget:0.##} د.أ)" : $"Within your {budget:0.##} JD budget");
        if (p.Variants.Count > 0) parts.Add(ar ? "له خيارات" : "Has options");
        return string.Join(" · ", parts);
    }

    // ---------- comparisons and follow-ups on shown products ----------

    async Task<List<Product>> ContextProductsAsync(List<string>? ids, CancellationToken ct)
    {
        var clean = (ids ?? []).Where(i => i != null && ProductId().IsMatch(i)).Distinct().Take(MaxContextProducts).ToList();
        if (clean.Count == 0) return [];
        var rows = await db.Products.AsNoTracking().Include(p => p.Category).Include(p => p.Variants).Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile)
            .Where(p => clean.Contains(p.ClientId)).ToListAsync(ct);
        return clean.Select(i => rows.FirstOrDefault(p => p.ClientId == i)).Where(p => p != null && ProductProjector.CatalogueVisible(p)).Select(p => p!).ToList();
    }

    /// <summary>"the second one", "الأرخص", "this one" → a shown product (by position or verified price). Null when the
    /// message does not refer to the shown products.</summary>
    static Product? Pick(string f, List<Product> shown)
    {
        if (GiftLexicon.AnyTerm(f, CheapestTerms)) return shown.Where(p => GiftRecommendationService.PurchasePrice(p) > 0).MinBy(GiftRecommendationService.PurchasePrice);
        if (GiftLexicon.AnyTerm(f, PriciestTerms)) return shown.MaxBy(GiftRecommendationService.PurchasePrice);
        for (var i = 0; i < Ordinals.Length && i < shown.Count; i++) if (GiftLexicon.AnyTerm(f, Ordinals[i])) return shown[i];
        if (shown.Count == 1 && GiftLexicon.AnyTerm(f, ThisTerms)) return shown[0];
        return null;
    }

    async Task<R> ProductQuestionAsync(ApplicationUser user, string f, string language, Product p, string rid, CancellationToken ct)
    {
        var ar = language == "ar";
        var price = GiftLexicon.AnyTerm(f, PriceTerms); var stock = GiftLexicon.AnyTerm(f, StockTerms);
        var tool = price && !stock ? GetProductPriceTool.ToolName : stock && !price ? CheckProductAvailabilityTool.ToolName : GetProductDetailsTool.ToolName;
        var exec = await dispatcher.DispatchAsync(new AiToolCall(tool, new JsonObject { ["product"] = "current", ["productName"] = null }, "Rules"), new AiToolContext(user, language, rid, p.ClientId), ct);
        var decision = new ToolDecision("call_tool", tool, ToolProposalArgs.None with { Product = "current" }, [], "Rules", [], []);
        var r = new R("product", AssistantToolService.Reply(decision, exec, language), exec.Status == AiToolStatus.Ok) { Tool = tool, KeepContext = true };
        if (GiftLexicon.AnyTerm(f, CheapestTerms)) r.Reply = (ar ? "الأرخص بين المنتجات المعروضة:\n" : "The cheapest of the products shown:\n") + r.Reply;
        if (exec.Status == AiToolStatus.Ok) r.Cards = await CardsAsync([p.ClientId], f, null, null, false, ct);
        return r;
    }

    async Task<R> CompareAsync(ApplicationUser user, string text, string f, string language, List<Product> shown, string rid, CancellationToken ct)
    {
        var ar = language == "ar";
        var names = await tools.VisibleProductNamesAsync(ct);
        var named = names.Where(n => ArabicText.ContainsTerm(f, n)).OrderByDescending(n => n.Length).ToList();
        named = named.Where(n => !named.Any(o => o != n && o.Contains(n, StringComparison.OrdinalIgnoreCase))).Take(3).ToList();
        List<Product> picks;
        if (named.Count >= 2)
            picks = (await db.Products.AsNoTracking().Include(p => p.ShopOwner).Where(p => named.Contains(p.Name) && p.ArchivedAt == null).ToListAsync(ct))
                .Where(ProductProjector.CatalogueVisible).DistinctBy(p => p.Name).ToList();
        else
        {
            var chosen = Ordinals.Select((terms, i) => (terms, i)).Where(x => x.i < shown.Count && GiftLexicon.AnyTerm(f, x.terms)).Select(x => shown[x.i]).ToList();
            picks = (chosen.Count >= 2 ? chosen : shown).Take(3).ToList();
        }
        if (picks.Count < 2)
        {
            var c = new R("clarify", ar ? "أي منتجين تريد أن أقارن بينهما؟ ابحث أولًا أو اكتب اسميهما." : "Which two products should I compare? Search first, or write their names.", false) { KeepContext = true };
            c.Chips.Add(new(ar ? "ابحث عن هدية" : "Find a gift", ar ? "بدي هدية" : "Find me a gift"));
            return c;
        }
        var rows = new JsonArray();
        foreach (var p in picks)
        {
            var exec = await dispatcher.DispatchAsync(new AiToolCall(GetProductDetailsTool.ToolName, new JsonObject { ["product"] = "current", ["productName"] = null }, "Rules"), new AiToolContext(user, language, rid, p.ClientId), ct);
            if (exec.Status == AiToolStatus.Ok && exec.Data != null) rows.Add(exec.Data.DeepClone());
        }
        var r = new R("compare", "", rows.Count >= 2) { Tool = GetProductDetailsTool.ToolName, Data = new JsonObject { ["products"] = rows } };
        r.Cards = await CardsAsync(picks.Select(p => p.ClientId).ToList(), f, null, null, false, ct);
        if (r.Cards.Count < 2) { r.Kind = "text"; r.Reply = ar ? "تعذر جلب بيانات المنتجات للمقارنة." : "I couldn't load those products to compare."; return r; }
        var cheapest = r.Cards.MinBy(c => c.Price)!;
        r.Reply = ar ? $"مقارنة {r.Cards.Count} منتجات من بيانات المتجر الحالية. الأقل سعرًا: {cheapest.Name} ({cheapest.Price:0.##} دينار)."
                     : $"Comparing {r.Cards.Count} products from current store data. Lowest price: {cheapest.Name} ({cheapest.Price:0.##} JD).";
        return r;
    }

    // ---------- Phase 6 lookups (product / order / booking) ----------

    async Task<R> FromTraceAsync(ApplicationUser user, AssistantToolService.Trace t, string language, CancellationToken ct)
    {
        var ar = language == "ar";
        var res = t.Response;
        var x = t.Execution;
        var r = new R(res.Action switch { "clarify" => "clarify", "unsupported" => "unsupported", _ => "text" }, res.Reply, x?.Status == AiToolStatus.Ok, res.SelectedBy)
            { AiUsed = res.AiUsed, Notice = res.Notice, Tool = res.Tool };
        if (res.Action == "unsupported")
        {
            r.Links.Add(new(ar ? "مراسلة الدعم" : "Message support", "customer-help.html", "Help request"));
            return r;
        }
        if (x == null) { r.Chips.AddRange(StarterChips(ar).Take(4)); return r; }
        if (x.Status == AiToolStatus.NeedsClarification && x.Data?["candidates"] is JsonArray cands)
            r.Chips.AddRange(cands.Select(n => n!.GetValue<string>()).Select(n => new AssistantChip(n, (ar ? "تفاصيل " : "Details of ") + n)));
        if (x.Status != AiToolStatus.Ok || x.Data == null) return r;
        r.Data = x.Data;
        switch (x.Tool)
        {
            case GetCustomerOrderStatusTool.ToolName:
                r.Kind = "orders";
                var orders = (x.Data["orders"] as JsonArray ?? []).OfType<JsonObject>().ToList();
                if (x.Data["requested"] == null && orders.Count > 1)
                {
                    r.Reply = (ar ? "هذه آخر طلباتك. اختر طلبًا لمعرفة تفاصيله:\n" : "These are your latest orders. Pick one for its details:\n") + r.Reply;
                    r.Chips.AddRange(orders.Select(o => o.Str("orderNumber")).Where(n => n != null).Select(n => new AssistantChip(n!, (ar ? "حالة الطلب " : "Status of order ") + n)));
                }
                // Details links: the page id of the customer's OWN orders only (tool output stays minimised).
                var onums = orders.Select(o => o.Str("orderNumber")).Where(n => n != null).ToList();
                var oids = await db.Orders.AsNoTracking().Where(o => o.CustomerId == user.Id && onums.Contains(o.OrderNumber)).Select(o => new { o.OrderNumber, o.ClientId }).ToListAsync(ct);
                foreach (var o in oids.Take(3))
                    r.Links.Add(new((ar ? "تفاصيل الطلب " : "Order details ") + o.OrderNumber, "customer-order-details.html?id=" + Uri.EscapeDataString(o.ClientId)));
                break;
            case GetCustomerBookingStatusTool.ToolName:
                r.Kind = "bookings";
                var bookings = (x.Data["bookings"] as JsonArray ?? []).OfType<JsonObject>().ToList();
                if (x.Data["requested"] == null && bookings.Count > 1)
                    r.Chips.AddRange(bookings.Select(b => b.Str("bookingNumber")).Where(n => n != null).Select(n => new AssistantChip(n!, (ar ? "حالة الحجز " : "Status of booking ") + n)));
                var bnums = bookings.Select(b => b.Str("bookingNumber")).Where(n => n != null).ToList();
                var bids = await db.Bookings.AsNoTracking().Where(b => b.CustomerId == user.Id && bnums.Contains(b.BookingNumber)).Select(b => new { b.BookingNumber, b.ClientId }).ToListAsync(ct);
                foreach (var b in bids.Take(3))
                    r.Links.Add(new((ar ? "تفاصيل الحجز " : "Booking details ") + b.BookingNumber, "customer-booking-details.html?id=" + Uri.EscapeDataString(b.ClientId)));
                break;
            case SearchProductsTool.ToolName:
                r.Kind = "products";
                r.Cards = await CardsAsync((x.Data["results"] as JsonArray ?? []).OfType<JsonObject>().Select(o => o.Str("productId")!).ToList(), ArabicText.Fold(res.Reply), null, null, false, ct);
                break;
            default:
                r.Kind = "product";
                if (x.Data.Str("productId") is { } pid) r.Cards = await CardsAsync([pid], ar ? "ا" : "", null, null, false, ct);
                break;
        }
        return r;
    }

    // ---------- vocabulary (folded; Arabic, Jordanian, English) ----------

    static readonly string[] GreetingTerms = ["hi", "hello", "hey", "good morning", "good evening", "مرحبا", "مرحبتين", "اهلا", "هلا", "السلام عليكم", "صباح الخير", "مساء الخير", "كيفك"];
    static readonly HashSet<string> GenericWords = new[] { "find", "me", "a", "an", "the", "i", "want", "need", "buy", "get", "gift", "gifts", "present", "something", "nice", "good", "for", "help", "choose", "please", "under", "below", "less", "than", "jd", "jod", "dinar", "dinars", "dollar", "dollars", "usd", "product", "products", "some", "show", "in", "budget", "of",
        "بدي", "اريد", "ابغى", "هدية", "هدايا", "حلوة", "حلو", "مرتبة", "ساعدني", "اختار", "منتج", "منتجات", "تحت", "اقل", "من", "دينار", "دنانير", "دولار", "اشي", "شي", "لو", "سمحت", "ابحث", "لي", "عن", "ب", "على" }.Select(ArabicText.Fold).ToHashSet();
    static readonly string[] MenuTerms = ["what can you do", "help me use", "how do you work", "شو بتقدر", "شو بتعمل", "ساعدني استخدم", "ساعدني باستخدام", "كيف استخدم"];
    static readonly string[] RefundTerms = ["refund", "money back", "return policy", "استرجاع", "استرداد", "ارجاع", "رجعولي", "مصاري", "مرتجع"];
    static readonly string[] CancelTerms = ["cancel", "cancellation", "الغي", "الغاء", "الغيه", "بدي الغي", "كنسل", "انسل"];
    static readonly string[] SupportTerms = ["policy", "how do i", "how can i", "how to", "reschedule", "contact", "support", "payment method", "help center", "account", "password",
        "سياسة", "كيف", "تواصل", "الدعم", "تأجيل", "اأجل", "اغير موعد", "طريقة الدفع", "حسابي", "كلمة السر", "مساعدة"];
    static readonly string[] ShoppingTerms = ["gift", "buy", "price", "cheap", "recommend", "suggest", "product", "هدية", "هديه", "سعر", "ارخص", "اقترح", "منتج", "بدي"];
    static readonly string[] CompareTerms = ["compare", "comparison", "difference between", "which is better", "vs", "versus", "قارن", "مقارنة", "الفرق بين", "ايهما", "مين احسن", "اي واحد احسن", "اشي احسن"];
    static readonly string[] CheapestTerms = ["cheapest", "lowest price", "least expensive", "الارخص", "ارخص واحد", "اقل سعر"];
    static readonly string[] PriciestTerms = ["most expensive", "priciest", "الاغلى", "اغلى واحد"];
    static readonly string[] ThisTerms = ["this one", "it", "that one", "هذا", "هاد", "هاي", "هذه", "هالمنتج"];
    static readonly string[] PriceTerms = ["price", "cost", "how much", "سعر", "بكم", "قديش", "ثمن"];
    static readonly string[] StockTerms = ["available", "in stock", "stock", "متوفر", "متاح", "موجود"];
    static readonly string[][] Ordinals =
    [
        ["first", "1st", "الاول", "اول واحد", "الأولى", "الاولى"],
        ["second", "2nd", "الثاني", "التاني", "ثاني واحد", "الثانية", "التانية"],
        ["third", "3rd", "الثالث", "التالت", "الثالثة", "التالتة"],
        ["fourth", "4th", "الرابع", "الرابعة"],
        ["fifth", "5th", "الخامس", "الخامسة"],
    ];
    /// <summary>Arabic support words → the English words used in the verified pages.</summary>
    static readonly Dictionary<string, string[]> SupportMap = new()
    {
        ["cancel"] = ["الغي", "الغاء", "كنسل"], ["refund"] = ["استرجاع", "استرداد", "ارجاع", "مصاري"], ["track"] = ["وين", "تتبع", "اتتبع"],
        ["booking"] = ["حجز", "حجزي"], ["reschedule"] = ["تأجيل", "اأجل", "موعد"], ["payment"] = ["دفع", "الدفع", "بطاقة"], ["account"] = ["حسابي", "حساب"],
        ["reminder"] = ["تذكير", "تذكيرات"], ["order"] = ["طلب", "طلبي", "طلبيتي", "طلباتي", "الطلب", "اوردر"],
    };

    static bool HasArabic(string s) => s.Any(ch => ch is >= '\u0600' and <= '\u06FF');

    [GeneratedRegex("^prd_[A-Za-z0-9-]{3,64}$")] private static partial Regex ProductId();
}
