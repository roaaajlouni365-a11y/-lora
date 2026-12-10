using System.Collections.Concurrent;
using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Sync;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai.Tools;

// Controlled function calling (Phase 6). gemma3:4b has no native tool calling in Ollama, so the model can only *propose*
// a tool request as structured output (see AssistantToolRequest). The backend decides on its own whether the proposal is
// valid and authorised, and runs only tools registered here, by exact name, with schema-validated typed arguments.
// No reflection, no dynamic invocation, no write access: every Phase 6 tool is read-only.

public enum AiToolStatus { Ok, NotFound, NeedsClarification, InvalidArguments, Forbidden, UnknownTool, Unavailable, Timeout, Failed }

/// <summary>Who is asking. Built by the server from the authenticated session; nothing here comes from the model.
/// <see cref="CurrentProductId"/> is the product page the customer is on, already checked to be a visible product.</summary>
public sealed record AiToolContext(ApplicationUser User, string Language, string RequestId, string? CurrentProductId = null)
{
    public string UserId => User.Id;
    public string Role => User.AppRole;
    public bool Arabic => Language == "ar";
}

/// <summary>A tool's verified, minimised answer. <see cref="Data"/> holds only fields the customer may see.</summary>
public sealed record AiToolResult(AiToolStatus Status, JsonObject? Data = null, string? Message = null)
{
    public static AiToolResult Ok(JsonObject data) => new(AiToolStatus.Ok, data);
    public static AiToolResult NotFound(string message) => new(AiToolStatus.NotFound, null, message);
    public static AiToolResult Clarify(string message, JsonObject? data = null) => new(AiToolStatus.NeedsClarification, data, message);
    public static AiToolResult Unavailable(string message) => new(AiToolStatus.Unavailable, null, message);
}

/// <summary>Arguments that passed the schema but fail the tool's own rules.</summary>
public sealed class AiToolArgumentException(string message) : Exception(message);

/// <summary>One registered, read-only tool. Implementations derive from <see cref="AiTool{TArgs}"/>.</summary>
public interface IAiTool
{
    string Name { get; }
    string Description { get; }
    JsonObject ArgumentsSchema { get; }
    /// <summary>Roles allowed to run the tool (explicit allowlist; empty = nobody).</summary>
    IReadOnlyCollection<string> Roles { get; }
    bool ReadOnly { get; }
    Task<AiToolResult> InvokeAsync(JsonObject arguments, AiToolContext context, CancellationToken ct);
}

/// <summary>Strongly typed tool: arguments are validated against <see cref="ArgumentsSchema"/> (additionalProperties
/// false, so an extra "customerId" is rejected), mapped to <typeparamref name="TArgs"/>, then executed.</summary>
public abstract class AiTool<TArgs> : IAiTool
{
    public abstract string Name { get; }
    public abstract string Description { get; }
    public abstract JsonObject ArgumentsSchema { get; }
    public abstract IReadOnlyCollection<string> Roles { get; }
    public bool ReadOnly => true;
    protected abstract TArgs Map(JsonObject arguments);
    protected abstract Task<AiToolResult> ExecuteAsync(TArgs args, AiToolContext context, CancellationToken ct);

    public Task<AiToolResult> InvokeAsync(JsonObject arguments, AiToolContext context, CancellationToken ct)
    {
        var errors = AiResponseValidator.Validate(arguments, ArgumentsSchema, strictLengths: true);
        if (errors.Count > 0) throw new AiToolArgumentException(string.Join("; ", errors.Take(3)));
        TArgs typed;
        try { typed = Map(arguments); }
        catch (Exception ex) when (ex is InvalidOperationException or FormatException or JsonException) { throw new AiToolArgumentException("Arguments could not be read."); }
        return ExecuteAsync(typed, context, ct);
    }
}

/// <summary>Explicit allowlist of tools. Names are fixed strings checked once at startup; lookups are exact (ordinal).
/// A write-capable or duplicate tool is refused, so nothing outside this list can ever be dispatched.</summary>
public sealed partial class AiToolRegistry
{
    readonly Dictionary<string, IAiTool> tools = new(StringComparer.Ordinal);

    public AiToolRegistry(IEnumerable<IAiTool> registered)
    {
        foreach (var t in registered)
        {
            if (!NamePattern().IsMatch(t.Name)) throw new InvalidOperationException($"AI tool name '{t.Name}' is not allowed.");
            if (!t.ReadOnly) throw new InvalidOperationException($"AI tool '{t.Name}' is not read-only; Phase 6 allows read-only tools only.");
            if (t.Roles.Count == 0) throw new InvalidOperationException($"AI tool '{t.Name}' has no allowed roles.");
            if (!tools.TryAdd(t.Name, t)) throw new InvalidOperationException($"AI tool '{t.Name}' is registered twice.");
        }
    }

    public IReadOnlyCollection<string> Names => tools.Keys;
    public IEnumerable<IAiTool> All => tools.Values;
    public bool TryGet(string? name, out IAiTool tool)
    {
        tool = null!;
        return name != null && tools.TryGetValue(name, out tool!);
    }

    [GeneratedRegex("^[A-Z][A-Za-z]{2,48}$")] private static partial Regex NamePattern();
}

/// <summary>Caps tool executions running at once across the site (process-wide).</summary>
public sealed class AiToolGate(IOptions<AiOptions> options)
{
    readonly SemaphoreSlim slots = new(Math.Clamp(options.Value.MaxConcurrentToolExecutions, 1, 64));
    public async Task<IDisposable?> EnterAsync(TimeSpan wait, CancellationToken ct) => await slots.WaitAsync(wait, ct) ? new Lease(slots) : null;
    sealed class Lease(SemaphoreSlim s) : IDisposable { int done; public void Dispose() { if (Interlocked.Exchange(ref done, 1) == 0) s.Release(); } }
}

/// <summary>A proposed call after the request stage chose it. <see cref="Source"/> says who proposed it (AI, Rules, AI+Rules).</summary>
public sealed record AiToolCall(string Tool, JsonObject Arguments, string Source);

public sealed record AiToolExecution(string Tool, AiToolStatus Status, JsonObject? Data, string? Message, long DurationMs);

/// <summary>Validates and runs one proposed call: allowlist → active account and role → argument size → typed schema
/// validation (inside the tool) → execution under a timeout and the concurrency cap → result size check → audit log.
/// Tool errors become a status; exception details never leave the server.</summary>
public sealed class AiToolDispatcher(AiToolRegistry registry, AiToolGate gate, IOptions<AiOptions> options, AiMetrics metrics, ILogger<AiToolDispatcher> log)
{
    public const int MaxArgumentCharacters = 1000, MaxResultCharacters = 6000;

    public async Task<AiToolExecution> DispatchAsync(AiToolCall call, AiToolContext context, CancellationToken ct)
    {
        var sw = Stopwatch.StartNew();
        var outcome = await RunAsync(call, context, ct);
        sw.Stop();
        var execution = new AiToolExecution(registry.TryGet(call.Tool, out _) ? call.Tool : "(unknown)", outcome.Status, outcome.Data, outcome.Message, sw.ElapsedMilliseconds);
        metrics.RecordToolCall(execution.Tool, execution.Status.ToString(), execution.DurationMs);
        // Audit: who (hashed id + role), what (tool, proposer, argument names only), outcome and time. No argument values,
        // no personal data, no result content.
        log.LogInformation("AI tool audit: request {RequestId} user {UserKey} role {Role} tool {Tool} source {Source} args [{ArgNames}] status {Status} in {Ms} ms",
            context.RequestId, UserKey(context.UserId), context.Role, execution.Tool, call.Source,
            string.Join(",", call.Arguments.Where(a => a.Value != null).Select(a => a.Key).Take(8)), execution.Status, execution.DurationMs);
        return execution;
    }

    async Task<AiToolResult> RunAsync(AiToolCall call, AiToolContext context, CancellationToken ct)
    {
        if (!registry.TryGet(call.Tool, out var tool)) return new(AiToolStatus.UnknownTool, null, Text(context, "This request is not supported.", "هذا الطلب غير مدعوم."));
        if (!SyncHelpers.ActiveApproved(context.User) || !tool.Roles.Contains(context.Role))
            return new(AiToolStatus.Forbidden, null, Text(context, "This information is not available for your account.", "هذه المعلومات غير متاحة لحسابك."));
        if (call.Arguments.ToJsonString().Length > MaxArgumentCharacters) return new(AiToolStatus.InvalidArguments, null, Text(context, "The request is too long.", "الطلب طويل جدًا."));

        var timeout = TimeSpan.FromSeconds(options.Value.ToolTimeoutSeconds);
        using var lease = await gate.EnterAsync(timeout, ct);
        if (lease == null) return new(AiToolStatus.Unavailable, null, Text(context, "The assistant is busy. Please try again shortly.", "المساعد مشغول الآن. حاول مرة أخرى بعد قليل."));
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        cts.CancelAfter(timeout);
        try
        {
            var result = await tool.InvokeAsync((JsonObject)call.Arguments.DeepClone(), context, cts.Token);
            if (result.Data != null && result.Data.ToJsonString().Length > MaxResultCharacters)
                return new(AiToolStatus.Failed, null, Text(context, "The information could not be shown.", "تعذر عرض المعلومات."));
            return result;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            return new(AiToolStatus.Timeout, null, Text(context, "Looking this up took too long. Please try again.", "استغرق البحث وقتًا طويلًا. حاول مرة أخرى."));
        }
        catch (AiToolArgumentException ex)
        {
            log.LogWarning("AI tool {Tool} refused its arguments: {Reason} (request {RequestId})", tool.Name, ex.Message, context.RequestId);
            return new(AiToolStatus.InvalidArguments, null, Text(context, "Some details in the request are not valid.", "بعض التفاصيل في الطلب غير صالحة."));
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            log.LogError("AI tool {Tool} failed with {Error} (request {RequestId})", tool.Name, ex.GetType().Name, context.RequestId);
            return new(AiToolStatus.Failed, null, Text(context, "The information could not be retrieved right now.", "تعذر جلب المعلومات الآن."));
        }
    }

    static string Text(AiToolContext c, string en, string ar) => c.Arabic ? ar : en;

    /// <summary>Stable, non-reversible key for logs.</summary>
    public static string UserKey(string id) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(id)))[..10];
}

/// <summary>Per-tool execution counters, kept beside the per-feature AI metrics.</summary>
public sealed class AiToolStats
{
    public long Calls, TotalDurationMs, MaxDurationMs;
    public readonly ConcurrentDictionary<string, long> ByStatus = new();
}
