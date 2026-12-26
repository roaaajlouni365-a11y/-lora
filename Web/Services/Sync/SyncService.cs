using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>Builds the server-backed browser state for a page load and applies browser writes.</summary>
public sealed class SyncService(AppDbContext db, IEnumerable<ISyncHandler> handlers, ClientStore store, ILogger<SyncService> log)
{
    readonly List<ISyncHandler> handlers = handlers.ToList();

    public IReadOnlyList<ISyncHandler> Handlers => handlers;

    public ISyncHandler? Find(string key) =>
        handlers.FirstOrDefault(h => !h.IsPrefix && h.Key == key) ?? handlers.FirstOrDefault(h => h.IsPrefix && key.StartsWith(h.Key, StringComparison.Ordinal) && key.Length > h.Key.Length);

    /// <summary>The concrete storage keys for this user (prefix keys get the user's id appended).</summary>
    public IEnumerable<string> KeysFor(ApplicationUser? user) =>
        handlers.Select(h => h.IsPrefix ? (user == null ? null : h.Key + user.Id) : h.Key).Where(k => k != null)!;

    public async Task<JsonObject> StateAsync(SiteArea area, ApplicationUser? user, IEnumerable<string>? onlyKeys = null, IReadOnlySet<string>? excludedKeys = null)
    {
        var ctx = new SyncContext(db, area, user);
        var result = new JsonObject();
        foreach (var key in (onlyKeys ?? KeysFor(user)).Where(k => excludedKeys == null || !excludedKeys.Contains(k)))
        {
            var handler = Find(key);
            if (handler != null)
            {
                var watch = System.Diagnostics.Stopwatch.StartNew();
                result[key] = await handler.ProjectAsync(ctx, key);
                if (watch.ElapsedMilliseconds > 100)
                    log.LogInformation("State projection {Projection} took {ElapsedMs} ms", handler.Key, watch.ElapsedMilliseconds);
            }
        }
        var wanted = onlyKeys?.ToList();
        if (wanted == null || wanted.Any(k => Find(k) == null && ClientStore.Handles(k)))
        {
            var stored = new JsonObject();
            await store.ProjectAllAsync(ctx, stored);
            foreach (var (k, v) in stored.ToList())
                if ((wanted == null || wanted.Contains(k)) && Find(k) == null && (excludedKeys == null || !excludedKeys.Contains(k))) { stored.Remove(k); result[k] = v; }
            if (wanted != null && user != null) foreach (var k in wanted.Where(k => Find(k) == null && ClientStore.Handles(k) && !result.ContainsKey(k))) result[k] = null;
        }
        return result;
    }

    /// <summary>Applies one browser write. Either everything permitted is saved, or nothing is.</summary>
    public bool Stores(string key) => Find(key) != null || ClientStore.Handles(key);

    public async Task<(bool ok, string? message)> ApplyAsync(SiteArea area, ApplicationUser? user, string key, JsonNode? value)
    {
        var handler = Find(key);
        if (handler == null && !ClientStore.Handles(key)) return (false, "This data is not stored on the server.");
        if (handler is IObjectSyncHandler) { if (value is not JsonObject) return (false, "Saved data must be an object."); }
        else if (handler != null && value is not JsonArray) return (false, "Saved data must be a list.");
        if (value is JsonArray sent && sent.Objects().Any(o => o.Str("id")?.IndexOfAny(['<', '>', '"', '\'', '`']) >= 0)) return (false, "This record has an invalid id.");
        var ctx = new SyncContext(db, area, user);
        // Booking writes run one at a time so two requests can't both take the same time slot.
        var gate = key == "eb.bookings" ? BookingGate : key == "reviews" ? ReviewGate : null;
        if (gate != null) await gate.WaitAsync();
        try
        {
            return await ApplyCoreAsync(ctx, handler, key, value);
        }
        finally
        {
            gate?.Release();
        }
    }

    public async Task<(bool ok, string? message)> ModerateReviewAsync(SiteArea area, ApplicationUser? user, string id, string decision, string? reason)
    {
        var ctx = new SyncContext(db, area, user);
        if (!ctx.IsAdmin) return (false, "Administrator access is required.");
        if (string.IsNullOrWhiteSpace(id) || id.Length > 64 || decision is not ("Published" or "Rejected"))
            return (false, "Invalid review decision.");
        reason = reason?.Trim();
        if (decision == "Rejected" && (string.IsNullOrEmpty(reason) || reason.Length > 1000))
            return (false, "A rejection reason of up to 1000 characters is required.");
        await ReviewGate.WaitAsync();
        try
        {
            var review = await db.Reviews.AsNoTracking().SingleOrDefaultAsync(r => r.ClientId == id);
            if (review == null || review.Status != "Pending")
                return (false, "This review is no longer pending. Refresh the page.");
            var row = new JsonObject { ["id"] = id, ["status"] = decision };
            if (decision == "Rejected") row["adminNote"] = reason;
            return await ApplyCoreAsync(ctx, Find("reviews"), "reviews", new JsonArray(row));
        }
        catch (Exception ex)
        {
            db.ChangeTracker.Clear();
            log.LogError(ex, "Review moderation failed for {ReviewId}", id);
            return (false, "Changes could not be saved. Please try again.");
        }
        finally { ReviewGate.Release(); }
    }

    static readonly SemaphoreSlim BookingGate = new(1, 1);
    static readonly SemaphoreSlim ReviewGate = new(1, 1);

    async Task<(bool ok, string? message)> ApplyCoreAsync(SyncContext ctx, ISyncHandler? handler, string key, JsonNode? value)
    {
        await using var tx = await db.Database.BeginTransactionAsync();
        try
        {
            if (handler is IObjectSyncHandler oh) await oh.ApplyObjectAsync(ctx, key, (JsonObject)value!);
            else if (handler != null) await handler.ApplyAsync(ctx, key, (JsonArray)value!);
            else await store.ApplyAsync(ctx, key, value);
            await db.SaveChangesAsync();
            await tx.CommitAsync();
            return (true, null);
        }
        catch (SyncRejectedException ex)
        {
            await tx.RollbackAsync();
            db.ChangeTracker.Clear();
            return (false, ex.Message);
        }
        catch (Exception ex)
        {
            await tx.RollbackAsync();
            db.ChangeTracker.Clear();
            log.LogError(ex, "Sync of {Key} failed", key);
            return (false, "Changes could not be saved. Your existing data was not replaced.");
        }
    }
}
