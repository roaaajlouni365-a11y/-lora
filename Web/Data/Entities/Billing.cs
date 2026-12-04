using System.ComponentModel.DataAnnotations;

namespace EventBox.Web.Data.Entities;

/// <summary>Subscription plan offered to providers or customers. No plans are seeded (see docs).</summary>
public class SubscriptionPlan
{
    [Key, MaxLength(40)] public string PlanKey { get; set; } = string.Empty;
    /// <summary>Provider or Customer.</summary>
    [MaxLength(16)] public string Audience { get; set; } = "Provider";
    [MaxLength(100)] public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    [MaxLength(3)] public string Currency { get; set; } = "JOD";
    public short DurationDays { get; set; }
    [MaxLength(300)] public string? Description { get; set; }
    public int SortOrder { get; set; }
    [MaxLength(12)] public string Status { get; set; } = "Active";
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<SubscriptionPlanFeature> Features { get; set; } = [];
}

/// <summary>One benefit line of a plan (replaces the old JSON list).</summary>
public class SubscriptionPlanFeature
{
    public long Id { get; set; }
    [MaxLength(40)] public string PlanKey { get; set; } = string.Empty;
    public SubscriptionPlan Plan { get; set; } = null!;
    [MaxLength(160)] public string Text { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

public class ProviderSubscription
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string ProviderId { get; set; } = string.Empty;
    public ApplicationUser Provider { get; set; } = null!;
    [MaxLength(40)] public string PlanKey { get; set; } = string.Empty;
    public SubscriptionPlan Plan { get; set; } = null!;
    public decimal Amount { get; set; }
    public DateTime StartsAt { get; set; }
    public DateTime? EndsAt { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Pending";
    public bool AutoRenew { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class CustomerSubscription
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    [MaxLength(40)] public string PlanKey { get; set; } = string.Empty;
    public SubscriptionPlan Plan { get; set; } = null!;
    public decimal Price { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Pending";
    [MaxLength(16)] public string PaymentStatus { get; set; } = "Unpaid";
    public bool AutoRenew { get; set; }
    public DateTime? StartsAt { get; set; }
    public DateTime? EndsAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Payment record. Exactly one of Order / Booking / ProviderSubscription / CustomerSubscription is set.
/// No real payment gateway is connected; the existing pages only record demo outcomes.</summary>
public class Payment
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string PayerUserId { get; set; } = string.Empty;
    public ApplicationUser PayerUser { get; set; } = null!;
    public long? OrderId { get; set; }
    public Order? Order { get; set; }
    public long? BookingId { get; set; }
    public Booking? Booking { get; set; }
    public long? ProviderSubscriptionId { get; set; }
    public ProviderSubscription? ProviderSubscription { get; set; }
    public long? CustomerSubscriptionId { get; set; }
    public CustomerSubscription? CustomerSubscription { get; set; }
    public long? PaymentMethodId { get; set; }
    public PaymentMethod? PaymentMethod { get; set; }
    public decimal Amount { get; set; }
    [MaxLength(3)] public string Currency { get; set; } = "JOD";
    [MaxLength(40)] public string Method { get; set; } = string.Empty;
    [MaxLength(16)] public string Status { get; set; } = "Pending";
    [MaxLength(100)] public string? TransactionReference { get; set; }
    [MaxLength(100)] public string? RequestKey { get; set; }
    /// <summary>Gateway name (Stripe) and its payment id (PaymentIntent), used for refunds.</summary>
    [MaxLength(24)] public string? Provider { get; set; }
    [MaxLength(100)] public string? ProviderPaymentId { get; set; }
    [MaxLength(400)] public string? FailureReason { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
