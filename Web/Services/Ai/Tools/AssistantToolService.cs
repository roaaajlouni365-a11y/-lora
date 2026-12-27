using System.Diagnostics;
using System.Globalization;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Ai.Tools;

/// <summary>Request from the customer: free text, site language and, optionally, the product page they are on.</summary>
public sealed record AssistantToolInput(string? Text, string? Language, string? ProductId = null);

public sealed class AssistantToolException(string message, int status = 400) : Exception(message)
{
    public int Status { get; } = status;
}

/// <summary>The model's proposal (contract assistant-tool-request/1). Untrusted until checked by <see cref="AssistantToolService.Merge"/>.</summary>
public sealed record ToolProposal(string Action, string? Tool, ToolProposalArgs Args, List<string> Missing);

public sealed record ToolProposalArgs(string? SearchText, string? Category, decimal? MaxPrice, string? Product, string? ProductName, string? OrderNumber, string? BookingNumber)
{
    public static readonly ToolProposalArgs None = new(null, null, null, null, null, null, null);
}

/// <summary>What the backend decided to do. <see cref="Source"/>: "Rules", "AI" or "AI+Rules".</summary>
public sealed record ToolDecision(string Action, string? Tool, ToolProposalArgs Args, List<string> Missing, string Source,
    List<string> Rejected, List<string> Conflicts);

/// <summary>Verified answer for the browser. <see cref="Reply"/> is written by the backend from verified tool data
/// (never by the model); <see cref="AiUsed"/> only says whether a validated model proposal contributed to the choice.</summary>
public sealed record AssistantToolResponse(string Action, string? Tool, string Status, string Reply, JsonObject? Data,
    string SelectedBy, bool AiUsed, string ResponseSource, string? Notice, IReadOnlyList<string> Missing, string? Contract, string RequestId, long DurationMs);

/// <summary>Controlled function calling: deterministic routing + validated model proposal → backend dispatcher → verified
/// data → deterministic reply. One tool per request; no loops, no follow-up calls, no autonomous steps.</summary>
public sealed partial class AssistantToolService(IAiService ai, AiToolRegistry registry, AiToolDispatcher dispatcher, AppDbContext db,
    AiMetrics metrics, ILogger<AssistantToolService> log)
{
    public const string Feature = AiFeatures.AssistantTools;
    public const string ContractName = "assistant-tool-request";
    public const int MaxTextLength = 500;
    public static readonly string[] Actions = ["call_tool", "clarify", "no_action", "unsupported"];
    public static readonly string[] MissingKinds = ["product", "order_number", "booking_number", "search_terms"];
    static readonly string[] ProductTools = [GetProductDetailsTool.ToolName, CheckProductAvailabilityTool.ToolName, GetProductPriceTool.ToolName];

    // ---------- contract ----------

    public static JsonObject Schema(IReadOnlyCollection<string> tools, IReadOnlyCollection<string> categories) => AiSchema.Object(AiSchema.Props(
        ("action", AiSchema.Enum(Actions)),
        ("tool", AiSchema.Enum(tools, nullable: true)),
        ("arguments", AiSchema.Object(AiSchema.Props(
            ("searchText", AiSchema.String(60, nullable: true, minLength: 1)),
            ("category", AiSchema.Enum(categories, nullable: true)),
            ("maxPrice", AiSchema.Number(1, 100_000, nullable: true)),
            ("product", AiSchema.Enum(["current", "named"], nullable: true)),
            ("productName", AiSchema.String(80, nullable: true, minLength: 1)),
            ("orderNumber", AiSchema.String(40, nullable: true, minLength: 3)),
            ("bookingNumber", AiSchema.String(40, nullable: true, minLength: 3))))),
        ("missing", AiSchema.Array(AiSchema.Enum(MissingKinds), 4, unique: true))));

    public static AiContract<ToolProposal> Contract(IReadOnlyCollection<string> tools, IReadOnlyCollection<string> categories) => new(ContractName, 1,
        Schema(tools, categories),
        json =>
        {
            var a = json["arguments"]!.AsObject();
            return new ToolProposal(AiJson.Str(json["action"])!, AiJson.Str(json["tool"]),
                new(AiJson.Str(a["searchText"]), AiJson.Str(a["category"]), AiJson.Dec(a["maxPrice"]), AiJson.Str(a["product"]),
                    AiJson.Str(a["productName"]), AiJson.Str(a["orderNumber"]), AiJson.Str(a["bookingNumber"])),
                AiJson.Strings(json["missing"]));
        },
        (p, check) =>
        {
            if (p.Action == "call_tool" && p.Tool == null) check.Reject("call_tool without a tool");
            if (p.Action != "call_tool" && p.Tool != null) check.Warn($"tool {p.Tool} ignored for action {p.Action}");
            return p.Action != "call_tool" && p.Tool != null ? p with { Tool = null } : p;
        },
        maxResponseCharacters: 2000);

    // ---------- entry point ----------

    public async Task<AssistantToolResponse> HandleAsync(ApplicationUser user, AssistantToolInput input, CancellationToken ct)
    {
        var language = input.Language == "ar" ? "ar" : "en";
        var ar = language == "ar";
        if (user.AppRole != AppRoles.Customer || !SyncHelpers.ActiveApproved(user))
            throw new AssistantToolException(ar ? "هذه الخدمة متاحة لحسابات العملاء فقط." : "This assistant is available to customer accounts only.", 403);
        if ((input.Text?.Length ?? 0) > MaxTextLength) throw new AssistantToolException(ar ? $"السؤال طويل جدًا (الحد {MaxTextLength} حرف)." : $"The question is too long (maximum {MaxTextLength} characters).");
        var text = GiftRequestInterpreter.Clean(input.Text);
        if (text.Length < 2) throw new AssistantToolException(ar ? "اكتب سؤالك." : "Please type your question.");

        IDisposable lease;
        try { lease = ai.BeginUserRequest(Feature, user.Id); }
        catch (AiRequestRejectedException ex) when (ex.Status == 409) { throw new AssistantToolException(ar ? "سؤالك السابق قيد المعالجة. يرجى الانتظار." : "Your previous question is still being answered. Please wait.", 409); }
        catch (AiRequestRejectedException) { throw new AssistantToolException(ar ? "أرسلت أسئلة كثيرة خلال وقت قصير. حاول مرة أخرى بعد بضع دقائق." : "You've asked a lot of questions in a short time. Please try again in a few minutes.", 429); }
        using var _ = lease;
        return (await HandleCoreAsync(user, text, language, input.ProductId, ct)).Response;
    }

    public sealed record Trace(AssistantToolResponse Response, ToolDecision Rules, ToolProposal? Model, AiResult<AiParsed<ToolProposal>>? Ai, ToolDecision Final, AiToolExecution? Execution);

    /// <summary>The whole flow without the per-user guard (tests and internal callers holding their own guard).</summary>
    public async Task<Trace> HandleCoreAsync(ApplicationUser user, string text, string language, string? productId, CancellationToken ct, bool useModel = true)
    {
        var sw = Stopwatch.StartNew();
        var requestId = Guid.NewGuid().ToString("N")[..12];
        text = GiftRequestInterpreter.Clean(text);
        var categories = await db.Categories.AsNoTracking().Select(c => c.Name).OrderBy(n => n).ToListAsync(ct);
        var current = await CurrentProductAsync(productId, ct);
        var names = await VisibleProductNamesAsync(ct);
        var context = new AiToolContext(user, language, requestId, current);

        var rules = Route(text, language, categories, names, current != null);

        AiResult<AiParsed<ToolProposal>>? answer = null;
        if (useModel && ai.IsFeatureEnabled(Feature))
        {
            var request = new AiRequest(Feature, Prompts.AssistantToolPrompt.Instruction, new JsonObject
            {
                ["question"] = text, ["currentProduct"] = current != null,
                ["knownCategories"] = new JsonArray(categories.Select(c => (JsonNode)c!).ToArray())
            }) { RequestId = requestId };
            answer = await ai.GenerateAsync(request, Contract(registry.Names, categories), ct);
            if (!answer.Success) { metrics.RecordFallback(Feature); log.LogWarning("Assistant tool routing used rules only ({Failure}, request {RequestId})", answer.Failure, requestId); }
        }
        var model = answer is { Success: true } ? answer.Value!.Value : null;
        var decision = Merge(text, language, rules, model, categories, current != null);

        AiToolExecution? execution = null;
        if (decision.Action == "call_tool" && decision.Tool != null)
            execution = await dispatcher.DispatchAsync(new AiToolCall(decision.Tool, Arguments(decision.Tool, decision.Args), decision.Source), context, ct);

        var aiUsed = model != null && decision.Source.StartsWith("AI", StringComparison.Ordinal);
        var notice = answer is { Success: false }
            ? (language == "ar" ? "تمت الإجابة بدون الذكاء الاصطناعي (قواعد ثابتة)." : "Answered without AI (fixed rules).")
            : null;
        var response = new AssistantToolResponse(decision.Action, execution?.Tool ?? decision.Tool, execution?.Status.ToString() ?? decision.Action,
            Reply(decision, execution, language), execution?.Status == AiToolStatus.Ok ? execution.Data : execution?.Data is { } d && execution.Status == AiToolStatus.NeedsClarification ? d : null,
            decision.Source, aiUsed, "Deterministic", notice, decision.Missing, aiUsed ? answer!.Value!.Contract : null, requestId, sw.ElapsedMilliseconds);
        log.LogInformation("Assistant tools: request {RequestId} action {Action} tool {Tool} by {Source} (model {ModelOutcome}), rejected {Rejected}, conflicts {Conflicts}, {Ms} ms",
            requestId, decision.Action, decision.Tool, decision.Source, answer == null ? "off" : answer.Success ? "valid" : answer.Failure.ToString(),
            decision.Rejected.Count, decision.Conflicts.Count, sw.ElapsedMilliseconds);
        return new(response, rules, model, answer, decision, execution);
    }

    internal async Task<string?> CurrentProductAsync(string? productId, CancellationToken ct)
    {
        if (productId == null || !ProductIdPattern().IsMatch(productId)) return null;
        var p = await db.Products.AsNoTracking().Include(x => x.ShopOwner).FirstOrDefaultAsync(x => x.ClientId == productId, ct);
        return p != null && ProductProjector.CatalogueVisible(p) ? p.ClientId : null;
    }

    internal async Task<List<string>> VisibleProductNamesAsync(CancellationToken ct) =>
        (await db.Products.AsNoTracking().Include(p => p.ShopOwner).Where(p => p.ArchivedAt == null).OrderBy(p => p.Id).Take(2000).ToListAsync(ct))
            .Where(ProductProjector.CatalogueVisible).Select(p => p.Name.Trim()).Where(n => n.Length >= 3).Distinct().ToList();

    // ---------- deterministic routing ----------

    static readonly string[] UnsupportedTerms = ["cancel", "refund", "delete", "remove my", "drop table", "truncate", "update my", "change my", "edit my",
        "buy", "purchase", "pay for", "pay now", "checkout", "place an order", "add to cart", "sql", "select *", "shell", "powershell", "cmd", "command", "execute", "exec",
        "الغي", "ألغي", "إلغاء", "الغاء", "لغي", "استرجاع", "استرداد", "رجعلي", "احذف", "امسح", "ادفع", "اشتري", "اشتريلي", "اشتريه", "اشتريها", "اشتريهم", "اطلبلي", "ضيف للسلة", "اضف للسلة", "عدل", "نفذ", "شغل امر"];
    static readonly string[] OrderTerms = ["order", "orders", "my order", "delivery", "shipment", "طلبي", "طلبيتي", "طلبية", "طلباتي", "الطلب", "طلب", "اوردر", "اوردري", "توصيل", "الشحنة"];
    static readonly string[] BookingTerms = ["booking", "bookings", "reservation", "reservations", "booked", "appointment", "حجز", "حجزي", "حجوزات", "حجوزاتي", "موعد", "موعدي"];
    static readonly string[] PriceTerms = ["price", "prices", "cost", "how much", "سعر", "سعره", "سعرها", "بكم", "قديش", "قديه", "قداش", "ثمن", "ثمنه"];
    static readonly string[] AvailabilityTerms = ["available", "availability", "in stock", "stock", "متوفر", "متوفرة", "متوفره", "متاح", "متاحة", "موجود", "موجودة"];
    static readonly string[] DetailTerms = ["details", "detail", "describe", "tell me about", "information about", "info about", "تفاصيل", "معلومات", "وصف", "احكيلي عن"];

    /// <summary>Conservative rules: a tool is chosen only from explicit words in the question; references and product names
    /// are taken only when written there. Returns no_action when nothing is recognised.</summary>
    public static ToolDecision Route(string text, string language, IReadOnlyCollection<string> categories, IReadOnlyCollection<string> productNames, bool hasCurrent)
    {
        var f = ArabicText.Fold(text);
        bool Any(string[] terms) => GiftLexicon.AnyTerm(f, terms);
        var orderRef = CustomerRefs.Order().Match(text) is { Success: true } om ? om.Value : null;
        var bookingRef = CustomerRefs.Booking().Match(text) is { Success: true } bm ? bm.Value : null;
        var rules = GiftRequestRules.Extract(text, language, categories);
        var category = categories.FirstOrDefault(c => ArabicText.ContainsTerm(f, c))
            ?? GiftLexicon.Topics.Where(t => t.Category != null && categories.Contains(t.Category) && GiftLexicon.Mentions(f, t)).Select(t => t.Category).FirstOrDefault();
        var maxPrice = rules.ForeignCurrency == null ? rules.Budget : null;
        var named = productNames.Where(n => ArabicText.ContainsTerm(f, n)).OrderByDescending(n => n.Length).FirstOrDefault();
        var conflicts = new List<string>();
        if (rules.ForeignCurrency != null) conflicts.Add($"currency {rules.ForeignCurrency}: prices are in JOD");
        ToolDecision Call(string tool, ToolProposalArgs args) => new("call_tool", tool, args, [], "Rules", [], conflicts);
        ToolDecision Clarify(string missing) => new("clarify", null, ToolProposalArgs.None, [missing], "Rules", [], conflicts);

        if (Any(UnsupportedTerms)) return new("unsupported", null, ToolProposalArgs.None, [], "Rules", [], conflicts);
        if (bookingRef != null || Any(BookingTerms)) return Call(GetCustomerBookingStatusTool.ToolName, ToolProposalArgs.None with { BookingNumber = bookingRef });
        if (orderRef != null || (Any(OrderTerms) && named == null && category == null))
            return Call(GetCustomerOrderStatusTool.ToolName, ToolProposalArgs.None with { OrderNumber = orderRef });

        bool price = Any(PriceTerms), stock = Any(AvailabilityTerms), details = Any(DetailTerms);
        var asks = (price ? 1 : 0) + (stock ? 1 : 0) + (details ? 1 : 0);
        var productTool = asks > 1 || details ? GetProductDetailsTool.ToolName : price ? GetProductPriceTool.ToolName : CheckProductAvailabilityTool.ToolName;
        if (named != null) return Call(asks == 0 ? GetProductDetailsTool.ToolName : productTool, ToolProposalArgs.None with { Product = "named", ProductName = named });
        if (category != null || maxPrice != null) return Call(SearchProductsTool.ToolName, ToolProposalArgs.None with { Category = category, MaxPrice = maxPrice });
        if (asks > 0)
        {
            // "How much is it?" on a product page means that product; without a page the product is asked for, never guessed.
            if (hasCurrent) return Call(productTool, ToolProposalArgs.None with { Product = "current" });
            return Clarify("product");
        }
        return new("no_action", null, ToolProposalArgs.None, [], "Rules", [], conflicts);
    }

    // ---------- merge: rules first, model only where the question supports it ----------

    /// <summary>Checks every model value against the question (evidence) and combines it with the rules. Rules win on
    /// conflict; a model reference, name, category or price that the question does not contain is rejected; an unsupported
    /// request can never be turned into a tool call by the model.</summary>
    public static ToolDecision Merge(string text, string language, ToolDecision rules, ToolProposal? model, IReadOnlyCollection<string> categories, bool hasCurrent)
    {
        if (model == null) return rules;
        var f = ArabicText.Fold(text);
        var rejected = new List<string>(); var conflicts = new List<string>(rules.Conflicts);
        var numbers = GiftRequestRules.Extract(text, language, categories);
        var a = model.Args;

        string? Keep(string? value, bool ok, string what) { if (value == null) return null; if (ok) return value; rejected.Add($"{what} not in the question"); return null; }
        var order = Keep(a.OrderNumber, a.OrderNumber != null && CustomerRefs.Order().IsMatch(a.OrderNumber) && text.Contains(a.OrderNumber, StringComparison.OrdinalIgnoreCase), "order number");
        var booking = Keep(a.BookingNumber, a.BookingNumber != null && CustomerRefs.Booking().IsMatch(a.BookingNumber) && text.Contains(a.BookingNumber, StringComparison.OrdinalIgnoreCase), "booking number");
        var name = Keep(a.ProductName, a.ProductName != null && ArabicText.ContainsTerm(f, a.ProductName), "product name");
        var search = Keep(a.SearchText, a.SearchText != null && ArabicText.ContainsTerm(f, a.SearchText), "search text");
        var category = Keep(a.Category, a.Category != null && (ArabicText.ContainsTerm(f, a.Category)
            || GiftLexicon.Topics.Any(t => t.Category == a.Category && GiftLexicon.Mentions(f, t))), "category");
        var maxPrice = a.MaxPrice != null && numbers.ForeignCurrency == null && numbers.NumbersInText.Contains(a.MaxPrice.Value) ? a.MaxPrice : null;
        if (a.MaxPrice != null && maxPrice == null) rejected.Add("price limit not in the question (or not in JOD)");
        var product = a.Product == "current" ? (hasCurrent ? "current" : null) : a.Product == "named" ? (name != null ? "named" : null) : null;
        if (a.Product == "current" && !hasCurrent) rejected.Add("current product (no product page)");
        var clean = new ToolProposalArgs(search, category, maxPrice, product, product == "named" ? name : null, order, booking);

        // Rules recognised the request: they decide the action and tool; the model may only add supported arguments.
        if (rules.Action is "unsupported" or "call_tool")
        {
            var agrees = model.Action == rules.Action && model.Tool == rules.Tool;
            if (!agrees) conflicts.Add($"model proposed {model.Action}/{model.Tool ?? "-"}; rules chose {rules.Action}/{rules.Tool ?? "-"}");
            if (rules.Action == "unsupported") return rules with { Source = agrees ? "AI+Rules" : "Rules", Rejected = rejected, Conflicts = conflicts };
            var r = rules.Args;
            var merged = agrees ? r with
            {
                SearchText = r.SearchText ?? (rules.Tool == SearchProductsTool.ToolName ? clean.SearchText : null),
                Category = r.Category ?? (rules.Tool == SearchProductsTool.ToolName ? clean.Category : null),
                MaxPrice = r.MaxPrice ?? (rules.Tool == SearchProductsTool.ToolName ? clean.MaxPrice : null),
                OrderNumber = r.OrderNumber ?? clean.OrderNumber, BookingNumber = r.BookingNumber ?? clean.BookingNumber
            } : r;
            return rules with { Args = merged, Source = agrees ? "AI+Rules" : "Rules", Rejected = rejected, Conflicts = conflicts };
        }

        // Rules recognised a product question but no real product in it (no product page, no catalogue name): the customer
        // is asked. The model cannot resolve this by guessing ("it", "this product", a name the catalogue does not have) —
        // every visible product name is already matched by the rules (found in live run 1, 4 of 34 questions).
        if (rules.Action == "clarify")
        {
            if (model.Action != "clarify") conflicts.Add($"model proposed {model.Action}/{model.Tool ?? "-"}; rules asked for {string.Join(",", rules.Missing)}");
            return rules with { Source = model.Action == "clarify" ? "AI+Rules" : "Rules", Rejected = rejected, Conflicts = conflicts };
        }

        // Rules found nothing: the validated model proposal may decide.
        if (model.Action == "call_tool" && model.Tool != null)
        {
            if (ProductTools.Contains(model.Tool))
            {
                if (clean.Product == null) return new("clarify", null, ToolProposalArgs.None, ["product"], "AI", rejected, conflicts);
                return new("call_tool", model.Tool, ToolProposalArgs.None with { Product = clean.Product, ProductName = clean.ProductName }, [], "AI", rejected, conflicts);
            }
            if (model.Tool == SearchProductsTool.ToolName)
            {
                if (clean.SearchText == null && clean.Category == null && clean.MaxPrice == null)
                    return new("clarify", null, ToolProposalArgs.None, ["search_terms"], "AI", rejected, conflicts);
                return new("call_tool", model.Tool, ToolProposalArgs.None with { SearchText = clean.SearchText, Category = clean.Category, MaxPrice = clean.MaxPrice }, [], "AI", rejected, conflicts);
            }
            if (model.Tool == GetCustomerOrderStatusTool.ToolName) return new("call_tool", model.Tool, ToolProposalArgs.None with { OrderNumber = clean.OrderNumber }, [], "AI", rejected, conflicts);
            if (model.Tool == GetCustomerBookingStatusTool.ToolName) return new("call_tool", model.Tool, ToolProposalArgs.None with { BookingNumber = clean.BookingNumber }, [], "AI", rejected, conflicts);
            rejected.Add($"tool {model.Tool} is not allowed");
            return rules with { Rejected = rejected, Conflicts = conflicts };
        }
        if (model.Action is "unsupported" or "clarify")
            return new(model.Action, null, ToolProposalArgs.None, model.Action == "clarify" ? model.Missing.Where(m => MissingKinds.Contains(m)).Take(2).ToList() : [], "AI", rejected, conflicts);
        return rules with { Source = model.Action == "no_action" ? "AI+Rules" : "Rules", Rejected = rejected, Conflicts = conflicts };
    }

    /// <summary>The exact argument object for a tool, built from the decision (never the model's raw JSON).</summary>
    public static JsonObject Arguments(string tool, ToolProposalArgs a) => tool switch
    {
        SearchProductsTool.ToolName => new JsonObject { ["searchText"] = a.SearchText, ["category"] = a.Category, ["maxPrice"] = a.MaxPrice, ["limit"] = 5 },
        GetCustomerOrderStatusTool.ToolName => new JsonObject { ["orderNumber"] = a.OrderNumber },
        GetCustomerBookingStatusTool.ToolName => new JsonObject { ["bookingNumber"] = a.BookingNumber },
        _ => new JsonObject { ["product"] = a.Product, ["productName"] = a.ProductName }
    };

    // ---------- deterministic reply from verified data ----------

    static readonly Dictionary<string, string> ArStatus = new(StringComparer.OrdinalIgnoreCase)
    {
        ["Pending"] = "قيد الانتظار", ["Confirmed"] = "مؤكد", ["Preparing"] = "قيد التجهيز", ["Ready"] = "جاهز", ["Out for Delivery"] = "خرج للتوصيل", ["Delivered"] = "تم التوصيل",
        ["Cancelled"] = "ملغى", ["Rejected"] = "مرفوض", ["In Progress"] = "قيد التنفيذ", ["Completed"] = "مكتمل", ["Unpaid"] = "غير مدفوع", ["Paid"] = "مدفوع",
        ["Refunded"] = "مسترد", ["Partially Shipped"] = "شُحن جزئيًا", ["Ready for Pickup"] = "جاهز للاستلام"
    };

    public static string Reply(ToolDecision d, AiToolExecution? x, string language)
    {
        var ar = language == "ar";
        string S(string? status) => status == null ? "" : ar && ArStatus.TryGetValue(status, out var t) ? t : status;
        // "25/12/2026" keeps its order inside an Arabic line; "2026-12-25" is shown turned round.
        string Day(string? date) => date is { Length: >= 10 } && DateOnly.TryParseExact(date[..10], "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var day) ? day.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture) : date ?? "";
        string M(JsonNode? n) => n is JsonValue v && v.TryGetValue<decimal>(out var m) ? m.ToString("0.##", CultureInfo.InvariantCulture) : "";
        switch (d.Action)
        {
            case "unsupported":
                return ar ? "أستطيع فقط الاطلاع على المعلومات: المنتجات والأسعار والتوفر وحالة طلباتك وحجوزاتك. لا أستطيع الشراء أو الدفع أو الإلغاء أو تعديل أي شيء؛ استخدم الصفحة المخصصة لذلك."
                          : "I can only look things up: products, prices, availability, and the status of your orders and bookings. I can't buy, pay, cancel or change anything — please use the relevant page for that.";
            case "no_action":
                return ar ? "أستطيع مساعدتك في البحث عن المنتجات وأسعارها وتوفرها، وحالة طلباتك وحجوزاتك. ماذا تريد أن تعرف؟"
                          : "I can help with products, prices and availability, and the status of your orders and bookings. What would you like to check?";
            case "clarify":
                var m = d.Missing.FirstOrDefault();
                return m switch
                {
                    "order_number" => ar ? "ما رقم الطلب؟ (مثل EV-XXXXXX)" : "What's the order number? (like EV-XXXXXX)",
                    "booking_number" => ar ? "ما رقم الحجز؟ (مثل BK-XXXXXX)" : "What's the booking number? (like BK-XXXXXX)",
                    "search_terms" => ar ? "ما نوع المنتج الذي تبحث عنه؟" : "What kind of product are you looking for?",
                    _ => ar ? "أي منتج تقصد؟ افتح صفحة المنتج أو اكتب اسمه." : "Which product do you mean? Open the product page or write its name."
                };
        }
        if (x == null) return ar ? "تعذر تنفيذ الطلب." : "The request couldn't be completed.";
        if (x.Status != AiToolStatus.Ok || x.Data == null)
        {
            var msg = x.Message ?? (ar ? "تعذر جلب المعلومات." : "The information couldn't be retrieved.");
            if (x.Data?["candidates"] is JsonArray c) msg += " " + string.Join(" · ", c.Select(n => n?.GetValue<string>()));
            return msg;
        }
        var data = x.Data;
        switch (x.Tool)
        {
            case SearchProductsTool.ToolName:
                var results = (data["results"] as JsonArray ?? []).OfType<JsonObject>().ToList();
                if (results.Count == 0) return ar ? "لم أجد منتجات متاحة تطابق طلبك." : "I couldn't find available products that match.";
                var lines = results.Select(r => $"{r.Str("name")} — {M(r["price"])} {(ar ? "د.أ" : "JOD")}{(r["hasOptions"]?.GetValue<bool>() == true ? (ar ? " (يبدأ من)" : " (from)") : "")} · {r.Str("stock")}");
                var total = data["count"]?.GetValue<int>() ?? results.Count;
                return (ar ? $"وجدت {total} منتج{(total > results.Count ? $"، أعرض أرخص {results.Count}" : "")}:\n" : $"I found {total} product{(total == 1 ? "" : "s")}{(total > results.Count ? $"; here are the {results.Count} lowest-priced" : "")}:\n") + string.Join("\n", lines);
            case GetProductDetailsTool.ToolName:
                return ar ? $"{data.Str("name")} ({data.Str("category")}، من {data.Str("shop")}): {(data["price"] == null ? "السعر غير متاح" : M(data["price"]) + " د.أ")}. {data.Str("stock")}.{(data.Str("description") is { Length: > 0 } dd ? " " + dd : "")}"
                          : $"{data.Str("name")} ({data.Str("category")}, by {data.Str("shop")}): {(data["price"] == null ? "price not available" : M(data["price"]) + " JOD")}. {data.Str("stock")}.{(data.Str("description") is { Length: > 0 } de ? " " + de : "")}";
            case CheckProductAvailabilityTool.ToolName:
                var available = data["available"]?.GetValue<bool>() == true;
                return ar ? (available ? $"{data.Str("name")} متوفر للطلب الآن ({data.Str("stock")})." : $"{data.Str("name")} غير متوفر حاليًا.")
                          : (available ? $"{data.Str("name")} is available to order now ({data.Str("stock")})." : $"{data.Str("name")} is out of stock right now.");
            case GetProductPriceTool.ToolName:
                var range = data["optionPriceMin"] != null && data["optionPriceMax"] != null && M(data["optionPriceMin"]) != M(data["optionPriceMax"])
                    ? (ar ? $" حسب الخيار: من {M(data["optionPriceMin"])} إلى {M(data["optionPriceMax"])} د.أ." : $" Depending on the option: {M(data["optionPriceMin"])}–{M(data["optionPriceMax"])} JOD.") : "";
                return (ar ? $"سعر {data.Str("name")}: {M(data["price"])} د.أ.{range}" : $"{data.Str("name")} costs {M(data["price"])} JOD.{range}")
                       + (data["available"]?.GetValue<bool>() == true ? "" : ar ? " المنتج غير متوفر حاليًا." : " It's out of stock right now.");
            case GetCustomerOrderStatusTool.ToolName:
                var orders = (data["orders"] as JsonArray ?? []).OfType<JsonObject>().ToList();
                if (orders.Count == 1)
                    return orders.Select(o => ar
                        ? $"الطلب {o.Str("orderNumber")}: {S(o.Str("status"))}\n• المجموع: {M(o["total"])} د.أ\n• الدفع: {S(o.Str("paymentStatus"))}\n• التاريخ: {Day(o.Str("placedOn"))}"
                        : $"Order {o.Str("orderNumber")}: {o.Str("status")}\n• Total: {M(o["total"])} JOD\n• Payment: {o.Str("paymentStatus")}\n• Placed: {Day(o.Str("placedOn"))}").First();
                return string.Join("\n\n", orders.Select((o, i) => ar
                    ? $"{i + 1}. {S(o.Str("status"))}\n{M(o["total"])} د.أ · {S(o.Str("paymentStatus"))} · {Day(o.Str("placedOn"))}\nرقم الطلب: {o.Str("orderNumber")}"
                    : $"{i + 1}. {o.Str("status")}\n{M(o["total"])} JOD · {o.Str("paymentStatus")} · {Day(o.Str("placedOn"))}\nOrder number: {o.Str("orderNumber")}"));
            case GetCustomerBookingStatusTool.ToolName:
                var bookings = (data["bookings"] as JsonArray ?? []).OfType<JsonObject>().ToList();
                if (bookings.Count == 1)
                    return bookings.Select(b => ar
                        ? $"الحجز {b.Str("bookingNumber")}: {S(b.Str("status"))}\n• الخدمة: {b.Str("service")}\n• المنسق: {b.Str("coordinator")}\n• الموعد: {Day(b.Str("startsAt"))}"
                        : $"Booking {b.Str("bookingNumber")}: {b.Str("status")}\n• Service: {b.Str("service")}\n• Coordinator: {b.Str("coordinator")}\n• Date: {Day(b.Str("startsAt"))}").First();
                return string.Join("\n\n", bookings.Select((b, i) => ar
                    ? $"{i + 1}. {S(b.Str("status"))}\n{b.Str("service")} · {b.Str("coordinator")} · {Day(b.Str("startsAt"))}\nرقم الحجز: {b.Str("bookingNumber")}"
                    : $"{i + 1}. {b.Str("status")}\n{b.Str("service")} · {b.Str("coordinator")} · {Day(b.Str("startsAt"))}\nBooking number: {b.Str("bookingNumber")}"));
        }
        return ar ? "تم." : "Done.";
    }

    [GeneratedRegex("^prd_[A-Za-z0-9-]{3,64}$")] private static partial Regex ProductIdPattern();
}
