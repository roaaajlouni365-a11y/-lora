using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

public sealed class TransitionRequest
{
    public string? Status { get; set; }
    public string? Reason { get; set; }
    public string? ProviderId { get; set; }
    public string? TrackingNumber { get; set; }
}

/// <summary>Checkout and order status changes (server-side prices, stock and ownership checks).</summary>
[Route("{areaPrefix:regex(^(Customer|shopOwner|EventCoordinator|Admin)$)}/api/orders")]
public sealed class OrdersApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, OrderService orders)
    : AreaApiController(accounts, sync, antiforgery)
{
    async Task<IActionResult> Reply(ApplicationUser user, OrderService.Result result)
    {
        var keys = await KeysAsync(user, "eb.orders", "shopProducts", "eb.inventoryMovements", "eb.notifications.v1", "eb.cart." + user.Id);
        if (!result.Ok) return Ok(new JsonObject { ["ok"] = false, ["message"] = result.Message, ["keys"] = keys });
        var order = (keys["eb.orders"] as JsonArray)?.OfType<JsonObject>().FirstOrDefault(o => o.Str("id") == result.Order!.ClientId);
        return Ok(new JsonObject { ["ok"] = true, ["alreadySaved"] = result.AlreadySaved, ["order"] = order?.DeepClone(), ["keys"] = keys });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] JsonObject input)
    {
        if (Area != SiteAreas.Customer) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "An active Customer session is required." });
        return await Reply(user, await orders.CreateAsync(user, input));
    }

    [HttpPost("{id}/transition")]
    public async Task<IActionResult> Transition(string id, [FromBody] TransitionRequest request)
    {
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "An active account is required." });
        if (string.IsNullOrWhiteSpace(request.Status)) return Ok(new { ok = false, message = "Invalid order status transition." });
        return await Reply(user, await orders.TransitionAsync(user, id, request.ProviderId, request.Status, request.Reason, request.TrackingNumber));
    }

    [HttpPost("{id}/cancel")]
    public async Task<IActionResult> Cancel(string id, [FromBody] TransitionRequest request)
    {
        if (Area != SiteAreas.Customer) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "An active Customer session is required." });
        return await Reply(user, await orders.CancelAsync(user, id, request.Reason));
    }
}
