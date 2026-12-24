using System.Diagnostics;
using System.Text.Json.Nodes;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai;

public sealed record AiHealthReport(string Status, bool Enabled, bool Reachable, string ConfiguredModel, bool ModelInstalled,
    IReadOnlyList<string> ModelCapabilities, bool? SupportsTools, bool? GenerationOk, long? GenerationMs, long CheckMs,
    string? Problem, int ActiveGenerations, int GenerationSlots, IReadOnlyDictionary<string, bool> Features,
    IReadOnlyDictionary<string, object> Metrics, DateTime CheckedAt);

/// <summary>Internal AI health check: connectivity, configured model presence and capabilities, and optionally a tiny
/// real generation. Problems are reported as categories, never raw exception text or endpoints. Admin-only.</summary>
public sealed class AiHealthService(IAiModelClient client, AiRequestGate gate, AiMetrics metrics, AiPromptManager prompts,
    IOptions<AiOptions> options, ILogger<AiHealthService> log)
{
    public async Task<AiHealthReport> CheckAsync(bool probeGeneration, CancellationToken ct)
    {
        var o = options.Value; var watch = Stopwatch.StartNew();
        var features = prompts.Definitions.ToDictionary(d => d.Feature, d => o.FeatureEnabled(d.Feature));
        bool reachable = false, installed = false; bool? generationOk = null, tools = null; long? generationMs = null;
        IReadOnlyList<string> caps = []; string? problem = null; string? model = null;
        try
        {
            var models = await client.ListModelsAsync(TimeSpan.FromSeconds(o.HealthTimeoutSeconds), ct);
            reachable = true;
            model = AiService.MatchModel(models.Select(m => m.Name), o.Model);
            installed = model != null;
            gate.CacheModel(model, installed ? AiFailureKind.None : AiFailureKind.ModelUnavailable);
            if (installed)
            {
                caps = models.First(m => m.Name == model).Capabilities;
                tools = caps.Count == 0 ? null : caps.Contains("tools", StringComparer.OrdinalIgnoreCase);
            }
            else problem = "The configured model is unavailable from the selected AI provider.";
        }
        catch (AiProviderException ex) { problem = ex.Kind == AiFailureKind.Timeout ? "The AI provider did not answer in time." : "The AI provider is unavailable. Check the server API key and provider configuration."; }

        if (probeGeneration && installed)
        {
            // Runs through the shared slot so a health probe never competes with customer requests on the GPU.
            if (!await gate.WaitForSlotAsync(TimeSpan.FromSeconds(5), ct)) problem = "All generation slots are busy; generation probe skipped.";
            else
            {
                var probe = Stopwatch.StartNew();
                try
                {
                    var schema = new JsonObject { ["type"] = "object", ["properties"] = new JsonObject { ["ok"] = new JsonObject { ["type"] = "boolean" } }, ["required"] = new JsonArray("ok") };
                    // Cloud models may include framing/thinking tokens; 16 truncates an otherwise healthy response.
                    var probeTokens = o.Provider == "Gemini" ? 256 : 16;
                    var answer = await client.ChatAsync(new AiModelRequest(model!, [new("user", "Health check. Answer with JSON {\"ok\": true}.")], schema, 0, probeTokens, o.ContextLength, TimeSpan.FromSeconds(Math.Min(o.TimeoutSeconds, 60))), ct);
                    generationOk = AiResponseValidator.ParseObject(answer.Content, schema)["ok"]?.GetValue<bool>() == true;
                    if (generationOk != true) problem = "The model answered, but not with the expected content.";
                }
                catch (Exception ex) when (ex is AiProviderException or InvalidDataException or System.Text.Json.JsonException or InvalidOperationException)
                {
                    generationOk = false;
                    problem = ex is AiProviderException { Kind: AiFailureKind.Timeout } ? "The model did not answer in time." : "The model did not return a valid answer.";
                }
                finally { gate.ReleaseSlot(); generationMs = probe.ElapsedMilliseconds; }
            }
        }

        var status = !o.Enabled ? "Disabled" : !reachable ? "Unhealthy" : !installed || generationOk == false ? "Degraded" : "Healthy";
        if (status != "Healthy" && status != "Disabled") log.LogWarning("AI health {Status}: {Problem}", status, problem);
        return new(status, o.Enabled, reachable, o.Model, installed, caps, tools, generationOk, generationMs, watch.ElapsedMilliseconds,
            problem, gate.ActiveGenerations, gate.SlotLimit, features,
            metrics.Snapshot().Concat(metrics.ToolSnapshot().Select(t => KeyValuePair.Create("tool:" + t.Key, t.Value))).ToDictionary(p => p.Key, p => p.Value), DateTime.UtcNow);
    }
}

/// <summary>Logs a clear diagnostic shortly after startup when Ollama or the configured model is missing. Never blocks startup.</summary>
public sealed class AiStartupDiagnostics(IServiceScopeFactory scopes, IOptions<AiOptions> options, IConfiguration configuration, ILogger<AiStartupDiagnostics> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var o = options.Value;
        if (configuration.GetSection(AiOptions.LegacySection).GetChildren().Any())
            log.LogWarning("Configuration section \"{Legacy}\" is no longer read. Move its values to \"{Section}\" (for example Ai:Model, Ai:BaseUrl, Ai:TimeoutSeconds).", AiOptions.LegacySection, AiOptions.Section);
        if (!o.Enabled) { log.LogInformation("AI features are disabled by configuration (Ai:Enabled = false)."); return; }
        try
        {
            await Task.Delay(TimeSpan.FromSeconds(2), stoppingToken);
            using var scope = scopes.CreateScope();
            var report = await scope.ServiceProvider.GetRequiredService<AiHealthService>().CheckAsync(false, stoppingToken);
            if (report.Status == "Healthy")
                log.LogInformation("AI ready: model {Model} is installed (tools capability: {Tools}); {Slots} generation slot(s).", o.Model, report.SupportsTools?.ToString() ?? "unknown", report.GenerationSlots);
            else
                log.LogWarning("AI not ready ({Status}): {Problem} Configured model {Model}. AI features will use their non-AI fallback until this is fixed.", report.Status, report.Problem, o.Model);
        }
        catch (OperationCanceledException) { }
    }
}

