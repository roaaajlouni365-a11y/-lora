using EventBox.Web.Controllers;
using EventBox.Web.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewEngines;

namespace EventBox.Web.Areas.Customer.Controllers;

/// <summary>Customer pages, served at their original addresses under /Customer/customer.html/.</summary>
[Area("Customer")]
public sealed class PagesController(ICompositeViewEngine views) : AreaPagesController(views)
{
    protected override SiteArea Site => SiteAreas.Customer;

    [HttpGet("/Customer/customer.html/{page}.html")]
    public IActionResult Show(string page) => Page(page);

    [HttpGet("/Customer/{slug?}")]
    public IActionResult ShortUrl(string? slug) => Short(slug);
}
