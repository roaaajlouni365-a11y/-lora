using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai;

/// <summary>A feature's trusted prompt: system instructions plus its own response contract. Versioned so logs and
/// stored runs can tell which wording produced an answer.</summary>
public sealed record AiPromptDefinition(string Feature, string Version, string SystemInstructions);

/// <summary>Builds model messages from a feature's trusted definition and its untrusted data. Data only ever appears as
/// JSON inside the DATA block: HTML-sensitive characters are escaped, so data text cannot close the block, and obvious
/// personal identifiers (emails, card/phone-length digit runs, secrets) are removed before anything leaves the server.</summary>
public sealed partial class AiPromptManager
{
    readonly Dictionary<string, AiPromptDefinition> definitions;

    public AiPromptManager(IEnumerable<AiPromptDefinition> registered)
    {
        definitions = new(StringComparer.OrdinalIgnoreCase);
        foreach (var d in registered)
        {
            if (string.IsNullOrWhiteSpace(d.Version) || string.IsNullOrWhiteSpace(d.SystemInstructions)) throw new InvalidOperationException($"AI prompt '{d.Feature}' needs a version and instructions.");
            if (!definitions.TryAdd(d.Feature, d)) throw new InvalidOperationException($"AI prompt '{d.Feature}' is registered twice.");
        }
    }

    public IReadOnlyCollection<AiPromptDefinition> Definitions => definitions.Values;

    public AiPromptDefinition Get(string feature) =>
        definitions.TryGetValue(feature, out var d) ? d : throw new InvalidOperationException($"No AI prompt is registered for feature '{feature}'.");

    // HTML-sensitive characters (< > & ' ") are always escaped, so "</DATA>" inside data can never terminate the block.
    // Letters of every script (Arabic included) are sent as-is rather than as \uXXXX escapes: the model reads them
    // directly and the prompt needs far fewer tokens (measured in the Phase 3 tests).
    static readonly JsonSerializerOptions DataJson = new() { WriteIndented = false, Encoder = JavaScriptEncoder.Create(System.Text.Unicode.UnicodeRanges.All) };

    /// <summary>Exact user-message layout used since Phase 1: instruction, then the JSON data inside &lt;DATA&gt; tags.</summary>
    public static string BuildUserMessage(string instruction, JsonObject data) =>
        instruction + "\n<DATA>\n" + Sanitize(data).ToJsonString(DataJson) + "\n</DATA>";

    public IReadOnlyList<AiChatMessage> BuildMessages(AiRequest request) =>
        [new("system", Get(request.Feature).SystemInstructions), new("user", BuildUserMessage(request.Instruction + LanguageDirective(request.Language), request.Data))];

    /// <summary>One shared language rule for every feature (no per-language prompts or services). Customer input may be
    /// Arabic, Jordanian dialect, English or mixed; only the language of customer-facing text changes.</summary>
    public static string LanguageDirective(string? language) => language switch
    {
        "ar" => "\nWrite every customer-facing text value in clear Modern Standard Arabic, even if the request mixes Arabic and English. اكتب كل النصوص الموجهة للعميل باللغة العربية الفصحى. Keep JSON property names, enum values and refs exactly as in the schema.",
        "en" => "\nWrite every customer-facing text value in English. Keep JSON property names, enum values and refs exactly as in the schema.",
        _ => ""
    };

    /// <summary>Deep copy of <paramref name="data"/> with personal identifiers and control characters removed from strings.</summary>
    public static JsonObject Sanitize(JsonObject data) => (JsonObject)SanitizeNode(data)!;

    static JsonNode? SanitizeNode(JsonNode? node) => node switch
    {
        JsonObject o => new JsonObject(o.Select(p => KeyValuePair.Create(p.Key, SanitizeNode(p.Value)))),
        JsonArray a => new JsonArray(a.Select(SanitizeNode).ToArray()),
        JsonValue v when v.TryGetValue<string>(out var s) => JsonValue.Create(RedactText(s)),
        _ => node?.DeepClone()
    };

    public static string RedactText(string s)
    {
        s = ControlChars().Replace(s, " ");
        s = Email().Replace(s, "[email removed]");
        s = Secret().Replace(s, "[removed]");
        s = LongNumber().Replace(s, "[number removed]");
        return s;
    }

    [GeneratedRegex(@"[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]")] private static partial Regex ControlChars();
    [GeneratedRegex(@"[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}")] private static partial Regex Email();
    // 9+ digits, optionally separated by spaces/dashes: phone, card and account numbers. Ages, budgets and quantities are shorter.
    [GeneratedRegex(@"(?<![\p{N}])\+?\p{N}(?:[\s-]?\p{N}){8,}(?![\p{N}])")] private static partial Regex LongNumber();
    // Only "label: value" / "label = value" / "label is value" forms, so ordinary words ("secret santa") are kept.
    [GeneratedRegex(@"(?i)(?:\b(?:password|passwd|pwd|token|api[_-]?key|secret|cvv|pin)\b|كلمة\s?(?:ال)?سر|كلمة\s?المرور|الرمز\s?السري)\s*(?:[:=]|\bis\b|هي|هو)\s*\S+")] private static partial Regex Secret();
}
