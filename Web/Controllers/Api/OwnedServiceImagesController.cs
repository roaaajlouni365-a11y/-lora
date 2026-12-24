using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Net.Http.Headers;

namespace EventBox.Web.Controllers.Api;

public sealed class OwnedServiceImagesController(AppDbContext db, AccountService accounts) : ControllerBase
{
    [HttpGet("/EventCoordinator/api/service-images/{id}/{index:int}")]
    public async Task<IActionResult> Image(string id, int index, CancellationToken ct, string? v = null)
    {
        var user = await accounts.CurrentAsync(HttpContext, SiteAreas.Coordinator);
        if (user == null || user.AppRole != AppRoles.EventCoordinator || user.DeletedAt != null ||
            user.AccountAccessStatus != "Active" || id.Length > 64 || index < -1 || index >= ServiceGallery.MaxImages - 1)
            return NotFound();
        var json = await db.CoordinatorServices.AsNoTracking()
            .Where(s => s.ClientId == id && s.ProviderId == user.Id)
            .Select(s => s.ClientJson).FirstOrDefaultAsync(ct);
        var image = ServiceGallery.At(Json.Parse(json), index);
        if (image == null || v != CatalogueMedia.Version(image) || !ServiceGallery.ValidImage(image, 8 * ServiceGallery.MaxBytes)) return NotFound();
        var comma = image.IndexOf(',');
        var mime = image[5..image.IndexOf(';')];
        Response.Headers.CacheControl = "private, no-cache";
        Response.Headers["X-Content-Type-Options"] = "nosniff";
        return File(Convert.FromBase64String(image[(comma + 1)..]), mime,
            lastModified: null, entityTag: new EntityTagHeaderValue("\"" + v + "\""));
    }
}
