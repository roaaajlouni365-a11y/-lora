namespace EventBox.Web.Infrastructure;

/// <summary>
/// The four role areas. Each keeps the original URL folder of the static site
/// (for example /Customer/customer.html/customer-home.html) so every relative link,
/// stylesheet and script in the approved pages keeps working without edits.
/// Each area has its own sign-in cookie limited to its URL prefix, which preserves the
/// original behaviour of using different roles in different tabs.
/// </summary>
public sealed record SiteArea(string Name, string UrlPrefix, string HtmlFolder, string Role, string PagePrefix, string HomePage, string LoginPage)
{
    public string Scheme => "eb." + Role;
    public string CookieName => "eb.auth." + Role.ToLowerInvariant();
    public string CookiePath => "/" + UrlPrefix;
    public string PageUrl(string page) => $"/{UrlPrefix}/{page}";
    public string LegacyPageUrl(string page) => $"/{UrlPrefix}/{HtmlFolder}/{page}.html";
}

public static class SiteAreas
{
    public static readonly SiteArea Customer = new("Customer", "Customer", "customer.html", "Customer", "customer-", "customer-home", "customer-login");
    public static readonly SiteArea ShopOwner = new("ShopOwner", "shopOwner", "shopowner.html", "ShopOwner", "shopowner-", "shopowner-dashboard", "shopowner-login");
    public static readonly SiteArea Coordinator = new("Coordinator", "EventCoordinator", "coordinator.html", "EventCoordinator", "coordinator-", "coordinator-dashboard", "coordinator-login");
    public static readonly SiteArea Admin = new("Admin", "Admin", "admin.html", "Admin", "admin-", "admin-dashboard", "admin-login");

    public static readonly SiteArea[] All = [Customer, ShopOwner, Coordinator, Admin];

    public static SiteArea? FromPath(PathString path)
    {
        var value = path.Value ?? string.Empty;
        foreach (var area in All)
            if (value.StartsWith(area.CookiePath + "/", StringComparison.Ordinal) || value == area.CookiePath) return area;
        return null;
    }

    /// <summary>Same as <see cref="FromPath"/> but ignores case; used to redirect to the canonical casing.</summary>
    public static SiteArea? FromPathIgnoreCase(PathString path)
    {
        var value = path.Value ?? string.Empty;
        foreach (var area in All)
            if (value.StartsWith(area.CookiePath + "/", StringComparison.OrdinalIgnoreCase) || value.Equals(area.CookiePath, StringComparison.OrdinalIgnoreCase)) return area;
        return null;
    }

    public static SiteArea? FromRole(string? role) => All.FirstOrDefault(a => a.Role == role);
    public static SiteArea? FromUrlPrefix(string? prefix) => All.FirstOrDefault(a => string.Equals(a.UrlPrefix, prefix, StringComparison.OrdinalIgnoreCase));
}
