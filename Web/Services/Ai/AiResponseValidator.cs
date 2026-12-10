using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace EventBox.Web.Services.Ai;

/// <summary>Shared checks for model output. Model answers are untrusted: features still verify every identifier, price,
/// availability or permission against the database; this only rejects answers that are malformed.</summary>
public static partial class AiResponseValidator
{
    /// <summary>Parses a JSON object answer and validates it against the same schema that was sent as the output format.
    /// Throws <see cref="InvalidDataException"/> (or JsonException) for anything unusable.</summary>
    public static JsonObject ParseObject(string content, JsonObject? schema = null, bool strictLengths = false)
    {
        if (string.IsNullOrWhiteSpace(content)) throw new InvalidDataException("Empty AI answer.");
        var json = JsonNode.Parse(content, documentOptions: new JsonDocumentOptions { MaxDepth = 16 }) as JsonObject
                   ?? throw new JsonException("The AI answer is not a JSON object.");
        if (schema != null)
        {
            var errors = Validate(json, schema, strictLengths);
            if (errors.Count > 0) throw new InvalidDataException("AI answer does not match its contract: " + string.Join("; ", errors.Take(3)));
        }
        return json;
    }

    /// <summary>Bounded syntactic recovery: removes a Markdown code fence or text around one JSON object
    /// ("```json {…} ```", "Here is the JSON: {…}"). Nothing inside the object is changed or completed, so a truncated or
    /// malformed object still fails to parse. <paramref name="recovered"/> is true when anything was removed.</summary>
    public static string ExtractObject(string content, out bool recovered)
    {
        recovered = false;
        var s = content.Trim();
        if (s.StartsWith('{') && s.EndsWith('}')) return s;
        var fence = Fence().Match(s);
        if (fence.Success) { recovered = true; s = fence.Groups[1].Value.Trim(); if (s.StartsWith('{') && s.EndsWith('}')) return s; }
        var start = s.IndexOf('{'); var end = s.LastIndexOf('}');
        if (start < 0 || end <= start) return s; // let the parser report it
        // Only prose may surround the object. JSON structure outside it ("[{…}]", "{…},{…}") is not unwrapped.
        if (JsonOutside().IsMatch(s[..start]) || JsonOutside().IsMatch(s[(end + 1)..])) return s;
        recovered = true;
        return s[start..(end + 1)];
    }

    /// <summary>Validates the JSON-schema subset used for Ollama structured outputs: type (also ["T","null"] for nullable
    /// values), properties, required, additionalProperties, enum, items, min/maxItems, uniqueItems, minimum/maximum,
    /// min/maxLength. Without <paramref name="strictLengths"/> maxLength/maxItems are left to the feature (which truncates)
    /// and any number satisfies "integer" — the rules the Gift Recommendation parser has always applied.</summary>
    public static List<string> Validate(JsonNode? node, JsonObject schema, bool strictLengths = false, string path = "$")
    {
        var errors = new List<string>();
        var types = Types(schema);
        if (node is null)
        {
            if (!types.Contains("null")) errors.Add($"{path} must not be null");
            return errors;
        }
        var type = types.FirstOrDefault(t => t != "null");
        switch (type)
        {
            case "object":
                if (node is not JsonObject obj) { errors.Add($"{path} must be an object"); return errors; }
                var props = schema["properties"] as JsonObject ?? [];
                foreach (var req in (schema["required"] as JsonArray ?? []).Select(r => r?.GetValue<string>()))
                {
                    if (req == null) continue;
                    if (!obj.ContainsKey(req)) errors.Add($"{path}.{req} is required");
                    else if (obj[req] is null && !(props[req] is JsonObject rs && Types(rs).Contains("null"))) errors.Add($"{path}.{req} is required");
                }
                if (schema["additionalProperties"] is JsonValue ap && ap.TryGetValue<bool>(out var allowed) && !allowed)
                    foreach (var key in obj.Select(p => p.Key).Where(k => !props.ContainsKey(k))) errors.Add($"{path}.{key} is not allowed");
                foreach (var (key, sub) in props)
                    if (obj.TryGetPropertyValue(key, out var value) && value != null && sub is JsonObject subSchema)
                        errors.AddRange(Validate(value, subSchema, strictLengths, $"{path}.{key}"));
                break;
            case "array":
                if (node is not JsonArray arr) { errors.Add($"{path} must be an array"); return errors; }
                if (Number(schema["minItems"]) is { } min && arr.Count < min) errors.Add($"{path} needs at least {min} items");
                if (strictLengths && Number(schema["maxItems"]) is { } max && arr.Count > max) errors.Add($"{path} allows at most {max} items");
                if (schema["uniqueItems"] is JsonValue u && u.TryGetValue<bool>(out var unique) && unique
                    && arr.Select(x => x?.ToJsonString()).Distinct().Count() != arr.Count) errors.Add($"{path} has duplicate items");
                if (schema["items"] is JsonObject items)
                    for (var i = 0; i < arr.Count; i++) errors.AddRange(Validate(arr[i], items, strictLengths, $"{path}[{i}]"));
                break;
            case "string":
                if (node is not JsonValue sv || sv.GetValueKind() != JsonValueKind.String || !sv.TryGetValue<string>(out var s)) { errors.Add($"{path} must be a string"); return errors; }
                if (strictLengths && Number(schema["maxLength"]) is { } maxLength && s.Length > maxLength) errors.Add($"{path} is too long");
                if (Number(schema["minLength"]) is { } minLength && s.Trim().Length < minLength) errors.Add($"{path} is too short");
                if (schema["enum"] is JsonArray values && !values.Any(v => v is JsonValue ev && ev.TryGetValue<string>(out var e) && e == s)) errors.Add($"{path} is not an allowed value");
                break;
            case "integer" or "number":
                if (node is not JsonValue nv || nv.GetValueKind() != JsonValueKind.Number || Number(node) is not { } d || !double.IsFinite(d)) { errors.Add($"{path} must be a number"); return errors; }
                if (strictLengths && type == "integer" && d != Math.Floor(d)) errors.Add($"{path} must be an integer");
                if (Number(schema["minimum"]) is { } lo && d < lo) errors.Add($"{path} is below {lo}");
                if (Number(schema["maximum"]) is { } hi && d > hi) errors.Add($"{path} is above {hi}");
                break;
            case "boolean":
                if (node is not JsonValue bv || !bv.TryGetValue<bool>(out _)) errors.Add($"{path} must be true or false");
                break;
        }
        return errors;
    }

    /// <summary>"type" as a list: "string" → [string]; ["string","null"] → [string, null].</summary>
    static List<string> Types(JsonObject schema) => schema["type"] switch
    {
        JsonValue v when v.TryGetValue<string>(out var t) => [t],
        JsonArray a => a.Select(x => x is JsonValue v && v.TryGetValue<string>(out var t) ? t : null).Where(t => t != null).Select(t => t!).ToList(),
        _ => []
    };

    // Schemas built in code hold int/long values; parsed answers hold JsonElement. Accept every numeric representation.
    static double? Number(JsonNode? n) => n is not JsonValue v ? null
        : v.TryGetValue<double>(out var d) ? d : v.TryGetValue<int>(out var i) ? i : v.TryGetValue<long>(out var l) ? l : v.TryGetValue<decimal>(out var m) ? (double)m : null;

    /// <summary>True when text states a monetary amount or percentage; prices must come from the database, not the model.</summary>
    public static bool ContainsMonetaryClaim(string text) => Money().IsMatch(text);

    [GeneratedRegex(@"(?:\d[\d.,]*\s*(?:JOD|JD|USD|دينار|دنانير|%|٪)|[$€£]\s*\d)", RegexOptions.IgnoreCase)]
    private static partial Regex Money();

    [GeneratedRegex(@"[\[\]{}""]")]
    private static partial Regex JsonOutside();

    [GeneratedRegex(@"```[a-zA-Z]*\s*([\s\S]*?)```")]
    private static partial Regex Fence();
}
