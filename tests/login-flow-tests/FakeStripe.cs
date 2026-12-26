using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Http;

[assembly: HostingStartup(typeof(FakeStripeStartup))]

/// <summary>Test only. With ASPNETCORE_HOSTINGSTARTUPASSEMBLIES=LoginFlowTests and FAKE_STRIPE_URL set, the isolated
/// site sends its Stripe calls to a local fake (tests/payment-cycle/fake-stripe.cjs). No real payment can happen.</summary>
public sealed class FakeStripeStartup : IHostingStartup
{
    public void Configure(IWebHostBuilder builder)
    {
        var url = Environment.GetEnvironmentVariable("FAKE_STRIPE_URL");
        if (url?.StartsWith("http://127.0.0.1:", StringComparison.Ordinal) != true) return;
        builder.ConfigureServices(s => s.AddSingleton<IHttpMessageHandlerBuilderFilter>(new Filter(new Uri(url))));
    }
    sealed class Filter(Uri target) : IHttpMessageHandlerBuilderFilter
    {
        public Action<HttpMessageHandlerBuilder> Configure(Action<HttpMessageHandlerBuilder> next) => b =>
        {
            next(b);
            if (b.Name == "StripeGateway") b.PrimaryHandler = new Redirect(target) { InnerHandler = new SocketsHttpHandler() };
        };
    }
    sealed class Redirect(Uri target) : DelegatingHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct)
        {
            if (r.RequestUri!.Host != "api.stripe.com") throw new InvalidOperationException("Unexpected payment host.");
            r.RequestUri = new Uri(target, r.RequestUri.PathAndQuery);
            return base.SendAsync(r, ct);
        }
    }
}
