using EventBox.Web.Services;
using EventBox.Web.Services.Ai;
using EventBox.Web.Services.Ai.Search;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

/// <summary>Smart marketplace search: hybrid keyword + meaning ranking of purchasable products for the existing search
/// page. Read-only and public like the catalogue; returns only product ids (in rank order) and the mode used, so the page
/// keeps rendering its own product data and filters. Keyword-only when the embedding model is unavailable.</summary>
[Route("{areaPrefix:regex(^(Customer)$)}/api/search")]
public sealed class ProductSearchApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, SemanticProductSearch search, IAiService ai)
    : AreaApiController(accounts, sync, antiforgery)
{
    [HttpGet("products")]
    public async Task<IActionResult> Products([FromQuery] string? q, [FromQuery] string? category, [FromQuery] decimal? maxPrice, CancellationToken ct)
    {
        q = (q ?? "").Trim();
        if (q.Length == 0) return Ok(new { ok = true, mode = "none", results = Array.Empty<object>() });
        if (q.Length > SemanticProductSearch.MaxQueryLength) return BadRequest(new { ok = false, message = "The search is too long." });
        var user = await CurrentUserAsync();
        IDisposable lease;
        try { lease = ai.BeginUserRequest("SemanticSearch", user?.Id ?? "ip:" + HttpContext.Connection.RemoteIpAddress); }
        catch (AiRequestRejectedException ex) { return StatusCode(ex.Status, new { ok = false, message = "Too many searches. Please wait a moment." }); }
        using var _ = lease;
        var outcome = await search.SearchAsync(q, new SearchFilters(category, maxPrice is > 0 ? maxPrice : null), 100, ct);
        return Ok(new
        {
            ok = true, mode = outcome.Mode, durationMs = outcome.DurationMs,
            results = outcome.Hits.Select(h => new { productId = h.Product.ClientId, exact = h.ExactName })
        });
    }
}
