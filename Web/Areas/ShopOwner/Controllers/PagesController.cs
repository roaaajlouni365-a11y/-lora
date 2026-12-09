using EventBox.Web.Controllers;
using EventBox.Web.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewEngines;

namespace EventBox.Web.Areas.ShopOwner.Controllers;

/// <summary>ShopOwner pages, served at their original addresses under /shopOwner/shopowner.html/.</summary>
[Area("ShopOwner")]
public sealed class PagesController(ICompositeViewEngine views) : AreaPagesController(views)
{
    protected override SiteArea Site => SiteAreas.ShopOwner;

    [HttpGet("/shopOwner/shopowner.html/{page}.html")]
    public IActionResult Show(string page) => page == "shopowner-login" ? Redirect("/Customer/customer.html/customer-login.html?role=ShopOwner") : Page(page);

    [HttpGet("/shopOwner/{slug?}")]
    public IActionResult ShortUrl(string? slug) => Short(slug);
}
