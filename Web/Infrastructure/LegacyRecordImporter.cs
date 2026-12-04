using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Infrastructure;

/// <summary>
/// One-time move of data that older versions kept as JSON in ClientRecords into the relational tables.
/// Every record goes through the same handler (and the same checks) a page write would use, as its owner.
/// Safe to run on every start: rows that already exist are skipped. ClientRecords is left untouched.
/// Demo records (isDemo) and records whose owner no longer exists are not imported.
/// </summary>
public static class LegacyRecordImporter
{
    public static async Task RunAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var sp = scope.ServiceProvider;
        var db = sp.GetRequiredService<AppDbContext>();
        var log = sp.GetRequiredService<ILoggerFactory>().CreateLogger("LegacyRecordImporter");
        var handlers = sp.GetServices<ISyncHandler>().ToList();
        ISyncHandler H(string key) => handlers.First(h => h.Key == key);

        var records = await db.ClientRecords.AsNoTracking()
            .Where(r => r.Key == "reviews" || r.Key == "customerFeedback" || r.Key == "contactMessages" || r.Key == "eventCoordinatorAvailability"
                        || r.Key == "deliveryReviewPrompts" || r.Key.StartsWith("eb.wishlist."))
            .ToListAsync();
        var imported = 0;
        foreach (var r in records)
        {
            var ownerId = r.OwnerUserId ?? (r.Scope.StartsWith("user:") ? r.Scope[5..] : null);
            if (ownerId == null) continue;
            var owner = await db.Users.FirstOrDefaultAsync(u => u.Id == ownerId);
            if (owner == null) continue;
            JsonNode? node;
            try { node = JsonNode.Parse(r.Json); } catch { continue; }
            var items = node as JsonArray ?? (node is JsonObject one ? new JsonArray(one.DeepClone()) : null);
            if (items == null || items.Count == 0) continue;
            if (items.OfType<JsonObject>().All(o => o.Bool("isDemo"))) continue;

            string key = r.Key;
            var handler = key.StartsWith("eb.wishlist.") ? H("eb.wishlist.") : H(key);
            // Skip what is already in the tables.
            if (key == "eventCoordinatorAvailability" && await db.ProviderAvailability.AnyAsync(a => a.ProviderId == owner.Id)) continue;
            if (key.StartsWith("eb.wishlist.") && (key != "eb.wishlist." + owner.Id || await db.WishlistItems.AnyAsync(w => w.CustomerId == owner.Id))) continue;

            var area = SiteAreas.FromRole(owner.AppRole); if (area == null) continue;
            var ctx = new SyncContext(db, area, owner);
            await using var tx = await db.Database.BeginTransactionAsync();
            try
            {
                await handler.ApplyAsync(ctx, key, (JsonArray)items.DeepClone());
                await db.SaveChangesAsync();
                await tx.CommitAsync();
                imported++;
            }
            catch (Exception ex)
            {
                await tx.RollbackAsync();
                db.ChangeTracker.Clear();
                log.LogWarning("Legacy {Key} record {Id} was not imported: {Message}", r.Key, r.Id, ex.Message);
            }
        }
        if (imported > 0) log.LogInformation("Imported {Count} legacy JSON records into relational tables.", imported);
    }
}
