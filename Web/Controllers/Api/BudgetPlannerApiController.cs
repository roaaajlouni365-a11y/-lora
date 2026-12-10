using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Ai;
using EventBox.Web.Services.Ai.Budget;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

/// <summary>Budget Planner for the signed-in customer (Ready Packages page). Read-only suggestions.</summary>
[Route("{areaPrefix:regex(^(Customer)$)}/api/ai/budget")]
public sealed class BudgetPlannerApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, BudgetPlannerService planner, IAiService ai)
    : AreaApiController(accounts, sync, antiforgery)
{
    [HttpPost("plan")]
    [RequestSizeLimit(4_000)]
    public async Task<IActionResult> Plan([FromBody] BudgetPlanInput input, CancellationToken ct)
    {
        var ar = input?.Language == "ar";
        var user = await CurrentUserAsync();
        if (user == null) return StatusCode(401, new { ok = false, message = ar ? "يرجى تسجيل الدخول." : "Please sign in." });
        if (user.AppRole != AppRoles.Customer || !SyncHelpers.ActiveApproved(user)) return StatusCode(403, new { ok = false, message = ar ? "متاح للعملاء فقط." : "Customers only." });
        IDisposable lease;
        try { lease = ai.BeginUserRequest("BudgetPlanner", user.Id); }
        catch (AiRequestRejectedException ex) { return StatusCode(ex.Status, new { ok = false, message = ar ? "يرجى الانتظار قليلًا ثم المحاولة." : "Please wait a moment and try again." }); }
        using var _ = lease;
        try { return Ok(new { ok = true, plan = await planner.PlanAsync(input ?? new(0, null, null, null, null, null), ct) }); }
        catch (BudgetPlanException ex) { return BadRequest(new { ok = false, message = ex.Message }); }
    }
}
