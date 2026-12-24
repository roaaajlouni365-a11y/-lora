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
    [HttpGet("/Customer/api/service-images/{id}/{index:int}")]
    public async Task<IActionResult> ServiceImage(string id, int index, CancellationToken ct, string? v = null)
    {
        if (id.Length > 64 || index < -1 || index >= ServiceGallery.MaxImages - 1) return NotFound();
        var json = await db.CoordinatorServices.AsNoTracking()
            .Where(s => s.ClientId == id && s.Status == "Active" && s.ArchivedAt == null
                && s.Provider.AccountApprovalStatus == "Approved" && s.Provider.AccountAccessStatus == "Active"
                && s.Provider.DeletedAt == null)
            .Select(s => s.ClientJson).FirstOrDefaultAsync(ct);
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
        Response.Headers.CacheControl = "private, no-cache";
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(Convert.FromBase64String(image[(comma + 1)..]), mime,
            lastModified: null, entityTag: new EntityTagHeaderValue("\"" + v + "\""));
    }

    [HttpGet("/Customer/api/provider-images/{id}/{field}")]
    public async Task<IActionResult> ProviderImage(string id, string field, CancellationToken ct, int? index = null, string? v = null)
    {
        if (id.Length > 64 || field is not ("profileImage" or "coverImage" or "portfolio")) return NotFound();
        var provider = await db.Users.AsNoTracking()
            .Where(u => u.Id == id && u.AccountApprovalStatus == "Approved" && u.AccountAccessStatus == "Active" && u.DeletedAt == null
                && (u.AppRole == EventBox.Web.Data.Entities.AppRoles.EventCoordinator || u.AppRole == EventBox.Web.Data.Entities.AppRoles.ShopOwner))
            .Select(u => u.ProfileJson).FirstOrDefaultAsync(ct);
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
        Response.Headers.CacheControl = "private, no-cache";
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(bytes, mime, lastModified: null, entityTag: new EntityTagHeaderValue("\"" + CatalogueMedia.Version(image) + "\""));
    }

    [HttpGet("/Customer/api/catalogue-images/{id}")]
    public async Task<IActionResult> Image(string id, CancellationToken ct, [FromQuery] int? index = null)
    {
        if (id.Length > 64 || index is < 0 or > 100) return NotFound();
        var product = await db.Products.AsNoTracking().Include(p => p.Images).Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile)
            .FirstOrDefaultAsync(p => p.ClientId == id, ct);
        if (product == null || !ProductProjector.CatalogueVisible(product)) return NotFound();
        var image = index.HasValue ? product.Images.OrderBy(i => i.SortOrder).ElementAtOrDefault(index.Value)?.Url ?? "" : product.ImageUrl ?? "";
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
        Response.Headers.CacheControl = "private, no-cache";
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(bytes, mime, lastModified: null, entityTag: new EntityTagHeaderValue("\"" + CatalogueMedia.Version(image) + "\""));
    }
}
