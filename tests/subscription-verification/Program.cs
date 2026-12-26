using Microsoft.Extensions.Logging;
using System.Net;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using EventBox.Web.Services.Payments;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using EventBox.Web.Controllers.Api;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Text;
using System.Security.Cryptography;

var config = new ConfigurationBuilder().SetBasePath(Path.GetFullPath("Web"))
    .AddJsonFile("appsettings.json",true).AddJsonFile("appsettings.Development.json",true)
    .AddUserSecrets("0eb29969-423f-4295-b209-c4a4e2bbe23b").AddEnvironmentVariables().Build();
Console.WriteLine("STRIPE TEST CONFIG " + (config["Stripe:SecretKey"]?.StartsWith("sk_test_") == true));
Console.WriteLine("STRIPE WEBHOOK CONFIG " + !string.IsNullOrWhiteSpace(config["Stripe:WebhookSecret"]));
var descriptor=Path.Combine(Path.GetTempPath(),"elora-subscription-verification.json");
var command=args.FirstOrDefault()??"run";
var catalog=command=="seed" || !File.Exists(descriptor) ? "EloraSubscriptionTest_"+Guid.NewGuid().ToString("N")
    : JsonNode.Parse(File.ReadAllText(descriptor))!["catalog"]!.ToString();
if(!catalog.StartsWith("EloraSubscriptionTest_") || catalog.Length!=54) throw new Exception("Unsafe test database");
var connection=new SqlConnectionStringBuilder {DataSource="localhost",InitialCatalog=catalog,IntegratedSecurity=true,TrustServerCertificate=true,ConnectTimeout=15}.ConnectionString;
var options=new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(connection).Options;
AppDbContext Open()=>new(options);
var env=new FixtureEnvironment();
NotificationService Notices(AppDbContext db)=>new(db,new EmailService(Options.Create(new EmailOptions()),env,NullLogger<EmailService>.Instance),NullLogger<NotificationService>.Instance);
int passed=0;
void Check(bool condition,string label){if(!condition)throw new Exception("FAIL "+label);Console.WriteLine("PASS "+label);passed++;}

if(command=="seed"){
    await using var db=Open();
    if(!await db.Database.EnsureCreatedAsync())throw new Exception("Refusing existing database");
    ApplicationUser User(string id,string role)=>new(){Id=id,Name=id,UserName=id+"@example.invalid",NormalizedUserName=(id+"@example.invalid").ToUpperInvariant(),Email=id+"@example.invalid",NormalizedEmail=(id+"@example.invalid").ToUpperInvariant(),EmailConfirmed=true,SecurityStamp=Guid.NewGuid().ToString(),AppRole=role,PhoneNumber="0790000000",City="Amman",SubscriptionStatus="Active",SubscriptionExpiresAt=DateTime.UtcNow.AddDays(30)};
    foreach(var (id,role) in new[]{("customer",AppRoles.Customer),("admin",AppRoles.Admin),("coordinator",AppRoles.EventCoordinator),("photographer",AppRoles.EventCoordinator),("activity",AppRoles.EventCoordinator)}){
        var u=User(id,role);u.PasswordHash=new PasswordHasher<ApplicationUser>().HashPassword(u,"EloraFixture2026!");
        u.ProfileJson=new JsonObject {["profileSetupCompletedAt"]=Json.Iso(DateTime.UtcNow),["description"]="Isolated subscription verification business profile."}.ToJsonString();
        db.Users.Add(u);
        if(role==AppRoles.EventCoordinator){
            var subtype=id=="photographer"?"Photographer":id=="activity"?"ActivityProvider":"EventCoordinator";
            u.ProviderProfile=new(){User=u,UserId=id,ProviderKey="fixture-"+id,ProviderType=subtype,BusinessName="Fixture "+id,City="Amman",Description="Isolated subscription verification business profile.",AcceptBookings=true};
            db.CoordinatorServices.Add(new(){ClientId="service-"+id,Provider=u,Name="Fixture "+id+" service",Description="Isolated fixture service",Category=id=="photographer"?"Event Photography":id=="activity"?"Workshop":"Wedding Planning",Status="Active",DurationMinutes=60,PriceType="Custom",ClientJson=new JsonObject {["startingPrice"]=50,["maxGuestCapacity"]=12,["includedServices"]=new JsonArray(),["description"]="Isolated fixture service"}.ToJsonString()});
            for(byte day=0;day<7;day++)db.ProviderAvailability.Add(new(){Provider=u,RuleType="Weekly",DayOfWeek=day,StartTime="09:00",EndTime="18:00",IsEnabled=true});
        }
    }
    db.SubscriptionPlans.Add(new(){PlanKey="fixture-month",Name="Fixture monthly",Audience="Provider",Price=10,DurationDays=30,Status="Active",Currency="JOD"});
    await db.SaveChangesAsync();
    File.WriteAllText(descriptor,new JsonObject {["catalog"]=catalog,["connection"]=connection}.ToJsonString());
    Console.WriteLine("SEEDED "+catalog);return;
}
if(command=="expire" || command=="restore"){
    await using var db=Open();var id=args.ElementAtOrDefault(1)??"activity";var u=await db.Users.SingleAsync(u=>u.Id==id);
    u.SubscriptionExpiresAt=command=="expire"?DateTime.UtcNow.AddDays(-1):DateTime.UtcNow.AddDays(30);
    await db.SaveChangesAsync();Console.WriteLine(command+" "+id);return;
}
if(command is "payment-check" or "start-noreturn" or "webhook-check"){
    if(config["Stripe:SecretKey"]?.StartsWith("sk_test_")!=true)throw new Exception("Only Stripe Test Mode is allowed");
    var stripeOptions=new StripeOptions();
    config.GetSection("Stripe").Bind(stripeOptions);
    stripeOptions.WebhookSecret="whsec_isolated_fixture_only";
    var gateway=new StripeGateway(new HttpClient(),Options.Create(stripeOptions),NullLogger<StripeGateway>.Instance);
    if(command=="start-noreturn"){
        await using var db=Open();var u=await db.Users.SingleAsync(u=>u.Id=="photographer");
        u.SubscriptionExpiresAt=DateTime.UtcNow.AddDays(-1);await db.SaveChangesAsync();
        var payments=new PaymentService(db,gateway,Notices(db),NullLogger<PaymentService>.Instance);
        var checkout=await payments.StartSubscriptionCheckoutAsync(u,"fixture-month","http://localhost:5092/no-return","/EventCoordinator/coordinator.html/coordinator-subscription.html");
        Check(checkout.Ok,"create genuine Stripe sandbox no-return session");
        File.WriteAllText(Path.Combine(Path.GetTempPath(),"elora-no-return-checkout.txt"),checkout.Url!);
        Console.WriteLine(checkout.Url);return;
    }
    string owner=command=="webhook-check"?"photographer":"activity";
    await using var read=Open();
    var payment=await read.Payments.Where(p=>p.PayerUserId==owner && p.Provider=="Stripe").OrderByDescending(p=>p.Id).FirstAsync();
    var sessionId=payment.TransactionReference!;
    Check(sessionId.StartsWith("cs_test_"),"sandbox checkout session only");
    var beforeUser=await read.Users.AsNoTracking().SingleAsync(u=>u.Id==owner);
    var beforeEnd=beforeUser.SubscriptionExpiresAt;
    if(command=="webhook-check")Check(payment.Status=="Pending" && beforeEnd<DateTime.UtcNow,"paid-without-return has not activated before delivery");
    async Task<IActionResult> Deliver(string type,bool valid=true){
        await using var db=Open();
        var payments=new PaymentService(db,gateway,Notices(db),NullLogger<PaymentService>.Instance);
        var controller=new StripeWebhookController(gateway,payments,NullLogger<StripeWebhookController>.Instance);
        var body=new JsonObject {["type"]=type,["data"]=new JsonObject {["object"]=new JsonObject {["id"]=sessionId}}}.ToJsonString();
        var timestamp=DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString();
        var signature=Convert.ToHexString(HMACSHA256.HashData(Encoding.UTF8.GetBytes(stripeOptions.WebhookSecret),Encoding.UTF8.GetBytes(timestamp+"."+body))).ToLowerInvariant();
        var http=new DefaultHttpContext();http.Request.Body=new MemoryStream(Encoding.UTF8.GetBytes(body));
        http.Request.Headers["Stripe-Signature"]="t="+timestamp+",v1="+(valid?signature:new string('0',64));
        controller.ControllerContext=new(){HttpContext=http};
        return await controller.Webhook();
    }
    Check(await Deliver("checkout.session.completed",false) is BadRequestResult,"invalid webhook signature rejected");
    Check(await Deliver("checkout.session.completed") is OkResult,"signed fixture webhook verifies genuine Stripe paid session");
    await using(var db=Open()){
        var u=await db.Users.AsNoTracking().SingleAsync(u=>u.Id==owner);
        Check(u.SubscriptionStatus=="Active" && u.SubscriptionExpiresAt>DateTime.UtcNow,"payment activates provider");
        Check(await db.Payments.AnyAsync(p=>p.Id==payment.Id&&p.Status=="Paid"),"payment persisted Paid");
    }
    DateTime? confirmedEnd;int confirmedNotes;
    await using(var db=Open()){
        confirmedEnd=await db.Users.Where(u=>u.Id==owner).Select(u=>u.SubscriptionExpiresAt).SingleAsync();
        confirmedNotes=await db.Notifications.CountAsync();
    }
    await Task.WhenAll(Deliver("checkout.session.completed"),Deliver("checkout.session.completed"));
    await Deliver("checkout.session.async_payment_failed");
    await using(var db=Open()){
        Check(await db.Users.Where(u=>u.Id==owner).Select(u=>u.SubscriptionExpiresAt).SingleAsync()==confirmedEnd,"concurrent duplicate webhook does not extend time twice");
        Check(await db.Notifications.CountAsync()==confirmedNotes,"duplicate webhook creates no duplicate notifications");
        Check(await db.Payments.AnyAsync(p=>p.Id==payment.Id&&p.Status=="Paid"),"late failure does not reverse paid subscription");
        Check(await db.Notifications.AnyAsync(n=>n.RecipientId==owner&&n.Type=="SUBSCRIPTION_ACTIVATED"),"provider activation notification persisted");
        Check(await db.Notifications.AnyAsync(n=>n.RecipientId=="admin"&&n.Type=="PAYMENT_RECORDED"),"admin payment notification persisted");
    }
    Console.WriteLine("PAYMENT CHECKS "+passed);return;
}
if(command=="payment-integration"){
    var remote=new FixtureStripe();
    var gateway=new StripeGateway(new HttpClient(remote),Options.Create(new StripeOptions {SecretKey="sk_test_fixture_not_a_real_key",Currency="usd",JodRate=1.41m}),NullLogger<StripeGateway>.Instance);
    await using(var db=Open()){
        var owner=await db.Users.SingleAsync(u=>u.Id=="coordinator");owner.SubscriptionStatus="Active";owner.SubscriptionExpiresAt=DateTime.UtcNow.AddDays(9);await db.SaveChangesAsync();
    }
    DateTime? originalEnd;
    await using(var db=Open()) originalEnd=await db.Users.Where(u=>u.Id=="coordinator").Select(u=>u.SubscriptionExpiresAt).SingleAsync();
    async Task<PaymentService> PaymentServiceFor(AppDbContext db)=>await Task.FromResult(new PaymentService(db,gateway,Notices(db),NullLogger<PaymentService>.Instance));
    await using(var db=Open()){
        var payments=await PaymentServiceFor(db);
        var result=await payments.StartSubscriptionCheckoutAsync(await db.Users.SingleAsync(u=>u.Id=="coordinator"),"fixture-month","http://localhost:5092","/EventCoordinator/coordinator.html/coordinator-subscription.html");
        Check(result.Ok,"simulated Stripe session creates pending payment");
    }
    remote.Paid=false;
    await using(var db=Open()) Check(await (await PaymentServiceFor(db)).ConfirmAnySessionAsync(remote.SessionId)==null,"unpaid session cannot activate");
    await using(var db=Open()){
        Check(await db.Users.Where(u=>u.Id=="coordinator").Select(u=>u.SubscriptionExpiresAt).SingleAsync()==originalEnd,"unpaid session preserves existing time");
        Check(await db.Payments.AnyAsync(p=>p.TransactionReference==remote.SessionId && p.Status=="Pending"),"unpaid checkout stays pending");
        await (await PaymentServiceFor(db)).MarkSessionFailedAsync(remote.SessionId,"Isolated failed payment");
    }
    await using(var db=Open()){
        Check(await db.Payments.AnyAsync(p=>p.TransactionReference==remote.SessionId && p.Status=="Failed"),"failed payment persisted");
        Check(await db.ProviderSubscriptions.AnyAsync(s=>s.ClientId==remote.Reference && s.Status=="Failed"),"failed payment subscription remains inactive");
        Check(await db.Users.Where(u=>u.Id=="coordinator").Select(u=>u.SubscriptionExpiresAt).SingleAsync()==originalEnd,"failed payment preserves paid time");
    }
    remote.SessionId="cs_test_fixture_"+Guid.NewGuid().ToString("N");
    await using(var db=Open())Check((await (await PaymentServiceFor(db)).StartSubscriptionCheckoutAsync(await db.Users.SingleAsync(u=>u.Id=="coordinator"),"fixture-month","http://localhost:5092","/EventCoordinator/coordinator.html/coordinator-subscription.html")).Ok,"renewal starts separate payment");
    remote.Paid=true;remote.WrongAmount=true;
    await using(var db=Open())Check(await (await PaymentServiceFor(db)).ConfirmAnySessionAsync(remote.SessionId)==null,"wrong payment amount cannot activate");
    remote.WrongAmount=false;
    await using(var db=Open())Check(await (await PaymentServiceFor(db)).ConfirmAnySessionAsync(remote.SessionId)!=null,"verified matching payment activates renewal");
    await using(var db=Open())Check(await db.Users.Where(u=>u.Id=="coordinator").Select(u=>u.SubscriptionExpiresAt).SingleAsync()==originalEnd!.Value.AddDays(30),"renewal preserves remaining nine days");
    Console.WriteLine("PAYMENT INTEGRATION CHECKS "+passed);return;
}

async Task<(bool ok,string? message)> Apply(string actor,string key,JsonArray values){
    await using var db=Open();var u=await db.Users.Include(u=>u.ProviderProfile).SingleAsync(u=>u.Id==actor);
    var handlers=new ISyncHandler[]{new ServicesSync(),new BookingsSync(Notices(db))};
    var sync=new SyncService(db,handlers,new ClientStore(),LoggerFactory.Create(b=>b.AddConsole().SetMinimumLevel(LogLevel.Error)).CreateLogger<SyncService>());
    var result = await sync.ApplyAsync(u.AppRole==AppRoles.Customer?SiteAreas.Customer:SiteAreas.Coordinator,u,key,JsonNode.Parse(values.ToJsonString())); if(!result.ok)Console.WriteLine("REJECT "+result.message); return result;
}
async Task<JsonArray> Services(string? actor){
    await using var db=Open();var u=actor==null?null:await db.Users.SingleAsync(u=>u.Id==actor);
    return (JsonArray)await new ServicesSync().ProjectAsync(new(db,actor==null?SiteAreas.Customer:SiteAreas.Coordinator,u),"eventCoordinatorServices");
}
async Task<JsonObject> Booking(string id){
    await using var db=Open();var u=await db.Users.SingleAsync(u=>u.Id=="customer");
    var rows=(JsonArray)await new BookingsSync(Notices(db)).ProjectAsync(new(db,SiteAreas.Customer,u),"eb.bookings");
    return rows.OfType<JsonObject>().Single(b=>b["id"]!.ToString()==id);
}
async Task SetExpiry(string id,bool active){
    await using var db=Open();var u=await db.Users.SingleAsync(u=>u.Id==id);
    u.SubscriptionExpiresAt=active?DateTime.UtcNow.AddDays(30):DateTime.UtcNow.AddMinutes(-1);await db.SaveChangesAsync();
}
foreach(var type in new[]{"coordinator","photographer","activity"}){
    await SetExpiry(type,true);
    Check((await Services(null)).OfType<JsonObject>().Any(s=>s["id"]!.ToString()=="service-"+type),type+" active service public");
    var start=DateTime.UtcNow.Date.AddDays(10).AddHours(10);
    var id="booking-"+type+"-"+Guid.NewGuid().ToString("N")[..8];
    var request=new JsonObject {["id"]=id,["serviceId"]="service-"+type,["startAt"]=Json.Iso(start),["bookingDate"]=start.ToString("yyyy-MM-dd"),["bookingTime"]="10:00",["guestCount"]=2};
    Check((await Apply("customer","eb.bookings",new(request))).ok,type+" customer creates request");
    Check((await Apply(type,"eb.bookings",new(new JsonObject {["id"]=id,["bookingAction"]="SendQuote",["quotePrice"]=55,["quoteTerms"]="Fixture scope"}))).ok,type+" sends offer");
    var b=await Booking(id);var quote=b["quote"]!["id"]!.ToString();
    await SetExpiry(type,false);
    Check((await Services(null)).OfType<JsonObject>().Any(s=>s["id"]!.ToString()=="service-"+type&&s["bookingAvailable"]!.GetValue<bool>()==false),type+" expired service shown as not bookable");
    Check((await Services(type)).Count>0,type+" owner retains services");
    Check((await Booking(id))["subscriptionPaused"]!.GetValue<bool>(),type+" pending customer sees paused state");
    request["id"]="blocked-"+Guid.NewGuid().ToString("N");
    Check(!(await Apply("customer","eb.bookings",new(request.DeepClone()))).ok,type+" expired request blocked");
    Check(!(await Apply(type,"eb.bookings",new(new JsonObject {["id"]=id,["bookingAction"]="SendQuote",["quotePrice"]=55,["quoteTerms"]="Retry"}))).ok,type+" expired offer blocked");
    Check(!(await Apply("customer","eb.bookings",new(new JsonObject {["id"]=id,["bookingAction"]="AcceptQuote",["quoteId"]=quote}))).ok,type+" expired confirmation blocked");
    var service=(await Services(type)).OfType<JsonObject>().Single();
    service["status"]="Inactive";
    Check((await Apply(type,"eventCoordinatorServices",new(service.DeepClone()))).ok,type+" can unpublish while expired");
    service["status"]="Active";
    Check(!(await Apply(type,"eventCoordinatorServices",new(service.DeepClone()))).ok,type+" expired publishing blocked");
    service["status"]="Draft";service["description"]="Edited isolated draft";
    Check((await Apply(type,"eventCoordinatorServices",new(service.DeepClone()))).ok,type+" expired draft editable");
    await SetExpiry(type,true);service["status"]="Active";
    Check((await Apply(type,"eventCoordinatorServices",new(service.DeepClone()))).ok,type+" renewed publishing works");
    Check((await Apply("customer","eb.bookings",new(new JsonObject {["id"]=id,["bookingAction"]="AcceptQuote",["quoteId"]=quote}))).ok,type+" renewal permits pending confirmation");
    await SetExpiry(type,false);
    Check((await Apply(type,"eb.bookings",new(new JsonObject {["id"]=id,["status"]="In Progress"}))).ok,type+" expired provider starts confirmed booking");
    Check(!(await Apply(type,"eb.bookings",new(new JsonObject {["id"]=id,["status"]="Completed"}))).ok,type+" cannot complete a booking before its start time");
    await using(var db=Open()){var started=await db.Bookings.SingleAsync(x=>x.ClientId==id);Check(started.Status=="In Progress",type+" early completion leaves the status unchanged");started.StartAt=DateTime.UtcNow.AddHours(-2);started.EndAt=DateTime.UtcNow.AddHours(-1);await db.SaveChangesAsync();}
    Check((await Apply(type,"eb.bookings",new(new JsonObject {["id"]=id,["status"]="Completed"}))).ok,type+" expired provider completes booking");
    await using(var db=Open()){
        Check(await db.Notifications.AnyAsync(n=>n.RecipientId==type && n.Type=="NEW_BOOKING" && n.RelatedEntityId==id),type+" provider booking notification");
        Check(await db.Notifications.AnyAsync(n=>n.RecipientId=="admin" && n.Type=="NEW_BOOKING" && n.RelatedEntityId==id),type+" admin booking notification");
        Check((await db.Bookings.Include(x=>x.History).SingleAsync(x=>x.ClientId==id)).History.Count>=5,type+" history preserved");
    }
    await SetExpiry(type,true);
}
Console.WriteLine("TOTAL "+passed);

sealed class FixtureEnvironment:IWebHostEnvironment{
    public string ApplicationName{get;set;}="SubscriptionVerification";
    public string EnvironmentName{get;set;}="Development";
    public string ContentRootPath{get;set;}=Path.Combine(Path.GetTempPath(),"elora-subscription-test-outbox");
    public IFileProvider ContentRootFileProvider{get;set;}=new NullFileProvider();
    public string WebRootPath{get;set;}="";
    public IFileProvider WebRootFileProvider{get;set;}=new NullFileProvider();
}

sealed class FixtureStripe:HttpMessageHandler{
    public string SessionId="cs_test_fixture_"+Guid.NewGuid().ToString("N");
    public string Reference="";
    public bool Paid,WrongAmount;
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request,CancellationToken ct){
        if(request.Method==HttpMethod.Post){
            var form=(await request.Content!.ReadAsStringAsync(ct)).Split('&').Select(x=>x.Split('=',2)).ToDictionary(x=>Uri.UnescapeDataString(x[0]),x=>Uri.UnescapeDataString(x[1].Replace("+"," ")));
            Reference=form["client_reference_id"];
        }
        var data=new JsonObject {["id"]=SessionId,["url"]="https://example.invalid/fixture-checkout",["client_reference_id"]=Reference,["payment_status"]=Paid?"paid":"unpaid",["status"]=Paid?"complete":"open",["amount_total"]=WrongAmount?999:1410,["currency"]="usd",["payment_intent"]="pi_fixture"};
        return new HttpResponseMessage(HttpStatusCode.OK){Content=new StringContent(data.ToJsonString())};
    }
}





