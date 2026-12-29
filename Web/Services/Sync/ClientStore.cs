using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>
/// Stores every page key that has no dedicated handler in the ClientRecords table, so nothing the site saves
/// stays only in the browser. Three shapes, all scoped on the server from the signed-in user, never from ids
/// in the browser data:
///   • Per-user document (default): each user has their own copy of the key (settings, coupons, drafts...).
///   • Shared document: one copy for the whole site, written by Admin only (admin* keys, subscription plans).
///   • Shared list: items written by many users (reviews, feedback, availability...). A user can add items and
///     change or remove only their own; Admin can change any item.
/// </summary>
public sealed partial class ClientStore
{
    enum Read { Own, All, AdminOnly }

    sealed record ListPolicy(Read Read, string[] CreateRoles, string? OwnerField = null, bool AllowAnonymousCreate = false);

    /// <summary>Lists that several users write to.</summary>
    static readonly Dictionary<string, ListPolicy> Lists = new(StringComparer.Ordinal)
    {
        ["reviews"] = new(Read.All, [AppRoles.Customer], "customerId"),
        ["customerFeedback"] = new(Read.Own, [AppRoles.Customer], "customerId"),
        ["eventCoordinatorAvailability"] = new(Read.All, [AppRoles.EventCoordinator], "coordinatorId"),
        ["shopAvailability"] = new(Read.All, [AppRoles.ShopOwner]),
        ["customerSubscription"] = new(Read.Own, [AppRoles.Customer]),
        ["shopSubscriptions"] = new(Read.Own, [AppRoles.ShopOwner]),
        ["coordinatorSubscriptions"] = new(Read.Own, [AppRoles.EventCoordinator]),
        ["eb.payments"] = new(Read.Own, [AppRoles.Customer, AppRoles.ShopOwner, AppRoles.EventCoordinator]),
        ["providers"] = new(Read.Own, [AppRoles.ShopOwner, AppRoles.EventCoordinator]),
        ["contactMessages"] = new(Read.Own, [AppRoles.Customer], AllowAnonymousCreate: true),
    };

    /// <summary>Site-wide documents that every visitor can read (Admin writes them).</summary>
    static readonly HashSet<string> PublicGlobals = new(StringComparer.Ordinal)
    {
        "eb.subscriptionPlans", "adminReviews", "adminProducts", "adminServices", "adminCategories",
        "adminContent", "adminPromotions", "adminCoupons", "adminSettings"
    };

    /// <summary>Kept in the browser on purpose: sign-in session copies, UI preferences and one-step hand-offs
    /// between two pages. None of them is business data.</summary>
    public static readonly string[] BrowserOnlyKeys =
    [
        "currentUser", "currentShopOwner", "currentCustomer", "currentAdmin", "currentEventCoordinator",
        "eb.session.v1", "eb.bridge.owner", "eb.tab.v2", "selectedCategory", "lastOrder", "lastAddedProvider",
        "giftReminderContext", "giftRecipientContext", "reminderRecipientDraft", "eb.checkoutIntent.v1",
        "eb.reviewMigration.v1", "eb.feedbackMigration.v1", "pendingSubscriptionPlan", "adminPasswordLastChanged", "eb-theme", "eb-lang", "eb-passkey-asked"
    ];
    public static readonly string[] BrowserOnlyPrefixes = ["lamma-", "eb.pending", "eb.ui.", "__"];

    const int MaxDocumentChars = 5_000_000;
    const int MaxDocumentsPerUser = 300;

    [GeneratedRegex("^[A-Za-z][A-Za-z0-9_.-]{1,99}$")]
    private static partial Regex KeyPattern();

    /// <summary>True when this key is stored here (valid name, no dedicated handler, not browser-only).</summary>
    /// <summary>The JSON fallback is switched off: every business key now has its own table and handler.
    /// Keys without a handler are rejected by the server (the browser may still keep its own UI state).</summary>
    public static readonly bool Enabled = false;

    public static bool Handles(string key) =>
        Enabled && KeyPattern().IsMatch(key)
        && !BrowserOnlyKeys.Contains(key, StringComparer.Ordinal)
        && !BrowserOnlyPrefixes.Any(p => key.StartsWith(p, StringComparison.Ordinal));

    public static bool AllowsAnonymousWrite(string key) => Lists.TryGetValue(key, out var p) && p.AllowAnonymousCreate;

    static bool IsGlobal(string key) => key.StartsWith("admin", StringComparison.Ordinal) && key != "adminProfile" || key == "eb.subscriptionPlans";
    static string UserScope(string userId) => "user:" + userId;

    /// <summary>Everything this user may read, keyed by storage key.</summary>
    public async Task ProjectAllAsync(SyncContext ctx, JsonObject into)
    {
        if (!Enabled) return;
        var db = ctx.Db;
        var globals = await db.ClientRecords.AsNoTracking().Where(r => r.Scope == "global").ToListAsync();
        foreach (var g in globals)
            if (ctx.IsAdmin || PublicGlobals.Contains(g.Key)) into[g.Key] = Parse(g.Json);

        if (ctx.UserId != null)
        {
            var scope = UserScope(ctx.UserId);
            foreach (var d in await db.ClientRecords.AsNoTracking().Where(r => r.Scope == scope).ToListAsync())
                into[d.Key] = Parse(d.Json);
        }

        foreach (var (key, policy) in Lists)
            into[key] = await ProjectListAsync(ctx, key, policy);
    }

    async Task<JsonArray> ProjectListAsync(SyncContext ctx, string key, ListPolicy policy)
    {
        var q = ctx.Db.ClientRecords.AsNoTracking().Where(r => r.Key == key && r.Scope == "item");
        if (!ctx.IsAdmin)
        {
            if (policy.Read == Read.AdminOnly) return new JsonArray();
            if (policy.Read == Read.Own)
            {
                if (ctx.UserId == null) return new JsonArray();
                q = q.Where(r => r.OwnerUserId == ctx.UserId);
            }
        }
        var rows = await q.OrderBy(r => r.CreatedAt).ThenBy(r => r.Id).ToListAsync();
        return new JsonArray(rows.Select(r => Parse(r.Json)).ToArray());
    }

    /// <summary>Saves one browser write for a key this store handles.</summary>
    public async Task ApplyAsync(SyncContext ctx, string key, JsonNode? value)
    {
        if (Lists.TryGetValue(key, out var policy))
        {
            value ??= new JsonArray(); // removing the key removes the writer's own items
            SyncHelpers.Require(value is JsonArray, "Saved data must be a list.");
            await ApplyListAsync(ctx, key, policy, (JsonArray)value);
            return;
        }

        var db = ctx.Db;
        var json = value?.ToJsonString() ?? "null";
        SyncHelpers.Require(json.Length <= MaxDocumentChars, "This data is too large to save.");
        var now = DateTime.UtcNow;

        if (IsGlobal(key))
        {
            if (!ctx.IsAdmin) return; // other roles only read shared site data
            var row = await db.ClientRecords.FirstOrDefaultAsync(r => r.Key == key && r.Scope == "global" && r.ItemId == "");
            if (value == null) { if (row != null) db.ClientRecords.Remove(row); return; }
            if (row == null) db.ClientRecords.Add(new ClientRecord { Key = key, Scope = "global", OwnerUserId = ctx.UserId, Json = json, CreatedAt = now, UpdatedAt = now });
            else { row.Json = json; row.UpdatedAt = now; }
            return;
        }

        if (ctx.UserId == null) return;
        var scope = UserScope(ctx.UserId);
        var doc = await db.ClientRecords.FirstOrDefaultAsync(r => r.Key == key && r.Scope == scope && r.ItemId == "");
        if (value == null) { if (doc != null) db.ClientRecords.Remove(doc); return; }
        if (doc == null)
        {
            SyncHelpers.Require(await db.ClientRecords.CountAsync(r => r.Scope == scope) < MaxDocumentsPerUser, "Too many saved items for this account.");
            db.ClientRecords.Add(new ClientRecord { Key = key, Scope = scope, OwnerUserId = ctx.UserId, Json = json, CreatedAt = now, UpdatedAt = now });
        }
        else { doc.Json = json; doc.UpdatedAt = now; }
    }

    async Task ApplyListAsync(SyncContext ctx, string key, ListPolicy policy, JsonArray incoming)
    {
        var db = ctx.Db;
        var now = DateTime.UtcNow;
        var existing = await db.ClientRecords.Where(r => r.Key == key && r.Scope == "item").ToDictionaryAsync(r => r.ItemId);
        bool CanEdit(ClientRecord r) => ctx.IsAdmin || (ctx.UserId != null && r.OwnerUserId == ctx.UserId);
        bool canCreate = ctx.IsAdmin || (ctx.User != null ? policy.CreateRoles.Contains(ctx.User.AppRole) : policy.AllowAnonymousCreate);

        var seen = new HashSet<string>(StringComparer.Ordinal);
        foreach (var node in incoming)
        {
            if (node is not JsonObject o) continue;
            var id = o.Str("id", 100);
            if (id == null)
            {
                if (!canCreate) continue;
                id = "srv_" + Guid.NewGuid().ToString("N");
                o["id"] = id;
            }
            if (!seen.Add(id)) continue;

            if (existing.TryGetValue(id, out var row))
            {
                if (!CanEdit(row)) continue; // someone else's item: keep the stored version
                if (policy.OwnerField != null && row.OwnerUserId != null) o[policy.OwnerField] = row.OwnerUserId;
                var json = o.ToJsonString();
                SyncHelpers.Require(json.Length <= MaxDocumentChars, "This item is too large to save.");
                if (row.Json != json) { row.Json = json; row.UpdatedAt = now; }
            }
            else
            {
                if (!canCreate) continue;
                if (policy.OwnerField != null && ctx.UserId != null && !ctx.IsAdmin) o[policy.OwnerField] = ctx.UserId;
                var json = o.ToJsonString();
                SyncHelpers.Require(json.Length <= MaxDocumentChars, "This item is too large to save.");
                db.ClientRecords.Add(new ClientRecord { Key = key, Scope = "item", ItemId = id, OwnerUserId = ctx.UserId, Json = json, CreatedAt = now, UpdatedAt = now });
            }
        }

        // Items the writer could see and edit but left out of the list were removed on the page.
        if (ctx.User == null) return;
        var visible = ctx.IsAdmin || policy.Read == Read.All ? existing.Values : existing.Values.Where(r => r.OwnerUserId == ctx.UserId);
        foreach (var row in visible.Where(r => !seen.Contains(r.ItemId) && CanEdit(r)).ToList())
            db.ClientRecords.Remove(row);
    }

    static JsonNode? Parse(string json)
    {
        try { return JsonNode.Parse(json); } catch { return null; }
    }
}
