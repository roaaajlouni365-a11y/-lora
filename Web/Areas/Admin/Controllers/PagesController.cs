using EventBox.Web.Controllers;
using EventBox.Web.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewEngines;
using EventBox.Web.Services;

namespace EventBox.Web.Areas.Admin.Controllers;

/// <summary>Admin pages, served at their original addresses under /Admin/admin.html/.</summary>
[Area("Admin")]
public sealed class PagesController(ICompositeViewEngine views, AccountService accounts) : AreaPagesController(views)
{
    protected override SiteArea Site => SiteAreas.Admin;

    [HttpGet("/Admin/admin.html/{page}.html")]
    public async Task<IActionResult> Show(string page)
    {
        if (page == "admin-login") return Redirect("/Customer/customer.html/customer-login.html?role=Admin");
        if (page == "admin-messages" && await accounts.CurrentAsync(HttpContext, SiteAreas.Admin) == null)
            return Redirect(SiteAreas.Admin.PageUrl(SiteAreas.Admin.LoginPage));
        return Page(page);
    }

    [HttpGet("/Admin/{slug?}")]
    public IActionResult ShortUrl(string? slug) => Short(slug);
}
