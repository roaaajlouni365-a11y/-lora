using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Identity;

namespace EventBox.Web.Data.Entities;

/// <summary>
/// Account record. Field names follow the existing front-end user record in
/// <c>eb.users.v1</c> (js/eventbox-core.js). Passwords are stored only as Identity hashes.
/// Id keeps the front-end "usr_..." string format so existing pages can keep using it.
/// </summary>
public class ApplicationUser : IdentityUser
{
    /// <summary>Role name used by the UI: Customer, ShopOwner, EventCoordinator or Admin.</summary>
    [MaxLength(24)] public string AppRole { get; set; } = AppRoles.Customer;
    [MaxLength(160)] public string Name { get; set; } = string.Empty;
    [MaxLength(80)] public string? FirstName { get; set; }
    [MaxLength(80)] public string? LastName { get; set; }
    [MaxLength(80)] public string? City { get; set; }
    [MaxLength(1200)] public string? Bio { get; set; }
    [MaxLength(10)] public string? DateOfBirth { get; set; }
    [MaxLength(24)] public string? Gender { get; set; }

    /// <summary>Approved, Pending, PendingAdminApproval or Rejected (provider applications).</summary>
    [MaxLength(24)] public string AccountApprovalStatus { get; set; } = "Approved";
    /// <summary>Active, Suspended or Deleted.</summary>
    [MaxLength(16)] public string AccountAccessStatus { get; set; } = "Active";
    [MaxLength(16)] public string SubscriptionStatus { get; set; } = "NotRequired";
    public DateTime? SubscriptionExpiresAt { get; set; }
    [MaxLength(16)] public string PasswordOnboardingStatus { get; set; } = "Complete";
    [MaxLength(500)] public string? StatusReason { get; set; }
    [MaxLength(1000)] public string? RejectionReason { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    /// <summary>Soft delete only. Accounts are never physically removed.</summary>
    public DateTime? DeletedAt { get; set; }

    /// <summary>
    /// Other profile fields the pages already save (profile image, preferences, ...)
    /// kept verbatim as JSON so the UI output stays the same. Never contains passwords.
    /// </summary>
    public string? ProfileJson { get; set; }

    public ProviderProfile? ProviderProfile { get; set; }
}

public static class AppRoles
{
    public const string Customer = "Customer";
    public const string ShopOwner = "ShopOwner";
    public const string EventCoordinator = "EventCoordinator";
    public const string Admin = "Admin";
    public static readonly string[] All = [Customer, ShopOwner, EventCoordinator, Admin];
}

/// <summary>Business profile of a Shop Owner or Event Coordinator (one per provider account).</summary>
public class ProviderProfile
{
    [Key] public string UserId { get; set; } = string.Empty;
    public ApplicationUser User { get; set; } = null!;

    /// <summary>Business subtype. Appointment providers share the EventCoordinator account role.</summary>
    [MaxLength(24)] public string ProviderType { get; set; } = AppRoles.ShopOwner;
    /// <summary>Front-end providerId ("provider_..." or "coord_...").</summary>
    [MaxLength(64)] public string ProviderKey { get; set; } = string.Empty;
    [MaxLength(64)] public string? ProviderApplicationId { get; set; }
    [MaxLength(160)] public string BusinessName { get; set; } = string.Empty;
    [MaxLength(80)] public string? BusinessCategory { get; set; }
    [MaxLength(80)] public string? Specialization { get; set; }
    [MaxLength(80)] public string? City { get; set; }
    [MaxLength(300)] public string? Location { get; set; }
    [MaxLength(32)] public string? BusinessPhone { get; set; }
    [MaxLength(254)] public string? BusinessEmail { get; set; }
    [MaxLength(2000)] public string? Description { get; set; }
    [MaxLength(80)] public string? RegistrationNumber { get; set; }
    [MaxLength(40)] public string? YearsInBusiness { get; set; }
    [MaxLength(300)] public string? Website { get; set; }
    [MaxLength(300)] public string? Instagram { get; set; }
    public string? OfferingsJson { get; set; }
    [MaxLength(40)] public string? ApplicationStage { get; set; }
    public bool OnboardingCompleted { get; set; }
    /// <summary>Coordinators can pause new booking requests.</summary>
    public bool AcceptBookings { get; set; } = true;
    public DateTime? ApplicationSubmittedAt { get; set; }
    [MaxLength(16)] public string? ListingStatus { get; set; }
    public string? ApprovedById { get; set; }
    public DateTime? ApprovedAt { get; set; }
    [MaxLength(1000)] public string? AdminNote { get; set; }
}

/// <summary>Provider application history (front-end applicationHistory entries). Append-only.</summary>
public class ProviderApplicationEvent
{
    public long Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public ApplicationUser User { get; set; } = null!;
    [MaxLength(64)] public string? ClientId { get; set; }
    [MaxLength(40)] public string Type { get; set; } = string.Empty;
    public string? ActorId { get; set; }
    [MaxLength(1000)] public string? Note { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

/// <summary>Audit trail (front-end eb.audit.v1). Append-only.</summary>
public class AuditLog
{
    public long Id { get; set; }
    [MaxLength(40)] public string Type { get; set; } = string.Empty;
    public string? ActorId { get; set; }
    [MaxLength(80)] public string? EntityType { get; set; }
    [MaxLength(80)] public string? EntityId { get; set; }
    public string? DataJson { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
