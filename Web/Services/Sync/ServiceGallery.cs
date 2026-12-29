using System.Text.Json.Nodes;

namespace EventBox.Web.Services.Sync;

public static class ServiceGallery
{
    public const int MaxImages = 8;
    public const int MaxBytes = 1024 * 1024;

    public static string? Reference(string id, int index, string? image, string prefix = "/Customer/api/service-images/") =>
        image != null && image.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase)
            ? prefix + Uri.EscapeDataString(id) + "/" + index + "?v=" + CatalogueMedia.Version(image)
            : image;

    public static string? At(JsonObject data, int index) => index == -1
        ? data.Str("image", int.MaxValue)
        : data["images"] is JsonArray a && index >= 0 && index < a.Count
            ? a[index] is JsonValue ? a[index]!.ToString()
                : a[index] is JsonObject item ? item.Str("src", int.MaxValue) ?? item.Str("url", int.MaxValue) ?? item.Str("image", int.MaxValue) : null : null;

    public static void Compact(JsonObject data, string id, string prefix = "/Customer/api/service-images/")
    {
        if (data["image"] != null) data["image"] = Reference(id, -1, At(data, -1), prefix);
        if (data["images"] is not JsonArray images) return;
        for (var i = 0; i < images.Count; i++)
        {
            var source = At(data, i);
            if (source != null) images[i] = Reference(id, i, source, prefix);
        }
    }

    public static bool ValidNewImage(string value) => ValidImage(value, MaxBytes);

    public static bool ValidImage(string value, int maxBytes)
    {
        var comma = value.IndexOf(',');
        if (comma < 0 || comma > 40 || value.Length > 4 * ((maxBytes + 2) / 3) + 40) return false;
        byte[] bytes;
        try { bytes = Convert.FromBase64String(value[(comma + 1)..]); }
        catch (FormatException) { return false; }
        if (bytes.Length > maxBytes) return false;
        return value[..comma].ToLowerInvariant() switch
        {
            "data:image/png;base64" => bytes.AsSpan().StartsWith(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }),
            "data:image/jpeg;base64" => bytes.AsSpan().StartsWith(new byte[] { 255, 216, 255 }),
            "data:image/gif;base64" => bytes.AsSpan().StartsWith("GIF87a"u8) || bytes.AsSpan().StartsWith("GIF89a"u8),
            "data:image/webp;base64" => bytes.Length >= 12 && bytes.AsSpan(0, 4).SequenceEqual("RIFF"u8) && bytes.AsSpan(8, 4).SequenceEqual("WEBP"u8),
            _ => false
        };
    }

    // References are resolved only against this service's existing images.
    public static void Resolve(JsonObject incoming, JsonObject previous, string id)
    {
        var known = new Dictionary<string, string>(StringComparer.Ordinal);
        for (var i = -1; i < Math.Max(0, (previous["images"] as JsonArray)?.Count ?? 0); i++)
        {
            var source = At(previous, i);
            if (source != null && Reference(id, i, source) is { } reference)
            {
                known[reference] = source;
                known[Reference(id, i, source, "/EventCoordinator/api/service-images/")!] = source;
                known[Reference(id, i, source, AdminMedia.Services)!] = source;
                known[source] = source;
            }
        }
        string ResolveOne(string value)
        {
            if (known.TryGetValue(value, out var original)) return original;
            if (value.StartsWith("data:", StringComparison.OrdinalIgnoreCase))
            {
                SyncHelpers.Require(ValidNewImage(value), "Choose a valid JPG, PNG, WebP or GIF image under 1 MB.");
                return value;
            }
            // Preserve legacy external cover URLs; new remote URLs must use HTTPS.
            SyncHelpers.Require(Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps,
                "Use an HTTPS image URL or upload an image.");
            return value;
        }
        if (incoming["image"] is JsonValue cover && cover.TryGetValue<string>(out var image) && !string.IsNullOrEmpty(image))
            incoming["image"] = ResolveOne(image);
        if (incoming["images"] is not JsonArray images) return;
        SyncHelpers.Require(images.Count <= MaxImages - 1, "A service can have up to 8 images.");
        for (var i = 0; i < images.Count; i++)
        {
            SyncHelpers.Require(images[i] is JsonValue, "Invalid service image.");
            images[i] = ResolveOne(images[i]!.ToString());
        }
    }
}
