using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Ai;
using EventBox.Web.Services.Ai.Studio;
using EventBox.Web.Services.Ai.Budget;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

[Route("{areaPrefix:regex(^(Customer|shopOwner)$)}/api/ai/studio")]
public sealed class StudioApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery,
    EloraStudioService studio, IAiService ai) : AreaApiController(accounts, sync, antiforgery)
{
    async Task<ApplicationUser?> Authorized(string role)
    {
        var user = await CurrentUserAsync();
        return user != null && user.AppRole == role && SyncHelpers.ActiveApproved(user) ? user : null;
    }
    [HttpGet("settings")]
    public async Task<IActionResult> Settings(CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        return user == null ? Unauthorized() : Ok(await studio.Settings(user.Id, ct));
    }
    [HttpGet("categories")]
    public async Task<IActionResult> Categories(CancellationToken ct) =>
        await Authorized(AppRoles.Customer) == null ? Unauthorized() : Ok(await studio.Categories(ct));
    [HttpPost("saved-plan"), RequestSizeLimit(6000)]
    public async Task<IActionResult> SavePlan(StudioInput input, CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        if (user == null) return Unauthorized();
        try { await studio.SavePlan(user.Id, input, ct); return Ok(new { ok = true }); }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
    }
    [HttpPost("remove-saved-plan")]
    public async Task<IActionResult> RemovePlan(CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        if (user == null) return Unauthorized();
        await studio.RemovePlan(user.Id, ct); return Ok(new { ok = true });
    }
    [HttpPost("plan"), RequestSizeLimit(6000)]
    public async Task<IActionResult> Plan(StudioInput input, CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        if (user == null) return Unauthorized();
        try
        {
            using var lease = ai.BeginUserRequest("EloraStudio", user.Id);
            return Ok(await studio.Plan(user.Id, input, ct));
        }
        catch (AiRequestRejectedException e) { return StatusCode(e.Status, new { message = "Please try again shortly." }); }
        catch (Exception e) when (e is ArgumentException or BudgetPlanException)
        { return BadRequest(new { message = e.Message }); }
    }
    [HttpPost("dna"), RequestSizeLimit(3000)]
    public async Task<IActionResult> Dna(DnaInput input, CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        if (user == null) return Unauthorized();
        try { await studio.SaveDna(user.Id, input, ct); return Ok(new { ok = true }); }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
    }
    public sealed record DnaGiftInput(string RecipientId, decimal Budget, string? Language);
    [HttpPost("gifts")]
    public async Task<IActionResult> Gifts(DnaGiftInput input, CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        if (user == null) return Unauthorized();
        try { return Ok(await studio.DnaContext(user.Id, input.RecipientId, input.Budget, input.Language, ct)); }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
        catch (GiftRecommendationException e) { return StatusCode(e.Status, new { message = e.Message }); }
    }
    [HttpPost("calendar")]
    public async Task<IActionResult> Calendar(CalendarInput input, CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        if (user == null) return Unauthorized();
        await studio.SaveCalendar(user.Id, input.Consent, ct); return Ok(new { ok = true });
    }
    [HttpGet("calendar")]
    public async Task<IActionResult> Calendar(CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        return user == null ? Unauthorized() : Ok(await studio.Calendar(user.Id, ct));
    }
    public sealed record CalendarIdeasInput(string Id, string? Language);
    [HttpPost("calendar/ideas"), RequestSizeLimit(2000)]
    public async Task<IActionResult> CalendarIdeas(CalendarIdeasInput input, CancellationToken ct)
    {
        var user = await Authorized(AppRoles.Customer);
        if (user == null) return Unauthorized();
        try
        {
            using var lease = ai.BeginUserRequest("EloraStudio", user.Id);
            return Ok(await studio.CalendarIdeas(user.Id, input.Id, input.Language, ct));
        }
        catch (AiRequestRejectedException e) { return StatusCode(e.Status, new { message = "Please try again shortly." }); }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
    }
    [HttpGet("shop")]
    public async Task<IActionResult> Shop(CancellationToken ct)
    {
        var user = await Authorized(AppRoles.ShopOwner);
        return user == null ? Unauthorized() : Ok(await studio.Shop(user.Id, ct));
    }
    [HttpPost("copy"), RequestSizeLimit(3000)]
    public async Task<IActionResult> Copy(CopyInput input, CancellationToken ct)
    {
        var user = await Authorized(AppRoles.ShopOwner);
        if (user == null) return Unauthorized();
        try
        {
            using var lease = ai.BeginUserRequest("EloraStudio", user.Id);
            return Ok(await studio.Copy(user.Id, input, ct));
        }
        catch (AiRequestRejectedException e) { return StatusCode(e.Status, new { message = "Please try again shortly." }); }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
    }
}

