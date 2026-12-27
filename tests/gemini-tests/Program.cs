using System.Net;
using System.Text.Json.Nodes;
using EventBox.Web.Services.Ai;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

int passed=0;
void Check(bool result,string name){if(!result)throw new Exception(name);passed++;Console.WriteLine("PASS "+name);}
var options=new AiOptions { Provider="Gemini", Model="gemini-helium",ApiKey="fixture-key" };
var fake=new Transport();
var client=new GeminiClient(new HttpClient(fake),Options.Create(options));
var models=await client.ListModelsAsync(TimeSpan.FromSeconds(1),default);
Check(models.Single().Name=="gemini-helium","configured model resolved from Google model metadata");
var schema=new JsonObject {["type"]="object",["properties"]=new JsonObject {["ok"]=new JsonObject {["type"]="boolean"}},["required"]=new JsonArray("ok")};
var input=new AiModelRequest(options.Model,[new("system","Trusted instructions"),new("user","Fixture input")],schema,.3,1000,null,TimeSpan.FromSeconds(1));
var answer=await client.ChatAsync(input,default);
Check(answer.Content=="{\"ok\":true}"&&answer.DoneReason=="stop","text and usage decoded");
Check(fake.Key=="fixture-key"&&!fake.Url!.Contains("fixture-key"),"API key only in header");
Check(fake.Body!["systemInstruction"]!["parts"]![0]!["text"]!.ToString()=="Trusted instructions","system instructions retained");
Check(fake.Body!["generationConfig"]!["responseJsonSchema"]!.ToJsonString()==schema.ToJsonString(),"structured output schema preserved");
fake.Mode="truncated";
Check((await client.ChatAsync(input,default)).DoneReason=="length","truncation passed to existing validator");
fake.Mode="blocked";
try{await client.ChatAsync(input,default);throw new Exception("blocked response accepted");}catch(AiProviderException e){Check(e.Kind==AiFailureKind.ProviderRejected,"safety rejection respected");}
fake.Mode="unauthorized";
try{await client.ChatAsync(input,default);throw new Exception("invalid key accepted");}catch(AiProviderException e){Check(e.Kind==AiFailureKind.ProviderRejected&&!e.Transient,"invalid key is not retried");}
fake.Mode="large";
try{await client.ChatAsync(input,default);throw new Exception("large response accepted");}catch(AiProviderException e){Check(e.Kind==AiFailureKind.InvalidResponse,"oversized response rejected");}
var missing=new GeminiClient(new HttpClient(fake),Options.Create(new AiOptions {Provider="Gemini",Model=options.Model}));
try{await missing.ChatAsync(input,default);throw new Exception("missing key accepted");}catch(AiProviderException e){Check(e.Kind==AiFailureKind.Unavailable,"missing key gracefully unavailable");}
using var cts=new CancellationTokenSource();cts.Cancel();fake.Mode="cancel";
try{await client.ChatAsync(input,cts.Token);throw new Exception("cancellation ignored");}catch(OperationCanceledException){Check(true,"caller cancellation preserved");}
var services=new ServiceCollection();services.AddLogging();
services.AddEloraAi(new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?> {["Ai:Provider"]="Gemini",["Ai:Model"]="gemini-helium"}).Build());
using var provider=services.BuildServiceProvider();
Check(provider.GetRequiredService<IAiModelClient>() is GeminiClient,"Gemini selected through central interface");
fake.Mode="ok";
var healthService=new AiHealthService(client,provider.GetRequiredService<AiRequestGate>(),provider.GetRequiredService<AiMetrics>(),provider.GetRequiredService<AiPromptManager>(),provider.GetRequiredService<IOptions<AiOptions>>(),Microsoft.Extensions.Logging.Abstractions.NullLogger<AiHealthService>.Instance);
var healthReport=await healthService.CheckAsync(true,default);
Check(healthReport.GenerationOk==true && fake.Body!["generationConfig"]!["maxOutputTokens"]!.GetValue<int>()==256,"Gemini health probe has enough tokens for a complete structured answer");
var assistant = new EventBox.Web.Services.Ai.Assistant.EloraAssistantService(null!,null!,null!,null!,null!,null!,null!,null!,Microsoft.Extensions.Logging.Abstractions.NullLogger<EventBox.Web.Services.Ai.Assistant.EloraAssistantService>.Instance);
foreach (var question in new[]{"شو خدمات إيلورا؟", "شو خدمات ايلورا", "what services does Elora offer?"}) {
    var overview = await assistant.ChatCoreAsync(new EventBox.Web.Data.Entities.ApplicationUser(),question,"en",null,null,default,useModel:false);
    Check(overview.Verified && !overview.AiUsed && overview.Kind=="support" && overview.Links.Count==2, "site services answered without Google or database: "+question);
    Check(overview.Reply.Contains(question.StartsWith("what")?"photography":"التصوير"),"services include photography in customer language");
}
Console.WriteLine(passed+" offline checks passed. No Google calls or database writes.");

sealed class Transport:HttpMessageHandler{
    public string Mode="ok";public string? Key,Url;public JsonObject? Body;
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request,CancellationToken ct){
        ct.ThrowIfCancellationRequested();
        Key=request.Headers.GetValues("x-goog-api-key").Single();Url=request.RequestUri!.ToString();
        if(request.Method==HttpMethod.Get)return Response("""{"name":"models/gemini-helium","supportedGenerationMethods":["generateContent"]}""");
        Body=JsonNode.Parse(await request.Content!.ReadAsStringAsync(ct))!.AsObject();
        if(Mode=="unauthorized")return new(HttpStatusCode.Forbidden);
        if(Mode=="large")return Response(new string('x',270000));
        if(Mode=="blocked")return Response("""{"promptFeedback":{"blockReason":"SAFETY"}}""");
        return Response(new JsonObject {["candidates"]=new JsonArray(new JsonObject {["finishReason"]=Mode=="truncated"?"MAX_TOKENS":"STOP",["content"]=new JsonObject {["parts"]=new JsonArray(new JsonObject {["text"]="{\"ok\":true}"})}}),["usageMetadata"]=new JsonObject {["promptTokenCount"]=12,["candidatesTokenCount"]=4}}.ToJsonString());
    }
    static HttpResponseMessage Response(string json)=>new(HttpStatusCode.OK){Content=new StringContent(json)};
}
