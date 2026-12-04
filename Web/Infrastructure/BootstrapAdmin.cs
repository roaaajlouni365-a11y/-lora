using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Infrastructure;

/// <summary>
/// Creates the first Admin account from local configuration (User Secrets) when the database has no Admin yet.
/// There is no Admin sign-up page, so this is the only way to get the first operator account.
/// It never creates demo customers, shops, products or statistics.
/// </summary>
public static class BootstrapAdmin
{
    public static async Task RunAsync(WebApplication app)
    {
        var email = app.Configuration["Bootstrap:AdminEmail"];
        var password = app.Configuration["Bootstrap:AdminPassword"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password)) return;
        using var scope = app.Services.CreateScope();
        var log = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();
        try
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Database.CanConnectAsync() || (await db.Database.GetPendingMigrationsAsync()).Any())
            {
                log.LogWarning("Admin bootstrap skipped: the database is missing or has pending migrations. Run 'dotnet ef database update' first.");
                return;
            }
            if (await db.Users.AnyAsync(u => u.AppRole == AppRoles.Admin)) return;
            var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var admin = new ApplicationUser
            {
                Id = Json.NewId("usr"), UserName = email.Trim().ToLowerInvariant(), Email = email.Trim().ToLowerInvariant(), EmailConfirmed = true,
                AppRole = AppRoles.Admin, Name = app.Configuration["Bootstrap:AdminName"] ?? "Event Box Admin"
            };
            var result = await users.CreateAsync(admin, password);
            if (!result.Succeeded) { log.LogError("Admin bootstrap failed: {Errors}", string.Join(" ", result.Errors.Select(e => e.Description))); return; }
            await users.AddToRoleAsync(admin, AppRoles.Admin);
            log.LogInformation("Created the first Admin account {Email}.", admin.Email);
        }
        catch (Exception ex)
        {
            log.LogWarning(ex, "Admin bootstrap skipped because the database is not reachable.");
        }
    }
}
