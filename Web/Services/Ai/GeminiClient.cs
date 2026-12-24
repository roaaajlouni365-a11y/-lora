using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.Extensions.Options;

namespace EventBox.Web.Services.Ai;

/// <summary>Gemini REST adapter. Credentials stay in a header on the fixed Google API origin.</summary>
public sealed class GeminiClient(HttpClient http, IOptions<AiOptions> options) : IAiModelClient
{
    const int ResponseLimit = 262144;
    HttpRequestMessage Request(HttpMethod method, string model, string suffix = "")
    {
        var key = options.Value.ApiKey;
        if (string.IsNullOrWhiteSpace(key)) throw new AiProviderException(AiFailureKind.Unavailable, false);
        if (string.IsNullOrWhiteSpace(model) || model.Length > 120 || model.Any(c => !char.IsAsciiLetterOrDigit(c) && c is not '-' and not '.' and not '_'))
            throw new AiProviderException(AiFailureKind.ModelUnavailable, false);
        var request = new HttpRequestMessage(method, "https://generativelanguage.googleapis.com/v1beta/models/" + model + suffix);
        request.Headers.Add("x-goog-api-key", key);
        return request;
    }

    static async Task<JsonObject> Read(HttpResponseMessage response, CancellationToken ct)
    {
        if (!response.IsSuccessStatusCode)
            throw new AiProviderException((int)response.StatusCode == 404 ? AiFailureKind.ModelUnavailable :
                (int)response.StatusCode is 429 or >= 500 ? AiFailureKind.Unavailable : AiFailureKind.ProviderRejected,
                (int)response.StatusCode is >= 500);
        if (response.Content.Headers.ContentLength > ResponseLimit) throw new InvalidDataException();
        await using var stream = await response.Content.ReadAsStreamAsync(ct);
        using var buffer = new MemoryStream();
        var chunk = new byte[8192]; int read;
        while ((read = await stream.ReadAsync(chunk, ct)) > 0)
        {
            if (buffer.Length + read > ResponseLimit) throw new InvalidDataException();
            buffer.Write(chunk, 0, read);
        }
        return JsonNode.Parse(buffer.ToArray()) as JsonObject ?? throw new InvalidDataException();
    }

    async Task<T> Bounded<T>(TimeSpan timeout, CancellationToken ct, Func<CancellationToken, Task<T>> action)
    {
        using var linked = CancellationTokenSource.CreateLinkedTokenSource(ct);
        linked.CancelAfter(timeout);
        try { return await action(linked.Token); }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { throw new AiProviderException(AiFailureKind.Timeout, false); }
        catch (HttpRequestException) { throw new AiProviderException(AiFailureKind.Unavailable, true); }
        catch (Exception ex) when (ex is JsonException or InvalidDataException or InvalidOperationException or FormatException)
        { throw new AiProviderException(AiFailureKind.InvalidResponse, false); }
    }

    public Task<IReadOnlyList<AiModelInfo>> ListModelsAsync(TimeSpan timeout, CancellationToken ct) =>
        Bounded<IReadOnlyList<AiModelInfo>>(timeout, ct, async token =>
        {
            using var request = Request(HttpMethod.Get, options.Value.Model);
            using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, token);
            var json = await Read(response, token);
            if (json["name"]?.ToString() != "models/" + options.Value.Model) throw new InvalidDataException();
            if (json["supportedGenerationMethods"] is not JsonArray methods || !methods.Any(m => m?.ToString() == "generateContent"))
                return [];
            return [new AiModelInfo(options.Value.Model, ["completion"])];
        });

    public Task<AiModelResponse> ChatAsync(AiModelRequest input, CancellationToken ct) =>
        Bounded(input.Timeout, ct, async token =>
        {
            var contents = new JsonArray();
            var instructions = new JsonArray();
            foreach (var message in input.Messages)
            {
                var part = new JsonObject { ["text"] = message.Content };
                if (message.Role == "system") instructions.Add(part);
                else contents.Add(new JsonObject { ["role"] = message.Role == "assistant" ? "model" : "user", ["parts"] = new JsonArray(part) });
            }
            var generation = new JsonObject { ["temperature"] = input.Temperature, ["maxOutputTokens"] = input.MaxOutputTokens };
            if (input.Format != null)
            {
                generation["responseMimeType"] = "application/json";
                generation["responseJsonSchema"] = input.Format.DeepClone();
            }
            var body = new JsonObject { ["contents"] = contents, ["generationConfig"] = generation };
            if (instructions.Count > 0) body["systemInstruction"] = new JsonObject { ["parts"] = instructions };
            using var request = Request(HttpMethod.Post, input.Model, ":generateContent");
            request.Content = JsonContent.Create(body);
            using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, token);
            var json = await Read(response, token);
            var candidate = (json["candidates"] as JsonArray)?.OfType<JsonObject>().FirstOrDefault();
            var reason = candidate?["finishReason"]?.ToString();
            if (reason is not ("STOP" or "MAX_TOKENS"))
                throw new AiProviderException(AiFailureKind.ProviderRejected, false);
            var parts = candidate?["content"]?["parts"] as JsonArray;
            var content = string.Concat(parts?.OfType<JsonObject>().Where(p => p["thought"]?.ToString() != "true").Select(p => p["text"]?.ToString()) ?? []);
            if (string.IsNullOrWhiteSpace(content)) throw new AiProviderException(AiFailureKind.EmptyResponse, false);
            var usage = json["usageMetadata"];
            return new AiModelResponse(content, usage?["promptTokenCount"]?.GetValue<int>(), usage?["candidatesTokenCount"]?.GetValue<int>(),
                null, reason == "MAX_TOKENS" ? "length" : "stop");
        });
}
