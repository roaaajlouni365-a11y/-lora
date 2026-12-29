using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;
using EventBox.Web.Services;

namespace EventBox.Web.Services.Sync;

/// <summary>Keep catalogue JSON small; image bytes are loaded separately by the browser.
/// This changes only the response, never the stored product or provider editing data.</summary>
public static class CatalogueMedia
{
    public static string Version(string image) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(image)))[..16];

    // The formats the picture address can serve; anything else stays in the data.
    static readonly string[] Served = ["data:image/jpeg;base64,", "data:image/png;base64,", "data:image/webp;base64,"];
    static bool Inline(string? image) => image != null && Served.Any(start => image.StartsWith(start, StringComparison.OrdinalIgnoreCase));
    static string Address(string id) => "/Customer/api/catalogue-images/" + Uri.EscapeDataString(id);

    /// <summary>The address of a visible product's main picture; any other value is returned as it is.</summary>
    public static string Cover(string productId, string? image) => Inline(image) ? Address(productId) + "?v=" + Version(image!) : image ?? "";

    public static void Compact(JsonObject keys)
    {
        if (keys["shopProducts"] is not JsonArray products) return;
        foreach (var product in products.OfType<JsonObject>()) Product(product);
    }

    /// <summary>Only for a product the catalogue shows: the picture address answers for nothing else.</summary>
    public static void Product(JsonObject product)
    {
        var image = product.Str("image", int.MaxValue);
        var id = product.Str("id");
        if (id == null) return;
        if (Inline(image)) product["image"] = Cover(id, image);
        if (product["images"] is not JsonArray gallery) return;
        for (var index = 0; index < gallery.Count; index++)
        {
            var source = gallery[index]?.GetValueKind() == System.Text.Json.JsonValueKind.String ? gallery[index]!.GetValue<string>() : null;
            if (!Inline(source)) continue;
            gallery[index] = source == image ? product["image"]!.DeepClone() : JsonValue.Create(Address(id) + "?index=" + index + "&v=" + Version(source!));
        }
    }

    // Keep editable account data intact. Public provider photos are fetched as images
    // so navigation does not block on megabytes of base64 JSON.
    public static void CompactPublicProviders(JsonObject keys, string? currentUserId)
    {
        if (keys["eb.users.v1"] is not JsonArray users) return;
        foreach (var user in users.OfType<JsonObject>())
        {
            var id = user.Str("id");
            if (id == null || id == currentUserId || user.Str("accountApprovalStatus") != "Approved" || user.Str("accountAccessStatus") != "Active") continue;
            foreach (var field in new[] { "profileImage", "coverImage" })
            {
                var image = user.Str(field, int.MaxValue);
                if (image == null || !image.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase)) continue;
                user[field] = "/Customer/api/provider-images/" + Uri.EscapeDataString(id) + "/" + field + "?v=" + Version(image);
            }
            if (user["portfolio"] is not JsonArray portfolio) continue;
            for (var index = 0; index < portfolio.Count; index++)
            {
                if (portfolio[index] is not JsonObject item || item.Str("kind") == "video") continue;
                var source = item.Str("src", int.MaxValue);
                if (source == null || !source.StartsWith("data:image/", StringComparison.OrdinalIgnoreCase)) continue;
                item["src"] = "/Customer/api/provider-images/" + Uri.EscapeDataString(id) + "/portfolio?index=" + index + "&v=" + Version(source);
            }
        }
    }
}
