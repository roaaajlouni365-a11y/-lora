using System.Text.Json.Nodes;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Payments;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;

namespace EventBox.Web.Controllers.Api;

public sealed class CheckoutRequest
{
    public string? OrderId { get; set; }
}

/// <summary>Card payments (Stripe Checkout) for the Customer area.</summary>
[Route("{areaPrefix:regex(^(Customer)$)}/api/payments")]
public sealed class PaymentsApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, PaymentService payments)
    : AreaApiController(accounts, sync, antiforgery)
{
    string BaseUrl => $"{Request.Scheme}://{Request.Host}";

    /// <summary>Whether the card option can be offered (never exposes the secret key).</summary>
    [HttpGet("config")]
    public IActionResult Config() => Ok(new { cardEnabled = payments.CardEnabled, testMode = payments.TestMode, currency = payments.ChargeCurrency, jodRate = payments.JodRate });

    /// <summary>Opens a Stripe Checkout session for an unpaid card order of the signed-in customer.</summary>
    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutRequest request)
    {
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "Please sign in to pay for your order." });
        if (string.IsNullOrWhiteSpace(request.OrderId)) return Ok(new { ok = false, message = "Order not found." });
        var result = await payments.StartOrderCheckoutAsync(user, request.OrderId, BaseUrl);
        return Ok(new { ok = result.Ok, message = result.Message, url = result.Url });
    }

    /// <summary>Changes an unpaid card order to Cash on Delivery, after a failed or cancelled card payment.</summary>
    [HttpPost("pay-on-delivery")]
    public async Task<IActionResult> PayOnDelivery([FromBody] CheckoutRequest request)
    {
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "Please sign in to pay for your order." });
        if (string.IsNullOrWhiteSpace(request.OrderId)) return Ok(new { ok = false, message = "Order not found." });
        var result = await payments.SwitchToCashAsync(user, request.OrderId);
        return Ok(new { ok = result.Ok, message = result.Message });
    }

    /// <summary>Stripe sends the customer back here; the session is verified with Stripe before anything is recorded.</summary>
    [HttpGet("return")]
    public async Task<IActionResult> Return([FromQuery(Name = "session_id")] string? sessionId)
    {
        string? orderId = null;
        if (!string.IsNullOrWhiteSpace(sessionId))
        {
            try { orderId = await payments.ConfirmSessionAsync(sessionId); }
            catch (Exception) { /* the webhook will still record the result */ }
        }
        var page = "/Customer/customer.html/" + (orderId == null ? "customer-orders.html" : "customer-order-confirmation.html?id=" + Uri.EscapeDataString(orderId) + (await payments.IsOrderPaidAsync(orderId) ? "&payment=success" : "&payment=pending"));
        return Redirect(page);
    }
}

public sealed class SubscriptionCheckoutRequest
{
    public string? PlanId { get; set; }
}

/// <summary>Subscription card payments for Customers (membership) and Shop Owners / Coordinators (provider plans).</summary>
[Route("{areaPrefix:regex(^(Customer|shopOwner|EventCoordinator)$)}/api/payments")]
public sealed class SubscriptionPaymentsApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery, PaymentService payments)
    : AreaApiController(accounts, sync, antiforgery)
{
    string AreaBase => $"{Request.Scheme}://{Request.Host}/{Area.UrlPrefix}";
    string SubscriptionPage => Area.PageUrl(Area.PagePrefix + "subscription");

    [HttpGet("subscription-config")]
    public IActionResult Config() => Ok(new { cardEnabled = payments.CardEnabled, testMode = payments.TestMode, currency = payments.ChargeCurrency, jodRate = payments.JodRate });

    /// <summary>Opens Stripe Checkout for one plan. The plan, price and eligibility come from the database.</summary>
    [HttpPost("subscription-checkout")]
    public async Task<IActionResult> Checkout([FromBody] SubscriptionCheckoutRequest request)
    {
        var user = await CurrentUserAsync();
        if (user == null) return Ok(new { ok = false, message = "Please sign in again to subscribe." });
        var result = await payments.StartSubscriptionCheckoutAsync(user, request.PlanId, AreaBase, SubscriptionPage);
        return Ok(new { ok = result.Ok, message = result.Message, url = result.Url });
    }

    /// <summary>Stripe returns here; the session is re-read from Stripe before the subscription is activated.</summary>
    [HttpGet("subscription-return")]
    public async Task<IActionResult> Return([FromQuery(Name = "session_id")] string? sessionId)
    {
        var ok = false;
        if (!string.IsNullOrWhiteSpace(sessionId))
        {
            try { ok = (await payments.ConfirmAnySessionAsync(sessionId)) != null; }
            catch (Exception) { /* the webhook will still record the result */ }
        }
        return Redirect(SubscriptionPage + (ok ? "?payment=success" : "?payment=pending"));
    }
}

/// <summary>Stripe webhook. No sign-in and no anti-forgery token (Stripe cannot send one); every call must carry a
/// valid Stripe-Signature for the configured webhook secret, and the session is re-read from Stripe.</summary>
[ApiController]
[Route("api/payments/stripe")]
[IgnoreAntiforgeryToken]
public sealed class StripeWebhookController(StripeGateway stripe, PaymentService payments, ILogger<StripeWebhookController> log) : ControllerBase
{
    [HttpPost("webhook")]
    public async Task<IActionResult> Webhook()
    {
        string payload;
        using (var reader = new StreamReader(Request.Body)) payload = await reader.ReadToEndAsync();
        if (!stripe.VerifyWebhook(payload, Request.Headers["Stripe-Signature"])) return BadRequest();
        JsonObject? evt;
        try { evt = JsonNode.Parse(payload) as JsonObject; } catch { return BadRequest(); }
        var type = evt?["type"]?.GetValue<string>();
        var sessionId = evt?["data"]?["object"]?["id"]?.GetValue<string>();
        if (sessionId == null) return Ok();
        try
        {
            switch (type)
            {
                case "checkout.session.completed":
                case "checkout.session.async_payment_succeeded":
                    await payments.ConfirmAnySessionAsync(sessionId); break;
                case "checkout.session.expired":
                    await payments.MarkSessionFailedAsync(sessionId, "Checkout session expired."); break;
                case "checkout.session.async_payment_failed":
                    await payments.MarkSessionFailedAsync(sessionId, "The payment failed."); break;
            }
        }
        catch (Exception ex)
        {
            log.LogError(ex, "Stripe webhook {Type} for {Session} failed", type, sessionId);
            return StatusCode(500); // Stripe retries
        }
        return Ok();
    }
}
