using EventBox.Web.Data;
using EventBox.Web.Services.Ai;
using EventBox.Web.Services.Ai.Assistant;
using EventBox.Web.Services.Ai.Search;
using Microsoft.AspNetCore.Builder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

if (args.Length != 1 || !Directory.Exists(args[0]))
{
    Console.Error.WriteLine("Pass the absolute path to the Web project as the only argument.");
    return 1;
}
var builder = WebApplication.CreateBuilder(new WebApplicationOptions {
    ApplicationName = typeof(AppDbContext).Assembly.GetName().Name,
    ContentRootPath = Path.GetFullPath(args[0]),
    EnvironmentName = "Development"
});
var localUrl = builder.Configuration["LocalInference:BaseUrl"] ?? "http://localhost:11434";
if (!Uri.TryCreate(localUrl, UriKind.Absolute, out var uri) || !uri.IsLoopback || uri.Scheme != "http")
    throw new InvalidOperationException("Indexing requires a loopback Ollama HTTP endpoint.");
builder.Configuration.AddInMemoryCollection(new Dictionary<string, string?> {
    ["Ai:Provider"] = "Ollama", ["Ai:BaseUrl"] = localUrl,
    ["Ai:Model"] = builder.Configuration["LocalInference:Model"] ?? "elora-qwen:8b",
    ["Ai:Embeddings:Enabled"] = "true"
});
var connection = builder.Configuration.GetConnectionString("EventBox")
    ?? throw new InvalidOperationException("ConnectionStrings:EventBox is missing.");
builder.Logging.ClearProviders();
builder.Services.AddDbContext<AppDbContext>(o => o.UseSqlServer(connection));
builder.Services.AddEloraAi(builder.Configuration);
builder.Services.AddOptions<AiEmbeddingOptions>().Bind(builder.Configuration.GetSection(AiEmbeddingOptions.Section));
builder.Services.AddHttpClient<OllamaEmbeddingClient>(c => c.Timeout = Timeout.InfiniteTimeSpan);
builder.Services.AddSingleton<ProductVectorIndex>();
builder.Services.AddSingleton<SupportKnowledge>();
builder.Services.AddMemoryCache();
builder.Services.AddScoped<SiteKnowledgeService>();
await using var app = builder.Build();
// Do not start the web host or its hosted services. The indexer only reads public rows.
using var scope = app.Services.CreateScope();
var count = await scope.ServiceProvider.GetRequiredService<SiteKnowledgeService>().ExportPublicIndexAsync(CancellationToken.None);
Console.WriteLine($"Indexed {count} distinct public texts into App_Data/ai-knowledge/public-v1.json.");
return 0;

