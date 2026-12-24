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
    public IActionResult Show(string page)
    {
        var serviceCategory = Request.Query["category"].ToString();
        var services = new[] { "Events", "Photography", "Venues", "Activities" };
        var serviceLink = services.Contains(serviceCategory, StringComparer.OrdinalIgnoreCase);
        if (string.Equals(page, "customer-category-products", StringComparison.OrdinalIgnoreCase))
            return LocalRedirect("/Customer/customer.html/" + (serviceLink ? "customer-services.html" : "customer-categories.html") + Request.QueryString);

        if (string.Equals(page, "customer-categories", StringComparison.OrdinalIgnoreCase) && serviceLink)
            return LocalRedirect("/Customer/customer.html/customer-services.html" + Request.QueryString);

        if (string.Equals(page, "customer-order-details", StringComparison.OrdinalIgnoreCase))
            return LocalRedirect("/Customer/customer.html/customer-order-tracking.html" + Request.QueryString);

        return Page(page);
    }

    [HttpGet("/Customer/{slug?}")]
    public IActionResult ShortUrl(string? slug) => Short(slug);
}
