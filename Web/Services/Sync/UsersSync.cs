using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>Builds the front-end user record shape used in <c>eb.users.v1</c>. Never includes passwords.</summary>
public static class UserProjector
{
    /// <summary>Keys that the browser may never set on an account through storage writes.</summary>
    public static readonly HashSet<string> Protected = new(StringComparer.Ordinal)
    {
        "id", "role", "password", "passwordHash", "email", "accountApprovalStatus", "accountAccessStatus",
        "subscriptionStatus", "subscriptionExpiresAt", "subscriptionId", "subscriptionPlanId", "deletedAt", "providerId",
        "providerSubtype", "providerApplicationId", "applicationHistory", "applicationStage", "onboardingCompleted", "onboardingCompletedAt",
        "applicationSubmittedAt", "createdAt", "statusReason", "rejectionReason", "passwordOnboardingStatus",
        "approvedAt", "approvedBy", "listingStatus", "adminNote", "customerAuthVersion",
        "requestedProductCategories", "approvedProductCategories", "additionalProductCategories"
    };

    static readonly string[] PublicProfileKeys =
    [
        "profileImage", "coverImage", "shopImage", "businessImage", "logo", "image", "avatar", "portfolio",
        "portfolioImages", "experience", "eventTypes", "languages", "workingHours", "socialLinks", "serviceAreas", "availability"
    ];

    public static JsonObject Full(ApplicationUser u, IEnumerable<ProviderApplicationEvent>? history = null)
    {
        var o = Json.Parse(u.ProfileJson).Without("password");
        o["id"] = u.Id;
        o["role"] = u.AppRole;
        o["name"] = u.Name;
        if (u.FirstName != null) o["firstName"] = u.FirstName;
        if (u.LastName != null) o["lastName"] = u.LastName;
        o["email"] = u.Email;
        o["phone"] = u.PhoneNumber ?? "";
        if (u.City != null) o["city"] = u.City;
        if (u.Bio != null) o["bio"] = u.Bio;
        if (u.DateOfBirth != null) o["dateOfBirth"] = u.DateOfBirth;
        if (u.Gender != null) o["gender"] = u.Gender;
        Statuses(o, u);
        if (u.StatusReason != null) o["statusReason"] = u.StatusReason;
        if (u.RejectionReason != null) o["rejectionReason"] = u.RejectionReason;
        o["createdAt"] = Json.Iso(u.CreatedAt);
        if (u.ProviderProfile is { } p) Provider(o, p, includePrivate: true);
        if (u.AppRole == AppRoles.ShopOwner)
        {
            o[ProviderProductCategories.ApprovedKey] = new JsonArray(ProviderProductCategories.Approved(u).Select(v => (JsonNode?)JsonValue.Create(v)).ToArray());
            o[ProviderProductCategories.RequestedKey] = new JsonArray(ProviderProductCategories.Requested(u).Select(v => (JsonNode?)JsonValue.Create(v)).ToArray());
        }
        if (history != null)
        {
            var list = new JsonArray();
            foreach (var h in history.OrderBy(h => h.Timestamp))
                list.Add(new JsonObject { ["id"] = h.ClientId ?? h.Id.ToString(), ["type"] = h.Type, ["timestamp"] = Json.Iso(h.Timestamp), ["actorId"] = h.ActorId, ["applicationId"] = u.ProviderProfile?.ProviderApplicationId, ["note"] = h.Note });
            o["applicationHistory"] = list;
        }
        return o;
    }

    /// <summary>Public listing data for an approved provider (what the catalogue and coordinator pages need).</summary>
    public static JsonObject Public(ApplicationUser u)
    {
        var profile = Json.Parse(u.ProfileJson);
        var o = new JsonObject();
        foreach (var key in PublicProfileKeys)
            if (profile[key] is { } value) o[key] = value.DeepClone();
        o["id"] = u.Id;
        o["role"] = u.AppRole;
        o["name"] = u.Name;
        if (u.City != null) o["city"] = u.City;
        if (u.Bio != null) o["bio"] = u.Bio;
        Statuses(o, u);
        // Account administration details are not part of a public listing.
        o.Remove("subscriptionExpiresAt");
        o.Remove("passwordOnboardingStatus");
        if (u.ProviderProfile is { } p) Provider(o, p, includePrivate: false);
        return o;
    }

    /// <summary>Minimal record so a provider page can show a customer's name next to its own booking or message.</summary>
    public static JsonObject Contact(ApplicationUser u) => new()
    {
        ["id"] = u.Id, ["role"] = u.AppRole, ["name"] = u.Name,
        ["accountApprovalStatus"] = u.AccountApprovalStatus, ["accountAccessStatus"] = u.AccountAccessStatus, ["deletedAt"] = Json.Iso(u.DeletedAt)
    };

    static void Statuses(JsonObject o, ApplicationUser u)
    {
        o["accountApprovalStatus"] = u.AccountApprovalStatus;
        o["accountAccessStatus"] = u.AccountAccessStatus;
        o["subscriptionStatus"] = u.AppRole == AppRoles.EventCoordinator && u.SubscriptionStatus == "Active" && u.SubscriptionExpiresAt <= DateTime.UtcNow ? "Expired" : u.SubscriptionStatus;
        o["canReceiveBookings"] = ProviderSubscriptionAccess.Active(u, DateTime.UtcNow);
        if (u.SubscriptionExpiresAt != null) o["subscriptionExpiresAt"] = Json.Iso(u.SubscriptionExpiresAt);
        o["passwordOnboardingStatus"] = u.PasswordOnboardingStatus;
        o["deletedAt"] = Json.Iso(u.DeletedAt);
    }

    static void Provider(JsonObject o, ProviderProfile p, bool includePrivate)
    {
        o["providerId"] = p.ProviderKey;
        o["providerSubtype"] = p.ProviderType;
        o["businessName"] = p.BusinessName;
        o["shopName"] = p.BusinessName;
        if (p.BusinessCategory != null) { o["businessCategory"] = p.BusinessCategory; o["category"] = p.BusinessCategory; }
        if (p.Specialization != null) o["specialization"] = p.Specialization;
        if (p.City != null) o["city"] = p.City;
        if (p.Location != null) o["location"] = p.Location;
        if (p.BusinessPhone != null) o["businessPhone"] = p.BusinessPhone;
        if (p.BusinessEmail != null) o["businessEmail"] = p.BusinessEmail;
        if (p.Description != null) o["description"] = p.Description;
        if (p.Website != null) o["website"] = p.Website;
        if (p.Instagram != null) o["instagram"] = p.Instagram;
        if (p.ListingStatus != null) o["listingStatus"] = p.ListingStatus;
        if (p.OfferingsJson != null) o["offerings"] = JsonNode.Parse(p.OfferingsJson);
        if (!includePrivate) return;
        if (p.ProviderApplicationId != null) o["providerApplicationId"] = p.ProviderApplicationId;
        if (p.RegistrationNumber != null) o["registrationNumber"] = p.RegistrationNumber;
        if (p.YearsInBusiness != null) o["yearsInBusiness"] = p.YearsInBusiness;
        if (p.ApplicationStage != null) o["applicationStage"] = p.ApplicationStage;
        o["onboardingCompleted"] = p.OnboardingCompleted;
        if (p.ApplicationSubmittedAt != null) { o["applicationSubmittedAt"] = Json.Iso(p.ApplicationSubmittedAt); o["onboardingCompletedAt"] = Json.Iso(p.ApplicationSubmittedAt); }
        if (p.ApprovedAt != null) o["approvedAt"] = Json.Iso(p.ApprovedAt);
        if (p.AdminNote != null) o["adminNote"] = p.AdminNote;
    }

    /// <summary>Copies the editable profile fields of a browser record onto the account (self-service edits).</summary>
    public static void ApplySelfEdits(ApplicationUser u, JsonObject incoming)
    {
        if (incoming.Str("name", 160) is { } name) u.Name = name;
        u.FirstName = incoming.Str("firstName", 80) ?? u.FirstName;
        u.LastName = incoming.Str("lastName", 80) ?? u.LastName;
        if (incoming.ContainsKey("phone")) u.PhoneNumber = incoming.Str("phone", 32);
        if (incoming.ContainsKey("city")) u.City = incoming.Str("city", 80);
        if (incoming.ContainsKey("bio")) u.Bio = incoming.Str("bio", 1200);
        if (incoming.ContainsKey("dateOfBirth")) u.DateOfBirth = incoming.Str("dateOfBirth", 10);
        if (incoming.ContainsKey("gender")) u.Gender = incoming.Str("gender", 24);
        if (u.ProviderProfile is { } p)
        {
            if (incoming.FirstStr("businessName", "shopName") is { } bn && bn.Length <= 160) p.BusinessName = bn;
            if (incoming.ContainsKey("businessCategory") || incoming.ContainsKey("category"))
            {
                var category = incoming.FirstStr("businessCategory", "category") ?? p.BusinessCategory;
                SyncHelpers.Require(u.AppRole != AppRoles.ShopOwner || !p.OnboardingCompleted && u.AccountApprovalStatus != "Approved" || string.Equals(category, p.BusinessCategory, StringComparison.OrdinalIgnoreCase), "Submitted business activities cannot be changed from your profile. Contact support for review.");
                p.BusinessCategory = category;
            }
            if (incoming.ContainsKey("specialization")) p.Specialization = incoming.Str("specialization", 80);
            if (incoming.ContainsKey("city")) p.City = incoming.Str("city", 80);
            if (incoming.ContainsKey("location")) p.Location = incoming.Str("location", 300);
            if (incoming.ContainsKey("businessPhone")) p.BusinessPhone = incoming.Str("businessPhone", 32);
            if (incoming.ContainsKey("businessEmail")) p.BusinessEmail = incoming.Str("businessEmail", 254);
            if (incoming.ContainsKey("description")) p.Description = incoming.Str("description", 2000);
            if (incoming.ContainsKey("website")) p.Website = incoming.Str("website", 300);
            if (incoming.ContainsKey("instagram")) p.Instagram = incoming.Str("instagram", 300);
        }
        // Everything else the profile pages save (images, preferences, ...) is kept as-is.
        var extra = Json.Parse(u.ProfileJson);
        var known = new HashSet<string>(["name", "firstName", "lastName", "phone", "city", "bio", "dateOfBirth", "gender", "businessName", "shopName", "businessCategory", "category", "specialization", "location", "businessPhone", "businessEmail", "description", "website", "instagram", "offerings", "registrationNumber", "yearsInBusiness"]);
        foreach (var (key, value) in incoming)
        {
            if (Protected.Contains(key) || known.Contains(key)) continue;
            extra[key] = value?.DeepClone();
        }
        u.ProfileJson = extra.ToJsonString();
    }
}

/// <summary><c>eb.users.v1</c>: own account, public provider listings, and every account for Admin.
/// Registration and sign-in go through <see cref="Controllers.Api.AccountApiController"/>, not this key.</summary>
public sealed class UsersSync(UserManager<ApplicationUser> users, NotificationService notifications) : ISyncHandler
{
    public string Key => "eb.users.v1";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        var db = ctx.Db;
        var result = new Dictionary<string, JsonObject>();
        if (ctx.IsAdmin)
        {
            var all = SyncHelpers.ReadWithPictures(db.Users.Include(u => u.ProviderProfile).AsNoTracking());
            var history = (await db.ProviderApplicationEvents.AsNoTracking().ToListAsync()).ToLookup(h => h.UserId);
            foreach (var u in all)
            {
                result[u.Id] = UserProjector.Full(u, history[u.Id]);
                // The Admin's own record is saved back whole from the profile page, so it keeps its picture.
                if (u.Id != ctx.UserId) AdminMedia.User(result[u.Id]);
            }
            return Json.ToArray(result.Values);
        }

        // Shop owners and coordinators do not consume other providers' public profiles.
        if (!ctx.Is(AppRoles.ShopOwner) && !ctx.Is(AppRoles.EventCoordinator))
        {
            var providers = SyncHelpers.ReadWithPictures(db.Users.Include(u => u.ProviderProfile).AsNoTracking()
                .Where(u => (u.AppRole == AppRoles.ShopOwner || u.AppRole == AppRoles.EventCoordinator)
                            && u.AccountApprovalStatus == "Approved" && u.AccountAccessStatus == "Active" && u.DeletedAt == null));
            foreach (var p in providers) result[p.Id] = UserProjector.Public(p);
        }

        if (ctx.User is { } me)
        {
            if (me.AppRole == AppRoles.EventCoordinator)
            {
                var customerIds = await db.Bookings.Where(b => b.ProviderId == me.Id).Select(b => b.CustomerId)
                    .Union(db.Conversations.Where(c => c.CoordinatorId == me.Id).Select(c => c.CustomerId)).ToListAsync();
                foreach (var c in await db.Users.AsNoTracking().Where(u => customerIds.Contains(u.Id)).ToListAsync())
                    result[c.Id] = UserProjector.Contact(c);
            }
            if (me.AppRole == AppRoles.Customer)
            {
                var coordinatorIds = await db.Conversations.Where(c => c.CustomerId == me.Id).Select(c => c.CoordinatorId).ToListAsync();
                foreach (var c in await db.Users.Include(u => u.ProviderProfile).AsNoTracking().Where(u => coordinatorIds.Contains(u.Id) && !result.Keys.Contains(u.Id)).ToListAsync())
                    result[c.Id] = UserProjector.Public(c);
            }
            var self = await db.Users.Include(u => u.ProviderProfile).AsNoTracking().FirstAsync(u => u.Id == me.Id);
            var events = await db.ProviderApplicationEvents.AsNoTracking().Where(h => h.UserId == me.Id).ToListAsync();
            result[me.Id] = UserProjector.Full(self, events);
        }
        return Json.ToArray(result.Values);
    }

    /// <summary>A customer's changed fields follow the rules of the profile form; unchanged older values stay accepted.</summary>
    static void RequireValidProfile(ApplicationUser me, JsonObject mine)
    {
        bool Cleared(string field, string? old) => mine.ContainsKey(field) && mine.Str(field) == null && !string.IsNullOrWhiteSpace(old);
        SyncHelpers.Require(!Cleared("name", me.Name) && !Cleared("firstName", me.FirstName) && !Cleared("lastName", me.LastName), "Please enter your first and last name.");
        var phone = mine.Str("phone");
        SyncHelpers.Require(!Cleared("phone", me.PhoneNumber) && (phone == null || phone == me.PhoneNumber || System.Text.RegularExpressions.Regex.IsMatch(phone, @"^[+\d\s()\-]{7,20}$")), "Please enter a valid phone number.");
        var birth = mine.Str("dateOfBirth");
        SyncHelpers.Require(birth == null || birth == me.DateOfBirth || DateOnly.TryParseExact(birth, "yyyy-MM-dd", out var date) && date.Year >= 1900 && date <= DateOnly.FromDateTime(DateTime.UtcNow.AddHours(3)), "Please enter a valid date of birth.");
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User is null) return;
        var db = ctx.Db;
        var byId = incoming.Objects().Where(o => o.Str("id") != null).GroupBy(o => o.Str("id")!).ToDictionary(g => g.Key, g => g.Last());

        // Own profile edits.
        if (byId.TryGetValue(ctx.User.Id, out var mine))
        {
            var me = await db.Users.Include(u => u.ProviderProfile).FirstAsync(u => u.Id == ctx.User.Id);
            var before = UserProjector.Full(me).ToJsonString();
            var email = mine.Str("email", 254);
            if (email != null && !string.Equals(email, me.Email, StringComparison.OrdinalIgnoreCase))
            {
                SyncHelpers.Require(System.Net.Mail.MailAddress.TryCreate(email, out _), "Enter a valid email address.");
                var other = await users.FindByEmailAsync(email);
                SyncHelpers.Require(other is null || other.Id == me.Id, "An active account already uses this email.");
                var changed = await users.SetEmailAsync(me, email);
                if (changed.Succeeded) changed = await users.SetUserNameAsync(me, email);
                SyncHelpers.Require(changed.Succeeded, "Enter a valid email address.");
            }
            if (ctx.Is(AppRoles.Customer)) RequireValidProfile(me, mine);
            UserProjector.ApplySelfEdits(me, mine);
            if (UserProjector.Full(me).ToJsonString() != before) db.AuditLogs.Add(new AuditLog { Type = "PROFILE_UPDATED", ActorId = me.Id, EntityType = "User", EntityId = me.Id });
        }

        if (!ctx.IsAdmin) return; // Nobody but Admin may change another account.

        var ids = byId.Keys.Where(id => id != ctx.User.Id).ToList();
        var targets = SyncHelpers.ReadWithPictures(db.Users.Include(u => u.ProviderProfile).Where(u => ids.Contains(u.Id)));
        foreach (var target in targets)
        {
            var o = byId[target.Id];
            if (target.AppRole == AppRoles.Admin) continue;
            // The note about a customer can be changed or cleared, with or without a new status.
            if (target.AppRole == AppRoles.Customer && o.ContainsKey("statusReason")) target.StatusReason = o.Str("statusReason", 500);
            var access = o.Str("accountAccessStatus");
            if (access != null && access != target.AccountAccessStatus)
            {
                SyncHelpers.Require(access is "Active" or "Suspended" or "Deleted", "Invalid account access status.");
                target.AccountAccessStatus = access;
                if (target.AppRole != AppRoles.Customer) target.StatusReason = o.Str("statusReason", 500) ?? target.StatusReason;
                if (access == "Deleted") target.DeletedAt ??= DateTime.UtcNow;
                else target.DeletedAt = null;
                db.AuditLogs.Add(new AuditLog { Type = "ACCOUNT_ACCESS_" + access.ToUpperInvariant(), ActorId = ctx.UserId, EntityType = "User", EntityId = target.Id, DataJson = target.StatusReason });
                if (target.ProviderProfile != null && access is "Suspended" or "Active")
                {
                    var decision = access == "Suspended" ? "Suspended" : "Reactivated";
                    await notifications.NotifyAsync(target.Id, target.AppRole, "PROVIDER_" + decision.ToUpperInvariant(), "Provider application " + decision.ToLowerInvariant(),
                        target.StatusReason ?? decision, target.ProviderProfile.ProviderApplicationId, $"{target.Id}:{decision}:{DateTime.UtcNow:O}");
                }
            }
            var approval = o.Str("accountApprovalStatus");
            if (approval != null && approval != target.AccountApprovalStatus && target.ProviderProfile is { } profile)
            {
                SyncHelpers.Require(approval is "Approved" or "Rejected" or "Pending", "Invalid approval status.");
                SyncHelpers.Require(target.AccountApprovalStatus == "Pending" && approval is "Approved" or "Rejected", "Only pending applications can be approved or rejected. Manage an approved store through suspension or reactivation.");
                SyncHelpers.Require(approval != "Approved" || target.AppRole != AppRoles.ShopOwner || profile.OnboardingCompleted, "The Shop Owner must submit business onboarding before approval.");
                target.AccountApprovalStatus = approval;
                target.RejectionReason = approval == "Rejected" ? o.Str("rejectionReason", 1000) : null;
                profile.ApplicationStage = approval == "Approved" ? "Approved" : approval == "Rejected" ? "Rejected" : profile.ApplicationStage;
                if (approval == "Approved") { profile.ApprovedAt = DateTime.UtcNow; profile.ApprovedById = ctx.UserId; if (target.AppRole == AppRoles.ShopOwner) ProviderProductCategories.Approve(target); }
                var entry = new ProviderApplicationEvent { UserId = target.Id, Type = approval, ActorId = ctx.UserId, Note = target.RejectionReason, ClientId = Json.NewId("application_event") };
                db.ProviderApplicationEvents.Add(entry);
                if (approval is "Approved" or "Rejected")
                    await notifications.NotifyAsync(target.Id, target.AppRole, "PROVIDER_" + approval.ToUpperInvariant(), "Provider application " + approval.ToLowerInvariant(),
                        target.RejectionReason ?? approval, profile.ProviderApplicationId, entry.ClientId!);
            }
            if (target.ProviderProfile is { } pp)
            {
                if (o.ContainsKey("listingStatus")) pp.ListingStatus = o.Str("listingStatus", 16);
                if (o.ContainsKey("adminNote")) pp.AdminNote = o.Str("adminNote", 1000);
            }
        }
    }
}
