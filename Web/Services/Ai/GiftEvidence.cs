using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai;

/// <summary>Evidence matching is deliberately conservative. Unknown characteristics earn no credit.
/// Vocabulary (English, Modern Standard Arabic, Jordanian dialect, common misspellings) comes from <see cref="GiftLexicon"/>.</summary>
public static class GiftEvidence
{
    /// <summary>Terms that mean the same as <paramref name="value"/>: a lexicon concept, an occasion name, or the value itself.</summary>
    static IEnumerable<string> TermsOf(string value)
    {
        var v = value.Trim();
        var occasion = GiftLexicon.Occasions.Where(o => o.Occasion != "Other" && o.Occasion.Equals(v, StringComparison.OrdinalIgnoreCase)).SelectMany(o => o.Terms.Append(o.Occasion)).ToArray();
        return occasion.Length > 0 ? occasion : GiftLexicon.TermsFor(v);
    }

    public static bool Matches(string text, string value)
    {
        if (string.IsNullOrWhiteSpace(value) || string.IsNullOrWhiteSpace(text)) return false;
        var folded = ArabicText.Fold(text);
        return TermsOf(value).Any(t => ArabicText.ContainsTerm(folded, t));
    }

    /// <summary>Explicit exclusions plus those written in the notes, read with the same negation rules as free-text requests
    /// ("بدون", "ما بدي", "بلاش", "without", "no", "allergic to", ...). Negation words are never dropped.</summary>
    public static List<string> Exclusions(GiftPreferences p)
    {
        var result = (p.Exclusions ?? []).ToList();
        if (!string.IsNullOrWhiteSpace(p.Notes))
        {
            foreach (Match m in Regex.Matches(p.Notes, @"(?:avoid|exclude|without|no|allergic to|allergy to|بدون|تجنب|حساسية من)\s+([^.;،\n]+)", RegexOptions.IgnoreCase))
                result.AddRange(Regex.Split(m.Groups[1].Value, @",|\band\b|\bor\b|،|\sو").Select(v => v.Trim()).Where(v => v.Length > 1));
            result.AddRange(GiftRequestRules.Extract(p.Notes, p.Language, []).Exclusions);
        }
        return result.Distinct(StringComparer.OrdinalIgnoreCase).Take(12).ToList();
    }

    public static bool Allowed(string text, string category, GiftPreferences p)
    {
        var exclusions = Exclusions(p);
        if (exclusions.Any(e => Matches(text, e))) return false;
        // Catalogue has no structured allergen certification. Never infer safety from missing ingredients.
        var notes = ArabicText.Fold(p.Notes);
        var allergy = GiftLexicon.AllergyCues.Any(c => notes.Contains(ArabicText.Fold(c)))
                      || exclusions.Any(e => GiftLexicon.Allergens.Any(a => GiftLexicon.Mentions(ArabicText.Fold(e), a)));
        if (allergy && new[] { "Cakes", "Chocolate", "Gifts" }.Contains(category)) return false;
        return true;
    }

    public static List<string> MatchesFor(string text, string category, GiftPreferences p)
    {
        var matches = p.Interests.Where(v => !v.Equals("Not Sure", StringComparison.OrdinalIgnoreCase) && Matches(text, v)).ToList();
        if (Matches(text, p.Occasion)) matches.Add(p.Occasion);
        if (p.Categories.Any(c => c.Equals(category, StringComparison.OrdinalIgnoreCase))) matches.Add(category);
        var notes = ArabicText.Fold(p.Notes); var folded = ArabicText.Fold(text);
        foreach (var color in GiftLexicon.Colors)
            if (GiftLexicon.Mentions(notes, color) && GiftLexicon.Mentions(folded, color)) matches.Add(p.Language == "ar" ? color.LabelAr : color.Label);
        return matches.Distinct(StringComparer.OrdinalIgnoreCase).ToList();
    }

    public static string Arabic(string value) => value switch
    {
        "Birthday" => "عيد الميلاد", "Graduation" => "التخرج", "Wedding" => "الزفاف", "Anniversary" => "الذكرى السنوية", "Engagement" => "الخطوبة",
        "Mother's Day" => "عيد الأم", "Congratulations" => "التهنئة", "Thank You" => "الشكر", "Just Because" => "بدون مناسبة", "Other" => "مناسبة خاصة",
        "Friend" => "صديقك", "Mother" => "والدتك", "Father" => "والدك", "Sister" => "أختك", "Brother" => "أخيك", "Partner" => "شريكك", "Colleague" => "زميلك",
        "Chocolate" => "الشوكولاتة", "Flowers" => "الزهور", "Coffee" => "القهوة", "Cakes" => "الكيك", "Gifts" => "الهدايا", "Gift box" => "بوكس هدايا",
        _ => GiftLexicon.ConceptOf(value) is { } c && c.Label.Equals(value, StringComparison.OrdinalIgnoreCase) ? c.LabelAr : value
    };
    public static string Label(int matches, string language) => language == "ar" ? (matches >= 2 ? "مطابقة قوية" : matches == 1 ? "مطابقة جيدة" : "خيار بديل") : (matches >= 2 ? "Strong Match" : matches == 1 ? "Good Match" : "Alternative Pick");
    public static string Reason(string name, string text, string category, GiftPreferences p)
    {
        var hits = MatchesFor(text, category, p);
        var rel = Arabic(p.Relationship); var occ = Arabic(p.Occasion); var known = p.Relationship is not ("Other" or "Recipient");
        var ar = string.Join(" و", hits.Take(3).Select(Arabic)); var en = string.Join(" and ", hits.Take(3));
        return p.Language == "ar"
            ? hits.Count > 0 ? $"اخترته{(known ? $" لـ{rel}" : "")} لأن وصفه بيذكر {ar}، من اللي طلبته." : $"خيار ضمن ميزانيتك{(known ? $" لـ{rel}" : "")}{(p.Occasion == "Just Because" ? "" : $" بمناسبة {occ}")}، بس وصفه ما بيذكر الاهتمامات اللي كتبتها."
            : hits.Count > 0 ? $"Chosen{(known ? $" for your {p.Relationship.ToLowerInvariant()}" : "")} because its details mention {en}, as you asked." : $"An option within your budget{(known ? $" for your {p.Relationship.ToLowerInvariant()}" : "")}, although its details do not mention the interests you wrote.";
    }
}
