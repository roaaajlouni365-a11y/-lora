using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace EventBox.Web.Services.Ai;

/// <summary>Local Ollama settings (appsettings "Ollama" section or environment variables Ollama__BaseUrl, Ollama__Model).</summary>
public sealed class OllamaOptions
{
    public string BaseUrl { get; set; } = "http://localhost:11434";
    /// <summary>Preferred model. When it is not installed, the first installed model from <see cref="FallbackModels"/> is used.</summary>
    public string? Model { get; set; } = "gemma3:4b";
    public string[] FallbackModels { get; set; } = ["gemma3", "llama3.2", "llama3.1", "qwen2.5", "qwen3", "mistral", "phi4", "phi3", "gemma2"];
    public int TimeoutSeconds { get; set; } = 120;
    public double Temperature { get; set; } = 0.3;
}

public sealed class OllamaUnavailableException(string message, Exception? inner = null) : Exception(message, inner);

/// <summary>Server-side client for the local Ollama API (/api/tags and /api/chat). The browser never talks to Ollama.</summary>
public sealed class OllamaClient(HttpClient http, Microsoft.Extensions.Options.IOptions<OllamaOptions> options, ILogger<OllamaClient> log)
{
    readonly OllamaOptions o = options.Value;
    string Url(string path) => o.BaseUrl.TrimEnd('/') + path;

    /// <summary>Names of installed models. Throws <see cref="OllamaUnavailableException"/> when Ollama is not running.</summary>
    public async Task<List<string>> InstalledModelsAsync(CancellationToken ct)
    {
        try
        {
            using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            cts.CancelAfter(TimeSpan.FromSeconds(5));
            var json = await http.GetFromJsonAsync<JsonObject>(Url("/api/tags"), cts.Token);
            return (json?["models"] as JsonArray ?? []).Select(m => m?["name"]?.GetValue<string>()).Where(n => !string.IsNullOrWhiteSpace(n)).Select(n => n!).ToList();
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException)
        {
            if (ct.IsCancellationRequested) throw;
            throw new OllamaUnavailableException("The AI service (Ollama) is not running.", ex);
        }
    }

    /// <summary>Picks the configured model, or a suitable installed instruction model. Null when none is installed.</summary>
    public async Task<string?> ResolveModelAsync(CancellationToken ct)
    {
        var installed = await InstalledModelsAsync(ct);
        if (installed.Count == 0) return null;
        static string Base(string n) => n.Split(':')[0];
        if (!string.IsNullOrWhiteSpace(o.Model))
        {
            var exact = installed.FirstOrDefault(n => n.Equals(o.Model, StringComparison.OrdinalIgnoreCase)
                                                      || (!o.Model.Contains(':') && Base(n).Equals(o.Model, StringComparison.OrdinalIgnoreCase)));
            if (exact != null) return exact;
        }
        foreach (var family in o.FallbackModels)
        {
            var match = installed.FirstOrDefault(n => Base(n).Equals(family, StringComparison.OrdinalIgnoreCase));
            if (match != null) return match;
        }
        // Embedding-only models cannot chat.
        return installed.FirstOrDefault(n => !n.Contains("embed", StringComparison.OrdinalIgnoreCase));
    }

    /// <summary>Non-streaming chat with a JSON schema as the required output format. Returns the raw message content.</summary>
    public async Task<string> ChatJsonAsync(string model, string system, string user, JsonObject schema, CancellationToken ct)
    {
        var body = new JsonObject
        {
            ["model"] = model,
            ["stream"] = false,
            ["format"] = schema,
            ["options"] = new JsonObject { ["temperature"] = o.Temperature },
            ["messages"] = new JsonArray
            {
                new JsonObject { ["role"] = "system", ["content"] = system },
                new JsonObject { ["role"] = "user", ["content"] = user }
            }
        };
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        cts.CancelAfter(TimeSpan.FromSeconds(Math.Clamp(o.TimeoutSeconds, 10, 600)));
        HttpResponseMessage res;
        try { res = await http.PostAsJsonAsync(Url("/api/chat"), body, cts.Token); }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested) { throw new TimeoutException("The AI took too long to answer."); }
        catch (HttpRequestException ex) { throw new OllamaUnavailableException("The AI service (Ollama) is not running.", ex); }
        using (res)
        {
            var text = await res.Content.ReadAsStringAsync(cts.Token);
            if (!res.IsSuccessStatusCode)
            {
                log.LogWarning("Ollama /api/chat {Status}: {Body}", (int)res.StatusCode, text.Length > 300 ? text[..300] : text);
                throw new OllamaUnavailableException($"The AI model '{model}' could not answer.");
            }
            var json = JsonNode.Parse(text) as JsonObject;
            return json?["message"]?["content"]?.GetValue<string>() ?? "";
        }
    }
}
