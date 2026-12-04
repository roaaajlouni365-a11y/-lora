using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using System.Text;

namespace EventBox.Web.Services;

/// <summary>Forgot-password flow with ASP.NET Core Identity tokens (single use, 1 hour). The answer to a request
/// never reveals whether an email is registered. Resetting the password changes the security stamp, which signs
/// out every other session of that account.</summary>
public sealed class PasswordResetService(UserManager<ApplicationUser> users, EmailService email, AppDbContext db, ILogger<PasswordResetService> log)
{
    public const string GenericReply = "If an account exists for this email, we've sent a link to reset the password. The link works for 1 hour.";

    public async Task RequestAsync(string? address, string baseUrl)
    {
        address = address?.Trim();
        if (string.IsNullOrEmpty(address) || address.Length > 256) return;
        var user = await users.FindByEmailAsync(address);
        if (user == null || user.DeletedAt != null || user.AccountAccessStatus == "Deleted") return;

        var token = await users.GeneratePasswordResetTokenAsync(user);
        var code = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));
        var site = email.SiteUrl ?? baseUrl.TrimEnd('/');
        // Admins reset on their own page; everyone else uses the shared login's reset page.
        var page = SiteAreas.Customer.PageUrl("customer-forgot-password"); // one reset page for every role
        var link = $"{site}{page}?uid={Uri.EscapeDataString(user.Id)}&code={code}";

        var body = $"<p>Hi {EmailService.Esc(string.IsNullOrWhiteSpace(user.Name) ? "there" : user.Name)},</p>" +
                   "<p>We received a request to reset the password of your &Eacute;lora account.</p>" +
                   EmailService.Button(link, "Choose a new password") +
                   "<p>This link works once and expires in 1 hour. If you didn't ask for this, you can ignore this email; your password stays the same.</p>";
        await email.SendAsync(user.Email!, "Reset your password", body);
        db.AuditLogs.Add(new AuditLog { Type = "PASSWORD_RESET_REQUESTED", ActorId = user.Id, EntityType = "User", EntityId = user.Id });
        await db.SaveChangesAsync();
    }

    public async Task<(bool Ok, string Message)> ResetAsync(string? userId, string? code, string? newPassword)
    {
        if (string.IsNullOrWhiteSpace(userId) || string.IsNullOrWhiteSpace(code)) return (false, "This reset link is not valid. Please request a new one.");
        if (string.IsNullOrEmpty(newPassword) || newPassword.Length < 8 || !newPassword.Any(char.IsUpper) || !newPassword.Any(char.IsDigit))
            return (false, "Password must be at least 8 characters and include an uppercase letter and a number.");
        var user = await users.FindByIdAsync(userId);
        if (user == null || user.DeletedAt != null) return (false, "This reset link is not valid. Please request a new one.");
        string token;
        try { token = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(code)); }
        catch (FormatException) { return (false, "This reset link is not valid. Please request a new one."); }

        var result = await users.ResetPasswordAsync(user, token, newPassword);
        if (!result.Succeeded)
        {
            var expired = result.Errors.Any(e => e.Code == "InvalidToken");
            log.LogInformation("Password reset failed for {User}: {Errors}", user.Id, string.Join(",", result.Errors.Select(e => e.Code)));
            return (false, expired ? "This reset link has expired or was already used. Please request a new one." : string.Join(" ", result.Errors.Select(e => e.Description)));
        }
        await users.ResetAccessFailedCountAsync(user);
        await users.SetLockoutEndDateAsync(user, null);
        db.AuditLogs.Add(new AuditLog { Type = "PASSWORD_RESET", ActorId = user.Id, EntityType = "User", EntityId = user.Id });
        await db.SaveChangesAsync();
        await email.SendAsync(user.Email!, "Your password was changed",
            "<p>The password of your &Eacute;lora account was just changed. If this wasn't you, contact support right away.</p>");
        return (true, "Your password has been changed. You can now log in with your new password.");
    }
}
