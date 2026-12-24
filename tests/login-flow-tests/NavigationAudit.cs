using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;

internal static class NavigationAudit
{
    internal static async Task RunAsync(Uri root, string webRoot)
    {
        var areas = new[]
        {
            (Role: "Customer", Prefix: "Customer", Folder: "Customer", Id: "isolated-login-user"),
            (Role: "ShopOwner", Prefix: "shopOwner", Folder: "ShopOwner", Id: "shop"),
            (Role: "EventCoordinator", Prefix: "EventCoordinator", Folder: "Coordinator", Id: "coordinator"),
            (Role: "Admin", Prefix: "Admin", Folder: "Admin", Id: "admin")
        };
        int failures = 0;
        foreach (var area in areas)
        {
            var jar = new CookieContainer();
            using var client = new HttpClient(new HttpClientHandler { CookieContainer = jar, AllowAutoRedirect = false })
                { BaseAddress = root, Timeout = TimeSpan.FromSeconds(45) };
            await client.GetAsync("/" + area.Prefix + "/api/account/csrf");
            var token = jar.GetCookies(root)["XSRF-TOKEN-" + area.Role]?.Value ?? throw new Exception("Missing CSRF " + area.Role);
            using var login = new HttpRequestMessage(HttpMethod.Post, "/" + area.Prefix + "/api/account/login");
            login.Headers.Add("X-XSRF-TOKEN", Uri.UnescapeDataString(token));
            login.Content = JsonContent.Create(new {
                email = area.Id == "isolated-login-user" ? "login-test@example.invalid" : area.Id + "@example.invalid",
                password = "IsolatedLogin123!", role = area.Role, includeKeys = false
            });
            using var reply = await client.SendAsync(login);
            var body = await reply.Content.ReadFromJsonAsync<JsonObject>();
            if (body?["ok"]?.GetValue<bool>() != true)
            {
                Console.WriteLine("LOGIN FAILED " + area.Role + " " + body?["code"]);
                failures++;
                continue;
            }
            var pages = Directory.GetFiles(Path.Combine(webRoot, "Areas", area.Folder, "Views", "Pages"), "*.cshtml")
                .Select(Path.GetFileNameWithoutExtension).OrderBy(p => p).ToArray();
            var results = new System.Collections.Concurrent.ConcurrentBag<(string Page, int Status, long Ms, string? Redirect, bool Authenticated)>();
            using var limit = new SemaphoreSlim(4);
            await Task.WhenAll(pages.Select(async page =>
            {
                await limit.WaitAsync();
                try
                {
                    var watch = Stopwatch.StartNew();
                    using var response = await client.GetAsync("/" + area.Prefix + "/" + page);
                    var html = await response.Content.ReadAsStringAsync();
                    results.Add((page!, (int)response.StatusCode, watch.ElapsedMilliseconds,
                        response.Headers.Location?.ToString(), html.Contains("\"authenticated\":true", StringComparison.Ordinal)));
                }
                catch (Exception) { results.Add((page!, 0, 45000, null, false)); }
                finally { limit.Release(); }
            }));
            Console.WriteLine(area.Role + " pages=" + results.Count + " maxMs=" + results.Max(r => r.Ms));
            Console.WriteLine("  rendered=" + results.Count(r => r.Status == 200 && r.Authenticated)
                + " redirects=" + results.Count(r => r.Status >= 300 && r.Status < 400));
            foreach (var r in results.Where(r => r.Status >= 300 && r.Status < 400).OrderBy(r => r.Page))
                Console.WriteLine("  REDIRECT " + r.Page + " -> " + r.Redirect);
            foreach (var r in results.Where(r => r.Status >= 400 || r.Status == 0 || r.Ms > 2000).OrderByDescending(r => r.Ms))
                Console.WriteLine($"PAGE {area.Role} {r.Page} status={r.Status} ms={r.Ms}");
            failures += results.Count(r => r.Status >= 400 || r.Status == 0 || (r.Status == 200 && !r.Authenticated));
        }
        Console.WriteLine("NAVIGATION_AUDIT failures=" + failures);
        if (failures > 0) Environment.ExitCode = 1;
    }
}
