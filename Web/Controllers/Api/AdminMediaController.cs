using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Net.Http.Headers;

namespace EventBox.Web.Controllers.Api;

/// <summary>Pictures shown on Admin pages, for a signed-in Admin only. The address contains the picture's own
/// version, so a changed picture always has a new address and the browser may keep the old one.</summary>
public sealed class AdminMediaController(AppDbContext db, AccountService accounts) : ControllerBase
{
    [HttpGet("/Admin/api/media/{kind}/{id}/{place}")]
    public async Task<IActionResult> Image(string kind, string id, string place, CancellationToken ct, string? v = null)
    {
        var admin = await accounts.CurrentAsync(HttpContext, SiteAreas.Admin);
        if (admin == null || admin.AppRole != AppRoles.Admin || id.Length > 450 || place.Length > 40) return NotFound();
        var numbered = int.TryParse(place, out var index);
        string? image = null;
        switch (kind)
        {
            case "products" when place == "cover":
                image = await db.Products.AsNoTracking().Where(p => p.ClientId == id).Select(p => p.ImageUrl).FirstOrDefaultAsync(ct);
                break;
            case "products" when numbered && index is >= 0 and <= 100:
                image = await db.ProductImages.AsNoTracking().Where(i => i.Product.ClientId == id).OrderBy(i => i.SortOrder).Select(i => i.Url).Skip(index).FirstOrDefaultAsync(ct);
                break;
            case "services" when numbered && index is >= -1 and <= 100:
                image = ServiceGallery.At(Json.Parse(await db.CoordinatorServices.AsNoTracking().Where(s => s.ClientId == id).Select(s => s.ClientJson).FirstOrDefaultAsync(ct)), index);
                break;
            case "orders" when numbered && index is >= 0 and <= 1000:
                var line = await db.OrderItems.AsNoTracking().Where(i => i.Fulfillment.Order.ClientId == id).OrderBy(i => i.Id).Skip(index)
                    .Select(i => new { i.ImageUrl, Current = i.Product.ImageUrl }).FirstOrDefaultAsync(ct);
                if (line != null) image = OrderProjector.ImageUrl(line.ImageUrl, line.Current);
                break;
            case "users":
                var profile = await db.Users.AsNoTracking().Where(u => u.Id == id).Select(u => u.ProfileJson).FirstOrDefaultAsync(ct);
                if (profile != null) image = AdminMedia.UserImage(Json.Parse(profile), place);
                break;
        }
        if (image == null || v != CatalogueMedia.Version(image)) return NotFound();
        var comma = image.IndexOf(',');
        if (comma is < 0 or > 40) return NotFound();
        var mime = image[..comma].ToLowerInvariant() switch
        {
            "data:image/jpeg;base64" or "data:image/jpg;base64" => "image/jpeg",
            "data:image/png;base64" => "image/png",
            "data:image/webp;base64" => "image/webp",
            "data:image/gif;base64" => "image/gif",
            _ => null
        };
        if (mime == null) return NotFound();
        byte[] bytes;
        try { bytes = Convert.FromBase64String(image[(comma + 1)..]); }
        catch (FormatException) { return NotFound(); }
        Response.Headers.CacheControl = "private, max-age=86400";
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(bytes, mime, lastModified: null, entityTag: new EntityTagHeaderValue("\"" + v + "\""));
    }
}
