using System.ComponentModel.DataAnnotations;

namespace EventBox.Web.Data.Entities;

/// <summary>Event Coordinator service (front-end keys <c>eventCoordinatorServices</c> / <c>shopServices</c>).</summary>
public class CoordinatorService
{
    public int Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string ProviderId { get; set; } = string.Empty;
    public ApplicationUser Provider { get; set; } = null!;
    [MaxLength(180)] public string Name { get; set; } = string.Empty;
    [MaxLength(80)] public string? Category { get; set; }
    [MaxLength(4000)] public string? Description { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Active";
    /// <summary>Fixed or Custom. Coordinator services are quoted (Custom), so Price may be null.</summary>
    [MaxLength(16)] public string PriceType { get; set; } = "Custom";
    public decimal? Price { get; set; }
    public int? DurationMinutes { get; set; }
    [MaxLength(300)] public string? Location { get; set; }
    [MaxLength(80)] public string? City { get; set; }
    public int? MaxBookingsPerDay { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ArchivedAt { get; set; }
    public string? ClientJson { get; set; }
}

/// <summary>Coordinator availability rule (weekly day or blocked date).</summary>
public class ProviderAvailability
{
    public long Id { get; set; }
    public string ProviderId { get; set; } = string.Empty;
    public ApplicationUser Provider { get; set; } = null!;
    [MaxLength(16)] public string RuleType { get; set; } = "Weekly";
    public byte? DayOfWeek { get; set; }
    [MaxLength(10)] public string? BlockedDate { get; set; }
    [MaxLength(5)] public string? StartTime { get; set; }
    [MaxLength(5)] public string? EndTime { get; set; }
    public bool IsEnabled { get; set; } = true;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Customer booking of a coordinator service (front-end key <c>eb.bookings</c>).</summary>
public class Booking
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    [MaxLength(32)] public string BookingNumber { get; set; } = string.Empty;
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    public string ProviderId { get; set; } = string.Empty;
    public ApplicationUser Provider { get; set; } = null!;
    public int ServiceId { get; set; }
    public CoordinatorService Service { get; set; } = null!;
    public DateTime StartAt { get; set; }
    public DateTime? EndAt { get; set; }
    [MaxLength(300)] public string? Location { get; set; }
    [MaxLength(2000)] public string? Notes { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Pending";
    [MaxLength(16)] public string PaymentStatus { get; set; } = "Unpaid";
    [MaxLength(16)] public string PriceType { get; set; } = "Custom";
    public decimal? Price { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? ClientJson { get; set; }
    public ICollection<BookingStatusHistory> History { get; set; } = [];
}

public class BookingStatusHistory
{
    public long Id { get; set; }
    public long BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    [MaxLength(16)] public string Status { get; set; } = string.Empty;
    public string? ActorId { get; set; }
    [MaxLength(1000)] public string? Reason { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

/// <summary>Customer &lt;-&gt; coordinator conversation (front-end key <c>eb.coordinatorMessages</c> grouped by pair).</summary>
public class Conversation
{
    public long Id { get; set; }
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    public string CoordinatorId { get; set; } = string.Empty;
    public ApplicationUser Coordinator { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastMessageAt { get; set; }
    public ICollection<Message> Messages { get; set; } = [];
}

public class Message
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public long ConversationId { get; set; }
    public Conversation Conversation { get; set; } = null!;
    public string SenderId { get; set; } = string.Empty;
    public ApplicationUser Sender { get; set; } = null!;
    [MaxLength(4000)] public string Body { get; set; } = string.Empty;
    /// <summary>Attachment / Zoom invitation details as saved by the page.</summary>
    public string? AttachmentJson { get; set; }
    public bool ReadByCustomer { get; set; }
    public bool ReadByCoordinator { get; set; }
    public DateTime SentAt { get; set; } = DateTime.UtcNow;
    public string? ClientJson { get; set; }
}
