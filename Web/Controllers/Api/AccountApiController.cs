using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace EventBox.Web.Controllers.Api;

public sealed class ForgotPasswordRequest { public string? Email { get; set; } }
public sealed class ResetPasswordRequest { public string? UserId { get; set; } public string? Code { get; set; } public string? Password { get; set; } }

public sealed class ChangePasswordRequest { public string? CurrentPassword { get; set; } public string? NewPassword { get; set; } }

public sealed class LoginRequest
{
    public string? Email { get; set; }
    public string? Password { get; set; }
    public string? Role { get; set; }
    public bool RememberMe { get; set; }
    public bool IncludeKeys { get; set; } = true;
}

/// <summary>Sign-in, sign-out and registration (ASP.NET Core Identity).</summary>
[Route("{areaPrefix:regex(^(Customer|shopOwner|EventCoordinator|Admin)$)}/api/account")]
[EnableRateLimiting("account")]
public sealed class AccountApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery)
    : AreaApiController(accounts, sync, antiforgery)
{
    [HttpGet("csrf")]
    public IActionResult Csrf()
    {
        Response.Headers.CacheControl = "no-store";
        IssueXsrfToken();
        return Ok(new { ok = true });
    }
    async Task<IActionResult> Reply(AccountService.Result result, bool signedIn, bool includeKeys = true)
    {
        if (signedIn) IssueXsrfToken();
        if (!result.Ok) return Ok(new JsonObject { ["ok"] = false, ["message"] = result.Message, ["code"] = result.Code });
        var current = signedIn ? result.User : await CurrentUserAsync();
        return Ok(new JsonObject
        {
            ["ok"] = true, ["message"] = result.Message, ["nextPage"] = result.NextPage,
            ["user"] = result.User == null ? null : UserProjector.Full(result.User),
            ["keys"] = includeKeys ? await KeysAsync(current) : null
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (request.Role != null && request.Role != Area.Role)
            return Ok(new { ok = false, message = "This account cannot sign in here. Use the sign-in page for its role.", code = "ROLE_MISMATCH" });
        var result = await Accounts.LoginAsync(HttpContext, Area, request.Email, request.Password, request.RememberMe);
        if (result.Ok && Area.Role == AppRoles.EventCoordinator && result.User!.AccountApprovalStatus != "Approved")
            result = result with { NextPage = "coordinator-pending-approval.html" };
        return await Reply(result, result.Ok, request.IncludeKeys);
    }

    /// <summary>The shared sign-in page (Customer, Shop Owner, Coordinator; Admin keeps its own page). The password is
    /// checked once, then the user is signed in to their own area and told which page to open.</summary>
    [HttpPost("login-any")]
    public async Task<IActionResult> LoginAny([FromBody] LoginRequest request)
    {
        if (Area.Role != AppRoles.Customer) return NotFound();
        var target = await Accounts.SharedLoginAreaAsync(request.Email);
        var result = await Accounts.LoginAsync(HttpContext, target, request.Email, request.Password, request.RememberMe);
        if (!result.Ok)
        {
            var message = result.Code == "ROLE_MISMATCH" ? "Admins sign in from the Admin login page." : result.Message;
            return Ok(new { ok = false, message, code = result.Code });
        }
        if (target.Role == AppRoles.Customer) return await Reply(result, true, request.IncludeKeys);
        if (target.Role == AppRoles.EventCoordinator && result.User!.AccountApprovalStatus != "Approved") result = result with { NextPage = "coordinator-pending-approval.html" };
        var next = target.PageUrl((result.NextPage ?? target.HomePage + ".html").Replace(".html", ""));
        return Ok(new { ok = true, role = target.Role, redirect = next });
    }

    /// <summary>Emails a single-use reset link. Always answers the same way, so it can't be used to find accounts.</summary>
    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request, [FromServices] PasswordResetService reset)
    {
        await reset.RequestAsync(request.Email, $"{Request.Scheme}://{Request.Host}");
        return Ok(new { ok = true, message = PasswordResetService.GenericReply });
    }

    /// <summary>Sets a new password with the token from the email link.</summary>
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request, [FromServices] PasswordResetService reset)
    {
        var (ok, message) = await reset.ResetAsync(request.UserId, request.Code, request.Password);
        return Ok(new { ok, message });
    }

    /// <summary>Changes the signed-in user's own password. Other sessions are signed out; this one stays signed in.</summary>
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request, [FromServices] PasswordResetService reset)
    {
        var user = await CurrentUserAsync();
        if (user == null) return Unauthorized(new { ok = false, message = "Your session has expired. Please sign in again." });
        var remember = (await HttpContext.AuthenticateAsync(Area.Scheme)).Properties?.IsPersistent == true;
        var (ok, message) = await reset.ChangeAsync(user, request.CurrentPassword, request.NewPassword);
        if (ok)
        {
            await Accounts.SignInAsync(HttpContext, Area, user, remember);
            IssueXsrfToken();
        }
        return Ok(new { ok, message });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await Accounts.SignOutAsync(HttpContext, Area);
        IssueXsrfToken();
        return Ok(new { ok = true });
    }

    [HttpPost("register-customer")]
    public async Task<IActionResult> RegisterCustomer([FromBody] JsonObject data)
    {
        if (Area != SiteAreas.Customer) return NotFound();
        return await Reply(await Accounts.RegisterCustomerAsync(data), false);
    }

    [HttpPost("register-provider")]
    public async Task<IActionResult> RegisterProvider([FromBody] JsonObject data)
    {
        if (Area != SiteAreas.ShopOwner) return NotFound();
        var result = await Accounts.RegisterShopOwnerAsync(HttpContext, data);
        return await Reply(result, result.Ok);
    }

    [HttpPost("provider-onboarding")]
    public async Task<IActionResult> ProviderOnboarding([FromBody] JsonObject data)
    {
        if (Area != SiteAreas.ShopOwner) return NotFound();
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "An active, verified Shop Owner application session is required." });
        return await Reply(await Accounts.SaveOnboardingAsync(user, data), false);
    }

    [HttpPost("register-coordinator")]
    [RequestSizeLimit(11 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 11 * 1024 * 1024)]
    public async Task<IActionResult> RegisterCoordinator([FromForm] CoordinatorApplicationRequest request)
    {
        if (Area != SiteAreas.Coordinator) return NotFound();
        if (request.Document == null || request.Document.Length == 0 || request.Document.Length > ProviderDocumentFiles.MaxBytes)
            return BadRequest(new { ok = false, message = "Attach a PDF containing your license or examples of your work (up to 10 MB)." });
        using var stream = new MemoryStream();
        await request.Document.CopyToAsync(stream);
        var data = new JsonObject { ["name"] = request.Name, ["email"] = request.Email, ["password"] = request.Password,
            ["providerSubtype"] = request.ProviderSubtype, ["phone"] = request.Phone, ["businessName"] = request.BusinessName, ["city"] = request.City, ["description"] = request.Description };
        return await Reply(await Accounts.RegisterCoordinatorAsync(data, request.Document.FileName, request.Document.ContentType, stream.ToArray()), false);
    }
}

public sealed class CoordinatorApplicationRequest
{
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? Password { get; set; }
    public string? Phone { get; set; }
    public string? BusinessName { get; set; }
    public string? City { get; set; }
    public string? Description { get; set; }
    public string? ProviderSubtype { get; set; }
    public IFormFile? Document { get; set; }
}
