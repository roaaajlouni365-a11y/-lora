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
public sealed class OrdersApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, OrderService orders, EventBox.Web.Services.Payments.PaymentService payments, EventBox.Web.Data.AppDbContext db)
    : AreaApiController(accounts, sync, antiforgery)
{
    async Task<IActionResult> Reply(ApplicationUser user, OrderService.Result result)
    {
        if (user.AppRole == AppRoles.Customer && Request.Query["paged"] == "true")
            return Ok(new JsonObject { ["ok"] = result.Ok, ["message"] = result.Message });
        var keys = await KeysAsync(user, "eb.orders", "shopProducts", "eb.inventoryMovements", "eb.notifications.v1", "eb.cart." + user.Id);
        if (!result.Ok) return Ok(new JsonObject { ["ok"] = false, ["message"] = result.Message, ["keys"] = keys });
        var order = (keys["eb.orders"] as JsonArray)?.OfType<JsonObject>().FirstOrDefault(o => o.Str("id") == result.Order!.ClientId);
        return Ok(new JsonObject { ["ok"] = true, ["alreadySaved"] = result.AlreadySaved, ["order"] = order?.DeepClone(), ["keys"] = keys });
    }

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] CustomerOrderQuery query, CancellationToken cancellationToken)
    {
        if (Area != SiteAreas.Customer) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null || user.AppRole != AppRoles.Customer) return Unauthorized();
        if ((query.Search?.Length ?? 0) > 200 || query.From > query.To || query.To >= DateTime.MaxValue.Date) return BadRequest(new { ok=false, message="Invalid order filters." });
        Response.Headers.CacheControl = "no-store";
        return Ok(await new CustomerOrdersQueryService(db).ListAsync(user.Id, query, cancellationToken));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Details(string id, CancellationToken cancellationToken)
    {
        if (Area != SiteAreas.Customer) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null || user.AppRole != AppRoles.Customer) return Unauthorized();
        Response.Headers.CacheControl = "no-store";
        var order = await new CustomerOrdersQueryService(db).DetailsAsync(user.Id,id,cancellationToken);
        return order == null ? NotFound(new {ok=false,message="Order not found."}) : Ok(new JsonObject {["ok"]=true,["order"]=order});
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] JsonObject input)
    {
        if (Area != SiteAreas.Customer) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "An active Customer session is required." });
        if (input["requestId"] is not JsonValue token || !token.TryGetValue<string>(out var requestId) || string.IsNullOrWhiteSpace(requestId) || requestId.Length > 100)
            return BadRequest(new { ok=false,message="A checkout request ID is required. Reload checkout before retrying." });
        return await Reply(user, await orders.CreateAsync(user, input));
    }

    [HttpPost("{id}/collect-cash")]
    public async Task<IActionResult> CollectCash(string id,[FromBody] TransitionRequest request)
    {
        if(Area!=SiteAreas.Admin)return NotFound();
        var user=await CurrentUserAsync();
        if(user==null || user.AppRole!=AppRoles.Admin)return Unauthorized();
        return await Reply(user,await orders.CollectCashAsync(user,id,request.Reason));
    }

    /// <summary>Sends the card payment of a cancelled or rejected order back to the customer.</summary>
    [HttpPost("{id}/refund")]
    public async Task<IActionResult> Refund(string id)
    {
        if (Area != SiteAreas.Admin) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null || user.AppRole != AppRoles.Admin) return Unauthorized();
        var result = await payments.RefundOrderAsync(user, id);
        return Ok(new { ok = result.Ok, message = result.Message });
    }

    [HttpPost("{id}/transition")]
    public async Task<IActionResult> Transition(string id, [FromBody] TransitionRequest request)
    {
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "An active account is required." });
        if (string.IsNullOrWhiteSpace(request.Status)) return Ok(new { ok = false, message = "Invalid order status transition." });
        var result = await orders.TransitionAsync(user, id, request.ProviderId, request.Status, request.Reason, request.TrackingNumber);
        if (result.Ok && request.Status is "Rejected" or "Cancelled") await payments.OrderClosedAsync(id);
        return await Reply(user, result);
    }

    [HttpPost("{id}/cancel")]
    public async Task<IActionResult> Cancel(string id, [FromBody] TransitionRequest request)
    {
        if (Area != SiteAreas.Customer) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "An active Customer session is required." });
        var result = await orders.CancelAsync(user, id, request.Reason);
        if (result.Ok) await payments.OrderClosedAsync(id);
        return await Reply(user, result);
    }
}
