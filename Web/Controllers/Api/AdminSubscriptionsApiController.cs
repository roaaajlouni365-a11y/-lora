using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Payments;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

public sealed class SubscriptionEditRequest
{
    public string? Status { get; set; }
    public DateTimeOffset? EndsAt { get; set; }
    public string? Note { get; set; }
    /// <summary>What the page showed when editing began, so one administrator can't silently undo another's change.</summary>
    public string? SeenStatus { get; set; }
    public DateTimeOffset? SeenEndsAt { get; set; }
}

/// <summary>Subscription changes for administrators only.</summary>
[Route("{areaPrefix:regex(^(Admin)$)}/api/subscriptions")]
public sealed class AdminSubscriptionsApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, SubscriptionAdminService subscriptions)
    : AreaApiController(accounts, sync, antiforgery)
{
    [HttpGet("{id}/note")]
    public async Task<IActionResult> Note(string id)
    {
        if (await CurrentUserAsync() is not { AppRole: AppRoles.Admin }) return Unauthorized();
        Response.Headers.CacheControl = "no-store";
        var last = await subscriptions.LastNoteAsync(id);
        return Ok(new { note = last?.Note, by = last?.By, at = Json.Iso(last?.At) });
    }

    [HttpPost("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] SubscriptionEditRequest request)
    {
        if (await CurrentUserAsync() is not { AppRole: AppRoles.Admin } admin) return Unauthorized();
        var result = await subscriptions.UpdateAsync(admin, id, new(request.Status, request.EndsAt?.UtcDateTime, request.Note, request.SeenStatus, request.SeenEndsAt?.UtcDateTime));
        return Ok(new { ok = result.Ok, message = result.Message });
    }
}
