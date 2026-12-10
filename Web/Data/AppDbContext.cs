using EventBox.Web.Data.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : IdentityDbContext<ApplicationUser>(options)
{
    public DbSet<ProviderProfile> ProviderProfiles => Set<ProviderProfile>();
    public DbSet<ProviderApplicationEvent> ProviderApplicationEvents => Set<ProviderApplicationEvent>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductVariant> ProductVariants => Set<ProductVariant>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<ProductEmbedding> ProductEmbeddings => Set<ProductEmbedding>();
    public DbSet<InventoryMovement> InventoryMovements => Set<InventoryMovement>();
    public DbSet<CartItem> CartItems => Set<CartItem>();
    public DbSet<WishlistItem> WishlistItems => Set<WishlistItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderFulfillment> OrderFulfillments => Set<OrderFulfillment>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<OrderStatusHistory> OrderStatusHistory => Set<OrderStatusHistory>();
    public DbSet<Recipient> Recipients => Set<Recipient>();
    public DbSet<Reminder> Reminders => Set<Reminder>();
    public DbSet<PaymentMethod> PaymentMethods => Set<PaymentMethod>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<CoordinatorService> CoordinatorServices => Set<CoordinatorService>();
    public DbSet<ProviderAvailability> ProviderAvailability => Set<ProviderAvailability>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingStatusHistory> BookingStatusHistory => Set<BookingStatusHistory>();
    public DbSet<Conversation> Conversations => Set<Conversation>();
    public DbSet<Message> Messages => Set<Message>();
    public DbSet<SubscriptionPlan> SubscriptionPlans => Set<SubscriptionPlan>();
    public DbSet<SubscriptionPlanFeature> SubscriptionPlanFeatures => Set<SubscriptionPlanFeature>();
    public DbSet<ProviderSubscription> ProviderSubscriptions => Set<ProviderSubscription>();
    public DbSet<CustomerSubscription> CustomerSubscriptions => Set<CustomerSubscription>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<ClientRecord> ClientRecords => Set<ClientRecord>();
    public DbSet<CustomerFeedback> CustomerFeedback => Set<CustomerFeedback>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
    public DbSet<ReviewPromptDismissal> ReviewPromptDismissals => Set<ReviewPromptDismissal>();
    public DbSet<GiftRecommendationRun> GiftRecommendationRuns => Set<GiftRecommendationRun>();
    public DbSet<Coupon> Coupons => Set<Coupon>();
    public DbSet<Promotion> Promotions => Set<Promotion>();
    public DbSet<Complaint> Complaints => Set<Complaint>();
    public DbSet<ReturnRequest> ReturnRequests => Set<ReturnRequest>();
    public DbSet<Payout> Payouts => Set<Payout>();
    public DbSet<AdminRole> AdminRoles => Set<AdminRole>();
    public DbSet<AdminRolePermission> AdminRolePermissions => Set<AdminRolePermission>();
    public DbSet<PlatformSetting> PlatformSettings => Set<PlatformSetting>();
    public DbSet<HomepageSection> HomepageSections => Set<HomepageSection>();
    public DbSet<FaqItem> FaqItems => Set<FaqItem>();
    public DbSet<ServicePackage> ServicePackages => Set<ServicePackage>();
    public DbSet<ServicePackageFeature> ServicePackageFeatures => Set<ServicePackageFeature>();
    public DbSet<SupportTicket> SupportTickets => Set<SupportTicket>();
    public DbSet<MessageThread> MessageThreads => Set<MessageThread>();
    public DbSet<ThreadMessage> ThreadMessages => Set<ThreadMessage>();
    public DbSet<UserSetting> UserSettings => Set<UserSetting>();

    protected override void ConfigureConventions(ModelConfigurationBuilder builder)
    {
        // Money is always decimal(10,2).
        builder.Properties<decimal>().HavePrecision(10, 2);
    }

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);

        b.Entity<ClientRecord>(e =>
        {
            e.HasIndex(r => new { r.Key, r.Scope, r.ItemId }).IsUnique();
            e.HasIndex(r => r.OwnerUserId);
        });

        b.Entity<ApplicationUser>(e =>
        {
            e.HasIndex(u => u.AppRole);
            e.HasIndex(u => new { u.AppRole, u.AccountApprovalStatus, u.AccountAccessStatus });
            e.ToTable(t => t.HasCheckConstraint("CK_User_AppRole", "[AppRole] IN ('Customer','ShopOwner','EventCoordinator','Admin')"));
        });

        b.Entity<ProviderProfile>(e =>
        {
            e.HasOne(p => p.User).WithOne(u => u.ProviderProfile).HasForeignKey<ProviderProfile>(p => p.UserId);
            e.HasIndex(p => p.ProviderKey).IsUnique();
            e.HasIndex(p => p.ProviderApplicationId).IsUnique().HasFilter("[ProviderApplicationId] IS NOT NULL");
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(p => p.ApprovedById);
        });

        b.Entity<ProviderApplicationEvent>().HasIndex(x => new { x.UserId, x.Timestamp });
        b.Entity<AuditLog>().HasIndex(x => x.Timestamp);

        b.Entity<Category>(e =>
        {
            e.HasIndex(c => c.Name).IsUnique();
            e.HasData(
                new Category { Id = 1, Name = "Gifts", Description = "Thoughtful gifts for every occasion.", Icon = "fa-gift" },
                new Category { Id = 2, Name = "Flowers", Description = "Fresh bouquets and floral arrangements.", Icon = "fa-seedling" },
                new Category { Id = 3, Name = "Cakes", Description = "Cakes for birthdays and celebrations.", Icon = "fa-cake-candles" });
        });

        b.Entity<Product>(e =>
        {
            e.HasIndex(p => p.ClientId).IsUnique();
            e.HasIndex(p => new { p.ShopOwnerId, p.Status, p.CategoryId });
            e.HasOne(p => p.ShopOwner).WithMany().HasForeignKey(p => p.ShopOwnerId);
            e.ToTable(t =>
            {
                t.HasCheckConstraint("CK_Product_Price", "[Price] >= 0");
                t.HasCheckConstraint("CK_Product_Stock", "[StockQuantity] >= 0");
            });
        });
        b.Entity<ProductEmbedding>(e =>
        {
            e.HasIndex(x => x.ProductId).IsUnique();
            // Restrict, like every FK here (products are archived, never hard-deleted); the embedding service removes rows itself.
            e.HasOne(x => x.Product).WithOne().HasForeignKey<ProductEmbedding>(x => x.ProductId);
        });

        b.Entity<ProductVariant>(e =>
        {
            e.HasIndex(v => new { v.ProductId, v.ClientId }).IsUnique();
            e.ToTable(t => t.HasCheckConstraint("CK_Variant_Stock", "[StockQuantity] >= 0"));
        });
        b.Entity<ProductImage>().HasIndex(i => new { i.ProductId, i.SortOrder });

        b.Entity<InventoryMovement>(e =>
        {
            e.HasIndex(m => m.ClientId).IsUnique();
            e.HasIndex(m => new { m.ProductId, m.CreatedAt });
            e.HasOne(m => m.ActorUser).WithMany().HasForeignKey(m => m.ActorUserId);
        });

        b.Entity<CartItem>(e =>
        {
            e.HasIndex(c => c.CustomerId);
            e.HasOne(c => c.Customer).WithMany().HasForeignKey(c => c.CustomerId);
            e.ToTable(t => t.HasCheckConstraint("CK_Cart_Quantity", "[Quantity] > 0"));
        });
        b.Entity<WishlistItem>(e =>
        {
            e.HasIndex(w => new { w.CustomerId, w.ProductId }).IsUnique();
            e.HasOne(w => w.Customer).WithMany().HasForeignKey(w => w.CustomerId);
        });

        b.Entity<Order>(e =>
        {
            e.HasIndex(o => o.ClientId).IsUnique();
            e.HasIndex(o => o.OrderNumber).IsUnique();
            e.HasIndex(o => new { o.CustomerId, o.RequestId }).IsUnique().HasFilter("[RequestId] IS NOT NULL");
            e.HasIndex(o => new { o.CustomerId, o.CreatedAt });
            e.HasOne(o => o.Customer).WithMany().HasForeignKey(o => o.CustomerId);
            e.ToTable(t => t.HasCheckConstraint("CK_Order_Totals", "[Subtotal] >= 0 AND [DeliveryFee] >= 0 AND [Total] = [Subtotal] + [DeliveryFee]"));
        });
        b.Entity<OrderFulfillment>(e =>
        {
            e.HasIndex(f => new { f.OrderId, f.ShopOwnerId }).IsUnique();
            e.HasIndex(f => new { f.ShopOwnerId, f.Status });
            e.HasOne(f => f.ShopOwner).WithMany().HasForeignKey(f => f.ShopOwnerId);
        });
        b.Entity<OrderItem>(e =>
        {
            e.HasOne(i => i.Order).WithMany(o => o.Items).HasForeignKey(i => i.OrderId);
            e.HasOne(i => i.Fulfillment).WithMany(f => f.Items).HasForeignKey(i => i.FulfillmentId);
            e.ToTable(t => t.HasCheckConstraint("CK_OrderItem_Values", "[Quantity] > 0 AND [UnitPrice] >= 0"));
        });
        b.Entity<OrderStatusHistory>(e =>
        {
            e.HasOne(h => h.Order).WithMany(o => o.History).HasForeignKey(h => h.OrderId);
            e.HasOne(h => h.Fulfillment).WithMany(f => f.History).HasForeignKey(h => h.FulfillmentId);
            e.HasIndex(h => new { h.OrderId, h.Timestamp });
        });
        b.Entity<Recipient>(e =>
        {
            e.HasIndex(r => r.ClientId).IsUnique();
            e.HasIndex(r => r.CustomerId);
            e.HasOne(r => r.Customer).WithMany().HasForeignKey(r => r.CustomerId);
        });
        b.Entity<Reminder>(e =>
        {
            e.HasIndex(r => r.ClientId).IsUnique();
            e.HasIndex(r => new { r.CustomerId, r.Status });
            e.HasOne(r => r.Customer).WithMany().HasForeignKey(r => r.CustomerId);
            e.HasOne(r => r.Recipient).WithMany(x => x.Reminders).HasForeignKey(r => r.RecipientId);
        });
        b.Entity<PaymentMethod>(e =>
        {
            e.HasIndex(p => p.ClientId).IsUnique();
            e.HasIndex(p => p.ProviderToken).IsUnique().HasFilter("[ProviderToken] IS NOT NULL");
            e.HasOne(p => p.Customer).WithMany().HasForeignKey(p => p.CustomerId);
        });
        b.Entity<Notification>(e =>
        {
            e.HasIndex(n => n.ClientId).IsUnique();
            e.HasIndex(n => new { n.RecipientId, n.CreatedAt });
            e.HasIndex(n => new { n.RecipientId, n.EventKey }).IsUnique().HasFilter("[EventKey] IS NOT NULL");
            e.HasOne(n => n.Recipient).WithMany().HasForeignKey(n => n.RecipientId);
        });
        b.Entity<Review>(e =>
        {
            e.HasIndex(r => r.ClientId).IsUnique();
            e.HasIndex(r => new { r.ProviderId, r.Status });
            e.HasOne(r => r.Customer).WithMany().HasForeignKey(r => r.CustomerId);
            e.HasOne(r => r.Provider).WithMany().HasForeignKey(r => r.ProviderId);
            e.HasOne(r => r.Product).WithMany().HasForeignKey(r => r.ProductId);
            e.HasOne(r => r.Service).WithMany().HasForeignKey(r => r.ServiceId);
            e.HasOne(r => r.Order).WithMany().HasForeignKey(r => r.OrderId);
            e.HasOne(r => r.Booking).WithMany().HasForeignKey(r => r.BookingId);
            e.ToTable(t => t.HasCheckConstraint("CK_Review_Rating", "[Rating] BETWEEN 1 AND 5"));
        });

        b.Entity<CoordinatorService>(e =>
        {
            e.HasIndex(s => s.ClientId).IsUnique();
            e.HasIndex(s => new { s.ProviderId, s.Status });
            e.HasOne(s => s.Provider).WithMany().HasForeignKey(s => s.ProviderId);
        });
        // ---- Operations (formerly JSON in ClientRecords) ----
        b.Entity<Coupon>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasIndex(x => new { x.OwnerId, x.Code }).IsUnique();
            e.HasOne(x => x.Owner).WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<Promotion>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasIndex(x => x.OwnerId);
            e.HasOne(x => x.Owner).WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<Complaint>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Provider).WithMany().HasForeignKey(x => x.ProviderId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<ReturnRequest>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasIndex(x => x.ShopOwnerId);
            e.HasOne(x => x.Order).WithMany().HasForeignKey(x => x.OrderId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.ShopOwner).WithMany().HasForeignKey(x => x.ShopOwnerId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<Payout>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasIndex(x => x.ProviderId);
            e.HasOne(x => x.Provider).WithMany().HasForeignKey(x => x.ProviderId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<AdminRole>(e => e.HasIndex(x => x.ClientId).IsUnique());
        b.Entity<AdminRolePermission>(e =>
        {
            e.HasOne(x => x.Role).WithMany(r => r.Permissions).HasForeignKey(x => x.RoleId).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(x => new { x.RoleId, x.Permission }).IsUnique();
        });
        b.Entity<PlatformSetting>(e => e.HasIndex(x => new { x.Section, x.Key }).IsUnique());
        b.Entity<HomepageSection>(e => e.HasIndex(x => x.ClientId).IsUnique());
        b.Entity<FaqItem>(e => e.HasIndex(x => x.ClientId).IsUnique());
        b.Entity<ServicePackage>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasOne(x => x.Owner).WithMany().HasForeignKey(x => x.OwnerId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<ServicePackageFeature>(e => e.HasOne(x => x.Package).WithMany(p => p.Features).HasForeignKey(x => x.PackageId).OnDelete(DeleteBehavior.Cascade));
        b.Entity<MessageThread>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasIndex(x => new { x.Kind, x.RequesterId });
            e.HasIndex(x => x.ShopOwnerId);
            e.HasOne(x => x.Requester).WithMany().HasForeignKey(x => x.RequesterId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.ShopOwner).WithMany().HasForeignKey(x => x.ShopOwnerId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<ThreadMessage>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasOne(x => x.Thread).WithMany(t => t.Messages).HasForeignKey(x => x.ThreadId);
            e.HasOne(x => x.Sender).WithMany().HasForeignKey(x => x.SenderId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<SupportTicket>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasIndex(x => new { x.Channel, x.RequesterId });
            e.HasOne(x => x.Requester).WithMany().HasForeignKey(x => x.RequesterId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<UserSetting>(e =>
        {
            e.HasIndex(x => new { x.UserId, x.Key }).IsUnique();
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<GiftRecommendationRun>(e =>
        {
            e.HasIndex(r => r.ClientId).IsUnique();
            e.HasIndex(r => new { r.CustomerId, r.CreatedAt });
            e.HasOne(r => r.Customer).WithMany().HasForeignKey(r => r.CustomerId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<CustomerFeedback>(e =>
        {
            e.HasIndex(f => f.ClientId).IsUnique();
            e.HasOne(f => f.Customer).WithMany().HasForeignKey(f => f.CustomerId);
        });
        b.Entity<ContactMessage>(e =>
        {
            e.HasIndex(m => m.ClientId).IsUnique();
            e.HasOne(m => m.User).WithMany().HasForeignKey(m => m.UserId);
        });
        b.Entity<ReviewPromptDismissal>(e =>
        {
            e.HasIndex(p => new { p.CustomerId, p.PromptKey }).IsUnique();
            e.HasOne(p => p.Customer).WithMany().HasForeignKey(p => p.CustomerId);
            e.HasOne(p => p.Order).WithMany().HasForeignKey(p => p.OrderId);
            e.HasOne(p => p.Product).WithMany().HasForeignKey(p => p.ProductId);
        });
        b.Entity<ProviderAvailability>(e =>
        {
            e.HasIndex(a => a.ProviderId);
            e.HasOne(a => a.Provider).WithMany().HasForeignKey(a => a.ProviderId);
        });
        b.Entity<Booking>(e =>
        {
            e.HasIndex(x => x.ClientId).IsUnique();
            e.HasIndex(x => x.BookingNumber).IsUnique();
            e.HasIndex(x => new { x.ProviderId, x.StartAt });
            e.HasIndex(x => new { x.CustomerId, x.CreatedAt });
            e.HasOne(x => x.Customer).WithMany().HasForeignKey(x => x.CustomerId);
            e.HasOne(x => x.Provider).WithMany().HasForeignKey(x => x.ProviderId);
        });
        b.Entity<Conversation>(e =>
        {
            e.HasIndex(c => new { c.CustomerId, c.CoordinatorId }).IsUnique();
            e.HasOne(c => c.Customer).WithMany().HasForeignKey(c => c.CustomerId);
            e.HasOne(c => c.Coordinator).WithMany().HasForeignKey(c => c.CoordinatorId);
        });
        b.Entity<Message>(e =>
        {
            e.HasIndex(m => m.ClientId).IsUnique();
            e.HasIndex(m => new { m.ConversationId, m.SentAt });
            e.HasOne(m => m.Sender).WithMany().HasForeignKey(m => m.SenderId);
        });

        b.Entity<SubscriptionPlanFeature>(e =>
        {
            e.HasOne(f => f.Plan).WithMany(p => p.Features).HasForeignKey(f => f.PlanKey).OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(f => new { f.PlanKey, f.SortOrder });
        });
        b.Entity<ProviderSubscription>(e =>
        {
            e.HasOne(s => s.Provider).WithMany().HasForeignKey(s => s.ProviderId);
            e.HasOne(s => s.Plan).WithMany().HasForeignKey(s => s.PlanKey);
            e.HasIndex(s => new { s.ProviderId, s.Status });
            e.HasIndex(s => s.ClientId);
        });
        b.Entity<CustomerSubscription>(e =>
        {
            e.HasOne(s => s.Customer).WithMany().HasForeignKey(s => s.CustomerId);
            e.HasOne(s => s.Plan).WithMany().HasForeignKey(s => s.PlanKey);
            e.HasIndex(s => s.ClientId);
            e.HasIndex(s => new { s.CustomerId, s.Status });
        });
        b.Entity<Payment>(e =>
        {
            e.HasIndex(p => p.ClientId).IsUnique();
            e.HasIndex(p => new { p.PayerUserId, p.RequestKey }).IsUnique().HasFilter("[RequestKey] IS NOT NULL");
            e.HasOne(p => p.PayerUser).WithMany().HasForeignKey(p => p.PayerUserId);
            e.ToTable(t => t.HasCheckConstraint("CK_Payment_SingleTarget",
                "(CASE WHEN [OrderId] IS NULL THEN 0 ELSE 1 END + CASE WHEN [BookingId] IS NULL THEN 0 ELSE 1 END + CASE WHEN [ProviderSubscriptionId] IS NULL THEN 0 ELSE 1 END + CASE WHEN [CustomerSubscriptionId] IS NULL THEN 0 ELSE 1 END) = 1"));
        });

        // The four application roles (fixed ids so the migration is deterministic).
        b.Entity<IdentityRole>().HasData(
            new IdentityRole { Id = "role-customer", Name = AppRoles.Customer, NormalizedName = "CUSTOMER", ConcurrencyStamp = "b6f0c9f4-customer" },
            new IdentityRole { Id = "role-shopowner", Name = AppRoles.ShopOwner, NormalizedName = "SHOPOWNER", ConcurrencyStamp = "b6f0c9f4-shopowner" },
            new IdentityRole { Id = "role-coordinator", Name = AppRoles.EventCoordinator, NormalizedName = "EVENTCOORDINATOR", ConcurrencyStamp = "b6f0c9f4-coordinator" },
            new IdentityRole { Id = "role-admin", Name = AppRoles.Admin, NormalizedName = "ADMIN", ConcurrencyStamp = "b6f0c9f4-admin" });

        // No cascading deletes anywhere (configured last so it covers every relationship):
        // order, inventory and account history must never disappear with a parent row.
        foreach (var fk in b.Model.GetEntityTypes().SelectMany(t => t.GetForeignKeys()))
            if (!fk.IsOwnership) fk.DeleteBehavior = DeleteBehavior.Restrict;
    }
}
