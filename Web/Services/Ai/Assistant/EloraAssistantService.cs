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
public sealed record AssistantChatContext(List<string>? Products, string? Topic, string? Request = null, decimal? Budget = null, List<string>? Avoid = null, List<string>? Seen = null, List<string>? Before = null);
public sealed record AssistantChatInput(string? Text, string? Language, string? ProductId, AssistantChatContext? Context);
public sealed record AssistantCard(string ProductId, string Name, string Category, string? Shop, decimal Price, string Stock, bool Available, bool HasOptions, string? ImageUrl, string Why, string Type = "product", string? Href = null);
public sealed record AssistantChip(string Label, string Prompt);
public sealed record AssistantLink(string Label, string Href, string? SupportChat = null);
/// <summary><see cref="Kind"/>: menu, products, services, product, compare, orders, bookings, support, clarify, unsupported, text.
/// <see cref="Verified"/>: the reply is built from database records or quoted site text.</summary>
public sealed record AssistantChatResponse(string Kind, string Reply, List<AssistantCard> Cards, JsonObject? Data, List<AssistantChip> Chips,
    List<AssistantLink> Links, bool Verified, bool AiUsed, string? Notice, string? Tool, string SelectedBy, AssistantChatContext Context, string RequestId, long DurationMs);

public sealed partial class EloraAssistantService(AssistantToolService tools, AiToolDispatcher dispatcher, SupportKnowledge support,
    SemanticProductSearch search, AppDbContext db, IAiService ai, SiteKnowledgeService knowledge, GiftPersonality personality, ILogger<EloraAssistantService> log)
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
        // "اممم" stays as it is written: a sound, not a word.
        if (!Thinking().IsMatch(ArabicText.Fold(text))) text = Unstretch(text);
        var f = ArabicText.Fold(text);
        // "I want to buy a gift for my mother" is a search; "buy it for me" is an order the assistant never places.
        if (GiftLexicon.AnyTerm(f, BuyWishTerms)) { text = BuyWord().Replace(text, " "); f = ArabicText.Fold(text); }
        // "طيب انا الرينج السعر 50" only tells the budget, in whatever words.
        if (OnlyBudget(f, PriorAsk(context) != null) is { } spend) { text = ar ? $"ميزانيتي {spend:0.##} دينار" : $"my budget is {spend:0.##} JOD"; f = ArabicText.Fold(text); }
        // "وين الكابتن؟" asks about the order on its way.
        if (WhereDriver().IsMatch(f)) { text = HasArabic(text) ? "وين طلبي؟" : "Where is my order?"; f = ArabicText.Fold(text); }
        // "وين الورد؟" asks to see the flowers, not where the shop delivers.
        if (WhereIs().Match(f) is { Success: true } shelf) { text = (HasArabic(text) ? "بدي " : "show me ") + shelf.Groups[1].Value; f = ArabicText.Fold(text); }
        var overview = ServicesQuestions.Any(q => ArabicText.Fold(q) == f);
        var ctxProducts = overview ? [] : await ContextProductsAsync(context?.Products, ct);
        var current = overview ? null : await tools.CurrentProductAsync(productId, ct);
        R result;
        // Joining, a damaged order and a plain refund or cancellation have fuller answers with the policy and the right buttons.
        bool Suits(string id) => !(GiftLexicon.AnyTerm(f, DamagedTerms) && GiftLexicon.AnyTerm(f, ReceivedTerms) && !id.StartsWith("damaged-")) && !(id == "refund-ask" || id == "booking-cancel-free" && !Asks(text))
            && (!AsksToJoin(f) || id.StartsWith("shop-") || id.StartsWith("coordinator-") || id is "partner" or "same-email-roles");

        bool Has(string[] terms) => GiftLexicon.AnyTerm(f, terms);
        // "My wife lights candles and cancels plans" describes her; it cancels nothing.
        var refundOrCancel = Has(RefundTerms) || Has(CancelTerms) && (!GiftVoice.Of(text).Known || Asks(text) || Has(["order", "booking", "طلب", "طلبي", "حجز", "حجزي", ..OwnOrderTerms]) || !GiftPersonality.Describes(text));
        var compare = Has(CompareTerms);
        var prior = PriorAsk(context);
        var gift = GiftRequestRules.Extract(text, language, []);

        if (overview) result = ServicesOverview(ar);
        else if (ShortTalk(f, ar, Before(context).Count == 0) is { } brief) result = brief;
        else if (IsGreeting(f) || Only(f, HelpMeTerms, GreetingTerms) && Has(HelpMeTerms)) result = Menu(ar);
        // Questions about using the site and questions with a changing part have their own answers.
        else if (SiteFaq.Find(text) is { } known) result = FaqReply(known, ar);
        else if (await HowToAsync(text, f, ar, ct) is { } howTo) result = howTo;
        else if (GiftLexicon.AnyTerm(f, ["ai studio", "gift dna", "moodboard", "celebration planner", "استوديو المناسبات", "لوحة الألوان", "مخطط المناسبات", "ذوق الهدايا"]) &&
                 await knowledge.PageAsync("studio", language, ct) is { } studioAnswer)
            result = KnowledgeReply(studioAnswer, ar);
        else if (!refundOrCancel && !compare && HelpDecide(text, f, ar, gift, prior, ctxProducts.Count > 0, context?.Topic == AskedWho) is { } deciding) result = deciding;
        // Asked what the person likes, they don't know: gifts that suit most people.
        else if (context?.Topic == AskedLikes && prior != null && DontKnow().IsMatch(f)) result = await DiscoverAsync(user, prior, language, rid, ct);
        else if (Unsure().IsMatch(f) && !refundOrCancel && !Has(OwnBookingTerms) && ServiceNeed(f) is { } unsureService) result = await ServicesAsync(new Ask(text, gift.Budget, [], []), unsureService, language, ct);
        else if (ChatReply(text, f, ar, prior, ctxProducts) is { } chat) result = chat;
        // The same question in other words. A described person or a request for a gift is never read as one.
        else if (useModel && AsksAboutSite(text, f, gift, prior) && await knowledge.FaqAsync(text, ct) is { } meantFaq && Suits(meantFaq.Id)) result = FaqReply(meantFaq, ar);
        else if (AsksToJoin(f)) result = Joining(ar);
        else if (await EverydayAsync(text, f, ar, ctxProducts, ct) is { } everyday) result = everyday;
        else if (useModel && !refundOrCancel && !compare && OnlyTalk(text, f, gift) && await TalkReplyAsync(text, ar, context, OwnNews().IsMatch(f) || TellsAgain().IsMatch(f) ? 0.2 : context?.Topic?.StartsWith("talk:") == true ? 0.05 : 0, gift.Relationship != null, ct) is { } talk) result = talk;
        else if (!refundOrCancel && gift.Budget == null && Has(DeliveryTerms) && Has(FeeTerms)) result = DeliveryPrice(ar);
        else if (!refundOrCancel && Has(MaybePayTerms) && !Has(OwnOrderTerms) && !OrderNumber().IsMatch(text) && (await MeantAsync(text, f, ar, ctxProducts, useModel, ct) ?? (knowledge.Meant is null or "none" ? await EverydayAsync(text, f, ar, ctxProducts, ct, "pay") : null)) is { } paying) result = paying;
        else if (Has(DamagedTerms) && Has(ReceivedTerms)) result = Support(text, f, ar, true, damaged: true);
        else if (refundOrCancel || (Has(SupportTerms) && !compare && !Has(ShoppingTerms) && !GiftPersonality.Habit(text)))
        {
            result = (refundOrCancel ? null : await MeantAsync(text, f, ar, ctxProducts, useModel, ct)) ?? Support(text, f, ar, refundOrCancel);
            // Nothing on the help page matches: the other public pages may still answer it.
            if (!result.Verified && await knowledge.AnswerAsync(text, language, ct, useModel) is { } elsewhere) result = KnowledgeReply(elsewhere, ar);
        }
        // "Who is the best player?" compares nothing in the store.
        else if (compare && ctxProducts.Count == 0 && await MeantAsync(text, f, ar, ctxProducts, useModel, ct) is { } other) result = other;
        else if (compare) result = await CompareAsync(user, text, f, language, ctxProducts, rid, ct);
        else if (prior != null && ctxProducts.Count > 0 && Has(WhyTerms) && await ExplainAsync(prior, ctxProducts, ar, ct) is { } reasons) result = reasons;
        else if (prior != null && !Has(CheapestTerms) && await RefineAsync(prior, text, f, language, gift, ctxProducts, ct) is { } refined)
            result = ServiceNeed(ArabicText.Fold(refined.Text)) is { } again ? await ServicesAsync(refined, again, language, ct) : await DiscoverAsync(user, refined, language, rid, ct);
        else if (ctxProducts.Count > 0 && Pick(f, ctxProducts) is { } picked) result = await ProductQuestionAsync(user, f, language, picked, rid, ct);
        // "World War 2" names no budget: a small number counts as one only next to a currency or "under".
        else if ((gift.Budget == null || gift.Budget < 5 && !GiftLexicon.AnyTerm(f, ["jod", "jd", "dinar", "dinars", "under", "budget", "دينار", "دنانير", "تحت", "ميزانية", "ميزانيتي", "بحدود"])) && !OrderNumber().IsMatch(text) && await MeantAsync(text, f, ar, ctxProducts, useModel, ct) is { } meant) result = meant;
        else if (await NotSoldAsync(f, ar, ct) is { } notSold) result = notSold;
        // "I ordered two days ago and heard nothing": the customer's own orders answer it.
        else if (knowledge.Meant == "orders" && !Has(OwnOrderTerms) && !Has(OwnBookingTerms) && !OrderNumber().IsMatch(text) && !Has(GiftWords))
            result = await FromTraceAsync(user, await tools.HandleCoreAsync(user, ar ? "وين طلبي؟" : "Where is my order?", language, null, ct, false), language, ct);
        // A question the reader finds nothing of the shop in is not answered with the nearest page or product.
        else if (knowledge.Meant == "none" && Asks(text) && !Has(GiftWords) && !Has(ShoppingTerms) && gift.Interests.Count == 0 && gift.Categories.Count == 0 && gift.Occasion == null && gift.Relationship == null && ServiceNeed(f) == null && !SellQuestion().IsMatch(f)
            && await EverydayAsync(text, f, ar, ctxProducts, ct, "outside") is { } beyond) result = beyond;
        else
        {
            var categories = await db.Categories.AsNoTracking().Select(c => c.Name).OrderBy(n => n).ToListAsync(ct);
            var names = await tools.VisibleProductNamesAsync(ct);
            var rules = AssistantToolService.Route(text, language, categories, names, current != null);
            // "My mother-in-law sends back every present we buy her" tells about a person; it orders nothing.
            var tells = rules.Action == "unsupported" && Has(CancelTerms) && !refundOrCancel || rules.Action == "unsupported" && Has([.. GiftWords, "presents", "هداياها", "هداياه"]) && GiftVoice.Of(text).Known && !Has(OwnOrderTerms) && !text.Contains('?') && !text.Contains('؟') && !Has(OrderForMeTerms) && GiftPersonality.Describes(text);
            var need = rules.Action == "unsupported" || Has(OwnBookingTerms) ? null : ServiceNeed(f);
            // An answer to "what's the occasion and budget?" keeps the budget and exclusions given before it.
            var open = context?.Topic == "clarify" ? prior : null;
            var request = new Ask(text, rules.Args.MaxPrice ?? open?.Budget, Merge(open?.Avoid, gift.Exclusions), []);
            if (tells) result = await DiscoverAsync(user, request, language, rid, ct);
            else if (Has(SugarTerms))
            {
                // No product says it has no sugar: nothing sweet is offered, and that is said.
                result = await DiscoverAsync(user, request with { Text = gift.Relationship != null ? text : ar ? "هدية، مش عارف" : "a gift, not sure", Avoid = Merge(request.Avoid, ["Chocolate", "Sweets & cakes", "Dates"]) }, language, rid, ct);
                if (result.Cards.Count > 0) result.Reply = (ar ? "ما في منتج بالمتجر مكتوب عليه إنه بدون سكر، فالأضمن هدية ما بتنوكل.\n" : "No product in the store says it is sugar-free, so a gift that isn't food is the safest choice.\n") + result.Reply;
            }
            else if (request.Budget is > 0 and var whole && Several(f) is { } many && whole / many >= 1)
            {
                var part = Math.Floor(whole / many);
                result = await DiscoverAsync(user, request with { Budget = part }, language, rid, ct, many);
                // Nothing is that cheap: how many the budget does buy is more use than "nothing found".
                var low = result.Cards.Count > 0 ? [] : For(await StockAsync(ct), null, null, true);
                if (low.Count > 0)
                {
                    var enough = (int)Math.Floor((whole - OrderService.DeliveryFee) / Price(low[0]));
                    result = await WithAsync(Say(ar, $"{many} هدايا بـ {whole:0.##} دينار يعني {part:0.##} لكل وحدة، وأرخص هدية متوفرة هسا بـ {N(Price(low[0]))}، والتوصيل {OrderService.DeliveryFee:0.##}.\n{(enough >= 1 ? $"ميزانيتك بتكفي {(enough == 1 ? "هدية وحدة" : enough == 2 ? "هديتين" : enough + " هدايا")} من هدول، أو علبة شوكولاتة وحدة وتقسمها عليهم:" : "هدول الأرخص:")}",
                        $"{many} gifts for {whole:0.##} JOD is {part:0.##} each; the cheapest gift available now is {N(Price(low[0]))}, plus {OrderService.DeliveryFee:0.##} delivery.\n{(enough >= 1 ? $"Your budget covers {enough} of these, or one box of chocolates to share:" : "The cheapest:")}"), low, f, ct);
                }
                else
                    result.Reply = (ar ? $"قسمت ميزانيتك ({whole:0.##} دينار) على {(many == 2 ? "هديتين" : many + " هدايا")}، يعني لحد {part:0.##} دينار لكل هدية.\n" : $"I split your {whole:0.##} JOD between {many} gifts, up to {part:0.##} JOD each.\n") + result.Reply;
            }
            else if (need != null) result = await ServicesAsync(request, need, language, ct);
            else if (rules.Action == "no_action" && !Has(ShoppingTerms) && !GiftPersonality.Describes(text) && (Has(QuestionTerms) || gift.Occasion == null && gift.Relationship == null) &&
                await knowledge.AnswerAsync(text, language, ct, useModel) is { } siteAnswer )
                result = KnowledgeReply(siteAnswer, ar);
            else if (rules.Action == "call_tool" && rules.Tool == SearchProductsTool.ToolName || rules.Action == "no_action"
                || rules.Action == "clarify" && gift.Relationship != null && !text.Contains('?') && !text.Contains('؟') && !Has(OwnOrderTerms) && !Has(OwnBookingTerms) && GiftPersonality.Describes(text))
                result = await DiscoverAsync(user, request, language, rid, ct);
            else
            {
                // Product, order and booking lookups: the Phase 6 flow (rules + validated model proposal → dispatcher).
                // The customer's own orders and bookings need no model: the rules already read the number, and a refusal stays one.
                var trace = await tools.HandleCoreAsync(user, text, language, productId, ct, useModel && rules.Action != "unsupported" && rules.Tool is not (GetCustomerOrderStatusTool.ToolName or GetCustomerBookingStatusTool.ToolName));
                result = await FromTraceAsync(user, trace, language, ct);
                if (result.Kind == "unsupported" && Has(BuyTerms) && !Has(OwnOrderTerms)) await ShowToBuyAsync(result, f, ar, ct);
            }
        }

        // Nothing answered it: perhaps it was only talk.
        if (result.Lost && useModel && !OneUnknownWord(f) && await TalkReplyAsync(text, ar, context, 1, gift.Relationship != null, ct) is { } chatting) result = chatting;
        // Not sure of the question: the other likely ones are one press away. A request that found gifts by a clear description needs none.
        if (result.Topic == null && knowledge.Doubts.Count > 0 && (result.Kind is "support" or "clarify" or "text" || result.Kind == "products" && result.Data == null && Asks(text)))
        {
            var other = knowledge.Doubts.Select(m => QuestionMeaning.Buttons[m]).Select(b => ar ? new AssistantChip("قصدك " + b.Ar + "؟", b.AskAr) : new AssistantChip(b.En + "?", b.AskEn)).ToList();
            // Whatever the question was, a person can answer it.
            if (!knowledge.Doubts.Contains("talk") && !result.Links.Any(l => l.SupportChat != null)) result.Links.Add(new(ar ? "اسأل فريق الدعم" : "Ask our support team", "customer-help.html", "Help request"));
            other.InsertRange(0, FaqChips(ar)); if (other.Count > 3) other = other.Take(3).ToList();
            if (result.Kind == "clarify") result.Chips.Clear();
            else result.Reply += ar ? "\n\nإذا قصدك إشي ثاني، اختاره من هون:" : "\n\nIf you meant something else, choose it here:";
            result.Chips.InsertRange(0, other);
        }
        // "Nothing cheaper" changes nothing: the products on the screen and the request stay as they were.
        if (result.Kind == "text" && result.Cards.Count == 0 && result.Asked is { Below: not null }) { result.Asked = null; result.KeepContext = true; }
        var shown = result.Cards.Where(c => c.Type == "product").Select(c => c.ProductId).Take(MaxContextProducts).ToList();
        var asked = result.Asked ?? prior;
        var ctxOut = new AssistantChatContext(shown.Count > 0 ? shown : result.KeepContext ? ctxProducts.Select(p => p.ClientId).ToList() : [], result.Topic ?? result.Kind,
            asked?.Text, asked?.Budget, asked?.Avoid, asked == null ? null : result.Asked == null ? asked.Seen : Merge(asked.Seen, result.Cards.Select(c => c.ProductId)).TakeLast(MaxSeen).ToList(),
            [.. Before(context), text.Length <= 160 ? text : text[..160]]);
        log.LogInformation("Élora assistant: request {RequestId} kind {Kind} tool {Tool} by {Source}, cards {Cards}, {Ms} ms", rid, result.Kind, result.Tool, result.SelectedBy, result.Cards.Count, sw.ElapsedMilliseconds);
        // An Arabic line that starts with an English product name must still read from the right.
        if (ar) result.Reply = result.Reply.Replace("• ", "\u200F• ");
        return new(result.Kind, result.Reply, result.Cards, result.Data, result.Chips, result.Links, result.Verified, result.AiUsed, result.Notice, result.Tool,
            result.SelectedBy, ctxOut, rid, sw.ElapsedMilliseconds);
    }

    static R FaqReply(SiteFaq.Entry entry, bool ar) => Say(ar, entry.Ar, entry.En, entry.Links.Select(l => SiteFaq.Pages[l]).ToArray());
    /// <summary>The likeliest answer, with the next questions one press away.</summary>
    R LikelyReply(SiteFaq.Entry entry, bool ar)
    {
        var r = FaqReply(entry, ar); var others = FaqChips(ar, entry);
        if (others.Count > 0) { r.Reply += ar ? "\n\nإذا قصدك إشي ثاني، اختاره من هون:" : "\n\nIf you meant something else, choose it here:"; r.Chips.AddRange(others); }
        return r;
    }
    /// <summary>In English only the questions that also have an English wording.</summary>
    List<AssistantChip> FaqChips(bool ar, SiteFaq.Entry? answered = null) => knowledge.FaqNear.Where(e => e.Id != answered?.Id).Select(e => ar ? e.Asked[0] : e.Asked.FirstOrDefault(a => !HasArabic(a)))
        .Where(q => q != null).Take(2).Select(q => new AssistantChip(q!, q!)).ToList();
    static bool AsksAboutSite(string text, string f, GiftRequestRules gift, Ask? prior) => f.Split(' ').Length is >= 2 and <= 24 && GiftVoice.Split(text).Count < 2 && !OrderNumber().IsMatch(text)
        && (gift.Budget == null || prior == null && (Asks(text) || !GiftLexicon.AnyTerm(f, [.. GiftWords, .. ShoppingTerms]) && gift.Relationship == null && gift.Categories.Count == 0)) && (Asks(text) || !GiftPersonality.Describes(text) && !SiteKnowledgeService.Names(text) && (f.Split(' ').Length > 3 || f.Split(' ')[0] is "وين" or "كيف" or "شو" or "ليش" or "متي" or "مين" or "كم" or "قديش" or "في" or "how" or "where" or "what" or "why" or "when")); // a plain request for a gift never waits

    /// <summary>The same everyday answers for a question in other words, understood by meaning.</summary>
    async Task<R?> MeantAsync(string text, string f, bool ar, List<Product> shown, bool useModel, CancellationToken ct) =>
        useModel && knowledge.FaqLikely is { } likely && !AsksToJoin(f) && likely.Id != "refund-ask" ? LikelyReply(likely, ar) : useModel && f.Split(' ').Length is >= 2 and <= 20 && GiftVoice.Split(text).Count < 2
        && await knowledge.MeaningAsync(text, Asks(text), GiftPersonality.Describes(text) && !Asks(text), ct) is { } meaning
        // "When will my order arrive?" is answered from the order itself.
        // "She sends back every present" tells about her; only a question asks about returning.
        && !(meaning is "return" or "damaged" or "coupon" && GiftPersonality.Describes(text) && !Asks(text) && GiftVoice.Of(text).Known)
        && !(meaning is "when" or "where" && GiftLexicon.AnyTerm(f, ["طلبي", "طلبيتي", "my order"])) && await EverydayAsync(text, f, ar, shown, ct, meaning) is { } r ? r : null;

    /// <summary>"بدي شوكولاتة فاخرة" is a plain request and never waits for the model; a question may.</summary>
    static bool Asks(string text) => text.Contains('?') || text.Contains('؟') || GiftLexicon.AnyTerm(ArabicText.Fold(text), ["بقدر", "ممكن", "بصير", "فيني", "can i", "can you", "could you", "is it", "will it", "do you"]);

    sealed class R(string kind, string reply, bool verified, string selectedBy = "Rules")
    {
        public string Kind = kind, Reply = reply, SelectedBy = selectedBy; public bool Verified = verified, AiUsed, KeepContext, Lost; public string? Topic;
        public List<AssistantCard> Cards = []; public JsonObject? Data; public List<AssistantChip> Chips = []; public List<AssistantLink> Links = [];
        public string? Notice, Tool; public Ask? Asked;
    }

    static R KnowledgeReply(SiteAnswer answer, bool ar)
    {
        var r = new R("support", answer.Text, true, answer.AiUsed ? "SiteKnowledgeAI" : "SiteKnowledge");
        r.AiUsed = answer.AiUsed;
        foreach (var source in answer.Sources)
            r.Links.Add(new(ar ? "المصدر: " + (SupportArabic.Of(source.Title)?.Title ?? source.Title) : "Source: " + source.Title, source.Url));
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
        // "مرحبا بدي هدية لأمي" is a request, not only a greeting; "كيفك" gets its own answer.
        return words.Length <= 6 && Only(f, GreetingTerms) && !GiftLexicon.AnyTerm(f, MoodTerms) || GiftLexicon.AnyTerm(f, MenuTerms);
    }

    // ---------- support (verified Help Center / policy text only) ----------

    /// <summary>"How do I become a provider?", "كيف أبيع منتجاتي؟". A gift or a booking that mentions a shop or a photographer is not one.</summary>
    static bool AsksToJoin(string f) => !GiftLexicon.AnyTerm(f, NotJoiningTerms) &&
        (GiftLexicon.AnyTerm(f, SellTerms) || GiftLexicon.AnyTerm(f, JoinTerms) && GiftLexicon.AnyTerm(f, ProviderTerms));

    /// <summary>The steps are those of the create-account page and its two provider forms; an admin reviews every application.</summary>
    static R Joining(bool ar)
    {
        var r = new R("support", ar
            ? "للانضمام إلى إيلورا كمقدّم خدمة أو صاحب متجر:\n1. افتح صفحة «إنشاء حساب».\n2. اختر «صاحب متجر» لبيع المنتجات، أو «منسّق مناسبات» لخدمات التنسيق والتصوير والأنشطة.\n3. املأ بيانات نشاطك وأرسل الطلب، باستخدام بريد إلكتروني غير بريد حسابك كعميل.\nيراجع فريق إيلورا الطلب قبل تفعيل الحساب."
            : "To join Élora as a provider:\n1. Open the Create an account page.\n2. Choose Shop owner to sell products, or Event coordinator to offer coordination, photography or activities.\n3. Fill in your business details and send the application, with a different email from your customer account.\nThe Élora team reviews it before the account is activated.", true);
        r.Links.Add(new(ar ? "إنشاء حساب" : "Create an account", "customer-create-account.html"));
        r.Links.Add(new(ar ? "مراسلة الدعم" : "Message support", "customer-help.html", "Help request"));
        return r;
    }

    /// <summary>"How much is delivery?": the price the checkout charges, not a model's guess.</summary>
    static R DeliveryPrice(bool ar)
    {
        var r = new R("support", ar
            ? $"رسوم التوصيل {OrderService.DeliveryFee:0.##} دنانير ثابتة على كل طلب، وتظهر ضمن المجموع قبل تأكيد الطلب."
            : $"Delivery is a flat {OrderService.DeliveryFee:0.##} JOD per order. It is shown in the total before you place the order.", true, "Rules");
        r.Links.Add(new(ar ? "السلة" : "Your cart", "customer-cart.html"));
        return r;
    }

    R Support(string text, string f, bool ar, bool refundOrCancel, bool damaged = false)
    {
        var extra = SupportMap.Where(kv => GiftLexicon.AnyTerm(f, kv.Value)).Select(kv => kv.Key).ToList();
        // A damaged or wrong item is always answered from the refund section, never from order tracking.
        var match = (damaged || GiftLexicon.AnyTerm(f, RefundTerms) && !GiftLexicon.AnyTerm(f, CancelTerms)) && support.Entries.FirstOrDefault(e => e.Id == "policy-refunds") is { } refunds ? (refunds, 1) : support.Match(text, extra);
        R r;
        if (match is { } m)
        {
            var e = m.Entry; var (title, body) = ar && SupportArabic.Of(e) is { } arabic ? arabic : (e.Title, e.Text);
            r = new R("support", (ar ? "من صفحة «" + (e.Page.Contains("refund") ? "سياسة الاسترجاع والإلغاء" : "مركز المساعدة") + "»:\n" : $"From the {e.PageTitle}:\n") + $"{title}\n{body}", true);
            r.Data = new JsonObject { ["source"] = e.PageTitle, ["entry"] = e.Id };
            r.Links.Add(new(ar ? "فتح المصدر" : $"Open {e.PageTitle}", e.Link ?? e.Page));
            if (e.Link != null && e.LinkLabel != null && e.Link != e.Page) r.Links.Add(new(ar ? "فتح الصفحة" : e.LinkLabel, e.Link));
        }
        else
        {
            r = new R("support", ar ? "ليس لدي معلومات موثّقة عن هذا السؤال. يمكنك مراجعة مركز المساعدة أو مراسلة فريق الدعم."
                : "I don't have verified information about that. Please check the Help Center or message our support team.", false);
        }
        if (damaged)
            r.Reply = (ar ? "نأسف لذلك. راسل فريق الدعم مع رقم الطلب وصور توضّح المشكلة حتى تتم مراجعتها.\n\n"
                : "Sorry about that. Message our support team with your order number and photos of the problem, so it can be reviewed.\n\n") + r.Reply;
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

    /// <summary>"Something for my brother … and something for my cousin …": each person is read alone and gets their own gifts and budget.</summary>
    async Task<R> DiscoverEachAsync(ApplicationUser user, Ask ask, List<string> people, string language, string rid, CancellationToken ct)
    {
        var ar = language == "ar";
        // A budget changed later ("under 20 JOD", "cheaper") is for everyone; otherwise each person keeps the one said with them.
        var said = GiftRequestRules.Extract(ask.Text, language, []).Budget == ask.Budget && ask.Below == null;
        var all = new R("products", "", true) { Asked = ask, SelectedBy = "Personality" };
        var persons = new JsonArray(); var replies = new List<string>();
        foreach (var text in people)
        {
            var one = await DiscoverAsync(user, ask with { Text = text, Budget = said ? GiftRequestRules.Extract(text, language, []).Budget ?? ask.Budget : ask.Budget }, language, rid, ct, 2, all.Cards.Select(c => c.ProductId).ToList());
            var label = GiftVoice.For(GiftVoice.Of(text), ar);
            replies.Add("• " + one.Reply);
            all.Cards.AddRange(one.Cards.Select(c => label.Length == 0 ? c : c with { Why = (ar ? label : char.ToUpperInvariant(label[0]) + label[1..]) + ": " + c.Why }));
            foreach (var p in one.Data?["people"] as JsonArray ?? []) persons.Add(p!.DeepClone());
            all.AiUsed |= one.AiUsed; all.Tool ??= one.Tool;
            if (one.Notice != null && all.Notice?.Contains(one.Notice) != true) all.Notice = (all.Notice == null ? "" : all.Notice + " ") + one.Notice;
        }
        all.Data = new JsonObject { ["people"] = persons };
        all.Reply = (ar ? "اخترت لكل واحد لحاله:\n" : "I chose for each person separately:\n") + string.Join("\n", replies);
        if (all.Cards.Count == 0) { all.Kind = "text"; all.Verified = false; }
        else all.Chips.Add(new(ar ? "اعرض غيرهم" : "Show others", ar ? "اعرض غيرهم" : "Show me others"));
        return all;
    }

    /// <summary>"Why these?": what was understood about the person and the reason for each product shown.</summary>
    async Task<R?> ExplainAsync(Ask prior, List<Product> shown, bool ar, CancellationToken ct)
    {
        var texts = GiftVoice.Split(prior.Text) is { Count: > 1 } people ? people : [prior.Text];
        var lines = new List<string>(); var ai = false; var left = shown.ToList();
        foreach (var text in texts)
        {
            if (!GiftPersonality.Describes(text)) continue;
            var person = await personality.ReadAsync(text, ct); var who = GiftVoice.Of(text); ai |= person.AiUsed;
            if (person.Traits.Count == 0) continue;
            var used = new HashSet<string>();
            var reasons = left.Take(texts.Count > 1 ? 2 : MaxContextProducts).Select(p => (Product: p, Why: GiftVoice.Reason(person.Traits, GiftPersonality.Score($"{p.Name} {p.Description} {p.Category.Name}", person.Traits).Signs, who, ar, used))).Where(x => x.Why.Length > 0).ToList();
            left.RemoveAll(p => reasons.Any(x => x.Product == p));
            if (reasons.Count > 0) lines.Add(GiftVoice.Opening(who, person.Traits, ar) + "\n" + string.Join("\n", reasons.Select(x => $"• {Once(x.Product.Name)}: {x.Why}.")));
        }
        if (lines.Count == 0) return null;
        return new R("text", string.Join("\n\n", lines) + (ar ? "\nكل سبب مأخوذ من وصف المنتج نفسه." : "\nEvery reason comes from the product's own description."), true, "Personality") { AiUsed = ai, KeepContext = true };
    }

    static string Once(string name) => GiftVoice.Once(name);

    /// <param name="taken">Products already chosen for someone else in the same message.</param>
    async Task<R> DiscoverAsync(ApplicationUser user, Ask ask, string language, string rid, CancellationToken ct, int show = 3, List<string>? taken = null)
    {
        var ar = language == "ar";
        if (GiftVoice.Split(ask.Text) is { Count: > 1 } people) return await DiscoverEachAsync(user, ask, people, language, rid, ct);
        var categories = await db.Categories.AsNoTracking().Select(c => c.Name).OrderBy(n => n).ToListAsync(ct);
        var gift = GiftRequestRules.Extract(ask.Text, language, categories);
        // What the customer ruled out ("بدون شوكولاتة") is never searched for.
        var f = gift.Wanted;
        var searchText = SearchWords(gift.Exclusions.Count > 0 ? f : ask.Text, gift);
        // Only a category the customer actually named filters; a concept ("بوكس", "ورد") ranks through search instead.
        // "Gifts" is every product here ("gift" also matches it by typo tolerance), so it never filters.
        var named = categories.FirstOrDefault(c => c != "Gifts" && ArabicText.ContainsTerm(f, c));
        // "Find me a gift (under 30 JOD)" says nothing to search for: with a budget list what fits it, otherwise ask.
        var generic = gift.Relationship == null && Generic(f);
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
        var kind = new Dictionary<string, string>(); var ids = results.OfType<JsonObject>().Select(o => o["productId"]!.GetValue<string>()).ToList();
        var total = exec.Data["count"]?.GetValue<int>() ?? ids.Count;
        // Exclusions, allergies and products already shown narrow the same search.
        var narrowed = ask.Avoid.Count > 0 || gift.Allergy || ask.Seen.Count > 0;
        var limits = new GiftPreferences("Just Because", budget ?? 0, null, "Other", [], [], gift.Allergy ? ask.Text : "", language, Exclusions: ask.Avoid);
        async Task<List<SearchHit>> Hits(string words, decimal? max) => (await search.SearchAsync(words, new SearchFilters(named, max), 200, ct)).Hits
            .Where(h => GiftEvidence.Allowed($"{h.Product.Name} {h.Product.Description} {h.Product.Category.Name}", h.Product.Category.Name, limits)).ToList();
        if (narrowed)
        {
            var left = (await Hits(generic ? "" : searchText, budget)).Where(h => !ask.Seen.Contains(h.Product.ClientId)).ToList();
            ids = left.Take(show).Select(h => h.Product.ClientId).ToList(); total = left.Count;
        }
        if (gift.Allergy) r.Notice = (r.Notice == null ? "" : r.Notice + " ") + (ar ? "لا أستطيع تأكيد خلو أي منتج من مسببات الحساسية؛ اسأل المتجر قبل الشراء." : "I can't confirm that any product is allergen-free; please ask the shop before buying.");
        // A described person: the character is read, and the products are ranked by what suits it.
        var person = GiftPersonality.Describes(ask.Text) ? await personality.ReadAsync(ask.Text, ct) : GiftPersonality.Reading.None;
        var asked = ArabicText.Fold(ask.Text); var wish = ask.Seen.Count > 0 ? "" : Wish(asked, ar);
        // A quarrel says something about the moment, not about the person.
        var sorry = Sorry(asked) && GiftPersonality.FromWords(ask.Text).Count == 0;
        if (sorry) person = person with { Traits = [Couples.Contains(GiftVoice.Of(ask.Text).En) ? "romantic" : "caring"], Loves = "" };
        // A birthday has its own products; for an occasion no product mentions, the choice is made by what suits most people.
        var hasOwn = gift.Occasion != null && person.Traits.Count == 0 && (await Hits("", null)).Any(h => GiftEvidence.Matches($"{h.Product.Name} {h.Product.Description}", (gift.Occasion == "Other" ? gift.OccasionOther : gift.Occasion) ?? ""));
        var why = new Dictionary<string, string>(); var aside = ""; var suits = false; var who = GiftVoice.Of(ask.Text); var used = new HashSet<string>();
        var wantsFlowers = gift.Categories.Contains("Flowers") || gift.Interests.Any(i => i.Contains("Flower", StringComparison.OrdinalIgnoreCase)) || GiftLexicon.AnyTerm(f, ["ورد", "ورود", "زهور", "flowers", "roses"]);
        if (person.Traits.Count > 0)
        {
            var close = ids;
            var stock = (await Hits("", budget)).Select(h => h.Product).ToList();
            if (GiftPersonality.Unserved(person, stock.Select(p => $"{p.Name} {p.Description} {p.Category.Name}"), ask.Text))
                aside = ar ? $" ما عنا هدية عن «{person.Loves}» بالتحديد، فاخترت اللي بيليق بالشخصية." : $" We have nothing about \"{person.Loves}\" itself, so I matched the character.";
            else if (GiftPersonality.NoCoffee(person, stock.Select(p => $"{p.Name} {p.Description} {p.Category.Name}")))
                aside = ar ? $" ما في هسا هدية بنكهة القهوة{(budget == null ? "" : " ضمن ميزانيتك")}، فاخترت اللي بيليق بالشخصية." : $" Nothing with a coffee flavour is available{(budget == null ? "" : " within your budget")} now, so I matched the character.";
            if (GiftPersonality.HasCat(ask.Text) && stock.RemoveAll(p => GiftPersonality.HasLily($"{p.Name} {p.Description}")) > 0)
                aside += ar ? " وما حطيت أي منتج فيه زنبق، لأنه سام للقطط." : " I left out lilies because they are poisonous to cats.";
            var fits = GiftPersonality.Rank(stock, person.Traits, gift.Occasion == "Other" ? gift.OccasionOther : gift.Occasion, GiftPersonality.Age(gift.AgeGroup, person.Traits, ask.Text),
                    p => (p.Name, $"{p.Name} {p.Description} {p.Category.Name} {string.Join(' ', GiftRecommendationService.TagsOf(p.ClientJson))}", p.Category.Name),
                    p => GiftPersonality.Tact($"{p.Name} {p.Description}", GiftRecommendationService.PurchasePrice(p), budget, who, person.Traits, wantsFlowers) + 9 * gift.Interests.Count(i => GiftEvidence.Matches($"{p.Name} {p.Description} {p.Category.Name}", i)) + (close.IndexOf(p.ClientId) is >= 0 and var at ? 2 - at * 0.5 : 0)
                         + (gift.Occasion != null && GiftEvidence.Matches($"{p.Name} {p.Description}", gift.Occasion) ? 2 : 0), mix: named == null)
                .Where(x => x.Signs.Count > 0 && !ask.Seen.Contains(x.Item.ClientId) && taken?.Contains(x.Item.ClientId) != true).ToList();
            if (fits.Count > 0 || ask.Seen.Count > 0) { ids = fits.Take(show).Select(x => x.Item.ClientId).ToList(); total = fits.Count; }
            foreach (var x in fits.Take(show)) why[x.Item.ClientId] = GiftVoice.Reason(person.Traits, x.Signs, who, ar, used) is { Length: > 0 } reason ? reason : GiftPersonality.Why(person.Traits, x.Signs, ar);
            r.AiUsed = person.AiUsed; if (person.AiUsed) r.SelectedBy = "Personality";
            r.Data = new JsonObject { ["people"] = new JsonArray(new JsonObject { ["who"] = who.En, ["traits"] = new JsonArray(person.Traits.Select(t => (JsonNode)t).ToArray()), ["loves"] = person.Loves }) };
        }
        // Someone only named ("a gift for my mother"), or described without a clear character ("he loves sleeping"): varied gifts that suit most people, and no claim about them.
        else if (gift.Interests.Count == 0 && gift.Categories.Count == 0 && named == null && (GiftPersonality.Describes(ask.Text) || gift.Relationship != null || gift.Occasion != null && !hasOwn || GiftLexicon.AnyTerm(f, [.. GiftLexicon.NotSure, "ما بعرفه", "ما بعرفها", "ما بعرفهم"])))
        {
            var stock = (await Hits("", budget)).Select(h => h.Product).ToList();
            if (GiftPersonality.Unserved(person, stock.Select(p => $"{p.Name} {p.Description} {p.Category.Name}"), ask.Text))
                aside = ar ? $"ما عنا هدية عن «{person.Loves}» بالتحديد. " : $"We have nothing about \"{person.Loves}\" itself. ";
            if (GiftPersonality.HasCat(ask.Text)) stock.RemoveAll(p => GiftPersonality.HasLily($"{p.Name} {p.Description}"));
            var safe = GiftPersonality.Rank(stock, GiftPersonality.SafeTastes(who), gift.Occasion == "Other" ? gift.OccasionOther : gift.Occasion, GiftPersonality.Age(gift.AgeGroup, [], ask.Text),
                    p => (p.Name, $"{p.Name} {p.Description} {p.Category.Name}", p.Category.Name),
                    p => GiftPersonality.Tact($"{p.Name} {p.Description}", GiftRecommendationService.PurchasePrice(p), budget, who, [], wantsFlowers) + (gift.Occasion != null && GiftEvidence.Matches($"{p.Name} {p.Description}", gift.Occasion) ? 4 : 0))
                .Where(x => !ask.Seen.Contains(x.Item.ClientId) && taken?.Contains(x.Item.ClientId) != true).ToList();
            foreach (var x in safe.Take(show)) if (GiftVoice.Reason(["elegant"], x.Signs, who, ar, used) is { Length: > 0 } reason) kind[x.Item.ClientId] = reason;
            ids = safe.Take(show).Select(x => x.Item.ClientId).ToList(); total = ids.Count; suits = ids.Count > 0; r.AiUsed = person.AiUsed;
        }
        // Only an occasion was named, and some products mention it: those are the answer.
        else if (hasOwn && gift.Interests.Count == 0 && gift.Categories.Count == 0 && named == null)
        {
            var word = (gift.Occasion == "Other" ? gift.OccasionOther : gift.Occasion) ?? "";
            var fit = (await Hits("", budget)).Select(h => h.Product).Where(p => !ask.Seen.Contains(p.ClientId) && taken?.Contains(p.ClientId) != true && GiftEvidence.Matches($"{p.Name} {p.Description}", word)).ToList();
            var own = GiftPersonality.Rank(fit, GiftPersonality.SafeTastes(who), word, GiftPersonality.Age(gift.AgeGroup, [], ask.Text), p => (p.Name, $"{p.Name} {p.Description} {p.Category.Name}", p.Category.Name),
                p => GiftPersonality.Tact($"{p.Name} {p.Description}", GiftRecommendationService.PurchasePrice(p), budget, who, [], wantsFlowers));
            if (own.Count > 0) { ids = own.Take(show).Select(x => x.Item.ClientId).ToList(); total = own.Count; }
        }
        // A gift for someone or for an occasion that no product names still gets the gifts available, and says so.
        var open = false;
        var about = gift.Interests.Count == 0 && gift.Categories.Count == 0 && named == null && !suits && (gift.Occasion != null || gift.Relationship != null || GiftLexicon.AnyTerm(f, GiftWords));
        if (ids.Count == 0 && about && !generic)
        {
            var all = (await Hits("", budget)).Where(h => !ask.Seen.Contains(h.Product.ClientId)).ToList();
            ids = GiftPersonality.Rank(all.Select(h => h.Product), GiftPersonality.MostTastes, gift.Occasion == "Other" ? gift.OccasionOther : gift.Occasion, GiftPersonality.Age(gift.AgeGroup, [], ask.Text),
                    p => (p.Name, $"{p.Name} {p.Description} {p.Category.Name}", p.Category.Name), p => GiftPersonality.Tact($"{p.Name} {p.Description}", GiftRecommendationService.PurchasePrice(p), budget, who, [], wantsFlowers))
                .Take(show).Select(x => x.Item.ClientId).ToList(); total = all.Count; open = ids.Count > 0;
        }
        // A budget carried over from the last request ("45") is not something this message asks for.
        if (ids.Count == 0 && !about && (ask.Seen.Count == 0 && budget == null || !ask.Text.Any(char.IsDigit) && !GiftLexicon.AnyTerm(f, [.. OtherTerms, .. CheaperTerms])) && gift.Interests.Count == 0 && gift.Categories.Count == 0 && !GiftLexicon.AnyTerm(f, ShoppingTerms))
        {
            var menu = Menu(ar);
            var said = ask.Text.Length <= 40 ? Once(ask.Text.Trim()) : null;
            menu.Reply = ar ? (said != null ? $"ما فهمت شو قصدك بـ «{said}» 🙂" : "ما فهمت عليك منيح 🙂") + " احكيلي لمين الهدية وشو بيحب، أو اسألني عن طلبك أو الدفع أو التوصيل."
                            : (said != null ? $"I didn't quite get \"{said}\" 🙂" : "I didn't quite get that 🙂") + " Tell me who the gift is for and what they like, or ask me about your order, payment or delivery.";
            menu.Chips.RemoveAll(c => c.Prompt is "قارن بينهم" or "Compare them" or "بدي مصور" or "I need a photographer" or "شو وضع حجزي؟" or "What's the status of my booking?");
            menu.Kind = "clarify"; menu.Lost = true;
            return menu;
        }
        // A box sold empty "for presenting" a gift is offered only to someone who asks for a box.
        if (why.Count == 0 && !suits && !open && ids.Count > 0 && !GiftLexicon.AnyTerm(f, BoxTerms) && await db.Products.AnyAsync(p => ids.Contains(p.ClientId) && p.Description != null && p.Description.Contains("for presenting"), ct))
        {
            var filled = (await Hits(generic ? "" : searchText, budget)).Where(h => !ask.Seen.Contains(h.Product.ClientId) && h.Product.Description?.Contains("for presenting", StringComparison.OrdinalIgnoreCase) != true).ToList();
            if (filled.Count > 0) { ids = filled.Take(show).Select(h => h.Product.ClientId).ToList(); total = filled.Count; }
        }
        ids = ids.Where(id => taken?.Contains(id) != true).Take(show).ToList();
        r.Cards = await CardsAsync(ids, f, ask.Below == null ? budget : null, named, exec.Data["mode"]?.GetValue<string>() == "hybrid" && !open, ct);
        r.Cards = r.Cards.Select(c => why.TryGetValue(c.ProductId, out var w) || kind.TryGetValue(c.ProductId, out w) ? c with { Why = w + "." } : c).ToList();
        if (!semantic && why.Count == 0 && !suits) r.Notice = (r.Notice == null ? "" : r.Notice + " ") + (ar ? "بحث بالكلمات فقط (البحث الذكي غير متاح حاليًا)." : "Keyword search only (smart search is unavailable right now).");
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
                    r.Reply += ar ? $" أقرب خيار متاح: {Once(h.Product.Name)} بسعر {h.Price:0.##} دينار. هل تريد رفع الميزانية؟" : $" The closest available option is {Once(h.Product.Name)} at {h.Price:0.##} JOD. Would you like to raise your budget?";
                }
            }
            r.Chips.Add(new(ar ? "اكتشف الهدايا" : "Open Smart Gift Finder", ar ? "بدي هدية" : "Find me a gift"));
            r.Links.Add(new(ar ? "مساعد الهدايا الذكي" : "Smart Gift Finder", "customer-ai-recommendation.html"));
            return r;
        }
        // Close in meaning only: "balloons" must not be answered with "I found 3 products".
        var unnamed = why.Count == 0 && !suits && !open && !generic && named == null && gift.Occasion == null && gift.Relationship == null && gift.Interests.Count == 0 && gift.Categories.Count == 0 && ask.Seen.Count == 0 && (await Hits(searchText, budget)).Take(3).All(h => h.Keyword < 0.34);
        var limit = ask.Below != null ? (ar ? $" أرخص من {ask.Below:0.##} دينار" : $" cheaper than {ask.Below:0.##} JOD") : budget != null ? (ar ? $" بسعر {budget:0.##} دينار أو أقل" : $" at {budget:0.##} JOD or less") : "";
        // "For your sister, who loves flowers": said back only when the customer said it.
        var loves = gift.Interests.Count == 1 && GiftLexicon.AnyTerm(f, ["بتحب", "بيحب", "loves", "likes"]) ? gift.Interests[0] : null;
        var forWhom = who.Ar.Length < 2 ? "" : ar ? $"{GiftVoice.For(who, true)}{(loves == null ? "" : $" اللي {(who.Gender == 'f' ? "بتحب" : "بيحب")} {(loves == "Flowers" ? "الورد" : GiftEvidence.Arabic(loves))}")}، " : $"For your {who.En}{(loves == null ? "" : $", who loves {loves.ToLowerInvariant()}")}: ";
        r.Reply = why.Count > 0 ? (ar
                ? $"{GiftVoice.Opening(who, person.Traits, true)}{aside}{FirstPick(r.Cards, ask.Seen.Count > 0, true)}{Money(budget, ask.Below, r.Cards.Count, true)}"
                : $"{GiftVoice.Opening(who, person.Traits, false)}{aside}{FirstPick(r.Cards, ask.Seen.Count > 0, false)}{Money(budget, ask.Below, r.Cards.Count, false)}")
            : suits ? aside + (ar ? $"هاي هدايا بتناسب أغلب الأذواق.{FirstPick(r.Cards, ask.Seen.Count > 0, true)}{Money(budget, ask.Below, r.Cards.Count, true, false)}\nاحكيلي أكثر عن طبع الشخص أو شو بيحب، وبختارلك أدق."
                : $"These gifts suit most tastes.{FirstPick(r.Cards, ask.Seen.Count > 0, false)}{Money(budget, ask.Below, r.Cards.Count, false, false)}\nTell me more about this person's character and I can choose better.")
            : open ? (ar ? $"ما في منتج مكتوب عليه هالطلب بالتحديد، بس هاي هدايا بتناسب أغلب الأذواق{limit}، ومتوفرة هسا:"
                : $"No product mentions this request exactly, so these are available gifts{limit}. Prices and availability are live from the store:")
            : unnamed ? (ar ? $"ما لقيت إشي بهالاسم بالمتجر هسا. هاي أقرب خيارات{limit}، إذا بتناسبك:" : $"I couldn't find anything by that name in the store right now. These are the nearest options{limit}, in case they suit:")
            : ar
            ? $"{forWhom}وجدت {ArabicCount(total, "منتجًا واحدًا", "منتجين", "منتجات", "منتجًا")}{limit}. هاي أنسبها؛ الأسعار والتوفر من المتجر الآن:"
            : $"{forWhom}I found {total} product{(total == 1 ? "" : "s")}{limit}. Here are the closest matches — prices and availability are live from the store:";
        if (sorry && why.Count > 0) r.Reply = (ar ? "للمصالحة بيليق إشي رقيق ومن القلب." : "To make up, something gentle and from the heart works best.") + r.Reply[GiftVoice.Opening(who, person.Traits, ar).Length..];
        r.Reply = wish + r.Reply;
        if (r.Cards.Count > 1) r.Chips.Add(new(ar ? "قارن أول اثنين" : "Compare the first two", ar ? "قارن بين الأول والتاني" : "Compare the first and second"));
        if (r.Cards.Count > 1) r.Chips.Add(new(ar ? "الأرخص؟" : "Which is cheapest?", ar ? "شو الأرخص؟" : "Which one is the cheapest?"));
        if (why.Count > 0) r.Chips.Add(new(ar ? "ليش اخترتهم؟" : "Why these?", ar ? "ليش اخترتهم؟" : "Why these?"));
        if (total > r.Cards.Count) r.Chips.Add(new(ar ? "اعرض غيرهم" : "Show others", ar ? "اعرض غيرهم" : "Show me others"));
        if (total > r.Cards.Count && !narrowed && !open && why.Count == 0) r.Links.Add(new(ar ? "عرض كل النتائج" : "See all results", "customer-search-results.html?q=" + Uri.EscapeDataString(searchText)));
        return r;
    }

    static string FirstPick(List<AssistantCard> cards, bool more, bool ar) => more ? (ar ? "\nهاي أفكار ثانية بنفس الروح." : "\nHere are other ideas in the same spirit.")
        : cards.Count == 1 ? (ar ? $"\nاختياري: «{cards[0].Name}»." : $"\nMy pick: {cards[0].Name}.")
        : ar ? $"\nاختياري الأول: «{cards[0].Name}»، ومعه {(cards.Count switch { 2 => "خيار ثاني", 3 => "خيارين", var n => n - 1 + " خيارات" })} بنفس الروح."
             : $"\nMy first pick is {cards[0].Name}, with {(cards.Count switch { 2 => "one", 3 => "two", var n => (n - 1).ToString() })} more in the same spirit.";

    static string Money(decimal? budget, decimal? below, int count, bool ar, bool invite = true) => below != null ? (ar ? $" {(count == 1 ? "سعره أقل" : "كلها أرخص")} من {below:0.##} دينار." : $" {(count == 1 ? "It costs" : "All cost")} less than {below:0.##} JOD.")
        : budget != null ? (ar ? $" {(count == 1 ? "ضمن" : "كلها ضمن")} ميزانيتك ({budget:0.##} دينار)، ومتوفرة هسا." : $" {(count == 1 ? "It is" : "All are")} within your {budget:0.##} JOD and in stock now.")
        : ar ? invite ? " متوفرة هسا، وإذا عندك ميزانية معينة احكيلي." : " متوفرة هسا." : invite ? " In stock now. Tell me your budget if you have one." : " In stock now.";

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
        // "She is quiet and likes simple things" after a gift request describes the same person.
        if (gift.Relationship == null && gift.Occasion == null && ServiceNeed(f) == null && (GiftPersonality.FromWords(text).Count > 0 || GiftPersonality.Describes(text)) && !GiftLexicon.AnyTerm(f, [.. GiftWords, .. PreferTerms, .. CheaperTerms, .. OtherTerms]))
            return prior with { Text = GiftRequestInterpreter.Clean(prior.Text + ". " + text), Budget = budget ?? prior.Budget, Avoid = avoid, Seen = [] };
        // Only the occasion, after a request that had none: the same person, chosen again for it.
        if (gift.Occasion != null && gift.Relationship == null && gift.Interests.Count == 0 && gift.Categories.Count == 0 && ServiceNeed(f) == null && f.Split(' ').Length <= 4 && !GiftLexicon.AnyTerm(f, [.. GiftWords, .. PreferTerms])
            && GiftRequestRules.Extract(prior.Text, language, []) is { Occasion: null, Relationship: not null })
            return prior with { Text = GiftRequestInterpreter.Clean(prior.Text + ". " + text), Budget = budget ?? prior.Budget, Avoid = avoid, Seen = [] };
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
    static string? ServiceNeed(string f) => GiftLexicon.AnyTerm(f, GiftWords) || HasJob(f) ? null : ServiceTerms.FirstOrDefault(x => GiftLexicon.AnyTerm(f, x.Terms)).Type;

    /// <summary>"أختي مصورة" and "my sister is a photographer" describe the person; "بدي مصور لأختي" asks for one.</summary>
    static bool HasJob(string f) => GiftLexicon.Relationships.SelectMany(r => r.Terms).Any(t => ServiceTerms.SelectMany(x => x.Terms)
        .Any(job => (" " + f + " ").Contains($" {ArabicText.Fold(t)} {ArabicText.Fold(job)} ", StringComparison.Ordinal) || (" " + f + " ").Contains($" {ArabicText.Fold(t)} is a {ArabicText.Fold(job)} ", StringComparison.Ordinal)));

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
            cards.Add(new(p.ClientId, Once(p.Name), p.Category.Name, ProductLookup.Shop(p), decimal.Round(price, 2), label, available, p.Variants.Count > 0,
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
                    r.Reply = (ar ? "هاي آخر طلباتك، الأحدث أول:\n\n" : "Your latest orders, newest first:\n\n") + r.Reply;
                // Details links: the page id of the customer's OWN orders only (tool output stays minimised).
                var onums = orders.Select(o => o.Str("orderNumber")).Where(n => n != null).ToList();
                var oids = await db.Orders.AsNoTracking().Where(o => o.CustomerId == user.Id && onums.Contains(o.OrderNumber)).Select(o => new { o.OrderNumber, o.ClientId }).ToListAsync(ct);
                // One button per order, numbered like the list above.
                foreach (var o in oids.OrderBy(o => onums.IndexOf(o.OrderNumber)))
                    r.Links.Add(new((ar ? "تفاصيل الطلب" : "Order details") + (onums.Count > 1 ? " " + (onums.IndexOf(o.OrderNumber) + 1) : ""), "customer-order-details.html?id=" + Uri.EscapeDataString(o.ClientId)));
                break;
            case GetCustomerBookingStatusTool.ToolName:
                r.Kind = "bookings";
                var bookings = (x.Data["bookings"] as JsonArray ?? []).OfType<JsonObject>().ToList();
                if (x.Data["requested"] == null && bookings.Count > 1)
                    r.Reply = (ar ? "هاي حجوزاتك:\n\n" : "Your bookings:\n\n") + r.Reply;
                var bnums = bookings.Select(b => b.Str("bookingNumber")).Where(n => n != null).ToList();
                var bids = await db.Bookings.AsNoTracking().Where(b => b.CustomerId == user.Id && bnums.Contains(b.BookingNumber)).Select(b => new { b.BookingNumber, b.ClientId }).ToListAsync(ct);
                foreach (var b in bids.OrderBy(b => bnums.IndexOf(b.BookingNumber)))
                    r.Links.Add(new((ar ? "تفاصيل الحجز" : "Booking details") + (bnums.Count > 1 ? " " + (bnums.IndexOf(b.BookingNumber) + 1) : ""), "customer-booking-details.html?id=" + Uri.EscapeDataString(b.ClientId)));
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

    static readonly string[] GreetingTerms = ["هاي", "هلو", "hi", "hello", "hey", "helo", "hallo", "hola", "hiya", "heya", "howdy", "yo", "good morning", "good evening", "هالو", "مراحب", "اهلين", "اهلاين", "سلامات", "السلام", "وعليكم السلام", "صباحو", "مسا الخير", "مرحبا", "مرحبتين", "اهلا", "هلا", "السلام عليكم", "صباح الخير", "مساء الخير"];
    static readonly HashSet<string> GenericWords = new[] { "find", "me", "a", "an", "the", "i", "want", "need", "buy", "get", "gift", "gifts", "present", "something", "nice", "good", "for", "help", "choose", "please", "under", "below", "less", "than", "jd", "jod", "dinar", "dinars", "dollar", "dollars", "usd", "product", "products", "some", "show", "in", "budget", "of",
        "but", "with", "no", "بس", "لكن", "بحدود", "حدود", "ميزانية", "ميزانيتي", "خليها", "make", "it", "my", "is", "maximum", "max", "around", "about", "up", "to",
        "بدي", "اريد", "ابغى", "هدية", "هدايا", "حلوة", "حلو", "مرتبة", "ساعدني", "اختار", "منتج", "منتجات", "تحت", "اقل", "من", "دينار", "دنانير", "دولار", "اشي", "شي", "لو", "سمحت", "ابحث", "لي", "عن", "ب", "على" }.Select(ArabicText.Fold).ToHashSet();
    static readonly string[] MenuTerms = ["what can you do", "help me use", "how do you work", "شو بتقدر", "شو بتعمل", "ساعدني استخدم", "ساعدني باستخدام", "كيف استخدم"];
    static readonly string[] ReturnTerms = ["ارجع", "برجع", "ارجعه", "ارجعها", "برجعه", "برجعها", "ترجيع", "ترجيعه"];
    static readonly string[] DeliveryTerms = ["delivery", "shipping", "توصيل", "شحن"];
    static readonly string[] FeeTerms = ["fee", "fees", "cost", "costs", "charge", "charges", "price", "how much", "free", "رسوم", "كم", "قديش", "سعر", "تكلفة", "اجرة", "مجاني", "بكم"];
    static readonly string[] DamagedTerms = ["damaged", "broken", "defective", "faulty", "wrong item", "wrong product", "خربان", "خربانة", "مكسور", "مكسورة", "تالف", "تالفة", "معطوب", "معطوبة", "ذبلان", "ذبلانة", "خايس", "مش طازة", "ناقص", "ناقصة", "wilted", "missing item", "not fresh"];
    static readonly string[] ReceivedTerms = ["order", "orders", "item", "product", "package", "received", "arrived", "delivered", "طلب", "طلبي", "طلبية", "طلبيتي", "منتج", "وصل", "وصلني", "وصلت", "وصلتني"];
    static readonly string[] JoinTerms = ["become", "join as", "register as", "register my", "sign up as", "apply as", "open a shop", "open a store", "open my shop", "open my store", "بصير", "اصير", "اسجل", "بسجل", "تسجيل", "انضم", "بنضم", "الانضمام", "افتح متجر", "افتح محل", "بفتح متجر"];
    static readonly string[] ProviderTerms = ["provider", "service provider", "seller", "vendor", "partner", "shop", "shop owner", "store", "coordinator", "photographer",
        "مقدم خدمة", "مقدمة خدمة", "مقدم خدمات", "مزود خدمة", "بائع", "بائعة", "تاجر", "شريك", "متجر", "متجري", "محل", "محلي", "منسق", "منسقة", "مصور", "مصورة"];
    static readonly string[] SellTerms = ["sell my", "sell on", "to sell", "can i sell", "offer my services", "ابيع", "اعرض منتجاتي", "اعرض خدماتي"];
    static readonly string[] NotJoiningTerms = ["gift", "gifts", "present", "book", "booking", "order", "هدية", "هدايا", "حجز", "احجز", "طلبي"];
    static readonly string[] RefundTerms = ["refund", "money back", "return policy", "return it", "return an", "return my order", "استرجاع", "استرداد", "ارجاع", "رجعولي", "بدي مصاريي", "ترجع المصاري", "بترجعوا المصاري", "ترجعولي", "مرتجع", .. ReturnTerms];
    static readonly string[] CancelTerms = ["cancel", "cancellation", "الغي", "الغاء", "الغيه", "بدي الغي", "كنسل", "انسل"];
    static readonly string[] SupportTerms = ["policy", "how do i", "how can i", "how to", "reschedule", "contact", "support", "payment method", "help center", "account", "password",
        "سياسة", "كيف", "تواصل", "الدعم", "تأجيل", "اأجل", "اغير موعد", "طريقة الدفع", "حسابي", "كلمة السر", "مساعدة"];
    static readonly string[] ShoppingTerms = ["gift", "buy", "price", "cheap", "recommend", "suggest", "product", "هدية", "هديه", "سعر", "ارخص", "اقترح", "منتج", "بدي"];
    static readonly string[] CompareTerms = ["compare", "comparison", "difference between", "which is better", "vs", "versus", "قارن", "مقارنة", "الفرق بين", "الفرق بينهم", "الفرق بينها", "فرق بينهم", "شو بيفرقوا", "the difference", "differences", "ايهما", "مين احسن", "اي واحد احسن", "اشي احسن"];
    const int MaxSeen = 24;
    static readonly string[] GiftWords = ["gift", "gifts", "present", "product", "products", "هدية", "هدايا", "منتج", "منتجات"];
    static readonly string[] BuyTerms = ["buy", "purchase", "add to cart", "اشتري", "اشتريلي", "اشتريه", "اشتريها", "اشتريهم", "اطلبلي"];
    static readonly string[] OrderForMeTerms = ["for me", "add to cart", "purchase", "checkout", "pay", "اشتريلي", "اطلبلي", "ادفع", "ادفعي"];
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
    static readonly string[] WhyTerms = ["why these", "why this", "why that", "why did you", "why them", "explain your choice", "ليش هاي", "ليش هاد", "ليش هدول", "ليش هذول", "ليش اخترت", "ليش اخترتهم", "ليش اخترتي", "ليش اقترحت", "ليش اختيارك", "لماذا اخترت", "على اي اساس", "على شو اعتمدت"];
    static readonly string[] BoxTerms = ["box", "boxes", "بوكس", "بوكسات", "علبة", "صندوق"];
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
        ["cancel"] = ["الغي", "الغاء", "كنسل"], ["refund"] = ["استرجاع", "استرداد", "ارجاع", "مصاري", .. ReturnTerms], ["track"] = ["وين", "تتبع", "اتتبع"],
        ["booking"] = ["حجز", "حجزي"], ["reschedule"] = ["تأجيل", "اأجل", "موعد"], ["payment"] = ["دفع", "الدفع", "بطاقة"], ["account"] = ["حسابي", "حساب"],
        ["reminder"] = ["تذكير", "تذكيرات", "يذكرني"], ["subscription"] = ["اشتراك", "اشتراكي", "اشترك"], ["order"] = ["طلب", "طلبي", "طلبيتي", "طلباتي", "الطلب", "اوردر"],
    };

    static bool HasArabic(string s) => s.Any(ch => ch is >= '\u0600' and <= '\u06FF');

    [GeneratedRegex(@"(?<!\p{L})(?:buy|[أا]شتري)(?!\p{L})", RegexOptions.IgnoreCase)] private static partial Regex BuyWord();
    [GeneratedRegex(@"\b(?:EV|BK)-\w+", RegexOptions.IgnoreCase)] private static partial Regex OrderNumber();
    [GeneratedRegex("^prd_[A-Za-z0-9-]{3,64}$")] private static partial Regex ProductId();
}
