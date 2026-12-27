using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai;

/// <summary>How the assistant talks about a described person: who it is, what was understood, and why each gift suits. Every sentence
/// is written here, not by the model: a reason is used only when the product's own text shows its <see cref="GiftPersonality.Sign"/>.</summary>
public static class GiftVoice
{
    /// <summary>The person as the customer named them. Gender: 'm', 'f' or '?' (then neutral words are used).</summary>
    public sealed record Who(string Ar, string En, char Gender)
    {
        public static readonly Who Unknown = new("", "", '?');
        public bool Known => Ar.Length > 0;
    }

    static readonly (string[] Terms, string Ar, string En, char Gender)[] People = Build();

    static (string[], string, string, char)[] Build()
    {
        var list = new List<(string[], string, string, char)>
        {
            (["امي", "ماما", "والدتي", "يما", "mother", "mom", "mum"], "أمك", "mother", 'f'), (["ابوي", "بابا", "والدي", "ابي", "يابا", "father", "dad"], "أبوك", "father", 'm'),
            (["اختي", "خيتي", "sister"], "أختك", "sister", 'f'), (["اخوي", "اخي", "خيي", "brother"], "أخوك", "brother", 'm'),
            (["صاحبتي", "صديقتي", "رفيقتي", "صحبتي", "girl friend"], "صاحبتك", "friend", 'f'), (["صاحبي", "صديقي", "رفيقي"], "صاحبك", "friend", 'm'), (["best friend", "friend"], "", "friend", '?'),
            (["زوجتي", "مرتي", "wife"], "زوجتك", "wife", 'f'), (["زوجي", "جوزي", "husband"], "زوجك", "husband", 'm'), (["خطيبتي", "fiancee", "fiancée"], "خطيبتك", "fiancée", 'f'), (["خطيبي", "fiance", "fiancé"], "خطيبك", "fiancé", 'm'),
            (["حبيبتي", "girlfriend"], "حبيبتك", "girlfriend", 'f'), (["حبيبي", "boyfriend"], "حبيبك", "boyfriend", 'm'),
            (["زميلتي"], "زميلتك", "colleague", 'f'), (["زميلي"], "زميلك", "colleague", 'm'), (["colleague", "coworker", "co-worker"], "", "colleague", '?'), (["مديرتي"], "مديرتك", "manager", 'f'), (["مديري"], "مديرك", "manager", 'm'), (["boss"], "", "boss", '?'), (["manager"], "", "manager", '?'),
            (["ستي", "جدتي", "تيتا", "grandma", "grandmother"], "ستك", "grandmother", 'f'), (["جدي", "سيدي", "grandpa", "grandfather"], "جدك", "grandfather", 'm'),
            (["بنتي", "ابنتي", "daughter"], "بنتك", "daughter", 'f'), (["ابني", "ولدي", "son"], "ابنك", "son", 'm'),
            (["خالتي"], "خالتك", "aunt", 'f'), (["عمتي"], "عمتك", "aunt", 'f'), (["aunt", "auntie"], "", "aunt", 'f'), (["خالي"], "خالك", "uncle", 'm'), (["عمي"], "عمك", "uncle", 'm'), (["uncle"], "", "uncle", 'm'),
            (["حماتي", "mother-in-law", "mother in law"], "حماتك", "mother-in-law", 'f'), (["حماي", "father-in-law", "father in law"], "حماك", "father-in-law", 'm'), (["سلفتي", "sister-in-law"], "سلفتك", "sister-in-law", 'f'), (["كنتي"], "كنتك", "daughter-in-law", 'f'), (["brother-in-law"], "", "brother-in-law", 'm'),
            (["جارتي", "جارتنا"], "جارتك", "neighbour", 'f'), (["جاري", "جارنا"], "جارك", "neighbour", 'm'), (["neighbor", "neighbour"], "", "neighbour", '?'),
            (["معلمتي", "استاذتي"], "معلمتك", "teacher", 'f'), (["معلمي", "استاذي"], "أستاذك", "teacher", 'm'), (["teacher"], "", "teacher", '?'), (["دكتورتي"], "دكتورتك", "doctor", 'f'), (["دكتوري"], "دكتورك", "doctor", 'm'),
            (["مدربتي"], "مدربتك", "coach", 'f'), (["مدربي"], "مدربك", "coach", 'm'), (["coach"], "", "coach", '?'), (["قريبتي"], "قريبتك", "relative", 'f'), (["قريبي"], "قريبك", "relative", 'm'), (["عروستي"], "عروستك", "bride", 'f'),
            (["cousin"], "", "cousin", '?'), (["niece"], "", "niece", 'f'), (["nephew"], "", "nephew", 'm'), (["roommate", "flatmate"], "", "roommate", '?'),
        };
        // "بنت عمي", "ابن خالتي", "مرت خالي", "جوز اختي".
        foreach (var (kin, your) in new[] { ("عمي", "عمك"), ("عمتي", "عمتك"), ("خالي", "خالك"), ("خالتي", "خالتك"), ("اختي", "أختك"), ("اخوي", "أخوك"), ("اخي", "أخوك") })
            foreach (var (link, show, gender) in new[] { ("بنت", "بنت", 'f'), ("ابن", "ابن", 'm'), ("مرت", "مرت", 'f'), ("زوجة", "زوجة", 'f'), ("جوز", "زوج", 'm'), ("زوج", "زوج", 'm') })
                list.Add(([$"{link} {kin}"], $"{show} {your}", link is "بنت" or "ابن" ? kin is "اختي" or "اخوي" or "اخي" ? gender == 'f' ? "niece" : "nephew" : "cousin" : "relative", gender));
        return list.Select(x => (x.Item1.Select(ArabicText.Fold).ToArray(), x.Item2, x.Item3, x.Item4)).ToArray();
    }

    /// <summary>The first person named; of two names at the same place the longer one ("بنت عمي", not "عمي").</summary>
    static (int At, int Length, Who Who)? First(string folded) => People.SelectMany(p => p.Terms.Select(t => (At: Exact(folded, t), t.Length, Who: new Who(p.Ar.Length > 0 ? p.Ar : "-", p.En, p.Gender))))
        .Where(x => x.At >= 0).OrderBy(x => x.At).ThenByDescending(x => x.Length).Select(x => ((int, int, Who)?)x).FirstOrDefault();
    /// <summary>No typo tolerance here: "bother" is not a brother, "sin" is not a son.</summary>
    static int Exact(string folded, string term) => term[0] > 'z' ? ArabicText.FindTerm(folded, term) : Regex.Match(folded, @"(?<![\p{L}\p{N}-])" + Regex.Escape(term) + @"(?![\p{L}\p{N}-])") is { Success: true } m ? m.Index : -1;

    static readonly string[] She = ["هي", "بتحب", "شخصيتها", "طبعها", "الها", "عندها", "she", "her"], He = ["هو", "بيحب", "شخصيته", "طبعه", "عنده", "he", "him", "his"];
    public static Who Of(string text)
    {
        var f = ArabicText.Fold(text);
        var who = First(f)?.Who ?? Who.Unknown;
        if (who.Gender != '?') return who;
        int At(string[] words) => words.Select(w => Exact(f, ArabicText.Fold(w))).Where(i => i >= 0).DefaultIfEmpty(int.MaxValue).Min();
        var (f1, m1) = (At(She), At(He));
        return who with { Gender = f1 == m1 ? '?' : f1 < m1 ? 'f' : 'm' };
    }
    /// <summary>For the gift form, which only knows a relationship.</summary>
    public static Who OfRelationship(string relationship, string about) => Of(relationship + ". " + about);

    // ---------- several people in one message ----------

    static readonly string[] Lead = ["هديه", "وهديه", "واشي", "اشي", "وبدي", "وكمان", "ووحده", "وحده", "وواحد", "واحد", "وواحده", "واحده", "هدايا", "one", "بدي", "كمان", "و", "ل", "او", "gift", "gifts", "for", "my", "a", "something", "also", "and", "or", "present"];

    /// <summary>"My brother is mad about football, under 45, and my cousin has four cats, under 40" → one text per person. Empty when the message is about one person.</summary>
    public static List<string> Split(string text)
    {
        var parts = Regex.Split(text, @"[\r\n«»""“”;؛]+|[.!]\s+|[،,]\s*|\s+(?=(?:أو|او|or|and|وكمان)\s)|\s+(?=و\p{L})", RegexOptions.IgnoreCase).Select(p => p.Trim()).Where(p => p.Length > 0).ToList();
        var people = new List<(Who Who, List<string> Said)>();
        foreach (var part in parts)
        {
            var f = ArabicText.Fold(part);
            var starts = First(f) is { } named && f[..named.At].Split(' ', StringSplitOptions.RemoveEmptyEntries).All(w => Lead.Contains(w)) ? named.Who : null;
            if (starts != null && (people.Count == 0 || people[^1].Who != starts)) people.Add((starts, [part]));
            else if (people.Count > 0) people[^1].Said.Add(part);
            else return [];
        }
        var texts = people.Select(p => Regex.Replace(string.Join("، ", p.Said), @"^(?:أو|او|or|and|وكمان|و(?=\p{L}{3}))\s*", "", RegexOptions.IgnoreCase)).ToList();
        return people.Count is >= 2 and <= 3 && people.Select(p => p.Who.Ar + p.Who.En).Distinct().Count() == people.Count && (texts.All(GiftPersonality.Describes) || GiftFor().Matches(ArabicText.Fold(text)).Count == people.Count) ? texts : [];
    }

    /// <summary>"هدية لأمي وهدية لأخوي": a gift asked for each person, also when nothing is said about them.</summary>
    static Regex GiftFor() => GiftForEach;
    static readonly Regex GiftForEach = new(@"(?<!\p{L})و?هديه\s+ل\p{L}+|\b(?:gift|present|something|one)\s+for\s+(?:my|a|the)\b", RegexOptions.IgnoreCase);

    /// <summary>Some products were saved with their name written twice; customers see it once.</summary>
    public static string Once(string name) => name.Length > 5 && name.Length % 2 == 0 && name[..(name.Length / 2)] == name[(name.Length / 2)..] ? name[..(name.Length / 2)] : name;

    // ---------- the answer ----------

    /// <summary>{m|f} picks the form for the person; {ه} is ه or ها; {ي} starts a verb: بيحب or بتحب.</summary>
    static string Ar(string s, char gender) => Regex.Replace(s.Replace("{ه}", gender == 'f' ? "ها" : "ه").Replace("{ي}", gender == 'f' ? "بت" : "بي"), @"\{([^|{}]*)\|([^|{}]*)\}", m => m.Groups[gender == 'f' ? 2 : 1].Value);
    static string En(string s, char gender) => s.Replace("{his}", gender switch { 'f' => "her", 'm' => "his", _ => "their" }).Replace("{him}", gender switch { 'f' => "her", 'm' => "him", _ => "them" });

    static readonly Dictionary<string, (string Ar, string En)> Is = new()
    {
        ["calm"] = ("{هادي|هادية} و{ي}رتاح للأجواء الرايقة", "calm and at ease in quiet places"), ["romantic"] = ("{رومانسي|رومانسية} وقلب{ه} حساس", "a romantic at heart"),
        ["cheerful"] = ("{مرح وكله|مرحة وكلها} حيوية", "cheerful and full of energy"), ["elegant"] = ("{أنيق|أنيقة} و{ي}هتم بالتفاصيل", "elegant, with an eye for detail"),
        ["luxurious"] = ("ذوق{ه} فاخر", "someone with a taste for luxury"), ["simple"] = ("{ي}حب البساطة من غير مبالغة", "happiest with simple things"),
        ["classic"] = ("ذوق{ه} كلاسيكي و{ي}قدّر الأصيل", "classic in taste"), ["playful"] = ("روح{ه} مرحة و{ي}حب الأشياء اللطيفة", "playful at heart"),
        ["creative"] = ("{مبدع|مبدعة} وعين{ه} على الجمال", "creative"), ["nature"] = ("{ي}حب الطبيعة", "a nature lover"), ["sweet"] = ("{ي}حب الحلويات", "someone with a sweet tooth"),
        ["coffee"] = ("{ي}حب القهوة", "a coffee lover"), ["cozy"] = ("{ي}حب القعدات الدافية بالبيت", "a fan of cosy evenings at home"), ["bold"] = ("شخصيت{ه} قوية و{واثق|واثقة} من حال{ه}", "strong and confident"),
        ["caring"] = ("قلب{ه} حنون و{ي}هتم باللي حوالي{ه}", "kind and caring"), ["animals"] = ("{ي}حب الحيوانات", "an animal lover"), ["active"] = ("{نشيط|نشيطة} و{ي}حب الرياضة", "active and sporty"),
        ["adventurous"] = ("{ي}حب المغامرة والتجارب الجديدة", "adventurous"), ["curious"] = ("{ذكي وفضولي|ذكية وفضولية}", "clever and curious"), ["practical"] = ("{عملي|عملية} و{ي}حب الإشي المفيد", "practical"),
        ["picky"] = ("ذوق{ه} دقيق ومش أي إشي بيعجب{ه}", "someone with a discerning taste"), ["spiritual"] = ("{قريب|قريبة} من الأجواء الروحانية", "a spiritual person"),
        ["host"] = ("{كريم|كريمة} و{ي}حب الضيوف", "a generous host"), ["healthy"] = ("{ي}هتم بصحت{ه}", "health-conscious"), ["comfort"] = ("{محتاج|محتاجة} شوية راحة ودعم هالفترة", "going through a time that calls for some comfort"),
    };

    /// <summary>A father who keeps every photo is sentimental; "romantic" is said of a partner.</summary>
    static readonly (string Ar, string En) Sentimental = ("قلب{ه} حساس و{ي}تعلّق بالذكريات", "sentimental and attached to memories");
    static readonly string[] Couple = ["", "wife", "husband", "fiancée", "fiancé", "girlfriend", "boyfriend", "bride"];

    /// <summary>"من وصفك، أختك هادية وبترتاح للأجواء الرايقة، وكمان بتحب البساطة من غير مبالغة".</summary>
    public static string Opening(Who who, IReadOnlyList<string> traits, bool ar)
    {
        var said = traits.Where(Is.ContainsKey).Take(3).Select(t => t == "romantic" && !Couple.Contains(who.En) ? Sentimental : Is[t]).ToList();
        var name = who.Ar is not ("" or "-") ? who.Ar : who.Gender switch { 'f' => "هي", 'm' => "هو", _ => "هالشخص" };
        return ar ? $"من وصفك، {name} {string.Join("، وكمان ", said.Select(s => Ar(s.Ar, who.Gender)))}."
            : $"From what you told me, {(who.En.Length > 0 ? "your " + who.En : "this person")} is {string.Join(", and also ", said.Select(s => s.En))}.";
    }

    public static string For(Who who, bool ar) => ar ? who.Ar is "" or "-" ? "" : "ل" + who.Ar : who.En.Length > 0 ? "for your " + who.En : "";

    /// <summary>Why a product suits: the reason for its strongest sign, then what else its text mentions. <paramref name="used"/> keeps the
    /// cards of one answer from repeating the same sentence.</summary>
    public static string Reason(IReadOnlyList<string> traits, IReadOnlyList<GiftPersonality.Sign> signs, Who who, bool ar, HashSet<string>? used = null)
    {
        var options = traits.SelectMany(t => signs.Where(s => GiftPersonality.Find(t)?.Signs.Contains(s) == true && Reasons.ContainsKey((t, s.En))).Select(s => (Sign: s, Text: Reasons[(t, s.En)]))).ToList();
        if (options.Count == 0) return "";
        var best = options.FirstOrDefault(o => used == null || !used.Contains(o.Text.Ar));
        if (best.Sign == null) best = options[0];
        used?.Add(best.Text.Ar);
        // The rest is only named, once: nothing the sentence already said ("شوكولاتة غنية وشوكولاتة"), and only what reads after "with".
        var also = new List<GiftPersonality.Sign>(); var told = best.Text.Ar + " " + best.Sign.Ar;
        foreach (var s in signs)
        {
            if (s == best.Sign || s == GiftPersonality.Share || told.Contains(s.Ar.Split(' ')[0], StringComparison.Ordinal)) continue;
            also.Add(s); told += " " + s.Ar;
            if (also.Count == 2) break;
        }
        return ar ? Ar(best.Text.Ar, who.Gender) + (also.Count == 0 ? "" : "، مع " + string.Join(" و", also.Select(s => s.Ar)))
            : En(best.Text.En, who.Gender) + (also.Count == 0 ? "" : ", with " + string.Join(" and ", also.Select(s => s.En)));
    }

    // Trait and sign (its English name) → the reason in both languages. A reason says nothing the sign does not show.
    static readonly Dictionary<(string, string), (string Ar, string En)> Reasons = new()
    {
        [("calm", "a candle")] = ("شمعة بتعطي جو هادي آخر النهار", "A candle for quiet evenings"), [("calm", "lavender and white tones")] = ("ألوان هادية بتريّح العين", "Tones that rest the eyes"), [("calm", "soft tones")] = ("نعومة ألوانه بتشبه هدوء{ه}", "As gentle as {his} nature"),
        [("calm", "a touch for the home")] = ("بيحلّي الركن اللي {ي}رتاح فيه", "It suits {his} favourite corner"), [("calm", "a glass vase")] = ("ورد جاهز بمزهريته، بيضيف هدوء للمكان", "Flowers ready in a vase, for a calmer room"),
        [("romantic", "red roses")] = ("الورد الأحمر بيحكي المشاعر من غير كلام", "Red roses say it without words"), [("romantic", "roses")] = ("ورد بيلمس القلب الحساس", "Roses for a tender heart"), [("romantic", "soft tones")] = ("ألوانه ناعمة ودافية", "Warm, gentle colours"), [("romantic", "a greeting card")] = ("معه بطاقة لكلمة من القلب", "It comes with a card for words from the heart"),
        [("cheerful", "bright colours")] = ("ألوانه بتفرّح متل روح{ه}", "Colours as cheerful as {his} spirit"), [("cheerful", "fresh berries")] = ("طعمه منعش وفيه فواكه طازجة", "Fresh and lively, with berries"), [("cheerful", "made for sharing")] = ("بيكفّي اللمّة والضحك مع الحبايب", "Enough to share and laugh over with friends"), [("cheerful", "a playful theme")] = ("شكله المرح بيرسم ضحكة", "A playful look that brings a smile"),
        [("elegant", "an elegant look")] = ("أناقته بتبيّن من أول نظرة", "Its elegance shows at first sight"), [("elegant", "golden details")] = ("لمساته الذهبية راقية", "Refined golden touches"), [("elegant", "soft tones")] = ("ألوانه ناعمة ومتناسقة", "Soft colours that go well together"), [("elegant", "a glass vase")] = ("بمزهريته بيكمّل أناقة المكان", "In its vase, it completes an elegant room"),
        [("luxurious", "a luxurious finish")] = ("طابعه الفاخر على قد ذوق{ه}", "Its luxurious finish matches {his} taste"), [("luxurious", "golden details")] = ("الذهبي فيه بيعطيه فخامة", "The gold gives it a rich look"), [("luxurious", "an elegant look")] = ("تقديمه راقي وبيعطي قيمة للهدية", "An elegant presentation that feels special"),
        [("simple", "a simple design")] = ("بسيط ومرتب من غير زيادات", "Simple and neat, nothing extra"), [("simple", "a candle")] = ("شمعة، بسيطة ودافية", "A candle, simple and warm"), [("simple", "soft tones")] = ("ألوانه هادية من غير بهرجة", "Quiet colours, nothing loud"), [("simple", "a classic style")] = ("كلاسيكي وبسيط، ما بيبطل", "Classic and never out of place"),
        [("classic", "a classic style")] = ("طابعه الكلاسيكي ما بيقدم", "A classic style that does not age"), [("classic", "rich dark chocolate")] = ("شوكولاتة غنية على أصولها", "Rich chocolate, the classic way"), [("classic", "stuffed dates")] = ("تمر محشي، ضيافة أصيلة", "Stuffed dates, a traditional treat"), [("classic", "golden details")] = ("لمسته الذهبية رسمية ومرتبة", "A formal golden touch"),
        [("playful", "a playful theme")] = ("شكله اللطيف قريب من روح{ه}", "A cute look that is close to {his} spirit"), [("playful", "bright colours")] = ("ألوانه بتفرّح", "Its colours are pure fun"), [("playful", "a dessert to enjoy")] = ("حلوى بتفتح النفس", "A dessert to look forward to"),
        [("creative", "hand-made details")] = ("تفاصيله المشغولة بعناية ما بتفوت العين الفنانة", "Careful details that an artist will notice"), [("creative", "bright colours")] = ("ألوانه حيّة وبتلهم", "Lively colours to be inspired by"), [("creative", "natural flowers")] = ("تنسيق زهور زي اللوحة", "Flowers arranged like a painting"),
        [("nature", "natural greenery")] = ("أوراقه الخضرا بتقرّب الطبيعة", "Its greenery brings nature closer"), [("nature", "natural flowers")] = ("زهور طبيعية بتدخّل الربيع على البيت", "Natural flowers that bring the garden inside"), [("nature", "lavender and white tones")] = ("ألوانه من ألوان الحقول", "The colours of a field"), [("nature", "a glass vase")] = ("المزهرية بتضل ل{ه} بعد الورد", "The vase stays after the flowers"),
        [("sweet", "a dessert to enjoy")] = ("حلوى على قد محبت{ه} للحلو", "A dessert for a real sweet tooth"), [("sweet", "chocolate")] = ("شوكولاتة لكل لحظة حلوة", "Chocolate for every sweet moment"), [("sweet", "fresh berries")] = ("حلاوة مع فواكه طازجة", "Sweet, with fresh berries"),
        [("coffee", "a coffee flavour")] = ("فيه نكهة القهوة اللي {ي}حبها", "It has a real coffee flavour"), [("coffee", "rich dark chocolate")] = ("شوكولاتة غنية بتكمّل فنجان القهوة", "Rich chocolate that goes well with coffee"), [("coffee", "chocolate")] = ("حبة شوكولاتة جنب الفنجان", "A piece of chocolate next to the cup"), [("coffee", "stuffed dates")] = ("التمر أحلى رفيق للقهوة", "Dates are coffee's best company"),
        [("cozy", "a candle")] = ("شمعة لسهرة دافية مع كتاب أو فيلم", "A candle for an evening with a book or a film"), [("cozy", "a touch for the home")] = ("بيضيف دفا لزوايا البيت", "It adds warmth to the home"), [("cozy", "chocolate")] = ("شوكولاتة لسهرة البيت", "Chocolate for an evening in"), [("cozy", "a glass vase")] = ("مزهرية بتدفّي زاوية بالبيت", "A vase to warm up a corner"),
        [("bold", "red roses")] = ("أحمر قوي وواضح متل شخصيت{ه}", "A strong red, like {his} personality"), [("bold", "a luxurious finish")] = ("حضوره الفاخر على قد شخصيت{ه}", "A luxurious presence to match {his} own"), [("bold", "rich dark chocolate")] = ("طعمه غني وقوي", "A rich, strong taste"), [("bold", "golden details")] = ("لمسته الذهبية بتليق بالنجاح", "A golden touch fit for success"),
        [("caring", "a greeting card")] = ("معه بطاقة للكلام الحلو اللي {ي}ستاهله", "With a card for some well-deserved kind words"), [("caring", "roses")] = ("ورد بيقول «شكرًا» عن كل اللي {ي}عمله", "Roses that say thank you for everything"), [("caring", "soft tones")] = ("ألوانه ناعمة متل قلب{ه}", "As soft as {his} heart"), [("caring", "natural flowers")] = ("زهور بتعبّر عن التقدير", "Flowers that show appreciation"), [("caring", "an elegant look")] = ("مرتب وبيليق بالتقدير", "Elegant, to show appreciation"),
        [("animals", "soft tones")] = ("لطيف وناعم، متل اللي قلب{ه} مع الحيوانات", "Gentle, like someone who loves animals"), [("animals", "a greeting card")] = ("معه بطاقة، حلو تذكر فيها رفيق{ه} الأليف", "With a card where you can mention {his} pet"), [("animals", "natural flowers")] = ("زهور طبيعية بتفرّح البيت", "Natural flowers to brighten the home"), [("animals", "a playful theme")] = ("شكله لطيف وبيفرّح القلب", "A cute look that warms the heart"), [("animals", "a touch for the home")] = ("لمسة لطيفة للبيت", "A gentle touch for the home"),
        [("active", "stuffed dates")] = ("تمر محشي، طاقة طبيعية بعد التمرين", "Stuffed dates, natural energy after training"), [("active", "made for sharing")] = ("بيكفّي الشلة وقت المباراة", "Enough for everyone on match night"), [("active", "fresh berries")] = ("فيه فواكه طازجة ومنعشة", "Fresh, refreshing berries"), [("active", "rich dark chocolate")] = ("شوكولاتة غنية بترجّع الطاقة", "Rich chocolate for a boost"), [("active", "bright colours")] = ("ألوانه فيها حماس", "Colours with energy"),
        [("adventurous", "bright colours")] = ("ألوانه جريئة ومختلفة", "Bold, different colours"), [("adventurous", "fresh berries")] = ("نكهة فواكه منعشة لمحبّي التجربة", "A fresh fruit flavour to try"), [("adventurous", "made for sharing")] = ("للمّة الأصحاب وحكايات السفر", "To share over travel stories"), [("adventurous", "rich dark chocolate")] = ("نكهته غنية وقوية", "A rich, strong flavour"), [("adventurous", "stuffed dates")] = ("تمر محشي، زاد حلو للطريق", "Stuffed dates, a good snack for the road"),
        [("curious", "hand-made details")] = ("تفاصيله الدقيقة بتستاهل التأمل", "Fine details worth a closer look"), [("curious", "rich dark chocolate")] = ("شوكولاتة غنية لساعات التفكير", "Rich chocolate for long hours of thinking"), [("curious", "a classic style")] = ("اختيار كلاسيكي وذكي", "A classic, smart choice"), [("curious", "a candle")] = ("شمعة لجو القراءة والتركيز", "A candle for reading and focus"),
        [("practical", "a touch for the home")] = ("إشي بيستفيد منه البيت مش بس شكل", "Something the home can use"), [("practical", "a glass vase")] = ("المزهرية بتضل وبتنستعمل بعد الورد", "The vase stays useful after the flowers"), [("practical", "a simple design")] = ("بسيط وعملي من غير زيادات", "Simple, with no extras"), [("practical", "a classic style")] = ("كلاسيكي وبينفع لكل وقت", "Classic and right for any time"), [("practical", "stuffed dates")] = ("تمر محشي، هدية بتنتاكل وما بتتخزّن", "Stuffed dates: a gift that gets used"), [("practical", "made for sharing")] = ("بيستفيد منه كل البيت", "The whole family enjoys it"),
        [("picky", "a classic style")] = ("كلاسيكي، صعب حدا ما يحبه", "A classic that is hard to dislike"), [("picky", "an elegant look")] = ("مرتب وبيرضي الذوق الدقيق", "Neat enough for a careful eye"), [("picky", "a luxurious finish")] = ("تقديمه فاخر وواضح إنه مختار بعناية", "Luxurious, and clearly chosen with care"), [("picky", "golden details")] = ("تفاصيله الذهبية راقية", "Refined golden details"),
        [("spiritual", "stuffed dates")] = ("تمر محشي، ضيافة فيها بركة", "Stuffed dates, a blessed tradition"), [("spiritual", "a candle")] = ("شمعة لجو فيه سكينة", "A candle for a peaceful moment"), [("spiritual", "lavender and white tones")] = ("ألوانه بتبعث السكينة", "Peaceful tones"), [("spiritual", "a simple design")] = ("بسيط ومتواضع", "Simple and modest"),
        [("host", "made for sharing")] = ("جاهز للضيافة وبيكفّي الكل", "Ready to serve, enough for everyone"), [("host", "stuffed dates")] = ("تمر محشي على أصول الضيافة", "Stuffed dates, true hospitality"), [("host", "a touch for the home")] = ("بيزيّن قعدة الضيوف", "It dresses up the guest room"), [("host", "a dessert to enjoy")] = ("حلو بيتقدّم للضيوف", "A dessert to offer guests"), [("host", "chocolate")] = ("ضيافة شوكولاتة جاهزة للضيوف", "Chocolates ready for guests"),
        [("healthy", "natural greenery")] = ("أوراق خضرا وطبيعة، هدية من غير سكر", "Greenery and nature, a gift without sugar"), [("healthy", "natural flowers")] = ("زهور بتفرّح من غير سكر", "Flowers: joy without sugar"), [("healthy", "a candle")] = ("شمعة لوقت الاسترخاء", "A candle for time to relax"), [("healthy", "a glass vase")] = ("هدية للبيت، بعيد عن الأكل", "A gift for the home, not the plate"),
        [("comfort", "a candle")] = ("شمعة بتعطي دفا وراحة", "A candle for warmth and rest"), [("comfort", "lavender and white tones")] = ("ألوانه بتهدّي النفس", "Tones that soothe"), [("comfort", "soft tones")] = ("ألوانه ناعمة وبتخفّف عن القلب", "Soft, comforting colours"), [("comfort", "a greeting card")] = ("معه بطاقة لكلمة دعم", "With a card for a kind word"), [("comfort", "natural flowers")] = ("زهور بتقول «أنا معك»", "Flowers that say you are there"),
    };
}
