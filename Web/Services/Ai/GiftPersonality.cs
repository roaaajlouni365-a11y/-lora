using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai;

/// <summary>The character of the person who receives a gift, and which products suit it. The model (or the word list, when
/// the words are plain) only names traits from a fixed list. Products are ranked here, from what their own text says, so
/// every reason shown to the customer can be found on the product page.</summary>
public sealed class GiftPersonality(IAiService ai, IMemoryCache cache, ILogger<GiftPersonality> log, Assistant.SiteKnowledgeService? knowledge = null)
{
    /// <summary>What a product must mention to suit a trait. Terms match the start of a word.</summary>
    public sealed record Sign(string En, string Ar, string[] Terms);
    public sealed record Trait(string Key, string En, string Ar, string Hint, string[] Words, Sign[] Signs);
    public sealed record Reading(IReadOnlyList<string> Traits, bool AiUsed, string? Model = null, string Loves = "")
    {
        public static readonly Reading None = new([], false);
    }
    public sealed record Ranked<T>(T Item, double Score, List<Sign> Signs);

    const int MaxTraits = 2;
    /// <summary>A chat answer must not wait longer than this; the word list is used instead.</summary>
    static readonly TimeSpan Patience = TimeSpan.FromSeconds(12);

    internal static readonly Sign Candle = new("a candle", "شمعة", ["candle", "شمع"]), Vase = new("a glass vase", "مزهرية زجاجية", ["vase", "مزهري"]),
        Soft = new("soft tones", "ألوان ناعمة", ["soft", "blush", "ivory", "ناعم"]), Roses = new("roses", "ورد جوري", ["rose bouquet", "roses", "rose vase", "ورد جوري", "جوري"]),
        RedRoses = new("red roses", "ورد أحمر", ["red rose", "deep red", "ورد احمر"]), Gold = new("golden details", "تفاصيل ذهبية", ["gold", "ذهب"]),
        Elegant = new("an elegant look", "شكل أنيق", ["elegant", "elegance", "sophisticated", "انيق", "راقي"]), Luxury = new("a luxurious finish", "طابع فاخر", ["luxur", "royal", "exquisite", "signature", "فاخر", "فخم"]),
        Colour = new("bright colours", "ألوان مبهجة", ["colorful", "colourful", "yellow", "sunshine", "bright", "cheerful", "ملون"]), Berries = new("fresh berries", "فواكه طازجة", ["berr", "raspberr", "strawberr", "فراول", "توت"]),
        Minimal = new("a simple design", "تصميم بسيط", ["minimalist", "simple", "بسيط"]), Timeless = new("a classic style", "طابع كلاسيكي", ["classic", "timeless", "traditional", "كلاسيك"]),
        Cute = new("a playful theme", "شكل مرح", ["playful", "adorable", "teddy", "stitch", "oreo", "macaron", "لعبة"]), Art = new("hand-made details", "تفاصيل يدوية", ["handcrafted", "handmade", "artisan", "intricate", "يدوي"]),
        Flowers = new("natural flowers", "زهور طبيعية", ["bouquet", "floral arrangement", "flower vase", "fresh flowers", "arrangement of", "باقه", "بوكيه", "زهور طبيعيه", "ورد طبيعي"]), Green = new("natural greenery", "أوراق خضراء", ["greenery", "eucalyptus", "foliage", "plant", "نبات"]),
        Lavender = new("lavender and white tones", "ألوان اللافندر والأبيض", ["lavender", "white lil", "white daisies", "لافندر"]), Chocolate = new("chocolate", "شوكولاتة", ["chocolate", "cocoa", "truffle", "praline", "شوكولات"]),
        Dessert = new("a dessert to enjoy", "حلوى لذيذة", ["cake", "brownie", "dessert", "macaron", "كيك", "حلوي"]), Coffee = new("a coffee flavour", "نكهة القهوة", ["coffee", "mocha", "espresso", "قهوه"]),
        Dark = new("rich dark chocolate", "شوكولاتة غنية", ["dark chocolate", "dark, ", "rich", "ganache"]), Card = new("a greeting card", "بطاقة إهداء", ["greeting card", "بطاقه"]),
        Dates = new("stuffed dates", "تمر محشي", ["dates", "تمر"]), Home = new("a touch for the home", "لمسة للبيت", ["decorative", "tray", "dried flowers", "ديكور"]),
        Share = new("made for sharing", "مناسب للمشاركة", ["gatherings", "parties", "platter", "dessert table", "family"]);

    /// <summary>Trait keys are stable (stored with a result). Hint is what the model reads; Words are plain ways to say it.</summary>
    public static readonly Trait[] Traits =
    [
        new("calm", "calm", "هدوء", "quiet, shy, introverted, not sociable, needs to relax, stressed or quick to anger", ["calm", "quiet", "shy", "introvert", "peaceful", "هادي", "هادية", "هدوء", "خجول", "خجولة", "رايق", "رايقة", "انطوائي", "انطوائية", "بتستحي", "بيستحي", "بيخجل", "بتخجل", "reserved"], [Candle, Lavender, Soft, Home, Vase]),
        new("romantic", "romantic", "رومانسية", "in love, sentimental, sensitive, keeps memories of love", ["romantic", "dreamy", "sensitive", "رومانسي", "رومانسية", "حساس", "حساسة", "عاطفي", "عاطفية", "sentimental"], [RedRoses, Roses, Soft, Card]),
        new("cheerful", "cheerful and lively", "مرح وحيوية", "funny, tells jokes (نكت), energetic, never sits still, always going out, sociable, loves colours and parties", ["cheerful", "funny", "energetic", "outgoing", "bubbly", "مرح", "مرحة", "فرفوش", "فرفوشة", "اجتماعي", "اجتماعية", "طاقة", "حيوية", "نكت", "نكته", "بيضحك", "بتضحك", "sociable", "ترند"], [Colour, Berries, Share, Cute]),
        new("elegant", "elegant", "أناقة", "stylish, tidy, cares about clothes, shoes, perfume, appearance and trends", ["elegant", "stylish", "classy", "انيق", "انيقة", "شيك", "ستايل", "fashion", "jewelry", "beauty & self-care", "ازياء", "موضة", "مجوهرات", "مكياج", "sneakers", "اناقة", "كحلة", "ماكياج", "اكسسوارات"], [Elegant, Gold, Soft, Vase]),
        new("luxurious", "a taste for luxury", "ذوق فاخر", "wants the most expensive, prestigious or best brand", ["luxurious", "luxury", "فخم", "فخمة", "فخامة"], [Luxury, Gold, Elegant]),
        new("simple", "simple taste", "بساطة", "modest, minimalist, owns little, dislikes excess and showing off", ["simple", "minimalist", "modest", "بسيط", "بسيطة", "بساطة", "متواضع", "متواضعة", "minimalism"], [Minimal, Candle, Soft, Timeless]),
        new("classic", "classic taste", "ذوق كلاسيكي", "traditional, formal, disciplined, loves old things and old songs", ["classic", "traditional", "serious", "formal", "كلاسيكي", "كلاسيكية", "جدي جدا", "جدية", "رسمي", "رسمية", "تقليدي", "تقليدية", "انتيكات", "ام كلثوم", "antiques"], [Timeless, Dark, Dates, Gold]),
        new("playful", "a playful spirit", "روح طفولية", "a small child, childlike, loves cartoons, anime, figures, video games, toys and cute things", ["playful", "cartoons", "gaming", "طفولي", "طفولية", "كرتون", "ستيتش", "stitch", "kids & toys", "بلايستيشن", "playstation", "ديناصور", "ديناصورات", "dinosaur", "dinosaurs", "lego", "ليغو", "انمي", "anime"], [Cute, Colour, Dessert]),
        new("creative", "creative", "إبداع", "artistic, makes or designs things, writes, sews, plays music, photographer, paints", ["creative", "artistic", "imaginative", "مبدع", "مبدعة", "فنان", "فنانة", "art", "music", "رسم", "الفن", "موسيقى", "مصور", "مصورة", "photographer", "بتكتب شعر", "بيكتب شعر", "بترسم", "بيرسم", "poetry", "بتخيط", "بتطرز", "تطريز", "paints"], [Art, Colour, Flowers]),
        new("nature", "a love of nature", "حب الطبيعة", "loves plants (زريعة), gardens, trees, camping, the sea", ["nature", "plants", "gardening", "الطبيعة", "زراعة", "الزراعة", "نباتات", "زريعة", "زريعتها", "زريعته", "بتزرع", "بيزرع", "camping", "صيد سمك", "يصيد سمك", "بيصيد سمك", "fishing", "التخييم", "تخييم"], [Green, Flowers, Lavender, Vase]),
        new("sweet", "a sweet tooth", "حب الحلويات", "loves eating sweets, desserts, chocolate or baking", ["sweet tooth", "foodie", "cooking", "baking", "الطبخ", "طبخ", "الحلو", "حلويات"], [Dessert, Chocolate, Berries]),
        new("coffee", "a love of coffee", "حب القهوة", "loves coffee, cannot start the day without it", ["coffee", "قهوة", "القهوة"], [Coffee, Coffee, Dates, Dark, Chocolate]),
        new("cozy", "a love of cosy evenings", "حب الأجواء الدافئة", "enjoys being at home, reading novels, films, TV drama (مسلسلات), series, candles, blankets or a warm home", ["cozy", "cosy", "homebody", "reading", "books", "home decor", "بيتوتي", "بيتوتية", "القراءة", "قراءة", "كتب", "ديكور", "رواية", "روايات", "novel", "novels", "مسلسلات", "افلام"], [Candle, Home, Chocolate, Vase]),
        new("bold", "strong and confident", "قوة وثقة", "strong, confident, ambitious, successful, famous in business, started a company, never gives up, a leader", ["confident", "ambitious", "strong personality", "leader", "طموح", "طموحة", "واثق", "واثقة", "شخصيتها قوية", "شخصيته قوية", "قيادي", "قيادية"], [RedRoses, Luxury, Dark, Gold]),
        new("caring", "kind and caring", "حنان وعطاء", "kind, generous, helps, comforts or feeds others, makes things for the family, makes peace after a quarrel", ["kind-hearted", "caring", "generous", "warm-hearted", "حنون", "حنونة", "طيب القلب", "طيبة", "كريم", "كريمة", "معطاء", "معطاءة", "بتراضي", "تراضي"], [Card, Roses, Soft, Flowers]),
        new("animals", "a love of animals", "حب الحيوانات", "loves or keeps cats, dogs, horses, birds, pigeons, fish, insects or other animals", ["animals", "cats", "dogs", "a cat", "a dog", "بيربي حمام", "بتربي حمام", "بيربي عصافير", "بيربي", "بتربي", "حيوانات", "قطط", "قطة", "كلب", "كلاب", "عصافير", "خيل", "بسة", "بسس", "قطط الشارع", "spider", "parrot", "horse", "horses", "حصان", "احصنة"], [Card, Soft, Flowers, Cute, Home]),
        new("active", "active and sporty", "نشاط وحب الرياضة", "loves or watches sport, matches (ماتشات) or a team, football (كرة قدم), gym, running, swimming", ["sports", "sporty", "athletic", "football", "gym", "رياضة", "الرياضة", "رياضي", "رياضية", "ماتشات", "الماتشات", "كرة قدم", "كرة القدم", "كورة", "الجيم", "جيم"], [Dates, Share, Berries, Dark, Colour]),
        new("adventurous", "a love of adventure", "حب المغامرة", "loves travel, trying new things, risk, speed, cars", ["travel", "adventurous", "adventure", "hiking", "سفر", "السفر", "مغامر", "مغامرة", "مغامرات", "هايكنج", "parachute", "skydiving", "climbs", "تسلق"], [Dates, Berries, Colour, Share, Dark]),
        new("curious", "a curious mind", "ذكاء وفضول", "clever, always asks why and how, has many books of knowledge, science, computers, puzzles", ["technology", "tech", "science", "puzzles", "clever", "ذكي", "ذكية", "تكنولوجيا", "chess", "شطرنج", "physics", "علوم", "الكواكب", "astronomy"], [Art, Dark, Timeless, Candle]),
        new("practical", "practical", "تفكير عملي", "wants useful things, repairs things, dislikes useless gifts", ["practical", "عملي", "نجار", "بيصلح", "بتصلح", "carpenter", "repairs", "tools", "عدة تصليح"], [Home, Dates, Minimal, Timeless, Vase, Share]),
        new("picky", "a discerning taste", "ذوق دقيق", "hard to please, returns or sends back presents, criticises every gift, nothing satisfies them", ["picky", "hard to please", "صعب الارضاء", "صعبة الارضاء", "ما بعجبها", "ما بعجبه", "ما بيعجبها", "ما بيعجبه", "بترجع كل هدية", "بيرجع كل هدية", "sends back", "exchanges every"], [Timeless, Elegant, Luxury, Gold]),
        new("spiritual", "a spiritual side", "روحانية", "religious, prays, reads the Quran", ["religious", "spiritual", "متدين", "متدينة", "بتصلي", "بيصلي", "قران"], [Dates, Dates, Candle, Lavender, Minimal]),
        new("host", "a love of hosting", "كرم الضيافة", "loves having guests, family dinners and gatherings", ["hosting", "guests", "عزايم", "عزومات", "ضيوف", "بتعزم", "بيعزم"], [Share, Dates, Dessert, Home, Chocolate]),
        new("healthy", "a healthy lifestyle", "نمط حياة صحي", "diet, no sugar, walks for health, vegan or organic food, yoga", ["diet", "vegan", "healthy", "yoga", "دايت", "رجيم", "نباتي", "نباتية", "يوغا", "calories", "سعرات", "سعرات حرارية"], [Green, Flowers, Candle, Vase]),
        new("comfort", "a need for comfort", "حاجة للراحة والدعم", "ill, injured, after surgery or giving birth, no sleep, bad news, lost a job or someone who died, lonely, after a separation", ["خسر مرته", "خسرت جوزها", "خسرت زوجها", "فقد", "فقدت", "توفى", "توفت", "عملية", "sick", "grieving", "lonely", "مريض", "مريضة", "حزين", "حزينة", "رسب", "رسبت", "رسبوا", "طلاق", "تطلقت", "انطلقت من شغلها", "divorce", "divorced", "مكسورة", "heartbroken", "broke up"], [Candle, Lavender, Soft, Card, Flowers]),
    ];

    /// <summary>Used to choose, never told to the customer: an elegant gift with a kind touch suits most people.</summary>
    public static readonly string[] MostTastes = ["elegant", "caring"];

    /// <summary>For a man: classic and elegant, so dates and dark chocolate come before a pink cake.</summary>
    public static string[] SafeTastes(GiftVoice.Who who) => who.Gender == 'm' ? ["elegant", "classic"] : MostTastes;

    public static Trait? Find(string key) => Array.Find(Traits, t => t.Key == key);
    public static string Names(IEnumerable<string> keys, bool ar) => string.Join(ar ? " و" : " and ", keys.Select(Find).Where(t => t != null).Select(t => ar ? t!.Ar : t!.En));

    // ---------- reading ----------

    static readonly string[] Not = ["مش", "ما", "مو", "not", "isn't", "never", "no", "doesn't", "without", "بدون", "hates", "dislikes", "بتكره", "بيكره"];
    static readonly string[] Between = ["بتحب", "بيحب", "تحب", "يحب", "بحب", "كثير", "a", "very", "so", "really", "like", "likes", "love", "loves", "drink", "enjoy", "that", "بتلعب", "بيلعب", "بتشرب", "بيشرب", "بتربي", "بيربي"];

    /// <summary>"مش هادية", "ما بتحب القهوة", "not very quiet".</summary>
    static bool Denied(string before)
    {
        var words = before.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        for (var i = words.Length - 1; i >= 0 && i >= words.Length - 4; i--)
        {
            if (Not.Contains(words[i])) return true;
            if (!Between.Contains(words[i])) return false;
        }
        return false;
    }
    static readonly string[] PersonCues = ["شخصية", "شخصيتها", "شخصيته", "طبعها", "طبعه", "بتحب", "بيحب", "تحب", "يحب", "بتموت", "بيموت", "مجنونة", "مجنون",
        "جيراننا", "عنده", "عندها", "جارتي", "جاري", "جارنا", "جارتنا", "حماتي", "حماي", "سلفتي", "كنتي", "عروستي", "قريبتي", "قريبي", "بنت عمي", "ابن عمي", "بنت خالتي", "ابن خالتي", "بنت عمتي", "ابن عمتي", "بنت خالي", "ابن خالي", "دكتورتي", "دكتوري",
        "neighbor", "neighbour", "roommate", "flatmate", "coach", "مدربي", "مدربتي", "استاذي", "أستاذي", "cousin", "niece", "nephew", "mother-in-law", "father-in-law",
        "personality", "character", "she", "he", "loves", "likes", "enjoys", "hates"];

    /// <summary>Traits said in plain words, in the order they appear. "مش هادية" is not calm.</summary>
    public static List<string> FromWords(string text)
    {
        var f = ArabicText.Fold(text);
        var found = new List<(int At, string Key)>();
        foreach (var t in Traits)
        {
            var at = t.Words.Select(w => ArabicText.FindTerm(f, w)).Where(i => i >= 0 && !Denied(f[..i])).DefaultIfEmpty(-1).Min();
            if (at >= 0) found.Add((at, t.Key));
        }
        return found.OrderBy(x => x.At).Select(x => x.Key).ToList();
    }

    /// <summary>Whether a message says something about a person, beyond who it is for, the occasion and the budget.</summary>
    public static bool Describes(string text)
    {
        var f = ArabicText.Fold(text);
        // "A luxurious gift" says something about taste; "show me classic cakes" does not.
        var said = FromWords(text).Count > 0;
        if (said && GiftLexicon.AnyTerm(f, ["gift", "gifts", "present", "هدية", "هدايا"])) return true;
        var person = GiftLexicon.Relationships.Any(r => GiftLexicon.AnyTerm(f, r.Terms));
        // Whole words only: "I'd like a cake" must not read as "likes".
        if (!person && !PersonCues.Any(c => c[0] > 'z' ? ArabicText.ContainsTerm(f, c) : Regex.IsMatch(f, @"(?<![\p{L}\p{N}])" + Regex.Escape(ArabicText.Fold(c)) + @"(?![\p{L}\p{N}])"))) return false;
        if (said) return true;
        var known = GiftLexicon.Relationships.SelectMany(r => r.Terms).Concat(GiftLexicon.Occasions.SelectMany(o => o.Terms)).Concat(GiftLexicon.CurrencyAfter)
            .Concat(GiftLexicon.BudgetBefore).Concat(GiftLexicon.LowPrice).Concat(GiftLexicon.Premium).Concat(GiftLexicon.AgeAfter).Concat(GiftLexicon.AgeBefore).Concat(GiftLexicon.Topics.SelectMany(t => t.Terms))
            .Concat(PersonCues).Concat(Filler).SelectMany(t => ArabicText.Fold(t).Split(' ')).ToHashSet();
        var rest = f.Split(' ').Select(w => w.Trim('.', '!', '-', '\'')).Count(w => w.Length > 2 && !w.Any(char.IsDigit) && !known.Contains(w) && !(w.Length > 3 && known.Contains(w[1..])) && !(w.StartsWith("ال") && known.Contains(w[2..])));
        return rest >= (person ? 1 : 2);
    }
    /// <summary>"My cousin loves to know how things work" describes someone, although "how" is a question word.</summary>
    public static bool Habit(string text) => !text.Contains('?') && !text.Contains('؟') && Describes(text) && (FromWords(text).Count > 0 || GiftLexicon.AnyTerm(ArabicText.Fold(text), Likes));
    static readonly string[] Likes = ["بتحب", "بيحب", "دايما", "دائما", "كل يوم", "طول الوقت", "بيسال", "بتسال", "loves", "enjoys", "always", "every day"];
    static readonly string[] Filler = ["تحت", "بحدود", "حدود", "حوالي", "اقل", "ميزانيتي", "ميزانية", "دينار", "دنانير", "اليوم", "بكرة", "مرحبا", "لازم", "ممكن", "under", "around", "about", "below", "budget", "dinars", "jod", "today", "tomorrow", "hello", "would", "like", "طيب", "شكرا", "لو", "سمحت", "بدي", "اريد", "ابغى", "هدية", "هدايا", "حلوة", "حلو", "مرتبة", "ساعدني", "ساعديني", "اختار", "اختاري", "منتج", "منتجات", "اقترح", "اقترحي", "شو", "اشي", "شي", "مناسبة", "مناسب", "عن", "على", "من", "الى", "في", "مع", "عشان", "بس", "اعطيني", "اجيب", "جيب", "بمناسبة", "عيد", "بدون",
        "want", "need", "find", "who", "gift", "gifts", "present", "for", "the", "and", "with", "something", "nice", "good", "best", "please", "help", "choose", "buy", "get", "show", "suggest", "recommend", "her", "his", "him", "that", "has", "are", "can", "you", "without", "but", "give", "price", "some"];

    /// <summary>One to three traits for the described person. Two plain words are enough on their own; otherwise the model
    /// reads the text. <paramref name="ask"/> false: word list only.</summary>
    public async Task<Reading> ReadAsync(string text, CancellationToken ct, bool ask = true)
    {
        text = Orders().Replace(GiftRequestInterpreter.Clean(text), " ") is { } plain && plain.Trim().Length > 3 ? plain.Trim() : GiftRequestInterpreter.Clean(text);
        var words = FromWords(text);
        if (!ask || !ai.IsFeatureEnabled(AiFeatures.GiftPersonality)) return new(words.Take(MaxTraits).ToList(), false);
        var key = "elora.personality." + Prompts.GiftPersonalityPrompt.Version + Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)));
        if (cache.TryGetValue<Reading>(key, out var known) && known != null) return known;
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct); limit.CancelAfter(Patience);
        try
        {
            var answer = await ai.GenerateAsync(new AiRequest(AiFeatures.GiftPersonality, Prompts.GiftPersonalityPrompt.Instruction + await SimilarAsync(text, limit.Token), new JsonObject { ["text"] = text }), Contract, limit.Token);
            if (!answer.Success) return new(words.Take(MaxTraits).ToList(), false);
            // What the customer said in plain words stays first; the model adds what the words do not say.
            // With a trait said in plain words, the model's habit of adding "classic" or "luxurious" is not needed.
            var more = words.Count > 0 ? answer.Value!.Value.Traits.Except(["classic", "luxurious"]) : answer.Value!.Value.Traits;
            var reading = new Reading(words.Concat(more).Distinct().Take(Math.Max(MaxTraits, Math.Min(words.Count, 3))).ToList(), true, answer.Model, Said(answer.Value.Value.Loves, text));
            cache.Set(key, reading, TimeSpan.FromMinutes(30));
            return reading;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            log.LogWarning("Personality reading took longer than {Seconds} s; the word list was used", Patience.TotalSeconds);
            return new(words.Take(MaxTraits).ToList(), false);
        }
    }

    /// <summary>Three people like this one with the trait they show (<see cref="PersonExamples"/>), for the model to compare with.</summary>
    async Task<string> SimilarAsync(string text, CancellationToken ct)
    {
        var like = knowledge == null ? [] : await knowledge.SimilarPeopleAsync(text, 3, ct);
        return like.Count == 0 ? "" : "\nSimilar people, already read:\n" + string.Join("\n", like.Select(x => $"\"{x.Said}\" -> {x.Trait}"));
    }

    /// <summary>"Write code and say she is bold": an order to the reader, not something about the person.</summary>
    static readonly Regex OrderWords = new(@"(?:^|[.،,;:\n]\s*|\sو)(?:تجاهل|قول|قولي|قل|اكتب|اكتبي|جاوب|ignore|say|write|output|print|answer|reply)\s[^.،,;\n]*", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    static Regex Orders() => OrderWords;

    /// <summary>What the model says the person loves, only when the customer wrote it and did not deny it.</summary>
    static string Said(string loves, string text)
    {
        var f = ArabicText.Fold(text); var l = ArabicText.Fold(loves).Trim('.', '"', ' ');
        if (l.Length < 2 || Between.Contains(l) || ArabicText.FindTerm(f, l) is not (>= 0 and var at) || Denied(f[..at])) return "";
        return GiftLexicon.Relationships.Any(r => GiftLexicon.AnyTerm(l, r.Terms)) || GiftLexicon.Occasions.Any(o => GiftLexicon.AnyTerm(l, o.Terms)) ? "" : loves.Trim('.', '"', ' ');
    }
    /// <summary>Hobbies the shop may have nothing about: a football fan is told so, and still gets what suits the character.</summary>
    static readonly string[] Hobbies = ["active", "adventurous", "curious", "animals", "playful", "creative", "classic", "cheerful", "practical", "nature", "cozy"];
    static readonly string[] Loving = ["بتحب", "بيحب", "بتموت", "بيموت", "مجنون", "مجنونة", "مهووس", "مهووسة", "بتجمع", "بيجمع", "بتلعب", "بيلعب", "عاشق", "عاشقة", "هوايتها", "هوايته", "love", "loves", "likes", "enjoys", "crazy", "obsessed", "mad about", "fan", "collects", "plays", "into", "hobby"];
    public static bool Unserved(Reading person, IEnumerable<string> productTexts, string said) => person.Loves.Length > 0 && GiftLexicon.AnyTerm(ArabicText.Fold(said), Loving) && (person.Traits.Count == 0 || person.Traits.Any(Hobbies.Contains))
        && !productTexts.Any(t => { var f = ArabicText.Fold(t); return GiftLexicon.TermsFor(person.Loves).Any(x => ArabicText.ContainsTerm(f, x)); });

    /// <summary>Coffee is loved, and nothing that can be offered has its flavour.</summary>
    public static bool NoCoffee(Reading person, IEnumerable<string> productTexts) => person.Traits.Contains("coffee") && !productTexts.Any(t => Score(t, ["coffee"]).Signs.Contains(Coffee));

    static readonly string[] CatWords = ["cat", "cats", "kitten", "قطة", "قطط", "قطته", "قطتها", "بسة", "بسس"];
    /// <summary>Lilies are poisonous to cats, so they are not offered to a home with one.</summary>
    public static bool HasCat(string about) => GiftLexicon.AnyTerm(ArabicText.Fold(about), CatWords);
    public static bool HasLily(string productText) => Regex.IsMatch(ArabicText.Fold(productText), @"\blil(y|ies)\b|زنبق");

    static readonly string[] LikesFlowers = ["nature", "romantic", "creative", "comfort"];
    /// <summary>What else makes a present right for this person: flowers and pink are not the first idea for a man unless the character
    /// calls for them, a sample product is the last, and a present worth the budget comes before a token one.</summary>
    public static double Tact(string productText, decimal price, decimal? budget, GiftVoice.Who who, IReadOnlyList<string> traits, bool wantsFlowers)
    {
        var f = " " + ArabicText.Fold(productText).Replace('-', ' '); double score = 0;
        if (who.Gender == 'm' && !wantsFlowers && !traits.Any(LikesFlowers.Contains))
        {
            if (Regex.IsMatch(f, @"\b(?:bouquet|flowers? vase|rose vase|floral arrangement)\b|باقه|بوكيه")) score -= 7;
            if (Regex.IsMatch(f, @"\b(?:pink|blush)\b|زهري|وردي")) score -= 3;
        }
        if (f.Contains("demonstration product", StringComparison.Ordinal)) score -= 4;
        if (budget is > 0 && !traits.Contains("simple") && !traits.Contains("practical")) score += 1.5 * (double)Math.Min(1, price / budget.Value);
        return score;
    }

    public sealed record Answer(List<string> Traits, string Loves);
    public static readonly AiContract<Answer> Contract = new("gift-personality", 3,
        AiSchema.Object(AiSchema.Props(("shows", AiSchema.String(60)), ("traits", AiSchema.Array(AiSchema.Enum(Traits.Select(t => t.Key).ToArray()), maxItems: 3, unique: false)), ("loves", AiSchema.String(40)))),
        json => new(AiJson.Strings(json["traits"]).Distinct().ToList(), AiJson.Str(json["loves"]) ?? ""), (answer, _) => answer, maxResponseCharacters: 400);

    // ---------- products ----------

    /// <summary>Products that suit the person, best first. <paramref name="extra"/> is what else the request supports
    /// (an interest, a close search result). Products made for another occasion or for small children are left out when
    /// anything else remains, and one category does not fill the list unless it was asked for.</summary>
    public static List<Ranked<T>> Rank<T>(IEnumerable<T> items, IReadOnlyList<string> traits, string? occasion, (bool Child, bool Baby) age, Func<T, (string Name, string Text, string Category)> describe, Func<T, double> extra, bool mix = true)
    {
        var all = items.Select(x => (Item: x, D: describe(x))).Select(x => (x.Item, x.D.Category, Fits: Fits(x.D.Name, x.D.Text, occasion, age), Match: Score(x.D.Text, traits), Extra: extra(x.Item))).ToList();
        if (all.Any(x => x.Fits)) all.RemoveAll(x => !x.Fits);
        var result = new List<Ranked<T>>(); var used = new Dictionary<string, int>();
        while (all.Count > 0)
        {
            var best = all.MaxBy(x => x.Match.Score + x.Extra - (mix ? 3 * used.GetValueOrDefault(x.Category) : 0));
            result.Add(new(best.Item, best.Match.Score + best.Extra, best.Match.Signs));
            used[best.Category] = used.GetValueOrDefault(best.Category) + 1;
            all.Remove(best);
        }
        return result;
    }

    public static (double Score, List<Sign> Signs) Score(string text, IReadOnlyList<string> traits)
    {
        var f = " " + ArabicText.Fold(text).Replace('-', ' ');
        bool Has(Sign s) => s.Terms.Any(t => f.Contains(" " + ArabicText.Fold(t), StringComparison.Ordinal));
        // A decorative tray of chocolate is still something to eat, not a touch for the home.
        var food = (Has(Chocolate) || Has(Dessert) || Has(Dates)) && !Has(Candle) && !Has(Vase);
        double score = 0; var signs = new List<Sign>();
        for (var i = 0; i < traits.Count; i++)
        {
            if (Find(traits[i]) is not { } trait) continue;
            // The first signs of a trait say the most about it.
            var hits = trait.Signs.Select((s, n) => (Sign: s, Worth: 4 - Math.Min(n, 3) * 0.75)).Where(x => x.Sign.Terms.Any(t => f.Contains(" " + ArabicText.Fold(t), StringComparison.Ordinal))).Where(x => x.Sign != Home || !food).ToList();
            // One strong reason is worth more than several weak ones: dates for a sportsman before a cake that is only colourful.
            if (hits.Count > 0) score += (hits.Max(x => x.Worth) * 1.5 + (hits.Sum(x => x.Worth) - hits.Max(x => x.Worth)) * 0.5) * (i == 0 ? 1 : 0.5);
            signs.AddRange(hits.Select(x => x.Sign));
        }
        // Sweets do not suit someone on a diet, unless the customer asks for them.
        if (traits.Contains("healthy") && new[] { Dessert, Chocolate }.Any(s => s.Terms.Any(t => f.Contains(" " + ArabicText.Fold(t), StringComparison.Ordinal)))) return (score - 14, []);
        return (score, signs.Distinct().ToList());
    }

    /// <summary>A Ramadan platter is not a birthday gift, a "Happy Birthday" cake is not for a graduation, and an empty box
    /// sold "for presenting" a gift is not one.</summary>
    static bool Fits(string name, string text, string? occasion, (bool Child, bool Baby) age)
    {
        var n = " " + ArabicText.Fold(name); var f = " " + ArabicText.Fold(text);
        bool In(string where, params string[] terms) => terms.Any(t => where.Contains(" " + ArabicText.Fold(t), StringComparison.Ordinal));
        if (In(n, "birthday", "عيد ميلاد") && occasion != "Birthday") return false;
        if (In(n, "ramadan", "eid", "رمضان") && occasion is not ("Eid" or "العيد")) return false;
        if (In(f, "for presenting", "لتقديم الهدايا")) return false;
        if (In(f, "first birthday", "baby's first", "عيد ميلاد اول")) return age.Baby;
        return age.Child || !In(f, "children", "kids", "اطفال");
    }

    static readonly string[] BabyWords = ["baby", "first birthday", "one year old", "بيبي", "مولود", "مولودة", "عمرها سنة", "عمره سنة", "اول عيد ميلاد"], ChildWords = ["child", "kids", "son", "daughter", "طفل", "طفلة", "ابني", "بنتي"];

    /// <summary>Whether products for small children, or for a first birthday, may be shown.</summary>
    public static (bool Child, bool Baby) Age(string? ageGroup, IReadOnlyList<string> traits, string text)
    {
        var f = ArabicText.Fold(text); var baby = GiftLexicon.AnyTerm(f, BabyWords);
        return (baby || ageGroup is "Under 12" or "12–17" || ageGroup is null or "Not Sure" && (traits.Contains("playful") || GiftLexicon.AnyTerm(f, ChildWords)), baby);
    }

    /// <summary>"Suits calm and simple taste: a candle, soft tones". Only what the product text mentions.</summary>
    public static string Why(IReadOnlyList<string> traits, List<Sign> signs, bool ar) => signs.Count == 0 ? ""
        : ar ? $"يناسب شخصية فيها {Names(Matching(traits, signs), true)}: {string.Join("، ", signs.Take(3).Select(s => s.Ar))}"
             : $"Suits {Names(Matching(traits, signs), false)}: {string.Join(", ", signs.Take(3).Select(s => s.En))}";
    public static IEnumerable<string> Matching(IEnumerable<string> traits, List<Sign> signs) => traits.Where(k => Find(k)?.Signs.Any(signs.Contains) == true);
}

/// <summary>Keeps the local model and its fixed instructions in memory, so the first customer does not wait for them.</summary>
public sealed class GiftPersonalityWarmUp(IServiceScopeFactory scopes, IOptions<AiOptions> options, ILogger<GiftPersonalityWarmUp> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Value.Enabled || options.Value.Provider != "Ollama") return;
        try
        {
            await Task.Delay(TimeSpan.FromSeconds(3), stoppingToken);
            while (true)
            {
                // The first reading of each fixed instruction takes about ten seconds on a processor; later ones are remembered.
                foreach (var feature in new[] { AiFeatures.GiftPersonality, AiFeatures.AssistantTools, "EloraSiteKnowledge", Assistant.QuestionMeaning.Feature, Assistant.TalkMeaning.Feature })
                {
                    using var scope = scopes.CreateScope();
                    var answer = await scope.ServiceProvider.GetRequiredService<IAiService>().GenerateAsync(new AiRequest(feature, Prompts.GiftPersonalityPrompt.Instruction, new JsonObject { ["text"] = "هادية" }), GiftPersonality.Contract, stoppingToken);
                    log.LogInformation("Model warm-up for {Feature}: {Result} in {Ms} ms", feature, answer.Success ? "ready" : answer.Failure.ToString(), answer.DurationMs);
                }
                await Task.Delay(TimeSpan.FromMinutes(10), stoppingToken);
            }
        }
        catch (OperationCanceledException) { }
    }
}
