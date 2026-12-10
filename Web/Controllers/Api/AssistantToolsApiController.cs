using EventBox.Web.Services;
using EventBox.Web.Services.Ai.Assistant;
using EventBox.Web.Services.Ai.Tools;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

/// <summary>Phase 6 controlled function calling for the signed-in customer: one read-only lookup per question (products,
/// prices, availability, the customer's own orders and bookings). The model may only propose; the backend validates,
/// authorises and runs the lookup. <c>chat</c> is the Élora AI Assistant (shopping + support) built on the same tools.</summary>
[Route("{areaPrefix:regex(^(Customer)$)}/api/ai/assistant")]
public sealed class AssistantToolsApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, AssistantToolService assistant, EloraAssistantService chat)
    : AreaApiController(accounts, sync, antiforgery)
{
    [HttpPost("lookup")]
    [RequestSizeLimit(4_000)]
    public async Task<IActionResult> Lookup([FromBody] AssistantToolInput input, CancellationToken ct)
    {
        var ar = input?.Language == "ar";
        var user = await CurrentUserAsync();
        if (user == null) return StatusCode(401, new { ok = false, message = ar ? "يرجى تسجيل الدخول." : "Please sign in." });
        try { return Ok(new { ok = true, result = await assistant.HandleAsync(user, input ?? new(null, null), ct) }); }
        catch (AssistantToolException ex) { return StatusCode(ex.Status, new { ok = false, message = ex.Message }); }
    }

    [HttpPost("chat")]
    [RequestSizeLimit(6_000)]
    public async Task<IActionResult> Chat([FromBody] AssistantChatInput input, CancellationToken ct)
    {
        var ar = input?.Language == "ar";
        var user = await CurrentUserAsync();
        if (user == null) return StatusCode(401, new { ok = false, message = ar ? "سجّل الدخول لاستخدام المساعد." : "Please sign in to use the assistant." });
        try { return Ok(new { ok = true, result = await chat.ChatAsync(user, input ?? new(null, null, null, null), ct) }); }
        catch (AssistantToolException ex) { return StatusCode(ex.Status, new { ok = false, message = ex.Message }); }
    }
}
