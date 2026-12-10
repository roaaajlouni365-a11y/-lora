using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Ai;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

/// <summary>Internal AI health for administrators (foundation for a future AI monitoring page). Admin session only;
/// reports categories and counters, never prompts, customer data, raw errors or the Ollama address.</summary>
[Route("{areaPrefix:regex(^Admin$)}/api/ai")]
public sealed class AdminAiApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, AiHealthService health)
    : AreaApiController(accounts, sync, antiforgery)
{
    /// <summary>GET /Admin/api/ai/health — add ?probe=true for a tiny real generation through the shared slot.</summary>
    [HttpGet("health")]
    public async Task<IActionResult> Health([FromQuery] bool probe, CancellationToken ct)
    {
        var admin = await CurrentUserAsync();
        if (admin == null || admin.AppRole != AppRoles.Admin) return Unauthorized();
        Response.Headers.CacheControl = "no-store";
        return Ok(new { ok = true, health = await health.CheckAsync(probe, ct) });
    }
}
