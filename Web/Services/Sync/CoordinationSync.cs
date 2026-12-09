using System.Text.Json.Nodes;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary><c>eventCoordinatorServices</c>: coordinators manage their own services; everyone else sees
/// active services of approved coordinators. Removing a service from the list archives it.</summary>
/// <summary>Services of providers of one role: coordinators (eventCoordinatorServices) or shops (shopServices).</summary>
public sealed class ServicesSync(string key, string role) : ISyncHandler
{
    public ServicesSync() : this("eventCoordinatorServices", AppRoles.EventCoordinator) { }
    public string Key => key;

    JsonObject Project(CoordinatorService s)
    {
        var o = Json.Parse(s.ClientJson);
        o["id"] = s.ClientId; o["name"] = s.Name; if (o.ContainsKey("serviceName")) o["serviceName"] = s.Name;
        o["category"] = s.Category; o["description"] = s.Description ?? ""; o["status"] = s.Status;
        o["priceType"] = s.PriceType; o["price"] = Json.Node(s.Price);
        o["providerId"] = s.Provider.ProviderProfile?.ProviderKey ?? s.ProviderId; if (role == AppRoles.ShopOwner) o["shopOwnerId"] = s.ProviderId; else o["coordinatorId"] = s.ProviderId;
        o["providerRole"] = role;
        o["providerName"] = s.Provider.ProviderProfile?.BusinessName ?? s.Provider.Name;
        o["archived"] = s.ArchivedAt != null; o["archivedAt"] = Json.Iso(s.ArchivedAt);
        o["createdAt"] = Json.Iso(s.CreatedAt); o["updatedAt"] = Json.Iso(s.UpdatedAt);
        return o;
    }

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        var q = ctx.Db.CoordinatorServices.AsNoTracking().Include(s => s.Provider).ThenInclude(u => u.ProviderProfile).Where(s => s.Provider.AppRole == role);
        if (ctx.Is(role)) q = q.Where(s => s.ProviderId == ctx.UserId);
        else if (ctx.User != null && !ctx.IsAdmin && ctx.User.AppRole != AppRoles.Customer) return new JsonArray();
        else if (!ctx.IsAdmin)
            q = q.Where(s => s.ArchivedAt == null && s.Status == "Active" && s.Provider.AccountApprovalStatus == "Approved"
                             && s.Provider.AccountAccessStatus == "Active" && s.Provider.DeletedAt == null);
        var list = await q.OrderBy(s => s.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(Project));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!(ctx.IsAdmin || (ctx.Is(role) && ctx.IsApprovedProvider))) return;
        var db = ctx.Db;
        var q = db.CoordinatorServices.Where(s => s.Provider.AppRole == role);
        if (!ctx.IsAdmin) q = q.Where(s => s.ProviderId == ctx.UserId);
        var existing = await q.ToDictionaryAsync(s => s.ClientId);
        var seen = new HashSet<string>();
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 64);
            if (id == null) continue;
            seen.Add(id);
            if (!existing.TryGetValue(id, out var s))
            {
                if (await db.CoordinatorServices.AnyAsync(x => x.ClientId == id)) continue; // belongs to someone else
                var ownerId = ctx.UserId!;
                if (ctx.IsAdmin)
                {
                    // Admin may add a service for a real, approved provider of this role.
                    var provider = await Lookup.ProviderAsync(db, o.FirstStr("shopOwnerId", "coordinatorId", "providerId"));
                    if (provider == null || provider.AppRole != role || provider.AccountApprovalStatus != "Approved") continue;
                    ownerId = provider.Id;
                }
                s = new CoordinatorService { ClientId = id, ProviderId = ownerId, CreatedAt = o.Date("createdAt") ?? DateTime.UtcNow };
                db.CoordinatorServices.Add(s);
            }
            var status = o.Str("status", 16) ?? "Active";
            var name = o.FirstStr("name", "serviceName");
            SyncHelpers.Require(name != null && name.Length <= 180, "A service name and category are required.");
            SyncHelpers.Require(o.Str("category") != null || status == "Draft", "A service name and category are required.");
            var priceType = o.Str("priceType", 16) ?? "Custom";
            var price = o.Dec("price");
            SyncHelpers.Require(priceType == "Custom" || price is >= 0, "Enter a valid service price.");
            s.Name = name!; s.Category = o.Str("category", 80); s.Description = o.Str("description", 4000); s.Status = status;
            s.PriceType = priceType; s.Price = priceType == "Custom" ? null : price;
            s.DurationMinutes = o.Int("durationMinutes"); s.Location = o.Str("location", 300); s.City = o.Str("city", 80);
            s.MaxBookingsPerDay = o.Int("maxBookingsPerDay") ?? o.Int("maxBookings");
            s.ArchivedAt = status == "Archived" || o.Bool("archived") ? s.ArchivedAt ?? DateTime.UtcNow : null;
            s.UpdatedAt = DateTime.UtcNow;
            s.ClientJson = o.ToJsonString();
        }
        if (ctx.Is(role))
            foreach (var missing in existing.Values.Where(s => !seen.Contains(s.ClientId) && s.ArchivedAt == null))
            { missing.Status = "Archived"; missing.ArchivedAt = DateTime.UtcNow; }
    }
}

/// <summary><c>eb.bookings</c>: customers request bookings of active services; the coordinator who owns the
/// service (or Admin) changes their status; a customer can only cancel. Every status change is kept.</summary>
public sealed class BookingsSync(NotificationService notifications) : ISyncHandler
{
    public string Key => "eb.bookings";

    static JsonObject Project(Booking b)
    {
        var o = Json.Parse(b.ClientJson);
        o["id"] = b.ClientId; o["bookingNumber"] = b.BookingNumber; o["customerId"] = b.CustomerId;
        o["providerId"] = b.Provider.ProviderProfile?.ProviderKey ?? b.ProviderId; o["coordinatorId"] = b.ProviderId;
        o["serviceId"] = b.Service.ClientId; o["status"] = b.Status; o["paymentStatus"] = b.PaymentStatus;
        if (o.Str("serviceName") == null) o["serviceName"] = b.Service.Name;
        if (o.Str("providerName") == null) o["providerName"] = b.Provider.ProviderProfile?.BusinessName ?? b.Provider.Name;
        o["providerRole"] = AppRoles.EventCoordinator;
        o["startAt"] = Json.Iso(b.StartAt);
        if (b.EndAt != null) o["endAt"] = Json.Iso(b.EndAt);
        o["priceType"] = b.PriceType; o["price"] = Json.Node(b.Price);
        var history = new JsonArray();
        foreach (var h in b.History.OrderBy(h => h.Timestamp).ThenBy(h => h.Id))
            history.Add(new JsonObject { ["status"] = h.Status, ["timestamp"] = Json.Iso(h.Timestamp), ["actorId"] = h.ActorId, ["reason"] = h.Reason });
        o["statusHistory"] = history;
        o["createdAt"] = Json.Iso(b.CreatedAt); o["updatedAt"] = Json.Iso(b.UpdatedAt);
        return o;
    }

    /// <summary>Booking lifecycle: who may move a booking from one status to the next.</summary>
    static readonly Dictionary<string, string[]> AllowedTransitions = new(StringComparer.Ordinal)
    {
        ["Pending"] = ["Confirmed", "Rejected", "Cancelled"],
        ["Confirmed"] = ["In Progress", "Completed", "Cancelled"],
        ["In Progress"] = ["Completed"],
    };
    static readonly string[] ActiveStatuses = ["Pending", "Confirmed", "In Progress"];
    static DateTime EndOf(Booking b) => b.EndAt ?? b.StartAt.AddMinutes(b.Service?.DurationMinutes is > 0 ? b.Service.DurationMinutes.Value : 60);

    static async Task<bool> OverlapsAsync(Data.AppDbContext db, string providerId, DateTime start, DateTime end, long excludeId, bool confirmedOnly)
    {
        var statuses = confirmedOnly ? new[] { "Confirmed", "In Progress" } : ActiveStatuses;
        var rows = await db.Bookings.AsNoTracking().Include(x => x.Service)
            .Where(x => x.ProviderId == providerId && x.Id != excludeId && statuses.Contains(x.Status)
                        && x.StartAt < end && x.StartAt > start.AddDays(-2))
            .ToListAsync();
        return rows.Any(x => x.StartAt < end && EndOf(x) > start);
    }

    static int? Clock(string? hhmm) =>
        hhmm is { Length: >= 5 } && int.TryParse(hhmm[..2], out var h) && int.TryParse(hhmm[3..5], out var m) ? h * 60 + m : null;

    /// <summary>Checks a requested time against the coordinator's published availability and existing bookings
    /// (the same rules the booking form shows, enforced again here so they can't be skipped).</summary>
    static async Task ValidateSlotAsync(Data.AppDbContext db, CoordinatorService service, DateTime startAt, DateTime endAt, string? localDate, string? localTime)
    {
        var minutes = (endAt - startAt).TotalMinutes;
        SyncHelpers.Require(minutes >= 15 && minutes <= 24 * 60, "Choose a valid booking duration.");
        // Weekly hours are in the coordinator's local time; the booking form sends the local date and time.
        var localStart = localDate is { Length: 10 } && Clock(localTime) is { } startClock && DateTime.TryParse(localDate, out var day)
            ? day.Date.AddMinutes(startClock) : startAt;
        var localEnd = localStart.AddMinutes(minutes);
        var dateKey = localStart.ToString("yyyy-MM-dd");

        // Availability comes from the ProviderAvailability table (weekly hours, blocked dates and hours).
        var rules = await db.ProviderAvailability.AsNoTracking().Where(a => a.ProviderId == service.ProviderId).ToListAsync();
        var accepts = await db.ProviderProfiles.Where(p => p.UserId == service.ProviderId).Select(p => (bool?)p.AcceptBookings).FirstOrDefaultAsync() ?? true;
        SyncHelpers.Require(accepts && rules.Any(r => r.RuleType == "Weekly" && r.IsEnabled), "This coordinator has not published available times yet.");
        SyncHelpers.Require(!rules.Any(r => r.RuleType == "BlockedDate" && r.BlockedDate == dateKey), "The coordinator is unavailable on this date.");
        int startMin = localStart.Hour * 60 + localStart.Minute, endMin = startMin + (int)minutes;
        foreach (var block in rules.Where(r => r.RuleType == "BlockedSlot" && r.BlockedDate == dateKey))
            if (Clock(block.StartTime) is { } bs && Clock(block.EndTime) is { } be)
                SyncHelpers.Require(!(startMin < be && endMin > bs), "This time is blocked by the coordinator.");
        var slot = rules.FirstOrDefault(r => r.RuleType == "Weekly" && r.DayOfWeek == (byte)localStart.DayOfWeek);
        SyncHelpers.Require(slot != null && slot.IsEnabled && localEnd.Date == localStart.Date
                            && Clock(slot.StartTime) is { } open && Clock(slot.EndTime) is { } close && startMin >= open && endMin <= close,
            "Select a time within the coordinator's working hours.");
        SyncHelpers.Require(!await OverlapsAsync(db, service.ProviderId, startAt, endAt, 0, confirmedOnly: true), "That time is no longer available.");
    }

    IQueryable<Booking> Query(SyncContext ctx) => ctx.Db.Bookings.Include(b => b.Service).Include(b => b.History)
        .Include(b => b.Provider).ThenInclude(u => u.ProviderProfile);

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var q = Query(ctx).AsNoTracking().AsSplitQuery();
        if (ctx.Is(AppRoles.Customer)) q = q.Where(b => b.CustomerId == ctx.UserId);
        else if (ctx.Is(AppRoles.EventCoordinator)) q = q.Where(b => b.ProviderId == ctx.UserId);
        var list = await q.OrderBy(b => b.CreatedAt).ToListAsync();
        return Json.ToArray(list.Select(Project));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || ctx.Is(AppRoles.ShopOwner)) return;
        var db = ctx.Db;
        var ids = incoming.Objects().Select(o => o.Str("id", 64)).Where(i => i != null).ToList();
        var existing = await Query(ctx).AsSplitQuery().Where(b => ids.Contains(b.ClientId)).ToDictionaryAsync(b => b.ClientId);
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 64);
            if (id == null) continue;
            if (!existing.TryGetValue(id, out var b))
            {
                if (ctx.Is(AppRoles.Customer)) await CreateAsync(ctx, id, o);
                continue;
            }
            var mayEdit = ctx.IsAdmin || (ctx.Is(AppRoles.EventCoordinator) && b.ProviderId == ctx.UserId) || (ctx.Is(AppRoles.Customer) && b.CustomerId == ctx.UserId);
            if (!mayEdit) continue;
            var status = o.Str("status", 16);
            if (status != null && status != b.Status)
            {
                SyncHelpers.Require(status is "Pending" or "Confirmed" or "In Progress" or "Rejected" or "Cancelled" or "Completed", "Invalid booking status.");
                SyncHelpers.Require(!ctx.Is(AppRoles.Customer) || status == "Cancelled", "This Customer cannot update that booking.");
                SyncHelpers.Require(b.Status is not ("Cancelled" or "Rejected" or "Completed"), "This booking is already closed.");
                SyncHelpers.Require(AllowedTransitions.TryGetValue(b.Status, out var next) && next.Contains(status), "Invalid booking status transition.");
                SyncHelpers.Require(!ctx.Is(AppRoles.Customer) || b.Status is "Pending" or "Confirmed", "This booking can no longer be cancelled.");
                // A coordinator can't confirm two bookings for the same time.
                if (status == "Confirmed")
                    SyncHelpers.Require(!await OverlapsAsync(ctx.Db, b.ProviderId, b.StartAt, EndOf(b), b.Id, confirmedOnly: true), "Another confirmed booking already uses this time.");
                var reason = (o["statusHistory"] as JsonArray)?.OfType<JsonObject>().LastOrDefault()?.Str("reason", 1000) ?? o.Str("statusReason", 1000);
                b.Status = status;
                b.History.Add(new BookingStatusHistory { Status = status, ActorId = ctx.UserId, Reason = reason });
                var other = ctx.Is(AppRoles.Customer) ? b.ProviderId : b.CustomerId;
                await notifications.NotifyAsync(other, ctx.Is(AppRoles.Customer) ? AppRoles.EventCoordinator : AppRoles.Customer, "BOOKING_" + status.ToUpperInvariant(),
                    "Booking update", $"{b.Service.Name}: {status}", b.ClientId, $"{b.ClientId}:{status}:{other}");
            }
            if (!ctx.Is(AppRoles.Customer))
            {
                // Coordinators quote a price for Custom services.
                var price = o.Dec("price");
                SyncHelpers.Require(price is null or >= 0, "Enter a valid price.");
                b.Price = price;
            }
            if(o["attachment"] is JsonObject attachment){var data=attachment.Str("dataUrl");SyncHelpers.Require(data!=null&&data.Length<1_500_000,"Attachment must be under 1 MB.");var comma=data!.IndexOf(',');SyncHelpers.Require(comma>0&&data[..comma].EndsWith(";base64"),"Invalid attachment encoding.");var mime=data[5..comma].Replace(";base64","");SyncHelpers.Require(new[]{"image/png","image/jpeg","image/webp","image/gif","application/pdf","text/plain","text/csv","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation"}.Contains(mime),"Unsupported attachment type.");byte[] bytes;try{bytes=Convert.FromBase64String(data[(comma+1)..]);}catch{throw new SyncRejectedException("Invalid attachment content.");}SyncHelpers.Require(bytes.Length<=1024*1024,"Attachment must be under 1 MB.");}
            var stored = (JsonObject)o.DeepClone();
            foreach (var k in new[] { "customerId", "providerId", "coordinatorId", "serviceId", "shopOwnerId" }) stored.Remove(k);
            b.ClientJson = stored.ToJsonString();
            b.UpdatedAt = DateTime.UtcNow;
        }
    }

    async Task CreateAsync(SyncContext ctx, string id, JsonObject o)
    {
        var db = ctx.Db;
        if (o.Str("customerId") is { } claimed && claimed != ctx.UserId) return;
        if (await db.Bookings.AnyAsync(x => x.ClientId == id)) return;
        var serviceId = o.Str("serviceId", 64);
        var service = await db.CoordinatorServices.Include(s => s.Provider).ThenInclude(u => u.ProviderProfile).FirstOrDefaultAsync(s => s.ClientId == serviceId);
        SyncHelpers.Require(service != null && service.ArchivedAt == null && service.Status == "Active" && SyncHelpers.ActiveApproved(service.Provider),
            "This service is unavailable or its identity needs review.");
        SyncHelpers.Require(service!.Provider.AppRole == AppRoles.EventCoordinator, "Appointment bookings are available only for event coordinator services. Contact the shop for service inquiries.");
        var startAt = o.Date("startAt");
        SyncHelpers.Require(startAt != null && startAt > DateTime.UtcNow.AddMinutes(-5), "Choose an available future date and time.");
        var duplicate = await db.Bookings.AnyAsync(b => b.CustomerId == ctx.UserId && b.ServiceId == service!.Id && b.StartAt == startAt && (b.Status == "Pending" || b.Status == "Confirmed"));
        if (duplicate) return;
        var endAt = o.Date("endAt") ?? startAt!.Value.AddMinutes(service!.DurationMinutes is > 0 ? service.DurationMinutes.Value : 60);
        await ValidateSlotAsync(db, service!, startAt!.Value, endAt, o.Str("bookingDate", 10), o.Str("bookingTime", 5));
        o["endAt"] = Json.Iso(endAt);
        var b = new Booking
        {
            ClientId = id, BookingNumber = o.Str("bookingNumber", 32) ?? "BK-" + id[Math.Min(8, id.Length)..].ToUpperInvariant(),
            CustomerId = ctx.UserId!, ProviderId = service!.ProviderId, Provider = service.Provider, Service = service, ServiceId = service.Id,
            StartAt = startAt!.Value, EndAt = o.Date("endAt"), Location = o.Str("location", 300), Notes = o.Str("notes", 2000),
            Status = "Pending", PaymentStatus = "Unpaid", PriceType = service.PriceType, Price = service.PriceType == "Custom" ? null : service.Price
        };
        var stored = (JsonObject)o.DeepClone();
        foreach (var k in new[] { "customerId", "providerId", "coordinatorId", "serviceId", "shopOwnerId", "statusHistory" }) stored.Remove(k);
        b.ClientJson = stored.ToJsonString();
        b.History.Add(new BookingStatusHistory { Status = "Pending", ActorId = ctx.UserId });
        db.Bookings.Add(b);
        await notifications.NotifyAsync(service.ProviderId, AppRoles.EventCoordinator, "NEW_BOOKING", "New booking request", service.Name, id, id + ":owner");
        await notifications.NotifyAsync(ctx.UserId!, AppRoles.Customer, "BOOKING_CREATED", "Booking requested", service.Name, id, id + ":customer");
        foreach (var admin in await notifications.ActiveAdminIdsAsync())
            await notifications.NotifyAsync(admin, AppRoles.Admin, "NEW_BOOKING", "New booking request", service.Name, id, $"{id}:admin:{admin}");
    }
}

/// <summary><c>eb.coordinatorMessages</c>: customer &lt;-&gt; coordinator chat. Only participants see a
/// conversation; messages are never deleted.</summary>
public sealed class MessagesSync(NotificationService notifications) : ISyncHandler
{
    public string Key => "eb.coordinatorMessages";

    static JsonObject Project(Message m)
    {
        var o = Json.Parse(m.ClientJson);
        o["id"] = m.ClientId; o["customerId"] = m.Conversation.CustomerId; o["senderId"] = m.SenderId; o["body"] = m.Body;
        if (!o.ContainsKey("coordinatorId")) o["coordinatorId"] = m.Conversation.CoordinatorId;
        o["readByCustomer"] = m.ReadByCustomer; o["readByCoordinator"] = m.ReadByCoordinator; o["createdAt"] = Json.Iso(m.SentAt);
        return o;
    }

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var q = ctx.Db.Messages.AsNoTracking().Include(m => m.Conversation).AsQueryable();
        if (ctx.Is(AppRoles.Customer)) q = q.Where(m => m.Conversation.CustomerId == ctx.UserId);
        else if (ctx.Is(AppRoles.EventCoordinator)) q = q.Where(m => m.Conversation.CoordinatorId == ctx.UserId);
        var list = await q.OrderBy(m => m.SentAt).ThenBy(m => m.Id).ToListAsync();
        return Json.ToArray(list.Select(Project));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !(ctx.Is(AppRoles.Customer) || ctx.Is(AppRoles.EventCoordinator))) return;
        var db = ctx.Db;
        var ids = incoming.Objects().Select(o => o.Str("id", 64)).Where(i => i != null).ToList();
        var existing = await db.Messages.Include(m => m.Conversation).Where(m => ids.Contains(m.ClientId)).ToDictionaryAsync(m => m.ClientId);
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 64);
            if (id == null) continue;
            if (existing.TryGetValue(id, out var m))
            {
                if (ctx.Is(AppRoles.Customer) && m.Conversation.CustomerId == ctx.UserId && o.Bool("readByCustomer")) m.ReadByCustomer = true;
                if (ctx.Is(AppRoles.EventCoordinator) && m.Conversation.CoordinatorId == ctx.UserId && o.Bool("readByCoordinator")) m.ReadByCoordinator = true;
                continue;
            }
            if (o.Str("senderId") != ctx.UserId) continue; // a browser only sends its own messages
            var body = o.Str("body", 4000);
            SyncHelpers.Require(body != null, "Write a message first.");
            var conversation = await ResolveConversation(ctx, o);
            if (conversation == null) continue;
            var stored = (JsonObject)o.DeepClone();
            var message = new Message
            {
                ClientId = id, Conversation = conversation, SenderId = ctx.UserId!, Body = body!,
                AttachmentJson = o["attachment"]?.ToJsonString() ?? o["zoomMeeting"]?.ToJsonString(),
                ReadByCustomer = ctx.Is(AppRoles.Customer), ReadByCoordinator = ctx.Is(AppRoles.EventCoordinator), ClientJson = stored.ToJsonString()
            };
            conversation.LastMessageAt = message.SentAt;
            db.Messages.Add(message);
            await NotifyRecipient(ctx, conversation, message);
        }
    }

    /// <summary>The other participant gets one in-app notification per message (de-duplicated by message id).
    /// Created here, on the server, because a browser may not write notifications for another account.</summary>
    async Task NotifyRecipient(SyncContext ctx, Conversation conversation, Message message)
    {
        var preview = message.Body.Length > 120 ? message.Body[..120] + "…" : message.Body;
        if (ctx.Is(AppRoles.Customer))
        {
            var from = string.IsNullOrWhiteSpace(ctx.User!.Name) ? "A customer" : ctx.User.Name.Trim();
            await notifications.NotifyAsync(conversation.CoordinatorId, AppRoles.EventCoordinator, "NEW_MESSAGE", "New customer message",
                $"{from}: {preview}", message.ClientId, $"msg:{message.ClientId}");
        }
        else
        {
            var me = await ctx.Db.Users.AsNoTracking().Include(u => u.ProviderProfile).FirstAsync(u => u.Id == ctx.UserId);
            var from = !string.IsNullOrWhiteSpace(me.ProviderProfile?.BusinessName) ? me.ProviderProfile!.BusinessName : string.IsNullOrWhiteSpace(me.Name) ? "Your coordinator" : me.Name;
            await notifications.NotifyAsync(conversation.CustomerId, AppRoles.Customer, "NEW_MESSAGE", "New reply from your coordinator",
                $"{from}: {preview}", message.ClientId, $"msg:{message.ClientId}");
        }
    }

    async Task<Conversation?> ResolveConversation(SyncContext ctx, JsonObject o)
    {
        var db = ctx.Db;
        string customerId, coordinatorId;
        if (ctx.Is(AppRoles.Customer))
        {
            customerId = ctx.UserId!;
            var claim = o.Str("coordinatorId");
            var coordinator = await db.Users.Include(u => u.ProviderProfile).FirstOrDefaultAsync(u => u.AppRole == AppRoles.EventCoordinator && (u.Id == claim || u.ProviderProfile!.ProviderKey == claim));
            SyncHelpers.Require(coordinator != null && SyncHelpers.ActiveApproved(coordinator), "This coordinator is not available for messages.");
            coordinatorId = coordinator!.Id;
        }
        else
        {
            coordinatorId = ctx.UserId!;
            customerId = o.Str("customerId") ?? "";
            // A coordinator can only reply to customers who already contacted or booked them.
            var known = await db.Conversations.AnyAsync(c => c.CustomerId == customerId && c.CoordinatorId == coordinatorId)
                        || await db.Bookings.AnyAsync(b => b.CustomerId == customerId && b.ProviderId == coordinatorId);
            if (!known) return null;
        }
        var conversation = await db.Conversations.FirstOrDefaultAsync(c => c.CustomerId == customerId && c.CoordinatorId == coordinatorId)
                           ?? db.Conversations.Local.FirstOrDefault(c => c.CustomerId == customerId && c.CoordinatorId == coordinatorId);
        if (conversation == null)
        {
            conversation = new Conversation { CustomerId = customerId, CoordinatorId = coordinatorId };
            db.Conversations.Add(conversation);
        }
        return conversation;
    }
}
