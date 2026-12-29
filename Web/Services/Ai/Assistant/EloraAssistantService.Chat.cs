using System.Text.RegularExpressions;
using EventBox.Web.Data.Entities;

namespace EventBox.Web.Services.Ai.Assistant;

/// <summary>Short and chatty messages: one word ("وين", "اوكي"), "ask me", and talk that is not about the store ("شو طابخين اليوم؟").
/// Each gets an answer to what was said, and remembers the gifts on screen. Nothing here states a fact about the store except the shown products.</summary>
public sealed partial class EloraAssistantService
{
    /// <summary>What the interview offers, and how it is said of a woman, a man, and in English.</summary>
    static readonly (string Ar, string She, string He, string En, string Says)[] Likes =
    [
        ("الورد", "بتحب الورد", "بيحب الورد", "Flowers", "loves flowers"), ("الحلو والشوكولاتة", "بتحب الشوكولاتة", "بيحب الشوكولاتة", "Chocolate and sweets", "loves chocolate"),
        ("القهوة", "بتحب القهوة", "بيحب القهوة", "Coffee", "loves coffee"), ("الهدوء والبساطة", "هادية وبتحب البساطة", "هادي وبيحب البساطة", "Quiet, simple things", "is calm and likes simple things"),
        ("الأناقة والفخامة", "أنيقة وبتحب الفخامة", "أنيق وبيحب الفخامة", "Elegant, fine things", "is elegant and likes luxury"), ("الرياضة", "رياضية", "رياضي", "Sport", "is sporty"),
    ];
    static readonly (string Ar, string En)[] Persons = [("أمي", "my mother"), ("أبوي", "my father"), ("أختي", "my sister"), ("أخوي", "my brother"), ("مرتي", "my wife"), ("زوجي", "my husband"), ("صاحبتي", "my friend")];

    static R Chat(bool ar, string arabic, string english, params (string Ar, string En, string AskAr, string AskEn)[] chips)
    {
        var r = new R("support", ar ? arabic : english, false) { KeepContext = true };
        r.Chips.AddRange(chips.Select(c => ar ? new AssistantChip(c.Ar, c.AskAr) : new AssistantChip(c.En, c.AskEn)));
        return r;
    }

    static readonly (string, string, string, string) GiftChip = ("ساعدني أختار هدية", "Help me choose a gift", "اسألني", "Ask me"), OrderChip = ("وين طلبي؟", "Where is my order?", "وين طلبي؟", "Where is my order?"),
        JokeChip = ("احكيلي نكتة", "Tell me a joke", "احكيلي نكتة", "Tell me a joke"), CakeChip = ("ورجيني الكيك", "Show me cakes", "بدي كيك", "Show me cakes"), ChocolateChip = ("ورجيني الشوكولاتة", "Show me chocolate", "بدي شوكولاتة", "Show me chocolate"),
        CheaperChip = ("بدي أرخص", "Cheaper ones", "بدي أرخص", "Cheaper"), OthersChip = ("اعرض غيرهم", "Show others", "اعرض غيرهم", "Show me others"), WhyChip = ("ليش اخترتهم؟", "Why these?", "ليش اخترتهم؟", "Why these?");

    R? ChatReply(string text, string f, bool ar, Ask? prior, List<Product> shown)
    {
        // "اوكيييي" and "ليييش" are the same words as "اوكي" and "ليش".
        var said = LongLetters().Replace(string.Join(' ', NotWord().Split(f).Where(w => w.Length > 0)), "$1").Trim();
        if (said.Length == 0 && text.Trim().Length > 0) said = "؟";
        var seen = shown.Count > 0;

        if (AskMe().IsMatch(said)) return Interview(text, ar, prior);

        switch (Fragment(said))
        {
            case "where": return Chat(ar, "وين شو بالزبط؟ 🙂 طلبك، ولا وين بنوصّل، ولا وين إيلورا؟", "Where is what exactly? 🙂 Your order, where we deliver, or where Élora is?",
                OrderChip, ("وين بتوصلوا؟", "Where do you deliver?", "بتوصلوا لكل المحافظات؟", "which areas do you cover"), ("وين إيلورا؟", "Where is Élora?", "وين موقعكم بالزبط؟", "where are you located"));
            case "when": return Chat(ar, "متى شو؟ متى بيوصل الطلب، ولا بدك تحجز موعد لمناسبة؟", "When is what? When an order arrives, or a date for an event?",
                ("متى بيوصل الطلب؟", "When does it arrive?", "كم يوم بياخد التوصيل؟", "how many days until I get it"), OrderChip, ("كيف بحجز؟", "How do I book?", "كيف بحجز منسق؟", "how does booking work"));
            case "how much" when seen: return Chat(ar, "قصدك الأسعار؟\n" + string.Join("\n", shown.Take(4).Select(p => $"• {Once(p.Name)}: {GiftRecommendationService.PurchasePrice(p):0.##} دينار")),
                "Do you mean the prices?\n" + string.Join("\n", shown.Take(4).Select(p => $"• {Once(p.Name)}: {GiftRecommendationService.PurchasePrice(p):0.##} JOD")), CheaperChip, ("رسوم التوصيل", "Delivery cost", "التوصيل بكم؟", "how much do you charge for delivery"));
            case "how much": return Chat(ar, "كم شو؟ سعر منتج معيّن، ولا رسوم التوصيل؟ إذا منتج، اكتبلي اسمه.", "How much is what? A product, or delivery? If it is a product, write its name.",
                ("رسوم التوصيل", "Delivery cost", "التوصيل بكم؟", "how much do you charge for delivery"), ("أرخص هدية", "The cheapest gift", "شو أرخص هدية عندكم؟", "What is your cheapest gift?"));
            case "why" when !seen: return Chat(ar, "ليش شو؟ احكيلي عن شو بتسأل، وبجاوبك.", "Why what? Tell me what you mean and I'll answer.", GiftChip, ("كيف بتختار الهدايا؟", "How do you choose?", "كيف بتختار الهدية؟", "how do you choose the gifts?"));
            case "how": return Chat(ar, "كيف شو؟ كيف تطلب، ولا كيف تدفع، ولا كيف بختار الهدية؟", "How to do what? Order, pay, or how I choose a gift?",
                ("كيف بطلب؟", "How do I order?", "كيف بعمل طلب؟", "how do I order"), ("كيف بدفع؟", "How do I pay?", "شو طرق الدفع؟", "What are the payment methods?"), ("كيف بتختار الهدايا؟", "How do you choose?", "كيف بتختار الهدية؟", "how do you choose the gifts?"));
            case "who": return Chat(ar, "مين شو؟ إذا قصدك أنا: أنا مساعد إيلورا. وإذا قصدك الهدية، احكيلي لمين.", "Who is what? If you mean me, I'm the Élora assistant. If you mean the gift, tell me who it is for.", GiftChip, ("مين إنت؟", "Who are you?", "مين انت؟", "who are you"));
            case "what": return Chat(ar, "شو اللي بدك تعرفه؟ احكيلي أكثر، أو اختار من هون.", "What would you like to know? Tell me more, or choose here.", GiftChip, OrderChip, ("شو بتقدر تعمل؟", "What can you do?", "شو بتقدر تعمل؟", "What can you do?"));
            case "ok" when seen: return Chat(ar, "تمام! إذا عجبك إشي منهم، اكبس «إضافة إلى السلة» على بطاقته. وإذا لسا محتار، بساعدك تختار.", "Great! If you like one of them, press \"Add to Cart\" on its card. Still deciding? I can help.", WhyChip, CheaperChip, OthersChip);
            case "ok": return Chat(ar, "تمام! شو حابب نعمل هسا؟", "Great! What would you like to do now?", GiftChip, OrderChip);
            case "yes" when seen: return Chat(ar, "حلو! شو حابب أعمل بهالخيارات؟", "Good! What shall I do with these options?", WhyChip, CheaperChip, OthersChip, ("قارن أول اثنين", "Compare the first two", "قارن أول اثنين", "Compare the first two"));
            case "yes": return Chat(ar, "يلا نبلّش! لمين الهدية؟", "Let's start! Who is the gift for?", PersonChips());
            case "no" when seen: return Chat(ar, "ولا يهمك. شو اللي ما عجبك فيهم؟ السعر ولا النوع؟", "No problem. What didn't you like, the price or the kind of gift?", CheaperChip, OthersChip, ("اسألني عن ذوقه", "Ask me about them", "اسألني", "Ask me"));
            case "no": return Chat(ar, "ولا يهمك! إذا احتجت إشي، أنا هون.", "No problem! I'm here if you need anything.", GiftChip, OrderChip);
            case "mark": return Chat(ar, "شو سؤالك؟ اكتبه وبجاوبك.", "What is your question? Write it and I'll answer.", GiftChip, OrderChip);
            case "laugh": return Chat(ar, "دايمًا هالضحكة 😄 بدك نكتة ثانية، ولا نختار هدية تضحّك حدا؟", "Glad you're laughing 😄 Another joke, or a gift to make someone smile?", JokeChip, GiftChip);
        }

        if (!seen && Undecided().IsMatch(said) && GiftVoice.Of(text).Ar.Length < 2) return Interview(text, ar, prior);
        if (!seen && Only(f, PraiseTerms) && Regex.IsMatch(said, "حلو|رائع|ممتاز|جميل|بجنن|برافو|رهيب|great|nice|perfect|awesome|amazing|excellent|good job|well done"))
            return Chat(ar, "تسلم 🙂 شو كمان بتحب نعمل؟", "Thank you 🙂 What else would you like to do?", GiftChip, OrderChip);
        // Talk that is not about the store. A person, a gift, a price or an order makes it a real request, answered further on.
        if (said.Split(' ').Length > 8 || GiftLexicon.AnyTerm(f, [.. GiftWords, .. OwnOrderTerms, .. OwnBookingTerms, "سعر", "price", "عندكم", "اطلب", "اشتري", "buy"]) || GiftVoice.Of(text).Ar.Length > 1 || said.Any(char.IsDigit)) return null;
        if (Married().IsMatch(said)) return Chat(ar, "لا 😄 أنا برنامج، ما عندي زواج ولا عيلة. بس بعرف أختار هدايا للمتزوجين والمخطوبين، بدك وحدة؟", "No 😄 I'm a program, so no marriage and no family. But I'm good at gifts for couples. Want one?", GiftChip);
        if (Lives().IsMatch(said)) return Chat(ar, "أنا ساكن جوّا موقع إيلورا، بلا بيت ولا إيجار 😄 وإيلورا نفسها موقع أونلاين بالأردن.", "I live inside the Élora website, no rent to pay 😄 And Élora itself is an online store in Jordan.", ("وين بتوصلوا؟", "Where do you deliver?", "بتوصلوا لكل المحافظات؟", "which areas do you cover"));
        if (Cooking().IsMatch(said)) return Chat(ar, "أنا برنامج، ما بطبخ ولا باكل 😄 بس إذا نفسك بإشي حلو اليوم، عنا كيك وشوكولاتة. شو رأيك؟", "I'm a program, so I don't cook or eat 😄 But if you fancy something sweet today, we have cakes and chocolate. Shall I show you?", CakeChip, ChocolateChip);
        if (Morning().IsMatch(said)) return Chat(ar, "يسعد أوقاتك 🌸 كيف بقدر أساعدك اليوم؟", "Good to see you 🌸 How can I help today?", GiftChip, OrderChip);
        if (Weather().IsMatch(said)) return Chat(ar, "ما بشوف الطقس من هون 😄 بس بكل الأجواء بقدر أساعدك بهدية. لمين بتفكر؟", "I can't see the weather from in here 😄 but I can help with a gift in any season. Who are you thinking of?", GiftChip);
        if (Wearing().IsMatch(said)) return Chat(ar, "لابس ألوان إيلورا: عنابي وعاجي 😄 أنا برنامج، فهاد كل اللي بخزانتي.", "Élora's colours, burgundy and ivory 😄 I'm a program, so that's my whole wardrobe.", GiftChip);
        if (Hungry().IsMatch(said)) return Chat(ar, "صحتين مقدمًا 😄 ما عنا وجبات، بس عنا كيك وشوكولاتة بيسدّوا الجوع الحلو. بورجيك؟", "I can't serve a meal 😄 but we do have cakes and chocolate. Shall I show you?", CakeChip, ChocolateChip);
        if (Doing().IsMatch(said)) return Chat(ar, "قاعد بستناك 🙂 شغلي أختار هدايا وأجاوب عن الطلبات. وإنت، لمين بتفكر تهدي؟", "Waiting for you 🙂 I choose gifts and answer questions about orders. Who are you thinking of?", GiftChip, JokeChip);
        if (Bored().IsMatch(said)) return Chat(ar, "خلينا نكسر الملل 😄 بدك نكتة، ولا نلعب: احكيلي عن شخص بتحبه وبحزر الهدية اللي بتناسبه؟", "Let's fix that 😄 A joke, or a game: describe someone you love and I'll guess the right gift?", JokeChip, ("يلا نلعب", "Let's play", "اسألني", "Ask me"));
        if (Sleepy().IsMatch(said)) return Chat(ar, "ارتاح، صحتك أهم 🌙 أنا صاحي طول الوقت، ارجعلي متى ما بدك.", "Get some rest 🌙 I'm always awake, so come back whenever you like.");
        if (LikesMe().IsMatch(said)) return Chat(ar, "أكيد إلك معزّة عندي 🙂 صح إني برنامج وما عندي مشاعر، بس بحب أساعدك تفرّح اللي بتحبهم.", "You're lovely to talk to 🙂 I'm a program without feelings, but I do enjoy helping you make someone happy.", GiftChip);
        if (Favourite().IsMatch(said)) return Chat(ar, "ما عندي ذوق خاص فيي لأني برنامج، شغلي أعرف ذوق غيري 🙂 احكيلي إنت شو بتحب، وبختارلك على ذوقك.", "I have no taste of my own because I'm a program; my job is to learn other people's 🙂 What do you like? I'll choose for you.", GiftChip);
        if (Zodiac().IsMatch(said)) return Chat(ar, "ما إلي برج، أنا انولدت من كود 😄 بس احكيلي عن طبع الشخص، وهاد بيساعدني أختارله أكثر من برجه.", "I have no star sign, I was born from code 😄 Tell me about someone's character instead; it helps me more than their sign.", GiftChip);
        if (Sing().IsMatch(said)) return Chat(ar, "صوتي بيزعّل الجيران 😄 خليني بالهدايا أحسن. بدك نكتة بدالها؟", "My singing would upset the neighbours 😄 I'd better stick to gifts. A joke instead?", JokeChip, GiftChip);
        if (Sleeps().IsMatch(said)) return Chat(ar, "لا، ما بنام ولا بتعب 😄 موجود بأي وقت بدك تسأل.", "No, I don't sleep or get tired 😄 I'm here whenever you want to ask.", GiftChip);
        if (seen && Opinion().IsMatch(said))
            return Chat(ar, $"لو أنا مكانك باخد «{Once(shown[0].Name)}» بسعر {GiftRecommendationService.PurchasePrice(shown[0]):0.##} دينار، لأنه أول اختيار طلع مناسب لطلبك.", $"In your place I'd take {Once(shown[0].Name)} at {GiftRecommendationService.PurchasePrice(shown[0]):0.##} JOD, because it came first for your request.", WhyChip, CheaperChip, OthersChip);
        return null;
    }

    static readonly HashSet<string> BudgetWords = new[] { "رينج", "رنج", "رينجي", "السعر", "سعر", "سعري", "بسعر", "ميزانية", "ميزانيتي", "معي", "معاي", "بدفع", "ادفع", "حدي", "حدود", "بحدود", "لحد", "حوالي", "تقريبا", "تحت", "اقل", "اكثر", "دينار", "دنانير", "ليرة", "ليرات", "مصاري",
        "range", "budget", "price", "spend", "pay", "max", "maximum", "under", "around", "about", "below", "jod", "jd", "jds", "dinar", "dinars" }.Select(ArabicText.Fold).ToHashSet();
    static readonly HashSet<string> BudgetFiller = new[] { "طيب", "طب", "اوك", "اوكي", "تمام", "يعني", "انا", "بس", "هو", "هي", "هاد", "من", "ل", "لل", "الى", "او", "و", "في", "على", "عن", "مش", "ما", "بقدر", "فيني", "بدي", "خليها", "خليه", "يكون", "تكون", "يكونو", "كل", "اشي", "عندي", "تبعي", "كحد", "اقصى", "لو", "سمحت", "بين", "كمان", "كلها", "كله", "بالكتير", "بالكثير", "رح", "حاب", "حابة",
        "ok", "okay", "well", "so", "my", "is", "the", "a", "i", "i m", "im", "can", "have", "only", "up", "to", "of", "for", "from", "between", "and", "it", "its", "s", "m", "want", "less", "than", "more", "no", "not", "make", "keep", "please", "just", "would", "like", "ll", "at", "most", "or" }.Select(ArabicText.Fold).ToHashSet();

    /// <summary>The amount of a message that says nothing but how much to spend: "الرينج السعر 50", "معي خمسين", "from 20 to 50". Null for anything else.
    /// A bare number counts only after a request ("50").</summary>
    static decimal? OnlyBudget(string f, bool asked)
    {
        var numbers = NumberWords.Find(f);
        if (numbers.Count is 0 or > 2 || numbers.Max(n => n.Value) is < 5 or > 5000 || f.Length > 80) return null;
        var rest = f.ToCharArray();
        foreach (var n in numbers) for (int i = n.Start; i < n.End; i++) rest[i] = ' ';
        var words = Regex.Split(new string(rest), @"[^\p{L}]+").Where(w => w.Length > 0).ToList();
        bool Money(string w) => BudgetWords.Contains(w) || w.StartsWith("ال") && BudgetWords.Contains(w[2..]) || w[0] is 'ب' or 'ل' or 'و' && BudgetWords.Contains(w[1..]);
        return words.All(w => Money(w) || BudgetFiller.Contains(w)) && (asked || words.Any(Money)) ? numbers.Max(n => n.Value) : null;
    }

    /// <summary>What the customer said in the last messages, as the browser sent it back: bounded like a new message.</summary>
    static List<string> Before(AssistantChatContext? c) => (c?.Before ?? []).Where(x => x != null).Select(GiftRequestInterpreter.Clean).Where(x => x.Length is > 0 and <= 160).TakeLast(2).ToList();

    /// <summary>Two words or more, with no budget, order, service or wish for a gift in them.</summary>
    static bool OnlyTalk(string text, string f, GiftRequestRules gift) => !(gift.Relationship != null && GiftLexicon.AnyTerm(f, ["بيحب", "بتحب", "بحبوا", "likes", "loves", "enjoys"]))
        && !(GiftLexicon.AnyTerm(f, ["هدية", "بهدية", "هدايا", "اهدي", "gift", "present"]) && (GiftLexicon.AnyTerm(f, ["بدي", "بدنا", "نفسي", "want", "need"]) && !GiftLexicon.AnyTerm(f, ["اعمل", "اسوي", "اغلف", "make", "wrap"]) || Regex.IsMatch(f, "^(?:هديه|هدايا|(?:a |an )?(?:gift|present))(?: |$)")))
        && !(gift.Occasion != null && f.Split(' ').Length <= 2) && f.Split(' ').Length is >= 2 and <= 40 && gift.Budget == null && !OrderNumber().IsMatch(text) && ServiceNeed(f) == null && !SellQuestion().IsMatch(f)
        && !((gift.Categories.Count > 0 || gift.Interests.Count > 0 || gift.Occasion != null) && GiftLexicon.AnyTerm(f, ["بدي", "بدنا", "ورجيني", "want", "need", "show me"]))
        && !GiftLexicon.AnyTerm(f, ["بدي هدية", "بدي هدايا", "هدية ل", "gift for", "want a gift", "need a gift", "find me", "ابحث", "دورلي", "اقترح", "اختارلي", "شو اهدي", "شو بهدي", "price", "سعر", "عندكم", .. OwnOrderTerms, .. OwnBookingTerms]);

    async Task<R?> TalkReplyAsync(string text, bool ar, AssistantChatContext? context, double slack, bool person, CancellationToken ct)
    {
        var before = Before(context);
        // "Are you clever? I am telling you I took a lesson": they feel unheard, whatever the news was.
        var told = context?.Topic?.Split(':') is ["talk", var about, ..] ? about : null;
        if (told != null && TellsAgain().IsMatch(ArabicText.Fold(text)))
        {
            var again = told == "learned"
                ? Chat(ar, "معك حق، ما انتبهت منيح 🙈 إنت أخدت درس وتعلمت إشي جديد، وهاد حلو كتير! شو أول إشي رح تعمله من اللي تعلمته؟", "You're right, I wasn't paying attention 🙈 You took a lesson and learned something new, and that's great! What will you make first?")
                : Chat(ar, "معك حق، ما انتبهت منيح 🙈 هسا أنا معك، كمّل: شو صار بعدها؟", "You're right, I wasn't paying attention 🙈 I'm with you now. What happened next?");
            again.Topic = $"talk:{told}:1"; again.SelectedBy = "Talk";
            return again;
        }
        if (await knowledge.TalkAsync(text, before, slack, person, ct) is not { } talk || TalkMeaning.Of(talk.Key) is not { } it) return null;
        var answers = ar ? it.Ar : it.En;
        var r = Chat(ar, "", "", it.Offer switch { "gift" => [GiftChip], "celebrate" => [CakeChip, GiftChip], "makeup" => [("ساعدني أصالحه", "Help me make up", "اسألني", "Ask me")], _ => [] });
        // The talk goes on about the same thing: something new is said, never the same sentence twice in a row.
        var last = context?.Topic?.Split(':') ?? [];
        var turn = last.Length == 3 && last[0] == "talk" && last[1] == it.Key && int.TryParse(last[2], out var n) && n is > 0 and < 100 ? n : 0;
        if (turn > 0) answers = ar ? TalkMeaning.Next(it.Key).Ar : TalkMeaning.Next(it.Key).En;
        r.Reply = answers[(turn > 0 ? turn - 1 : text.Sum(c => c)) % answers.Length]; r.Topic = $"talk:{it.Key}:{turn + 1}"; r.SelectedBy = "Talk"; r.AiUsed = talk.AiUsed;
        return r;
    }

    static (string, string, string, string)[] PersonChips() => Persons.Select(p => (p.Ar, char.ToUpperInvariant(p.En[0]) + p.En[1..], "اسألني عن " + p.Ar, "Ask me about " + p.En)).ToArray();

    /// <summary>"Ask me": first who the gift is for, then what they like. Each button carries the whole request, so the next answer is the gifts.</summary>
    static R Interview(string text, bool ar, Ask? prior, bool unsure = false)
    {
        // "اسألني عن أمي" names the person here; otherwise the last request may have.
        var about = Regex.Match(text, @"(?:عن|about)\s+(.+?)[\s?؟!.]*$", RegexOptions.IgnoreCase);
        var here = about.Success && GiftVoice.Of(about.Groups[1].Value) is { Ar.Length: > 1 } ? about.Groups[1].Value.Trim() : null;
        var request = here != null ? (ar ? "بدي هدية ل" : "A gift for ") + here : prior != null && GiftVoice.Of(prior.Text).Ar.Length > 1 && GiftVoice.Split(prior.Text).Count < 2 ? prior.Text.TrimEnd('.', '،', ' ') : null;
        if (request == null) { var first = Chat(ar, (unsure ? "ولا يهمك، بنختارها سوا 🙂" : "أكيد، خليني أسألك 🙂") + "\nأول سؤال: لمين الهدية؟", (unsure ? "No worries, we'll choose it together 🙂" : "Sure, let me ask you 🙂") + "\nFirst question: who is the gift for?", PersonChips()); first.Topic = AskedWho; return first; }
        var who = GiftVoice.Of(request); var he = who.Gender != 'f';
        // What was already said about them stays; only the budget is still open.
        var budget = prior?.Budget;
        var r = Chat(ar, $"{(unsure ? "ولا يهمك، بنختارها سوا 🙂\nاحكيلي" : here != null ? "حلو" : "أكيد، خليني أسألك")}: شو أكثر إشي {(he ? "بيحب" : "بتحب")} {who.Ar}؟\nاختار من هون، أو احكيلي بكلامك عن {(he ? "طبعه" : "طبعها")}{(budget == null ? " وكم ميزانيتك" : "")}.",
            $"{(unsure ? "No worries, we'll choose it together 🙂\nTell me" : here != null ? "Lovely" : "Sure, let me ask you")}: what does your {who.En} like most?\nChoose here, or tell me in your own words{(budget == null ? ", with your budget" : "")}.",
            Likes.Select(l => (l.Ar, l.En, request + "، " + (he ? l.He : l.She), request + ", who " + l.Says)).ToArray());
        r.Asked = new Ask(request, budget, prior?.Avoid ?? [], []); r.Topic = AskedLikes;
        return r;
    }

    /// <summary>One word (with "يا", "طيب" or "بس" beside it) that says nothing alone.</summary>
    static string? Fragment(string said)
    {
        if (said is "؟") return "mark";
        if (Laugh().IsMatch(said)) return "laugh";
        var words = said.Split(' ').Where(w => w is not ("يعني" or "بس" or "هلا" or "هسا" or "طب" or "well" or "so" or "and" or "then")).ToArray();
        if (words.Length is 0 or > 2) return null;
        return string.Join(' ', words) switch
        {
            "وين" or "فين" or "اين" or "where" => "where", "متي" or "ايمتي" or "امتي" or "when" => "when", "كم" or "بكم" or "قديش" or "بقديش" or "how much" or "how many" => "how much",
            "ليش" or "ليه" or "لماذا" or "why" => "why", "كيف" or "how" => "how", "مين" or "من" or "who" => "who", "شو" or "ايش" or "ماذا" or "what" or "شو يعني" => "what",
            "اوك" or "اوكي" or "اوكيه" or "اوكه" or "ok" or "okay" or "okey" or "oki" or "k" or "طيب" or "ماشي" or "تمام" or "تمام تمام" or "منيح" or "fine" or "alright" or "طيب ماشي" or "طيب تمام" or "ماشي الحال" => "ok",
            "اه" or "اها" or "ايوه" or "ايوا" or "نعم" or "اكيد" or "يب" or "yes" or "yeah" or "yep" or "sure" or "yes please" or "يلا" => "yes",
            "لا" or "لاء" or "لا لا" or "كلا" or "no" or "nope" or "nah" or "no thanks" or "لا شكرا" => "no", _ => null
        };
    }

    [GeneratedRegex(@"(\p{L})\1{2,}|([اوي])\2+(?!\p{L})")] private static partial Regex LongLetters();
    [GeneratedRegex(@"^(?:[هخ]+(?:\s[هخ]+)*|(?:ha){2,}h?|lo+l|هه?ه)$")] private static partial Regex Laugh();
    [GeneratedRegex(@"(?<!\p{L})(?:اس(?:ا|ي)?ليني|اس(?:ا|ي)?لني|اسالوني|اختبرني|اختبريني|بلش اسيله|ابدا اسيله)(?!\p{L})|\b(?:ask me|interview me|quiz me)\b")] private static partial Regex AskMe();
    [GeneratedRegex(@"(?<!\p{L})(?:متزوج|متزوجه|مرتبط|مرتبطه|خاطب|مخطوب|مخطوبه|اعزب|عزابي)(?!\p{L})|عندك\s(?:اولاد|ولاد|بنات|زوجه|مره|صاحبه|حبيبه|حبيب|عيله|اهل|اخوه|اخوات)|\bare you (?:married|single|dating)\b|\bdo you have (?:kids|children|a wife|a husband|a girlfriend|a boyfriend|a family)\b")] private static partial Regex Married();
    [GeneratedRegex(@"(?:وين|فين)\s(?:انت\s)?(?:ساكن|ساكنه|عايش|بيتك|بتسكن)|^(?:ساكن وين|من وين انت|انت من وين)$|\bwhere do you live\b")] private static partial Regex Lives();
    [GeneratedRegex(@"(?:شو|ايش)\s(?:رح\s|بدكم\s)?(?:طابخ|طابخين|طابخه|طبخت|طبختوا|طبخه|بتطبخ|بتطبخوا|تطبخوا|اكلت|بتاكل|تغديت|متغدي|الغدا|الغداء|الفطور|العشا|العشاء)|(?:غدا|غداكم|عشاكم|طبختكم|طبخه)\s(?:اليوم|شو)|(?:شو|ايش)\s(?:في|فيه)\s(?:عال|ع ال|علي ال)?(?:غدا|غداء|عشا|عشاء|فطور)(?!\p{L})|(?<!\p{L})(?:تغديت|تعشيت|فطرت|بتعرف تطبخ|بتاكل|بتشرب)(?!\p{L})|\bwhat (?:s|is|did you)\s(?:for|have for|eat for|cooking)\s?(?:dinner|lunch|breakfast)?\b|\bwhat did you eat\b|\bwhat are you (?:cooking|eating)\b|\bcan you cook\b|\bdo you eat\b")] private static partial Regex Cooking();
    [GeneratedRegex(@"^(?:يا\s)?(?:صباح|مساء|يسعد)\s(?:ال)?(?:ورد|فل|ياسمين|نور|عسل|خيرات|جمال|سعاده|صباحك|مساك|مساءك|اوقاتك)$|^يسعدلي\s(?:صباحك|مساك|اوقاتك)$")] private static partial Regex Morning();
    [GeneratedRegex(@"(?:كيف|شو)\s(?:حال\s)?(?:الجو|الطقس)|(?<!\p{L})(?:في شتا|بتشتي|رح تشتي|في ثلج)(?!\p{L})|\b(?:how is|how s|what is|what s) the weather\b|\bis it (?:raining|cold|hot|sunny)\b")] private static partial Regex Weather();
    [GeneratedRegex(@"(?<!\p{L})(?:محتار|محتاره|مش عارف(?:ه)? شو (?:اختار|اجيب|اهدي|اشتري))$|\b(?:i can t decide|i m not sure what to (?:get|buy|choose))$")] private static partial Regex Undecided();
    [GeneratedRegex(@"(?<!\p{L})(?:عم )?(?:بحكيلك|بقلك|بقولك|حكيتلك|قلتلك)(?!\p{L})|\bi (?:m|am) telling you\b|\bi (?:just |already )?told you\b")] private static partial Regex TellsAgain();
    /// <summary>A feeling or news of their own at the start: "خايف من بكرة" is not a question about delivery times.</summary>
    [GeneratedRegex(@"^(?:(?:انا|اليوم|كتير|والله)\s)*(?:خايف|متوتر|قلقان|مبسوط|زعلان|معصب|كتب كتابي|عقد قراني)(?!\p{L}{3})|^(?:i m|i am) (?:so |very |really )?(?:scared|afraid|nervous|worried|anxious|happy)\b")] private static partial Regex OwnNews();
    [GeneratedRegex(@"^(?:وين|فين|where (?:is|are)(?: the| my)?)\s(?:ال)?(?:كابتن|مندوب|سايق|شوفير|دليفري|ديليفري|driver|courier|delivery (?:man|guy))(?:\s.*)?$")] private static partial Regex WhereDriver();
    [GeneratedRegex(@"^(?:وين|فين|where (?:is|are)(?: the)?)\s((?:ال)?(?:ورد|ورود|زهور|كيك|كيكات|شوكولاته|شوكلاته|هدايا|بوكسات|شموع|تمر)|flowers|cakes?|chocolates?|gifts|boxes|candles)$")] private static partial Regex WhereIs();
    [GeneratedRegex(@"(?:شو|ايش)\s(?:انت\s)?(?:لابس|لابسه)|\bwhat are you wearing\b")] private static partial Regex Wearing();
    [GeneratedRegex(@"(?<!\p{L})(?:جوعان|جوعانه|جعان|جعانه|جوعانين|ميت جوع|ميته جوع|ميت من الجوع)(?!\p{L})|\b(?:i am|i m|im|so) (?:hungry|starving)\b|^hungry$")] private static partial Regex Hungry();
    [GeneratedRegex(@"(?:شو|ايش)\s(?:عم\s|قاعد\s|انت\s)?(?:بتعمل|تعمل|عامل|بتسوي|تسوي|مسوي)(?:\s(?:هسا|هلا|اليوم|الان))?$|\bwhat are you (?:doing|up to)\b")] private static partial Regex Doing();
    [GeneratedRegex(@"^(?:انا\s)?(?:كثير\s|كتير\s)?(?:زهقان|زهقانه|زهقت|طفشان|طفشانه|ملل|مليت|مليانه ملل)(?:\s(?:كثير|كتير|اليوم))?$|\b(?:i m|i am|im|so)\s(?:so\s)?bored\b|^bored$|(?:تعال|يلا|خلينا)\sنلعب|^نلعب$|\blet s play\b")] private static partial Regex Bored();
    [GeneratedRegex(@"^(?:انا\s)?(?:كثير\s|كتير\s)?(?:نعسان|نعسانه|بدي انام|رايح انام|رايحه انام)(?:\s(?:كثير|كتير|اليوم))?$|\b(?:i m|i am|im|so)\s(?:so\s)?sleepy\b|^sleepy$")] private static partial Regex Sleepy();
    [GeneratedRegex(@"(?<!\p{L})(?:بتحبني|بتحبيني|بتكرهني|زعلان مني|شو رايك ف(?:يي|ي|يني))(?!\p{L})|\bdo you (?:love|like|hate) me\b|\bwhat do you think (?:of|about) me\b")] private static partial Regex LikesMe();
    [GeneratedRegex(@"(?:شو|ايش|مين)\s(?:هو\s|هي\s)?(?:لونك|اكلتك|اغنيتك|فيلمك|فريقك|مطربك|هوايتك|هواياتك|وردتك|حيوانك)|(?<!\p{L})مين بتشجع(?!\p{L})|شو بتحب\s?(?:انت)?$|\b(?:what|who) (?:is|s) your fav(?:ou?)?rite\b|\bwhat do you like$")] private static partial Regex Favourite();
    [GeneratedRegex(@"(?<!\p{L})(?:برجك|شو برجك)(?!\p{L})|\byour (?:star sign|zodiac|horoscope)\b")] private static partial Regex Zodiac();
    [GeneratedRegex(@"(?<!\p{L})(?:غنيلي|غنيلنا|غني|ارقص|ارقصلي)(?!\p{L})|\bsing (?:me|for me|a song|something)\b|\bcan you (?:sing|dance)\b")] private static partial Regex Sing();
    [GeneratedRegex(@"(?<!\p{L})(?:بتنام|بتتعب|بتزهق|بترتاح|تعبت مني|زهقت مني)(?!\p{L})|\bdo you (?:ever )?(?:sleep|get tired|rest)\b|\bare you tired\b")] private static partial Regex Sleeps();
    [GeneratedRegex(@"^(?:طيب\s)?(?:شو رايك|شو بتنصحني|بشو بتنصحني|شو بتنصح|ايش رايك|انت شو رايك|شو الاحسن|مين الاحسن|اي واحد احسن|اي وحده احسن|شو اخذ|شو اخد|اختارلي|محتار|محتاره)(?:\s(?:انت|فيهم|بينهم|منهم|اخذ|اخد|اختار))?$|^(?:what do you think|which one|which is (?:best|better)|what would you (?:choose|pick|recommend)|you choose|pick one(?: for me)?)$")] private static partial Regex Opinion();
}
