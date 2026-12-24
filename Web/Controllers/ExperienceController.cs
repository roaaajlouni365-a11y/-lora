using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers;

public sealed class ExperienceController : Controller
{
    [HttpGet("/experience")]
    public IActionResult Index() => View("~/Views/Experience/Index.cshtml");
}
