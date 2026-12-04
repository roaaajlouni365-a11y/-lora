using System.ComponentModel.DataAnnotations;

namespace EventBox.Web.Data.Entities;

/// <summary>
/// Page data that used to live only in browser storage (reviews, feedback, settings, coupons and similar).
/// Each row is either a whole saved value (a document, scoped to one user or shared) or one item of a shared
/// list that several users write to. Access rules live in <c>Services/Sync/ClientStore.cs</c>.
/// </summary>
public class ClientRecord
{
    public long Id { get; set; }
    /// <summary>The original storage key, e.g. "reviews" or "shopOwnerCoupons".</summary>
    [MaxLength(100)] public string Key { get; set; } = string.Empty;
    /// <summary>"user:{id}" for a per-user document, "global" for a shared document, "item" for a list item.</summary>
    [MaxLength(470)] public string Scope { get; set; } = string.Empty;
    /// <summary>The item id inside a shared list; empty for documents.</summary>
    [MaxLength(100)] public string ItemId { get; set; } = string.Empty;
    /// <summary>Who created the row (null for an anonymous contact message).</summary>
    [MaxLength(450)] public string? OwnerUserId { get; set; }
    public string Json { get; set; } = "null";
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
