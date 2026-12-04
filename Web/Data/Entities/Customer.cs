using System.ComponentModel.DataAnnotations;

namespace EventBox.Web.Data.Entities;

/// <summary>Gift recipient saved by a customer (front-end key <c>customerRecipients</c>).</summary>
public class Recipient
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    [MaxLength(160)] public string FullName { get; set; } = string.Empty;
    [MaxLength(80)] public string? Relationship { get; set; }
    [MaxLength(10)] public string? Birthday { get; set; }
    [MaxLength(24)] public string? Gender { get; set; }
    public int? Age { get; set; }
    public string? InterestsJson { get; set; }
    [MaxLength(2000)] public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    /// <summary>Soft delete: the page's delete action hides the record but keeps it for history.</summary>
    public DateTime? DeletedAt { get; set; }
    public string? ClientJson { get; set; }
    public ICollection<Reminder> Reminders { get; set; } = [];
}

/// <summary>
/// Occasion reminder (front-end key <c>customerReminders</c>). The pages store the occasion
/// (birthday, anniversary, ...) and its date on the reminder itself, so there is no separate
/// Occasion table. The optional gift plan is stored, but an automatic annual gift is only
/// "ready" when it has a delivery address, a saved payment method and the customer's consent;
/// the server does not place automatic orders (see docs).
/// </summary>
public class Reminder
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    public long? RecipientId { get; set; }
    public Recipient? Recipient { get; set; }
    [MaxLength(160)] public string? RecipientName { get; set; }
    [MaxLength(100)] public string Occasion { get; set; } = string.Empty;
    [MaxLength(10)] public string OccasionDate { get; set; } = string.Empty;
    public decimal? Budget { get; set; }
    public bool RepeatYearly { get; set; }
    /// <summary>Comma separated subset of 30,14,7,1.</summary>
    [MaxLength(40)] public string ReminderDays { get; set; } = string.Empty;
    [MaxLength(2000)] public string? Notes { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Active";

    public bool GiftPlanEnabled { get; set; }
    public int? GiftProductId { get; set; }
    public Product? GiftProduct { get; set; }
    [MaxLength(64)] public string? GiftVariantClientId { get; set; }
    /// <summary>Reminder or Automatic.</summary>
    [MaxLength(16)] public string GiftDeliveryMode { get; set; } = "Reminder";
    [MaxLength(500)] public string? GiftDeliveryAddress { get; set; }
    [MaxLength(24)] public string? GiftDeliveryTiming { get; set; }
    public long? GiftPaymentMethodId { get; set; }
    public PaymentMethod? GiftPaymentMethod { get; set; }
    public bool AutomaticGiftConsent { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }
    public string? ClientJson { get; set; }
}

/// <summary>Saved payment method. Only a provider token and display data, never a full card number or CVV.</summary>
public class PaymentMethod
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    [MaxLength(240)] public string? ProviderToken { get; set; }
    [MaxLength(40)] public string Brand { get; set; } = string.Empty;
    [MaxLength(4)] public string LastFour { get; set; } = string.Empty;
    public byte? ExpiryMonth { get; set; }
    public short? ExpiryYear { get; set; }
    public bool IsDefault { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? DeletedAt { get; set; }
}

/// <summary>In-app notification (front-end key <c>eb.notifications.v1</c>).</summary>
public class Notification
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string RecipientId { get; set; } = string.Empty;
    public ApplicationUser Recipient { get; set; } = null!;
    [MaxLength(24)] public string RecipientRole { get; set; } = string.Empty;
    [MaxLength(40)] public string Type { get; set; } = string.Empty;
    [MaxLength(180)] public string Title { get; set; } = string.Empty;
    [MaxLength(1000)] public string Message { get; set; } = string.Empty;
    [MaxLength(80)] public string? RelatedEntityId { get; set; }
    /// <summary>De-duplication key (eventKey) so the same event never notifies twice.</summary>
    [MaxLength(200)] public string? EventKey { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReadAt { get; set; }
    public DateTime? DismissedAt { get; set; }
}

/// <summary>Product / service / provider review with Admin moderation status.</summary>
public class Review
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    public string? ProviderId { get; set; }
    public ApplicationUser? Provider { get; set; }
    public int? ProductId { get; set; }
    public Product? Product { get; set; }
    public long? OrderId { get; set; }
    public Order? Order { get; set; }
    public long? BookingId { get; set; }
    public Booking? Booking { get; set; }
    /// <summary>Product, Service or Provider.</summary>
    [MaxLength(16)] public string TargetType { get; set; } = "Product";
    [MaxLength(180)] public string? TargetName { get; set; }
    public int? ServiceId { get; set; }
    public CoordinatorService? Service { get; set; }
    public byte Rating { get; set; }
    [MaxLength(180)] public string? Title { get; set; }
    [MaxLength(1000)] public string? AdminNote { get; set; }
    [MaxLength(2000)] public string? Comment { get; set; }
    [MaxLength(2000)] public string? ProviderReply { get; set; }
    /// <summary>Pending, Approved, Hidden ... (moderation).</summary>
    [MaxLength(16)] public string Status { get; set; } = "Pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Customer feedback to the platform (front-end key <c>customerFeedback</c>).</summary>
public class CustomerFeedback
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    [MaxLength(40)] public string Type { get; set; } = "General";
    [MaxLength(180)] public string Subject { get; set; } = string.Empty;
    [MaxLength(4000)] public string Message { get; set; } = string.Empty;
    public byte? Rating { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "New";
    [MaxLength(2000)] public string? AdminResponse { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Contact-us message (front-end key <c>contactMessages</c>). Visitors may send one without an account.</summary>
public class ContactMessage
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string? UserId { get; set; }
    public ApplicationUser? User { get; set; }
    [MaxLength(120)] public string FullName { get; set; } = string.Empty;
    [MaxLength(254)] public string Email { get; set; } = string.Empty;
    [MaxLength(32)] public string? Phone { get; set; }
    [MaxLength(60)] public string? InquiryType { get; set; }
    [MaxLength(4000)] public string Message { get; set; } = string.Empty;
    [MaxLength(16)] public string Status { get; set; } = "New";
    [MaxLength(180)] public string? Subject { get; set; }
    [MaxLength(2000)] public string? AdminReply { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>"Rate your delivered item" prompt the customer dismissed (front-end key <c>deliveryReviewPrompts</c>).</summary>
public class ReviewPromptDismissal
{
    public long Id { get; set; }
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    public long? OrderId { get; set; }
    public Order? Order { get; set; }
    public int? ProductId { get; set; }
    public Product? Product { get; set; }
    /// <summary>The page's prompt id (customer:order:product).</summary>
    [MaxLength(240)] public string PromptKey { get; set; } = string.Empty;
    public DateTime DismissedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>One AI gift recommendation request of a customer: the preferences and the validated result
/// (product ids, scores and reasons only; product details are always re-read from Products).</summary>
public class GiftRecommendationRun
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    [MaxLength(4000)] public string PreferencesJson { get; set; } = "{}";
    public string ResultJson { get; set; } = "{}";
    /// <summary>AI (Ollama ranked) or Database (rule-based fallback, labelled non-AI).</summary>
    [MaxLength(16)] public string Source { get; set; } = "AI";
    [MaxLength(80)] public string? Model { get; set; }
    public int CandidateCount { get; set; }
    public int DurationMs { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
