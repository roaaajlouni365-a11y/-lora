using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai;

/// <summary>Backend-only, bounded Ollama transport. Prompts and provider bodies are never logged. Every failure is
/// classified as an <see cref="AiProviderException"/>; only a caller cancellation surfaces as OperationCanceledException.</summary>
public sealed class OllamaClient(HttpClient http, IOptions<AiOptions> options, ILogger<OllamaClient> log) : IAiModelClient
{
    const int ResponseLimit = 262144;

    Uri Url(string path)
    {
        var o = options.Value;
        if (!Uri.TryCreate(o.BaseUrl, UriKind.Absolute, out var uri) || uri.Scheme is not ("http" or "https") || !string.IsNullOrEmpty(uri.UserInfo) || !string.IsNullOrEmpty(uri.Query) || !string.IsNullOrEmpty(uri.Fragment))
            throw new AiProviderException(AiFailureKind.Unavailable, false);
        return new Uri(uri.AbsoluteUri.TrimEnd('/') + path);
    }

    static async Task<JsonObject> ReadAsync(HttpResponseMessage response, CancellationToken ct)
    {
        if (response.Content.Headers.ContentLength > ResponseLimit) throw new InvalidDataException("AI response too large.");
        await using var stream = await response.Content.ReadAsStreamAsync(ct);
        using var data = new MemoryStream(); var buffer = new byte[8192]; int length;
        while ((length = await stream.ReadAsync(buffer, ct)) > 0)
        {
            if (data.Length + length > ResponseLimit) throw new InvalidDataException("AI response too large.");
            await data.WriteAsync(buffer.AsMemory(0, length), ct);
        }
        return JsonNode.Parse(data.ToArray()) as JsonObject ?? throw new InvalidDataException("Invalid AI response.");
    }

    static AiProviderException FromStatus(HttpStatusCode status) => (int)status switch
    {
        404 => new(AiFailureKind.ModelUnavailable, false),
        429 or >= 500 => new(AiFailureKind.Unavailable, true),
        _ => new(AiFailureKind.ProviderRejected, false)
    };

    public async Task<IReadOnlyList<AiModelInfo>> ListModelsAsync(TimeSpan timeout, CancellationToken ct)
    {
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct); limit.CancelAfter(timeout);
        try
        {
            using var response = await http.GetAsync(Url("/api/tags"), HttpCompletionOption.ResponseHeadersRead, limit.Token);
            if (!response.IsSuccessStatusCode) throw FromStatus(response.StatusCode);
            var json = await ReadAsync(response, limit.Token);
            if (json["models"] is not JsonArray models) throw new InvalidDataException("Invalid model list.");
            return models.OfType<JsonObject>()
                .Select(m => (Name: Text(m["name"]), Caps: (m["capabilities"] as JsonArray ?? []).Select(Text).Where(c => c != null).Select(c => c!).ToList()))
                .Where(m => !string.IsNullOrWhiteSpace(m.Name)).Select(m => new AiModelInfo(m.Name!, m.Caps)).ToList();
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { throw new AiProviderException(AiFailureKind.Timeout, false); }
        catch (HttpRequestException ex) { throw new AiProviderException(AiFailureKind.Unavailable, true, ex); }
        catch (Exception ex) when (ex is JsonException or InvalidDataException or InvalidOperationException) { throw new AiProviderException(AiFailureKind.InvalidResponse, false, ex); }
    }

    public async Task<AiModelResponse> ChatAsync(AiModelRequest r, CancellationToken ct)
    {
        var modelOptions = new JsonObject { ["temperature"] = Math.Clamp(r.Temperature, 0, 1), ["num_predict"] = r.MaxOutputTokens };
        if (r.ContextLength is { } ctx) modelOptions["num_ctx"] = ctx;
        var body = new JsonObject
        {
            ["model"] = r.Model, ["stream"] = false, ["keep_alive"] = options.Value.KeepAliveMinutes * 60, ["options"] = modelOptions,
            ["messages"] = new JsonArray(r.Messages.Select(m => (JsonNode)new JsonObject { ["role"] = m.Role, ["content"] = m.Content }).ToArray())
        };
        if (r.Format != null) body["format"] = r.Format.DeepClone();
        if (r.Model.StartsWith("qwen3", StringComparison.OrdinalIgnoreCase) ||
            r.Model.StartsWith("elora-qwen", StringComparison.OrdinalIgnoreCase)) body["think"] = false;
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(ct); limit.CancelAfter(r.Timeout);
        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Post, Url("/api/chat")) { Content = JsonContent.Create(body) };
            using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, limit.Token);
            if (!response.IsSuccessStatusCode)
            {
                log.LogWarning("AI provider returned HTTP {Status}", (int)response.StatusCode);
                throw FromStatus(response.StatusCode);
            }
            var json = await ReadAsync(response, limit.Token);
            if (json["done"] is not JsonValue done || !done.TryGetValue<bool>(out var complete) || !complete || json["message"] is not JsonObject message || message["content"] is not JsonValue content || !content.TryGetValue<string>(out var text))
                throw new InvalidDataException("Invalid AI response.");
            if (string.IsNullOrWhiteSpace(text)) throw new AiProviderException(AiFailureKind.EmptyResponse, false);
            return new(text, Int(json["prompt_eval_count"]), Int(json["eval_count"]), Int64(json["total_duration"]) is { } ns ? ns / 1_000_000 : null, Text(json["done_reason"]));
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { throw new AiProviderException(AiFailureKind.Timeout, false); }
        catch (HttpRequestException ex) { throw new AiProviderException(AiFailureKind.Unavailable, true, ex); }
        catch (Exception ex) when (ex is JsonException or InvalidDataException or InvalidOperationException or FormatException) { throw new AiProviderException(AiFailureKind.InvalidResponse, false, ex); }
    }

    static string? Text(JsonNode? n) => n is JsonValue v && v.TryGetValue<string>(out var s) ? s : null;
    static int? Int(JsonNode? n) => n is JsonValue v && v.TryGetValue<long>(out var l) ? (int)Math.Min(l, int.MaxValue) : null;
    static long? Int64(JsonNode? n) => n is JsonValue v && v.TryGetValue<long>(out var l) ? l : null;
}
