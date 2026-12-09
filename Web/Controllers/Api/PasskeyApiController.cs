using System.Text;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace EventBox.Web.Controllers.Api;

public sealed class PasskeyFinishRequest { public string? Credential { get; set; } public string? State { get; set; } public string? Role { get; set; } }

/// <summary>Fingerprint / Face ID sign-in using WebAuthn passkeys (ASP.NET Core Identity passkey handler).
/// The challenge state goes back to the browser encrypted and expires after 5 minutes.</summary>
[Route("{areaPrefix:regex(^(Customer|shopOwner|EventCoordinator|Admin)$)}/api/passkey")]
[EnableRateLimiting("account")]
public sealed class PasskeyApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery,
    IPasskeyHandler<ApplicationUser> passkeys, UserManager<ApplicationUser> users, IDataProtectionProvider protection)
    : AreaApiController(accounts, sync, antiforgery)
{
    ITimeLimitedDataProtector Protector => protection.CreateProtector("EventBox.Passkey").ToTimeLimitedDataProtector();
    string Seal(string? state, string purpose) => Protector.Protect(purpose + "|" + (state ?? ""), TimeSpan.FromMinutes(5));
    string? Open(string? sealed_, string purpose)
    {
        try { var s = Protector.Unprotect(sealed_ ?? ""); return s.StartsWith(purpose + "|") ? s[(purpose.Length + 1)..] : null; }
        catch { return null; }
    }

    /// <summary>Start adding this device's fingerprint / Face ID to the signed-in account.</summary>
    [HttpPost("register-options")]
    public async Task<IActionResult> RegisterOptions()
    {
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "Sign in first." });
        var entity = new PasskeyUserEntity { Id = user.Id, Name = user.Email ?? user.Id, DisplayName = string.IsNullOrWhiteSpace(user.Name) ? user.Email ?? user.Id : user.Name };
        var result = await passkeys.MakeCreationOptionsAsync(entity, HttpContext);
        return Content($"{{\"ok\":true,\"options\":{result.CreationOptionsJson},\"state\":{System.Text.Json.JsonSerializer.Serialize(Seal(result.AttestationState, "reg:" + user.Id))}}}", "application/json");
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] PasskeyFinishRequest request)
    {
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "Sign in first." });
        var state = Open(request.State, "reg:" + user.Id);
        if (state == null || string.IsNullOrEmpty(request.Credential)) return Ok(new { ok = false, message = "The request expired. Try again." });
        var result = await passkeys.PerformAttestationAsync(new PasskeyAttestationContext { HttpContext = HttpContext, CredentialJson = request.Credential, AttestationState = state });
        if (!result.Succeeded || result.UserEntity.Id != user.Id) return Ok(new { ok = false, message = "This device could not be added." });
        var saved = await users.AddOrUpdatePasskeyAsync(user, result.Passkey);
        return Ok(new { ok = saved.Succeeded, message = saved.Succeeded ? "Fingerprint / Face ID sign-in is on for this device." : "This device could not be added." });
    }

    /// <summary>Start a fingerprint / Face ID sign-in. No email needed: the device offers its saved passkeys.</summary>
    [HttpPost("login-options")]
    public async Task<IActionResult> LoginOptions()
    {
        var result = await passkeys.MakeRequestOptionsAsync(null, HttpContext);
        return Content($"{{\"ok\":true,\"options\":{result.RequestOptionsJson},\"state\":{System.Text.Json.JsonSerializer.Serialize(Seal(result.AssertionState, "login"))}}}", "application/json");
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] PasskeyFinishRequest request)
    {
        var state = Open(request.State, "login");
        if (state == null || string.IsNullOrEmpty(request.Credential)) return Ok(new { ok = false, message = "The request expired. Try again." });
        var result = await passkeys.PerformAssertionAsync(new PasskeyAssertionContext { HttpContext = HttpContext, CredentialJson = request.Credential, AssertionState = state });
        if (!result.Succeeded || result.User == null) return Ok(new { ok = false, message = "Fingerprint / Face ID sign-in failed. Use your password." });
        var user = result.User;
        if (request.Role != null && (request.Role != Area.Role || request.Role != user.AppRole))
            return Ok(new { ok = false, message = "Select the account type associated with your account.", code = "ROLE_MISMATCH" });
        if (await users.IsLockedOutAsync(user)) return Ok(new { ok = false, message = "Too many failed attempts. Try again in a few minutes." });
        await users.AddOrUpdatePasskeyAsync(user, result.Passkey);

        // Admin signs in only on the Admin page; the shared page serves Customers, Shop Owners and Coordinators.
        SiteArea target;
        if (Area.Role == AppRoles.Admin) target = Area;
        else if (user.AppRole == AppRoles.Admin) return Ok(new { ok = false, message = "Admins sign in from the Admin login page." });
        else target = SiteAreas.FromRole(user.AppRole) ?? SiteAreas.Customer;

        var login = await Accounts.FinishLoginAsync(HttpContext, target, user, "LOGIN_PASSKEY");
        if (!login.Ok) return Ok(new { ok = false, message = login.Message });
        IssueXsrfToken();
        if (target.Role == AppRoles.EventCoordinator && user.AccountApprovalStatus != "Approved") login = login with { NextPage = "coordinator-pending-approval.html" };
        var next = target.PageUrl((login.NextPage ?? target.HomePage + ".html").Replace(".html", ""));
        // Customers continue on the login page (pending cart / return page), like the password login.
        return Ok(new { ok = true, role = target.Role, redirect = target.Role == AppRoles.Customer && Area.Role == AppRoles.Customer ? null : next });
    }
}
