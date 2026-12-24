using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Infrastructure;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;

if (args.Contains("--audit"))
{
    // Read-only aggregate diagnostics. No application data is written or printed.
    var config = new ConfigurationBuilder().SetBasePath(Path.GetFullPath("Web"))
        .AddJsonFile("appsettings.json", optional:true).AddJsonFile("appsettings.Development.json", optional:true)
        .AddUserSecrets("0eb29969-423f-4295-b209-c4a4e2bbe23b").AddEnvironmentVariables().Build();
    var connection = config.GetConnectionString("EventBox");
    if (string.IsNullOrWhiteSpace(connection)) throw new Exception("Application connection is unavailable.");
    await using var audit = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(connection).Options);
    var counts = await audit.Reviews.AsNoTracking().GroupBy(r => r.Status)
        .Select(g => new { Status=g.Key, Count=g.Count() }).ToListAsync();
    foreach (var row in counts) Console.WriteLine($"Status {row.Status}: {row.Count}");
    Console.WriteLine("Booking-linked reviews: " + await audit.Reviews.AsNoTracking().CountAsync(r => r.BookingId != null));
    Console.WriteLine("Booking-linked reviews with mismatched service/provider: " +
        await audit.Reviews.AsNoTracking().CountAsync(r => r.BookingId != null &&
            (r.ServiceId != r.Booking!.ServiceId || r.ProviderId != r.Booking.ProviderId)));
    return;
}

// This test always creates a fresh, uniquely named local SQL Server catalog. No app connection strings are read.
var catalog = "EloraReviewTest_" + Guid.NewGuid().ToString("N");
var cs = new SqlConnectionStringBuilder {
    DataSource = "localhost", InitialCatalog = catalog,
    IntegratedSecurity = true, TrustServerCertificate = true, ConnectTimeout = 30
};
var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(cs.ConnectionString).Options;
await using var db = new AppDbContext(options);
bool created = false;
int checks = 0;
void Check(bool ok, string name) { if (!ok) throw new Exception(name); Console.WriteLine("PASS " + name); checks++; }
try {
    created = await db.Database.EnsureCreatedAsync(); // Schema creation only, no migrations.
    if (!created) throw new Exception("Refusing to use an existing database.");
    ApplicationUser User(string id, string role) => new() { Id=id, UserName=id, NormalizedUserName=id.ToUpperInvariant(), Name=id, AppRole=role };
    var customer=User("test-customer",AppRoles.Customer);
    var provider=User("test-provider",AppRoles.EventCoordinator);
    var other=User("test-other",AppRoles.EventCoordinator);
    var admin=User("test-admin",AppRoles.Admin);
    db.Users.AddRange(customer,provider,other,admin);
    var service=new CoordinatorService { ClientId="test-service", Provider=provider, ProviderId=provider.Id, Name="Test service" };
    var otherService=new CoordinatorService { ClientId="other-service", Provider=other, ProviderId=other.Id, Name="Other service" };
    db.CoordinatorServices.AddRange(service,otherService);
    var booking=new Booking { ClientId="test-booking", BookingNumber="TEST-1", Customer=customer, CustomerId=customer.Id,
        Provider=provider, ProviderId=provider.Id, Service=service, Status="Completed", StartAt=DateTime.UtcNow.AddDays(-1) };
    db.Bookings.Add(booking);
    await db.SaveChangesAsync();
    var handler=new ReviewsSync();
    SyncContext Context(ApplicationUser? u) => new(db, SiteAreas.Customer, u);
    async Task<JsonArray> View(ApplicationUser? u) => (JsonArray)await handler.ProjectAsync(Context(u),"reviews");
    var input=new JsonArray(new JsonObject {
        ["id"]="test-review", ["customerId"]=customer.Id, ["bookingId"]=booking.ClientId,
        ["serviceId"]=otherService.ClientId, ["providerId"]=other.Id, ["rating"]=5, ["comment"]="Isolated feedback"
    });
    await handler.ApplyAsync(Context(customer),"reviews",JsonNode.Parse(input.ToJsonString())!.AsArray());
    await db.SaveChangesAsync(); db.ChangeTracker.Clear();
    var stored=await db.Reviews.AsNoTracking().SingleAsync();
    Check(stored.BookingId==booking.Id && stored.ServiceId==service.Id && stored.ProviderId==provider.Id,"saved with authoritative booking, service and provider");
    Check(stored.Status=="Pending","new review awaits moderation");
    Check((await View(customer)).Count==1,"customer sees own pending review");
    Check((await View(provider)).Count==1,"provider sees own pending review");
    Check((await View(other)).Count==0,"other provider cannot see pending review");
    Check((await View(null)).Count==0,"public cannot see pending review");
    var attempt=new JsonArray(new JsonObject { ["id"]="test-review", ["status"]="Published", ["rating"]=1, ["comment"]="changed" });
    await handler.ApplyAsync(Context(provider),"reviews",attempt); await db.SaveChangesAsync(); db.ChangeTracker.Clear();
    stored=await db.Reviews.AsNoTracking().SingleAsync();
    Check(stored.Status=="Pending" && stored.Rating==5 && stored.Comment=="Isolated feedback","provider cannot publish or edit review");
    await handler.ApplyAsync(Context(admin),"reviews",new JsonArray(new JsonObject { ["id"]="test-review", ["status"]="Published" }));
    await db.SaveChangesAsync(); db.ChangeTracker.Clear();
    Check((await View(customer))[0]!["status"]!.GetValue<string>()=="Published","customer sees published status");
    Check((await View(provider)).Count==1,"provider sees published review");
    Check((await View(null)).Count==1,"public sees published review");
    await handler.ApplyAsync(Context(admin),"reviews",new JsonArray(new JsonObject { ["id"]="test-review", ["status"]="Hidden" }));
    await db.SaveChangesAsync(); db.ChangeTracker.Clear();
    Check((await View(null)).Count==0,"hidden review is excluded from public");
    Check((await View(provider))[0]!["status"]!.GetValue<string>()=="Hidden","provider sees moderation status");
    var reject=new JsonArray(new JsonObject { ["id"]="test-review", ["status"]="Rejected" });
    bool missingReason=false;
    try { await handler.ApplyAsync(Context(admin),"reviews",reject); }
    catch (SyncRejectedException) { missingReason=true; }
    Check(missingReason,"rejection requires a reason");
    db.ChangeTracker.Clear();
    reject[0]!["adminNote"]="Isolated moderation reason";
    await handler.ApplyAsync(Context(admin),"reviews",reject);
    await db.SaveChangesAsync(); db.ChangeTracker.Clear();
    Check((await View(null)).Count==0,"rejected review remains private");
    Check((await View(customer))[0]!["status"]!.GetValue<string>()=="Rejected","customer sees rejection status");
    Check((await View(provider))[0]!["status"]!.GetValue<string>()=="Rejected","provider sees rejection status");
    Check((await View(admin))[0]!["adminNote"]!.GetValue<string>()=="Isolated moderation reason","admin sees rejection reason");
    bool duplicate=false;
    var duplicateInput=JsonNode.Parse(input.ToJsonString())!.AsArray();
    duplicateInput[0]!["id"]="test-review-duplicate";
    try { await handler.ApplyAsync(Context(customer),"reviews",duplicateInput); }
    catch (SyncRejectedException) { duplicate=true; }
    Check(duplicate,"duplicate booking review rejected");
    var sync = new SyncService(db, new ISyncHandler[] { handler }, new ClientStore(), NullLogger<SyncService>.Instance);
    var testReview = await db.Reviews.SingleAsync(r => r.ClientId == "test-review");
    testReview.Status = "Pending"; testReview.AdminNote = null;
    await db.SaveChangesAsync(); db.ChangeTracker.Clear();
    var denied = await sync.ModerateReviewAsync(SiteAreas.Admin, provider, "test-review", "Published", null);
    Check(!denied.ok, "moderation denies provider");
    var missing = await sync.ModerateReviewAsync(SiteAreas.Admin, admin, "test-review", "Rejected", " ");
    Check(!missing.ok, "moderation requires rejection reason");
    var rejected = await sync.ModerateReviewAsync(SiteAreas.Admin, admin, "test-review", "Rejected", "Test rejection");
    db.ChangeTracker.Clear();
    stored = await db.Reviews.AsNoTracking().SingleAsync();
    Check(rejected.ok && stored.Status == "Rejected" && stored.AdminNote == "Test rejection", "moderation persists rejection and reason");
    Check((await View(null)).Count == 0, "moderated rejection remains private");
    Check(!(await sync.ModerateReviewAsync(SiteAreas.Admin, admin, "test-review", "Published", null)).ok, "stale decision rejected");
    testReview = await db.Reviews.SingleAsync(r => r.ClientId == "test-review");
    testReview.Status = "Pending"; testReview.AdminNote = null;
    await db.SaveChangesAsync(); db.ChangeTracker.Clear();
    var published = await sync.ModerateReviewAsync(SiteAreas.Admin, admin, "test-review", "Published", null);
    db.ChangeTracker.Clear();
    Check(published.ok && (await View(null)).Count == 1, "moderation publishes to public view");
    Console.WriteLine($"{checks} checks passed");
} finally {
    if (created && cs.DataSource == "localhost" && cs.InitialCatalog.StartsWith("EloraReviewTest_", StringComparison.Ordinal)) {
        await db.Database.EnsureDeletedAsync(); // Remove only the fresh catalog created above.
    }
}
