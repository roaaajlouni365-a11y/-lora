using System.Text.Json;
using System.Text.Json.Nodes;

namespace EventBox.Web.Services.Ai;

/// <summary>Where a model answer was rejected in the central validation pipeline. The stages after
/// <see cref="Semantic"/> (customer input, SQL Server and business rules) belong to each feature.</summary>
public enum AiValidationStage { None, Size, Truncated, Syntax, Schema, Mapping, Semantic }

/// <summary>A rejected answer, with the pipeline stage that rejected it. It derives from <see cref="JsonException"/>
/// (InvalidDataException is sealed), so the central service treats it like any invalid output (bounded retry, then the feature's labelled fallback).</summary>
public sealed class AiContractException(AiValidationStage stage, string message) : JsonException(message)
{
    public AiValidationStage Stage { get; } = stage;
}

/// <summary>A verified, strongly typed answer. <see cref="Recovered"/> means a Markdown fence or surrounding text was
/// removed before parsing; <see cref="Warnings"/> lists non-fatal semantic findings the feature must handle (and report).
/// <see cref="Raw"/> is the schema-valid answer before the semantic stage, for diagnostics and tests only; it is never sent
/// to the browser.</summary>
public sealed record AiParsed<T>(T Value, string Contract, bool Recovered, IReadOnlyList<string> Warnings, JsonObject? Raw = null) : IAiParsed;

/// <summary>Lets the central service record recoveries without knowing the feature type.</summary>
public interface IAiParsed { bool Recovered { get; } string Contract { get; } }

/// <summary>One versioned response contract: the JSON schema sent to Ollama (model-level constraint) and the backend
/// pipeline that every answer passes, whatever the model claims to support: size → syntax (bounded recovery) →
/// schema (types, required/optional, nullable, enum, ranges, lengths, nested objects, arrays) → typed DTO →
/// semantic consistency. Checks against the customer's input and against SQL Server stay in the feature.</summary>
public sealed class AiContract<T>(string name, int version, JsonObject schema, Func<JsonObject, T> map,
    Func<T, AiSemanticCheck, T>? semantic = null, int maxResponseCharacters = 8000, bool strictLengths = true) where T : class
{
    public string Name { get; } = name;
    public int Version { get; } = version;
    /// <summary>"name/version", stored with results and logged with every request.</summary>
    public string Id => $"{Name}/{Version}";
    public JsonObject Schema { get; } = schema;
    public int MaxResponseCharacters { get; } = maxResponseCharacters;
    /// <summary>False keeps a feature's existing rule of shortening over-long text fields itself instead of rejecting them.</summary>
    public bool StrictLengths { get; } = strictLengths;

    /// <summary>Stage 4 only (schema-valid JSON → DTO), without the semantic stage: used to measure what the model itself said.</summary>
    public T Map(JsonObject json) => map(json);

    /// <summary>Runs the central pipeline. Throws <see cref="AiContractException"/> (stage-tagged) for an unusable answer.</summary>
    public AiParsed<T> Parse(string content)
    {
        if (string.IsNullOrWhiteSpace(content)) throw new AiContractException(AiValidationStage.Syntax, "Empty AI answer.");
        if (content.Length > MaxResponseCharacters) throw new AiContractException(AiValidationStage.Size, "The AI answer is too long.");
        var text = AiResponseValidator.ExtractObject(content, out var recovered);
        JsonObject json;
        try
        {
            json = JsonNode.Parse(text, documentOptions: new JsonDocumentOptions { MaxDepth = 16 }) as JsonObject
                   ?? throw new AiContractException(AiValidationStage.Syntax, "The AI answer is not a JSON object.");
        }
        catch (JsonException) { throw new AiContractException(AiValidationStage.Syntax, "The AI answer is not valid JSON."); }
        var errors = AiResponseValidator.Validate(json, Schema, StrictLengths);
        if (errors.Count > 0) throw new AiContractException(AiValidationStage.Schema, $"{Id}: " + string.Join("; ", errors.Take(4)));
        T value;
        try { value = map(json); }
        catch (AiContractException) { throw; }
        catch (Exception ex) when (ex is InvalidOperationException or FormatException or JsonException or KeyNotFoundException or NullReferenceException or InvalidCastException)
        { throw new AiContractException(AiValidationStage.Mapping, $"{Id}: the answer could not be read as {typeof(T).Name}."); }
        var check = new AiSemanticCheck();
        if (semantic != null) value = semantic(value, check);
        if (check.Fatal.Count > 0) throw new AiContractException(AiValidationStage.Semantic, $"{Id}: " + string.Join("; ", check.Fatal.Take(3)));
        return new(value, Id, recovered, check.Warnings, json);
    }
}

/// <summary>Collects semantic findings: <see cref="Reject"/> makes the whole answer invalid; <see cref="Warn"/> records a
/// value the contract removed or flagged so the feature can report it instead of hiding it.</summary>
public sealed class AiSemanticCheck
{
    public List<string> Fatal { get; } = [];
    public List<string> Warnings { get; } = [];
    public void Reject(string issue) => Fatal.Add(issue);
    public void Warn(string issue) => Warnings.Add(issue);
}

/// <summary>Builders for the JSON-schema subset that Ollama turns into a grammar and <see cref="AiResponseValidator"/>
/// checks again on the backend. "Nullable" values use the type list form ["T","null"]: required, but may be null for
/// unknown information.</summary>
public static class AiSchema
{
    static JsonNode Type(string type, bool nullable) => nullable ? new JsonArray(type, "null") : type;

    public static JsonObject Object(JsonObject properties, IEnumerable<string>? required = null, bool nullable = false) => new()
    {
        ["type"] = Type("object", nullable), ["additionalProperties"] = false, ["properties"] = properties,
        ["required"] = new JsonArray((required ?? properties.Select(p => p.Key)).Select(r => (JsonNode)r!).ToArray())
    };

    public static JsonObject String(int maxLength, bool nullable = false, int minLength = 0)
    {
        var s = new JsonObject { ["type"] = Type("string", nullable), ["maxLength"] = maxLength };
        if (minLength > 0) s["minLength"] = minLength;
        return s;
    }

    public static JsonObject Enum(IEnumerable<string> values, bool nullable = false)
    {
        var list = new JsonArray(values.Select(v => (JsonNode)v!).ToArray());
        if (nullable) list.Add(null);
        return new() { ["type"] = Type("string", nullable), ["enum"] = list };
    }

    public static JsonObject Integer(int minimum, int maximum, bool nullable = false) =>
        new() { ["type"] = Type("integer", nullable), ["minimum"] = minimum, ["maximum"] = maximum };

    public static JsonObject Number(decimal minimum, decimal maximum, bool nullable = false) =>
        new() { ["type"] = Type("number", nullable), ["minimum"] = minimum, ["maximum"] = maximum };

    public static JsonObject Boolean() => new() { ["type"] = "boolean" };

    public static JsonObject Array(JsonObject items, int maxItems, int minItems = 0, bool unique = false)
    {
        var a = new JsonObject { ["type"] = "array", ["items"] = items, ["maxItems"] = maxItems };
        if (minItems > 0) a["minItems"] = minItems;
        if (unique) a["uniqueItems"] = true;
        return a;
    }

    public static JsonObject Props(params (string Name, JsonObject Schema)[] properties) =>
        new(properties.Select(p => new KeyValuePair<string, JsonNode?>(p.Name, p.Schema)));
}

/// <summary>Typed reads from a schema-validated object (the schema has already checked presence and types).</summary>
public static class AiJson
{
    public static string? Str(JsonNode? n) => n is JsonValue v && v.TryGetValue<string>(out var s) ? s.Trim() : null;
    public static decimal? Dec(JsonNode? n) => n is not JsonValue v ? null
        : v.TryGetValue<decimal>(out var d) ? d : v.TryGetValue<int>(out var i) ? i : v.TryGetValue<long>(out var l) ? l
        : v.TryGetValue<double>(out var x) && double.IsFinite(x) && Math.Abs(x) < 1e9 ? (decimal)x : null;
    public static int? Int(JsonNode? n) => Dec(n) is { } d && d == Math.Floor(d) && Math.Abs(d) <= int.MaxValue ? (int)d : null;
    public static bool Bool(JsonNode? n) => n is JsonValue v && v.TryGetValue<bool>(out var b) && b;
    public static List<string> Strings(JsonNode? n) => (n as JsonArray ?? []).Select(Str).Where(s => !string.IsNullOrEmpty(s)).Select(s => s!).ToList();
}

public static class AiServiceContractExtensions
{
    /// <summary>Sends a request whose answer must satisfy <paramref name="contract"/>. The contract's schema is sent to
    /// Ollama as the output format, and every answer still goes through the backend pipeline. The result carries the
    /// contract id; a failure is returned (never a guessed value) so the feature can use its labelled fallback.</summary>
    public static async Task<AiResult<AiParsed<T>>> GenerateAsync<T>(this IAiService ai, AiRequest request, AiContract<T> contract, CancellationToken ct) where T : class
    {
        var result = await ai.GenerateJsonAsync(request with { Schema = contract.Schema }, contract.Parse, ct);
        return result with { Contract = contract.Id };
    }
}
