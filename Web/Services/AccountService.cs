using System.Security.Claims;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services;

/// <summary>ASP.NET Core Identity sign-in and registration for the four roles. Each area signs in with its own
/// cookie scheme, so a Customer tab and an Admin tab keep separate sessions as they did before.</summary>
public sealed partial class AccountService(AppDbContext db, UserManager<ApplicationUser> users, NotificationService notifications)
{
    public const string StampClaim = "eb.stamp";

    public sealed record Result(bool Ok, string? Message, ApplicationUser? User = null, string? NextPage = null, string? Code = null);

    /// <summary>The signed-in user of an area, or null. Suspended, deleted or role-mismatched accounts count as signed out.</summary>
    public async Task<ApplicationUser?> CurrentAsync(HttpContext http, SiteArea area)
    {
        var auth = await http.AuthenticateAsync(area.Scheme);
        if (!auth.Succeeded || auth.Principal == null) return null;
        var id = auth.Principal.FindFirstValue(ClaimTypes.NameIdentifier);
        if (id == null) return null;
        var user = await db.Users.Include(u => u.ProviderProfile).FirstOrDefaultAsync(u => u.Id == id);
        if (user == null || user.AppRole != area.Role || user.AccountAccessStatus != "Active" || user.DeletedAt != null) return null;
        if (auth.Principal.FindFirstValue(StampClaim) != user.SecurityStamp) return null;
        return user;
    }

    public async Task<Result> LoginAsync(HttpContext http, SiteArea area, string? email, string? password, bool rememberMe = false)
    {
        email = email?.Trim();
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password)) return new(false, "Enter your email and password.", Code: "INVALID_CREDENTIALS");
        var user = await users.FindByEmailAsync(email);
        if (user != null && await users.IsLockedOutAsync(user)) return new(false, "Invalid email or password.", Code: "INVALID_CREDENTIALS");
        if (user == null || !await users.CheckPasswordAsync(user, password))
        {
            if (user != null) await users.AccessFailedAsync(user);
            return new(false, "Invalid email or password.", Code: "INVALID_CREDENTIALS");
        }
        await users.ResetAccessFailedCountAsync(user);
        return await FinishLoginAsync(http, area, user, rememberMe: rememberMe);
    }

    /// <summary>Account checks and sign-in shared by password and passkey (fingerprint / Face ID) logins.</summary>
    public async Task<Result> FinishLoginAsync(HttpContext http, SiteArea area, ApplicationUser user, string auditType = "LOGIN", bool rememberMe = false)
    {
        if (user.AppRole != area.Role) return new(false, "This account cannot sign in here. Use the sign-in page for its role.", Code: "ROLE_MISMATCH");
        if (user.DeletedAt != null || user.AccountAccessStatus == "Deleted") return new(false, "This account has been deleted.", Code: "ACCESS_BLOCKED");
        if (user.AccountAccessStatus == "Suspended") return new(false, "This account is suspended. Contact Élora support.", Code: "ACCESS_BLOCKED");
        if (user.AccountAccessStatus != "Active") return new(false, "This account is not active. Contact Élora support.", Code: "ACCESS_BLOCKED");
        await db.Entry(user).Reference(u => u.ProviderProfile).LoadAsync();

        string? next = null;
        if (user.AppRole == AppRoles.ShopOwner)
        {
            if (user.AccountApprovalStatus == "Rejected") return new(false, "This provider application was rejected." + (user.RejectionReason is { } r ? " " + r : ""), Code: "REJECTED");
            if (user.AccountApprovalStatus is not ("Approved" or "Pending" or "PendingAdminApproval")) return new(false, "The saved approval state needs Admin review.", Code: "APPROVAL_REVIEW");
            // Login remains available without a subscription; publishing and new bookings enforce it separately.
            next = user.AccountApprovalStatus != "Approved"
                ? (user.ProviderProfile?.ApplicationStage == "BusinessOnboarding" ? "shopowner-onboarding.html" : "shopowner-pending-approval.html")
                : user.PasswordOnboardingStatus != "Complete" ? "shopowner-onboarding.html" : "shopowner-dashboard.html";
        }
        await SignInAsync(http, area, user, rememberMe);
        db.AuditLogs.Add(new AuditLog { Type = auditType, ActorId = user.Id, EntityType = "User", EntityId = user.Id });
        await db.SaveChangesAsync();
        return new(true, null, user, next);
    }

    /// <summary>Area the shared sign-in page should use for this email: the account's own area for Shop Owners and
    /// Coordinators, otherwise Customer (unknown emails and Admins then fail exactly as on the Customer page, so the
    /// answer reveals nothing before the password is checked).</summary>
    public async Task<SiteArea> SharedLoginAreaAsync(string? email)
    {
        var user = string.IsNullOrWhiteSpace(email) ? null : await users.FindByEmailAsync(email.Trim());
        return user?.AppRole is AppRoles.ShopOwner or AppRoles.EventCoordinator ? SiteAreas.FromRole(user.AppRole) ?? SiteAreas.Customer : SiteAreas.Customer;
    }

    public async Task SignInAsync(HttpContext http, SiteArea area, ApplicationUser user, bool rememberMe = false)
    {
        var identity = new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Name, user.Email ?? user.Id),
            new Claim(ClaimTypes.Role, user.AppRole),
            new Claim(StampClaim, user.SecurityStamp ?? string.Empty)
        ], area.Scheme, ClaimTypes.Name, ClaimTypes.Role);
        var principal = new ClaimsPrincipal(identity);
        await http.SignInAsync(area.Scheme, principal, new AuthenticationProperties { IsPersistent = rememberMe, ExpiresUtc = DateTimeOffset.UtcNow.AddHours(24) });
        http.User = principal;
    }

    public async Task SignOutAsync(HttpContext http, SiteArea area)
    {
        await http.SignOutAsync(area.Scheme);
        http.User = new ClaimsPrincipal(new ClaimsIdentity());
    }

    static bool ValidEmail(string? email) => email != null && email.Length <= 254 && EmailRegex().IsMatch(email);

    async Task<Result> CreateAsync(ApplicationUser user, string password)
    {
        if (await users.FindByEmailAsync(user.Email!) is not null) return new(false, "An active account already uses this email.");
        var created = await users.CreateAsync(user, password);
        if (!created.Succeeded) return new(false, string.Join(" ", created.Errors.Select(e => e.Description)));
        await users.AddToRoleAsync(user, user.AppRole);
        return new(true, null, user);
    }

    static string? ExtraProfile(JsonObject data)
    {
        var extra = new JsonObject();
        foreach (var (key, value) in data)
            if (!UserProjector.Protected.Contains(key) && key is not ("name" or "firstName" or "lastName" or "phone" or "city" or "bio" or "confirmPassword"))
                extra[key] = value?.DeepClone();
        return extra.Count == 0 ? null : extra.ToJsonString();
    }

    public async Task<Result> RegisterCustomerAsync(JsonObject data)
    {
        var email = data.Str("email", 254)?.ToLowerInvariant();
        var password = data["password"]?.GetValueKind() == System.Text.Json.JsonValueKind.String ? data["password"]!.GetValue<string>() : null;
        var name = data.Str("name", 160) ?? string.Join(' ', new[] { data.Str("firstName", 80), data.Str("lastName", 80) }.Where(s => s != null));
        if (!ValidEmail(email) || string.IsNullOrEmpty(password) || string.IsNullOrWhiteSpace(name)) return new(false, "Name, email and password are required.");
        // Same rule as the registration page and password recovery.
        if (!PasswordResetService.StrongEnough(password)) return new(false, PasswordResetService.WeakPassword);
        var user = new ApplicationUser
        {
            Id = Json.NewId("usr"), UserName = email, Email = email, AppRole = AppRoles.Customer, Name = name,
            FirstName = data.Str("firstName", 80), LastName = data.Str("lastName", 80), PhoneNumber = data.Str("phone", 32), City = data.Str("city", 80),
            ProfileJson = ExtraProfile(data)
        };
        return await CreateAsync(user, password);
    }

    /// <summary>Shop Owner self-registration (beginProviderRegistration): creates a Pending application and signs in.</summary>
    public async Task<Result> RegisterShopOwnerAsync(HttpContext http, JsonObject data)
    {
        var email = data.Str("email", 254)?.ToLowerInvariant();
        var password = data["password"]?.GetValueKind() == System.Text.Json.JsonValueKind.String ? data["password"]!.GetValue<string>() : null;
        var shopName = data.Str("shopName", 160);
        var ownerName = data.Str("ownerName", 160);
        var shopCategory = ProductProjector.CanonicalCategory(data.FirstStr("businessCategory", "category"));
        if (shopCategory == null) return new(false, "Choose Gifts, Cakes, Chocolate or Flowers. Coordinator activities use coordinator registration.");
        data["businessCategory"] = shopCategory;
        if (password == null || password.Length < 8) return new(false, "Use a password of at least eight characters.");
        if (!ValidEmail(email) || shopName == null || ownerName == null) return new(false, "Valid email, shop and owner details are required.");
        var user = new ApplicationUser
        {
            Id = Json.NewId("usr"), UserName = email, Email = email, AppRole = AppRoles.ShopOwner, Name = ownerName, PhoneNumber = data.Str("phone", 32),
            AccountApprovalStatus = "Pending", SubscriptionStatus = "Pending", PasswordOnboardingStatus = "Complete", ProfileJson = ExtraProfile(data),
            ProviderProfile = new ProviderProfile
            {
                ProviderType = AppRoles.ShopOwner, ProviderKey = Json.NewId("provider"), ProviderApplicationId = Json.NewId("app"),
                BusinessName = shopName, ApplicationStage = "BusinessOnboarding"
            }
        };
        var result = await CreateAsync(user, password);
        if (!result.Ok) return result;
        db.ProviderApplicationEvents.Add(new ProviderApplicationEvent { UserId = user.Id, ClientId = Json.NewId("application_event"), Type = "Registered", ActorId = user.Id });
        await db.SaveChangesAsync();
        await SignInAsync(http, SiteAreas.ShopOwner, user);
        return result;
    }

    /// <summary>Business onboarding step of a Shop Owner application (saveProviderOnboarding).</summary>
    public async Task<Result> SaveOnboardingAsync(ApplicationUser owner, JsonObject data)
    {
        var user = await db.Users.Include(u => u.ProviderProfile).FirstAsync(u => u.Id == owner.Id);
        var p = user.ProviderProfile;
        if (user.AppRole != AppRoles.ShopOwner || p == null) return new(false, "An active, verified Shop Owner application session is required.");
        if (p.OnboardingCompleted) return new(true, "This application is already submitted. Its business information and decisions were not overwritten.", user);
        if (user.AccountApprovalStatus != "Pending") return new(false, "This application has already been reviewed. No review decision was overwritten.");
        var businessName = data.Str("businessName", 160) ?? data.Str("shopName", 160) ?? p.BusinessName;
        var category = data.FirstStr("businessCategory", "category");
        category = ProductProjector.CanonicalCategory(category);
        var city = data.Str("city", 80);
        var phone = data.FirstStr("businessPhone", "phone") ?? user.PhoneNumber ?? "";
        var email = data.FirstStr("businessEmail") ?? user.Email;
        var description = data.FirstStr("description", "bio") ?? "";
        var offerings = data["offerings"] as JsonArray;
        if (offerings != null && offerings.Any(value => value?.GetValueKind() != System.Text.Json.JsonValueKind.String || value.GetValue<string>() is not ("Products" or "Services")))
            return new(false, "Choose Products or Shop Services. Appointment bookings belong to event coordinators.");
        if (businessName.Length < 2 || category == null || (city?.Length ?? 0) < 2 || Regex.Replace(phone, @"\D", "").Length < 7 || !ValidEmail(email) || description.Length < 20 || offerings == null || offerings.Count == 0)
            return new(false, "Complete the business name, category, city, phone, email, description (20 characters) and at least one offering.");
        p.BusinessName = businessName; p.BusinessCategory = category; p.City = city; user.City = city;
        p.Location = data.Str("location", 300); p.BusinessPhone = phone; p.BusinessEmail = email; p.Description = description;
        p.RegistrationNumber = data.Str("registrationNumber", 80); p.YearsInBusiness = data.Str("yearsInBusiness", 40);
        p.Website = data.Str("website", 300); p.Instagram = data.Str("instagram", 300); p.OfferingsJson = offerings.ToJsonString();
        if (data["additionalProductCategories"] is not null and not JsonArray) return new(false, "Select valid additional product activities.");
        try { ProviderProductCategories.Submit(user, data["additionalProductCategories"] as JsonArray); }
        catch (SyncRejectedException error) { return new(false, error.Message); }
        p.OnboardingCompleted = true; p.ApplicationSubmittedAt = DateTime.UtcNow; p.ApplicationStage = "PendingApproval";
        var entry = new ProviderApplicationEvent { UserId = user.Id, ClientId = Json.NewId("application_event"), Type = "Submitted", ActorId = user.Id };
        db.ProviderApplicationEvents.Add(entry);
        foreach (var admin in await notifications.ActiveAdminIdsAsync())
            await notifications.NotifyAsync(admin, AppRoles.Admin, "PROVIDER_APPLICATION", "New Shop Owner application", businessName, p.ProviderApplicationId, entry.ClientId!);
        await db.SaveChangesAsync();
        return new(true, null, user);
    }

    /// <summary>Event Coordinator application (registerEventCoordinator). The page signs in right after.</summary>
    public async Task<Result> RegisterCoordinatorAsync(JsonObject data, string documentName, string documentType, byte[] documentBytes)
    {
        documentName = Path.GetFileName(documentName.Replace('\\', '/'));
        if (documentName.Length == 0 || documentName.Length > 160 || documentName.Any(char.IsControl) ||
            !string.Equals(Path.GetExtension(documentName), ".pdf", StringComparison.OrdinalIgnoreCase) || documentType != "application/pdf")
            return new(false, "Attach a PDF containing your license or examples of your work (up to 10 MB).");
        try { ProviderDocumentFiles.Validate(documentName, documentType, documentBytes); }
        catch (SyncRejectedException error) { return new(false, error.Message); }
        var email = data.Str("email", 254)?.ToLowerInvariant();
        var password = data["password"]?.GetValueKind() == System.Text.Json.JsonValueKind.String ? data["password"]!.GetValue<string>() : null;
        var subtype = data["providerSubtype"] is null ? AppRoles.EventCoordinator : data.Str("providerSubtype");
        if (subtype is not (AppRoles.EventCoordinator or "Photographer" or "ActivityProvider"))
            return new(false, "Choose a valid service provider type.");
        var name = data.Str("name", 160); var businessName = data.Str("businessName", 160); var phone = data.Str("phone", 32);
        var city = data.Str("city", 80); var description = data.Str("description", 2000) ?? "";
        if (name == null || businessName == null || phone == null || city == null || description.Length < 30 || !ValidEmail(email) || password == null || password.Length < 8)
            return new(false, "Complete all required fields, write at least 30 characters about your services, and use a valid email and password of 8 or more characters.");
        var user = new ApplicationUser
        {
            Id = Json.NewId("usr"), UserName = email, Email = email, AppRole = AppRoles.EventCoordinator, Name = name, PhoneNumber = phone, City = city,
            AccountApprovalStatus = "Pending", ProfileJson = ExtraProfile(data),
            ProviderProfile = new ProviderProfile
            {
                ProviderType = subtype, ProviderKey = Json.NewId("coord"), BusinessName = businessName, City = city,
                BusinessPhone = phone, Description = description, BusinessCategory = subtype switch { "Photographer" => "Photography", "ActivityProvider" => "Activities & Workshops", _ => "Event Planning" }, Specialization = data.Str("specialization", 80),
                ApplicationStage = "PendingApproval", OnboardingCompleted = true, ApplicationSubmittedAt = DateTime.UtcNow
            }
        };
        await using var transaction = await db.Database.BeginTransactionAsync();
        var result = await CreateAsync(user, password);
        if (!result.Ok) return result;
        var documentId = Guid.NewGuid().ToString("N");
        var now = DateTime.UtcNow;
        ClientRecord DocumentRow(string key, JsonObject value) => new() { Key = key, Scope = "user:" + user.Id, OwnerUserId = user.Id,
            ItemId = documentId, Json = value.ToJsonString(), CreatedAt = now, UpdatedAt = now };
        db.ClientRecords.AddRange(
            DocumentRow(ProviderDocumentFiles.MetadataKey, new JsonObject { ["name"] = documentName, ["type"] = documentType, ["size"] = documentBytes.Length }),
            DocumentRow(ProviderDocumentFiles.ContentKey, new JsonObject { ["base64"] = Convert.ToBase64String(documentBytes) }));
        var entry = new ProviderApplicationEvent { UserId = user.Id, ClientId = Json.NewId("application_event"), Type = "Submitted", ActorId = user.Id };
        db.ProviderApplicationEvents.Add(entry);
        foreach (var admin in await notifications.ActiveAdminIdsAsync())
            await notifications.NotifyAsync(admin, AppRoles.Admin, "COORDINATOR_APPLICATION", "New coordinator application", businessName, user.Id, "coordinator_application_" + user.Id);
        await db.SaveChangesAsync();
        await transaction.CommitAsync();
        return result;
    }

    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]+$")]
    private static partial Regex EmailRegex();
}
