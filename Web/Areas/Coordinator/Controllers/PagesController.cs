using EventBox.Web.Controllers;
using EventBox.Web.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewEngines;

namespace EventBox.Web.Areas.Coordinator.Controllers;

/// <summary>Coordinator pages, served at their original addresses under /EventCoordinator/coordinator.html/.</summary>
[Area("Coordinator")]
public sealed class PagesController(ICompositeViewEngine views) : AreaPagesController(views)
{
    protected override SiteArea Site => SiteAreas.Coordinator;

    [HttpGet("/EventCoordinator/coordinator.html/{page}.html")]
    public IActionResult Show(string page) => page == "coordinator-login" ? Redirect("/Customer/customer.html/customer-login.html?role=EventCoordinator") : Page(page);

    [HttpGet("/EventCoordinator/{slug?}")]
    public IActionResult ShortUrl(string? slug) => Short(slug);
}
