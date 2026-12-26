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
/// It is untrusted; every id is re-validated (format + catalogue visibility) before use. The last request (its words, budget,
/// exclusions and what was already shown) lets the customer refine it: "cheaper", "under 20 JOD", "show me others".</summary>
public sealed record AssistantChatContext(List<string>? Products, string? Topic, string? Request = null, decimal? Budget = null, List<string>? Avoid = null, List<string>? Seen = null);
public sealed record AssistantChatInput(string? Text, string? Language, string? ProductId, AssistantChatContext? Context);
public sealed record AssistantCard(string ProductId, string Name, string Category, string? Shop, decimal Price, string Stock, bool Available, bool HasOptions, string? ImageUrl, string Why, string Type = "product", string? Href = null);
public sealed record AssistantChip(string Label, string Prompt);
public sealed record AssistantLink(string Label, string Href, string? SupportChat = null);
/// <summary><see cref="Kind"/>: menu, products, services, product, compare, orders, bookings, support, clarify, unsupported, text.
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
        // "I want to buy a gift for my mother" is a search; "buy it for me" is an order the assistant never places.
        if (GiftLexicon.AnyTerm(f, BuyWishTerms)) { text = BuyWord().Replace(text, " "); f = ArabicText.Fold(text); }
        var overview = ServicesQuestions.Any(q => ArabicText.Fold(q) == f);
        var ctxProducts = overview ? [] : await ContextProductsAsync(context?.Products, ct);
        var current = overview ? null : await tools.CurrentProductAsync(productId, ct);
        R Make(string kind, string reply, bool verified, string selectedBy = "Rules") => new(kind, reply, verified, selectedBy);
        R result;

        bool Has(string[] terms) => GiftLexicon.AnyTerm(f, terms);
        var refundOrCancel = Has(RefundTerms) || Has(CancelTerms);
        var compare = Has(CompareTerms);
        var prior = PriorAsk(context);
        var gift = GiftRequestRules.Extract(text, language, []);

        if (overview) result = ServicesOverview(ar);
        else if (IsGreeting(f)) result = Menu(ar);
        else if (GiftLexicon.AnyTerm(f, ["ai studio", "gift dna", "moodboard", "celebration planner", "استوديو المناسبات", "لوحة الألوان", "مخطط المناسبات", "ذوق الهدايا"]) &&
                 await knowledge.AnswerAsync(text, language, ct, useModel) is { } studioAnswer)
            result = KnowledgeReply(studioAnswer, ar);
        else if (refundOrCancel || (Has(SupportTerms) && !compare && !Has(ShoppingTerms))) result = Support(text, f, ar, refundOrCancel);
        else if (compare) result = await CompareAsync(user, text, f, language, ctxProducts, rid, ct);
        else if (prior != null && !Has(CheapestTerms) && await RefineAsync(prior, text, f, language, gift, ctxProducts, ct) is { } refined)
            result = ServiceNeed(ArabicText.Fold(refined.Text)) is { } again ? await ServicesAsync(refined, again, language, ct) : await DiscoverAsync(user, refined, language, rid, ct);
        else if (ctxProducts.Count > 0 && Pick(f, ctxProducts) is { } picked) result = await ProductQuestionAsync(user, f, language, picked, rid, ct);
        else
        {
            var categories = await db.Categories.AsNoTracking().Select(c => c.Name).OrderBy(n => n).ToListAsync(ct);
            var names = await tools.VisibleProductNamesAsync(ct);
            var rules = AssistantToolService.Route(text, language, categories, names, current != null);
            var need = rules.Action == "unsupported" || Has(OwnBookingTerms) ? null : ServiceNeed(f);
            // An answer to "what's the occasion and budget?" keeps the budget and exclusions given before it.
            var open = context?.Topic == "clarify" ? prior : null;
            var request = new Ask(text, rules.Args.MaxPrice ?? open?.Budget, Merge(open?.Avoid, gift.Exclusions), []);
            if (need != null) result = await ServicesAsync(request, need, language, ct);
            else if (rules.Action == "no_action" && !Has(ShoppingTerms) && (Has(QuestionTerms) || gift.Occasion == null && gift.Relationship == null) &&
                await knowledge.AnswerAsync(text, language, ct, useModel) is { } siteAnswer && (siteAnswer.AiUsed || !siteAnswer.Sources[0].Id.StartsWith("product-", StringComparison.Ordinal))) // a product is shown as a card, not quoted
                result = KnowledgeReply(siteAnswer, ar);
            else if (rules.Action == "call_tool" && rules.Tool == SearchProductsTool.ToolName || rules.Action == "no_action")
                result = await DiscoverAsync(user, request, language, rid, ct);
            else
            {
                // Product, order and booking lookups: the Phase 6 flow (rules + validated model proposal → dispatcher).
                var trace = await tools.HandleCoreAsync(user, text, language, productId, ct, useModel);
                result = await FromTraceAsync(user, trace, language, ct);
                if (result.Kind == "unsupported" && Has(BuyTerms) && !Has(OwnOrderTerms)) await ShowToBuyAsync(result, f, ar, ct);
            }
        }

        var shown = result.Cards.Where(c => c.Type == "product").Select(c => c.ProductId).Take(MaxContextProducts).ToList();
        var asked = result.Asked ?? prior;
        var ctxOut = new AssistantChatContext(shown.Count > 0 ? shown : result.KeepContext ? ctxProducts.Select(p => p.ClientId).ToList() : [], result.Kind,
            asked?.Text, asked?.Budget, asked?.Avoid, asked == null ? null : result.Asked == null ? asked.Seen : Merge(asked.Seen, result.Cards.Select(c => c.ProductId)).TakeLast(MaxSeen).ToList());
        log.LogInformation("Élora assistant: request {RequestId} kind {Kind} tool {Tool} by {Source}, cards {Cards}, {Ms} ms", rid, result.Kind, result.Tool, result.SelectedBy, result.Cards.Count, sw.ElapsedMilliseconds);
        return new(result.Kind, result.Reply, result.Cards, result.Data, result.Chips, result.Links, result.Verified, result.AiUsed, result.Notice, result.Tool,
            result.SelectedBy, ctxOut, rid, sw.ElapsedMilliseconds);
    }

    sealed class R(string kind, string reply, bool verified, string selectedBy = "Rules")
    {
        public string Kind = kind, Reply = reply, SelectedBy = selectedBy; public bool Verified = verified, AiUsed, KeepContext;
        public List<AssistantCard> Cards = []; public JsonObject? Data; public List<AssistantChip> Chips = []; public List<AssistantLink> Links = [];
        public string? Notice, Tool; public Ask? Asked;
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
        var r = new R("menu", ar ? "أهلًا! أنا مساعد إيلورا. أستطيع مساعدتك في إيجاد الهدايا والمنتجات وخدمات المناسبات، ومقارنة المنتجات، والتحقق من الأسعار والتوفر، ومتابعة طلباتك وحجوزاتك، والإجابة عن أسئلة الاستخدام والسياسات."
            : "Hi! I'm the Élora assistant. I can find gifts, products and event services, compare products, check prices and availability, track your orders and bookings, and answer questions about using Élora and its policies.", false, "Rules");
        r.Chips.AddRange(StarterChips(ar));
        return r;
    }

    public static List<AssistantChip> StarterChips(bool ar) => ar
        ? [new("ابحث لي عن هدية", "بدي هدية حلوة"), new("ساعدني أختار منتج", "ساعدني أختار هدية تحت 30 دينار"), new("قارن المنتجات", "قارن بينهم"),
           new("بدي مصوّر", "بدي مصور"), new("وين طلبي؟", "وين صار طلبي؟"), new("حالة حجزي", "شو وضع حجزي؟"), new("كيف أستخدم إيلورا؟", "كيف ألغي طلب؟")]
        : [new("Find me a gift", "Find me a gift"), new("Help me choose a product", "Help me choose a gift under 30 JOD"), new("Compare products", "Compare them"),
           new("Find a photographer", "I need a photographer"), new("Track my order", "Where is my order?"), new("Check my booking", "What's the status of my booking?"), new("Help me use Élora", "How do I cancel an order?")];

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

    async Task<R> DiscoverAsync(ApplicationUser user, Ask ask, string language, string rid, CancellationToken ct)
    {
        var ar = language == "ar";
        var categories = await db.Categories.AsNoTracking().Select(c => c.Name).OrderBy(n => n).ToListAsync(ct);
        var gift = GiftRequestRules.Extract(ask.Text, language, categories);
        // What the customer ruled out ("بدون شوكولاتة") is never searched for.
        var f = gift.Wanted;
        var searchText = SearchWords(gift.Exclusions.Count > 0 ? f : ask.Text, gift);
        // Only a category the customer actually named filters; a concept ("بوكس", "ورد") ranks through search instead.
        // "Gifts" is every product here ("gift" also matches it by typo tolerance), so it never filters.
        var named = categories.FirstOrDefault(c => c != "Gifts" && ArabicText.ContainsTerm(f, c));
        // "Find me a gift (under 30 JOD)" says nothing to search for: with a budget list what fits it, otherwise ask.
        var generic = Generic(f);
        var foreign = gift.ForeignCurrency != null;
        if (generic && ask.Budget == null && named == null)
        {
            var q = new R("clarify", ar ? "أكيد! لأي مناسبة أو شو نوع الهدية، وكم ميزانيتك تقريبًا؟" : "Happy to help! What's the occasion or type of gift, and roughly what budget?", false) { Asked = ask };
            if (foreign) q.Notice = ar ? "الأسعار في إيلورا بالدينار الأردني فقط؛ لم أطبّق ميزانيتك بعملة أخرى." : "Élora prices are in JOD only; your budget in another currency was not applied.";
            q.Chips.AddRange(ar ? [new("ورد", "بدي ورد"), new("شوكولاتة", "بدي شوكولاتة"), new("كيك", "بدي كيك"), new("تحت 25 دينار", "بدي هدية تحت 25 دينار")]
                : [new AssistantChip("Flowers", "Flowers"), new("Chocolate", "Chocolate"), new("Cakes", "Cakes"), new("Under 25 JOD", "Gift under 25 JOD")]);
            q.Links.Add(new(ar ? "مساعد الهدايا الذكي" : "Smart Gift Finder", "customer-ai-recommendation.html"));
            return q;
        }
        var args = new JsonObject { ["searchText"] = generic ? null : searchText, ["category"] = named, ["maxPrice"] = ask.Budget, ["limit"] = 3 };
        var exec = await dispatcher.DispatchAsync(new AiToolCall(SearchProductsTool.ToolName, args, "Rules"), new AiToolContext(user, language, rid), ct);
        var budget = ask.Budget;
        var r = new R("products", "", true) { Tool = exec.Tool, Asked = ask };
        if (foreign)
            r.Notice = ar ? "الأسعار في إيلورا بالدينار الأردني فقط؛ لم أطبّق ميزانيتك بعملة أخرى." : "Élora prices are in JOD only; your budget in another currency was not applied.";
        if (exec.Status != AiToolStatus.Ok || exec.Data?["results"] is not JsonArray results)
        {
            r.Kind = "text"; r.Verified = false;
            r.Reply = exec.Message ?? (ar ? "تعذر البحث الآن. حاول مرة أخرى." : "Search isn't available right now. Please try again.");
            return r;
        }
        var semantic = generic || exec.Data["mode"]?.GetValue<string>() == "hybrid";
        var ids = results.OfType<JsonObject>().Select(o => o["productId"]!.GetValue<string>()).ToList();
        var total = exec.Data["count"]?.GetValue<int>() ?? ids.Count;
        // Exclusions, allergies and products already shown narrow the same search.
        var narrowed = ask.Avoid.Count > 0 || gift.Allergy || ask.Seen.Count > 0;
        var limits = new GiftPreferences("Just Because", budget ?? 0, null, "Other", [], [], gift.Allergy ? ask.Text : "", language, Exclusions: ask.Avoid);
        async Task<List<SearchHit>> Hits(string words, decimal? max) => (await search.SearchAsync(words, new SearchFilters(named, max), 200, ct)).Hits
            .Where(h => GiftEvidence.Allowed($"{h.Product.Name} {h.Product.Description} {h.Product.Category.Name}", h.Product.Category.Name, limits)).ToList();
        if (narrowed)
        {
            var left = (await Hits(generic ? "" : searchText, budget)).Where(h => !ask.Seen.Contains(h.Product.ClientId)).ToList();
            ids = left.Take(3).Select(h => h.Product.ClientId).ToList(); total = left.Count;
        }
        if (gift.Allergy) r.Notice = (r.Notice == null ? "" : r.Notice + " ") + (ar ? "لا أستطيع تأكيد خلو أي منتج من مسببات الحساسية؛ اسأل المتجر قبل الشراء." : "I can't confirm that any product is allergen-free; please ask the shop before buying.");
        // A gift for someone or for an occasion that no product names still gets the gifts available, and says so.
        var open = false;
        var about = gift.Interests.Count == 0 && gift.Categories.Count == 0 && named == null && (gift.Occasion != null || gift.Relationship != null || GiftLexicon.AnyTerm(f, GiftWords));
        if (ids.Count == 0 && about && !generic)
        {
            var all = (await Hits("", budget)).Where(h => !ask.Seen.Contains(h.Product.ClientId)).ToList();
            ids = all.Take(3).Select(h => h.Product.ClientId).ToList(); total = all.Count; open = ids.Count > 0;
        }
        if (ids.Count == 0 && !about && ask.Seen.Count == 0 && budget == null && gift.Interests.Count == 0 && gift.Categories.Count == 0 && !GiftLexicon.AnyTerm(f, ShoppingTerms))
        {
            var menu = Menu(ar);
            menu.Reply = ar ? "لم أفهم طلبك تمامًا. أستطيع البحث عن المنتجات، ومتابعة طلباتك وحجوزاتك، والإجابة عن أسئلة الاستخدام. جرّب أحد الاقتراحات:"
                            : "I didn't quite get that. I can search products, track your orders and bookings, and answer questions about Élora. Try one of these:";
            menu.Kind = "clarify";
            return menu;
        }
        r.Cards = await CardsAsync(ids, f, ask.Below == null ? budget : null, named, exec.Data["mode"]?.GetValue<string>() == "hybrid" && !open, ct);
        if (!semantic) r.Notice = (r.Notice == null ? "" : r.Notice + " ") + (ar ? "بحث بالكلمات فقط (البحث الذكي غير متاح حاليًا)." : "Keyword search only (smart search is unavailable right now).");
        if (r.Cards.Count == 0)
        {
            r.Kind = "text";
            r.Reply = ask.Below != null ? (ar ? $"ما في خيار أرخص من {ask.Below:0.##} دينار لهذا الطلب." : $"There's nothing cheaper than {ask.Below:0.##} JOD for this request.")
                : ask.Seen.Count > 0 ? (ar ? "هذه كل الخيارات المتاحة لهذا الطلب." : "Those were all the available options for this request.")
                : budget != null
                ? (ar ? $"لم أجد منتجًا مناسبًا بسعر {budget:0.##} دينار أو أقل." : $"I couldn't find a matching product at {budget:0.##} JOD or less.")
                : (ar ? "لم أجد منتجًا مطابقًا. جرّب كلمات أخرى." : "I couldn't find a matching product. Try different words.");
            if (budget != null && ask.Below == null && ask.Seen.Count == 0)
            {
                var wider = await Hits(generic || about ? "" : searchText, null);
                if (wider.MinBy(x => x.Price) is { } h)
                {
                    r.Chips.Add(new(ar ? $"حتى {Math.Ceiling(h.Price):0} دينار" : $"Up to {Math.Ceiling(h.Price):0} JOD", ar ? $"تحت {Math.Ceiling(h.Price):0} دينار" : $"under {Math.Ceiling(h.Price):0} JOD"));
                    r.Reply += ar ? $" أقرب خيار متاح: {h.Product.Name} بسعر {h.Price:0.##} دينار. هل تريد رفع الميزانية؟" : $" The closest available option is {h.Product.Name} at {h.Price:0.##} JOD. Would you like to raise your budget?";
                }
            }
            r.Chips.Add(new(ar ? "اكتشف الهدايا" : "Open Smart Gift Finder", ar ? "بدي هدية" : "Find me a gift"));
            r.Links.Add(new(ar ? "مساعد الهدايا الذكي" : "Smart Gift Finder", "customer-ai-recommendation.html"));
            return r;
        }
        var limit = ask.Below != null ? (ar ? $" أرخص من {ask.Below:0.##} دينار" : $" cheaper than {ask.Below:0.##} JOD") : budget != null ? (ar ? $" بسعر {budget:0.##} دينار أو أقل" : $" at {budget:0.##} JOD or less") : "";
        r.Reply = open ? (ar ? $"لم أجد منتجًا يذكر هذا الطلب بالتحديد، فهذه هدايا متاحة{limit}. الأسعار والتوفر من المتجر الآن:"
                : $"No product mentions this request exactly, so these are available gifts{limit}. Prices and availability are live from the store:")
            : ar
            ? $"وجدت {ArabicCount(total, "منتجًا واحدًا", "منتجين", "منتجات", "منتجًا")}{limit}. هذه أنسبها؛ الأسعار والتوفر من المتجر الآن:"
            : $"I found {total} product{(total == 1 ? "" : "s")}{limit}. Here are the closest matches — prices and availability are live from the store:";
        if (r.Cards.Count > 1) r.Chips.Add(new(ar ? "قارن أول اثنين" : "Compare the first two", ar ? "قارن بين الأول والتاني" : "Compare the first and second"));
        if (r.Cards.Count > 1) r.Chips.Add(new(ar ? "الأرخص؟" : "Which is cheapest?", ar ? "شو الأرخص؟" : "Which one is the cheapest?"));
        if (total > r.Cards.Count) r.Chips.Add(new(ar ? "اعرض غيرهم" : "Show others", ar ? "اعرض غيرهم" : "Show me others"));
        if (total > r.Cards.Count && !narrowed && !open) r.Links.Add(new(ar ? "عرض كل النتائج" : "See all results", "customer-search-results.html?q=" + Uri.EscapeDataString(searchText)));
        return r;
    }

    // ---------- the current request and how the customer refines it ----------

    /// <summary>What is being looked for. <see cref="Below"/>: only options cheaper than those shown.</summary>
    sealed record Ask(string Text, decimal? Budget, List<string> Avoid, List<string> Seen, decimal? Below = null);

    static List<string> Merge(IEnumerable<string>? a, IEnumerable<string>? b) => (a ?? []).Concat(b ?? []).Distinct(StringComparer.OrdinalIgnoreCase).ToList();

    /// <summary>The last request as the browser sent it back: cleaned and bounded like a new message.</summary>
    static Ask? PriorAsk(AssistantChatContext? c)
    {
        var text = GiftRequestInterpreter.Clean(c?.Request);
        return text.Length < 2 ? null : new(text, c!.Budget is >= 1 and <= 5000 ? c.Budget : null,
            (c.Avoid ?? []).Where(x => x != null).Select(GiftRequestInterpreter.Clean).Where(x => x.Length is > 1 and <= 60).Take(12).ToList(),
            (c.Seen ?? []).Where(x => x is { Length: > 0 and <= 64 }).Take(MaxSeen).ToList());
    }

    static string ArabicCount(decimal n, string one, string two, string few, string many) => n == 1 ? one : n == 2 ? two : $"{n:0.#} {(n is >= 3 and <= 10 && n == Math.Floor(n) ? few : many)}";

    static bool Generic(string f) => f.Split(' ', StringSplitOptions.RemoveEmptyEntries).All(w => GenericWords.Contains(w.Trim('?', '؟', '.', '!', ',')) || w.All(char.IsDigit));

    /// <summary>"cheaper", "show me others", "under 20 JOD", "without chocolate" or "I prefer flowers" → the last request, adjusted.
    /// Null when the message is a request of its own.</summary>
    async Task<Ask?> RefineAsync(Ask prior, string text, string f, string language, GiftRequestRules gift, List<Product> shown, CancellationToken ct)
    {
        if (GiftLexicon.AnyTerm(f, OwnBookingTerms) || GiftLexicon.AnyTerm(f, OwnOrderTerms)) return null;
        var avoid = Merge(prior.Avoid, gift.Exclusions);
        var budget = gift.ForeignCurrency == null ? gift.Budget : null;
        var says = gift.Interests.Count > 0 || gift.Occasion != null || gift.Relationship != null || ServiceNeed(f) != null;
        if (says) return GiftLexicon.AnyTerm(f, PreferTerms) ? new(text, budget ?? prior.Budget, avoid, []) : null;
        if (GiftLexicon.AnyTerm(f, CheaperTerms) && budget == null)
        {
            var prices = shown.Select(GiftRecommendationService.PurchasePrice).Where(p => p > 0).ToList();
            if (prices.Count == 0) prices = (await Services(s => prior.Seen.Contains(s.ClientId), ct)).Where(s => s.Price > 0).Select(s => s.Price!.Value).ToList();
            if (prices.Count > 0 && prices.Min() > 1) return prior with { Budget = prices.Min() - 0.01m, Below = prices.Min(), Avoid = avoid, Seen = [] };
        }
        if (GiftLexicon.AnyTerm(f, OtherTerms)) return prior with { Budget = budget ?? prior.Budget, Avoid = avoid };
        // A message that only adds a budget or an exclusion; "a gift under 20 JOD" is a new request.
        return (budget != null || gift.Exclusions.Count > 0) && Generic(gift.Wanted) && !GiftLexicon.AnyTerm(gift.Wanted, GiftWords)
            ? prior with { Budget = budget ?? prior.Budget, Avoid = avoid, Seen = [] } : null;
    }

    /// <summary>The search tool reads 60 characters: a longer request is reduced to what describes the gift.</summary>
    static string SearchWords(string text, GiftRequestRules gift)
    {
        if (text.Length <= 60) return text;
        var words = gift.Interests.Concat(gift.Categories).Append(gift.Occasion == "Other" ? gift.OccasionOther : gift.Occasion).Where(w => w != null)
            .Concat(ArabicText.Fold(text).Split(' ').Where(w => w.Length > 3 && !GenericWords.Contains(w))).Distinct();
        var result = "";
        foreach (var w in words) if (result.Length + w!.Length < 60) result = (result + " " + w).Trim();
        return result.Length > 0 ? result : text[..60];
    }

    // ---------- event services ----------

    sealed record ServiceRow(string ClientId, string Name, string? Category, string? Description, string? City, int? Minutes, decimal? Price, string ProviderKey, string Provider, string? Type, JsonObject Data);

    /// <summary>The kind of provider a message asks for, or null. A gift "for a photographer" is a product request.</summary>
    static string? ServiceNeed(string f) => GiftLexicon.AnyTerm(f, GiftWords) ? null : ServiceTerms.FirstOrDefault(x => GiftLexicon.AnyTerm(f, x.Terms)).Type;

    async Task<List<ServiceRow>> Services(System.Linq.Expressions.Expression<Func<CoordinatorService, bool>> only, CancellationToken ct)
    {
        var rows = await db.CoordinatorServices.AsNoTracking().Where(SiteKnowledgeService.BookableService).Where(only).OrderBy(s => s.Id).Take(500)
            .Select(s => new { s.ClientId, s.Name, s.Category, s.Description, s.City, s.DurationMinutes, s.Price, s.ClientJson, s.ProviderId, Owner = s.Provider.Name,
                Key = s.Provider.ProviderProfile == null ? null : s.Provider.ProviderProfile.ProviderKey, Shop = s.Provider.ProviderProfile == null ? null : s.Provider.ProviderProfile.BusinessName,
                Type = s.Provider.ProviderProfile == null ? null : s.Provider.ProviderProfile.ProviderType }).ToListAsync(ct);
        return rows.Select(s => { var data = Json.Parse(s.ClientJson); return new ServiceRow(s.ClientId, s.Name, s.Category, s.Description, s.City, s.DurationMinutes, data.Dec("startingPrice") ?? s.Price,
            string.IsNullOrEmpty(s.Key) ? s.ProviderId : s.Key, string.IsNullOrEmpty(s.Shop) ? s.Owner : s.Shop, s.Type, data); }).ToList();
    }

    /// <summary>Published services of one kind of provider. Each card opens the service page, where the customer picks a date and sends the request.</summary>
    async Task<R> ServicesAsync(Ask ask, string type, string language, CancellationToken ct)
    {
        var ar = language == "ar";
        var f = ArabicText.Fold(ask.Text);
        var occasion = GiftRequestRules.Extract(ask.Text, language, []).Occasion;
        var all = (await Services(s => true, ct)).Where(s => type == "EventCoordinator" ? s.Type is not ("Photographer" or "ActivityProvider") : s.Type == type).ToList();
        var terms = ServiceTerms.First(x => x.Type == type).Terms.Select(ArabicText.Fold).ToHashSet();
        var words = f.Split(' ', StringSplitOptions.RemoveEmptyEntries).Where(w => w.Length > 3 && !GenericWords.Contains(w) && !terms.Contains(w)).Distinct().ToList();
        int Fit(ServiceRow s)
        {
            var text = ArabicText.Fold($"{s.Name} {s.Category} {s.Description} {s.City} {s.Provider}");
            return (occasion is not (null or "Other") && GiftEvidence.Matches(text, occasion) ? 3 : 0) + words.Count(w => ArabicText.ContainsTerm(text, w));
        }
        var found = all.Where(s => !ask.Seen.Contains(s.ClientId) && (ask.Budget == null || (s.Price == null ? ask.Below == null : s.Price <= ask.Budget)))
            .OrderByDescending(Fit).ThenBy(s => s.Price ?? decimal.MaxValue).ToList();
        var kind = type switch { "Photographer" => ar ? "خدمات التصوير" : "photography services", "ActivityProvider" => ar ? "الأنشطة وورش العمل" : "activities and workshops", _ => ar ? "خدمات تنسيق المناسبات" : "event coordination services" };
        var r = new R("services", "", true) { Asked = ask };
        foreach (var s in found.Take(3))
        {
            ServiceGallery.Compact(s.Data, s.ClientId, "/Customer/api/service-images/");
            var why = new List<string>();
            if (occasion is not (null or "Other") && GiftEvidence.Matches($"{s.Name} {s.Category} {s.Description}", occasion)) why.Add((ar ? "يطابق: " : "Matches: ") + (ar ? GiftEvidence.Arabic(occasion) : occasion));
            if (ask.Budget != null && ask.Below == null && s.Price != null) why.Add(ar ? $"ضمن ميزانيتك ({ask.Budget:0.##} د.أ)" : $"Within your {ask.Budget:0.##} JOD budget");
            if (s.Minutes > 0) why.Add(ar ? "المدة: " + ArabicCount(s.Minutes.Value / 60m, "ساعة واحدة", "ساعتان", "ساعات", "ساعة") : $"Duration: {s.Minutes / 60m:0.#} h");
            if (!string.IsNullOrWhiteSpace(s.City)) why.Add(s.City);
            r.Cards.Add(new(s.ClientId, s.Name, s.Category ?? "", s.Provider, s.Price ?? 0, s.Provider, true, false, s.Data.Str("image"), string.Join(" · ", why), "service",
                "customer-coordinator-details.html?id=" + Uri.EscapeDataString(s.ProviderKey) + "&service=" + Uri.EscapeDataString(s.ClientId)));
        }
        var limit = ask.Below != null ? (ar ? $" أرخص من {ask.Below:0.##} دينار" : $" cheaper than {ask.Below:0.##} JOD") : ask.Budget != null ? (ar ? $" بسعر يبدأ من {ask.Budget:0.##} دينار أو أقل" : $" starting at {ask.Budget:0.##} JOD or less") : "";
        if (r.Cards.Count > 0)
            r.Reply = ar ? $"هذه {kind} المتاحة{limit}. افتح الخدمة لاختيار الموعد وإرسال الطلب؛ السعر النهائي بالاتفاق مع مقدّم الخدمة:"
                : $"These are the available {kind}{limit}. Open one to choose a date and send a request; the final price is agreed with the provider:";
        else
        {
            r.Kind = "text";
            r.Reply = ask.Seen.Count > 0 && all.Count > 0 ? (ar ? "هذه كل الخيارات المتاحة لهذا الطلب." : "Those were all the available options for this request.")
                : ar ? $"لا تتوفر {kind}{limit} حاليًا." : $"There are no {kind}{limit} available right now.";
            if (ask.Budget != null && ask.Below == null && all.Where(s => s.Price > 0).MinBy(s => s.Price) is { } near)
                r.Reply += ar ? $" أقرب خيار: {near.Name} ويبدأ من {near.Price:0.##} دينار." : $" The closest option is {near.Name}, starting at {near.Price:0.##} JOD.";
        }
        if (found.Count > r.Cards.Count) r.Chips.Add(new(ar ? "اعرض غيرهم" : "Show others", ar ? "اعرض غيرهم" : "Show me others"));
        r.Links.Add(new(ar ? "تصفّح كل مقدّمي الخدمة" : "Browse all providers", "customer-coordinators.html?type=" + type));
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
        if (budget != null) parts.Add(ar ? $"ضمن ميزانيتك ({budget:0.##} د.أ)" : $"Within your {budget:0.##} JOD budget");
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
                     : $"Comparing {r.Cards.Count} products from current store data. Lowest price: {cheapest.Name} ({cheapest.Price:0.##} JOD).";
        return r;
    }

    /// <summary>"Buy the rose bouquet for me": the refusal stays, with the product's card so the customer can add it to the cart.</summary>
    async Task ShowToBuyAsync(R r, string f, bool ar, CancellationToken ct)
    {
        var words = string.Join(' ', f.Split(' ', StringSplitOptions.RemoveEmptyEntries).Where(w => !GenericWords.Contains(w) && !BuyTerms.Any(b => ArabicText.ContainsTerm(w, b))));
        if (words.Length < 3) return;
        var hits = (await search.SearchAsync(words, null, 50, ct, useSemantic: false)).Hits;
        if (hits.Count == 0 || hits[0].Keyword < 0.5) return;
        r.Cards = await CardsAsync(hits.Where(h => h.Keyword >= hits[0].Keyword).Take(3).Select(h => h.Product.ClientId).ToList(), f, null, null, false, ct);
        if (r.Cards.Count > 0) r.Reply += ar ? "\nيمكنك إضافته إلى السلة من هنا:" : "\nYou can add it to your cart here:";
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
        "but", "with", "no", "بس", "لكن", "بحدود", "حدود", "ميزانية", "ميزانيتي", "خليها", "make", "it", "my", "is", "maximum", "max", "around", "about", "up", "to",
        "بدي", "اريد", "ابغى", "هدية", "هدايا", "حلوة", "حلو", "مرتبة", "ساعدني", "اختار", "منتج", "منتجات", "تحت", "اقل", "من", "دينار", "دنانير", "دولار", "اشي", "شي", "لو", "سمحت", "ابحث", "لي", "عن", "ب", "على" }.Select(ArabicText.Fold).ToHashSet();
    static readonly string[] MenuTerms = ["what can you do", "help me use", "how do you work", "شو بتقدر", "شو بتعمل", "ساعدني استخدم", "ساعدني باستخدام", "كيف استخدم"];
    static readonly string[] RefundTerms = ["refund", "money back", "return policy", "استرجاع", "استرداد", "ارجاع", "رجعولي", "مصاري", "مرتجع"];
    static readonly string[] CancelTerms = ["cancel", "cancellation", "الغي", "الغاء", "الغيه", "بدي الغي", "كنسل", "انسل"];
    static readonly string[] SupportTerms = ["policy", "how do i", "how can i", "how to", "reschedule", "contact", "support", "payment method", "help center", "account", "password",
        "سياسة", "كيف", "تواصل", "الدعم", "تأجيل", "اأجل", "اغير موعد", "طريقة الدفع", "حسابي", "كلمة السر", "مساعدة"];
    static readonly string[] ShoppingTerms = ["gift", "buy", "price", "cheap", "recommend", "suggest", "product", "هدية", "هديه", "سعر", "ارخص", "اقترح", "منتج", "بدي"];
    static readonly string[] CompareTerms = ["compare", "comparison", "difference between", "which is better", "vs", "versus", "قارن", "مقارنة", "الفرق بين", "ايهما", "مين احسن", "اي واحد احسن", "اشي احسن"];
    const int MaxSeen = 24;
    static readonly string[] GiftWords = ["gift", "gifts", "present", "product", "products", "هدية", "هدايا", "منتج", "منتجات"];
    static readonly string[] BuyTerms = ["buy", "purchase", "add to cart", "اشتري", "اشتريلي", "اشتريه", "اشتريها", "اشتريهم", "اطلبلي"];
    static readonly string[] BuyWishTerms = ["want to buy", "need to buy", "like to buy", "looking to buy", "going to buy", "can i buy", "بدي اشتري", "حابة اشتري", "حاب اشتري", "اريد ان اشتري", "اريد اشتري", "بقدر اشتري", "ممكن اشتري"];
    static readonly string[] QuestionTerms = ["what", "how", "when", "where", "why", "who", "do you", "does", "can i", "شو", "كيف", "وين", "ليش", "هل", "متى", "مين", "ما هي"];
    static readonly string[] OwnBookingTerms = ["my booking", "my bookings", "my reservation", "my appointment", "booking status", "status", "حجزي", "حجوزاتي", "موعدي", "وضع", "وين صار"];
    static readonly string[] OwnOrderTerms = ["order", "orders", "delivery", "طلبي", "طلباتي", "طلبيتي", "توصيل"];
    static readonly string[] CheaperTerms = ["cheaper", "less expensive", "lower price", "too expensive", "ارخص", "غالي", "غالية", "غاليين"];
    static readonly string[] OtherTerms = ["others", "other options", "other ideas", "something else", "something different", "another", "another one", "show me more", "more options", "not these", "don't like",
        "غيرهم", "غيرها", "غيره", "غيرهن", "غير هيك", "شي تاني", "اشي تاني", "شي ثاني", "خيارات تانية", "خيارات ثانية", "خيارات اخرى", "ما عجبوني", "ما عجبني", "مش عاجبني", "ما حبيتهم"];
    static readonly string[] PreferTerms = ["prefer", "instead", "rather", "بفضل", "افضل", "بدالها", "بداله", "بدالهم", "خليها", "خليه"];
    static readonly (string Type, string[] Terms)[] ServiceTerms =
    [
        ("Photographer", ["photographer", "photographers", "photography", "photo session", "photoshoot", "photo shoot", "videographer", "مصور", "مصوّر", "مصورة", "مصورين", "تصوير", "جلسة تصوير"]),
        ("ActivityProvider", ["workshop", "workshops", "activity", "activities", "ورشة", "ورش", "ورشات", "نشاط", "انشطة", "أنشطة", "نشاطات"]),
        ("EventCoordinator", ["coordinator", "coordinators", "event planner", "party planner", "wedding planner", "event planning", "party planning", "wedding planning", "event organizer",
            "منسق", "منسقة", "منسقين", "منسق حفلات", "تنسيق حفلة", "تنسيق حفلات", "تنسيق مناسبة", "تنسيق مناسبات", "تنسيق عرس", "تنسيق زفاف", "منظم حفلات"]),
    ];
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

    [GeneratedRegex(@"(?<!\p{L})(?:buy|[أا]شتري)(?!\p{L})", RegexOptions.IgnoreCase)] private static partial Regex BuyWord();
    [GeneratedRegex("^prd_[A-Za-z0-9-]{3,64}$")] private static partial Regex ProductId();
}
