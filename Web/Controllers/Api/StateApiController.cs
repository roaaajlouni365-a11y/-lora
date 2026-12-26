using System.Text.Json.Nodes;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

public sealed record ReviewModerationRequest(string Id, string Decision, string? Reason);

public sealed class SyncRequest
{
    public string Key { get; set; } = string.Empty;
    public JsonNode? Value { get; set; }
}

/// <summary>Page-load state and storage writes for the server-backed browser keys.</summary>
[Route("{areaPrefix:regex(^(Customer|shopOwner|EventCoordinator|Admin)$)}/api")]
public sealed class StateApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery)
    : AreaApiController(accounts, sync, antiforgery)
{
    /// <summary>Everything the current page needs from the database, keyed by the original storage key.</summary>
    [HttpGet("state")]
    public async Task<IActionResult> State([FromQuery] bool pagedOrders = false, [FromQuery] bool compactMedia = false, [FromQuery] bool accountMenuPage = false, [FromQuery] bool loginPage = false, [FromQuery] string? requestedKeys = null)
    {
        var user = await CurrentUserAsync();
        IssueXsrfToken();
        Response.Headers.CacheControl = "no-store";
        // Sign-in only needs the current identity; do not query the marketplace and every sync handler.
        // A restored browser page refreshes only the keys it originally received.
        // Every projection still runs with the current authenticated user and area.
        var requested = requestedKeys?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Where(Sync.Stores).Distinct(StringComparer.Ordinal).Take(100).ToArray();
        var keys = requested != null
            ? await Sync.StateAsync(Area, user, requested)
            : loginPage && Area == EventBox.Web.Infrastructure.SiteAreas.Customer
            ? new JsonObject { ["eb.users.v1"] = user == null ? new JsonArray() : new JsonArray(UserJson(user)) }
            : await Sync.StateAsync(Area, user, excludedKeys: pagedOrders && Area == EventBox.Web.Infrastructure.SiteAreas.Customer ? new HashSet<string> { "eb.orders" } : null);
        if (accountMenuPage && Area == EventBox.Web.Infrastructure.SiteAreas.Customer && keys["eb.users.v1"] is JsonArray users)
        {
            // These account pages display the customer's profile and use other accounts only for identity and links.
            foreach (var provider in users.OfType<JsonObject>().Where(row => row.Str("id") != user?.Id))
                foreach (var key in new[] { "coverImage", "portfolio", "portfolioImages", "profileImage" })
                    provider.Remove(key);
        }
        if (compactMedia && Area == EventBox.Web.Infrastructure.SiteAreas.Customer)
        {
            CatalogueMedia.Compact(keys);
            CatalogueMedia.CompactPublicProviders(keys, user?.Id);
        }
        return Ok(new JsonObject
        {
            ["authenticated"] = user != null,
            ["role"] = Area.Role,
            ["user"] = user == null ? null : UserJson(user),
            ["keys"] = keys,
            ["managed"] = Json.ToArray(Sync.Handlers.Select(h => new JsonObject { ["key"] = h.Key, ["prefix"] = h.IsPrefix })),
            // Every other key is stored in the database too, except these browser-only ones.
            ["browserOnly"] = new JsonArray(ClientStore.BrowserOnlyKeys.Select(k => (JsonNode?)JsonValue.Create(k)).ToArray()),
            ["browserOnlyPrefixes"] = new JsonArray(ClientStore.BrowserOnlyPrefixes.Select(k => (JsonNode?)JsonValue.Create(k)).ToArray())
        });
    }

    /// <summary>Fresh values for a few keys (used by the bridge to pick up new notifications and messages
    /// without a page reload). Same per-user scoping as <see cref="State"/>.</summary>
    [HttpGet("state/refresh")]
    public async Task<IActionResult> Refresh([FromQuery] string? keys)
    {
        var user = await CurrentUserAsync();
        Response.Headers.CacheControl = "no-store";
        if (user == null) return Ok(new JsonObject { ["authenticated"] = false, ["keys"] = new JsonObject() });
        var wanted = (keys ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Where(Sync.Stores).Distinct().Take(10).ToArray();
        return Ok(new JsonObject { ["authenticated"] = true, ["keys"] = wanted.Length == 0 ? new JsonObject() : await KeysAsync(user, wanted) });
    }

    [HttpPost("review-moderation")]
    public async Task<IActionResult> ModerateReview([FromBody] ReviewModerationRequest request)
    {
        var user = await CurrentUserAsync();
        if (Area != EventBox.Web.Infrastructure.SiteAreas.Admin || user?.AppRole != EventBox.Web.Data.Entities.AppRoles.Admin)
            return StatusCode(403, new { ok = false, message = "Administrator access is required." });
        var (ok, message) = await Sync.ModerateReviewAsync(Area, user, request.Id, request.Decision, request.Reason);
        return Ok(new { ok, message, keys = ok ? await KeysAsync(user, "reviews") : null });
    }

    /// <summary>A page saved a server-backed key. The permitted part is stored; the response carries the
    /// authoritative value so the page shows exactly what the database holds.</summary>
    [HttpPost("sync")]
    public async Task<IActionResult> Write([FromBody] SyncRequest request)
    {
        var user = await CurrentUserAsync();
        if (!Sync.Stores(request.Key)) return BadRequest(new { ok = false, message = "This data is not stored on the server." });
        if (request.Value is JsonArray { Count: > 5000 }) return BadRequest(new { ok = false, message = "Too many records in one save." });
        if(user == null && !ClientStore.AllowsAnonymousWrite(request.Key)) return Unauthorized(new { ok=false, message="Please sign in before saving." });
        var stamp = user?.SecurityStamp;
        var (ok, message) = await Sync.ApplyAsync(Area, user, request.Key, request.Value);
        if (ok && user != null && user.SecurityStamp != stamp)
        {
            // A new sign-in email ends every session of the account; this device stays signed in.
            var remember = (await HttpContext.AuthenticateAsync(Area.Scheme)).Properties?.IsPersistent == true;
            await Accounts.SignInAsync(HttpContext, Area, user, remember);
            IssueXsrfToken();
        }
        var keys = await KeysAsync(user, request.Key, "eb.notifications.v1");
        return Ok(new JsonObject { ["ok"] = ok, ["message"] = message, ["keys"] = keys });
    }
}
