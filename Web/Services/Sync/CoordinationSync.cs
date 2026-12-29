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

    JsonObject Project(CoordinatorService s, string? providerKey, string? providerName)
    {
        var o = Json.Parse(s.ClientJson);
        o["id"] = s.ClientId; o["name"] = s.Name; if (o.ContainsKey("serviceName")) o["serviceName"] = s.Name;
        o["category"] = s.Category; o["description"] = s.Description ?? ""; o["status"] = s.Status;
        o["priceType"] = s.PriceType; o["price"] = Json.Node(s.Price);
        o["durationMinutes"] = Json.Node(s.DurationMinutes); o["city"] = s.City;
        o["providerId"] = providerKey ?? s.ProviderId; if (role == AppRoles.ShopOwner) o["shopOwnerId"] = s.ProviderId; else o["coordinatorId"] = s.ProviderId;
        o["providerRole"] = role;
        o["providerName"] = providerName;
        o["archived"] = s.ArchivedAt != null; o["archivedAt"] = Json.Iso(s.ArchivedAt);
        o["createdAt"] = Json.Iso(s.CreatedAt); o["updatedAt"] = Json.Iso(s.UpdatedAt);
        return o;
    }

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        var q = ctx.Db.CoordinatorServices.AsNoTracking().Where(s => s.Provider.AppRole == role);
        if (ctx.Is(role)) q = q.Where(s => s.ProviderId == ctx.UserId);
        else if (ctx.User != null && !ctx.IsAdmin && ctx.User.AppRole != AppRoles.Customer) return new JsonArray();
        else if (!ctx.IsAdmin)
            q = q.Where(s => s.ArchivedAt == null && s.Status == "Active" && s.Provider.AccountApprovalStatus == "Approved"
                             && s.Provider.AccountAccessStatus == "Active" && s.Provider.DeletedAt == null
                             && (s.Provider.ProviderProfile == null || s.Provider.ProviderProfile.ListingStatus != "Hidden"));
        // Fetch only the provider fields the service cards use. ProfileJson may contain megabytes of photos.
        var list = SyncHelpers.ReadWithPictures(q.OrderBy(s => s.CreatedAt).Select(s => new
        {
            Service = s,
            BookingAvailable = s.Provider.SubscriptionStatus == "Active" && s.Provider.SubscriptionExpiresAt > DateTime.UtcNow,
            ProviderKey = s.Provider.ProviderProfile == null ? null : s.Provider.ProviderProfile.ProviderKey,
            ProviderName = s.Provider.ProviderProfile == null ? s.Provider.Name : s.Provider.ProviderProfile.BusinessName ?? s.Provider.Name
        }));
        return Json.ToArray(list.Select(row =>
        {
            var result = Project(row.Service, row.ProviderKey, row.ProviderName);
            if (role == AppRoles.EventCoordinator) result["bookingAvailable"] = row.BookingAvailable;
            if (!ctx.IsAdmin && !(ctx.Is(role) && role != AppRoles.EventCoordinator)) ServiceGallery.Compact(result, row.Service.ClientId,
                ctx.Is(role) ? "/EventCoordinator/api/service-images/" : "/Customer/api/service-images/");
            if (ctx.IsAdmin) ServiceGallery.Compact(result, row.Service.ClientId, AdminMedia.Services);
            return result;
        }));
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
            // A new status takes the service out of the archive; the page still sends the old archive mark with it.
            if (s.Id != 0 && s.Status == "Archived" && status != "Archived") { o["archived"] = false; o["archivedAt"] = null; }
            if (role == AppRoles.EventCoordinator && status == "Active" && (s.Id == 0 || s.Status != "Active"))
            {
                var owner = await db.Users.FirstAsync(u => u.Id == s.ProviderId);
                ProviderSubscriptionAccess.Require(owner);
            }
            var name = o.FirstStr("name", "serviceName");
            SyncHelpers.Require(name != null && name.Length <= 180, "A service name and category are required.");
            SyncHelpers.Require(o.Str("category") != null || status == "Draft", "A service name and category are required.");
            var priceType = o.Str("priceType", 16) ?? "Custom";
            var price = o.Dec("price");
            if (role == AppRoles.EventCoordinator)
            {
                string[] categories = ["Wedding Planning", "Engagement Planning", "Birthday Planning", "Graduation Planning", "Baby Shower Planning", "Anniversary Planning", "Corporate Events", "Private Events", "Other Events"];
                var subtype = await db.ProviderProfiles.Where(p => p.UserId == s.ProviderId).Select(p => p.ProviderType).FirstOrDefaultAsync();
                if (subtype == "Photographer") categories = ["Photography Session", "Event Photography"];
                if (subtype == "ActivityProvider") categories = ["Activity", "Workshop"];
                var category = o.Str("category", 80);
                SyncHelpers.Require(categories.Contains(category) || (s.Id != 0 && category == s.Category), "Choose a valid event category.");
                if (o.ContainsKey("startingPrice"))
                {
                    SyncHelpers.Require(o.Dec("startingPrice") is >= 0 and <= 999999999, "Enter a valid starting price.");
                    SyncHelpers.Require(o.Str("description", 4000) != null, "A service description is required.");
                    SyncHelpers.Require(status is "Active" or "Inactive" or "Archived" or "Draft", "Choose a valid service status.");
                }
                if (o["maxGuestCapacity"] != null)
                    SyncHelpers.Require(o.Int("maxGuestCapacity") is >= 1 and <= 100000, "Enter a valid guest capacity.");
                if (o["durationMinutes"] != null)
                    SyncHelpers.Require(o.Int("durationMinutes") is >= 15 and <= 1440, "Duration must be between 15 minutes and 24 hours.");
                if (o.ContainsKey("includedServices"))
                {
                    string[] options = ["Event Planning & Coordination", "Venue Coordination", "Floral Arrangements", "Decoration & Styling", "Photography Coordination", "Catering Coordination", "Lighting & Sound Coordination", "On-site Supervision"];
                    if (subtype == "Photographer") options = ["Photography Coverage", "Photo Editing", "Digital Gallery"];
                    if (subtype == "ActivityProvider") options = ["Materials", "Instructor", "Equipment"];
                    SyncHelpers.Require(o["includedServices"] is JsonArray list && list.Count <= options.Length && list.All(x => x is JsonValue value && value.TryGetValue<string>(out var text) && options.Contains(text)), "Choose valid included services.");
                }
            }
            SyncHelpers.Require(priceType == "Custom" || price is >= 0, "Enter a valid service price.");
            // A service the admin stops stays stopped until the admin activates it again. Kept in ClientJson as "adminHold".
            var isNew = s.Id == 0;
            var stops = status != "Active" || o.Bool("archived");
            var hold = !isNew && Json.Parse(s.ClientJson).Bool("adminHold");
            if (ctx.IsAdmin) hold = !isNew && stops && (hold || (s.ArchivedAt == null && s.Status == "Active"));
            else SyncHelpers.Require(!hold || stops, $"\"{s.Name}\" was stopped by the Élora team. Contact support to activate it again.");
            o.Remove("adminHold");
            if (hold) o["adminHold"] = true;
            if (ctx.IsAdmin) AdminMedia.RestoreService(o, Json.Parse(s.ClientJson), id);
            ServiceGallery.Resolve(o, Json.Parse(s.ClientJson), id);
            o["name"] = name;
            if (o.ContainsKey("serviceName")) o["serviceName"] = name;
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
        // Display the current service name while preserving the original booking JSON in storage.
        o["serviceName"] = b.Service.Name;
        if (o.Str("providerName") == null) o["providerName"] = b.Provider.ProviderProfile?.BusinessName ?? b.Provider.Name;
        o["providerRole"] = AppRoles.EventCoordinator;
        o["subscriptionPaused"] = b.Status == "Pending" && !ProviderSubscriptionAccess.Active(b.Provider, DateTime.UtcNow);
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

    static readonly TimeZoneInfo Amman = TimeZoneInfo.FindSystemTimeZoneById("Asia/Amman");

    static DateOnly AmmanDay(DateTime utc) => DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc, DateTimeKind.Utc), Amman));

    static int? Clock(string? hhmm) =>
        hhmm is { Length: >= 5 } && int.TryParse(hhmm[..2], out var h) && int.TryParse(hhmm[3..5], out var m) ? h * 60 + m : null;

    /// <summary>Checks a requested time against the coordinator's published availability and existing bookings
    /// (the same rules the booking form shows, enforced again here so they can't be skipped).</summary>
    static async Task ValidateSlotAsync(Data.AppDbContext db, CoordinatorService service, DateTime startAt, DateTime endAt)
    {
        var owner = await db.Users.FirstAsync(u => u.Id == service.ProviderId);
        ProviderSubscriptionAccess.Require(owner);
        var minutes = (endAt - startAt).TotalMinutes;
        SyncHelpers.Require(minutes >= 15 && minutes <= 24 * 60, "Choose a valid booking duration.");
        SyncHelpers.Require(Math.Abs(minutes - (service.DurationMinutes is > 0 ? service.DurationMinutes.Value : 60)) < 0.01, "The booking duration must match the selected service.");
        // Weekly hours are in the coordinator's local time (Jordan). It is derived from the booked instant itself,
        // so a request cannot claim a different date or time from the one it reserves.
        var localStart = TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(startAt, DateTimeKind.Utc), Amman);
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
        // Provider profiles and services hold megabytes of photos, so only the fields a booking shows are read.
        var db = ctx.Db;
        var q = db.Bookings.AsNoTracking().AsSplitQuery().Include(b => b.History).AsQueryable();
        if (ctx.Is(AppRoles.Customer)) q = q.Where(b => b.CustomerId == ctx.UserId);
        else if (ctx.Is(AppRoles.EventCoordinator)) q = q.Where(b => b.ProviderId == ctx.UserId);
        var list = await q.OrderBy(b => b.CreatedAt).ToListAsync();
        var providerIds = list.Select(b => b.ProviderId).Distinct().ToList();
        var providers = await db.Users.AsNoTracking().Where(u => providerIds.Contains(u.Id)).Select(u => new ApplicationUser
        {
            Id = u.Id, Name = u.Name, AppRole = u.AppRole, AccountApprovalStatus = u.AccountApprovalStatus, AccountAccessStatus = u.AccountAccessStatus,
            DeletedAt = u.DeletedAt, SubscriptionStatus = u.SubscriptionStatus, SubscriptionExpiresAt = u.SubscriptionExpiresAt,
            ProviderProfile = u.ProviderProfile == null ? null : new ProviderProfile { ProviderKey = u.ProviderProfile.ProviderKey, BusinessName = u.ProviderProfile.BusinessName }
        }).ToDictionaryAsync(u => u.Id);
        var serviceIds = list.Select(b => b.ServiceId).Distinct().ToList();
        var services = await db.CoordinatorServices.AsNoTracking().Where(s => serviceIds.Contains(s.Id))
            .Select(s => new CoordinatorService { Id = s.Id, ClientId = s.ClientId, Name = s.Name }).ToDictionaryAsync(s => s.Id);
        foreach (var b in list) { b.Provider = providers[b.ProviderId]; b.Service = services[b.ServiceId]; }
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
            if (o.Str("bookingAction", 32) is { } action)
            {
                await ApplyQuoteActionAsync(ctx, b, o, action);
                continue;
            }
            var status = o.Str("status", 16);
            if (status != null && status != b.Status)
            {
                SyncHelpers.Require(status is "Pending" or "Confirmed" or "In Progress" or "Rejected" or "Cancelled" or "Completed", "Invalid booking status.");
                SyncHelpers.Require(!ctx.Is(AppRoles.Customer) || status == "Cancelled", "This Customer cannot update that booking.");
                SyncHelpers.Require(b.Status is not ("Cancelled" or "Rejected" or "Completed"), "This booking is already closed.");
                SyncHelpers.Require(AllowedTransitions.TryGetValue(b.Status, out var next) && next.Contains(status), "Invalid booking status transition.");
                SyncHelpers.Require(!ctx.Is(AppRoles.Customer) || b.Status is "Pending" or "Confirmed", "This booking can no longer be cancelled.");
                SyncHelpers.Require(status != "Completed" || b.StartAt <= DateTime.UtcNow, "A booking can be completed only after its start time.");
                SyncHelpers.Require(status != "In Progress" || AmmanDay(b.StartAt) <= AmmanDay(DateTime.UtcNow), "A service can be started only from the day of the booking.");
                // A coordinator can't confirm two bookings for the same time.
                if (status == "Confirmed")
                {
                    ProviderSubscriptionAccess.Require(b.Provider);
                    SyncHelpers.Require(ctx.IsAdmin, "Send a price offer first. The customer must accept it before confirmation.");
                    SyncHelpers.Require(!await OverlapsAsync(ctx.Db, b.ProviderId, b.StartAt, EndOf(b), b.Id, confirmedOnly: true), "Another confirmed booking already uses this time.");
                }
                var reason = (o["statusHistory"] as JsonArray)?.OfType<JsonObject>().LastOrDefault()?.Str("reason", 1000) ?? o.Str("statusReason", 1000);
                SyncHelpers.Require(status is not ("Rejected" or "Cancelled") || !string.IsNullOrWhiteSpace(reason), "A rejection or cancellation reason is required.");
                b.Status = status;
                b.History.Add(new BookingStatusHistory { Status = status, ActorId = ctx.UserId, Reason = reason });
                var other = ctx.Is(AppRoles.Customer) ? b.ProviderId : b.CustomerId;
                await notifications.NotifyAsync(other, ctx.Is(AppRoles.Customer) ? AppRoles.EventCoordinator : AppRoles.Customer, "BOOKING_" + status.ToUpperInvariant(),
                    "Booking update", $"{b.Service.Name}: {status}", b.ClientId, $"{b.ClientId}:{status}:{other}");
            }
            if (ctx.IsAdmin)
            {
                // Coordinators quote a price for Custom services.
                var price = o.Dec("price");
                SyncHelpers.Require(price is null or >= 0, "Enter a valid price.");
                b.Price = price;
            }
            SyncHelpers.RequireSafeAttachment(o["attachment"] as JsonObject);
            // Fields missing from this update keep their saved value.
            var prior = Json.Parse(b.ClientJson);
            var stored = (JsonObject)prior.DeepClone();
            foreach (var (k, value) in o) stored[k] = value?.DeepClone();
            stored["quote"] = prior["quote"]?.DeepClone();
            // An offer nobody answered closes together with its request.
            if (b.Status is "Rejected" or "Cancelled" && stored["quote"] is JsonObject open && open.Str("status") == "Offered") open["status"] = "Closed";
            stored["quoteHistory"] = prior["quoteHistory"]?.DeepClone();
            stored.Remove("bookingAction");
            // Once the request is sent, its date, place, guest count and requirements change only through the
            // customer's RescheduleRequest. The coordinator can't rewrite them either.
            if (!ctx.IsAdmin)
                foreach (var k in new[] { "bookingDate", "bookingTime", "startAt", "endAt", "location", "guestCount", "notes", "price", "customerName", "customerEmail", "customerPhone" })
                {
                    stored.Remove(k);
                    if (prior[k] is { } kept) stored[k] = kept.DeepClone();
                }
            foreach (var k in new[] { "customerId", "providerId", "coordinatorId", "serviceId", "shopOwnerId" }) stored.Remove(k);
            b.ClientJson = stored.ToJsonString();
            b.UpdatedAt = DateTime.UtcNow;
        }
    }

    async Task ApplyQuoteActionAsync(SyncContext ctx, Booking b, JsonObject input, string action)
    {
        SyncHelpers.Require(b.Status == "Pending", "Only pending requests can receive or review an offer.");
        var stored = Json.Parse(b.ClientJson);
        var quote = stored["quote"] as JsonObject;
        var isProvider = ctx.Is(AppRoles.EventCoordinator) && b.ProviderId == ctx.UserId;
        var isCustomer = ctx.Is(AppRoles.Customer) && b.CustomerId == ctx.UserId;
        string eventType, title, recipient, role;
        string reason;
        if (action == "SendQuote")
        {
            SyncHelpers.Require(isProvider, "Only the coordinator can send an offer.");
            var price = input.Dec("quotePrice");
            var terms = input.Str("quoteTerms", 2000)?.Trim();
            SyncHelpers.Require(price is > 0 and <= 1000000 && decimal.Round(price.Value, 2) == price, "Enter a valid final price with up to two decimal places.");
            SyncHelpers.Require(!string.IsNullOrWhiteSpace(terms), "Describe what the final offer includes.");
            SyncHelpers.Require(b.StartAt > DateTime.UtcNow, "Choose a new future date before sending an offer.");
            await ValidateSlotAsync(ctx.Db, b.Service, b.StartAt, EndOf(b));
            quote = new JsonObject { ["id"] = Guid.NewGuid().ToString("N"), ["status"] = "Offered", ["price"] = Json.Node(price), ["terms"] = terms, ["sentAt"] = Json.Iso(DateTime.UtcNow), ["sentBy"] = ctx.UserId, ["startAt"] = Json.Iso(b.StartAt), ["endAt"] = Json.Iso(EndOf(b)) };
            stored["quote"] = quote;
            b.Price = null;
            eventType = "BOOKING_QUOTE"; title = "Price offer received"; recipient = b.CustomerId; role = AppRoles.Customer;
            reason = $"Final offer: {price:0.00} JOD. {terms}";
        }
        else if (action is "AcceptQuote" or "DeclineQuote")
        {
            SyncHelpers.Require(isCustomer, "Only the customer can respond to the offer.");
            SyncHelpers.Require(quote?.Str("status") == "Offered" && quote.Str("id") == input.Str("quoteId", 64), "This offer changed. Refresh and review the latest offer.");
            if (action == "AcceptQuote")
            {
                SyncHelpers.Require(b.StartAt > DateTime.UtcNow, "This time is no longer available. Select another date and resend your request.");
                await ValidateSlotAsync(ctx.Db, b.Service, b.StartAt, EndOf(b));
                quote!["status"] = "Accepted";
                quote["acceptedAt"] = Json.Iso(DateTime.UtcNow);
                quote["acceptedBy"] = ctx.UserId;
                b.Price = quote.Dec("price");
                b.Status = "Confirmed";
                reason = "Customer accepted the final price and terms; availability rechecked.";
                eventType = "BOOKING_CONFIRMED"; title = "Offer accepted — booking confirmed";
            }
            else
            {
                reason = input.Str("quoteResponseReason", 1000)?.Trim() ?? "";
                SyncHelpers.Require(!string.IsNullOrWhiteSpace(reason), "Explain why you declined the offer.");
                quote!["status"] = "Declined";
                quote["declinedAt"] = Json.Iso(DateTime.UtcNow);
                quote["responseReason"] = reason;
                b.Status = "Cancelled";
                b.Price = null;
                eventType = "BOOKING_QUOTE_DECLINED"; title = "Price offer declined — booking cancelled";
            }
            recipient = b.ProviderId; role = AppRoles.EventCoordinator;
        }
        else if (action == "RescheduleRequest")
        {
            SyncHelpers.Require(isCustomer, "Only the customer can resend this request.");
            var start = input.Date("startAt");
            SyncHelpers.Require(start != null && start > DateTime.UtcNow, "Select a future available date.");
            var end = start!.Value.AddMinutes(b.Service.DurationMinutes is > 0 ? b.Service.DurationMinutes.Value : 60);
            await ValidateSlotAsync(ctx.Db, b.Service, start.Value, end);
            var guests = input.Int("guestCount");
            var capacity = Json.Parse(b.Service.ClientJson).Int("maxGuestCapacity");
            SyncHelpers.Require(guests is > 0 && (capacity is not > 0 || guests <= capacity), "Enter a guest count within service capacity.");
            var moved = b.StartAt != start.Value;
            b.StartAt = start.Value; b.EndAt = end; b.Price = null;
            b.Location = input.Str("location", 300); b.Notes = input.Str("notes", 2000);
            stored["bookingDate"] = input.Str("bookingDate", 10); stored["bookingTime"] = input.Str("bookingTime", 5);
            stored["guestCount"] = guests; stored["location"] = b.Location; stored["notes"] = b.Notes;
            if (quote != null) quote["status"] = "Superseded";
            stored["quote"] = null;
            reason = moved ? "Customer selected a new available date and resent the request. A new offer is required." : "Customer changed the request details and resent it. A new offer is required.";
            eventType = "BOOKING_RESUBMITTED"; title = "Booking request resubmitted"; recipient = b.ProviderId; role = AppRoles.EventCoordinator;
        }
        else throw new SyncRejectedException("Unknown booking action.");

        var history = stored["quoteHistory"] as JsonArray ?? new JsonArray();
        history.Add(new JsonObject { ["action"] = action, ["timestamp"] = Json.Iso(DateTime.UtcNow), ["actorId"] = ctx.UserId, ["quote"] = quote?.DeepClone(), ["reason"] = reason });
        stored["quoteHistory"] = history;
        b.History.Add(new BookingStatusHistory { Status = b.Status, ActorId = ctx.UserId, Reason = reason });
        b.UpdatedAt = DateTime.UtcNow;
        b.ClientJson = stored.ToJsonString();
        await notifications.NotifyAsync(recipient, role, eventType, title, reason, b.ClientId, $"{b.ClientId}:{action}:{Guid.NewGuid():N}");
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
        SyncHelpers.Require(SyncHelpers.Listed(service.Provider), "This provider is not taking new requests right now.");
        ProviderSubscriptionAccess.Require(service.Provider);
        var guests = o.Int("guestCount");
        var capacity = Json.Parse(service.ClientJson).Int("maxGuestCapacity");
        SyncHelpers.Require(guests is > 0 && (capacity is not > 0 || guests <= capacity), "Enter a guest count within service capacity.");
        var startAt = o.Date("startAt");
        SyncHelpers.Require(startAt != null && startAt > DateTime.UtcNow.AddMinutes(-5), "Choose an available future date and time.");
        var duplicate = db.Bookings.Local.Any(b => b.CustomerId == ctx.UserId && b.ServiceId == service!.Id && b.StartAt == startAt && b.Id == 0)
            || await db.Bookings.AnyAsync(b => b.CustomerId == ctx.UserId && b.ServiceId == service!.Id && b.StartAt == startAt && (b.Status == "Pending" || b.Status == "Confirmed"));
        if (duplicate) return;
        var endAt = o.Date("endAt") ?? startAt!.Value.AddMinutes(service!.DurationMinutes is > 0 ? service.DurationMinutes.Value : 60);
        await ValidateSlotAsync(db, service!, startAt!.Value, endAt);
        o["endAt"] = Json.Iso(endAt);
        var b = new Booking
        {
            ClientId = id, BookingNumber = o.Str("bookingNumber", 32) ?? "BK-" + id[Math.Min(8, id.Length)..].ToUpperInvariant(),
            CustomerId = ctx.UserId!, ProviderId = service!.ProviderId, Provider = service.Provider, Service = service, ServiceId = service.Id,
            StartAt = startAt!.Value, EndAt = o.Date("endAt"), Location = o.Str("location", 300), Notes = o.Str("notes", 2000),
            Status = "Pending", PaymentStatus = "Unpaid", PriceType = service.PriceType, Price = service.PriceType == "Custom" ? null : service.Price
        };
        var stored = (JsonObject)o.DeepClone();
        foreach (var k in new[] { "customerId", "providerId", "coordinatorId", "serviceId", "shopOwnerId", "statusHistory", "quote", "quoteHistory", "bookingAction" }) stored.Remove(k);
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
            var body = o.Str("body", 4000) ?? ""; // a picture or file can be sent without text, as in the shop chat
            SyncHelpers.Require(!string.IsNullOrWhiteSpace(body) || o["attachment"] is JsonObject, "Write a message first.");
            SyncHelpers.RequireSafeAttachment(o["attachment"] as JsonObject);
            var conversation = await ResolveConversation(ctx, o);
            if (conversation == null) continue;
            var stored = (JsonObject)o.DeepClone();
            var message = new Message
            {
                ClientId = id, Conversation = conversation, SenderId = ctx.UserId!, Body = body,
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
        var preview = message.Body.Length == 0 ? "Sent an attachment." : message.Body.Length > 120 ? message.Body[..120] + "…" : message.Body;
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
