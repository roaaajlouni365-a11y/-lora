# Gemini connection

The central AI service supports Gemini and Ollama. The checked-in configuration selects Gemini with model gemini-3.5-flash-lite, verified with real structured generation and the application's assistant. Model access depends on the Google project and can be changed with Ai:Model. The previous gemini-helium model returned HTTP 503 (high demand) during verification.

The responsible account owner must meet Google's Gemini API eligibility requirements. Create the key in Google AI Studio and keep it on the application server.

In Visual Studio, right-click the Web project and select Manage User Secrets. Add the following property to the existing JSON object, preserving existing settings. Replace the placeholder locally.

```json
"Ai": {
  "Provider": "Gemini",
  "Model": "gemini-3.5-flash-lite",
  "ApiKey": "PASTE_KEY_LOCALLY"
}
```

If an Ai object already exists, update its properties instead of adding a second one. In deployment, set Ai__Provider, Ai__Model and Ai__ApiKey as secret environment settings. Restart the application after changing configuration.

Requests use the fixed Google Generative Language API endpoint with x-goog-api-key authentication. Credentials are never placed in browser JavaScript or query strings. Prompts and provider response bodies are not logged by the adapter. Existing validation, authorization, tool allowlists, timeouts and feature fallback behavior remain in the central pipeline.

The Google provider receives the prompts and selected context needed for each AI request. Review the application's data use and Google project settings before enabling it for real users.

Ollama embeddings are disabled while Gemini is selected. Product search retains its keyword fallback. This change does not implement Gemini embeddings, re-embed products, or change stored vectors.

Without a key the application uses existing fallback behavior. Offline tests alone do not verify a real Google response. An opt-in live test is available: `dotnet run --project tests/login-flow-tests -- --ai-only`. It reads the local server key without printing it, creates and removes a fresh test database, verifies authenticated Admin generation health and a customer assistant chat with `aiUsed=true`. It sends only isolated fixture questions to Google. The verified run completed 15 checks with zero failures; adapter/overview/health regression tests completed 19 offline checks. This does not constitute comprehensive verification of gift recommendations or the budget planner.

The Gemini health probe uses 256 output tokens; the previous 16-token probe truncated valid responses and incorrectly reported degraded health. Genuine provider outages and quotas can still cause temporary fallback. Gemini is pretrained; no model fine-tuning was performed. The assistant uses validated read-only tools and site knowledge, with fixed verified responses for some questions.

Official references

- https://ai.google.dev/gemini-api/docs/api-key
- https://ai.google.dev/api/generate-content
- https://ai.google.dev/gemini-api/docs/structured-output
- https://ai.google.dev/gemini-api/terms
