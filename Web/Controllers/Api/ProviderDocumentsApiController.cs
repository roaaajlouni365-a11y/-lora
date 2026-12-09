using System.Text.Json.Nodes;
using System.Data;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Controllers.Api;

[Route("{areaPrefix:regex(^(shopOwner|EventCoordinator|Admin)$)}/api/provider-documents")]
public sealed class ProviderDocumentsApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, AppDbContext db)
    : AreaApiController(accounts, sync, antiforgery)
{
    static bool Active(ApplicationUser? user) => user != null && user.DeletedAt == null && user.AccountAccessStatus == "Active";
    bool Admin(ApplicationUser user) => Area.Role == AppRoles.Admin && user.AppRole == AppRoles.Admin;
    bool Owner(ApplicationUser user) => Area.Role == AppRoles.ShopOwner && user.AppRole == AppRoles.ShopOwner;
    bool Coordinator(ApplicationUser user) => Area.Role == AppRoles.EventCoordinator && user.AppRole == AppRoles.EventCoordinator;
    static bool Editable(ApplicationUser user) => user.AccountApprovalStatus == "Pending" && user.ProviderProfile is { OnboardingCompleted: false, ApplicationStage: "BusinessOnboarding" };
    object Metadata(ClientRecord row)
    {
        var value = Json.Parse(row.Json);
        return new { id = row.ItemId, name = value.Str("name", 160), type = value.Str("type", 80), size = value.Int("size"), uploadedAt = row.CreatedAt,
            url = "/" + (Area.Role == AppRoles.Admin ? "Admin" : Area.Role == AppRoles.EventCoordinator ? "EventCoordinator" : "shopOwner") + "/api/provider-documents/" + row.ItemId };
    }
    [HttpGet]
    public async Task<IActionResult> List([FromQuery] string? ownerId)
    {
        Response.Headers.CacheControl = "no-store";
        var user = await CurrentUserAsync(); if (!Active(user)) return Unauthorized();
        if (!Admin(user!) && !Owner(user!) && !Coordinator(user!)) return StatusCode(403);
        if (!Admin(user!) && ownerId != null && ownerId != user!.Id) return StatusCode(403);
        var target = Admin(user!) ? ownerId : user!.Id;
        if (target == null || !await db.Users.AnyAsync(u => u.Id == target && (u.AppRole == AppRoles.ShopOwner || u.AppRole == AppRoles.EventCoordinator) && u.DeletedAt == null)) return NotFound();
        var rows = await db.ClientRecords.AsNoTracking().Where(r => r.Key == ProviderDocumentFiles.MetadataKey && r.OwnerUserId == target).OrderBy(r => r.CreatedAt).ToListAsync();
        return Ok(new { documents = rows.Select(Metadata), canEdit = Owner(user!) && Editable(user!) });
    }
    [HttpPost]
    [RequestSizeLimit(11 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 11 * 1024 * 1024)]
    public async Task<IActionResult> Upload([FromForm] IFormFile file)
    {
        var user = await CurrentUserAsync(); if (!Active(user)) return Unauthorized();
        if (!Owner(user!) || !Editable(user!)) return StatusCode(403, new { message = "Documents can only be changed before the application is submitted." });
        if (file.Length <= 0 || file.Length > ProviderDocumentFiles.MaxBytes) return BadRequest(new { message = "Each document must be 10 MB or smaller." });
        var name = Path.GetFileName(file.FileName.Replace('\\', '/'));
        if (name.Length == 0 || name.Length > 160 || name.Any(char.IsControl)) return BadRequest(new { message = "Choose a document with a shorter filename." });
        using var stream = new MemoryStream(); await file.CopyToAsync(stream);
        string mime;
        try { mime = ProviderDocumentFiles.Validate(name, file.ContentType, stream.ToArray()); }
        catch (SyncRejectedException error) { return BadRequest(new { message = error.Message }); }
        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        await db.Entry(user!).ReloadAsync();
        await db.Entry(user!.ProviderProfile!).ReloadAsync();
        if (!Active(user) || !Editable(user)) return StatusCode(403, new { message = "This application has already been submitted or reviewed." });
        if (await db.ClientRecords.CountAsync(r => r.Key == ProviderDocumentFiles.MetadataKey && r.OwnerUserId == user!.Id) >= ProviderDocumentFiles.MaxFiles)
            return BadRequest(new { message = "You can attach up to five documents." });
        var id = Guid.NewGuid().ToString("N"); var now = DateTime.UtcNow;
        ClientRecord Row(string key, string json) => new() { Key = key, Scope = "user:" + user!.Id, OwnerUserId = user.Id, ItemId = id, Json = json, CreatedAt = now, UpdatedAt = now };
        var metadata = Row(ProviderDocumentFiles.MetadataKey, new JsonObject { ["name"] = name, ["type"] = mime, ["size"] = stream.Length }.ToJsonString());
        db.ClientRecords.AddRange(metadata, Row(ProviderDocumentFiles.ContentKey, new JsonObject { ["base64"] = Convert.ToBase64String(stream.ToArray()) }.ToJsonString()));
        await db.SaveChangesAsync(); await transaction.CommitAsync();
        return Ok(new { document = Metadata(metadata) });
    }
    [HttpGet("{id:length(32)}")]
    public async Task<IActionResult> Download(string id)
    {
        if (!Guid.TryParseExact(id, "N", out _)) return NotFound();
        var user = await CurrentUserAsync(); if (!Active(user)) return Unauthorized();
        var row = await db.ClientRecords.AsNoTracking().FirstOrDefaultAsync(r => r.Key == ProviderDocumentFiles.MetadataKey && r.ItemId == id);
        if (row == null || !(Admin(user!) || (Owner(user!) || Coordinator(user!)) && row.OwnerUserId == user!.Id)) return NotFound();
        var content = await db.ClientRecords.AsNoTracking().FirstOrDefaultAsync(r => r.Key == ProviderDocumentFiles.ContentKey && r.ItemId == id && r.OwnerUserId == row.OwnerUserId);
        if (content == null) return NotFound();
        var meta = Json.Parse(row.Json);
        Response.Headers.CacheControl = "no-store, private"; Response.Headers["X-Content-Type-Options"] = "nosniff";
        Response.Headers["Content-Security-Policy"] = "sandbox; default-src 'none'";
        return File(Convert.FromBase64String(Json.Parse(content.Json).Str("base64", int.MaxValue)!), meta.Str("type", 80)!, meta.Str("name", 160));
    }
    [HttpDelete("{id:length(32)}")]
    public async Task<IActionResult> Delete(string id)
    {
        if (!Guid.TryParseExact(id, "N", out _)) return NotFound();
        var user = await CurrentUserAsync(); if (!Active(user)) return Unauthorized();
        if (!Owner(user!) || !Editable(user!)) return StatusCode(403, new { message = "Submitted documents cannot be removed." });
        await using var transaction = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        await db.Entry(user!).ReloadAsync();
        await db.Entry(user!.ProviderProfile!).ReloadAsync();
        if (!Active(user) || !Editable(user)) return StatusCode(403, new { message = "Submitted documents cannot be removed." });
        var rows = await db.ClientRecords.Where(r => r.ItemId == id && r.OwnerUserId == user!.Id && (r.Key == ProviderDocumentFiles.MetadataKey || r.Key == ProviderDocumentFiles.ContentKey)).ToListAsync();
        if (rows.Count == 0) return NotFound();
        db.ClientRecords.RemoveRange(rows); await db.SaveChangesAsync(); await transaction.CommitAsync(); return Ok(new { ok = true });
    }
}
