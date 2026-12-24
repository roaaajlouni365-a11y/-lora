using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Payments;

/// <summary>Card payments for orders through Stripe Checkout. Every attempt is a row in Payments linked to the
/// Order and the payer. An order becomes Paid only after the server confirms the session with Stripe.</summary>
public sealed class PaymentService(AppDbContext db, StripeGateway stripe, NotificationService notifications, ILogger<PaymentService> log)
{
    public const string CardMethod = "Card";
    public sealed record Start(bool Ok, string? Message, string? Url = null);

    public bool CardEnabled => stripe.Options.Configured;
    public bool TestMode => stripe.Options.TestMode;
    public string ChargeCurrency => stripe.Options.Currency.ToUpperInvariant();
    public decimal JodRate => stripe.Options.JodRate;

    public async Task<Start> StartOrderCheckoutAsync(ApplicationUser customer, string orderClientId, string baseUrl)
    {
        if (!stripe.Options.Configured) return new(false, "Card payment is not available yet. Please choose Cash on Delivery.");
        if (customer.AppRole != AppRoles.Customer || customer.AccountAccessStatus != "Active" || customer.DeletedAt != null) return new(false,"An active Customer account is required.");
        await using var tx = await db.Database.BeginTransactionAsync();
        var lockKey="elora-order-payment:"+orderClientId;
        await db.Database.ExecuteSqlInterpolatedAsync($"DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource={lockKey},@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=10000; IF @r<0 THROW 51000,'Payment is busy. Try again.',1;");
        var order = await db.Orders.Include(o=>o.Fulfillments).FirstOrDefaultAsync(o => o.ClientId == orderClientId && o.CustomerId == customer.Id);
        if (order == null) return new(false, "Order not found.");
        if (order.PaymentMethod != CardMethod) return new(false, "This order is set to be paid on delivery.");
        if (order.PaymentStatus is "Paid" or "Refunded") return new(false, "This order is already settled.");
        if (await db.Payments.AnyAsync(p=>p.OrderId==order.Id && p.Status=="Paid")) return new(false,"A captured payment exists. Contact support before retrying.");
        if (order.Status is "Cancelled" or "Rejected") return new(false, "This order was cancelled and can no longer be paid.");
        if (order.Total <= 0) return new(false, "This order has no amount to pay.");

        var pending = await db.Payments.Where(p=>p.OrderId==order.Id && p.Provider=="Stripe" && p.Status=="Pending").OrderByDescending(p=>p.Id).FirstOrDefaultAsync();
        if (pending?.TransactionReference is { } existingSession)
        {
            try
            {
                var existing=await stripe.GetCheckoutAsync(existingSession);
                if(existing.ClientReferenceId!=order.ClientId || existing.AmountTotal!=stripe.ToMinorUnits(pending.Amount) || !string.Equals(existing.Currency,pending.Currency,StringComparison.OrdinalIgnoreCase)) return new(false,"The existing payment needs administrator review.");
                if(existing.PaymentStatus=="paid") { pending.Order=order;await MarkPaidAsync(pending,existing.PaymentIntentId);await tx.CommitAsync();return new(false,"This order is already paid. Refresh its details."); }
                if(existing.Status=="open" && !string.IsNullOrWhiteSpace(existing.Url)) {await tx.CommitAsync();return new(true,null,existing.Url);}
                if(existing.Status!="expired")return new(false,"Your payment is being verified. Refresh before retrying.");
                pending.Status="Failed";pending.FailureReason="Checkout session expired.";pending.UpdatedAt=DateTime.UtcNow;await db.SaveChangesAsync();pending=null;
            }
            catch(Exception ex){log.LogWarning(ex,"Could not verify the existing payment for {Order}",order.ClientId);return new(false,"Could not verify your existing payment. Please retry later.");}
        }
        var attempt = await db.Payments.CountAsync(p => p.OrderId == order.Id) + 1;
        // Site prices are in JOD; the card is charged in the Stripe account currency at the configured rate.
        var charge = string.Equals(stripe.Options.Currency, "jod", StringComparison.OrdinalIgnoreCase)
            ? order.Total : Math.Round(order.Total * stripe.Options.JodRate, 2, MidpointRounding.AwayFromZero);
        if(pending!=null && (pending.Amount!=charge || pending.Currency!=stripe.Options.Currency.ToUpperInvariant())) return new(false,"The pending payment currency needs administrator review.");
        var payment = pending ?? new Payment
        {
            ClientId = Json.NewId("pay"), PayerUserId = customer.Id, OrderId = order.Id, Amount = charge,
            Currency = stripe.Options.Currency.ToUpperInvariant(), Method = CardMethod, Provider = "Stripe", Status = "Pending",
            RequestKey = $"order:{order.Id}:{attempt}"
        };
        if (pending == null) db.Payments.Add(payment);
        await db.SaveChangesAsync();

        // Persist the idempotency key before contacting Stripe, so a restart cannot lose the attempt.
        await tx.CommitAsync();
        var back = $"{baseUrl}/Customer/customer.html/customer-order-confirmation.html?id={Uri.EscapeDataString(order.ClientId)}";
        try
        {
            var session = await stripe.CreateCheckoutAsync(
                reference: order.ClientId, description: $"Lamma order {order.OrderNumber} ({order.Total:0.000} JOD)", amount: charge, customerEmail: order.DeliveryEmail ?? customer.Email,
                successUrl: $"{baseUrl}/Customer/api/payments/return?session_id={{CHECKOUT_SESSION_ID}}",
                cancelUrl: back + "&payment=cancelled",
                idempotencyKey: payment.ClientId,
                metadata: new Dictionary<string, string> { ["paymentId"] = payment.ClientId, ["orderId"] = order.ClientId });
            payment.TransactionReference = session.Id;
            payment.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return new(true, null, session.Url);
        }
        catch (Exception ex)
        {
            // A network error may occur after Stripe created the session. Keep the same idempotency key for retry.
            payment.FailureReason = Trim(ex.Message, 400); payment.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
            log.LogWarning(ex, "Stripe checkout could not start for order {Order}", order.ClientId);
            return new(false, "The payment page could not be opened. Please try again.");
        }
    }

    /// <summary>What a confirmed Stripe session paid for: an order (Id = order id) or a subscription (Id = subscription id).</summary>
    public sealed record Confirmed(string Kind, string Id, string? PayerRole);

    /// <summary>Re-reads any session from Stripe and records the result for its order or subscription.</summary>
    public async Task<Confirmed?> ConfirmAnySessionAsync(string sessionId)
    {
        var target = await db.Payments.AsNoTracking().Where(p => p.TransactionReference == sessionId && p.Provider == "Stripe")
            .Select(p => new { p.OrderId, p.ProviderSubscriptionId, p.CustomerSubscriptionId }).FirstOrDefaultAsync();
        if (target == null) return null;
        if (target.OrderId != null)
        {
            var orderId = await ConfirmSessionAsync(sessionId);
            return orderId == null || !await IsOrderPaidAsync(orderId) ? null : new("order", orderId, AppRoles.Customer);
        }
        return await ConfirmSubscriptionSessionAsync(sessionId);
    }

    /// <summary>Re-reads the session from Stripe (never trusts the browser) and records the result.
    /// Returns the order id the session belongs to.</summary>
    public async Task<string?> ConfirmSessionAsync(string sessionId)
    {
        var reference=await db.Payments.AsNoTracking().Where(p=>p.TransactionReference==sessionId && p.Provider=="Stripe").Select(p=>p.Order!.ClientId).SingleOrDefaultAsync();
        if(reference==null)return null;
        await using var tx=await db.Database.BeginTransactionAsync();
        var key="elora-order-payment:"+reference;
        await db.Database.ExecuteSqlInterpolatedAsync($"DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource={key},@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=10000; IF @r<0 THROW 51000,'Payment is busy.',1;");
        var payment = await db.Payments.Include(p => p.Order).ThenInclude(o => o!.Fulfillments)
            .FirstOrDefaultAsync(p => p.TransactionReference == sessionId && p.Provider == "Stripe");
        if (payment?.Order == null) return null;
        var session = await stripe.GetCheckoutAsync(sessionId);
        if (session.ClientReferenceId != payment.Order.ClientId) { log.LogWarning("Stripe session {Id} does not match its order", sessionId); return payment.Order.ClientId; }

        var amountOk = session.AmountTotal == stripe.ToMinorUnits(payment.Amount)
                       && string.Equals(session.Currency, payment.Currency, StringComparison.OrdinalIgnoreCase);
        if (session.PaymentStatus == "paid" && amountOk) await MarkPaidAsync(payment, session.PaymentIntentId);
        else if (session.Status == "expired" && payment.Status == "Pending")
        {
            payment.Status = "Failed"; payment.FailureReason = "Checkout session expired."; payment.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
        }
        else if (session.PaymentStatus == "paid" && !amountOk)
            log.LogError("Stripe session {Id} was paid with an unexpected amount; order {Order} left unpaid for review", sessionId, payment.Order.ClientId);
        await tx.CommitAsync();
        return payment.Order.ClientId;
    }

    public Task<bool> IsOrderPaidAsync(string id) => db.Orders.AnyAsync(o=>o.ClientId==id && o.PaymentStatus=="Paid");

    async Task MarkPaidAsync(Payment payment, string? paymentIntentId)
    {
        if (payment.Status == "Paid") return;
        var order = payment.Order!;
        payment.Status = "Paid"; payment.ProviderPaymentId = paymentIntentId; payment.PaidAt = DateTime.UtcNow; payment.UpdatedAt = DateTime.UtcNow;
        order.PaymentStatus = "Paid";
        order.UpdatedAt = DateTime.UtcNow;
        await notifications.NotifyAsync(order.CustomerId, AppRoles.Customer, "PAYMENT_RECEIVED", "Payment received",
            $"We received your card payment for order {order.OrderNumber}.", order.ClientId, $"{payment.ClientId}:paid:customer");
        foreach (var shop in order.Fulfillments.Select(f => f.ShopOwnerId).Distinct())
            await notifications.NotifyAsync(shop, AppRoles.ShopOwner, "ORDER_PAID", "Order paid",
                $"Order {order.OrderNumber} was paid by card.", order.ClientId, $"{payment.ClientId}:paid:{shop}");
        await db.SaveChangesAsync();
    }

    public async Task MarkSessionFailedAsync(string sessionId, string reason)
    {
        var payment = await db.Payments.Include(p => p.ProviderSubscription).Include(p => p.CustomerSubscription)
            .FirstOrDefaultAsync(p => p.TransactionReference == sessionId && p.Provider == "Stripe");
        if (payment == null || payment.Status != "Pending") return;
        await FailSubscriptionAsync(payment, reason);
    }

    // =====================================================================================================
    // Subscriptions: plan from the database, card payment on Stripe, activation only after Stripe confirms.
    // =====================================================================================================

    static string AudienceFor(string role) => role == AppRoles.Customer ? "Customer" : "Provider";

    public async Task<Start> StartSubscriptionCheckoutAsync(ApplicationUser user, string? planKey, string baseUrl, string returnPage)
    {
        if (!stripe.Options.Configured) return new(false, "Card payment is not available yet.");
        if (user.AppRole is not (AppRoles.Customer or AppRoles.ShopOwner or AppRoles.EventCoordinator)) return new(false, "This account can't buy a subscription.");
        if (user.AppRole != AppRoles.Customer && (user.AccountApprovalStatus != "Approved" || user.PasswordOnboardingStatus != "Complete"))
            return new(false, "Complete approved account onboarding before subscribing.");
        var plan = await db.SubscriptionPlans.FirstOrDefaultAsync(p => p.PlanKey == planKey);
        if (plan == null || plan.Status != "Active" || plan.Audience != AudienceFor(user.AppRole)) return new(false, "The selected plan is unavailable.");
        if (plan.Price <= 0) return new(false, "This plan has no price to pay.");

        // Customers can't stack a second membership while one is active for more than 30 more days.
        if (user.AppRole == AppRoles.Customer && await db.CustomerSubscriptions.AnyAsync(s => s.CustomerId == user.Id && s.Status == "Active" && s.EndsAt > DateTime.UtcNow.AddDays(30)))
            return new(false, "Your membership is already active.");

        var charge = string.Equals(stripe.Options.Currency, "jod", StringComparison.OrdinalIgnoreCase)
            ? plan.Price : Math.Round(plan.Price * stripe.Options.JodRate, 2, MidpointRounding.AwayFromZero);
        var payment = new Payment
        {
            ClientId = Json.NewId("pay"), PayerUserId = user.Id, Amount = charge, Currency = stripe.Options.Currency.ToUpperInvariant(),
            Method = CardMethod, Provider = "Stripe", Status = "Pending"
        };
        string subClientId;
        if (user.AppRole == AppRoles.Customer)
        {
            var sub = new CustomerSubscription { ClientId = Json.NewId("csub"), CustomerId = user.Id, PlanKey = plan.PlanKey, Price = plan.Price, Status = "Pending", PaymentStatus = "Unpaid" };
            db.CustomerSubscriptions.Add(sub); payment.CustomerSubscription = sub; subClientId = sub.ClientId;
        }
        else
        {
            var sub = new ProviderSubscription { ClientId = Json.NewId("sub"), ProviderId = user.Id, PlanKey = plan.PlanKey, Amount = plan.Price, StartsAt = DateTime.UtcNow, Status = "Pending" };
            db.ProviderSubscriptions.Add(sub); payment.ProviderSubscription = sub; subClientId = sub.ClientId;
        }
        payment.RequestKey = $"subscription:{subClientId}";
        db.Payments.Add(payment);
        await db.SaveChangesAsync();

        try
        {
            var session = await stripe.CreateCheckoutAsync(
                reference: subClientId, description: $"{(plan.Name.Contains("lora", StringComparison.OrdinalIgnoreCase) ? plan.Name : "Elora " + plan.Name)} plan ({plan.Price:0.##} JOD, {plan.DurationDays} days)", amount: charge,
                customerEmail: user.Email, successUrl: $"{baseUrl}/api/payments/subscription-return?session_id={{CHECKOUT_SESSION_ID}}",
                cancelUrl: $"{new Uri(baseUrl).GetLeftPart(UriPartial.Authority)}{returnPage}?payment=cancelled", idempotencyKey: payment.ClientId,
                metadata: new Dictionary<string, string> { ["paymentId"] = payment.ClientId, ["subscriptionId"] = subClientId, ["plan"] = plan.PlanKey });
            payment.TransactionReference = session.Id; payment.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync();
            return new(true, null, session.Url);
        }
        catch (Exception ex)
        {
            payment.Status = "Failed"; payment.FailureReason = Trim(ex.Message, 400); payment.UpdatedAt = DateTime.UtcNow;
            if (payment.ProviderSubscription != null) payment.ProviderSubscription.Status = "Failed";
            if (payment.CustomerSubscription != null) payment.CustomerSubscription.Status = "Failed";
            await db.SaveChangesAsync();
            log.LogWarning(ex, "Stripe subscription checkout could not start for {User}", user.Id);
            return new(false, "The payment page could not be opened. Please try again.");
        }
    }

    async Task<Confirmed?> ConfirmSubscriptionSessionAsync(string sessionId)
    {
        await using var transaction = await db.Database.BeginTransactionAsync();
        var resource = "elora-subscription-payment:" + sessionId;
        await db.Database.ExecuteSqlInterpolatedAsync($"DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource={resource},@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=10000; IF @r<0 THROW 51000,'Payment is busy. Try again.',1;");
        var payment = await db.Payments
            .Include(p => p.ProviderSubscription).ThenInclude(s => s!.Plan)
            .Include(p => p.CustomerSubscription).ThenInclude(s => s!.Plan)
            .Include(p => p.PayerUser)
            .FirstOrDefaultAsync(p => p.TransactionReference == sessionId && p.Provider == "Stripe");
        if (payment == null) return null;
        var subId = payment.ProviderSubscription?.ClientId ?? payment.CustomerSubscription?.ClientId;
        if (subId == null) return null;
        var ownerResource = "elora-subscription-owner:" + payment.PayerUserId;
        await db.Database.ExecuteSqlInterpolatedAsync($"DECLARE @r int; EXEC @r=sys.sp_getapplock @Resource={ownerResource},@LockMode='Exclusive',@LockOwner='Transaction',@LockTimeout=10000; IF @r<0 THROW 51000,'Payment is busy. Try again.',1;");
        await db.Entry(payment.PayerUser).ReloadAsync();
        var role = payment.PayerUser.AppRole;
        var session = await stripe.GetCheckoutAsync(sessionId);
        if (session.ClientReferenceId != subId) { log.LogWarning("Stripe session {Id} does not match its subscription", sessionId); return null; }

        var amountOk = session.AmountTotal == stripe.ToMinorUnits(payment.Amount) && string.Equals(session.Currency, payment.Currency, StringComparison.OrdinalIgnoreCase);
        if (session.PaymentStatus == "paid" && amountOk) await ActivateAsync(payment, session.PaymentIntentId);
        else if (session.Status == "expired" && payment.Status == "Pending") await FailSubscriptionAsync(payment, "Checkout session expired.");
        else if (session.PaymentStatus == "paid" && !amountOk)
            log.LogError("Stripe session {Id} was paid with an unexpected amount; subscription {Sub} left inactive for review", sessionId, subId);
        await transaction.CommitAsync();
        return payment.Status == "Paid" ? new("subscription", subId, role) : null;
    }

    async Task ActivateAsync(Payment payment, string? paymentIntentId)
    {
        if (payment.Status == "Paid") return;
        var now = DateTime.UtcNow;
        var user = payment.PayerUser;
        payment.Status = "Paid"; payment.ProviderPaymentId = paymentIntentId; payment.PaidAt = now; payment.UpdatedAt = now;
        string planName; DateTime ends;
        if (payment.ProviderSubscription is { } ps)
        {
            // Renewals extend from the current end date, so paid days are never lost.
            var start = user.SubscriptionStatus == "Active" && user.SubscriptionExpiresAt > now ? user.SubscriptionExpiresAt.Value : now;
            ends = start.AddDays(ps.Plan.DurationDays);
            ps.StartsAt = start; ps.EndsAt = ends; ps.Status = "Active";
            user.SubscriptionStatus = "Active"; user.SubscriptionExpiresAt = ends;
            planName = ps.Plan.Name;
        }
        else
        {
            var cs = payment.CustomerSubscription!;
            var current = await db.CustomerSubscriptions.Where(s => s.CustomerId == user.Id && s.Status == "Active" && s.EndsAt > now && s.Id != cs.Id)
                .OrderByDescending(s => s.EndsAt).Select(s => s.EndsAt).FirstOrDefaultAsync();
            var start = current ?? now;
            ends = start.AddDays(cs.Plan.DurationDays);
            cs.StartsAt = start; cs.EndsAt = ends; cs.Status = "Active"; cs.PaymentStatus = "Paid";
            planName = cs.Plan.Name;
            // Earlier checkouts the customer abandoned are no longer waiting for payment.
            foreach (var stale in await db.CustomerSubscriptions.Where(s => s.CustomerId == user.Id && s.Status == "Pending" && s.Id != cs.Id).ToListAsync())
                stale.Status = "Cancelled";
        }
        var subId = payment.ProviderSubscription?.ClientId ?? payment.CustomerSubscription!.ClientId;
        await notifications.NotifyAsync(user.Id, user.AppRole, "SUBSCRIPTION_ACTIVATED", "Subscription activated",
            $"Your {planName} plan is active until {ends:dd MMM yyyy}.", subId, $"{subId}:active");
        foreach (var admin in await notifications.ActiveAdminIdsAsync())
            await notifications.NotifyAsync(admin, AppRoles.Admin, "PAYMENT_RECORDED", "Subscription payment received",
                $"{user.Name}: {planName} ({payment.Amount:0.00} {payment.Currency})", subId, $"{payment.ClientId}:admin:{admin}");
        await db.SaveChangesAsync();
    }

    async Task FailSubscriptionAsync(Payment payment, string reason)
    {
        payment.Status = "Failed"; payment.FailureReason = Trim(reason, 400); payment.UpdatedAt = DateTime.UtcNow;
        if (payment.ProviderSubscription is { Status: "Pending" } ps) ps.Status = "Failed";
        if (payment.CustomerSubscription is { Status: "Pending" } cs) cs.Status = "Failed";
        await db.SaveChangesAsync();
    }

    static string Trim(string s, int max) => s.Length > max ? s[..max] : s;
}
