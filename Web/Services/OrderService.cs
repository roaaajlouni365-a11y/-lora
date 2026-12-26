using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services;

/// <summary>
/// Server-side version of the order rules in js/eventbox-transactions.js: prices and stock come from the
/// database, stock is reserved in one transaction, each shop gets its own fulfilment, and rejection or
/// cancellation returns stock. Nothing here deletes an order, item, movement or history row.
/// </summary>
public sealed class OrderService(AppDbContext db, NotificationService notifications)
{
    public const decimal DeliveryFee = 3m; // same flat delivery price as the existing checkout

    static readonly string[] Stages = ["Pending", "Confirmed", "Preparing", "Ready", "Out for Delivery", "Delivered"];

    public static string Canonical(string? s) => s switch { "Processing" => "Preparing", "Completed" => "Delivered", "Accepted" => "Confirmed", null or "" => "Pending", _ => s };

    public static string[] TrackingStages(bool pickup) => Stages.Where(s => !pickup || s != "Out for Delivery").ToArray();

    public static string[] Next(string status, bool pickup) => Canonical(status) switch
    {
        "Pending" => ["Confirmed", "Rejected", "Cancelled"],
        "Confirmed" => ["Preparing", "Cancelled"],
        "Preparing" => ["Ready"],
        "Ready" => pickup ? ["Delivered"] : ["Out for Delivery", "Delivered"],
        "Out for Delivery" => ["Delivered"],
        _ => []
    };

    public sealed record Result(bool Ok, string? Message, Order? Order = null, bool AlreadySaved = false);

    /// <summary>Two order writes at the same moment can deadlock in SQL Server, which rolls one of them back completely.
    /// That one is run again from the start, so it sees the saved result of the other instead of failing with an error.</summary>
    async Task<Result> RetryDeadlockAsync(Func<Task<Result>> write)
    {
        for (var attempt = 1; ; attempt++)
        {
            try { return await write(); }
            catch (Exception ex) when (ex.GetBaseException() is Microsoft.Data.SqlClient.SqlException { Number: 1205 })
            {
                db.ChangeTracker.Clear();
                if (attempt == 5) return new(false, "This order is being updated. Please try again.");
                await Task.Delay(Random.Shared.Next(20, 80) * attempt);
            }
        }
    }

    public Task<Result> CreateAsync(ApplicationUser customer, JsonObject input) => RetryDeadlockAsync(() => CreateCoreAsync(customer, input));

    async Task<Result> CreateCoreAsync(ApplicationUser customer, JsonObject input)
    {
        if (customer.AppRole != AppRoles.Customer || !SyncHelpers.ActiveApproved(customer)) return new(false, "An active Customer session is required.");
        var paymentMethod = input.Str("paymentMethod", 40) ?? "Cash on Delivery";
        if (paymentMethod is not ("Cash on Delivery" or "Card")) return new(false, "Select Cash on Delivery or Card.");
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var lockKey = "elora-checkout:" + customer.Id;
        await db.Database.ExecuteSqlInterpolatedAsync($"DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource={lockKey},@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=10000; IF @r<0 THROW 51000,'Checkout is busy. Try again.',1;");
        var requestId = input.Str("requestId", 100);
        if (requestId != null)
        {
            var prior = await LoadOrders().FirstOrDefaultAsync(o => o.CustomerId == customer.Id && o.RequestId == requestId);
            if (prior != null) return new(true, null, prior, true);
        }
        var lines = (input["items"] as JsonArray)?.OfType<JsonObject>().ToList() ?? [];
        if (lines.Count == 0) return new(false, "Your cart is empty.");
        if (lines.Count > 100) return new(false, "Too many items in one order.");

        var delivery = input["delivery"] as JsonObject ?? new JsonObject();
        string accountName = customer.Name;
        var fullName = delivery.Str("fullName", 160) ?? accountName;
        var phone = delivery.Str("phone", 32) ?? customer.PhoneNumber ?? "";
        var email = delivery.Str("email", 254) ?? customer.Email ?? "";
        var city = delivery.Str("city", 80);
        var address = delivery.Str("address", 500);
        if (string.IsNullOrWhiteSpace(fullName) || !System.Text.RegularExpressions.Regex.IsMatch(phone, @"^[+\d\s()\-]{7,20}$") || !System.Net.Mail.MailAddress.TryCreate(email, out _))
            return new(false, "Valid delivery name, phone and email are required.");
        if (city == null || address == null) return new(false, "Delivery city and address are required.");

        var order = new Order
        {
            ClientId = Json.NewId("ord"), RequestId = requestId, CustomerId = customer.Id,
            PaymentMethod = paymentMethod, PaymentStatus = "Unpaid",
            DeliveryName = fullName, DeliveryPhone = phone, DeliveryEmail = email, DeliveryCity = city, DeliveryAddress = address,
            DeliveryNotes = delivery.FirstStr("notes", "deliveryNotes"), DeliveryJson = delivery.ToJsonString(), DeliveryFee = DeliveryFee
        };
        order.OrderNumber = "EV-" + order.ClientId[4..].ToUpperInvariant();
        var fulfillments = new Dictionary<string, OrderFulfillment>();

        foreach (var line in lines)
        {
            var productId = line.FirstStr("id", "productId");
            var product = await db.Products.Include(p => p.Variants).Include(p => p.Category).Include(p => p.Images)
                .Include(p => p.ShopOwner).ThenInclude(u => u.ProviderProfile).FirstOrDefaultAsync(p => p.ClientId == productId);
            if (product == null) return new(false, "Product not found. Review your cart.");
            if (!ProductProjector.CatalogueVisible(product)) return new(false, "This product is archived or unavailable: " + product.Name);
            var qty = line.Int("quantity");
            if (qty is null or < 1) return new(false, "Quantity must be a positive whole number.");
            var price = product.Price;
            ProductVariant? variant = null;
            var variantId = line.Str("variantId") ?? (line["options"] as JsonObject)?.Str("variantId");
            if (product.Variants.Count > 0)
            {
                if (variantId == null) return new(false, "Select a product variant.");
                variant = product.Variants.FirstOrDefault(v => v.ClientId == variantId);
                if (variant == null || !variant.Available) return new(false, "This variant is unavailable.");
                if (variant.Price != null) price = variant.Price.Value;
            }
            var shownPrice = line.Dec("price");
            if (shownPrice != null && shownPrice.Value != price) return new(false, "The product price changed. Review your cart before ordering.");
            var options = line["options"]?.ToJsonString() ?? "{}";
            var customization = line["customization"]?.ToJsonString() ?? "{}";
            if (options.Length > 6000 || customization.Length > 6000) return new(false, "Customization details are too long.");

            if (product.StockQuantity < qty) return new(false, "Insufficient stock for " + product.Name);
            if (variant != null && variant.StockQuantity < qty) return new(false, "Insufficient variant stock.");
            db.InventoryMovements.Add(new InventoryMovement
            {
                ClientId = Json.NewId("mov"), Product = product, Variant = variant, ActorUserId = customer.Id, Order = order,
                QuantityDelta = -qty.Value, PreviousStock = product.StockQuantity, NewStock = product.StockQuantity - qty.Value, Reason = "Checkout reservation"
            });
            product.StockQuantity -= qty.Value;
            if (variant != null) variant.StockQuantity -= qty.Value;
            product.UpdatedAt = DateTime.UtcNow;

            if (!fulfillments.TryGetValue(product.ShopOwnerId, out var f))
            {
                f = new OrderFulfillment { Order = order, ShopOwnerId = product.ShopOwnerId, ShopOwner = product.ShopOwner, StoreName = product.ShopOwner.ProviderProfile?.BusinessName ?? "Shop" };
                f.History.Add(new OrderStatusHistory { Order = order, Status = "Pending", ActorId = customer.Id, Reason = "Order placed" });
                fulfillments[product.ShopOwnerId] = f;
                order.Fulfillments.Add(f);
            }
            var item = new OrderItem
            {
                Order = order, Fulfillment = f, Product = product, Variant = variant, ProductName = product.Name, Sku = product.Sku,
                CategoryName = product.Category.Name, ImageUrl = product.ImageUrl, UnitPrice = price, Quantity = qty.Value,
                OptionsJson = options, CustomizationJson = customization
            };
            order.Items.Add(item);
        }
        order.Subtotal = decimal.Round(order.Items.Sum(i => i.UnitPrice * i.Quantity), 2);
        order.Total = order.Subtotal + order.DeliveryFee;
        order.History.Add(new OrderStatusHistory { Status = "Pending", ActorId = customer.Id, Reason = "Order placed" });
        db.Orders.Add(order);

        // Ordered products leave the cart. Anything added in another tab after checkout was opened stays.
        var orderedProducts = order.Items.Select(i => i.Product.Id).Distinct().ToList();
        var cartLines = await db.CartItems.Where(c => c.CustomerId == customer.Id && orderedProducts.Contains(c.ProductId)).ToListAsync();
        db.CartItems.RemoveRange(cartLines.Where(c => order.Items.Any(i => i.Product.Id == c.ProductId && i.Variant?.Id == c.VariantId)));

        // Each shop is told only about its own part of the order (its own items' total, never other shops').
        var customerName = string.IsNullOrWhiteSpace(customer.Name) ? "a customer" : customer.Name.Trim();
        foreach (var f in fulfillments.Values)
        {
            var shopTotal = decimal.Round(order.Items.Where(i => i.Product.ShopOwnerId == f.ShopOwnerId).Sum(i => i.UnitPrice * i.Quantity), 2);
            await notifications.NotifyAsync(f.ShopOwnerId, AppRoles.ShopOwner, "NEW_ORDER", "New Order Received",
                $"You have received a new order from {customerName}. Order {order.OrderNumber} · Total {shopTotal.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture)} JOD",
                order.ClientId, $"{order.ClientId}:new:{f.ShopOwnerId}");
        }
        await notifications.NotifyAsync(customer.Id, AppRoles.Customer, "ORDER_CREATED", "Order placed", order.OrderNumber, order.ClientId, order.ClientId + ":customer");
        foreach (var admin in await notifications.ActiveAdminIdsAsync())
            await notifications.NotifyAsync(admin, AppRoles.Admin, "NEW_ORDER", "New order placed", order.OrderNumber, order.ClientId, $"{order.ClientId}:admin:{admin}");
        foreach (var item in order.Items.Where(i => i.Product.StockQuantity <= (i.Product.LowStockLimit ?? 5)))
            await notifications.NotifyAsync(item.Product.ShopOwnerId, AppRoles.ShopOwner, "LOW_STOCK", "Low stock", $"{item.ProductName}: {item.Product.StockQuantity} remaining", item.Product.ClientId, $"{order.ClientId}:stock:{item.Product.ClientId}");

        db.AuditLogs.Add(new AuditLog { Type = "ORDER_CREATED", ActorId = customer.Id, EntityType = "Order", EntityId = order.ClientId });
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return new(true, null, order);
    }

    /// <summary>Only an active Admin may confirm actual cash collection after delivery. Repeated confirmations are harmless.</summary>
    public async Task<Result> CollectCashAsync(ApplicationUser actor, string id, string? reference)
    {
        if (actor.AppRole != AppRoles.Admin || actor.AccountAccessStatus != "Active" || actor.DeletedAt != null) return new(false,"Only an active Admin can confirm cash collection.");
        if (string.IsNullOrWhiteSpace(reference) || reference.Trim().Length > 400) return new(false,"Enter the cash collection confirmation (up to 400 characters).");
        await using var tx = await db.Database.BeginTransactionAsync();
        var key = "elora-order-payment:" + id;
        await db.Database.ExecuteSqlInterpolatedAsync($"DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource={key},@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=10000; IF @r<0 THROW 51000,'Payment is busy.',1;");
        var order = await db.Orders.SingleOrDefaultAsync(o=>o.ClientId==id);
        if (order == null || order.PaymentMethod != "Cash on Delivery") return new(false,"This is not a cash-on-delivery order.");
        if (order.PaymentStatus == "Paid") return new(true,null,order,true);
        if (order.Status != "Delivered" || order.PaymentStatus != "Unpaid") return new(false,"Cash collection can be confirmed only for a delivered, unpaid COD order.");
        order.PaymentStatus="Paid";order.UpdatedAt=DateTime.UtcNow;
        db.Payments.Add(new Payment { ClientId=Json.NewId("pay"),Order=order,PayerUserId=order.CustomerId,Amount=order.Total,Currency="JOD",Method="Cash on Delivery",Provider="Cash",Status="Paid",RequestKey="cod:"+order.Id,PaidAt=DateTime.UtcNow,UpdatedAt=DateTime.UtcNow });
        db.AuditLogs.Add(new AuditLog { Type="COD_COLLECTED",ActorId=actor.Id,EntityType="Order",EntityId=id, DataJson=new JsonObject {["reference"]=reference.Trim(),["amount"]=order.Total}.ToJsonString() });
        await notifications.NotifyAsync(order.CustomerId,AppRoles.Customer,"PAYMENT_RECEIVED","Cash payment received",order.OrderNumber,id,id+":cash-collected");
        await db.SaveChangesAsync();await tx.CommitAsync();return new(true,null,order);
    }

    IQueryable<Order> LoadOrders() => db.Orders
        .Include(o => o.Items).ThenInclude(i => i.Product)
        .Include(o => o.Fulfillments).ThenInclude(f => f.History)
        .Include(o => o.History).AsSplitQuery();

    /// <summary>Status change of one shop's fulfilment (Shop Owner for its own shop, Admin, or Customer cancelling).</summary>
    public Task<Result> TransitionAsync(ApplicationUser actor, string orderClientId, string? shopOwnerId, string status, string? reason, string? trackingNumber) =>
        RetryDeadlockAsync(() => TransitionCoreAsync(actor, orderClientId, shopOwnerId, status, reason, trackingNumber));

    async Task<Result> TransitionCoreAsync(ApplicationUser actor, string orderClientId, string? shopOwnerId, string status, string? reason, string? trackingNumber)
    {
        if ((reason?.Length ?? 0) > 1000 || (trackingNumber?.Trim().Length ?? 0) > 80) return new(false,"The status note or tracking number is too long.");
        if (actor.AccountAccessStatus != "Active" || actor.DeletedAt != null) return new(false, "An active account is required.");
        if (actor.AppRole == AppRoles.ShopOwner && actor.AccountApprovalStatus != "Approved") return new(false, "Order ownership cannot be verified for your store.");
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var order = await LoadOrders().Include(o => o.Fulfillments).ThenInclude(f => f.ShopOwner).FirstOrDefaultAsync(o => o.ClientId == orderClientId);
        if (order == null) return new(false, "Record not found or its ID is ambiguous. No changes were made.");
        OrderFulfillment? f;
        if (actor.AppRole == AppRoles.ShopOwner) f = order.Fulfillments.FirstOrDefault(x => x.ShopOwnerId == actor.Id);
        else if (shopOwnerId != null) f = order.Fulfillments.FirstOrDefault(x => x.ShopOwnerId == shopOwnerId || x.ShopOwner.ProviderProfile?.ProviderKey == shopOwnerId);
        else f = order.Fulfillments.Count == 1 ? order.Fulfillments.First() : null;
        if (f == null) return new(false, actor.AppRole == AppRoles.ShopOwner ? "Order ownership cannot be verified for your store." : "Select the shop fulfillment to update.");
        if (actor.AppRole == AppRoles.Customer && (order.CustomerId != actor.Id || status != "Cancelled")) return new(false, "This order does not belong to this Customer.");
        if (actor.AppRole is not (AppRoles.ShopOwner or AppRoles.Customer or AppRoles.Admin)) return new(false, "This account cannot update orders.");

        var pickup = System.Text.RegularExpressions.Regex.IsMatch(Json.Parse(order.DeliveryJson).FirstStr("method", "type") ?? "", "pickup", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
        if (!Next(f.Status, pickup).Contains(status)) return new(false, "Invalid order status transition.");
        if (status == "Confirmed" && order.PaymentMethod == "Card" && order.PaymentStatus != "Paid")
            return new(false, "This order is waiting for the customer's card payment. It can be accepted after it is paid.");
        reason = reason?.Trim();
        if (status is "Rejected" or "Cancelled" && string.IsNullOrEmpty(reason)) return new(false, "A rejection or cancellation reason is required.");

        await ApplyFulfillmentStatus(order, f, status, reason, actor.Id);
        if (trackingNumber != null) f.TrackingNumber = trackingNumber.Trim();

        var storeName = f.StoreName;
        await notifications.NotifyAsync(order.CustomerId, AppRoles.Customer, "ORDER_" + status.ToUpperInvariant().Replace(' ', '_'), "Store order update",
            $"{storeName}: {status}{(string.IsNullOrEmpty(reason) ? "" : " — " + reason)}", order.ClientId, $"{order.ClientId}:{f.ShopOwnerId}:{status}");
        if (actor.AppRole != AppRoles.ShopOwner)
            await notifications.NotifyAsync(f.ShopOwnerId, AppRoles.ShopOwner, "ORDER_" + status.ToUpperInvariant(), "Order update", status, order.ClientId, $"{order.ClientId}:owner:{f.ShopOwnerId}:{status}");
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return new(true, null, order);
    }

    /// <summary>Customer cancels every still-open fulfilment (allowed while Pending or Confirmed).</summary>
    public Task<Result> CancelAsync(ApplicationUser customer, string orderClientId, string? reason) => RetryDeadlockAsync(() => CancelCoreAsync(customer, orderClientId, reason));

    async Task<Result> CancelCoreAsync(ApplicationUser customer, string orderClientId, string? reason)
    {
        if(customer.AppRole!=AppRoles.Customer || !SyncHelpers.ActiveApproved(customer)) return new(false,"An active Customer session is required.");
        if((reason?.Length??0)>1000)return new(false,"Cancellation reason is too long.");
        reason = string.IsNullOrWhiteSpace(reason) ? "Cancelled by Customer" : reason.Trim();
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        var order = await LoadOrders().FirstOrDefaultAsync(o => o.ClientId == orderClientId);
        if (order == null) return new(false, "Record not found or its ID is ambiguous. No changes were made.");
        if (order.CustomerId != customer.Id) return new(false, "This order does not belong to this Customer.");
        if (order.Fulfillments.Any(f => !new[] { "Pending", "Confirmed", "Rejected", "Cancelled" }.Contains(Canonical(f.Status))))
            return new(false, "This order can no longer be cancelled. Contact the shop.");
        var changed = false;
        foreach (var f in order.Fulfillments.Where(f => Canonical(f.Status) is not ("Rejected" or "Cancelled")))
        {
            await ApplyFulfillmentStatus(order, f, "Cancelled", reason, customer.Id, aggregateHistory: false);
            await notifications.NotifyAsync(f.ShopOwnerId, AppRoles.ShopOwner, "ORDER_CANCELLED", "Order cancelled", order.OrderNumber, order.ClientId, $"{order.ClientId}:cancelled:{f.ShopOwnerId}");
            changed = true;
        }
        if (!changed) return new(false, "This order is already closed.");
        order.Status = Aggregate(order);
        order.CancellationReason = reason;
        order.History.Add(new OrderStatusHistory { OrderId = order.Id, Status = order.Status, ActorId = customer.Id, Reason = reason });
        await notifications.NotifyAsync(customer.Id, AppRoles.Customer, "ORDER_CANCELLED", "Order cancelled", reason, order.ClientId, order.ClientId + ":cancelled:customer");
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return new(true, null, order);
    }

    async Task ApplyFulfillmentStatus(Order order, OrderFulfillment f, string status, string? reason, string actorId, bool aggregateHistory = true)
    {
        f.Status = status;
        f.UpdatedAt = DateTime.UtcNow;
        f.History.Add(new OrderStatusHistory { OrderId = order.Id, Status = status, ActorId = actorId, Reason = reason });
        if (status is "Rejected" or "Cancelled") await RestoreStock(order, f, actorId);
        var overall = Aggregate(order);
        if (aggregateHistory && order.Status != overall)
        {
            order.Status = overall;
            order.History.Add(new OrderStatusHistory { OrderId = order.Id, Status = overall, ActorId = actorId, Reason = reason });
        }
        order.UpdatedAt = DateTime.UtcNow;
    }

    async Task RestoreStock(Order order, OrderFulfillment f, string actorId)
    {
        foreach (var item in order.Items.Where(i => i.FulfillmentId == f.Id && !i.StockRestored))
        {
            var product = await db.Products.Include(p => p.Variants).FirstAsync(p => p.Id == item.ProductId);
            var variant = item.VariantId == null ? null : product.Variants.FirstOrDefault(v => v.Id == item.VariantId);
            db.InventoryMovements.Add(new InventoryMovement
            {
                ClientId = Json.NewId("mov"), ProductId = product.Id, VariantId = variant?.Id, ActorUserId = actorId, OrderId = order.Id,
                QuantityDelta = item.Quantity, PreviousStock = product.StockQuantity, NewStock = product.StockQuantity + item.Quantity, Reason = "Order stock restoration"
            });
            product.StockQuantity += item.Quantity;
            if (variant != null) variant.StockQuantity += item.Quantity;
            item.StockRestored = true;
        }
    }

    public static string Aggregate(Order order)
    {
        var statuses = order.Fulfillments.Select(f => Canonical(f.Status)).ToList();
        var live = statuses.Where(s => s is not ("Rejected" or "Cancelled")).ToList();
        if (live.Count == 0) return statuses.All(s => s == "Rejected") ? "Rejected" : "Cancelled";
        return live.Aggregate("Delivered", (a, b) => Array.IndexOf(Stages, a) <= Array.IndexOf(Stages, b) ? a : b);
    }
}
