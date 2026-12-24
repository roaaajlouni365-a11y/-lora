using System.Text.Json.Nodes;
using EventBox.Web.Services.Sync;
using EventBox.Web.Controllers.Api;
using EventBox.Web.Data.Entities;

static void Check(bool condition, string name)
{
    if (!condition) throw new Exception(name);
    Console.WriteLine("PASS " + name);
}

const string png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=";
Check(ServiceGallery.ValidNewImage(png), "valid PNG");
Check(!ServiceGallery.ValidNewImage("data:image/png;base64,SGVsbG8="), "reject fake PNG");
Check(!ServiceGallery.ValidNewImage("data:image/svg+xml;base64,PHN2Zz4="), "reject SVG");
Check(!ServiceGallery.ValidNewImage("data:image/png;base64," + new string('A', 1_500_000)), "reject oversized image");
var original = new JsonObject { ["image"] = png, ["images"] = new JsonArray("https://example.com/second.jpg") };
var projected = original.DeepClone().AsObject();
ServiceGallery.Compact(projected, "service-one");
Check(projected["image"]!.ToString().StartsWith("/Customer/api/service-images/service-one/-1?"), "compact cover");
var reordered = new JsonObject { ["image"] = "https://example.com/second.jpg", ["images"] = new JsonArray(projected["image"]!.ToString()) };
ServiceGallery.Resolve(reordered, original, "service-one");
Check(reordered["images"]![0]!.ToString() == png, "reorder preserves stored image");
var foreign = new JsonObject { ["image"] = projected["image"]!.ToString() };
try { ServiceGallery.Resolve(foreign, original, "service-two"); throw new Exception("foreign reference accepted"); }
catch (SyncRejectedException) { Console.WriteLine("PASS reject foreign service reference"); }
var legacy = new JsonObject { ["image"] = "https://example.com/legacy.jpg" };
ServiceGallery.Compact(legacy, "legacy");
Check(legacy["image"]!.ToString() == "https://example.com/legacy.jpg", "preserve legacy cover");
var blocksTime = ServiceAvailabilityController.BlocksTime.Compile();
foreach (var status in new[] { "Cancelled", "Rejected", "Completed", "Pending" })
    Check(!blocksTime(new Booking { Status = status }), status + " releases availability");
foreach (var status in new[] { "Confirmed", "In Progress" })
    Check(blocksTime(new Booking { Status = status }), status + " blocks availability");

var subscriptionNow = new DateTime(2030, 1, 1, 0, 0, 0, DateTimeKind.Utc);
foreach (var subtype in new[] { "EventCoordinator", "Photographer", "ActivityProvider" })
{
    var provider = new ApplicationUser { AppRole = AppRoles.EventCoordinator, AccountApprovalStatus = "Approved", AccountAccessStatus = "Active", SubscriptionStatus = "Active", SubscriptionExpiresAt = subscriptionNow.AddDays(1) };
    Check(EventBox.Web.Services.ProviderSubscriptionAccess.Active(provider, subscriptionNow), subtype + " paid current subscription permits access");
    provider.SubscriptionExpiresAt = subscriptionNow;
    Check(!EventBox.Web.Services.ProviderSubscriptionAccess.Active(provider, subscriptionNow), subtype + " expiry blocks new business");
    provider.SubscriptionExpiresAt = subscriptionNow.AddDays(30);
    foreach (var state in new[] { "Pending", "Failed", "Unpaid", "NotRequired" }) {
        provider.SubscriptionStatus = state;
        Check(!EventBox.Web.Services.ProviderSubscriptionAccess.Active(provider, subscriptionNow), subtype + " " + state + " cannot activate");
    }
    provider.SubscriptionStatus = "Active";
    Check(EventBox.Web.Services.ProviderSubscriptionAccess.Active(provider, subscriptionNow), subtype + " renewal restores access");
}
Check(EventBox.Web.Services.ProviderSubscriptionAccess.Active(new ApplicationUser { AppRole = AppRoles.ShopOwner }, subscriptionNow), "store rules unchanged");
Check(EventBox.Web.Services.ProviderSubscriptionAccess.Active(new ApplicationUser { AppRole = AppRoles.Customer }, subscriptionNow), "customer Plus rules unchanged");
