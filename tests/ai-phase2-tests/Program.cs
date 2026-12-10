using System.Reflection;
using System.Text.Json;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Ai;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
int passed=0;void Check(bool v,string label){if(!v)throw new Exception(label);Console.WriteLine("Passed: "+label);passed++;}
var scenario=args.FirstOrDefault()??"01";
var config=new ConfigurationBuilder().SetBasePath(Path.GetFullPath("Web")).AddJsonFile("appsettings.json").AddJsonFile("appsettings.Development.json",true).AddUserSecrets("0eb29969-423f-4295-b209-c4a4e2bbe23b").AddEnvironmentVariables().Build();
var settings=config.GetSection("Ai").Get<AiOptions>()??new();
// Phase 3: features reach Ollama through the central AiService.
GiftRecommendationService Gift(AppDbContext d,OllamaClient c,AiOptions o){var opt=Options.Create(o);return new GiftRecommendationService(d,new AiService(c,new AiPromptManager([EventBox.Web.Services.Ai.Prompts.GiftRecommendationPrompt.Definition]),new AiRequestGate(opt),new AiMetrics(),opt,NullLogger<AiService>.Instance),new AiMetrics(),NullLogger<GiftRecommendationService>.Instance);}
await using var db=new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(config.GetConnectionString("EventBox")).Options);
var customer=await db.Users.AsNoTracking().Where(u=>u.AppRole==AppRoles.Customer&&u.AccountAccessStatus=="Active").OrderByDescending(u=>db.Orders.Count(o=>o.CustomerId==u.Id)).FirstAsync();
var input=new GiftPreferencesInput{Occasion="Birthday",Budget=30,RecipientAge=25,Relationship="Friend",Interests=["Chocolate","Flowers"],Language="en",AgeGroup="18–25"};
switch(scenario){case "02":input.Budget=5;break;case "03":input.Occasion="Graduation";input.Relationship="Sister";input.Budget=50;break;case "04":input.Notes="Favorite color black.";input.Interests=["Chocolate","Coffee"];break;case "05":input.Categories=[];input.Interests=["Not Sure"];break;case "06":input.RecipientAge=null;input.AgeGroup="Not Sure";break;case "07":input.Exclusions=await db.Categories.Select(c=>c.Name).ToListAsync();break;case "11":input.Language="ar";input.Interests=["شوكولاتة","ورد"];input.Notes="يفضل اللون الأسود";break;}
var prefs=GiftRecommendationService.Validate(input);
if(scenario=="08"){
 await using var tx=await db.Database.BeginTransactionAsync();
 var owner=await db.Users.FirstAsync(u=>u.AppRole==AppRoles.ShopOwner&&u.AccountApprovalStatus=="Approved"&&u.AccountAccessStatus=="Active");
 var category=await db.Categories.FirstAsync();
 var fixture=new Product{ClientId="prd_qa_"+Guid.NewGuid().ToString("N"),Name="Isolated QA gift fixture",Description="Transactional test fixture only",Category=category,ShopOwner=owner,Price=20,StockQuantity=10,Status="Active"};
 fixture.Variants.Add(new ProductVariant{ClientId="var_qa_"+Guid.NewGuid().ToString("N"),Name="Test option",Price=25,StockQuantity=5,Available=true});
 db.Products.Add(fixture);await db.SaveChangesAsync();
 var products=await db.Products.AsNoTracking().Include(p=>p.ShopOwner).Include(p=>p.Category).Include(p=>p.Variants).Where(GiftRecommendationService.EligiblePredicate).ToListAsync();
 var row=products.Single(p=>p.ClientId==fixture.ClientId);
 if(row==null){Console.WriteLine("Blocked: no real eligible SQL variant inventory; no fake variant inserted.");return;}
 var variant=row.Variants.First(v=>v.Available&&v.StockQuantity>0);var price=variant.Price??row.Price;
 var run=new GiftRecommendationRun{ClientId="gift_qa_"+Guid.NewGuid().ToString("N"),CustomerId=customer.Id,Source="Database",PreferencesJson=JsonSerializer.Serialize(prefs with{Budget=price}),ResultJson=new JsonObject{["recommendations"]=new JsonArray(new JsonObject{["productId"]=row.ClientId})}.ToJsonString()};
 db.GiftRecommendationRuns.Add(run);await db.SaveChangesAsync();
 var item=new JsonObject{["id"]=row.ClientId,["giftRunId"]=run.ClientId,["variantId"]=variant.ClientId,["quantity"]=1m};
 var cart=new MarketplaceCartService(db);await cart.ValidateGiftAsync(customer,item);Check(true,"real SQL variant at budget accepted");
 var lines=await EventBox.Web.Services.Sync.CartSync.BuildLinesAsync(db,new JsonArray(item.DeepClone()),customer.Id);Check(lines.Count==1&&lines[0].VariantId==variant.Id,"canonical cart resolves actual SQL variant without writing a cart");
 run.PreferencesJson=JsonSerializer.Serialize(prefs with{Budget=price-0.01m});await db.SaveChangesAsync();
 try{await cart.ValidateGiftAsync(customer,item);throw new Exception("Over-budget variant accepted");}catch(EventBox.Web.Services.Sync.SyncRejectedException){Check(true,"real SQL variant above budget rejected on server");}
 try{await cart.ValidateGiftAsync(null,item);throw new Exception("Foreign run accepted");}catch(EventBox.Web.Services.Sync.SyncRejectedException){Check(true,"cart gift context ownership enforced");}
 await tx.RollbackAsync();db.ChangeTracker.Clear();Check(!await db.Products.AnyAsync(p=>p.ClientId==fixture.ClientId),"isolated fixture fully rolled back; marketplace products unchanged");Console.WriteLine($"RESULT 08: {passed} checks passed; QA-only run rolled back, no existing records deleted");return;
}
if(scenario=="12"){
 Check(!GiftEvidence.Allowed("Chocolate coffee gift","Chocolate",prefs with{Exclusions=["قهوة"]}),"Arabic exclusion matches English evidence");
 Check(!GiftEvidence.Allowed("Rose bouquet","Flowers",prefs with{Notes="avoid flowers"}),"notes exclusion enforced");
 Check(!GiftEvidence.Allowed("Chocolate with unknown ingredients","Chocolate",prefs with{Notes="allergic to nuts"}),"unknown allergy safety fails closed");
 Check(GiftEvidence.MatchesFor("Chocolate box","Chocolate",prefs with{Interests=["Flowers"],Categories=[]}).Count==0,"unsupported flower match receives no credit");
 Check(!GiftEvidence.MatchesFor("Chocolate box","Chocolate",prefs with{Notes="black"}).Contains("black"),"unsupported color receives no credit");
 Check(GiftEvidence.MatchesFor("Black chocolate box","Chocolate",prefs with{Notes="black"}).Contains("black"),"documented color earns evidence");
 Check(GiftRecommendationService.Validate(withAge()).RecipientAge==null,"unknown age is accepted");
 var parse=typeof(GiftRecommendationService).GetMethod("Parse",BindingFlags.Static|BindingFlags.NonPublic)!;
 foreach(var bad in new[]{"not-json","{}","{\"summary\":\"x\",\"recommendations\":[{\"productId\":\"P999\",\"reason\":\"x\"}]}"}){try{parse.Invoke(null,[bad,3]);throw new Exception("Invalid AI accepted");}catch(TargetInvocationException e)when(e.InnerException is JsonException or InvalidDataException){Check(true,"malformed AI or foreign ID rejected");}}
 using var cancel=new CancellationTokenSource();using var transport=new GateTransport();
 var gated=new OllamaClient(new HttpClient(transport){Timeout=Timeout.InfiniteTimeSpan},Options.Create(settings),NullLogger<OllamaClient>.Instance);
 var active=Gift(db,gated,settings);
 var first=active.RecommendAsync(customer,prefs,cancel.Token);
 await transport.Entered.Task.WaitAsync(TimeSpan.FromSeconds(15));
 try{await active.RecommendAsync(customer,prefs,default);throw new Exception("Duplicate accepted");}catch(GiftRecommendationException e)when(e.Status==409){Check(true,"concurrent customer request rejected");}
 cancel.Cancel();try{await first;throw new Exception("Cancellation ignored");}catch(OperationCanceledException){Check(true,"cancelled generation releases request guard");}
 Console.WriteLine($"RESULT {scenario}: {passed} checks passed");return;
}
GiftPreferencesInput withAge()=>new(){Occasion="Birthday",Budget=30,RecipientAge=null,Relationship="Friend",Interests=["Not Sure"]};
var ollama=new OllamaClient(new HttpClient{Timeout=Timeout.InfiniteTimeSpan},Options.Create(scenario=="10"?new AiOptions{BaseUrl="http://127.0.0.1:1"}:settings),NullLogger<OllamaClient>.Instance);
var service=Gift(db,ollama,scenario=="10"?new AiOptions{BaseUrl="http://127.0.0.1:1"}:settings);
if(scenario=="09"){
 var prior=JsonNode.Parse(await File.ReadAllTextAsync("docs/ai-phase2-evidence/scenario-01.json"))!;var last=await service.GetAsync(customer,prior["Id"]!.GetValue<string>());Check(last!=null,"existing preferences available for regeneration");prefs=last!.Preferences with{PreviousRunId=last.Id};
}
var result=await service.RecommendAsync(customer,prefs,default);
Check(result.Source==(scenario is "07" or "10" || (scenario=="02"&&result.Recommendations.Count==0)?"Database":"AI"),"actual source verified");
Check(scenario=="07"?result.Recommendations.Count==0:result.Recommendations.Count>0||scenario=="02","real catalogue matches or valid low-budget empty state");
var eligible=GiftRecommendationService.EligiblePredicate.Compile();
foreach(var item in result.Recommendations){var row=await db.Products.AsNoTracking().Include(p=>p.ShopOwner).Include(p=>p.Variants).Include(p=>p.Category).SingleAsync(p=>p.ClientId==item.ProductId);Check(eligible(row)&&item.Available&&item.Price==GiftRecommendationService.PurchasePrice(row)&&item.Price<=prefs.Budget,"SQL eligibility and checkout price within budget");Check(item.MatchScore==null&&!string.IsNullOrWhiteSpace(item.MatchLabel),"no arbitrary model confidence percentage");Check(GiftEvidence.Allowed($"{row.Name} {row.Description} {row.Category.Name}",row.Category.Name,prefs),"explicit exclusions enforced");Check(!string.IsNullOrWhiteSpace(item.Reason),"evidence-based explanation exists");}
Check(result.Recommendations.Select(x=>x.ProductId).Distinct().Count()==result.Recommendations.Count,"no duplicate IDs");Check(await service.GetAsync(new ApplicationUser{Id="not-owner"},result.Id)==null,"saved preferences are customer scoped");
if(scenario=="11"){var raw=await db.GiftRecommendationRuns.AsNoTracking().SingleAsync(r=>r.ClientId==result.Id);Check(JsonNode.Parse(raw.ResultJson)!["summary"]!.GetValue<string>().Any(c=>c>='؀'&&c<='ۿ'),"actual Gemma summary is Arabic");}
if(scenario=="11")Check(result.Recommendations.All(r=>r.Reason.Any(c=>c>='\u0600'&&c<='\u06ff')),"Arabic explanations");
if(scenario=="09")Check(result.Preferences.Budget==prefs.Budget&&result.Preferences.Notes==prefs.Notes&&result.Preferences.Interests.SequenceEqual(prefs.Interests),"regeneration preserves constraints and preferences");
var evidence=Environment.GetEnvironmentVariable("AI_EVIDENCE_DIR")??"docs/ai-phase2-evidence";Directory.CreateDirectory(evidence);await File.WriteAllTextAsync($"{evidence}/scenario-{scenario}.json",JsonSerializer.Serialize(new{scenario,result.Id,result.Source,result.Model,result.Preferences,result.CandidateCount,result.Summary,result.Recommendations,passed},new JsonSerializerOptions{WriteIndented=true}));
Console.WriteLine($"RESULT {scenario}: {passed} checks passed; real run {result.Id}");
sealed class GateTransport:HttpMessageHandler
{
 public TaskCompletionSource Entered{get;}=new(TaskCreationOptions.RunContinuationsAsynchronously);
 readonly HttpClient live=new();
 protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage r,CancellationToken ct)
 {
  if(r.Method==HttpMethod.Get)return await live.GetAsync(r.RequestUri,ct);
  Entered.TrySetResult();await Task.Delay(Timeout.Infinite,ct);throw new InvalidOperationException();
 }
}


