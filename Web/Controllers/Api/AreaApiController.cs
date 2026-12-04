using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

/// <summary>Base for the JSON endpoints under /{area}/api. The area (and so the sign-in cookie) comes from
/// the URL; the user is always resolved on the server.</summary>
[ApiController]
[Produces("application/json")]
public abstract class AreaApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery) : ControllerBase
{
    protected AccountService Accounts => accounts;
    protected SyncService Sync => sync;

    protected SiteArea Area => SiteAreas.FromUrlPrefix(RouteData.Values["areaPrefix"] as string)!;

    protected Task<ApplicationUser?> CurrentUserAsync() => accounts.CurrentAsync(HttpContext, Area);

    /// <summary>Issues a fresh anti-forgery request token (readable by the bridge script) for the current user.
    /// One cookie per area (XSRF-TOKEN-Customer, ...) at path "/": the shared popup host page lives under /Admin
    /// but shows Customer and Shop Owner pages, and the browser evaluates its cookies against the /Admin URL.</summary>
    protected void IssueXsrfToken()
    {
        var tokens = antiforgery.GetAndStoreTokens(HttpContext);
        Response.Cookies.Append("XSRF-TOKEN-" + Area.Role, tokens.RequestToken!, new CookieOptions
        {
            Path = "/", HttpOnly = false, SameSite = SameSiteMode.Strict, Secure = Request.IsHttps, IsEssential = true
        });
    }

    protected static JsonObject UserJson(ApplicationUser? user) => user == null ? new JsonObject() : UserProjector.Full(user);

    protected async Task<JsonObject> KeysAsync(ApplicationUser? user, params string[] keys) =>
        await sync.StateAsync(Area, user, keys.Length == 0 ? null : keys);
}
