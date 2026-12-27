using System.Text.Json.Nodes;

namespace EventBox.Web.Services.Ai;

/// <summary>Feature names used for configuration, prompts, logging and metrics.</summary>
public static class AiFeatures
{
    public const string GiftRecommendation = "GiftRecommendation";
    public const string GiftRequestInterpretation = "GiftRequestInterpretation";
    public const string AssistantTools = "AssistantTools";
    public const string GiftPersonality = "GiftPersonality";
}

/// <summary>Why a model call produced no usable answer. Callers choose their fallback from this.</summary>
public enum AiFailureKind
{
    None, Disabled, Unavailable, ModelUnavailable, Timeout, Busy, ProviderRejected, InvalidResponse, EmptyResponse, InvalidOutput, PromptTooLarge, Truncated
}

/// <summary>One structured request from a feature. <see cref="Data"/> is untrusted (customer text, catalogue text) and is
/// only ever inserted inside the prompt's DATA block; trusted instructions come from the feature's prompt definition.</summary>
public sealed record AiRequest(string Feature, string Instruction, JsonObject Data, JsonObject? Schema = null)
{
    /// <summary>Correlates logs for one feature request across retries.</summary>
    public string RequestId { get; init; } = Guid.NewGuid().ToString("N")[..12];

    /// <summary>Website language of the customer ("en" or "ar"). When set, one fixed, trusted language line is added
    /// to the request so customer-facing text follows the site language while JSON names and enum values stay unchanged.</summary>
    public string? Language { get; init; }
}

/// <summary>Outcome of a structured model call. Never contains a fabricated value: on failure <see cref="Value"/> is default.</summary>
public sealed record AiResult<T>(bool Success, T? Value, AiFailureKind Failure, string? Model, string PromptVersion,
    int Attempts, long DurationMs, int? PromptTokens, int? OutputTokens, string RequestId)
{
    public static AiResult<T> Fail(AiFailureKind kind, string? model, string version, int attempts, long ms, string id) =>
        new(false, default, kind, model, version, attempts, ms, null, null, id);

    /// <summary>The response contract (name/version) the answer was validated against, when the feature used one.</summary>
    public string? Contract { get; init; }
}

/// <summary>The centralized AI entry point. Features own their business rules and validation; this owns transport,
/// prompts, limits, retries, logging and metrics.</summary>
public interface IAiService
{
    /// <summary>Sends <paramref name="request"/> and parses the answer with <paramref name="parse"/>, which must throw
    /// <see cref="System.Text.Json.JsonException"/> or <see cref="InvalidDataException"/> for an unusable answer.
    /// Returns a failure result for expected problems; throws <see cref="OperationCanceledException"/> only when the
    /// caller cancels.</summary>
    Task<AiResult<T>> GenerateJsonAsync<T>(AiRequest request, Func<string, T> parse, CancellationToken ct);

    bool IsFeatureEnabled(string feature);
    AiFeatureOptions FeatureOptions(string feature);

    /// <summary>Quick, cached readiness for a feature (connectivity + configured model installed). No generation.</summary>
    Task<AiStatus> StatusAsync(string feature, CancellationToken ct);

    /// <summary>Per-user duplicate and rate guard for a feature. Dispose the lease when the request finishes.</summary>
    IDisposable BeginUserRequest(string feature, string userKey);
}

public sealed record AiStatus(bool Ok, string? Model, AiFailureKind Failure);

/// <summary>Thrown by <see cref="IAiService.BeginUserRequest"/>: 409 for a duplicate in-flight request, 429 for the rate limit.</summary>
public sealed class AiRequestRejectedException(int status) : Exception(status == 409 ? "Duplicate AI request." : "AI request rate limit.")
{
    public int Status { get; } = status;
}

// ---------- model transport ----------

public sealed record AiChatMessage(string Role, string Content);

public sealed record AiModelRequest(string Model, IReadOnlyList<AiChatMessage> Messages, JsonObject? Format, double Temperature,
    int MaxOutputTokens, int? ContextLength, TimeSpan Timeout);

/// <summary><see cref="DoneReason"/> is the provider's stop reason; "length" means the output-token limit cut the answer off.</summary>
public sealed record AiModelResponse(string Content, int? PromptTokens, int? OutputTokens, long? TotalDurationMs, string? DoneReason = null);

public sealed record AiModelInfo(string Name, IReadOnlyList<string> Capabilities);

/// <summary>Raw model transport (Ollama today). Only <see cref="AiService"/> and <see cref="AiHealthService"/> use it.</summary>
public interface IAiModelClient
{
    Task<IReadOnlyList<AiModelInfo>> ListModelsAsync(TimeSpan timeout, CancellationToken ct);
    Task<AiModelResponse> ChatAsync(AiModelRequest request, CancellationToken ct);
}

/// <summary>Classified transport failure. Messages are generic so nothing internal reaches a customer.</summary>
public sealed class AiProviderException(AiFailureKind kind, bool transient, Exception? inner = null)
    : Exception("The AI service could not complete this request.", inner)
{
    public AiFailureKind Kind { get; } = kind;
    public bool Transient { get; } = transient;
}
