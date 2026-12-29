using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;
namespace EventBox.Web.Services;

public sealed class CustomerOrderQuery
{
    public string? Search { get; set; }
    public string? Status { get; set; }
    public string? Payment { get; set; }
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
    public string Sort { get; set; } = "newest";
    public int Page { get; set; } = 1;
}

/// <summary>Customer-scoped SQL filtering and paging; navigation collections are loaded only for the selected six orders.</summary>
public sealed class CustomerOrdersQueryService(AppDbContext db)
{
    public const int PageSize = 6;
    public static bool CanCancel(Order order) => order.Fulfillments.Any(f => OrderService.Canonical(f.Status) is "Pending" or "Confirmed") &&
        order.Fulfillments.All(f => OrderService.Canonical(f.Status) is "Pending" or "Confirmed" or "Rejected" or "Cancelled");
    static JsonObject Project(Order order, IReadOnlySet<int> catalogue)
    {
        var value = OrderProjector.Project(order, catalogue: catalogue);
        value["trackingStages"] = new JsonArray(OrderService.TrackingStages(((value["delivery"] as JsonObject)?.FirstStr("method", "type") ?? "").Contains("pickup", StringComparison.OrdinalIgnoreCase)).Select(s => (JsonNode?)JsonValue.Create(s)).ToArray());
        value["canCancel"] = CanCancel(order);
        value["canPay"] = order.PaymentMethod == "Card" && order.PaymentStatus is not ("Paid" or "Refunded") && order.Status is not ("Cancelled" or "Rejected");
        return value;
    }
    async Task<(List<Order> Orders, HashSet<int> Catalogue)> LoadAsync(IQueryable<Order> query)
    {
        var orders = SyncHelpers.ReadWithPictures(Load(query));
        await OrderProjector.AttachShopsAsync(db, orders);
        return (orders, await ProductProjector.VisibleIdsAsync(db, orders.SelectMany(o => o.Items).Select(i => i.ProductId)));
    }
    static IQueryable<Order> Load(IQueryable<Order> query) => query.AsNoTracking().AsSplitQuery()
        .Include(o => o.Items).ThenInclude(i => i.Product)
        .Include(o => o.Items).ThenInclude(i => i.Variant)
        .Include(o => o.Fulfillments).ThenInclude(f => f.History).Include(o => o.History);
    public async Task<JsonObject> ListAsync(string customerId, CustomerOrderQuery options, CancellationToken ct = default)
    {
        var source = db.Orders.Where(o => o.CustomerId == customerId);
        var allCount = await source.CountAsync(ct);
        var statuses=await source.Select(o=>o.Status).Distinct().ToListAsync(ct);
        var payments=await source.Select(o=>o.PaymentStatus).Distinct().ToListAsync(ct);
        var query = source;
        var term = options.Search?.Trim();
        if (!string.IsNullOrEmpty(term)) query = query.Where(o => o.OrderNumber.Contains(term) || o.ClientId.Contains(term) ||
            o.Items.Any(i => i.ProductName.Contains(term)) || o.Fulfillments.Any(f => f.StoreName.Contains(term)));
        if (!string.IsNullOrEmpty(options.Status) && options.Status != "all") query = query.Where(o => o.Status == options.Status);
        if (!string.IsNullOrEmpty(options.Payment) && options.Payment != "all") query = query.Where(o => o.PaymentStatus == options.Payment);
        if (options.From is { } from) { var start=DateTime.SpecifyKind(from.Date,DateTimeKind.Utc); query=query.Where(o=>o.CreatedAt>=start); }
        if (options.To is { } to) { var end=DateTime.SpecifyKind(to.Date.AddDays(1),DateTimeKind.Utc); query=query.Where(o=>o.CreatedAt<end); }
        var total = await query.CountAsync(ct);
        var pages = Math.Max(1, (int)Math.Ceiling(total / (double)PageSize));
        var page = Math.Clamp(options.Page, 1, pages);
        var sorted = options.Sort switch {
            "oldest" => query.OrderBy(o=>o.CreatedAt).ThenBy(o=>o.Id),
            "total-low" => query.OrderBy(o=>o.Total).ThenByDescending(o=>o.Id),
            "total-high" => query.OrderByDescending(o=>o.Total).ThenByDescending(o=>o.Id),
            _ => query.OrderByDescending(o=>o.CreatedAt).ThenByDescending(o=>o.Id)
        };
        var (orders, catalogue) = await LoadAsync(sorted.Skip((page-1)*PageSize).Take(PageSize));
        return new JsonObject { ["ok"]=true,["orders"]=new JsonArray(orders.Select(o=>(JsonNode)Project(o,catalogue)).ToArray()),["total"]=total,["allCount"]=allCount,["page"]=page,["pageSize"]=PageSize,["pages"]=pages,["statuses"]=new JsonArray(statuses.Select(s=>(JsonNode?)JsonValue.Create(s)).ToArray()),["paymentStatuses"]=new JsonArray(payments.Select(s=>(JsonNode?)JsonValue.Create(s)).ToArray()) };
    }
    public async Task<JsonObject?> DetailsAsync(string customerId,string id,CancellationToken ct=default)
    {
        var (found, catalogue)=await LoadAsync(db.Orders.Where(o=>o.CustomerId==customerId && o.ClientId==id));
        var order=found.SingleOrDefault();
        if(order==null) return null;
        var value=Project(order,catalogue);
        // Two display steps after Delivered. They are read from the payment and the review, and are not order statuses.
        if(order.Status=="Delivered" && order.PaymentStatus=="Paid")
        {
            var delivered=order.History.Where(h=>h.Status=="Delivered").Select(h=>(DateTime?)h.Timestamp).Max() ?? order.UpdatedAt;
            var paid=await db.Payments.Where(p=>p.OrderId==order.Id && p.Status=="Paid").MaxAsync(p=>p.PaidAt,ct);
            value["completedAt"]=Json.Iso(paid>delivered?paid.Value:delivered);
        }
        var reviewed=await db.Reviews.Where(r=>r.OrderId==order.Id && r.CustomerId==customerId && r.Status!="Removed").MinAsync(r=>(DateTime?)r.CreatedAt,ct);
        if(reviewed!=null) value["reviewedAt"]=Json.Iso(reviewed.Value);
        return value;
    }
}
