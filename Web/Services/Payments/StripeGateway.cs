using System.Globalization;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json.Nodes;

namespace EventBox.Web.Services.Payments;

/// <summary>Stripe settings. Keys are read from User Secrets / environment variables, never from source files:
///   dotnet user-secrets set "Stripe:SecretKey" "sk_test_..."
///   dotnet user-secrets set "Stripe:PublishableKey" "pk_test_..."
///   dotnet user-secrets set "Stripe:WebhookSecret" "whsec_..."   (optional on localhost)</summary>
public sealed class StripeOptions
{
    public string? SecretKey { get; set; }
    public string? PublishableKey { get; set; }
    public string? WebhookSecret { get; set; }
    /// <summary>Currency Stripe charges in (lower case). Prices on the site stay in JOD.</summary>
    public string Currency { get; set; } = "usd";
    /// <summary>How many units of <see cref="Currency"/> one JOD is worth (JOD is pegged: 1 JOD = 1.41 USD).
    /// Use 1 if the account can charge JOD directly (Currency = "jod").</summary>
    public decimal JodRate { get; set; } = 1.41m;
    public bool Configured => !string.IsNullOrWhiteSpace(SecretKey) && SecretKey!.StartsWith("sk_", StringComparison.Ordinal);
    public bool TestMode => SecretKey?.StartsWith("sk_test_", StringComparison.Ordinal) == true;
}

/// <summary>Minimal Stripe Checkout client over the REST API (no third-party package).
/// The card is entered on Stripe's hosted page, so card data never reaches this server.</summary>
public sealed class StripeGateway(HttpClient http, Microsoft.Extensions.Options.IOptions<StripeOptions> options, ILogger<StripeGateway> log)
{
    readonly StripeOptions o = options.Value;
    public StripeOptions Options => o;

    static readonly HashSet<string> ZeroDecimal = ["bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga", "pyg", "rwf", "ugx", "vnd", "vuv", "xaf", "xof", "xpf"];
    static readonly HashSet<string> ThreeDecimal = ["bhd", "jod", "kwd", "omr", "tnd"];

    /// <summary>Amount in the currency's smallest unit. Stripe needs three-decimal amounts rounded to a multiple of 10.</summary>
    public long ToMinorUnits(decimal amount)
    {
        var c = o.Currency.ToLowerInvariant();
        if (ZeroDecimal.Contains(c)) return (long)Math.Round(amount, MidpointRounding.AwayFromZero);
        if (ThreeDecimal.Contains(c)) return (long)Math.Round(amount * 100m, MidpointRounding.AwayFromZero) * 10;
        return (long)Math.Round(amount * 100m, MidpointRounding.AwayFromZero);
    }

    HttpRequestMessage Request(HttpMethod method, string path)
    {
        var req = new HttpRequestMessage(method, "https://api.stripe.com/v1/" + path);
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", o.SecretKey);
        return req;
    }

    public sealed record Session(string Id, string? Url, string? PaymentStatus, string? Status, long? AmountTotal, string? Currency, string? ClientReferenceId, string? PaymentIntentId);

    static Session ToSession(JsonObject j) => new(
        j["id"]?.GetValue<string>() ?? "", j["url"]?.GetValue<string>(), j["payment_status"]?.GetValue<string>(), j["status"]?.GetValue<string>(),
        j["amount_total"]?.GetValue<long>(), j["currency"]?.GetValue<string>(), j["client_reference_id"]?.GetValue<string>(),
        j["payment_intent"] is JsonValue pi ? pi.GetValue<string>() : (j["payment_intent"] as JsonObject)?["id"]?.GetValue<string>());

    /// <summary>Creates a hosted Checkout session for one order total.</summary>
    public async Task<Session> CreateCheckoutAsync(string reference, string description, decimal amount, string? customerEmail,
        string successUrl, string cancelUrl, string idempotencyKey, IDictionary<string, string> metadata)
    {
        if (!o.Configured) throw new InvalidOperationException("Card payment is not configured yet.");
        var form = new List<KeyValuePair<string, string>>
        {
            new("mode", "payment"),
            new("client_reference_id", reference),
            new("success_url", successUrl),
            new("cancel_url", cancelUrl),
            new("line_items[0][quantity]", "1"),
            new("line_items[0][price_data][currency]", o.Currency.ToLowerInvariant()),
            new("line_items[0][price_data][unit_amount]", ToMinorUnits(amount).ToString(CultureInfo.InvariantCulture)),
            new("line_items[0][price_data][product_data][name]", description),
            new("allowed_payment_method_types[0]", "card"),
        };
        if (!string.IsNullOrWhiteSpace(customerEmail)) form.Add(new("customer_email", customerEmail));
        foreach (var (k, v) in metadata) { form.Add(new($"metadata[{k}]", v)); form.Add(new($"payment_intent_data[metadata][{k}]", v)); }
        using var req = Request(HttpMethod.Post, "checkout/sessions");
        req.Headers.Add("Idempotency-Key", idempotencyKey);
        req.Content = new FormUrlEncodedContent(form);
        return ToSession(await SendAsync(req));
    }

    public async Task<Session> GetCheckoutAsync(string sessionId)
    {
        using var req = Request(HttpMethod.Get, "checkout/sessions/" + Uri.EscapeDataString(sessionId));
        return ToSession(await SendAsync(req));
    }

    /// <summary>Closes an open hosted page, so it can no longer be paid. Stripe refuses this when it is not open.</summary>
    public async Task<Session> ExpireCheckoutAsync(string sessionId)
    {
        using var req = Request(HttpMethod.Post, "checkout/sessions/" + Uri.EscapeDataString(sessionId) + "/expire");
        return ToSession(await SendAsync(req));
    }

    /// <summary>Full refund of a captured payment.</summary>
    public async Task<string> RefundAsync(string paymentIntentId, string idempotencyKey)
    {
        using var req = Request(HttpMethod.Post, "refunds");
        req.Headers.Add("Idempotency-Key", idempotencyKey);
        req.Content = new FormUrlEncodedContent([new("payment_intent", paymentIntentId)]);
        var j = await SendAsync(req);
        return j["id"]?.GetValue<string>() ?? "";
    }

    async Task<JsonObject> SendAsync(HttpRequestMessage req)
    {
        using var res = await http.SendAsync(req);
        var body = await res.Content.ReadAsStringAsync();
        var json = JsonNode.Parse(body) as JsonObject ?? new JsonObject();
        if (!res.IsSuccessStatusCode)
        {
            var message = json["error"]?["message"]?.GetValue<string>() ?? "The payment provider rejected the request.";
            log.LogWarning("Stripe {Status}: {Message}", (int)res.StatusCode, message);
            throw new InvalidOperationException(message);
        }
        return json;
    }

    /// <summary>Checks the Stripe-Signature header (HMAC-SHA256 of "t.payload" with the webhook secret, 5-minute tolerance).</summary>
    public bool VerifyWebhook(string payload, string? signatureHeader)
    {
        if (string.IsNullOrWhiteSpace(o.WebhookSecret) || string.IsNullOrWhiteSpace(signatureHeader)) return false;
        string? t = null; var v1 = new List<string>();
        foreach (var part in signatureHeader.Split(','))
        {
            var kv = part.Split('=', 2);
            if (kv.Length != 2) continue;
            if (kv[0] == "t") t = kv[1];
            else if (kv[0] == "v1") v1.Add(kv[1]);
        }
        if (t == null || v1.Count == 0 || !long.TryParse(t, out var ts)) return false;
        if (Math.Abs(DateTimeOffset.UtcNow.ToUnixTimeSeconds() - ts) > 300) return false;
        var expected = HMACSHA256.HashData(Encoding.UTF8.GetBytes(o.WebhookSecret), Encoding.UTF8.GetBytes(t + "." + payload));
        foreach (var sig in v1)
        {
            try { if (CryptographicOperations.FixedTimeEquals(expected, Convert.FromHexString(sig))) return true; } catch (FormatException) { }
        }
        return false;
    }
}
