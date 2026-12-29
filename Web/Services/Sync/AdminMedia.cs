using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;

namespace EventBox.Web.Services.Sync;

/// <summary>Admin lists carry picture addresses instead of the pictures themselves, so an Admin page does not
/// wait for megabytes of base64 on every visit. <see cref="Controllers.Api.AdminMediaController"/> serves the
/// pictures. The stored data never changes: a saved product or service gets its original pictures back first.</summary>
public static class AdminMedia
{
    public const string Root = "/Admin/api/media/";
    public const string Services = Root + "services/";
    static readonly string[] ProfileImages = ["profileImage", "coverImage", "shopImage", "businessImage", "logo", "image", "avatar"];

    static bool Inline(string? value) => value?.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase) == true && value.IndexOf(";base64,", StringComparison.OrdinalIgnoreCase) is > 0 and < 40
        && !value.StartsWith("data:image/svg", StringComparison.OrdinalIgnoreCase);
    static string? Text(JsonNode? node) => node is JsonValue value && value.TryGetValue<string>(out var text) ? text : null;
    static bool IsReference(string? value) => value?.StartsWith(Root, StringComparison.Ordinal) == true;
    static string Address(string kind, string id, string place, string image) => Root + kind + "/" + Uri.EscapeDataString(id) + "/" + place + "?v=" + CatalogueMedia.Version(image);

    public static void Product(JsonObject product)
    {
        if (product.Str("id") is not { } id) return;
        var cover = Text(product["image"]);
        string? coverAddress = null;
        if (Inline(cover)) product["image"] = coverAddress = Address("products", id, "cover", cover!);
        // An older duplicate of the cover saved under its first name.
        if (Text(product["imageUrl"]) is { } old && old == cover && coverAddress != null) product["imageUrl"] = coverAddress;
        if (product["images"] is not JsonArray gallery) return;
        for (var i = 0; i < gallery.Count; i++)
            if (Text(gallery[i]) is { } image && Inline(image))
                gallery[i] = image == cover ? coverAddress : Address("products", id, i.ToString(), image);
    }

    /// <summary>Puts the stored pictures back where the Admin page sent their addresses. An address that no longer
    /// matches (the shop changed the picture meanwhile) keeps what is stored now.</summary>
    public static void RestoreProduct(JsonObject incoming, JsonObject current)
    {
        var known = new Dictionary<string, string>(StringComparer.Ordinal);
        var compact = (JsonObject)current.DeepClone();
        Product(compact);
        void Know(JsonNode? address, JsonNode? original) { if (Text(address) is { } a && Text(original) is { } o && IsReference(a)) known[a] = o; }
        Know(compact["image"], current["image"]);
        Know(compact["imageUrl"], current["imageUrl"]);
        if (compact["images"] is JsonArray after && current["images"] is JsonArray before)
            for (var i = 0; i < before.Count; i++) Know(after[i], before[i]);

        foreach (var field in new[] { "image", "imageUrl" })
            if (Text(incoming[field]) is { } value && IsReference(value))
            {
                if (known.TryGetValue(value, out var original)) incoming[field] = original;
                else if (current[field] is { } stored) incoming[field] = stored.DeepClone();
                else incoming.Remove(field);
            }
        if (incoming["images"] is not JsonArray gallery) return;
        for (var i = 0; i < gallery.Count; i++)
        {
            var value = Text(gallery[i]) ?? Text((gallery[i] as JsonObject)?["url"]) ?? Text((gallery[i] as JsonObject)?["src"]);
            if (!IsReference(value)) continue;
            if (known.TryGetValue(value!, out var original)) { gallery[i] = original; continue; }
            incoming["images"] = current["images"]?.DeepClone() ?? new JsonArray();
            return;
        }
    }

    /// <summary>A service whose picture address is out of date keeps its stored pictures.</summary>
    public static void RestoreService(JsonObject incoming, JsonObject stored, string id)
    {
        var known = new HashSet<string?>(StringComparer.Ordinal);
        for (var i = -1; i < ((stored["images"] as JsonArray)?.Count ?? 0); i++) known.Add(ServiceGallery.Reference(id, i, ServiceGallery.At(stored, i), Services));
        bool Outdated(JsonNode? node) => IsReference(Text(node)) && !known.Contains(Text(node));
        if (Outdated(incoming["image"])) incoming["image"] = stored["image"]?.DeepClone();
        if (incoming["images"] is JsonArray images && images.Any(Outdated)) incoming["images"] = stored["images"]?.DeepClone() ?? new JsonArray();
    }

    public static void User(JsonObject user)
    {
        if (user.Str("id") is not { } id) return;
        foreach (var field in ProfileImages)
            if (Text(user[field]) is { } image && Inline(image)) user[field] = Address("users", id, field, image);
        foreach (var list in new[] { "portfolio", "portfolioImages" })
        {
            if (user[list] is not JsonArray items) continue;
            for (var i = 0; i < items.Count; i++)
            {
                if (Text(items[i]) is { } plain && Inline(plain)) items[i] = Address("users", id, list + "-" + i, plain);
                else if (items[i] is JsonObject item && Text(item["src"]) is { } source && Inline(source)) item["src"] = Address("users", id, list + "-" + i, source);
            }
        }
    }

    public static void Order(JsonObject order)
    {
        if (order.Str("id") is not { } id || order["items"] is not JsonArray items) return;
        for (var i = 0; i < items.Count; i++)
            if (items[i] is JsonObject item && Text(item["image"]) is { } image && Inline(image)) item["image"] = Address("orders", id, i.ToString(), image);
    }

    /// <summary>The stored picture of a user profile for a place such as "profileImage" or "portfolio-2".</summary>
    public static string? UserImage(JsonObject profile, string place)
    {
        if (ProfileImages.Contains(place)) return Text(profile[place]);
        var dash = place.LastIndexOf('-');
        if (dash < 0 || place[..dash] is not ("portfolio" or "portfolioImages") || !int.TryParse(place[(dash + 1)..], out var index)) return null;
        if (profile[place[..dash]] is not JsonArray items || index < 0 || index >= items.Count) return null;
        return Text(items[index]) ?? Text((items[index] as JsonObject)?["src"]);
    }
}
