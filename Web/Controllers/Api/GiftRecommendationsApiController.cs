using EventBox.Web.Services;
using EventBox.Web.Services.Ai;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

/// <summary>AI gift recommendations for the signed-in customer. Ollama is called only from the server.</summary>
[Route("{areaPrefix:regex(^(Customer)$)}/api/ai/gift-recommendations")]
public sealed class GiftRecommendationsApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, GiftRecommendationService gifts, GiftRequestInterpreter interpreter)
    : AreaApiController(accounts, sync, antiforgery)
{
    /// <summary>Form options (occasions, relationships, the real category list) and whether the AI is reachable.</summary>
    [HttpGet("options")]
    public async Task<IActionResult> Options(CancellationToken ct)
    {
        var status = await gifts.StatusAsync(ct);
        return Ok(new
        {
            occasions = GiftRecommendationService.Occasions,
            relationships = GiftRecommendationService.Relationships,
            categories = await gifts.CategoryNamesAsync(ct),
            ai = new { ok = status.Ok, model = status.Model, message = status.Message }
        });
    }

    /// <summary>Validates the preferences, filters real products, asks Ollama to rank them and returns the validated result.</summary>
    [HttpPost("")]
    [RequestSizeLimit(16_000)]
    public async Task<IActionResult> Create([FromBody] GiftPreferencesInput input, CancellationToken ct)
    {
        var user = await CurrentUserAsync();
        if (user == null) return StatusCode(401, new { ok = false, message = "Please sign in to get gift recommendations." });
        try
        {
            var prefs = GiftRecommendationService.Validate(input);
            var result = await gifts.RecommendAsync(user, prefs, ct);
            return Ok(new { ok = true, result });
        }
        catch (GiftRecommendationException ex) { return StatusCode(ex.Status, new { ok = false, message = ex.Message }); }
    }

    /// <summary>Reads a free-text request (Arabic, Jordanian dialect, English or mixed) into suggested form values. Nothing
    /// is saved and no product is chosen here: the customer reviews the values, and recommendations are validated as usual.</summary>
    [HttpPost("interpret")]
    [RequestSizeLimit(4_000)]
    public async Task<IActionResult> Interpret([FromBody] GiftRequestInput input, CancellationToken ct)
    {
        var language = input?.Language == "ar" ? "ar" : "en";
        var user = await CurrentUserAsync();
        if (user == null) return StatusCode(401, new { ok = false, message = language == "ar" ? "يرجى تسجيل الدخول." : "Please sign in." });
        try
        {
            var categories = await gifts.CategoryNamesAsync(ct);
            var result = await interpreter.InterpretAsync(user.Id, input?.Text ?? "", language, categories, ct);
            return Ok(new { ok = true, interpretation = GiftRequestInterpreter.CustomerView(result.Interpretation) });
        }
        catch (GiftRecommendationException ex) { return StatusCode(ex.Status, new { ok = false, message = ex.Message }); }
    }

    /// <summary>The customer's latest result (or ?id= one of their own runs), with current product data.</summary>
    [HttpGet("latest")]
    public async Task<IActionResult> Latest([FromQuery] string? id, [FromQuery] string? lang, CancellationToken ct)
    {
        var user = await CurrentUserAsync();
        if (user == null) return StatusCode(401, new { ok = false, message = lang == "ar" ? "يرجى تسجيل الدخول." : "Please sign in." });
        var result = await gifts.GetAsync(user, id, ct, lang);
        return result == null ? NotFound(new { ok = false, message = lang == "ar" ? "لا توجد اقتراحات بعد." : "No recommendations yet." }) : Ok(new { ok = true, result });
    }
}
