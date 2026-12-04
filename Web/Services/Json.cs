using System.Globalization;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace EventBox.Web.Services;

/// <summary>Small helpers for reading the front-end JSON records safely.</summary>
public static class Json
{
    public static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);

    public static JsonObject Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new JsonObject();
        try { return JsonNode.Parse(json) as JsonObject ?? new JsonObject(); } catch (JsonException) { return new JsonObject(); }
    }

    public static string? Str(this JsonObject o, string name, int max = 4000)
    {
        if (!o.TryGetPropertyValue(name, out var n) || n is null) return null;
        string? s = n.GetValueKind() switch
        {
            JsonValueKind.String => n.GetValue<string>(),
            JsonValueKind.Number => n.ToJsonString(),
            JsonValueKind.True => "true",
            JsonValueKind.False => "false",
            _ => null
        };
        s = s?.Trim();
        if (string.IsNullOrEmpty(s)) return null;
        return s.Length > max ? s[..max] : s;
    }

    public static string? FirstStr(this JsonObject o, params string[] names)
    {
        foreach (var name in names) { var v = o.Str(name); if (v != null) return v; }
        return null;
    }

    public static decimal? Dec(this JsonObject o, string name)
    {
        if (!o.TryGetPropertyValue(name, out var n) || n is null) return null;
        if (n.GetValueKind() == JsonValueKind.Number) return n.GetValue<decimal>();
        if (n.GetValueKind() == JsonValueKind.String && decimal.TryParse(n.GetValue<string>(), NumberStyles.Number, CultureInfo.InvariantCulture, out var d)) return d;
        return null;
    }

    public static int? Int(this JsonObject o, string name)
    {
        var d = o.Dec(name);
        if (d is null || d != decimal.Truncate(d.Value) || d > int.MaxValue || d < int.MinValue) return null;
        return (int)d.Value;
    }

    public static bool Bool(this JsonObject o, string name) =>
        o.TryGetPropertyValue(name, out var n) && n is not null && n.GetValueKind() == JsonValueKind.True;

    public static string? Raw(this JsonObject o, string name) =>
        o.TryGetPropertyValue(name, out var n) && n is not null ? n.ToJsonString() : null;

    public static DateTime? Date(this JsonObject o, string name)
    {
        var s = o.Str(name);
        return s != null && DateTime.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal, out var d) ? d : null;
    }

    public static string Iso(DateTime d) => DateTime.SpecifyKind(d, DateTimeKind.Utc).ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'", CultureInfo.InvariantCulture);
    public static string? Iso(DateTime? d) => d is null ? null : Iso(d.Value);

    /// <summary>Same id format as EventBoxAuth.id(prefix) in js/eventbox-core.js.</summary>
    public static string NewId(string prefix) => prefix + "_" + Base36(DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()) + RandomBase36(6);

    private static string Base36(long value)
    {
        const string digits = "0123456789abcdefghijklmnopqrstuvwxyz";
        var s = string.Empty;
        do { s = digits[(int)(value % 36)] + s; value /= 36; } while (value > 0);
        return s;
    }

    private static string RandomBase36(int length)
    {
        const string digits = "0123456789abcdefghijklmnopqrstuvwxyz";
        var chars = new char[length];
        for (var i = 0; i < length; i++) chars[i] = digits[RandomNumberGenerator.GetInt32(36)];
        return new string(chars);
    }

    public static JsonNode? Node(decimal? value) => value is null ? null : JsonValue.Create(value.Value);

    /// <summary>Removes a property and returns the object (for stripping secrets).</summary>
    public static JsonObject Without(this JsonObject o, params string[] names)
    {
        foreach (var n in names) o.Remove(n);
        return o;
    }

    public static JsonArray ToArray(IEnumerable<JsonObject> items)
    {
        var a = new JsonArray();
        foreach (var i in items) a.Add(i);
        return a;
    }
}
