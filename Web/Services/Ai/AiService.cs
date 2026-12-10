using System.Collections.Concurrent;
using System.Diagnostics;
using System.Diagnostics.Metrics;
using System.Text.Json;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai;

/// <summary>Central model access: feature switches, prompt assembly, the shared generation slot, bounded retries,
/// structured logging and metrics. Logs carry feature, request id, model, outcome and timings — never prompts,
/// customer text or raw answers.</summary>
public sealed class AiService(IAiModelClient client, AiPromptManager prompts, AiRequestGate gate, AiMetrics metrics,
    IOptions<AiOptions> options, ILogger<AiService> log) : IAiService
{
    AiOptions O => options.Value;

    public bool IsFeatureEnabled(string feature) => O.FeatureEnabled(feature);
    public AiFeatureOptions FeatureOptions(string feature) => O.Feature(feature);
    public IDisposable BeginUserRequest(string feature, string userKey) => gate.BeginUserRequest(feature, userKey, O.Feature(feature));

    public async Task<AiStatus> StatusAsync(string feature, CancellationToken ct)
    {
        if (!IsFeatureEnabled(feature)) return new(false, null, AiFailureKind.Disabled);
        var (model, failure) = await ResolveModelAsync(ct);
        return new(model != null, model, failure);
    }

    /// <summary>The configured model if Ollama lists it (cached briefly). The configured model is never replaced.</summary>
    internal async Task<(string? Model, AiFailureKind Failure)> ResolveModelAsync(CancellationToken ct)
    {
        var o = O;
        if (gate.CachedModel(o.StatusCacheSeconds) is { } cached) return cached;
        try
        {
            var installed = await client.ListModelsAsync(TimeSpan.FromSeconds(o.HealthTimeoutSeconds), ct);
            var match = MatchModel(installed.Select(m => m.Name), o.Model);
            return gate.CacheModel(match, match == null ? AiFailureKind.ModelUnavailable : AiFailureKind.None);
        }
        catch (AiProviderException ex) { return gate.CacheModel(null, ex.Kind is AiFailureKind.Timeout or AiFailureKind.InvalidResponse ? AiFailureKind.Unavailable : ex.Kind); }
    }

    /// <summary>Exact name, or a bare family name ("gemma3") matching an installed tag of that family.</summary>
    public static string? MatchModel(IEnumerable<string> installed, string configured) =>
        installed.FirstOrDefault(n => n.Equals(configured, StringComparison.OrdinalIgnoreCase)
            || (!configured.Contains(':') && n.Split(':')[0].Equals(configured, StringComparison.OrdinalIgnoreCase)));

    public async Task<AiResult<T>> GenerateJsonAsync<T>(AiRequest request, Func<string, T> parse, CancellationToken ct)
    {
        var o = O; var feature = o.Feature(request.Feature);
        var definition = prompts.Get(request.Feature);
        var watch = Stopwatch.StartNew();
        using var scope = log.BeginScope(new Dictionary<string, object> { ["AiFeature"] = request.Feature, ["AiRequestId"] = request.RequestId });
        AiResult<T> Finish(AiResult<T> result)
        {
            metrics.Record(request.Feature, result.Success, result.Failure, result.DurationMs, result.PromptTokens, result.OutputTokens);
            if (result.Success)
                log.LogInformation("AI {Feature} request {RequestId} succeeded with {Model} (prompt {PromptVersion}) in {DurationMs} ms after {Attempts} attempt(s); tokens in/out {PromptTokens}/{OutputTokens}",
                    request.Feature, request.RequestId, result.Model, result.PromptVersion, result.DurationMs, result.Attempts, result.PromptTokens, result.OutputTokens);
            else
                log.LogWarning("AI {Feature} request {RequestId} failed: {Failure} (model {Model}, prompt {PromptVersion}) after {DurationMs} ms and {Attempts} attempt(s)",
                    request.Feature, request.RequestId, result.Failure, result.Model ?? "-", result.PromptVersion, result.DurationMs, result.Attempts);
            return result;
        }

        if (!o.FeatureEnabled(request.Feature)) return Finish(AiResult<T>.Fail(AiFailureKind.Disabled, null, definition.Version, 0, 0, request.RequestId));
        var messages = prompts.BuildMessages(request);
        if (messages.Sum(m => m.Content.Length) > o.MaxPromptCharacters)
            return Finish(AiResult<T>.Fail(AiFailureKind.PromptTooLarge, null, definition.Version, 0, watch.ElapsedMilliseconds, request.RequestId));

        var (model, resolveFailure) = await ResolveModelAsync(ct);
        if (model == null) return Finish(AiResult<T>.Fail(resolveFailure, null, definition.Version, 0, watch.ElapsedMilliseconds, request.RequestId));

        if (!await gate.WaitForSlotAsync(TimeSpan.FromSeconds(o.QueueTimeoutSeconds), ct))
            return Finish(AiResult<T>.Fail(AiFailureKind.Busy, model, definition.Version, 0, watch.ElapsedMilliseconds, request.RequestId));
        var attempts = 0; int transientLeft = o.MaxTransientRetries, invalidLeft = o.MaxInvalidOutputRetries;
        var failure = AiFailureKind.None;
        try
        {
            var modelRequest = new AiModelRequest(model, messages, request.Schema, feature.Temperature ?? o.Temperature,
                feature.MaxOutputTokens ?? o.MaxOutputTokens, o.ContextLength, TimeSpan.FromSeconds(o.TimeoutSeconds));
            while (true)
            {
                attempts++;
                try
                {
                    var answer = await client.ChatAsync(modelRequest, ct);
                    // An answer cut off by the output-token limit is never repaired or completed. The same limit would
                    // cut a retry off again, so it fails at once and the feature uses its labelled fallback.
                    if (answer.DoneReason == "length")
                    {
                        failure = AiFailureKind.Truncated;
                        metrics.RecordValidationFailure(request.Feature, AiValidationStage.Truncated);
                        log.LogWarning("AI {Feature} request {RequestId} answer was cut off by the output limit on attempt {Attempt}", request.Feature, request.RequestId, attempts);
                        break;
                    }
                    try
                    {
                        var value = parse(answer.Content);
                        if (value is IAiParsed { Recovered: true }) metrics.RecordRecovery(request.Feature);
                        return Finish(new(true, value, AiFailureKind.None, model, definition.Version, attempts, watch.ElapsedMilliseconds, answer.PromptTokens, answer.OutputTokens, request.RequestId));
                    }
                    catch (Exception ex) when (ex is JsonException or InvalidDataException or InvalidOperationException or FormatException)
                    {
                        failure = AiFailureKind.InvalidOutput;
                        var stage = ex is AiContractException ce ? ce.Stage : ex is JsonException ? AiValidationStage.Syntax : AiValidationStage.Schema;
                        metrics.RecordValidationFailure(request.Feature, stage);
                        log.LogWarning("AI {Feature} request {RequestId} answer rejected at stage {Stage} on attempt {Attempt} ({Type})", request.Feature, request.RequestId, stage, attempts, ex.GetType().Name);
                        if (invalidLeft-- <= 0) break;
                    }
                }
                catch (AiProviderException ex)
                {
                    failure = ex.Kind;
                    if (ex.Kind == AiFailureKind.Timeout) log.LogWarning("AI {Feature} request {RequestId} timed out after {TimeoutSeconds} s", request.Feature, request.RequestId, o.TimeoutSeconds);
                    if (ex.Kind is AiFailureKind.ModelUnavailable or AiFailureKind.Unavailable) gate.ForgetModel(); // status re-checks next time
                    var retry = ex.Transient ? transientLeft-- > 0 : ex.Kind is AiFailureKind.InvalidResponse or AiFailureKind.EmptyResponse && invalidLeft-- > 0;
                    if (!retry) break;
                    if (ex.Transient && o.RetryDelayMilliseconds > 0) await Task.Delay(o.RetryDelayMilliseconds, ct);
                }
            }
        }
        finally { gate.ReleaseSlot(); }
        return Finish(AiResult<T>.Fail(failure, model, definition.Version, attempts, watch.ElapsedMilliseconds, request.RequestId));
    }
}

/// <summary>Process-wide limits shared by every feature: the generation slots for the local model, per-user duplicate
/// and rate guards, and a short cache of the resolved model.</summary>
public sealed class AiRequestGate(IOptions<AiOptions> options)
{
    readonly int limit = Math.Clamp(options.Value.MaxConcurrentRequests, 1, 8);
    readonly SemaphoreSlim slots = new(Math.Clamp(options.Value.MaxConcurrentRequests, 1, 8));
    readonly ConcurrentDictionary<string, byte> inFlight = new();
    readonly ConcurrentDictionary<string, Queue<DateTime>> recent = new();
    (string? Model, AiFailureKind Failure, DateTime At)? model;

    public int SlotLimit => limit;
    public int ActiveGenerations => limit - slots.CurrentCount;
    public int UserRequestsInFlight => inFlight.Count;

    /// <summary>Waits up to <paramref name="wait"/> for a generation slot (the limit is fixed at startup).</summary>
    public Task<bool> WaitForSlotAsync(TimeSpan wait, CancellationToken ct) => slots.WaitAsync(wait, ct);
    public void ReleaseSlot() => slots.Release();

    public IDisposable BeginUserRequest(string feature, string userKey, AiFeatureOptions options)
    {
        var key = feature + "|" + userKey;
        if (!inFlight.TryAdd(key, 0)) throw new AiRequestRejectedException(409);
        try
        {
            var q = recent.GetOrAdd(key, _ => new Queue<DateTime>());
            lock (q)
            {
                var window = TimeSpan.FromMinutes(options.WindowMinutes);
                while (q.Count > 0 && DateTime.UtcNow - q.Peek() > window) q.Dequeue();
                if (q.Count >= options.RequestsPerWindow) throw new AiRequestRejectedException(429);
                q.Enqueue(DateTime.UtcNow);
            }
        }
        catch { inFlight.TryRemove(key, out _); throw; }
        return new Lease(() => inFlight.TryRemove(key, out _));
    }

    public (string?, AiFailureKind)? CachedModel(int seconds)
    {
        var m = model;
        return m is { } c && DateTime.UtcNow - c.At < TimeSpan.FromSeconds(seconds) ? (c.Model, c.Failure) : null;
    }
    public (string?, AiFailureKind) CacheModel(string? name, AiFailureKind failure) { model = (name, failure, DateTime.UtcNow); return (name, failure); }
    public void ForgetModel() => model = null;

    sealed class Lease(Action release) : IDisposable
    {
        int done;
        public void Dispose() { if (Interlocked.Exchange(ref done, 1) == 0) release(); }
    }
}

/// <summary>In-process AI metrics per feature, also published as System.Diagnostics.Metrics instruments ("Elora.Ai")
/// for dotnet-counters / OpenTelemetry. The snapshot is the data source for a future Admin AI monitoring page.</summary>
public sealed class AiMetrics : IDisposable
{
    public sealed class FeatureStats
    {
        public long Requests, Successes, Failures, Fallbacks, ValidationFailures, Recoveries, TotalDurationMs, MaxDurationMs;
        public readonly ConcurrentDictionary<string, long> ValidationFailuresByStage = new();
        public long? LastDurationMs; public string? LastFailure; public DateTime? LastRequestAt, LastSuccessAt;
        public readonly ConcurrentDictionary<string, long> FailuresByKind = new();
    }

    readonly ConcurrentDictionary<string, FeatureStats> stats = new(StringComparer.OrdinalIgnoreCase);
    readonly ConcurrentDictionary<string, Tools.AiToolStats> toolStats = new(StringComparer.Ordinal);
    readonly Meter meter = new("Elora.Ai");
    readonly Counter<long> requests, fallbacks;
    readonly Histogram<double> duration;

    public AiMetrics()
    {
        requests = meter.CreateCounter<long>("elora.ai.requests", description: "AI requests by feature and outcome");
        fallbacks = meter.CreateCounter<long>("elora.ai.fallbacks", description: "Feature results produced without AI");
        duration = meter.CreateHistogram<double>("elora.ai.duration", "ms", "AI request duration");
    }

    FeatureStats For(string feature) => stats.GetOrAdd(feature, _ => new FeatureStats());

    public void Record(string feature, bool success, AiFailureKind failure, long ms, int? promptTokens, int? outputTokens)
    {
        var s = For(feature);
        lock (s)
        {
            s.Requests++; s.LastRequestAt = DateTime.UtcNow; s.LastDurationMs = ms; s.TotalDurationMs += ms; s.MaxDurationMs = Math.Max(s.MaxDurationMs, ms);
            if (success) { s.Successes++; s.LastSuccessAt = DateTime.UtcNow; }
            else { s.Failures++; s.LastFailure = failure.ToString(); s.FailuresByKind.AddOrUpdate(failure.ToString(), 1, (_, n) => n + 1); }
        }
        var tags = new TagList { { "feature", feature }, { "outcome", success ? "success" : failure.ToString() } };
        requests.Add(1, tags);
        if (ms > 0) duration.Record(ms, tags);
    }

    public void RecordValidationFailure(string feature, AiValidationStage stage = AiValidationStage.Schema)
    {
        var s = For(feature);
        lock (s) s.ValidationFailures++;
        s.ValidationFailuresByStage.AddOrUpdate(stage.ToString(), 1, (_, n) => n + 1);
    }

    /// <summary>An answer accepted after the bounded syntactic recovery (Markdown fence or surrounding text removed).</summary>
    public void RecordRecovery(string feature) { var s = For(feature); lock (s) s.Recoveries++; }

    public void RecordFallback(string feature)
    {
        var s = For(feature); lock (s) s.Fallbacks++;
        fallbacks.Add(1, new KeyValuePair<string, object?>("feature", feature));
    }

    /// <summary>One backend tool execution (Phase 6 controlled function calling), by tool and outcome.</summary>
    public void RecordToolCall(string tool, string status, long ms)
    {
        var s = toolStats.GetOrAdd(tool, _ => new Tools.AiToolStats());
        lock (s) { s.Calls++; s.TotalDurationMs += ms; s.MaxDurationMs = Math.Max(s.MaxDurationMs, ms); }
        s.ByStatus.AddOrUpdate(status, 1, (_, n) => n + 1);
    }

    public IReadOnlyDictionary<string, object> ToolSnapshot() => toolStats.ToDictionary(p => p.Key, p =>
    {
        var s = p.Value;
        lock (s) return (object)new { s.Calls, AverageDurationMs = s.Calls == 0 ? 0 : s.TotalDurationMs / s.Calls, s.MaxDurationMs, ByStatus = s.ByStatus.ToDictionary(k => k.Key, k => k.Value) };
    });

    public IReadOnlyDictionary<string, object> Snapshot() => stats.ToDictionary(p => p.Key, p =>
    {
        var s = p.Value;
        lock (s) return (object)new
        {
            s.Requests, s.Successes, s.Failures, s.Fallbacks, s.ValidationFailures, s.Recoveries,
            ValidationFailuresByStage = s.ValidationFailuresByStage.ToDictionary(k => k.Key, k => k.Value),
            AverageDurationMs = s.Requests == 0 ? 0 : s.TotalDurationMs / s.Requests, s.MaxDurationMs, s.LastDurationMs,
            s.LastFailure, FailuresByKind = s.FailuresByKind.ToDictionary(k => k.Key, k => k.Value), s.LastRequestAt, s.LastSuccessAt
        };
    });

    public void Dispose() => meter.Dispose();
}
