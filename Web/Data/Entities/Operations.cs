using System.ComponentModel.DataAnnotations;

namespace EventBox.Web.Data.Entities;

/// <summary>Discount code. OwnerId null = platform coupon (Admin, key adminCoupons); otherwise a Shop Owner's coupon (shopOwnerCoupons).</summary>
public class Coupon
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string? OwnerId { get; set; }
    public ApplicationUser? Owner { get; set; }
    [MaxLength(40)] public string Code { get; set; } = string.Empty;
    [MaxLength(120)] public string? Name { get; set; }
    /// <summary>Percentage or Fixed.</summary>
    [MaxLength(16)] public string Type { get; set; } = "Percentage";
    public decimal Value { get; set; }
    [MaxLength(24)] public string? TargetType { get; set; }
    [MaxLength(160)] public string? TargetName { get; set; }
    public decimal? MinimumOrder { get; set; }
    public int? UsageLimit { get; set; }
    public int UsedCount { get; set; }
    public int? PerCustomerLimit { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Active";
    [MaxLength(500)] public string? Description { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Promotion / sale. OwnerId null = platform (adminPromotions); otherwise the shop's (shopOwnerPromotions).</summary>
public class Promotion
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string? OwnerId { get; set; }
    public ApplicationUser? Owner { get; set; }
    [MaxLength(120)] public string Name { get; set; } = string.Empty;
    [MaxLength(16)] public string Type { get; set; } = "Percentage";
    public decimal Value { get; set; }
    [MaxLength(24)] public string? TargetType { get; set; }
    [MaxLength(160)] public string? TargetName { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int? UsageLimit { get; set; }
    public int UsedCount { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Active";
    [MaxLength(500)] public string? Description { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Customer complaint handled by Admin (adminComplaints).</summary>
public class Complaint
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string? CustomerId { get; set; }
    public ApplicationUser? Customer { get; set; }
    [MaxLength(160)] public string? CustomerName { get; set; }
    [MaxLength(24)] public string Type { get; set; } = "General";
    [MaxLength(64)] public string? ReferenceId { get; set; }
    public string? ProviderId { get; set; }
    public ApplicationUser? Provider { get; set; }
    [MaxLength(160)] public string? ProviderName { get; set; }
    [MaxLength(180)] public string Subject { get; set; } = string.Empty;
    [MaxLength(4000)] public string Message { get; set; } = string.Empty;
    [MaxLength(12)] public string Priority { get; set; } = "Medium";
    [MaxLength(16)] public string Status { get; set; } = "Open";
    [MaxLength(2000)] public string? ResolutionNote { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Return or refund request (adminReturnsRefunds, shopOwnerReturnsRefunds).</summary>
public class ReturnRequest
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public long? OrderId { get; set; }
    public Order? Order { get; set; }
    [MaxLength(64)] public string? OrderReference { get; set; }
    public string? ShopOwnerId { get; set; }
    public ApplicationUser? ShopOwner { get; set; }
    public string? CustomerId { get; set; }
    public ApplicationUser? Customer { get; set; }
    [MaxLength(160)] public string? CustomerName { get; set; }
    [MaxLength(40)] public string? Phone { get; set; }
    [MaxLength(64)] public string? ProductReference { get; set; }
    [MaxLength(180)] public string? ProductName { get; set; }
    [MaxLength(24)] public string Type { get; set; } = "Return";
    [MaxLength(1000)] public string? Reason { get; set; }
    public decimal? RequestedAmount { get; set; }
    public decimal? RefundAmount { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Pending";
    [MaxLength(1000)] public string? AdminNote { get; set; }
    [MaxLength(1000)] public string? ShopNote { get; set; }
    public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Money paid out to a provider (adminPayouts, shopPayouts).</summary>
public class Payout
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string ProviderId { get; set; } = string.Empty;
    public ApplicationUser Provider { get; set; } = null!;
    public decimal GrossAmount { get; set; }
    public decimal CommissionRate { get; set; }
    public decimal CommissionAmount { get; set; }
    public decimal NetAmount { get; set; }
    [MaxLength(3)] public string Currency { get; set; } = "JOD";
    [MaxLength(40)] public string? Method { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Pending";
    [MaxLength(100)] public string? Reference { get; set; }
    [MaxLength(1000)] public string? Note { get; set; }
    [MaxLength(1000)] public string? AdminNote { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ProcessedAt { get; set; }
}

/// <summary>Admin role (adminRoles) with its permissions in a child table.</summary>
public class AdminRole
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    [MaxLength(80)] public string Name { get; set; } = string.Empty;
    [MaxLength(300)] public string? Description { get; set; }
    [MaxLength(24)] public string AccessLevel { get; set; } = "Limited";
    public bool SystemRole { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<AdminRolePermission> Permissions { get; set; } = [];
}

public class AdminRolePermission
{
    public long Id { get; set; }
    public long RoleId { get; set; }
    public AdminRole Role { get; set; } = null!;
    [MaxLength(60)] public string Permission { get; set; } = string.Empty;
}

/// <summary>One platform setting or content field: Section ("general", "business", "content.hero", ...) + Key, with a typed value.</summary>
public class PlatformSetting
{
    public long Id { get; set; }
    [MaxLength(40)] public string Section { get; set; } = string.Empty;
    [MaxLength(60)] public string Key { get; set; } = string.Empty;
    /// <summary>String, Number or Boolean.</summary>
    [MaxLength(8)] public string Kind { get; set; } = "String";
    [MaxLength(4000)] public string? Value { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Home page section managed in Admin content (adminContent.homepageSections).</summary>
public class HomepageSection
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    [MaxLength(80)] public string Name { get; set; } = string.Empty;
    [MaxLength(160)] public string? Heading { get; set; }
    [MaxLength(600)] public string? Description { get; set; }
    public bool Visible { get; set; } = true;
    public int SortOrder { get; set; }
}

/// <summary>FAQ entry managed in Admin content (adminContent.faq).</summary>
public class FaqItem
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    [MaxLength(300)] public string Question { get; set; } = string.Empty;
    [MaxLength(2000)] public string Answer { get; set; } = string.Empty;
    public bool Published { get; set; } = true;
    public int SortOrder { get; set; }
}

/// <summary>Shop Owner service package (shopOwnerServicePackages) with its features in a child table.</summary>
public class ServicePackage
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string OwnerId { get; set; } = string.Empty;
    public ApplicationUser Owner { get; set; } = null!;
    [MaxLength(120)] public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    [MaxLength(1000)] public string? Description { get; set; }
    [MaxLength(16)] public string Status { get; set; } = "Active";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<ServicePackageFeature> Features { get; set; } = [];
}

public class ServicePackageFeature
{
    public long Id { get; set; }
    public long PackageId { get; set; }
    public ServicePackage Package { get; set; } = null!;
    [MaxLength(160)] public string Text { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

/// <summary>Support request from a provider to the platform (shopSupportTickets, shopOwnerContactRequests, adminHelpTickets).</summary>
public class SupportTicket
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    /// <summary>Which page created it: Support, Contact or Help.</summary>
    [MaxLength(16)] public string Channel { get; set; } = "Support";
    public string? RequesterId { get; set; }
    public ApplicationUser? Requester { get; set; }
    [MaxLength(160)] public string? Name { get; set; }
    [MaxLength(256)] public string? Email { get; set; }
    [MaxLength(40)] public string? Category { get; set; }
    [MaxLength(12)] public string Priority { get; set; } = "Medium";
    [MaxLength(180)] public string Subject { get; set; } = string.Empty;
    [MaxLength(4000)] public string Message { get; set; } = string.Empty;
    [MaxLength(16)] public string Status { get; set; } = "Open";
    [MaxLength(2000)] public string? AdminResponse { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Per-user preference (shopOwnerSettings, customerSettings) as typed key/value rows.</summary>
public class UserSetting
{
    public long Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public ApplicationUser User { get; set; } = null!;
    [MaxLength(60)] public string Key { get; set; } = string.Empty;
    [MaxLength(8)] public string Kind { get; set; } = "String";
    [MaxLength(400)] public string? Value { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>Direct conversation. Kind "CustomerShop": a customer (Requester) with a shop (ShopOwner).
/// Kind "Support": a customer or provider (Requester) with the platform Admin team (ShopOwnerId null).</summary>
public class MessageThread
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    [MaxLength(16)] public string Kind { get; set; } = "CustomerShop";
    public string RequesterId { get; set; } = string.Empty;
    public ApplicationUser Requester { get; set; } = null!;
    public string? ShopOwnerId { get; set; }
    public ApplicationUser? ShopOwner { get; set; }
    [MaxLength(180)] public string? Subject { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastMessageAt { get; set; } = DateTime.UtcNow;
    /// <summary>When the requester / the other side (shop or Admin) last opened the thread; unread = newer messages from the other party.</summary>
    public DateTime? RequesterReadAt { get; set; }
    public DateTime? OtherReadAt { get; set; }
    public ICollection<ThreadMessage> Messages { get; set; } = [];
}

public class ThreadMessage
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public long ThreadId { get; set; }
    public MessageThread Thread { get; set; } = null!;
    public string SenderId { get; set; } = string.Empty;
    public ApplicationUser Sender { get; set; } = null!;
    /// <summary>Requester or Other (shop / Admin).</summary>
    [MaxLength(12)] public string Side { get; set; } = "Requester";
    [MaxLength(4000)] public string Body { get; set; } = string.Empty;
    public string? AttachmentJson { get; set; }
    public DateTime SentAt { get; set; } = DateTime.UtcNow;
}
