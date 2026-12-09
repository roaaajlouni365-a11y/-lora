using EventBox.Web.Services;
using EventBox.Web.Services.Payments;
using EventBox.Web.Services.Sync;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using System.Text.Json.Nodes;
int passed=0;
void Check(bool result,string label){if(!result)throw new Exception(label);Console.WriteLine("PASS "+label);passed++;}
// Pure policy checks complement the read-only tests against the actual development database.
Order Policy(params string[] states)=>new(){Fulfillments=states.Select(s=>new OrderFulfillment{Status=s}).ToList()};
Check(CustomerOrdersQueryService.CanCancel(Policy("Pending","Confirmed")),"pending/confirmed multi-shop order can cancel");
Check(!CustomerOrdersQueryService.CanCancel(Policy("Pending","Preparing")),"preparing shop blocks customer cancellation");
Check(!CustomerOrdersQueryService.CanCancel(Policy("Cancelled","Rejected")),"closed order cannot cancel again");
Check(OrderService.Next("Preparing",false).SequenceEqual(new[]{"Ready"}),"fulfillment transition rules retained");
var config=new ConfigurationBuilder().SetBasePath(Path.GetFullPath("Web")).AddJsonFile("appsettings.json",optional:true).AddJsonFile("appsettings.Development.json",optional:true).AddUserSecrets("0eb29969-423f-4295-b209-c4a4e2bbe23b").AddEnvironmentVariables().Build();
var options=new DbContextOptionsBuilder<AppDbContext>().UseSqlServer(config.GetConnectionString("EventBox")).Options;
await using var db=new AppDbContext(options);
var groups=await db.Orders.AsNoTracking().GroupBy(o=>o.CustomerId).Select(g=>new{Id=g.Key,Count=g.Count()}).OrderByDescending(g=>g.Count).ToListAsync();
var service=new CustomerOrdersQueryService(db);
foreach(var customer in groups){
 var rows=await db.Orders.AsNoTracking().Where(o=>o.CustomerId==customer.Id).OrderByDescending(o=>o.CreatedAt).ThenByDescending(o=>o.Id).ToListAsync();
 var result=await service.ListAsync(customer.Id,new());
 var projected=result["orders"]!.AsArray();
 Check(result["total"]!.GetValue<int>()==rows.Count,"SQL total equals actual customer order count");
 Check(projected.Count==Math.Min(6,rows.Count),"SQL returns at most six orders");
 Check(projected.Select(x=>x!["id"]!.GetValue<string>()).SequenceEqual(rows.Take(6).Select(o=>o.ClientId)),"newest first and one card identity per order");
 var requested=await service.ListAsync(customer.Id,new(){Page=999});
 Check(requested["page"]!.GetValue<int>()==Math.Max(1,(int)Math.Ceiling(rows.Count/6d)),"out-of-range page clamps to last real page");
 var first=rows[0];
 var detail=await service.DetailsAsync(customer.Id,first.ClientId);
 Check(detail!=null&&detail["total"]!.GetValue<decimal>()==first.Total,"details read persisted total");
 Check(await service.DetailsAsync("not-the-customer",first.ClientId)==null,"another customer cannot read details");
 var search=await service.ListAsync(customer.Id,new(){Search=first.OrderNumber});
 Check(search["orders"]!.AsArray().Any(x=>x!["id"]!.GetValue<string>()==first.ClientId),"Order ID search resolves an actual order");
 var product=await db.OrderItems.Where(i=>i.OrderId==first.Id).Select(i=>i.ProductName).FirstOrDefaultAsync();
 if(product!=null){var found=await service.ListAsync(customer.Id,new(){Search=product});Check(found["total"]!.GetValue<int>()==await db.Orders.CountAsync(o=>o.CustomerId==customer.Id&&o.Items.Any(i=>i.ProductName.Contains(product))),"product search uses SQL before pagination");}
 var shop=await db.OrderFulfillments.Where(f=>f.OrderId==first.Id).Select(f=>f.StoreName).FirstOrDefaultAsync();
 if(shop!=null){var found=await service.ListAsync(customer.Id,new(){Search=shop});Check(found["total"]!.GetValue<int>()==await db.Orders.CountAsync(o=>o.CustomerId==customer.Id&&o.Fulfillments.Any(f=>f.StoreName.Contains(shop))),"shop-name search uses persisted store snapshot");}
 foreach(var status in rows.Select(o=>o.Status).Distinct()) {var filtered=await service.ListAsync(customer.Id,new(){Status=status});Check(filtered["total"]!.GetValue<int>()==rows.Count(o=>o.Status==status),"order-status filter matches SQL data");}
 foreach(var status in rows.Select(o=>o.PaymentStatus).Distinct()){var filtered=await service.ListAsync(customer.Id,new(){Payment=status});Check(filtered["total"]!.GetValue<int>()==rows.Count(o=>o.PaymentStatus==status),"payment-status filter remains independent");}
 var combined=await service.ListAsync(customer.Id,new(){Status=first.Status,Payment=first.PaymentStatus,From=first.CreatedAt.Date,To=first.CreatedAt.Date});
 Check(combined["total"]!.GetValue<int>()==rows.Count(o=>o.Status==first.Status&&o.PaymentStatus==first.PaymentStatus&&o.CreatedAt.Date==first.CreatedAt.Date),"combined date/status/payment filters counted before paging");
 var sorted=await service.ListAsync(customer.Id,new(){Sort="total-low"});Check(sorted["orders"]!.AsArray().Select(x=>x!["total"]!.GetValue<decimal>()).SequenceEqual(rows.OrderBy(o=>o.Total).ThenByDescending(o=>o.Id).Take(6).Select(o=>o.Total)),"amount sorting occurs in SQL");
 var empty=await service.ListAsync(customer.Id,new(){Search="no-matching-order-20261209"});Check(empty["total"]!.GetValue<int>()==0&&empty["orders"]!.AsArray().Count==0,"no-results count and page are empty");
}
var nobody=await service.ListAsync("not-a-customer",new());Check(nobody["allCount"]!.GetValue<int>()==0,"empty account returns no foreign records");
var orderService=new OrderService(db,null!);
var customerActor=await db.Users.AsNoTracking().FirstAsync(u=>u.AppRole==AppRoles.Customer&&u.AccountAccessStatus=="Active");
var invalid=await orderService.CreateAsync(customerActor,new JsonObject{["paymentMethod"]="Forged Paid"});Check(!invalid.Ok,"backend rejects unsupported payment method before any write");
var rejected=await orderService.CollectCashAsync(customerActor,"nonexistent","test");Check(!rejected.Ok,"Customer cannot confirm cash collection");
var admin=await db.Users.AsNoTracking().FirstOrDefaultAsync(u=>u.AppRole==AppRoles.Admin&&u.AccountAccessStatus=="Active");
if(admin!=null){var missing=await orderService.CollectCashAsync(admin,"nonexistent","");Check(!missing.Ok,"cash confirmation requires a reference before lookup/write");}
var gateway=new StripeGateway(new HttpClient(),Options.Create(new StripeOptions{Currency="usd"}),NullLogger<StripeGateway>.Instance);Check(gateway.ToMinorUnits(39.48m)==3948,"Stripe minor units preserve the configured USD charge");Check(!gateway.VerifyWebhook("{}","t=1,v1=00"),"unsigned/invalid webhook cannot confirm payment");
Console.WriteLine($"RESULT {passed} checks passed against existing SQL records; no records inserted, updated, deleted or paid. Largest customer order count: {groups.FirstOrDefault()?.Count ?? 0}.");
// Read-only payment guards exercise real orders, with no gateway network request or payment mutation.
var paymentCount=await db.Payments.CountAsync();
var configuredGateway=new StripeGateway(new HttpClient(),Options.Create(new StripeOptions{SecretKey="sk_test_not_used_by_guard_tests",Currency="usd"}),NullLogger<StripeGateway>.Instance);
var paymentService=new PaymentService(db,configuredGateway,null!,NullLogger<PaymentService>.Instance);
var paidCard=await db.Orders.AsNoTracking().FirstOrDefaultAsync(o=>o.PaymentMethod=="Card"&&o.PaymentStatus=="Paid");
if(paidCard!=null){var payer=await db.Users.AsNoTracking().SingleAsync(u=>u.Id==paidCard.CustomerId);var result=await paymentService.StartOrderCheckoutAsync(payer,paidCard.ClientId,"http://localhost:5050");Check(!result.Ok,"already-paid real card order cannot start another payment");}
var cash=await db.Orders.AsNoTracking().FirstOrDefaultAsync(o=>o.PaymentMethod=="Cash on Delivery");
if(cash!=null){var payer=await db.Users.AsNoTracking().SingleAsync(u=>u.Id==cash.CustomerId);var result=await paymentService.StartOrderCheckoutAsync(payer,cash.ClientId,"http://localhost:5050");Check(!result.Ok,"real COD order cannot enter card payment flow");var foreign=await db.Users.AsNoTracking().FirstOrDefaultAsync(u=>u.AppRole==AppRoles.Customer&&u.Id!=payer.Id);if(foreign!=null)Check(!(await paymentService.StartOrderCheckoutAsync(foreign,cash.ClientId,"http://localhost:5050")).Ok,"payment endpoint cannot use another customer's order");}
Check(await paymentService.ConfirmSessionAsync("cs_nonexistent_read_only_qa")==null,"unknown session cannot confirm any real order");
Check(paymentCount==await db.Payments.CountAsync(),"payment guard checks created no payment records");
Console.WriteLine($"FINAL {passed} checks passed. Read-only SQL/policy tests only; no cash collection, charge or order creation.");
var realOrder=await db.Orders.AsNoTracking().AsSplitQuery().Include(o=>o.Items).ThenInclude(i=>i.Product).Include(o=>o.Items).ThenInclude(i=>i.Variant).Include(o=>o.Fulfillments).ThenInclude(f=>f.ShopOwner).ThenInclude(u=>u.ProviderProfile).Include(o=>o.Fulfillments).ThenInclude(f=>f.History).Include(o=>o.History).FirstOrDefaultAsync();
if(realOrder?.Fulfillments.FirstOrDefault() is { } fulfillment){var full=OrderProjector.Project(realOrder);var shop=OrderProjector.Project(realOrder,fulfillment.ShopOwnerId);Check(full["paymentMethod"]!.GetValue<string>()==realOrder.PaymentMethod&&full["paymentStatus"]!.GetValue<string>()==realOrder.PaymentStatus,"Customer/Admin payment DTO reflects actual stored method and status");Check(shop["items"]!.AsArray().All(i=>i!["shopOwnerId"]!.GetValue<string>()==fulfillment.ShopOwnerId),"Shop Owner DTO excludes other shops' items");Check(shop["total"]!.GetValue<decimal>()==realOrder.Items.Where(i=>i.FulfillmentId==fulfillment.Id).Sum(i=>i.UnitPrice*i.Quantity),"Shop Owner sees only authorized fulfillment total");Check(full["statusHistory"]!.AsArray().Count==realOrder.History.Count(h=>h.FulfillmentId==null),"modal history DTO contains only recorded order-level timeline rows");}
Console.WriteLine($"ALL {passed} backend checks passed.");

Check(OrderService.Aggregate(Policy("Delivered","Preparing"))=="Preparing","overall multi-shop progress uses the least advanced active fulfillment");
Check(OrderService.Aggregate(Policy("Rejected","Delivered"))=="Delivered","rejected shop does not block delivered active shop");
Check(OrderService.Aggregate(Policy("Cancelled","Rejected"))=="Cancelled","mixed closed fulfillments derive cancelled overall");
Check(OrderService.Aggregate(Policy("Rejected","Rejected"))=="Rejected","all rejected shops derive rejected order");
Check(!OrderService.TrackingStages(true).Contains("Out for Delivery"),"pickup timeline follows backend transition policy");
Check(OrderProjector.ImageUrl("<img src=\"/uploads/actual.webp\" alt=\"x\">")=="/uploads/actual.webp","legacy image tag becomes usable URL");
Check(OrderProjector.ImageUrl(null,"/uploads/current.webp")=="/uploads/current.webp","missing image snapshot falls back to current product image");
foreach(var group in groups){var result=await service.ListAsync(group.Id,new());foreach(var entry in result["orders"]!.AsArray()){var detail=await service.DetailsAsync(group.Id,entry!["id"]!.GetValue<string>());Check(detail!["total"]!.GetValue<decimal>()==entry["total"]!.GetValue<decimal>()&&detail["status"]!.GetValue<string>()==entry["status"]!.GetValue<string>()&&detail["paymentStatus"]!.GetValue<string>()==entry["paymentStatus"]!.GetValue<string>(),"list and unified detail share canonical money and independent statuses");}}
Console.WriteLine($"UNIFIED {passed} checks passed.");
