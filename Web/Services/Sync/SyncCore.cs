using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;

namespace EventBox.Web.Services.Sync;

/// <summary>Who is asking and from which area. All scoping decisions are made from this server-side context,
/// never from ids sent by the browser.</summary>
public sealed class SyncContext(AppDbContext db, SiteArea area, ApplicationUser? user)
{
    public AppDbContext Db { get; } = db;
    public SiteArea Area { get; } = area;
    /// <summary>The signed-in, active user of this area (null when signed out).</summary>
    public ApplicationUser? User { get; } = user;
    public string? UserId => User?.Id;
    public bool Is(string role) => User?.AppRole == role;
    public bool IsAdmin => Is(AppRoles.Admin);
    public bool IsApprovedProvider => User is { AccountApprovalStatus: "Approved" } && (Is(AppRoles.ShopOwner) || Is(AppRoles.EventCoordinator));
}

/// <summary>Thrown for rejected browser writes; the message is shown to the user and nothing is saved.</summary>
public sealed class SyncRejectedException(string message) : Exception(message);

/// <summary>
/// One browser storage key that is now backed by SQL Server. <see cref="Project"/> builds the exact JSON
/// the existing page scripts read; <see cref="ApplyAsync"/> validates a write the page made and saves the
/// permitted part of it.
/// </summary>
public interface ISyncHandler
{
    /// <summary>The storage key, or a prefix ending in "." for per-user keys (eb.cart.).</summary>
    string Key { get; }
    bool IsPrefix => Key.EndsWith('.');
    Task<JsonNode> ProjectAsync(SyncContext ctx, string key);
    Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming);
}

/// <summary>A key whose value is one object (settings, content, profile) instead of a list.</summary>
public interface IObjectSyncHandler : ISyncHandler
{
    Task ApplyObjectAsync(SyncContext ctx, string key, JsonObject incoming);
}

public static class SyncHelpers
{
    /// <summary>Reads rows that hold whole pictures. SqlClient's asynchronous reader goes over a large text value again
    /// for every network packet, which makes such lists take seconds; the plain reader takes milliseconds.</summary>
    public static List<T> ReadWithPictures<T>(IQueryable<T> query) => query.ToList();

    /// <summary>Attachments sent by a browser: a permitted document or image type, valid base64 and at most 1 MB.</summary>
    public static void RequireSafeAttachment(JsonObject? attachment)
    {
        if (attachment == null) return;
        var data=attachment.Str("dataUrl", 1_500_000);
        Require(data!=null&&data.Length<1_500_000,"Attachment must be under 1 MB.");
        var comma=data!.IndexOf(',');
        Require(comma>0&&data[..comma].EndsWith(";base64"),"Invalid attachment encoding.");
        var mime=data[5..comma].Replace(";base64","");
        Require(new[]{"image/png","image/jpeg","image/webp","image/gif","application/pdf","text/plain","text/csv","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation"}.Contains(mime),"Unsupported attachment type.");
        byte[] bytes;
        try { bytes=Convert.FromBase64String(data[(comma+1)..]); } catch { throw new SyncRejectedException("Invalid attachment content."); }
        Require(bytes.Length<=1024*1024,"Attachment must be under 1 MB.");
        // The declared type is not trusted: pictures, PDF and text must really be that type, as in the shop chat.
        if (mime.StartsWith("image/") || mime.StartsWith("text/") || mime == "application/pdf") Threads.ValidateFile(bytes, mime);
    }

    public static IEnumerable<JsonObject> Objects(this JsonArray array) => array.OfType<JsonObject>();

    public static void Require(bool condition, string message)
    {
        if (!condition) throw new SyncRejectedException(message);
    }

    public static readonly string[] HiddenProductStatuses = ["Archived", "Deleted", "Hidden", "Inactive", "Rejected", "Draft", "Pending"];

    /// <summary>False when the admin removed this provider from the customer directory ("Unlist").</summary>
    public static bool Listed(ApplicationUser u) => u.ProviderProfile?.ListingStatus != "Hidden";

    public static bool ActiveApproved(ApplicationUser u) =>
        u.AccountApprovalStatus == "Approved" && u.AccountAccessStatus == "Active" && u.DeletedAt == null;
}
