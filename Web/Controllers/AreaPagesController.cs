using System.Text.RegularExpressions;
using EventBox.Web.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewEngines;

namespace EventBox.Web.Controllers;

/// <summary>
/// Serves the approved pages of one role area as Razor views at their original URLs
/// (e.g. /Customer/customer.html/customer-cart.html), so every relative link in the pages keeps working.
/// Short URLs such as /Customer/cart redirect to the original address.
/// </summary>
public abstract partial class AreaPagesController(ICompositeViewEngine views) : Controller
{
    protected abstract SiteArea Site { get; }

    protected IActionResult Page(string page)
    {
        if (!PageName().IsMatch(page)) return NotFound();
        var path = $"~/Areas/{Site.Name}/Views/Pages/{page}.cshtml";
        if (!views.GetView(null, path, isMainPage: true).Success) return NotFound();
        Response.Headers.CacheControl = "no-cache";
        return View(path);
    }

    protected IActionResult Short(string? slug)
    {
        if (string.IsNullOrEmpty(slug)) return Redirect(Site.PageUrl(Site.HomePage));
        if (!PageName().IsMatch(slug)) return NotFound();
        var page = slug.ToLowerInvariant();
        if (!page.StartsWith(Site.PagePrefix, StringComparison.Ordinal)) page = Site.PagePrefix + page;
        var path = $"~/Areas/{Site.Name}/Views/Pages/{page}.cshtml";
        return views.GetView(null, path, isMainPage: true).Success ? Redirect(Site.PageUrl(page) + Request.QueryString) : NotFound();
    }

    [GeneratedRegex("^[A-Za-z0-9-]{1,80}$")]
    private static partial Regex PageName();
}

/// <summary>The site root opens the customer home page, like opening customer-home.html before.</summary>
public sealed class HomeController : Controller
{
    [HttpGet("/")]
    public IActionResult Index() => Redirect(SiteAreas.Customer.PageUrl(SiteAreas.Customer.HomePage));
}
