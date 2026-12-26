using System.Diagnostics;
using System.Net;
using System.Net.Sockets;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

if (args.Length == 2 && args[0] == "--audit-running")
{
    await NavigationAudit.RunAsync(new Uri(args[1]), Path.GetFullPath("Web"));
    return;
}
if (args.Length == 2 && args[0] == "--complete-navigation-fixture")
{
    if (!System.Text.RegularExpressions.Regex.IsMatch(args[1], @"^EloraLoginTest_[0-9a-f]{32}$"))
        throw new ArgumentException("Only isolated login test databases are allowed.");
    var fixtureConnection = new SqlConnectionStringBuilder {
        DataSource = "localhost", InitialCatalog = args[1], IntegratedSecurity = true, TrustServerCertificate = true
    }.ConnectionString;
    await using var fixtureDb = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(fixtureConnection).Options);
    var coordinator = await fixtureDb.Users.Include(u => u.ProviderProfile).SingleAsync(u => u.Id == "coordinator" && u.Email == "coordinator@example.invalid");
    coordinator.PhoneNumber = "+962790000001";
    coordinator.City = "Amman";
    coordinator.ProfileJson = """{"profileSetupCompletedAt":"2026-01-01T00:00:00Z"}""";
    coordinator.ProviderProfile!.Description = "Isolated coordinator navigation test profile with completed business details.";
    await fixtureDb.SaveChangesAsync();
    Console.WriteLine("Completed isolated coordinator fixture.");
    return;
}
// Always use a fresh local database. Never read the application's connection string.
var catalog = "EloraLoginTest_" + Guid.NewGuid().ToString("N");
var connection = new SqlConnectionStringBuilder {
    DataSource = "localhost", InitialCatalog = catalog, IntegratedSecurity = true,
    TrustServerCertificate = true, ConnectTimeout = 30
}.ConnectionString;
var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(connection).Options;
await using var db = new AppDbContext(options);
bool created = false;
Process? server = null;
try {
    created = await db.Database.EnsureCreatedAsync();
    if (!created) throw new Exception("Refusing to use an existing database.");
    var user = new ApplicationUser {
        Id = "isolated-login-user", UserName = "login-test@example.invalid",
        NormalizedUserName = "LOGIN-TEST@EXAMPLE.INVALID", Email = "login-test@example.invalid",
        NormalizedEmail = "LOGIN-TEST@EXAMPLE.INVALID", Name = "Test customer",
        AppRole = AppRoles.Customer, EmailConfirmed = true
    };
    const string password = "IsolatedLogin123!";
    user.PasswordHash = new PasswordHasher<ApplicationUser>().HashPassword(user, password);
    db.Users.Add(user);
    foreach (var (id,role,type) in new[]{("shop","ShopOwner","ShopOwner"),("coordinator","EventCoordinator","EventCoordinator"),("photographer","EventCoordinator","Photographer"),("activity","EventCoordinator","ActivityProvider"),("pending","EventCoordinator","Photographer"),("pending-shop","ShopOwner","ShopOwner"),("incomplete-shop","ShopOwner","ShopOwner"),("suspended","Customer",""),("deleted","Customer",""),("expired","EventCoordinator","ActivityProvider"),("admin","Admin","")}) {
        var fixture=new ApplicationUser {Id=id,UserName=id+"@example.invalid",NormalizedUserName=(id+"@example.invalid").ToUpperInvariant(),Email=id+"@example.invalid",NormalizedEmail=(id+"@example.invalid").ToUpperInvariant(),Name=id,AppRole=role,EmailConfirmed=true,SecurityStamp=Guid.NewGuid().ToString(),SubscriptionStatus="Active",SubscriptionExpiresAt=DateTime.UtcNow.AddDays(id=="expired"?-1:30),ProfileJson="{\"profileSetupCompletedAt\":\"2026-01-01T00:00:00Z\"}"};
        fixture.PasswordHash=new PasswordHasher<ApplicationUser>().HashPassword(fixture,password);
        if(id.StartsWith("pending"))fixture.AccountApprovalStatus="Pending";
        if(id=="suspended")fixture.AccountAccessStatus="Suspended";
        if(id=="deleted"){fixture.AccountAccessStatus="Deleted";fixture.DeletedAt=DateTime.UtcNow;}
        if(id=="incomplete-shop")fixture.PasswordOnboardingStatus="Pending";
        if(type!="")fixture.ProviderProfile=new(){User=fixture,UserId=id,ProviderType=type,ProviderKey="fixture-"+id,BusinessName="Fixture "+id,OnboardingCompleted=id!="incomplete-shop",OfferingsJson="[\"Products\",\"Services\"]",ApplicationStage=id=="pending-shop"?"Submitted":"Complete"};
        db.Users.Add(fixture);
    }
    await db.SaveChangesAsync();

    var root = Path.GetFullPath("Web");
    var dll = typeof(AppDbContext).Assembly.Location;
    var start = new ProcessStartInfo("dotnet") {
        WorkingDirectory = root, UseShellExecute = false,
        RedirectStandardOutput = true, RedirectStandardError = true, CreateNoWindow = true
    };
    using var listener = new TcpListener(IPAddress.Loopback, 0);
    listener.Start();
    var port = ((IPEndPoint)listener.LocalEndpoint).Port;
    listener.Stop();
    start.ArgumentList.Add("exec");
    start.ArgumentList.Add("--runtimeconfig"); start.ArgumentList.Add(Path.Combine(AppContext.BaseDirectory, "LoginFlowTests.runtimeconfig.json"));
    start.ArgumentList.Add("--depsfile"); start.ArgumentList.Add(Path.Combine(AppContext.BaseDirectory, "LoginFlowTests.deps.json"));
    start.ArgumentList.Add(dll);
    start.ArgumentList.Add("--urls"); start.ArgumentList.Add($"http://127.0.0.1:{port}");
    start.Environment["ConnectionStrings__EventBox"] = connection;
    start.Environment["Bootstrap__AdminEmail"] = "";
    start.Environment["Bootstrap__AdminPassword"] = "";
    start.Environment["ASPNETCORE_ENVIRONMENT"] = "Development";
    if (args.Contains("--ai-only")) {
        var liveKey = Environment.GetEnvironmentVariable("Ai__ApiKey") ?? Environment.GetEnvironmentVariable("Ai__ApiKey", EnvironmentVariableTarget.User) ?? Environment.GetEnvironmentVariable("Ai__ApiKey", EnvironmentVariableTarget.Machine);
        if (string.IsNullOrWhiteSpace(liveKey)) throw new Exception("Gemini test key is not configured.");
        start.Environment["Ai__ApiKey"] = liveKey;
        start.Environment["Ai__Provider"] = "Gemini";
        start.Environment["Ai__Model"] = Environment.GetEnvironmentVariable("Ai__Model") ?? "gemini-3.5-flash-lite";
    }
    server = Process.Start(start) ?? throw new Exception("Could not start isolated server.");
    if (args.Contains("--ai-only")) server.OutputDataReceived += (_, e) => {
        if (e.Data is { } line && (line.Contains("AI AssistantTools request") || line.Contains("Assistant tool routing used rules only") || line.Contains("AI health "))) Console.WriteLine("AI_DIAGNOSTIC " + line.Trim());
    };
    server.BeginOutputReadLine(); server.BeginErrorReadLine();
    var cookies = new CookieContainer();
    using var http = new HttpClient(new HttpClientHandler { CookieContainer = cookies, AllowAutoRedirect = false })
        { BaseAddress = new Uri($"http://127.0.0.1:{port}"), Timeout = TimeSpan.FromSeconds(15) };
    bool ready = false;
    for (int i = 0; i < 60; i++) {
        try { if ((await http.GetAsync("/Customer/api/account/csrf")).IsSuccessStatusCode) { ready = true; break; } }
        catch (HttpRequestException) { }
        if (server.HasExited) break;
        await Task.Delay(500);
    }
    if (!ready) throw new Exception("Isolated server did not start.");
    if (args.Contains("--navigation-audit")) {
        Console.WriteLine("Isolated navigation database: " + catalog);
        await NavigationAudit.RunAsync(http.BaseAddress!, Path.GetFullPath("Web"));
        return;
    }
    if (args.Contains("--auth-ui")) {
        Console.WriteLine($"AUTH_UI_URL=http://127.0.0.1:{port}/Customer/customer.html/customer-login.html");
        Console.WriteLine("Isolated fixture database. Press Enter when UI verification is complete.");
        Console.ReadLine();
        return;
    }
    int failures=0,passes=0;
    void Check(bool ok, string name) { if (!ok) {failures++;Console.WriteLine("FAIL "+name);}else{passes++;Console.WriteLine("PASS " + name);} }
    async Task<JsonObject> Login(string endpoint) {
        var token = cookies.GetCookies(http.BaseAddress!)["XSRF-TOKEN-Customer"]?.Value
            ?? throw new Exception("Missing antiforgery token.");
        using var request = new HttpRequestMessage(HttpMethod.Post, endpoint);
        request.Headers.Add("X-XSRF-TOKEN", Uri.UnescapeDataString(token));
        request.Content = JsonContent.Create(new { email = user.Email, password, role = "Customer", includeKeys = false });
        var response = await http.SendAsync(request);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<JsonObject>())!;
    }
    var login = await Login("/Customer/api/account/login-any");
    if (args.Contains("--personal-ui")) {
        await http.GetAsync("/Customer/api/account/csrf");
        async Task Seed(string key, JsonArray value) {
            using var request = new HttpRequestMessage(HttpMethod.Post, "/Customer/api/sync");
            request.Headers.Add("X-XSRF-TOKEN", Uri.UnescapeDataString(cookies.GetCookies(http.BaseAddress!)["XSRF-TOKEN-Customer"]!.Value));
            request.Content = JsonContent.Create(new { key, value });
            var response = await http.SendAsync(request);
            var result = await response.Content.ReadFromJsonAsync<JsonObject>();
            if (result?["ok"]?.GetValue<bool>() != true) throw new Exception("Fixture seed failed: " + key);
        }
        await Seed("customerRecipients", new JsonArray(new JsonObject { ["id"]="fixture-person", ["name"]="Basil", ["relationship"]="Family", ["birthday"]="1995-01-10", ["interests"]=new JsonArray("Coffee","Flowers","Skincare") }));
        await Seed("customerReminders", new JsonArray(new JsonObject { ["id"]="fixture-reminder", ["recipientId"]="fixture-person", ["recipientName"]="Basil", ["occasion"]="Birthday", ["date"]="2027-01-10", ["budget"]=44, ["repeatYearly"]=true, ["reminderDays"]=new JsonArray(7,1), ["status"]="Active" }));
        Console.WriteLine($"PERSONAL_UI_URL=http://127.0.0.1:{port}/Customer/customer.html/customer-login.html");
        Console.WriteLine("Isolated fixture ready. Press Enter to clean up.");
        Console.ReadLine();
        return;
    }
    Check(login["ok"]?.GetValue<bool>() == true && login["user"]?["id"]?.GetValue<string>() == user.Id, "shared login authenticates isolated customer");
    Check(login["keys"] == null, "login omits full dashboard state");
    var state = await http.GetFromJsonAsync<JsonObject>("/Customer/api/state?compactMedia=true");
    Check(state?["authenticated"]?.GetValue<bool>() == true, "session cookie authenticates subsequent request");
    var direct = await Login("/Customer/api/account/login");
    Check(direct["ok"]?.GetValue<bool>() == true && direct["keys"] == null, "direct login supports compact response");
    var fixtureCookies=new Dictionary<HttpClient,CookieContainer>();
    HttpClient Client(){var jar=new CookieContainer();var c=new HttpClient(new HttpClientHandler {CookieContainer=jar,AllowAutoRedirect=false}){BaseAddress=http.BaseAddress,Timeout=TimeSpan.FromSeconds(30)};fixtureCookies[c]=jar;return c;}
    async Task<(JsonObject Body,HttpResponseMessage Response)> SignIn(HttpClient client,string id,string pass=password,string area="Customer",bool remember=false,string? spoof=null){
        var csrf=await client.GetFromJsonAsync<JsonObject>("/"+area+"/api/account/csrf");
        using var request=new HttpRequestMessage(HttpMethod.Post,"/"+area+"/api/account/"+(area=="Admin"?"login":"login-any"));
        request.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[client].GetCookies(client.BaseAddress!)["XSRF-TOKEN-"+area]!.Value));
        request.Content=JsonContent.Create(new{email=id+"@example.invalid",password=pass,role=spoof??area,rememberMe=remember,includeKeys=false});
        var response=await client.SendAsync(request);var body=await response.Content.ReadFromJsonAsync<JsonObject>();
        return(body!,response);
    }
    using(var anonymous=Client()){
        foreach(var path in new[]{"/Admin/admin.html/admin-dashboard.html","/shopOwner/shopowner.html/shopowner-dashboard.html","/EventCoordinator/coordinator.html/coordinator-dashboard.html","/Customer/customer.html/customer-account.html"}) {
            var response=await anonymous.GetAsync(path);Check((int)response.StatusCode is 302 or 401,"anonymous protected page denied "+path);
        }
        foreach(var path in new[]{"/Admin/api/support","/Admin/api/ai/health"}){var response=await anonymous.GetAsync(path);Check((int)response.StatusCode is 401 or 403,"anonymous admin API denied "+path);}
    }
    if (args.Contains("--password-only")) {
        const string changed="ChangedLogin456!";
        async Task<(HttpStatusCode Status,JsonObject? Body)> Change(HttpClient client,string prefix,string role,string current,string next,bool csrf=true){
            if(fixtureCookies[client].GetCookies(client.BaseAddress!)["XSRF-TOKEN-"+role]==null)await client.GetAsync("/"+prefix+"/api/account/csrf");
            using var request=new HttpRequestMessage(HttpMethod.Post,"/"+prefix+"/api/account/change-password"){Content=JsonContent.Create(new{currentPassword=current,newPassword=next})};
            if(csrf)request.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[client].GetCookies(client.BaseAddress!)["XSRF-TOKEN-"+role]!.Value));
            var response=await client.SendAsync(request);var text=await response.Content.ReadAsStringAsync();
            return(response.StatusCode,text.StartsWith("{")?JsonNode.Parse(text)!.AsObject():null);
        }
        async Task<bool> Authenticated(HttpClient client,string prefix)=>(await client.GetFromJsonAsync<JsonObject>("/"+prefix+"/api/state"))?["authenticated"]?.GetValue<bool>()==true;
        static bool Ok(JsonObject? body)=>body?["ok"]?.GetValue<bool>()==true;
        // One role per run (--role=shop), because the account endpoints allow 20 requests a minute.
        var only=args.FirstOrDefault(a=>a.StartsWith("--role="))?[7..]??"login-test";
        using(var anonymous=Client())Check((await Change(anonymous,"Customer","Customer",password,changed)).Status==HttpStatusCode.Unauthorized,"signed-out visitor cannot change a password");
        foreach(var (id,prefix,role) in new[]{("login-test","Customer","Customer"),("shop","shopOwner","ShopOwner"),("coordinator","EventCoordinator","EventCoordinator"),("admin","Admin","Admin")}){
            if(id!=only)continue;
            var area=role=="Admin"?"Admin":"Customer";using var first=Client();using var second=Client();
            Check(Ok((await SignIn(first,id,area:area,remember:true)).Body)&&Ok((await SignIn(second,id,area:area)).Body),"two sessions sign in "+id);
            Check((await Change(first,prefix,role,password,changed,csrf:false)).Status==HttpStatusCode.BadRequest,"missing antiforgery token rejected "+id);
            Check(!Ok((await Change(first,prefix,role,"WrongPassword123!",changed)).Body),"wrong current password rejected "+id);
            Check(!Ok((await Change(first,prefix,role,password,"short1A")).Body),"weak password rejected "+id);
            Check(await Authenticated(second,prefix),"rejected attempts change nothing "+id);
            Check(Ok((await Change(first,prefix,role,password,changed)).Body),"password changed "+id);
            Check(await Authenticated(first,prefix),"current session stays signed in "+id);
            Check(!await Authenticated(second,prefix),"other session signed out "+id);
            using var again=Client();
            Check(!Ok((await SignIn(again,id,area:area)).Body)&&Ok((await SignIn(again,id,changed,area)).Body),"only the new password signs in "+id);
        }
        Console.WriteLine($"RESULT {passes} passed, {failures} failed");
        if(failures>0)Environment.ExitCode=1;
        return;
    }
    if (args.Contains("--gallery-only") || args.Contains("--gallery-ui")) {
        var fixtureShop = await db.Users.Include(u=>u.ProviderProfile).SingleAsync(u=>u.Id=="shop");
        fixtureShop.ProviderProfile!.BusinessCategory="Gifts";
        await db.SaveChangesAsync();
        using var shopClient=Client();
        await SignIn(shopClient,"shop");
        await shopClient.GetAsync("/shopOwner/api/account/csrf");
        string Photo(byte color) {
            using var bitmap=new SkiaSharp.SKBitmap(120,100);bitmap.Erase(new SkiaSharp.SKColor(color,80,100));
            using var image=SkiaSharp.SKImage.FromBitmap(bitmap);using var encoded=image.Encode(SkiaSharp.SKEncodedImageFormat.Png,90);
            return "data:image/png;base64,"+Convert.ToBase64String(encoded.ToArray());
        }
        async Task<JsonObject> SaveGallery(HttpClient client,JsonObject product,string area="shopOwner") {
            using var req=new HttpRequestMessage(HttpMethod.Post,"/"+area+"/api/sync");
            req.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[client].GetCookies(client.BaseAddress!)["XSRF-TOKEN-"+area]!.Value));
            req.Content=JsonContent.Create(new {key="shopProducts",value=new JsonArray(product.DeepClone())});
            var response=await client.SendAsync(req);return (await response.Content.ReadFromJsonAsync<JsonObject>())!;
        }
        var photos=new[]{Photo(20),Photo(60),Photo(100)};
        var product=new JsonObject{["id"]="gallery-fixture",["name"]="Isolated gallery product",["category"]="Gifts",["price"]=15,["stockQuantity"]=5,["description"]="Isolated photo gallery verification",["image"]=photos[0],["images"]=new JsonArray(photos.Select(p=>(JsonNode?)JsonValue.Create(p)).ToArray())};
        var saved=await SaveGallery(shopClient,product);
        Check(saved["ok"]?.GetValue<bool>()==true,"gallery: owner saves three real uploaded photos");
        var ownerState=await shopClient.GetFromJsonAsync<JsonObject>("/shopOwner/api/state");
        var canonical=(JsonObject)ownerState!["keys"]!["shopProducts"]!.AsArray().Single(p=>p!["id"]!.ToString()=="gallery-fixture")!.DeepClone();
        var gallery=canonical["images"]!.AsArray().Select(p=>p!.ToString()).ToArray();
        Check(gallery.Length==3&&gallery.All(p=>p.StartsWith("data:image/webp;base64,")),"gallery: server validates and optimizes all uploads");
        canonical["image"]=gallery[2];canonical["images"]=new JsonArray(gallery[2],gallery[0]);
        Check((await SaveGallery(shopClient,canonical))["ok"]?.GetValue<bool>()==true,"gallery: main photo, deletion and ordering saved");
        var publicState=await http.GetFromJsonAsync<JsonObject>("/Customer/api/state?compactMedia=true");
        var projected=publicState!["keys"]!["shopProducts"]!.AsArray().Single(p=>p!["id"]!.ToString()=="gallery-fixture")!;
        Check(projected["images"]!.AsArray().Count==2&&projected["image"]!.ToString()==projected["images"]![0]!.ToString(),"gallery: customer receives selected main photo first");
        Check(!projected.ToJsonString().Contains("data:image"),"gallery: public catalogue omits base64 photo bytes");
        var cover=await http.GetAsync(projected["image"]!.ToString());var extra=await http.GetAsync(projected["images"]![1]!.ToString());
        Check(cover.IsSuccessStatusCode&&extra.IsSuccessStatusCode&&cover.Content.Headers.ContentType?.MediaType=="image/webp","gallery: both public image endpoints return real image bytes");
        Check((await http.GetAsync("/Customer/api/catalogue-images/gallery-fixture?index=-1")).StatusCode==HttpStatusCode.NotFound,"gallery: invalid image index rejected");
        var tooMany=(JsonObject)canonical.DeepClone();var seven=Enumerable.Range(0,7).Select(n=>Photo((byte)(n*25))).ToArray();tooMany["images"]=new JsonArray(seven.Select(p=>(JsonNode?)JsonValue.Create(p)).ToArray());tooMany["image"]=seven[0];
        Check((await SaveGallery(shopClient,tooMany))["ok"]?.GetValue<bool>()==false,"gallery: server rejects seven photos");
        var malformed=(JsonObject)canonical.DeepClone();malformed["images"]=new JsonArray("data:image/png;base64,ZmFrZQ==");
        Check((await SaveGallery(shopClient,malformed))["ok"]?.GetValue<bool>()==false,"gallery: fake image rejected");
        fixtureCookies[http]=cookies;
        await http.GetAsync("/Customer/api/account/csrf");
        var customerAttempt=(JsonObject)canonical.DeepClone();customerAttempt["image"]=gallery[1];customerAttempt["images"]=new JsonArray(gallery[1]);
        await SaveGallery(http,customerAttempt,"Customer");
        var afterCustomer=await shopClient.GetFromJsonAsync<JsonObject>("/shopOwner/api/state");
        var unchanged=afterCustomer!["keys"]!["shopProducts"]!.AsArray().Single(p=>p!["id"]!.ToString()=="gallery-fixture")!;
        Check(unchanged["image"]!.ToString()==gallery[2]&&unchanged["images"]!.AsArray().Count==2,"gallery: customer cannot change product gallery");
        if(args.Contains("--gallery-ui")) {
            Console.WriteLine($"GALLERY_UI_URL=http://127.0.0.1:{port}/Customer/customer.html/customer-product-details.html?id=gallery-fixture");
            Console.WriteLine("Isolated gallery fixture is ready. Press Enter to clean up.");Console.ReadLine();
        }
        Console.WriteLine($"{passes} passed; {failures} failed. Isolated gallery data only.");
        if(failures>0)Environment.ExitCode=1;
        return;
    }
    if (args.Contains("--registration-only")) {
        async Task<JsonObject> Post(HttpClient client,string prefix,string action,object body) {
            await client.GetAsync("/"+prefix+"/api/account/csrf");
            using var request=new HttpRequestMessage(HttpMethod.Post,"/"+prefix+"/api/account/"+action);
            var tokenRole=prefix=="shopOwner"?"ShopOwner":prefix;
            request.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[client].GetCookies(client.BaseAddress!)["XSRF-TOKEN-"+tokenRole]!.Value));
            request.Content=JsonContent.Create(body);
            var response=await client.SendAsync(request);
            return (await response.Content.ReadFromJsonAsync<JsonObject>())!;
        }
        using var newCustomer=Client();
        var customerCreated=await Post(newCustomer,"Customer","register-customer",new {firstName="Isolated",lastName="Registration",email="new-customer@example.invalid",password,phone="+962790000001"});
        Check(customerCreated["ok"]?.GetValue<bool>()==true,"customer registration preserves all required fields");
        Check((await SignIn(newCustomer,"new-customer")).Body["ok"]?.GetValue<bool>()==true,"new customer uses shared login");
        using var newShop=Client();
        var shopCreated=await Post(newShop,"shopOwner","register-provider",new {ownerName="Isolated shop owner",shopName="Isolated flowers",email="new-shop@example.invalid",password,phone="+962790000002",businessCategory="Flowers"});
        Check(shopCreated["ok"]?.GetValue<bool>()==true,"shop registration preserves business category");
        var shopUser=await db.Users.AsNoTracking().Include(u=>u.ProviderProfile).SingleAsync(u=>u.Email=="new-shop@example.invalid");
        Check(shopUser.AccountApprovalStatus=="Pending" && shopUser.ProviderProfile?.ApplicationStage=="BusinessOnboarding","shop profile review and onboarding preserved");
        using var newCoordinator=Client();
        await newCoordinator.GetAsync("/EventCoordinator/api/account/csrf");
        using var multipart=new MultipartFormDataContent();
        foreach(var pair in new Dictionary<string,string>{{"Name","Isolated coordinator"},{"Email","new-coordinator@example.invalid"},{"Password",password},{"Phone","+962790000003"},{"BusinessName","Isolated events"},{"City","Amman"},{"ProviderSubtype","EventCoordinator"},{"Description","Isolated test event planning services for registration verification."}}) multipart.Add(new StringContent(pair.Value),pair.Key);
        var pdf=new ByteArrayContent(System.Text.Encoding.ASCII.GetBytes("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n"));pdf.Headers.ContentType=new("application/pdf");multipart.Add(pdf,"Document","isolated-application.pdf");
        using var coRequest=new HttpRequestMessage(HttpMethod.Post,"/EventCoordinator/api/account/register-coordinator");coRequest.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[newCoordinator].GetCookies(newCoordinator.BaseAddress!)["XSRF-TOKEN-EventCoordinator"]!.Value));coRequest.Content=multipart;
        var coResponse=await newCoordinator.SendAsync(coRequest);var coResult=await coResponse.Content.ReadFromJsonAsync<JsonObject>();
        Check(coResult?["ok"]?.GetValue<bool>()==true,"coordinator multipart registration and PDF accepted");
        Check((await SignIn(newCoordinator,"new-coordinator")).Body["redirect"]?.ToString().Contains("pending-approval")==true,"coordinator application still requires admin approval");
        using var recovery=Client();
        Check((await Post(recovery,"Customer","forgot-password",new {email="nonexistent@example.invalid"}))["ok"]?.GetValue<bool>()==true,"recovery preserves generic response without sending real email");
        Check((await Post(recovery,"Customer","reset-password",new {userId="nonexistent",code="invalid-test-code",password="NewTestPassword123!"}))["ok"]?.GetValue<bool>()==false,"reset rejects invalid token without changing an account");
        Console.WriteLine($"RESULT {passes} passed, {failures} failed");if(failures>0)Environment.ExitCode=1;return;
    }
    if (args.Contains("--ai-only")) {
        using var admin = Client();
        Check((await SignIn(admin,"admin",area:"Admin",remember:false,spoof:"Admin")).Body["ok"]?.GetValue<bool>() == true,"isolated AI admin signs in");
        var health = await admin.GetFromJsonAsync<JsonObject>("/Admin/api/ai/health?probe=true");
        Check(health?["health"]?["generationOk"]?.GetValue<bool>() == true,"real Google generation through application health probe");
        Console.WriteLine("HEALTH " + health?["health"]?["status"] + " MODEL " + health?["health"]?["configuredModel"]);
        using var customer = Client();
        Check((await SignIn(customer,"login-test")).Body["ok"]?.GetValue<bool>() == true,"isolated AI customer signs in");
        await customer.GetAsync("/Customer/api/account/csrf");
        using var chatRequest = new HttpRequestMessage(HttpMethod.Post,"/Customer/api/ai/assistant/chat");
        chatRequest.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[customer].GetCookies(customer.BaseAddress!)["XSRF-TOKEN-Customer"]!.Value));
        chatRequest.Content=JsonContent.Create(new {text="شو وضع حجزي؟",language="ar"});
        var chatResponse=await customer.SendAsync(chatRequest);
        var chat=await chatResponse.Content.ReadFromJsonAsync<JsonObject>();
        Check(chatResponse.IsSuccessStatusCode && chat?["ok"]?.GetValue<bool>()==true,"application assistant chat returns success");
        Check(chat?["result"]?["aiUsed"]?.GetValue<bool>()==true,"assistant response uses verified Gemini routing instead of fallback");
        Console.WriteLine("CHAT_SOURCE " + chat?["result"]?["selectedBy"] + " NOTICE " + chat?["result"]?["notice"]);
        Console.WriteLine($"RESULT {passes} passed, {failures} failed");
        if(failures>0) Environment.ExitCode=1;
        return;
    }
    if (args.Contains("--switch-only")) {
        using var client = Client();
        var minimal = await client.GetFromJsonAsync<JsonObject>("/Customer/api/state?loginPage=true");
        Check(minimal?["authenticated"]?.GetValue<bool>() == false && minimal?["keys"]?.AsObject().Count == 1 && minimal?["keys"]?["eb.users.v1"]?.AsArray().Count == 0, "anonymous login loads identity only");
        foreach (var (id, prefix) in new[]{("coordinator","EventCoordinator"),("isolated-login-user","Customer"),("shop","shopOwner")}) {
            var loginId = id == "isolated-login-user" ? "login-test" : id;
            var signedIn = await SignIn(client, loginId);
            Check(signedIn.Body["ok"]?.GetValue<bool>() == true, "same browser switches to " + id);
            var signedState = await client.GetFromJsonAsync<JsonObject>("/"+prefix+"/api/state");
            Check(signedState?["user"]?["id"]?.ToString() == id, "server identity after switching " + id);
            if (prefix == "Customer") {
                var loginState = await client.GetFromJsonAsync<JsonObject>("/Customer/api/state?loginPage=true");
                Check(loginState?["keys"]?.AsObject().Count == 1 && loginState?["keys"]?["eb.users.v1"]?.AsArray().Count == 1 && loginState?["user"]?["id"]?.ToString() == id, "authenticated login loads own identity only");
            }
            await client.GetAsync("/"+prefix+"/api/account/csrf");
            using var logout = new HttpRequestMessage(HttpMethod.Post,"/"+prefix+"/api/account/logout");
            logout.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[client].GetCookies(client.BaseAddress!)["XSRF-TOKEN-"+prefix]!.Value));
            Check((await client.SendAsync(logout)).IsSuccessStatusCode,"same browser logout " + id);
        }
        foreach(var (path,role) in new[]{("/EventCoordinator/coordinator.html/coordinator-login.html","EventCoordinator"),("/shopOwner/shopowner.html/shopowner-login.html","ShopOwner")}) {
            // The older address redirects to the current one, which opens the shared login for that role.
            var current = await client.GetAsync(path);
            var response = await client.GetAsync(current.Headers.Location);
            Check(response.Headers.Location?.ToString() == "/Customer/customer-login?role=" + role, "shared login alias " + path);
        }
        Console.WriteLine($"RESULT {passes} passed, {failures} failed");
        if(failures>0) Environment.ExitCode=1;
        return;
    }
    foreach(var id in new[]{"shop","coordinator","photographer","activity","pending","pending-shop","incomplete-shop","expired","admin"}){
        await Task.Delay(16000);using var client=Client();var area=id=="admin"?"Admin":"Customer";var result=await SignIn(client,id,area:area,remember:true,spoof:id=="admin"?"Admin":"Admin");
        var role=id.Contains("shop")?"ShopOwner":id=="admin"?"Admin":"EventCoordinator";
        Check(result.Body["ok"]?.GetValue<bool>()==true,"actual server role signs in "+id);
        if(id!="admin")Check(result.Body["role"]?.ToString()==role,"spoofed role ignored "+id);
        var headers=result.Response.Headers.TryGetValues("Set-Cookie",out var values)?string.Join(";",values):"";
        Check(headers.Contains("httponly",StringComparison.OrdinalIgnoreCase)&&headers.Contains("samesite=lax",StringComparison.OrdinalIgnoreCase),"authentication cookie flags "+id);
        Check(headers.Contains("expires=",StringComparison.OrdinalIgnoreCase),"remember-me persists cookie "+id);
        var prefix=role=="ShopOwner"?"shopOwner":role;var dashboard=role=="ShopOwner"?"shopowner-dashboard":role=="Admin"?"admin-dashboard":"coordinator-dashboard";var folder=role=="ShopOwner"?"shopowner":role=="Admin"?"admin":"coordinator";
        var page=await client.GetAsync($"/{prefix}/{dashboard}");
        if(id.StartsWith("pending"))Check(page.StatusCode==HttpStatusCode.Redirect&&page.Headers.Location!.ToString().Contains("pending-approval"),"pending direct URL redirects "+id);
        else if(id=="incomplete-shop")Check(page.StatusCode==HttpStatusCode.Redirect&&page.Headers.Location!.ToString().Contains("onboarding"),"incomplete shop direct URL onboarding");
        else Check(page.IsSuccessStatusCode,"approved dashboard opens "+id);
        if(id=="photographer"||id=="activity"){var subtypeState=await client.GetFromJsonAsync<JsonObject>("/EventCoordinator/api/state");Check(subtypeState?["user"]?["providerSubtype"]?.ToString()==(id=="photographer"?"Photographer":"ActivityProvider"),"provider subtype projected "+id);}
        var wrongArea=await client.GetAsync(role=="Admin"?"/shopOwner/shopowner.html/shopowner-dashboard.html":"/Admin/admin.html/admin-dashboard.html");Check(wrongArea.StatusCode==HttpStatusCode.Redirect||wrongArea.StatusCode==HttpStatusCode.Unauthorized,"cross-area direct page denied "+id);
        var token=await client.GetFromJsonAsync<JsonObject>("/"+prefix+"/api/account/csrf");using var logout=new HttpRequestMessage(HttpMethod.Post,"/"+prefix+"/api/account/logout");logout.Headers.Add("X-XSRF-TOKEN",Uri.UnescapeDataString(fixtureCookies[client].GetCookies(client.BaseAddress!)["XSRF-TOKEN-"+prefix]!.Value));var signedOut=await client.SendAsync(logout);Check(signedOut.IsSuccessStatusCode,"logout works "+id);
        var after=await client.GetFromJsonAsync<JsonObject>("/"+prefix+"/api/state");Check(after?["authenticated"]?.GetValue<bool>()==false,"logout clears authenticated state "+id);
    }
    foreach(var id in new[]{"suspended","deleted"}){using var client=Client();var denied=await SignIn(client,id);Check(denied.Body["ok"]?.GetValue<bool>()==false,"blocked account denied "+id);}
    using(var unknown=Client())using(var known=Client()){
        var a=await SignIn(unknown,"missing","WrongPassword123!");var b=await SignIn(known,"shop","WrongPassword123!");
        Check(a.Body["message"]?.ToString()==b.Body["message"]?.ToString(),"wrong password and missing account have identical errors");
    }
    Console.WriteLine($"RESULT {passes} passed, {failures} failed");
    if(failures>0)Environment.ExitCode=1;
    if (args.Contains("--browser")) {
        Console.WriteLine($"BROWSER_URL=http://127.0.0.1:{port}/Customer/customer.html/customer-login.html");
        Console.WriteLine("Press Enter to stop the isolated server and remove the test database.");
        Console.ReadLine();
    }
} finally {
    if (server != null && !server.HasExited) { server.Kill(entireProcessTree: true); await server.WaitForExitAsync(); }
    server?.Dispose();
    if (created && !args.Contains("--navigation-audit") && catalog.StartsWith("EloraLoginTest_", StringComparison.Ordinal)) await db.Database.EnsureDeletedAsync();
}
