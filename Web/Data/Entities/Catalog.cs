using System.ComponentModel.DataAnnotations;

namespace EventBox.Web.Data.Entities;

/// <summary>Product categories. The approved list is Gifts, Cakes, Chocolate and Flowers (Share/eventbox-categories.js).</summary>
public class Category
{
    public int Id { get; set; }
    [MaxLength(24)] public string Name { get; set; } = string.Empty;
    [MaxLength(200)] public string? Description { get; set; }
    [MaxLength(40)] public string? Icon { get; set; }
    public ICollection<Product> Products { get; set; } = [];
}

/// <summary>Shop Owner product (front-end key <c>shopProducts</c>).</summary>
public class Product
{
    public int Id { get; set; }
    /// <summary>Front-end product id ("prd_..."). Unique.</summary>
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public string ShopOwnerId { get; set; } = string.Empty;
    public ApplicationUser ShopOwner { get; set; } = null!;
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;
    [MaxLength(180)] public string Name { get; set; } = string.Empty;
    [MaxLength(80)] public string? Sku { get; set; }
    [MaxLength(4000)] public string? Description { get; set; }
    public decimal Price { get; set; }
    public decimal? DiscountPrice { get; set; }
    public int StockQuantity { get; set; }
    public int? LowStockLimit { get; set; }
    /// <summary>Active, Draft, Hidden, Archived ... as used by the pages. Archive instead of delete.</summary>
    [MaxLength(16)] public string Status { get; set; } = "Active";
    /// <summary>Main image URL or data URL as saved by the product editor.</summary>
    public string? ImageUrl { get; set; }
    [MaxLength(1000)] public string? AdminNote { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ArchivedAt { get; set; }
    /// <summary>The complete front-end record, so fields the editor saves (tabs, options, ...) round-trip unchanged.
    /// Authoritative columns above always override the matching JSON properties.</summary>
    public string? ClientJson { get; set; }

    public ICollection<ProductVariant> Variants { get; set; } = [];
    public ICollection<ProductImage> Images { get; set; } = [];
    public ICollection<InventoryMovement> InventoryMovements { get; set; } = [];
}

public class ProductVariant
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    [MaxLength(120)] public string Name { get; set; } = string.Empty;
    public decimal? Price { get; set; }
    public int StockQuantity { get; set; }
    public bool Available { get; set; } = true;
}

/// <summary>Semantic-search vector for one product (one row per product). Derived data only: it is rebuilt from the
/// product's own text whenever that text (<see cref="ContentHash"/>) or the embedding model/version changes, and it is
/// removed together with its product. Nothing in the marketplace reads it except semantic search.</summary>
public class ProductEmbedding
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    /// <summary>Ollama model name, e.g. "bge-m3".</summary>
    [MaxLength(80)] public string Model { get; set; } = string.Empty;
    /// <summary>Model digest/version reported by Ollama, so a changed model triggers regeneration.</summary>
    [MaxLength(80)] public string ModelVersion { get; set; } = string.Empty;
    /// <summary>SHA-256 (hex) of the exact text that was embedded.</summary>
    [MaxLength(64)] public string ContentHash { get; set; } = string.Empty;
    public int Dimensions { get; set; }
    /// <summary>Float32 vector, little-endian, L2-normalised.</summary>
    public byte[] Vector { get; set; } = [];
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class ProductImage
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public string Url { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

/// <summary>Stock adjustment history (front-end <c>eb.inventoryMovements</c>). Append-only, never deleted.</summary>
public class InventoryMovement
{
    public long Id { get; set; }
    [MaxLength(64)] public string ClientId { get; set; } = string.Empty;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int? VariantId { get; set; }
    public ProductVariant? Variant { get; set; }
    public string ActorUserId { get; set; } = string.Empty;
    public ApplicationUser ActorUser { get; set; } = null!;
    public long? OrderId { get; set; }
    public Order? Order { get; set; }
    public int QuantityDelta { get; set; }
    public int PreviousStock { get; set; }
    public int NewStock { get; set; }
    [MaxLength(120)] public string Reason { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class CartItem
{
    public long Id { get; set; }
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int? VariantId { get; set; }
    public ProductVariant? Variant { get; set; }
    public int Quantity { get; set; }
    public string? OptionsJson { get; set; }
    public string? CustomizationJson { get; set; }
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;
    /// <summary>The cart line as the page saved it (display fields); price and stock are always re-read from Product.</summary>
    public string? ClientJson { get; set; }
}

public class WishlistItem
{
    public long Id { get; set; }
    public string CustomerId { get; set; } = string.Empty;
    public ApplicationUser Customer { get; set; } = null!;
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public int Quantity { get; set; } = 1;
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;
}
