using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai;

/// <summary>Text folding for Arabic/English matching. Folding is only used to compare text; the customer's original
/// words are what get stored, shown and sent to the model.</summary>
public static partial class ArabicText
{
    /// <summary>Arabic-Indic (٠-٩) and Persian (۰-۹) digits → 0-9; Arabic decimal/thousands separators → . and nothing.</summary>
    public static string NormalizeDigits(string? s)
    {
        if (string.IsNullOrEmpty(s)) return s ?? "";
        var b = new StringBuilder(s.Length);
        foreach (var c in s)
            b.Append(c switch
            {
                >= '٠' and <= '٩' => (char)('0' + (c - '٠')),
                >= '۰' and <= '۹' => (char)('0' + (c - '۰')),
                '٫' => '.', // ٫ decimal separator
                '٬' => '\0', // ٬ thousands separator
                _ => c
            });
        return b.ToString().Replace("\0", "");
    }

    /// <summary>Lower-case, digits normalized, diacritics/tatweel removed, alef/ya/ta-marbuta/hamza forms unified,
    /// punctuation spaced, whitespace collapsed. "الشوكولاتة" and "شوكولاته" fold to comparable forms.</summary>
    public static string Fold(string? s)
    {
        if (string.IsNullOrWhiteSpace(s)) return "";
        s = NormalizeDigits(s).ToLowerInvariant();
        var b = new StringBuilder(s.Length);
        foreach (var c in s)
        {
            if (c is >= 'ً' and <= 'ٟ' or 'ٰ' or 'ـ') continue; // tashkeel, superscript alef, tatweel
            b.Append(c switch
            {
                'أ' or 'إ' or 'آ' or 'ٱ' => 'ا',
                'ى' => 'ي',
                'ة' => 'ه',
                'ؤ' => 'و',
                'ئ' => 'ي',
                '’' or '‘' or '`' => '\'',
                '،' or '؛' or '؟' => ' ',
                _ => c
            });
        }
        return Spaces().Replace(Punct().Replace(b.ToString(), " "), " ").Trim();
    }

    // Common Arabic proclitics: "و", "ب", "ل", "ف", "ك" and the article, alone or combined ("بال", "وال", "لل").
    const string Prefix = @"(?:(?:و|ف)?(?:ب|ل|ك)?(?:ال|ل)?)";

    /// <summary>Whole-word match of a folded term inside folded text, allowing Arabic proclitics on the first word
    /// (so "للشوكولاته" and "بالورد" match "شوكولاته" and "ورد"). Terms are folded first.</summary>
    public static bool ContainsTerm(string foldedText, string term) => FindTerm(foldedText, term) >= 0;

    public static int FindTerm(string foldedText, string term)
    {
        var t = Fold(term);
        if (t.Length == 0 || foldedText.Length == 0) return -1;
        var arabic = t[0] is >= '؀' and <= 'ۿ';
        var m = Regex.Match(foldedText, @"(?<![\p{L}\p{N}])" + (arabic ? Prefix : "") + Regex.Escape(t) + @"(?![\p{L}\p{N}])");
        if (m.Success) return m.Index;
        // One-letter typos in longer English words ("birthdy", "choclate"). Arabic is matched through folding and listed variants.
        if (arabic || t.Length < 5 || t.Contains(' ')) return -1;
        foreach (Match w in Regex.Matches(foldedText, @"[a-z]{4,}"))
            if (w.Value[0] == t[0] && Math.Abs(w.Value.Length - t.Length) <= 1 && Distance(w.Value, t) <= 1) return w.Index;
        return -1;
    }

    static int Distance(string a, string b)
    {
        var d = new int[a.Length + 1, b.Length + 1];
        for (var i = 0; i <= a.Length; i++) d[i, 0] = i;
        for (var j = 0; j <= b.Length; j++) d[0, j] = j;
        for (var i = 1; i <= a.Length; i++)
            for (var j = 1; j <= b.Length; j++)
                d[i, j] = Math.Min(Math.Min(d[i - 1, j] + 1, d[i, j - 1] + 1), d[i - 1, j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
        return d[a.Length, b.Length];
    }

    [GeneratedRegex(@"[!""#$%&()*+,/:;<=>?@\[\\\]^_{|}~«»…“”]")] private static partial Regex Punct();
    [GeneratedRegex(@"\s+")] private static partial Regex Spaces();
}

/// <summary>Numbers written as digits (either script) or words (MSA, Jordanian dialect, English) with their position
/// in the folded text. "خمسة وعشرين" = 25, "خمسطعش" = 15, "twenty-five" = 25, "مية وخمسين" = 150.</summary>
public static partial class NumberWords
{
    public sealed record Mention(decimal Value, int Start, int End, bool Written);

    static readonly Dictionary<string, int> Words = Build();
    static Dictionary<string, int> Build()
    {
        var d = new Dictionary<string, int>();
        void Add(int v, params string[] ws) { foreach (var w in ws) d[ArabicText.Fold(w)] = v; }
        Add(1, "واحد", "وحده", "one"); Add(2, "اثنين", "اثنان", "تنين", "ثنين", "two"); Add(3, "ثلاث", "ثلاثه", "تلات", "تلاته", "three");
        Add(4, "اربع", "اربعه", "four"); Add(5, "خمس", "خمسه", "five"); Add(6, "ست", "سته", "six"); Add(7, "سبع", "سبعه", "seven");
        Add(8, "ثمان", "ثماني", "ثمانيه", "تمن", "تمنيه", "ثمنيه", "eight"); Add(9, "تسع", "تسعه", "nine"); Add(10, "عشر", "عشره", "ten");
        Add(11, "احدعش", "حدعش", "احد عشر", "eleven"); Add(12, "اطنعش", "اثنعش", "ثنعش", "twelve"); Add(13, "تلطعش", "ثلطعش", "thirteen");
        Add(14, "اربعطعش", "fourteen"); Add(15, "خمسطعش", "خمستعش", "fifteen"); Add(16, "ستطعش", "sixteen"); Add(17, "سبعطعش", "seventeen");
        Add(18, "تمنطعش", "ثمنطعش", "eighteen"); Add(19, "تسعطعش", "nineteen");
        Add(20, "عشرين", "عشرون", "twenty"); Add(30, "ثلاثين", "ثلاثون", "تلاتين", "thirty"); Add(40, "اربعين", "اربعون", "forty", "fourty");
        Add(50, "خمسين", "خمسون", "fifty"); Add(60, "ستين", "ستون", "sixty"); Add(70, "سبعين", "سبعون", "seventy");
        Add(80, "ثمانين", "ثمانون", "تمانين", "eighty"); Add(90, "تسعين", "تسعون", "ninety");
        Add(100, "مئه", "ميه", "مايه", "مائه", "مية", "hundred"); Add(200, "مئتين", "ميتين", "مئتان", "مايتين"); Add(300, "ثلاثمئه", "تلتميه", "ثلثميه");
        Add(500, "خمسمئه", "خمسميه"); Add(1000, "الف", "thousand");
        return d;
    }

    /// <summary>A number word, also with a joined "و" / "ب" / "ل" / "ف" / "بال" ("بخمسين", "وعشرين", "بمية").</summary>
    static bool TryWord(string w, out int value)
    {
        if (Words.TryGetValue(w, out value)) return true;
        foreach (var p in new[] { "وبال", "بال", "وب", "و", "ب", "ل", "ف" })
            if (w.Length > p.Length + 2 && w.StartsWith(p, StringComparison.Ordinal) && Words.TryGetValue(w[p.Length..], out value)) return true;
        return false;
    }

    public static List<Mention> Find(string folded)
    {
        var result = new List<Mention>();
        foreach (Match m in Digits().Matches(folded))
            if (decimal.TryParse(m.Value, NumberStyles.Number, CultureInfo.InvariantCulture, out var v)) result.Add(new(v, m.Index, m.Index + m.Length, false));
        // Written numbers: runs of number words joined by "و" / "and" / "-".
        var tokens = Token().Matches(folded).Select(t => (Text: t.Value, t.Index)).ToList();
        for (var i = 0; i < tokens.Count; i++)
        {
            decimal total = 0, current = 0; int start = -1, end = -1, j = i; var any = false;
            while (j < tokens.Count)
            {
                var w = tokens[j].Text;
                if (any && w is "و" or "and" or "-") { j++; continue; }
                int value;
                if (!TryWord(w, out value)) break;
                if (w == "عشر" && current is > 0 and < 10) { current += 10; } // "خمسة عشر"
                else if (value is 100 or 1000 && current is > 0 and < 10) current *= value;
                else if (value == 1000) { total += (current == 0 ? 1 : current) * 1000; current = 0; }
                else current += value;
                if (start < 0) start = tokens[j].Index;
                end = tokens[j].Index + w.Length; any = true; j++;
            }
            if (any)
            {
                // "a hundred" / "مية" alone
                result.Add(new(total + current, start, end, true));
                i = j - 1;
            }
        }
        return result.OrderBy(r => r.Start).ToList();
    }

    [GeneratedRegex(@"(?<![\d.])\d+(?:\.\d+)?(?![\d])")] private static partial Regex Digits();
    [GeneratedRegex(@"[\p{L}]+|-")] private static partial Regex Token();
}

/// <summary>Bilingual (English, Modern Standard Arabic, Jordanian dialect) vocabulary for gifts: interests/categories,
/// occasions, relationships, negation, price wording and surprise requests. One table shared by request interpretation
/// and evidence matching, so "شوكولاته", "شوكلت" and "chocolate" are the same concept everywhere.</summary>
public static class GiftLexicon
{
    public sealed record Concept(string Key, string Label, string LabelAr, string? Category, string[] Terms, bool Interest = true);

    /// <summary>Interests and categories. Label = the form's interest value (English, stable); Category = catalogue category.</summary>
    public static readonly Concept[] Topics =
    [
        new("chocolate", "Chocolate", "الشوكولاتة", "Chocolate", ["chocolate", "chocolates", "choclate", "chocolat", "choco", "cocoa", "شوكولاتة", "شوكولاته", "شوكولاتا", "شوكلاته", "شوكلاتة", "شوكلت", "شوكليت", "شيكولاته", "شيكولاتة", "شوكولا", "كاكاو"]),
        new("flowers", "Flowers", "الزهور", "Flowers", ["flowers", "flower", "roses", "rose", "bouquet", "floral", "ورد", "ورود", "وردة", "زهور", "زهرة", "بوكيه", "بوكيه ورد", "باقة ورد", "باقة"]),
        new("cakes", "Sweets & cakes", "الحلويات والكيك", "Cakes", ["sweets & cakes", "cake", "cakes", "cupcake", "cupcakes", "dessert", "desserts", "sweets", "candy", "كيك", "كيكة", "كعكة", "كعك", "تورتة", "تورته", "جاتو", "حلويات", "سكاكر"]),
        new("giftbox", "Gift box", "بوكس هدايا", "Gifts", ["gift box", "giftbox", "gift boxes", "hamper", "gift set", "بوكس هدايا", "بوكس", "بوكسات", "صندوق هدايا", "سلة هدايا", "سلة", "طقم هدايا"], Interest: false),
        new("coffee", "Coffee", "القهوة", null, ["coffee", "espresso", "قهوة", "قهوه", "كوفي", "اسبريسو"]),
        new("reading", "Reading", "القراءة", null, ["reading", "books", "book", "novels", "قراءة", "كتب", "كتاب", "روايات"]),
        new("fashion", "Fashion", "الأزياء", null, ["fashion", "clothes", "clothing", "موضة", "ملابس", "لبس", "أزياء"]),
        new("beauty", "Beauty & self-care", "الجمال والعناية", null, ["beauty & self-care", "beauty", "makeup", "skincare", "skin care", "self-care", "perfume", "perfumes", "مكياج", "عناية", "سكين كير", "عطر", "عطور", "بيرفيوم"]),
        new("decor", "Home decor", "ديكور المنزل", null, ["home decor", "decor", "décor", "ديكور"]),
        new("art", "Art", "الفن", null, ["art", "painting", "drawing", "رسم", "فن", "لوحات"]),
        new("music", "Music", "الموسيقى", null, ["music", "songs", "موسيقى", "اغاني", "أغاني"]),
        new("sports", "Sports", "الرياضة", null, ["sports", "sport", "gym", "football", "fitness", "رياضة", "جيم", "كورة", "كرة قدم"]),
        new("travel", "Travel", "السفر", null, ["travel", "traveling", "trips", "سفر", "رحلات"]),
        new("cooking", "Cooking", "الطبخ", null, ["cooking", "baking", "طبخ", "الطبخ"]),
        new("gaming", "Gaming", "الألعاب الإلكترونية", null, ["gaming", "video games", "playstation", "جيمنج", "بلايستيشن", "العاب فيديو"]),
        new("tech", "Technology", "التكنولوجيا", null, ["technology", "tech", "gadgets", "تكنولوجيا", "تقنية", "الكترونيات"]),
        new("plants", "Plants", "النباتات", null, ["plants", "gardening", "نباتات", "زرع", "حديقة"]),
        new("jewelry", "Jewelry", "المجوهرات", null, ["jewelry", "jewellery", "accessories", "مجوهرات", "اكسسوارات", "إكسسوارات"]),
        new("candles", "Candles", "الشموع", null, ["candles", "candle", "scented candle", "شموع", "شمعة", "شمع"]),
        new("teddy", "Teddy bears", "الدباديب", null, ["teddy bears", "teddy", "teddy bear", "دبدوب", "دباديب"]),
        new("stitch", "Stitch", "ستيتش", null, ["stitch", "ستيتش", "ستتش"]),
        new("dates", "Dates", "التمر", null, ["dates", "stuffed dates", "تمر", "تمور"]),
        new("kids", "Kids & toys", "ألعاب الأطفال", null, ["kids & toys", "toys", "toy", "ألعاب أطفال", "العاب اطفال", "دمى"])
    ];

    /// <summary>Allergens: exclusion only. The catalogue certifies none, so food categories fail closed when one is declared.</summary>
    public static readonly Concept[] Allergens =
    [
        new("nuts", "Nuts", "المكسرات", null, ["nuts", "nut", "peanut", "peanuts", "almond", "almonds", "hazelnut", "hazelnuts", "مكسرات", "فول سوداني", "بندق", "لوز", "فستق"], false),
        new("dairy", "Dairy", "الألبان", null, ["milk", "dairy", "lactose", "حليب", "ألبان", "البان", "لاكتوز"], false),
        new("gluten", "Gluten", "الغلوتين", null, ["gluten", "wheat", "غلوتين", "جلوتين", "قمح"], false)
    ];

    /// <summary>Colours: credited only when written in the product's own data.</summary>
    public static readonly Concept[] Colors =
    [
        new("black", "black", "أسود", null, ["black", "أسود", "اسود", "سوداء"], false),
        new("white", "white", "أبيض", null, ["white", "أبيض", "ابيض", "بيضاء"], false),
        new("pink", "pink", "وردي", null, ["pink", "وردي", "زهري"], false),
        new("red", "red", "أحمر", null, ["red", "أحمر", "احمر", "حمراء"], false)
    ];

    /// <summary>Occasion words for matching product text (Phase 2 behaviour) and request interpretation.</summary>
    public static readonly (string Occasion, string? OtherEn, string? OtherAr, string[] Terms)[] Occasions =
    [
        ("Mother's Day", null, null, ["mother's day", "mothers day", "mother day", "عيد الام", "عيد الأم"]),
        ("Birthday", null, null, ["birthday", "bday", "b-day", "birth day", "عيد ميلاد", "عيد ميلادها", "عيد ميلاده", "ميلاد", "ميلادها", "ميلاده", "بيرثدي", "برثدي", "بيرثداي"]),
        ("Graduation", null, null, ["graduation", "graduating", "grad", "تخرج", "تخرجها", "تخرجه", "تخريج", "حفلة تخرج"]),
        ("Wedding", null, null, ["wedding", "marriage", "عرس", "عرسها", "عرسه", "زفاف", "زواج", "جيزة", "جيزتها", "عروس", "عرسان", "bride", "newlyweds"]),
        ("Engagement", null, null, ["engagement", "engaged", "خطوبة", "خطوبتها", "خطوبته", "خطبة"]),
        ("Anniversary", null, null, ["anniversary", "ذكرى", "ذكرى زواج", "ذكرى زواجنا", "سنوية"]),
        ("Congratulations", null, null, ["congratulations", "congrats", "promotion", "new baby", "مبروك", "تهنئة", "نجح", "نجحت", "نجاح", "نجاحها", "نجاحه", "ترقية", "ترقيتها", "مولود", "مولودة", "بيبي جديد"]),
        ("Thank You", null, null, ["thank you", "thanks", "appreciation", "شكر", "شكرا", "تقدير"]),
        ("Just Because", null, null, ["just because", "no occasion", "no reason", "بدون مناسبة", "بلا مناسبة", "من غير مناسبة", "بدون سبب"]),
        ("Other", "Valentine's Day", "عيد الحب", ["valentine", "valentine's", "valentines", "عيد الحب", "فالنتاين"]),
        ("Other", "Eid", "العيد", ["eid", "ramadan", "عيد الفطر", "عيد الاضحى", "العيد", "عيدية", "رمضان"]),
        ("Other", "New baby", "مولود جديد", ["baby shower", "استقبال مولود"]),
        ("Other", "Housewarming", "بيت جديد", ["housewarming", "new house", "new home", "بيت جديد", "بيتهم الجديد", "بيتها الجديد", "بيته الجديد"])
    ];

    public static readonly (string Relationship, string? OtherEn, string? OtherAr, string[] Terms)[] Relationships =
    [
        ("Mother", null, null, ["mom", "mum", "mother", "mommy", "my mom", "امي", "أمي", "ماما", "والدتي", "يما", "امنا"]),
        ("Father", null, null, ["dad", "father", "daddy", "ابوي", "أبوي", "بابا", "والدي", "ابي", "أبي", "يابا"]),
        ("Sister", null, null, ["sister", "sis", "اختي", "أختي", "خيتي", "اخواتي", "أخواتي"]),
        ("Brother", null, null, ["brother", "bro", "اخوي", "أخوي", "اخي", "أخي", "خيي"]),
        ("Friend", null, null, ["friend", "friends", "bestie", "bff", "best friend", "bestfriend", "صاحبتي", "صاحبي", "صديقتي", "صديقي", "رفيقتي", "رفيقي", "صحبتي", "صحابي", "اصحابي", "صاحباتي", "صديقاتي", "رفقاتي"]),
        ("Partner", null, null, ["wife", "husband", "fiance", "fiancé", "fiancee", "fiancée", "girlfriend", "boyfriend", "partner", "زوجتي", "زوجي", "مرتي", "جوزي", "خطيبتي", "خطيبي", "حبيبتي", "حبيبي"]),
        ("Colleague", null, null, ["colleague", "coworker", "co-worker", "boss", "manager", "زميلي", "زميلتي", "مديري", "مديرتي", "زملائي"]),
        ("Other", "Grandmother", "جدتي", ["grandma", "grandmother", "جدتي", "ستي", "تيتا"]),
        ("Other", "Grandfather", "جدي", ["grandpa", "grandfather", "جدي", "سيدي"]),
        ("Other", "Daughter", "ابنتي", ["daughter", "بنتي", "ابنتي"]),
        ("Other", "Son", "ابني", ["son", "ابني", "ولدي"]),
        ("Other", "Aunt", "عمتي/خالتي", ["aunt", "auntie", "عمتي", "خالتي"]),
        ("Other", "Uncle", "عمي/خالي", ["uncle", "عمي", "خالي"]),
        ("Other", "Teacher", "معلمتي", ["teacher", "معلمتي", "معلمي", "استاذتي", "أستاذتي", "استاذي", "مدرس", "مدرسي"])
    ];

    /// <summary>Negation/exclusion cues. Only the words that follow a cue are treated as exclusions.</summary>
    public static readonly string[] NegationCues =
    [
        "بدون", "من غير", "بلا", "بلاش", "ما بدي", "مابدي", "مش بدي", "ما بدها", "ما بده", "ما يكون فيها", "ما يكون فيه", "ما تكون فيها", "مش فيها",
        "ما فيها", "تجنب", "ابعد عن", "ممنوع", "عندها حساسية من", "عنده حساسية من", "عندها حساسية على", "حساسية من", "حساسية على", "حساسية",
        "ما بتحب", "ما بيحب", "ما بحب", "مش بتحب", "مش بيحب", "بتكره", "بيكره", "غير",
        "without", "except", "excluding", "exclude", "avoid", "no", "not", "don't want", "dont want", "doesn't like", "does not like", "doesnt like", "hates", "allergic to", "allergy to", "but not", "anything but", "nothing with"
    ];

    public static readonly string[] AllergyCues = ["allerg", "حساسية", "حساسيه"];

    public static readonly string[] LowPrice = ["مش غالي", "مش غالية", "ما تكون غالية", "ما يكون غالي", "مش مكلف", "مش مكلفة", "رخيص", "رخيصة", "على قد الحال", "على قد الإيد", "cheap", "affordable", "not expensive", "inexpensive", "budget friendly", "budget-friendly"];
    public static readonly string[] Premium = ["فخم", "فخمة", "راقي", "راقية", "مرتب", "مرتبة", "شيك", "luxury", "luxurious", "premium", "fancy", "elegant", "classy"];
    public static readonly string[] Surprise = ["surprise me", "surprise", "anything", "you choose", "you pick", "فاجئني", "فاجئيني", "فاجئنا", "سربرايز", "اختار انت", "اختاري انت", "انت اختار", "انتي اختاري", "اي اشي", "أي إشي", "اي شي", "أي شي", "اي هدية"];
    public static readonly string[] NotSure = ["not sure", "no idea", "don't know", "dont know", "مش عارف", "مش عارفة", "مش متاكد", "مش متأكد", "مش متأكدة", "ما بعرف", "مابعرف", "ما بدري", "مش عارفين"];

    /// <summary>Words that never become an exclusion even after a negation cue ("ما تكون غالية", "مش متأكد").</summary>
    public static readonly string[] NonItems = ["غالي", "غالية", "غاليه", "مكلف", "مكلفة", "كثير", "كتير", "متاكد", "متأكد", "متأكدة", "عارف", "عارفة", "اعرف", "بعرف", "ادري", "بدري", "مناسبة", "سبب", "expensive", "sure", "know", "too", "much", "idea", "occasion", "reason", "more", "than", "over", "above", "jd", "jod", "دينار", "دنانير"];

    public static readonly string[] CurrencyAfter = ["دينار", "دنانير", "دينارات", "ليرة", "ليرات", "jd", "jds", "jod", "dinar", "dinars", "د.ا", "د ا"];
    /// <summary>Currencies other than the Jordanian dinar. An amount written with one is never treated as a JOD budget.</summary>
    public static readonly (string Code, string[] Symbols, string[] Terms)[] ForeignCurrencies =
    [
        ("USD", ["$"], ["usd", "dollar", "dollars", "دولار", "دولارات"]),
        ("EUR", ["€"], ["eur", "euro", "euros", "يورو"]),
        ("GBP", ["£"], ["gbp", "pound", "pounds", "استرليني", "إسترليني"]),
        ("SAR", [], ["sar", "riyal", "riyals", "ريال", "ريالات"]),
        ("AED", [], ["aed", "dirham", "dirhams", "درهم", "دراهم"]),
        ("EGP", [], ["egp", "جنيه", "جنيهات"]),
        ("ILS", ["₪"], ["ils", "shekel", "shekels", "شيكل", "شيكلات", "شواكل"])
    ];

    /// <summary>The foreign currency written right next to a number ("$50", "50 USD", "خمسين دولار"), or null.</summary>
    public static string? ForeignCurrencyNear(string foldedBefore, string foldedAfter)
    {
        var tail = foldedBefore.Length > 3 ? foldedBefore[^3..] : foldedBefore;
        var head = foldedAfter.Length > 3 ? foldedAfter[..3] : foldedAfter;
        var window = foldedAfter.Length > 12 ? foldedAfter[..12] : foldedAfter;
        var lastWord = foldedBefore.TrimEnd().Split(' ').LastOrDefault() ?? "";
        foreach (var (code, symbols, terms) in ForeignCurrencies)
            if (symbols.Any(x => tail.Contains(x) || head.Contains(x)) || terms.Any(t => ArabicText.ContainsTerm(window, t) || ArabicText.Fold(t) == lastWord)) return code;
        return null;
    }

    /// <summary>Folding drops symbols, so currency signs are spelled out first ("$50" → " usd 50").</summary>
    public static string SpellCurrencySymbols(string text)
    {
        foreach (var (code, symbols, _) in ForeignCurrencies)
            foreach (var sym in symbols) text = text.Replace(sym, " " + code.ToLowerInvariant() + " ");
        return text;
    }

    public static readonly string[] BudgetBefore = ["بحدود", "حدود", "حوالي", "تقريبا", "تقريباً", "ميزانيتي", "ميزانية", "الميزانية", "ميزانيتنا", "بميزانية", "budget", "under", "below", "less than", "up to", "upto", "max", "maximum", "within", "around", "about", "approximately", "اقل من", "أقل من", "تحت", "لحد", "ما يزيد عن", "مش اكثر من", "مش أكثر من", "ما تزيد عن", "بسعر", "سعرها", "سعره", "تبعي", "بين", "between", "رينج", "رنج", "الرينج", "الرنج", "range", "price range"];
    public static readonly string[] AgeAfter = ["سنة", "سنه", "سنين", "سنوات", "عام", "years", "year", "yrs", "yo", "y/o", "year-old", "years-old"];
    public static readonly string[] AgeBefore = ["عمرها", "عمره", "عمر", "عمري", "بعمر", "age", "aged", "turning", "بتكمل", "بيكمل", "رح تصير"];
    public static readonly (string Group, string[] Terms)[] AgeGroups =
    [
        ("Under 12", ["طفل", "طفلة", "اطفال", "أطفال", "بيبي", "kid", "child", "baby", "toddler"]),
        ("12–17", ["مراهق", "مراهقة", "teen", "teenager"]),
        ("51+", ["كبير بالعمر", "كبيرة بالعمر", "ختيار", "ختيارة", "elderly", "senior"])
    ];

    public static IEnumerable<Concept> All => Topics.Concat(Allergens).Concat(Colors);

    /// <summary>The concept a single value names (label, any term, Arabic label), or null.</summary>
    public static Concept? ConceptOf(string? value)
    {
        var f = ArabicText.Fold(value);
        if (f.Length == 0) return null;
        return All.FirstOrDefault(c => ArabicText.Fold(c.Label) == f || ArabicText.Fold(c.LabelAr) == f || c.Key == f || c.Terms.Any(t => ArabicText.Fold(t) == f))
               ?? All.FirstOrDefault(c => c.Terms.Any(t => ArabicText.ContainsTerm(f, t)) && f.Split(' ').Length <= 3);
    }

    /// <summary>Terms that count as the same thing as <paramref name="value"/> when matching product text.</summary>
    public static string[] TermsFor(string value) => ConceptOf(value) is { } c ? [.. c.Terms, c.Label, c.LabelAr] : [value.Trim()];

    public static bool Mentions(string foldedText, Concept c) => c.Terms.Append(c.Label).Append(c.LabelAr).Any(t => ArabicText.ContainsTerm(foldedText, t));

    public static bool AnyTerm(string foldedText, IEnumerable<string> terms) => terms.Any(t => ArabicText.ContainsTerm(foldedText, t));
}
