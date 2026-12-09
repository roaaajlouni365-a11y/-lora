using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using EventBox.Web.Data.Entities;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
int passed=0;
void Check(bool result,string label){if(!result)throw new Exception(label);Console.WriteLine("PASS: "+label);passed++;}
ApplicationUser Owner(string category="Flowers",string approval="Approved")=>new(){Id="unit-fixture",Name="Unit fixture",AppRole=AppRoles.ShopOwner,AccountApprovalStatus=approval,ProviderProfile=new(){BusinessCategory=category,OnboardingCompleted=true}};
void Reject(Action action,string label){try{action();}catch(SyncRejectedException){Check(true,label);return;}throw new Exception("Unexpected acceptance: "+label);}
var flowers=Owner();Check(ProviderProductCategories.Approved(flowers).SequenceEqual(new[]{"Flowers"}),"legacy flower shop gets Flowers only");
Check(!ProviderProductCategories.CanAssign(flowers,"Chocolate"),"flower shop cannot assign chocolate");
Check(ProviderProductCategories.CanAssign(flowers,"Flowers"),"approved category permitted");
Check(ProviderProductCategories.Approved(Owner("Flowers","Pending")).Length==0,"pending account has no approved categories");
Check(ProviderProductCategories.Approved(Owner("Venues")).Length==0,"service category does not grant every product category");
var multi=Owner("Flowers","Pending");ProviderProductCategories.Submit(multi,new JsonArray("Gifts","الشوكولاتة"));
Check(ProviderProductCategories.Requested(multi).SequenceEqual(new[]{"Flowers","Gifts","Chocolate"}),"submission snapshots primary plus valid additional activities");
Check(ProviderProductCategories.Approved(multi).Length==0,"request alone does not grant product permissions");
multi.AccountApprovalStatus="Approved";ProviderProductCategories.Approve(multi);
Check(ProviderProductCategories.Approved(multi).Length==3,"approval captures submitted activities");
multi.ProviderProfile.BusinessCategory="Cakes";
Check(!ProviderProductCategories.CanAssign(multi,"Cakes"),"changing primary cannot expand an existing approval snapshot");
Reject(()=>ProviderProductCategories.Submit(Owner(),new JsonArray("Unsupported")),"unknown activity rejected");
Reject(()=>ProviderProductCategories.Submit(Owner(),new JsonArray("Gifts","Gifts")),"duplicate activity rejected");
Reject(()=>UserProjector.ApplySelfEdits(flowers,new JsonObject{["businessCategory"]="Chocolate"}),"approved primary category cannot be changed through profile sync");
UserProjector.ApplySelfEdits(flowers,new JsonObject{["approvedProductCategories"]=new JsonArray("Chocolate"),["requestedProductCategories"]=new JsonArray("Chocolate")});
Check(ProviderProductCategories.Approved(flowers).SequenceEqual(new[]{"Flowers"}),"self-service cannot forge approval arrays");
Check(UserProjector.Full(flowers)["approvedProductCategories"]!.AsArray().Count==1,"authenticated DTO exposes only allowed categories");
Console.WriteLine($"{passed} backend approval-policy checks passed; no database writes.");
if(args.Contains("--read-sql")||args.Contains("--read-service-sql")){
 var configuration=new ConfigurationBuilder().SetBasePath(Path.GetFullPath("Web")).AddJsonFile("appsettings.json",optional:true).AddJsonFile("appsettings.Development.json",optional:true).AddUserSecrets("0eb29969-423f-4295-b209-c4a4e2bbe23b").AddEnvironmentVariables().Build();
 var options=new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(configuration.GetConnectionString("EventBox")).Options;
 await using var db=new AppDbContext(options);
 var owners=await db.Users.AsNoTracking().Include(u=>u.ProviderProfile).Where(u=>u.AppRole==AppRoles.ShopOwner&&u.AccountApprovalStatus=="Approved"&&u.DeletedAt==null).ToListAsync();
 var flowerShops=owners.Where(u=>u.ProviderProfile?.BusinessCategory=="Flowers").ToList();
 if(flowerShops.Count==0)Console.WriteLine("NOT TESTED: no approved Flowers shop in SQL.");
 else Check(flowerShops.All(u=>ProviderProductCategories.Approved(u).SequenceEqual(new[]{"Flowers"})),"real SQL approved Flowers accounts resolve to Flowers only (read-only)");
 Console.WriteLine("Read-only SQL review complete; no accounts, approvals or products modified.");
 if(args.Contains("--read-service-sql")){
  var shopServices=await db.CoordinatorServices.AsNoTracking().CountAsync(s=>s.Provider.AppRole==AppRoles.ShopOwner);
  var shopBookings=await db.Bookings.AsNoTracking().CountAsync(b=>b.Provider.AppRole==AppRoles.ShopOwner);
  Console.WriteLine($"SQL audit: shop services={shopServices}; bookings assigned to Shop Owners={shopBookings}. No writes or notifications.");
 }
}
