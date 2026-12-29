using System.Text.RegularExpressions;
using EventBox.Web.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ViewEngines;
using Microsoft.AspNetCore.Mvc.Filters;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Antiforgery;

namespace EventBox.Web.Controllers;

/// <summary>
/// Serves the approved pages of one role area as Razor views at their original URLs
/// (e.g. /Customer/customer.html/customer-cart.html), so every relative link in the pages keeps working.
/// Short URLs such as /Customer/cart redirect to the original address.
/// </summary>
[TypeFilter(typeof(PageStateFilter))]
public abstract partial class AreaPagesController(ICompositeViewEngine views) : Controller
{
    protected abstract SiteArea Site { get; }

    public override async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var page = context.RouteData.Values["page"] as string ?? context.RouteData.Values["slug"] as string ?? "";
        if (!page.StartsWith(Site.PagePrefix, StringComparison.Ordinal)) page = Site.PagePrefix + page;
        var publicPage = page.Contains("login") || page.Contains("register") || page.Contains("forgot-password") || page.Contains("reset-password");
        var privateCustomer = new[] { "account", "profile", "orders", "order-details", "order-tracking", "bookings", "booking-details", "reviews", "notifications", "wishlist", "coordinator-messages", "messages", "payment-methods", "settings", "wallet", "addresses", "ai-studio" }.Any(s => page == "customer-" + s);
        if (!publicPage && (Site != SiteAreas.Customer || privateCustomer))
        {
            Response.Headers.CacheControl = "no-store";
            var accounts = HttpContext.RequestServices.GetRequiredService<AccountService>();
            var user = await accounts.CurrentAsync(HttpContext, Site);
            if (user == null)
            {
                // The sign-in page checks this address and opens it after a successful customer sign-in.
                var back = Site == SiteAreas.Customer ? "?returnUrl=" + Uri.EscapeDataString(Request.Path + Request.QueryString) : "";
                context.Result = Redirect(Site.PageUrl(Site.LoginPage) + back);
                return;
            }
            HttpContext.Items["Elora.CurrentPageUser"] = user;
            if (Site == SiteAreas.Coordinator && user.AccountApprovalStatus != "Approved" && page != "coordinator-pending-approval")
            { context.Result = Redirect(Site.PageUrl("coordinator-pending-approval")); return; }
            if (Site == SiteAreas.ShopOwner)
            {
                var onboarding = user.ProviderProfile?.ApplicationStage == "BusinessOnboarding" || user.PasswordOnboardingStatus != "Complete";
                var destination = onboarding ? "shopowner-onboarding" : user.AccountApprovalStatus != "Approved" ? "shopowner-pending-approval" : null;
                if (destination != null && page != destination) { context.Result = Redirect(Site.PageUrl(destination)); return; }
            }
        }
        await next();
    }

    protected IActionResult Page(string page)
    {
        if (!PageName().IsMatch(page)) return NotFound();
        var path = $"~/Areas/{Site.Name}/Views/Pages/{page}.cshtml";
        if (!views.GetView(null, path, isMainPage: true).Success) return NotFound();
        if (!Response.Headers.ContainsKey("Cache-Control"))
            Response.Headers.CacheControl = "no-cache";
        ViewData["EloraPageName"] = page;
        return View(path);
    }

    protected IActionResult Short(string? slug)
    {
        if (string.IsNullOrEmpty(slug)) return Redirect(Site.PageUrl(Site.HomePage));
        if (!PageName().IsMatch(slug)) return NotFound();
        var page = slug.ToLowerInvariant();
        if (!page.StartsWith(Site.PagePrefix, StringComparison.Ordinal)) page = Site.PagePrefix + page;
        if (page is "shopowner-login" or "coordinator-login" or "admin-login")
            return Redirect(SiteAreas.Customer.PageUrl("customer-login") + "?role=" + Site.Role);
        if (page == "customer-order-details")
            return Redirect(Site.PageUrl("customer-order-tracking") + Request.QueryString);
        // Contact now lives on the About page; old links and bookmarks land on its form.
        if (page == "customer-contact")
            return Redirect(Site.PageUrl("customer-about") + "#contact-us");
        if (page == "customer-category-products")
        {
            var category = Request.Query["category"].ToString();
            var service = new[] { "Events", "Photography", "Venues", "Activities" }.Contains(category, StringComparer.OrdinalIgnoreCase);
            return Redirect(Site.PageUrl(service ? "customer-services" : "customer-categories") + Request.QueryString);
        }
        if (page == "customer-categories" && new[] { "Events", "Photography", "Venues", "Activities" }.Contains(Request.Query["category"].ToString(), StringComparer.OrdinalIgnoreCase))
            return Redirect(Site.PageUrl("customer-services") + Request.QueryString);
        var path = $"~/Areas/{Site.Name}/Views/Pages/{page}.cshtml";
        return views.GetView(null, path, isMainPage: true).Success ? Page(page) : NotFound();
    }


    [GeneratedRegex("^[A-Za-z0-9-]{1,80}$")]
    private static partial Regex PageName();
}

/// <summary>The site root opens the introduction for first-time visitors.</summary>
public sealed class HomeController : Controller
{
    [HttpGet("/")]
    public IActionResult Index() => Request.Cookies["elora.intro.seen"] == "1" ? Redirect(SiteAreas.Customer.PageUrl(SiteAreas.Customer.HomePage)) : Redirect("/experience");
}

public sealed class PageStateFilter : IAsyncResultFilter
{
    private static HashSet<string>? AccountPageKeys(string page)
    {
        // Identity and the sidebar notification badge are shared by account pages.
        string[]? specific = page switch
        {
            "customer-ai-studio" => [],
            "customer-profile" => [],
            "customer-settings" => ["customerSettings"],
            // The account overview counts and previews the customer's own records.
            "customer-account" => ["eb.orders", "eb.bookings", "customerReminders", "customerRecipients", "wishlist"],
            // customer-orders-paged.js requests its orders one page at a time. The review invitation still needs
            // to know which deliveries were already reviewed or dismissed.
            "customer-orders" => ["reviews", "deliveryReviewPrompts"],
            "customer-order-tracking" => ["eb.orders", "reviews", "deliveryReviewPrompts"],
            "customer-bookings" or "customer-booking-details" => ["eb.bookings", "eventCoordinatorServices", "shopServices"],
            "customer-reviews" => ["reviews", "eb.bookings", "eb.orders", "eventCoordinatorServices", "shopProducts"],
            "customer-notifications" => [],
            "customer-reminders" => ["customerReminders", "customerRecipients", "shopProducts"],
            "customer-recipients" or "customer-recipient-details" => ["customerRecipients", "customerReminders", "shopProducts"],
            "customer-coordinator-messages" => ["eb.coordinatorMessages", "customerShopMessages", "supportMessages", "eventCoordinatorServices"],
            "customer-payment-methods" => ["eb.payments"],
            "customer-subscription" => ["customerSubscription", "eb.subscriptionPlans", "eb.payments"],
            "customer-wishlist" => ["wishlist", "cart", "shopProducts", "reviews"],
            _ => null
        };
        if (specific == null) return null;
        return new HashSet<string>(specific, StringComparer.Ordinal) { "eb.users.v1", "eb.notifications.v1" };
    }
    // Supply initial state with the Razor response. APIs remain available for writes and live updates.
    public async Task OnResultExecutionAsync(ResultExecutingContext context, ResultExecutionDelegate next)
    {
        var http = context.HttpContext;
        var site = SiteAreas.FromPath(http.Request.Path);
        if (site == null) { await next(); return; }
        var Site = site;
        var HttpContext = http;
        var Response = http.Response;
        var Request = http.Request;
        if (context.Result is ViewResult view && view.ViewData["EloraPageName"] is string page)
        {
            var services = HttpContext.RequestServices;
            var user = HttpContext.Items.TryGetValue("Elora.CurrentPageUser", out var cachedUser)
                ? cachedUser as EventBox.Web.Data.Entities.ApplicationUser
                : await services.GetRequiredService<AccountService>().CurrentAsync(HttpContext, Site);
            var sync = services.GetRequiredService<SyncService>();
            // The shared pop-up host shows other detail pages of the same area, so it needs the data of the requested page.
            var screen = page;
            if (page is "admin-product-details" or "shopowner-product-details" && Uri.TryCreate(Request.Query["ebTarget"].ToString(), UriKind.Absolute, out var target))
            {
                var requested = Path.GetFileNameWithoutExtension(target.AbsolutePath).ToLowerInvariant();
                if (requested.StartsWith(Site.PagePrefix, StringComparison.Ordinal)) screen = requested;
            }
            var scopedKeys = PageDataKeys.For(screen, user, sync);
            if (page == "shopowner-ai-studio") scopedKeys = ["eb.users.v1", "eb.notifications.v1", "eb.orders", "shopProducts"];
            IEnumerable<string>? keys = scopedKeys;
            if (Site == SiteAreas.Customer && page is ("customer-login" or "customer-register" or "customer-forgot-password" or "customer-reset-password"))
                keys = Array.Empty<string>();
            if (Site == SiteAreas.Customer && page is ("customer-home" or "customer-categories" or "customer-services"))
            {
                keys = sync.KeysFor(user).Where(k => k is "eb.users.v1" or "shopProducts" or "eventCoordinatorServices"
                    or "shopServices" or "reviews" or "adminCategories" or "eb.notifications.v1"
                    || k.StartsWith("eb.cart.", StringComparison.Ordinal) || k.StartsWith("eb.wishlist.", StringComparison.Ordinal));
            }
            // Account pages have independent data requirements. In particular, the
            // orders screen uses its paginated API and must not project every order
            // (or the entire marketplace) before the view can be returned.
            if (Site == SiteAreas.Customer && AccountPageKeys(page) is { } accountKeys)
            {
                keys = sync.KeysFor(user).Where(k => accountKeys.Contains(k)
                    || (accountKeys.Contains("cart") && k.StartsWith("eb.cart.", StringComparison.Ordinal))
                    || (accountKeys.Contains("wishlist") && k.StartsWith("eb.wishlist.", StringComparison.Ordinal)));
            }
            // These screens only need the signed-in customer, not the public
            // provider directory included by the general users projection.
            var selfOnly = Site == SiteAreas.Customer && user != null && page is
                ("customer-ai-studio" or "customer-profile" or "customer-settings" or "customer-account" or "customer-orders"
                 or "customer-notifications" or "customer-payment-methods" or "customer-subscription");
            selfOnly |= page == "shopowner-ai-studio" && user != null;
            selfOnly |= user != null && scopedKeys != null &&
                ((Site == SiteAreas.Admin && page is not ("admin-customers" or "admin-providers" or "admin-coordinators" or "admin-provider-verification"))
                 || (Site == SiteAreas.Customer && page is ("customer-about" or "customer-how-it-works" or "customer-help" or "customer-refund-cancellation-policy")));
            if (user == null && Site == SiteAreas.Customer && page is
                ("customer-about" or "customer-how-it-works" or "customer-help" or "customer-refund-cancellation-policy"))
                keys = keys?.Where(k => k != "eb.users.v1" && k != "eb.notifications.v1");
            if (selfOnly && keys != null) keys = keys.Where(k => k != "eb.users.v1");
            JsonObject data;
            if (keys == null)
            {
                data = await sync.StateAsync(Site, user);
            }
            else
            {
                var wanted = keys.Distinct(StringComparer.Ordinal).ToArray();
                data = new JsonObject();
                // Each projection gets its own scoped DbContext. EF contexts cannot run
                // concurrent queries, so sharing the request context here would be unsafe.
                var scopes = services.GetRequiredService<IServiceScopeFactory>();
                using var limit = new SemaphoreSlim(4);
                var parts = await Task.WhenAll(wanted.Select(async key =>
                {
                    await limit.WaitAsync(HttpContext.RequestAborted);
                    try
                    {
                        using var scope = scopes.CreateScope();
                        var reader = scope.ServiceProvider.GetRequiredService<SyncService>();
                        return await reader.StateAsync(Site, user, new[] { key });
                    }
                    finally { limit.Release(); }
                }));
                foreach (var part in parts)
                    foreach (var (key, value) in part.ToList())
                    {
                        part.Remove(key);
                        data[key] = value;
                    }
            }
            if (selfOnly) data["eb.users.v1"] = new JsonArray(UserProjector.Full(user!));
            if (Site == SiteAreas.Customer)
            {
                CatalogueMedia.Compact(data);
                CatalogueMedia.CompactPublicProviders(data, user?.Id);
            }
            var state = new JsonObject
            {
                ["authenticated"] = user != null, ["role"] = Site.Role,
                ["user"] = user == null ? null : UserProjector.Full(user),
                ["keys"] = data,
                ["managed"] = EventBox.Web.Services.Json.ToArray(sync.Handlers.Select(h => new JsonObject { ["key"] = h.Key, ["prefix"] = h.IsPrefix })),
                ["browserOnly"] = new JsonArray(ClientStore.BrowserOnlyKeys.Select(k => (JsonNode?)JsonValue.Create(k)).ToArray()),
                ["browserOnlyPrefixes"] = new JsonArray(ClientStore.BrowserOnlyPrefixes.Select(k => (JsonNode?)JsonValue.Create(k)).ToArray())
            };
            var tokens = services.GetRequiredService<IAntiforgery>().GetAndStoreTokens(HttpContext);
            Response.Cookies.Append("XSRF-TOKEN-" + Site.Role, tokens.RequestToken!, new CookieOptions
            {
                Path = "/", HttpOnly = false, SameSite = SameSiteMode.Strict, Secure = Request.IsHttps, IsEssential = true
            });
            view.ViewData["EloraPageState"] = state.ToJsonString();
            view.ViewData["EloraLegacyPageUrl"] = Site.LegacyPageUrl(page);
            view.ViewData["EloraBaseUrl"] = $"/{Site.UrlPrefix}/{Site.HtmlFolder}/";
        }
        await next();
    }
}

