using System.Threading.RateLimiting;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Ai;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// An explicit local-inference profile takes precedence over stale global Ai__Provider
// and Ai__Model environment variables left by other applications on this machine.
if (builder.Configuration.GetValue<bool>("LocalInference:Enabled"))
{
    builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["Ai:Provider"] = "Ollama",
        ["Ai:Model"] = builder.Configuration["LocalInference:Model"] ?? "qwen3:8b",
        ["Ai:BaseUrl"] = builder.Configuration["LocalInference:BaseUrl"] ?? "http://localhost:11434"
    });
}

// Console logging also works for local users without Windows Event Log permissions.
builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Logging.AddDebug();

// The connection string lives in User Secrets (Development) or an environment variable, never in source.
var connectionString = builder.Configuration.GetConnectionString("EventBox");
if (string.IsNullOrWhiteSpace(connectionString))
{
    Console.Error.WriteLine("EventBox: ConnectionStrings:EventBox is missing. Configure it using .NET User Secrets or an environment variable.");
    Environment.ExitCode = 1;
    return;
}

// Photos are stored in the rows. Larger network packets make reading them several times faster.
connectionString = new Microsoft.Data.SqlClient.SqlConnectionStringBuilder(connectionString) { PacketSize = 16383 }.ConnectionString;

// No automatic retry strategy: checkout and sync use explicit transactions, which a retrying strategy rejects.
builder.Services.AddDbContext<AppDbContext>(o => o.UseSqlServer(connectionString));

builder.Services.AddScoped<IPasskeyHandler<ApplicationUser>, PasskeyHandler<ApplicationUser>>();
builder.Services.AddIdentityCore<ApplicationUser>(o =>
    {
        o.User.RequireUniqueEmail = true;
        // The username is the email address, so every character an email may contain is allowed.
        o.User.AllowedUserNameCharacters += "!#$%&'*/=?^`{|}~";
        o.Password.RequiredLength = 8;
        o.Password.RequireDigit = false;
        o.Password.RequireLowercase = false;
        o.Password.RequireUppercase = false;
        o.Password.RequireNonAlphanumeric = false;
        o.Lockout.AllowedForNewUsers = true;
        o.Lockout.MaxFailedAccessAttempts = 5;
        o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(10);
        o.Stores.SchemaVersion = IdentitySchemaVersions.Version3; // adds AspNetUserPasskeys (fingerprint / Face ID)
    })
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// One sign-in cookie per role area, limited to that area's URL prefix. The default scheme picks the
// area's cookie from the request path, so /Admin/... only ever sees the Admin session.
var auth = builder.Services.AddAuthentication(o =>
{
    o.DefaultScheme = "eb";
    o.DefaultChallengeScheme = "eb";
});
auth.AddPolicyScheme("eb", "Event Box area", o =>
    o.ForwardDefaultSelector = ctx => SiteAreas.FromPath(ctx.Request.Path)?.Scheme ?? SiteAreas.Customer.Scheme);
foreach (var area in SiteAreas.All)
{
    auth.AddCookie(area.Scheme, o =>
    {
        o.Cookie.Name = area.CookieName;
        o.Cookie.Path = area.CookiePath;
        o.Cookie.HttpOnly = true;
        o.Cookie.SameSite = SameSiteMode.Lax;
        o.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
        o.ExpireTimeSpan = TimeSpan.FromHours(24);
        o.SlidingExpiration = true;
        o.LoginPath = area.PageUrl(area.LoginPage);
        o.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = StatusCodes.Status401Unauthorized; return Task.CompletedTask; };
        o.Events.OnRedirectToAccessDenied = ctx => { ctx.Response.StatusCode = StatusCodes.Status403Forbidden; return Task.CompletedTask; };
        o.Events.OnValidatePrincipal = async ctx =>
        {
            var id = ctx.Principal?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            var db = ctx.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
            var user = id == null ? null : await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id);
            if (user == null || user.AppRole != area.Role || user.AccountAccessStatus != "Active" || user.DeletedAt != null ||
                ctx.Principal?.FindFirst(AccountService.StampClaim)?.Value != user.SecurityStamp)
            {
                ctx.RejectPrincipal();
                await ctx.HttpContext.SignOutAsync(area.Scheme);
            }
        };
    });
}
builder.Services.AddAuthorization();

builder.Services.AddAntiforgery(o =>
{
    o.HeaderName = "X-XSRF-TOKEN";
    o.Cookie.Name = "eb.af";
    o.Cookie.Path = "/";
    o.Cookie.SameSite = SameSiteMode.Strict;
    o.Cookie.SecurePolicy = builder.Environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
});
builder.Services.AddControllersWithViews(o => o.Filters.Add(new AutoValidateAntiforgeryTokenAttribute()));

builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("cart", ctx => RateLimitPartition.GetFixedWindowLimiter(
        ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 120, Window = TimeSpan.FromMinutes(1) }));
    o.AddPolicy("account", ctx => RateLimitPartition.GetFixedWindowLimiter(
        ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(1) }));
});

builder.Services.AddScoped<NotificationService>();
var skipStartupJobs = builder.Environment.IsDevelopment() && builder.Configuration.GetValue<bool>("Testing:SkipStartupJobs");
if (!skipStartupJobs)
{
    builder.Services.AddHostedService<EventBox.Web.Services.ReminderDeliveryWorker>();
    builder.Services.AddHostedService<EventBox.Web.Services.Payments.UnpaidCardOrderWorker>();
}
builder.Services.AddScoped<AccountService>();
builder.Services.AddScoped<OrderService>();
builder.Services.AddScoped<MarketplaceCartService>();
builder.Services.Configure<EventBox.Web.Services.Payments.StripeOptions>(builder.Configuration.GetSection("Stripe"));
builder.Services.AddHttpClient<EventBox.Web.Services.Payments.StripeGateway>(c => c.Timeout = TimeSpan.FromSeconds(30));
builder.Services.AddScoped<EventBox.Web.Services.Payments.PaymentService>();
builder.Services.AddScoped<EventBox.Web.Services.Payments.SubscriptionAdminService>();
// Central AI layer (configuration section "Ai", validated at startup). Features use IAiService, never Ollama directly.
builder.Services.AddEloraAi(builder.Configuration);
builder.Services.AddEloraAiTools(builder.Configuration); // Phase 6: read-only tools for controlled function calling (uses the marketplace services below)
builder.Services.AddScoped<EventBox.Web.Services.Ai.GiftRecommendationService>();
builder.Services.AddScoped<EventBox.Web.Services.Ai.Studio.EloraStudioService>();
builder.Services.Configure<EventBox.Web.Services.EmailOptions>(builder.Configuration.GetSection("Email"));
builder.Services.AddScoped<EventBox.Web.Services.EmailService>();
builder.Services.AddScoped<EventBox.Web.Services.PasswordResetService>();
builder.Services.Configure<Microsoft.AspNetCore.Identity.DataProtectionTokenProviderOptions>(o => o.TokenLifespan = TimeSpan.FromHours(1));
builder.Services.AddScoped<SyncService>();
builder.Services.AddScoped<ClientStore>();
builder.Services.AddScoped<ISyncHandler, UsersSync>();
builder.Services.AddScoped<ISyncHandler, ProductsSync>();
builder.Services.AddScoped<ISyncHandler, InventorySync>();
builder.Services.AddScoped<ISyncHandler, OrdersSync>();
builder.Services.AddScoped<ISyncHandler, NotificationsSync>();
builder.Services.AddScoped<ISyncHandler, RecipientsSync>();
builder.Services.AddScoped<ISyncHandler, RemindersSync>();
builder.Services.AddScoped<ISyncHandler, CartSync>();
builder.Services.AddScoped<ISyncHandler, ServicesSync>();
builder.Services.AddScoped<ISyncHandler, BookingsSync>();
builder.Services.AddScoped<ISyncHandler, MessagesSync>();
builder.Services.AddScoped<ISyncHandler, ReviewsSync>();
builder.Services.AddScoped<ISyncHandler, WishlistSync>();
builder.Services.AddScoped<ISyncHandler, AvailabilitySync>();
builder.Services.AddScoped<ISyncHandler, CustomerShopMessagesSync>();
builder.Services.AddScoped<ISyncHandler, ShopOwnerMessagesSync>();
builder.Services.AddScoped<ISyncHandler, AdminMessagesSync>();
builder.Services.AddScoped<ISyncHandler, SupportMessagesSync>();
builder.Services.AddScoped<ISyncHandler, FeedbackSync>();
builder.Services.AddScoped<ISyncHandler, ContactMessagesSync>();
builder.Services.AddScoped<ISyncHandler, ReviewPromptsSync>();
builder.Services.AddScoped<ISyncHandler, SubscriptionPlansSync>();
builder.Services.AddScoped<ISyncHandler>(_ => new ProviderSubscriptionsSync("shopSubscriptions", EventBox.Web.Data.Entities.AppRoles.ShopOwner));
builder.Services.AddScoped<ISyncHandler>(_ => new ProviderSubscriptionsSync("coordinatorSubscriptions", EventBox.Web.Data.Entities.AppRoles.EventCoordinator));
builder.Services.AddScoped<ISyncHandler, CustomerSubscriptionSync>();
builder.Services.AddScoped<ISyncHandler, PaymentsSync>();
builder.Services.AddScoped<ISyncHandler>(_ => new CouponsSync("adminCoupons", true));
builder.Services.AddScoped<ISyncHandler>(_ => new CouponsSync("shopOwnerCoupons", false));
builder.Services.AddScoped<ISyncHandler>(_ => new PromotionsSync("adminPromotions", true));
builder.Services.AddScoped<ISyncHandler>(_ => new PromotionsSync("shopOwnerPromotions", false));
builder.Services.AddScoped<ISyncHandler, ComplaintsSync>();
builder.Services.AddScoped<ISyncHandler>(_ => new ReturnsSync("adminReturnsRefunds", true));
builder.Services.AddScoped<ISyncHandler>(_ => new ReturnsSync("shopOwnerReturnsRefunds", false));
builder.Services.AddScoped<ISyncHandler>(_ => new PayoutsSync("adminPayouts", true));
builder.Services.AddScoped<ISyncHandler>(_ => new PayoutsSync("shopPayouts", false));
builder.Services.AddScoped<ISyncHandler, AdminRolesSync>();
builder.Services.AddScoped<ISyncHandler, AdminSettingsSync>();
builder.Services.AddScoped<ISyncHandler, AdminContentSync>();
builder.Services.AddScoped<ISyncHandler, AdminProfileSync>();
builder.Services.AddScoped<ISyncHandler, ServicePackagesSync>();
builder.Services.AddScoped<ISyncHandler>(_ => new SupportTicketsSync("shopSupportTickets", "Support"));
builder.Services.AddScoped<ISyncHandler>(_ => new SupportTicketsSync("shopOwnerContactRequests", "Contact"));
builder.Services.AddScoped<ISyncHandler>(_ => new SupportTicketsSync("adminHelpTickets", "Help"));
builder.Services.AddScoped<ISyncHandler>(_ => new UserSettingsSync("shopOwnerSettings", EventBox.Web.Data.Entities.AppRoles.ShopOwner, ["newOrderNotifications", "newBookingNotifications", "reviewNotifications", "subscriptionNotifications", "transactionEmails", "announcementEmails", "marketingEmails", "defaultCurrency", "defaultOrderStatus"]));
builder.Services.AddScoped<ISyncHandler>(_ => new UserSettingsSync("customerSettings", EventBox.Web.Data.Entities.AppRoles.Customer, ["language", "theme", "emailNotifications", "orderUpdates", "bookingUpdates", "reminderUpdates", "subscriptionUpdates", "marketingMessages", "personalizedRecommendations"]));
builder.Services.AddScoped<ISyncHandler>(_ => new ServicesSync("shopServices", EventBox.Web.Data.Entities.AppRoles.ShopOwner));
builder.Services.AddScoped<ISyncHandler>(_ => new AvailabilitySync("shopAvailability", EventBox.Web.Data.Entities.AppRoles.ShopOwner));
builder.Services.AddScoped<ISyncHandler>(_ => new AdminPeopleSync("adminCustomers", false));
builder.Services.AddScoped<ISyncHandler>(_ => new AdminPeopleSync("adminProviders", true));
builder.Services.AddScoped<ISyncHandler, CategoriesSync>();
builder.Services.AddScoped<ISyncHandler, ShopCustomersSync>();
builder.Services.AddScoped<ISyncHandler, ShopTransactionsSync>();
builder.Services.AddScoped<ISyncHandler, ShopAnalyticsSync>();
builder.Services.AddScoped<ISyncHandler, ShopBookingsSync>();
builder.Services.AddScoped<ISyncHandler, ShopFeedbackSync>();
builder.Services.AddScoped<ISyncHandler, AdminRemindersSync>();
builder.Services.AddScoped<ISyncHandler, AdminContactMessagesSync>();
foreach (var retired in new[] { "adminOrders", "shopOrders", "shopOwnerOrders", "orders", "customerOrders", "adminBookings", "customerBookings",
    "adminProducts", "shopOwnerProducts", "products", "adminServices", "shopOwnerServices", "adminPayments", "adminSubscriptions",
    "adminNotifications", "shopOwnerNotifications", "customerNotifications", "adminReviews", "shopOwnerReviews", "adminFeedback",
    "coordinatorFeedback", "customerConversations", "shopOwners", "providers", "adminPasswordResetRequests", "adminSentNotifications", "reminders", "customers", "paymentMethods" })
    builder.Services.AddScoped<ISyncHandler>(_ => new RetiredKeySync(retired));

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

// Browser hardening. Pages of this site embed each other (homepage tour, account dialogs), so framing stays same-origin.
app.Use((ctx, next) =>
{
    ctx.Response.Headers["X-Content-Type-Options"] = "nosniff";
    ctx.Response.Headers["X-Frame-Options"] = "SAMEORIGIN";
    ctx.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    return next();
});

// Old links typed with different casing (/shopowner/...) are redirected to the original folder name,
// because sign-in cookies are matched case-sensitively by browsers.
app.Use(async (ctx, next) =>
{
    var area = SiteAreas.FromPath(ctx.Request.Path);
    var loose = area ?? SiteAreas.FromPathIgnoreCase(ctx.Request.Path);
    if (area == null && loose != null && HttpMethods.IsGet(ctx.Request.Method))
    {
        var rest = ctx.Request.Path.Value![loose.CookiePath.Length..];
        ctx.Response.Redirect(loose.CookiePath + rest + ctx.Request.QueryString, permanent: false);
        return;
    }
    await next();
});

app.Use(async (ctx, next) =>
{
    var area = SiteAreas.FromPath(ctx.Request.Path);
    var path = ctx.Request.Path.Value ?? "";
    if (area != null && HttpMethods.IsGet(ctx.Request.Method))
    {
        var prefix = area.CookiePath + "/" + area.HtmlFolder + "/";
        if (path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase) && path.EndsWith(".html", StringComparison.OrdinalIgnoreCase))
        {
            var page = path[prefix.Length..^5];
            if (page.Length is > 0 and <= 80 && page.All(c => char.IsAsciiLetterOrDigit(c) || c == '-'))
            {
                ctx.Response.Redirect(area.PageUrl(page.ToLowerInvariant()) + ctx.Request.QueryString);
                return;
            }
        }
        var leaf = path[(path.LastIndexOf('/') + 1)..];
        if (path.Count(c => c == '/') == 2 && leaf.EndsWith(".html", StringComparison.OrdinalIgnoreCase))
        {
            var page = leaf[..^5];
            if (page.StartsWith(area.PagePrefix, StringComparison.OrdinalIgnoreCase) && page.All(c => char.IsAsciiLetterOrDigit(c) || c == '-'))
            {
                ctx.Response.Redirect(area.PageUrl(page.ToLowerInvariant()) + ctx.Request.QueryString);
                return;
            }
        }
    }
    await next();
});

app.UseStaticFiles();

// Development-only comparison aid: set "Compare:ServeOriginal" to true to open the untouched original
// static site at /__original/... (e.g. /__original/Customer/customer.html/customer-home.html) next to the
// migrated pages. It is never enabled outside Development.
if (app.Environment.IsDevelopment() && app.Configuration.GetValue<bool>("Compare:ServeOriginal"))
{
    var originalRoot = Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath, "..", "tests", "fixtures", "legacy-ui"));
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(originalRoot),
        RequestPath = "/__original",
        ServeUnknownFileTypes = false
    });
}

app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapGet("/Error", () => Results.Problem("Something went wrong. Please try again."));

try
{
    if (!skipStartupJobs)
    {
        await BootstrapAdmin.RunAsync(app);
        await LegacyRecordImporter.RunAsync(app);
        await EventBox.Web.Infrastructure.SubscriptionPlanSeeder.RunAsync(app);
        await EventBox.Web.Infrastructure.ProductCategorySeeder.RunAsync(app);
        await EventBox.Web.Infrastructure.ConfigRecordImporter.RunAsync(app);
    }
    await app.RunAsync();
}
catch (Exception ex)
{
    app.Logger.LogCritical(ex, "EventBox could not start. Check the database connection and application configuration.");
    Environment.ExitCode = 1;
}
