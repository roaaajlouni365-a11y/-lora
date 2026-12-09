using System.Text.Json.Nodes;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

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
    public async Task<IActionResult> State([FromQuery] bool pagedOrders = false)
    {
        var user = await CurrentUserAsync();
        IssueXsrfToken();
        Response.Headers.CacheControl = "no-store";
        return Ok(new JsonObject
        {
            ["authenticated"] = user != null,
            ["role"] = Area.Role,
            ["user"] = user == null ? null : UserJson(user),
            ["keys"] = await Sync.StateAsync(Area, user, excludedKeys: pagedOrders && Area == EventBox.Web.Infrastructure.SiteAreas.Customer ? new HashSet<string> { "eb.orders" } : null),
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

    /// <summary>A page saved a server-backed key. The permitted part is stored; the response carries the
    /// authoritative value so the page shows exactly what the database holds.</summary>
    [HttpPost("sync")]
    public async Task<IActionResult> Write([FromBody] SyncRequest request)
    {
        var user = await CurrentUserAsync();
        if (!Sync.Stores(request.Key)) return BadRequest(new { ok = false, message = "This data is not stored on the server." });
        if (request.Value is JsonArray { Count: > 5000 }) return BadRequest(new { ok = false, message = "Too many records in one save." });
        if(user == null && !ClientStore.AllowsAnonymousWrite(request.Key)) return Unauthorized(new { ok=false, message="Please sign in before saving." });
        var (ok, message) = await Sync.ApplyAsync(Area, user, request.Key, request.Value);
        var keys = await KeysAsync(user, request.Key, "eb.notifications.v1");
        return Ok(new JsonObject { ["ok"] = ok, ["message"] = message, ["keys"] = keys });
    }
}
