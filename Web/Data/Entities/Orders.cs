using System.ComponentModel.DataAnnotations;

namespace EventBox.Web.Data.Entities;

/// <summary>Customer order (front-end key <c>eb.orders</c>). Orders are never deleted; cancellation is a status.</summary>
public class Order
{
    public long Id { get; set; }
    /// <summary>Front-end id ("ord_...").</summary>
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    [MaxLength(32)] public string OrderNumber { get; set; } = string.Empty;
    /// <summary>Idempotency key sent by checkout (requestId).</summary>
    [MaxLength(100)] public string? RequestId { get; set; }
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    [MaxLength(24)] public string Status { get; set; } = "Pending";
    [MaxLength(40)] public string PaymentMethod { get; set; } = "Cash on Delivery";
    [MaxLength(16)] public string PaymentStatus { get; set; } = "Unpaid";
    [MaxLength(160)] public string DeliveryName { get; set; } = string.Empty;
    [MaxLength(32)] public string DeliveryPhone { get; set; } = string.Empty;
    [MaxLength(254)] public string? DeliveryEmail { get; set; }
    [MaxLength(80)] public string DeliveryCity { get; set; } = string.Empty;
    [MaxLength(500)] public string DeliveryAddress { get; set; } = string.Empty;
    [MaxLength(1000)] public string? DeliveryNotes { get; set; }
    /// <summary>Other delivery fields the checkout form sends (date, time, gift message ...).</summary>
    public string? DeliveryJson { get; set; }
    public decimal Subtotal { get; set; }
    public decimal DeliveryFee { get; set; }
    public decimal Total { get; set; }
    [MaxLength(1000)] public string? CancellationReason { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<OrderFulfillment> Fulfillments { get; set; } = [];
    public ICollection<OrderItem> Items { get; set; } = [];
    public ICollection<OrderStatusHistory> History { get; set; } = [];
}

/// <summary>The part of an order one shop fulfils. A Shop Owner only ever sees its own fulfilment.</summary>
public class OrderFulfillment
{
    public long Id { get; set; }
    public long OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public string ShopOwnerId { get; set; } = string.Empty;
    public ApplicationUser ShopOwner { get; set; } = null!;
    [MaxLength(160)] public string StoreName { get; set; } = string.Empty;
    [MaxLength(24)] public string Status { get; set; } = "Pending";
    [MaxLength(80)] public string? TrackingNumber { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<OrderItem> Items { get; set; } = [];
    public ICollection<OrderStatusHistory> History { get; set; } = [];
}

public class OrderItem
{
    public long Id { get; set; }
    public long OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public long FulfillmentId { get; set; }
    public OrderFulfillment Fulfillment { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int? VariantId { get; set; }
    public ProductVariant? Variant { get; set; }
    /// <summary>Snapshot of the product at order time.</summary>
    [MaxLength(180)] public string ProductName { get; set; } = string.Empty;
    [MaxLength(80)] public string? Sku { get; set; }
    [MaxLength(24)] public string? CategoryName { get; set; }
    public string? ImageUrl { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public string? OptionsJson { get; set; }
    public string? CustomizationJson { get; set; }
    /// <summary>True once the reserved stock was returned after a rejection or cancellation.</summary>
    public bool StockRestored { get; set; }
}

/// <summary>Order and fulfilment status history. Append-only. Rows without a fulfilment are order-level entries.</summary>
public class OrderStatusHistory
{
    public long Id { get; set; }
    public long OrderId { get; set; }
    public Order Order { get; set; } = null!;
    public long? FulfillmentId { get; set; }
    public OrderFulfillment? Fulfillment { get; set; }
    [MaxLength(24)] public string Status { get; set; } = string.Empty;
    public string? ActorId { get; set; }
    [MaxLength(1000)] public string? Reason { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
