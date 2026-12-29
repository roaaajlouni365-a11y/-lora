using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai.Assistant;

// Very short messages: a greeting, "listen", "wait", "are you there?", and words with letters held down ("هااي", "اسسمع", "helloo").
public sealed partial class EloraAssistantService
{
    static readonly string[] StretchedWords = ["الو", "سلام", "كيفك", "شلونك", "اسمع", "اسمعي", "اسمعني", "اسمعيني", "شوف", "شوفي", "بقلك", "سؤال", "لحظة", "دقيقة", "استنى", "استنا", "وينك", "إيلورا",
        "اه", "ايوه", "ايوا", "نعم", "لا", "طيب", "تمام", "ماشي", "اوك", "اوكي", "اوكيه", "منيح", "يلا", "اكيد", "وين", "متى", "كم", "قديش", "ليش", "كيف", "مين", "شو", "ايش", "حلو", "حلوة", "رائع", "ممتاز", "جميل", "بجنن", "برافو", "رهيب",
        "بحبك", "زهقان", "زهقانة", "ملل", "تعبان", "تعبانة", "زعلان", "زعلانة", "مبسوط", "مبسوطة", "جوعان", "نعسان", "بدي", "هدية", "هدايا", "ورد", "كيك", "كيكة", "شوكولاتة", "طلبي", "غيرهم", "أرخص", "الله",
        "ok", "okay", "yes", "yeah", "yep", "no", "nope", "sure", "please", "listen", "wait", "gift", "gifts", "cake", "love", "nice", "cool", "great", "perfect", "good"];
    /// <summary>The usual spelling of a word by its letters without repeats: "hello" by "helo".</summary>
    static readonly Lazy<Dictionary<string, string>> Spelled = new(() => new[] { StretchedWords, GreetingTerms, MoodTerms, HelpMeTerms, ThanksTerms, ByeTerms }.SelectMany(t => t)
        .SelectMany(t => ArabicText.Fold(t).Split(' ')).Where(w => w.Length > 1).Distinct().GroupBy(w => Repeats().Replace(w, "$1")).ToDictionary(g => g.Key, g => g.First()));

    /// <summary>"هااااي" is "هاي" and "بدي وردد" is "بدي ورد". A word is changed only when a letter is held down and the result is a common word, or when a letter comes three times.</summary>
    static string Unstretch(string text) => AnyWord().Replace(text, m =>
    {
        var word = ArabicText.Fold(m.Value);
        // "ههههه" and "مممم" are sounds, and "ممكن" is spelled that way.
        if (word.Distinct().Count() < 2 || !Repeats().IsMatch(word) || Spelled.Value.ContainsValue(word)) return m.Value;
        return Spelled.Value.TryGetValue(Repeats().Replace(word, "$1"), out var usual) ? usual : HeldLetter().Replace(m.Value, "$1");
    });

    static readonly HashSet<string> CallWords = Words("اسمع اسمعي اسمعني اسمعيني اسمعو شوف شوفي بقلك بقولك اسالك اسال احكيلك احكي اقلك اقولك سؤال سوال اسئلة استفسار listen question questions"),
        WaitWords = Words("لحظة لحظات استنى استنا استناني دقيقة ثواني ثانية wait hold"), ThereWords = Words("وينك الو معي معاي موجود موجودة هون there"), NameWords = Words("إيلورا الورا elora يا"),
        SmallWords = Words("بدي عندي ممكن بقدر في إشي شي شغلة صغير صغيرة سريع معك عن واحد واحدة لو سمحت سمحتي طيب طب هاي مرحبا هلا انا انت انتي بس كمان تاني ثاني شوي حدا حبيبي i have a to me can you want quick please hey hi hello ok one something are is anyone anybody on moment minute second sec still");
    static HashSet<string> Words(string list) => ArabicText.Fold(list).Split(' ').ToHashSet();

    /// <summary>A message that only opens the talk. Anything it asks for ("اسمع بدي هدية لأمي") makes it a real request, answered further on.</summary>
    static R? ShortTalk(string f, bool ar, bool first)
    {
        var words = NotWord().Split(f).Where(w => w.Length > 0).ToArray();
        if (words.Length is 0 or > 6) return null;
        bool Opens(HashSet<string> core) => words.Any(core.Contains) && words.All(w => core.Contains(w) || SmallWords.Contains(w) || NameWords.Contains(w));
        if (Opens(CallWords)) return Chat(ar, "أنا معك 🙂 احكيلي، شو بدك تعرف؟", "I'm listening 🙂 What would you like to know?");
        if (Opens(WaitWords)) return Chat(ar, "على راحتك 🙂 أنا هون.", "Take your time 🙂 I'm here.");
        if (Opens(ThereWords)) return Chat(ar, "أنا هون 🙂 كيف بقدر أساعدك؟", "I'm here 🙂 How can I help?", GiftChip, OrderChip);
        if (words.All(NameWords.Contains)) return Chat(ar, "معك 🙂 كيف بقدر أساعدك؟", "Yes 🙂 How can I help?", GiftChip, OrderChip);
        if (words.Length == 1 && Thinking().IsMatch(f)) return Chat(ar, "خد وقتك بالتفكير 🙂 وإذا محتار شو تهدي، بساعدك تختار.", "Take your time 🙂 If you're unsure what to give, I can help you choose.", GiftChip);
        // "سلام" opens a conversation and also ends one.
        return first && f == "سلام" || IsGreeting(f) && !GiftLexicon.AnyTerm(f, MenuTerms) ? Welcome(ar) : null;
    }
    /// <summary>"محتارة، بدي أشتري لماما هدية": someone undecided is asked about the person first. Once a taste or a kind of gift is named, the gifts are shown.</summary>
    static R? HelpDecide(string text, string f, bool ar, GiftRequestRules gift, Ask? prior, bool seen, bool askedWho)
    {
        var person = GiftVoice.Of(text).Ar.Length > 1;
        if (!Unsure().IsMatch(f) && !(askedWho && person) || gift.Interests.Count > 0 || gift.Categories.Count > 0 || ServiceNeed(f) != null || GiftLexicon.AnyTerm(f, [.. OwnOrderTerms, .. OwnBookingTerms])) return null;
        // The buttons repeat the request without "I'm not sure", so the next answer is the gifts.
        var request = Regex.Replace(UnsureWords().Replace(text, " "), @"\s+", " ").Trim(' ', '،', ',', '.', '؟', '?', '!');
        if (GiftPersonality.Describes(ChoosingWords().Replace(ArabicText.Fold(request), " "))) return null;
        if (!person && (seen || !GiftLexicon.AnyTerm(f, ["هدية", "هدايا", "اهدي", "اجيب", "اشتري", "اختار", "gift", "present", "buy", "get", "choose"]))) return null;
        var budget = gift.Budget ?? (askedWho ? prior?.Budget : null);
        if (askedWho && person)
            request = (prior != null ? prior.Text.TrimEnd('.', ' ') : ar ? "بدي هدية" : "A gift") + (ar ? request.StartsWith('ل') ? " " : " ل" : request.StartsWith("for ", StringComparison.OrdinalIgnoreCase) ? " " : " for ") + request;
        var r = Interview(text, ar, person ? new Ask(request, budget, [], []) : null, !askedWho);
        // What was said before the person is named is kept: the occasion and the budget.
        r.Asked ??= new Ask(request, budget, [], []);
        return r;
    }
    const string AskedWho = "ask:who", AskedLikes = "ask:likes";
    static R Welcome(bool ar)
    {
        var r = Menu(ar);
        r.Reply = ar ? "أهلًا وسهلًا! 🌸 أنا مساعد إيلورا. احكيلي شو بدك: أختارلك هدية، أشوف وين صار طلبك، أو أجاوبك على سؤال."
            : "Hi, welcome! 🌸 I'm the Élora assistant. Tell me what you need: a gift idea, news of your order, or an answer to a question.";
        return r;
    }
    /// <summary>One unknown word is not talk to guess at; "تعبان" is.</summary>
    static bool OneUnknownWord(string f) => !f.Contains(' ') && !FeelingWords.Value.Contains(f);
    static readonly Lazy<HashSet<string>> FeelingWords = new(() => TalkMeaning.All.SelectMany(x => x.Said).Select(ArabicText.Fold).Where(s => s.Split(' ').Length <= 2).SelectMany(s => s.Split(' ')).Where(w => w.Length > 3 && !SmallWords.Contains(w)).ToHashSet());

    [GeneratedRegex(@"(?<!\p{L})(?:محتار|محتاره|محتارين|حيران|حيرانه|(?:مش|مو) عارفه?\s(?:شو|ايش)|ما ب?عرف\s(?:شو|ايش)\s(?:اجيب|اهدي|اشتري|اختار|اجبلها|اجبله|اجيبلها|اجيبله))(?!\p{L})|\b(?:confused|undecided|can t decide|not sure what|don t know what to|no idea what)\b")] private static partial Regex Unsure();
    [GeneratedRegex(@"(?<!\p{L})(?:(?:أنا|انا)\s+)?(?:كتير\s+|كثير\s+)?(?:محتارين|محتار[ةه]?|حيران[ةه]?|(?:مش|مو)\s+عارف[ةه]?|ما\s+ب?[عأ]*رف)(?:\s+(?:كتير|كثير))?(?!\p{L})|\b(?:i\s*(?:'|’)?\s*a?m\s+)?(?:so\s+|really\s+)?(?:confused|undecided|not sure)\b|\bi\s+(?:can(?:'|’)?t decide|don(?:'|’)?t know|have no idea)\b", RegexOptions.IgnoreCase)] private static partial Regex UnsureWords();
    [GeneratedRegex(@"(?<!\p{L})(?:شو|ايش|اشتري|اشتريلها|اشتريله|اجيب|اجيبلها|اجيبله|اجبلها|اجبله|اهدي|اهديها|اهديه|اختار|اختارلها|اختارله|هديه|هدايا|بدي|حابه?|انا|اعطي|اعطيها|جيب|كتير)(?!\p{L})|\b(?:i|m|am|what|which|to|buy|get|give|choose|gift|gifts|present|should|my|for)\b")] private static partial Regex ChoosingWords();
    [GeneratedRegex(@"^(?:والله\s|انا\s|بصراحه\s)*(?:(?:ما ب?عرف|مش عارفه?|مو عارفه?|ما عندي فكره|مش متاكده?)(?:\s(?:شو|ايش)\s(?:بتحب|بيحب))?|اي شي|اي اشي|عادي|i don t know|not sure|no idea|anything|whatever)(?:\s(?:والله|بصراحه))?$")] private static partial Regex DontKnow();
    [GeneratedRegex(@"\p{L}+")] private static partial Regex AnyWord();
    [GeneratedRegex(@"(\p{L})\1+")] private static partial Regex Repeats();
    [GeneratedRegex(@"(\p{L})\1{2,}")] private static partial Regex HeldLetter();
    [GeneratedRegex(@"^(?:ا*م{2,}|h+m+|u+m{2,}|m{2,}|امم+)$")] private static partial Regex Thinking();
}
