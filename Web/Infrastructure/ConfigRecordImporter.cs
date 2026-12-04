using System.Text.Json;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Infrastructure;

/// <summary>One-time move of the platform's real configuration from the old JSON records into tables:
/// adminSettings (PlatformSettings), adminContent (PlatformSettings + HomepageSections + FaqItems) and
/// adminRoles (AdminRoles + permissions). Each part runs only while its tables are empty. Demo lists with
/// sample people are not imported.</summary>
public static class ConfigRecordImporter
{
    public static async Task RunAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var log = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("ConfigRecordImporter");
        async Task<JsonNode?> Read(string key) =>
            await db.ClientRecords.AsNoTracking().Where(r => r.Key == key && r.Scope == "global").Select(r => r.Json).FirstOrDefaultAsync() is { } json
                ? JsonNode.Parse(json) : null;

        var imported = new List<string>();
        if (!await db.PlatformSettings.AnyAsync(s => !s.Section.StartsWith("content.")) && await Read("adminSettings") is JsonObject settings)
        {
            await SettingValues.SaveSectionsAsync(db, "", ["general", "business", "notifications", "system"], settings);
            imported.Add("settings");
        }
        if (!await db.PlatformSettings.AnyAsync(s => s.Section.StartsWith("content.")) && !await db.FaqItems.AnyAsync() && await Read("adminContent") is JsonObject content)
        {
            await SettingValues.SaveSectionsAsync(db, "content.", ["hero", "about", "policies"], content);
            var i = 0;
            foreach (var s in (content["homepageSections"] as JsonArray ?? []).OfType<JsonObject>())
                db.HomepageSections.Add(new HomepageSection { ClientId = Id(s, "hps"), Name = s.Str("name", 80) ?? "Section", Heading = s.Str("heading", 160), Description = s.Str("description", 600), Visible = s.Bool("visible"), SortOrder = i++ });
            i = 0;
            foreach (var f in (content["faq"] as JsonArray ?? []).OfType<JsonObject>())
                if (f.Str("question", 300) is { Length: > 0 } q)
                    db.FaqItems.Add(new FaqItem { ClientId = Id(f, "faq"), Question = q, Answer = f.Str("answer", 2000) ?? "", Published = f.Bool("published"), SortOrder = i++ });
            imported.Add("content");
        }
        if (!await db.AdminRoles.AnyAsync() && await Read("adminRoles") is JsonArray roles)
        {
            foreach (var r in roles.OfType<JsonObject>())
            {
                if (r.Str("name", 80) is not { Length: > 0 } name) continue;
                var perms = (r["permissions"] as JsonArray ?? []).Select(p => p?.GetValueKind() == JsonValueKind.String ? p.GetValue<string>() : null)
                    .Where(p => !string.IsNullOrWhiteSpace(p) && p.Length <= 60).Distinct();
                db.AdminRoles.Add(new AdminRole
                {
                    ClientId = Id(r, "role"), Name = name, Description = r.Str("description", 300), AccessLevel = r.Str("accessLevel", 24) ?? "Limited",
                    SystemRole = r.Bool("systemRole"), Permissions = perms.Select(p => new AdminRolePermission { Permission = p! }).ToList()
                });
            }
            imported.Add("roles");
        }
        if (imported.Count == 0) return;
        await db.SaveChangesAsync();
        log.LogInformation("Moved platform {Parts} from JSON records into tables.", string.Join(", ", imported));
    }

    static string Id(JsonObject o, string prefix) => o["id"]?.ToString() is { Length: > 0 and <= 60 } id ? prefix + "_" + id : Json.NewId(prefix);
}
