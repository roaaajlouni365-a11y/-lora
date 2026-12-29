using EventBox.Web.Data;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Net.Http.Headers;
using System.Text.Json.Nodes;

namespace EventBox.Web.Controllers.Api;

/// <summary>Read-only images with the same visibility rules as the public catalogue.</summary>
public sealed class CatalogueImagesController(AppDbContext db) : ControllerBase
{
    /// <summary>An address that names the picture's own version never shows another picture, so the browser may keep
    /// it for a day. Any other address is checked with the server each time.</summary>
    string CacheFor(string image, string? version) => version == CatalogueMedia.Version(image) ? "private, max-age=86400" : "private, no-cache";

    [HttpGet("/Customer/api/service-images/{id}/{index:int}")]
    public IActionResult ServiceImage(string id, int index, string? v = null)
    {
        if (id.Length > 64 || index < -1 || index >= ServiceGallery.MaxImages - 1) return NotFound();
        var json = SyncHelpers.ReadWithPictures(db.CoordinatorServices.AsNoTracking()
            .Where(s => s.ClientId == id && s.Status == "Active" && s.ArchivedAt == null
                && s.Provider.AccountApprovalStatus == "Approved" && s.Provider.AccountAccessStatus == "Active"
                && s.Provider.DeletedAt == null)
            .Select(s => s.ClientJson)).FirstOrDefault();
        var image = ServiceGallery.At(Json.Parse(json), index);
        if (image == null || v != CatalogueMedia.Version(image)) return NotFound();
        var comma = image.IndexOf(',');
        if (comma < 0 || comma > 40 || !ServiceGallery.ValidImage(image, 8 * ServiceGallery.MaxBytes)) return NotFound();
        var mime = image[..comma].ToLowerInvariant() switch
        {
            "data:image/jpeg;base64" => "image/jpeg",
            "data:image/png;base64" => "image/png",
            "data:image/webp;base64" => "image/webp",
            "data:image/gif;base64" => "image/gif",
            _ => null
        };
        if (mime == null) return NotFound();
        Response.Headers.CacheControl = CacheFor(image, v);
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(Convert.FromBase64String(image[(comma + 1)..]), mime,
            lastModified: null, entityTag: new EntityTagHeaderValue("\"" + v + "\""));
    }

    [HttpGet("/Customer/api/provider-images/{id}/{field}")]
    public IActionResult ProviderImage(string id, string field, int? index = null, string? v = null)
    {
        if (id.Length > 64 || field is not ("profileImage" or "coverImage" or "portfolio")) return NotFound();
        var provider = SyncHelpers.ReadWithPictures(db.Users.AsNoTracking()
            .Where(u => u.Id == id && u.AccountApprovalStatus == "Approved" && u.AccountAccessStatus == "Active" && u.DeletedAt == null
                && (u.AppRole == EventBox.Web.Data.Entities.AppRoles.EventCoordinator || u.AppRole == EventBox.Web.Data.Entities.AppRoles.ShopOwner))
            .Select(u => u.ProfileJson)).FirstOrDefault();
        if (provider == null) return NotFound();
        var profile = Json.Parse(provider);
        var image = profile.Str(field, int.MaxValue) ?? "";
        if (field == "portfolio")
        {
            if (index is not int position || profile["portfolio"] is not JsonArray portfolio || position < 0 || position >= portfolio.Count || portfolio[position] is not JsonObject item) return NotFound();
            image = item.Str("src", int.MaxValue) ?? "";
            if (v != CatalogueMedia.Version(image)) return NotFound();
        }
        var comma = image.IndexOf(',');
        if (comma < 0 || comma > 40) return NotFound();
        var mime = image[..comma].ToLowerInvariant() switch
        {
            "data:image/jpeg;base64" => "image/jpeg",
            "data:image/png;base64" => "image/png",
            "data:image/webp;base64" => "image/webp",
            "data:image/gif;base64" => "image/gif",
            _ => null
        };
        if (mime == null) return NotFound();
        byte[] bytes;
        try { bytes = Convert.FromBase64String(image[(comma + 1)..]); }
        catch (FormatException) { return NotFound(); }
        Response.Headers.CacheControl = CacheFor(image, v);
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(bytes, mime, lastModified: null, entityTag: new EntityTagHeaderValue("\"" + CatalogueMedia.Version(image) + "\""));
    }

    [HttpGet("/Customer/api/catalogue-images/{id}")]
    public IActionResult Image(string id, [FromQuery] int? index = null, [FromQuery] string? v = null)
    {
        if (id.Length > 64 || index is < 0 or > 100) return NotFound();
        // The same rule as ProductProjector.CatalogueVisible, reading only the one picture.
        var product = db.Products.AsNoTracking().Where(p => p.ClientId == id && p.ArchivedAt == null && !SyncHelpers.HiddenProductStatuses.Contains(p.Status)
            && p.ShopOwner.AccountApprovalStatus == "Approved" && p.ShopOwner.AccountAccessStatus == "Active" && p.ShopOwner.DeletedAt == null);
        var image = SyncHelpers.ReadWithPictures(index is int position
            ? product.SelectMany(p => p.Images).OrderBy(i => i.SortOrder).Select(i => (string?)i.Url).Skip(position).Take(1)
            : product.Select(p => p.ImageUrl)).FirstOrDefault() ?? "";
        var comma = image.IndexOf(',');
        if (comma < 0 || comma > 40) return NotFound();
        var mime = image[..comma].ToLowerInvariant() switch
        {
            "data:image/jpeg;base64" => "image/jpeg",
            "data:image/png;base64" => "image/png",
            "data:image/webp;base64" => "image/webp",
            _ => null
        };
        if (mime == null) return NotFound();
        byte[] bytes;
        try { bytes = Convert.FromBase64String(image[(comma + 1)..]); }
        catch (FormatException) { return NotFound(); }
        Response.Headers.CacheControl = CacheFor(image, v);
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(bytes, mime, lastModified: null, entityTag: new EntityTagHeaderValue("\"" + CatalogueMedia.Version(image) + "\""));
    }
}
