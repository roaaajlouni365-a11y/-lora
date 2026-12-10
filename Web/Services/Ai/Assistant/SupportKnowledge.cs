using System.Net;
using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai.Assistant;

/// <summary>One verified support answer, quoted from an existing Customer page.</summary>
public sealed record SupportEntry(string Id, string Title, string Text, string Keywords, string Page, string PageTitle, string? Link, string? LinkLabel);

/// <summary>Verified marketplace FAQs and policies for the assistant. The single source of truth is the existing pages
/// (Help Center FAQ and Refund &amp; Cancellation Policy); they are parsed once, read-only. The assistant only quotes these
/// texts and links to the page — it never writes policy, eligibility or delivery promises of its own.</summary>
public sealed partial class SupportKnowledge
{
    readonly Lazy<IReadOnlyList<SupportEntry>> entries;

    public SupportKnowledge(IWebHostEnvironment env, ILogger<SupportKnowledge> log)
    {
        entries = new(() =>
        {
            var dir = Path.Combine(env.ContentRootPath, "Areas", "Customer", "Views", "Pages");
            var list = new List<SupportEntry>();
            try { list.AddRange(ParseFaq(File.ReadAllText(Path.Combine(dir, "customer-help.cshtml")))); }
            catch (IOException ex) { log.LogWarning("Help Center FAQ not readable ({Error}); support answers limited.", ex.GetType().Name); }
            try { list.AddRange(ParsePolicy(File.ReadAllText(Path.Combine(dir, "customer-refund-cancellation-policy.cshtml")))); }
            catch (IOException ex) { log.LogWarning("Refund policy page not readable ({Error}); support answers limited.", ex.GetType().Name); }
            return list;
        });
    }

    public IReadOnlyList<SupportEntry> Entries => entries.Value;

    static string Clean(string html) => WebUtility.HtmlDecode(Regex.Replace(Tags().Replace(html, " "), @"\s+", " ")).Trim();

    public static IEnumerable<SupportEntry> ParseFaq(string html)
    {
        var i = 0;
        foreach (Match m in FaqItem().Matches(html))
        {
            var body = m.Groups["body"].Value;
            var q = Clean(FaqQuestion().Match(body).Groups[1].Value);
            var answer = FaqAnswer().Match(body).Groups[1].Value;
            var text = string.Join(" ", Para().Matches(answer).Select(p => Clean(p.Groups[1].Value)).Where(t => t.Length > 0));
            var link = LinkTag().Match(answer);
            if (q.Length == 0 || text.Length == 0) continue;
            yield return new($"faq-{++i}", q, text, m.Groups["kw"].Value, "customer-help.html", "Help Center",
                link.Success ? link.Groups[1].Value : null, link.Success ? Clean(link.Groups[2].Value) : null);
        }
    }

    public static IEnumerable<SupportEntry> ParsePolicy(string html)
    {
        foreach (Match m in PolicySection().Matches(html))
        {
            var body = m.Groups["body"].Value;
            var label = Clean(SectionLabel().Match(body).Groups[1].Value);
            var title = Clean(Heading2().Match(body).Groups[1].Value);
            // Only the section's own paragraphs (not the numbered step cards, which are headings + hints).
            var withoutSteps = StepCards().Replace(body, " ");
            var text = string.Join(" ", Para().Matches(withoutSteps).Select(p => Clean(p.Groups[1].Value)).Where(t => t.Length > 0));
            var steps = string.Join(" → ", StepTitle().Matches(body).Select(s => Clean(s.Groups[1].Value)).Where(t => t.Length > 0));
            if (steps.Length > 0) text += " Steps: " + steps + ".";
            if (title.Length == 0 || text.Length == 0) continue;
            yield return new($"policy-{m.Groups["id"].Value}", title, text, label, "customer-refund-cancellation-policy.html", "Refund & Cancellation Policy",
                "customer-refund-cancellation-policy.html#" + m.Groups["id"].Value, null);
        }
    }

    /// <summary>Best verified entry for a question by keyword overlap (title, page keywords, text). Null when nothing
    /// clearly matches — the assistant then says it does not know and points to the Help Center / messaging.</summary>
    public (SupportEntry Entry, double Score)? Match(string question, IReadOnlyCollection<string>? extraTerms = null)
    {
        var q = ArabicText.Fold(question);
        // The pages are English: an Arabic question is matched through its mapped English support words only.
        var arabic = q.Any(ch => ch is >= '\u0600' and <= '\u06FF');
        var words = (arabic ? [] : q.Split(' ', StringSplitOptions.RemoveEmptyEntries).Where(w => w.Length >= 3 && !Stop.Contains(w))).Concat(extraTerms ?? []).Distinct().ToList();
        if (words.Count == 0) return null;
        (SupportEntry, double)? best = null;
        foreach (var e in Entries)
        {
            var title = ArabicText.Fold(e.Title); var kw = ArabicText.Fold(e.Keywords); var text = ArabicText.Fold(e.Text);
            double s = words.Sum(w => Starts(title, w) ? 2.0 : Starts(kw, w) ? 1.5 : Starts(text, w) ? 0.5 : 0);
            s /= Math.Max(2, words.Count);
            if (best == null || s > best.Value.Item2) best = (e, s);
        }
        return best is { Item2: >= 0.5 } b ? b : null;
    }

    /// <summary>Word-prefix match: "cancel" matches "cancelling" and "cancellation", not "uncancelled".</summary>
    static bool Starts(string text, string w) => text.StartsWith(w, StringComparison.Ordinal) || text.Contains(" " + w, StringComparison.Ordinal);

    static readonly HashSet<string> Stop = ["the", "and", "how", "can", "what", "where", "when", "does", "with", "for", "my", "your", "you", "about", "is", "are", "do", "i"];

    [GeneratedRegex(@"<[^>]+>")] private static partial Regex Tags();
    [GeneratedRegex(@"class=""faq-item""\s+data-search=""(?<kw>[^""]*)""\s*>(?<body>.*?)</article>", RegexOptions.Singleline)] private static partial Regex FaqItem();
    [GeneratedRegex(@"class=""faq-question""[^>]*>\s*<span>(.*?)</span>", RegexOptions.Singleline)] private static partial Regex FaqQuestion();
    [GeneratedRegex(@"class=""faq-answer""[^>]*>(.*)", RegexOptions.Singleline)] private static partial Regex FaqAnswer();
    [GeneratedRegex(@"<p[^>]*>(.*?)</p>", RegexOptions.Singleline)] private static partial Regex Para();
    [GeneratedRegex(@"<a\s+href=""([^""#]+\.html[^""]*)""[^>]*>(.*?)</a>", RegexOptions.Singleline)] private static partial Regex LinkTag();
    [GeneratedRegex(@"<section\s+class=""policy-section""\s+id=""(?<id>[a-z-]+)""\s*>(?<body>.*?)</section>", RegexOptions.Singleline)] private static partial Regex PolicySection();
    [GeneratedRegex(@"class=""section-label""[^>]*>(.*?)</span>", RegexOptions.Singleline)] private static partial Regex SectionLabel();
    [GeneratedRegex(@"<h2[^>]*>(.*?)</h2>", RegexOptions.Singleline)] private static partial Regex Heading2();
    [GeneratedRegex(@"<div class=""step-card"">.*?</div>", RegexOptions.Singleline)] private static partial Regex StepCards();
    [GeneratedRegex(@"<div class=""step-card"">.*?<h3[^>]*>(.*?)</h3>", RegexOptions.Singleline)] private static partial Regex StepTitle();
}
