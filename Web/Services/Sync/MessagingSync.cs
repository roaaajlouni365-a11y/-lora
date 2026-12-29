using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>Shared rules for MessageThreads: who may read a thread, how new messages are added and who is notified.
/// Message ids already stored are never edited; only new ones are appended, and only on the writer's own side.</summary>
static class Threads
{
    public const string CustomerShop = "CustomerShop", Support = "Support";

    public static IQueryable<MessageThread> Load(AppDbContext db) => db.MessageThreads
        .Include(t => t.Messages)
        .Include(t => t.Requester).ThenInclude(u => u.ProviderProfile)
        .Include(t => t.ShopOwner).ThenInclude(u => u!.ProviderProfile);

    /// <summary>Conversations for showing only. The people in them are left out: joined, a shop's whole profile,
    /// pictures included, would come back with every single message.</summary>
    public static IQueryable<MessageThread> Conversations(AppDbContext db) => db.MessageThreads.AsNoTracking().Include(t => t.Messages);

    public static int Unread(MessageThread t, string side)
    {
        var readAt = side == "Requester" ? t.RequesterReadAt : t.OtherReadAt;
        return t.Messages.Count(m => m.Side != side && (readAt == null || m.SentAt > readAt));
    }

    public static string Text(JsonObject m) => ListSync.Clean(m.Str("text", 4000) ?? m.Str("body", 4000) ?? m.Str("message", 4000), 4000);

    // MIME labels are untrusted. Verify supported binary signatures and strict UTF-8 text.
    public static void ValidateFile(byte[] bytes, string mime)
    {
        bool Starts(params byte[] prefix) => bytes.AsSpan().StartsWith(prefix);
        var valid = mime switch
        {
            "image/png" => Starts(137,80,78,71,13,10,26,10),
            "image/jpeg" => Starts(255,216,255),
            "image/gif" => Starts(71,73,70,56,55,97) || Starts(71,73,70,56,57,97),
            "image/webp" => bytes.Length >= 12 && Starts(82,73,70,70) && bytes.AsSpan(8,4).SequenceEqual("WEBP"u8),
            "application/pdf" => Starts(37,80,68,70,45),
            "text/plain" or "text/csv" => !bytes.Contains((byte)0),
            _ => false
        };
        if (valid && mime.StartsWith("text/"))
            try { _ = new System.Text.UTF8Encoding(false,true).GetString(bytes); }
            catch (System.Text.DecoderFallbackException) { valid = false; }
        SyncHelpers.Require(valid, "The attachment contents do not match a permitted file type.");
    }

    /// <summary>Adds the incoming messages from <paramref name="side"/> that are not stored yet. Returns how many were added.</summary>
    public static int Append(AppDbContext db, MessageThread t, JsonArray? incoming, string side, string senderId, Func<JsonObject, bool> isMine)
    {
        if (incoming == null) return 0;
        var known = t.Messages.Select(m => m.ClientId).ToHashSet();
        var added = 0;
        foreach (var m in incoming.OfType<JsonObject>())
        {
            var id = t.ClientId + ":" + (m["id"]?.ToString() ?? "");
            if (m["id"] == null || id.Length > 64 || known.Contains(id) || !isMine(m)) continue;
            var text = Text(m);
            string? attachmentJson=null;
            if(m["attachment"] is JsonObject attachment){var data=attachment.Str("dataUrl", 1_500_000);SyncHelpers.Require(data!=null&&data.Length<1_500_000,"Attachment must be under 1 MB.");var comma=data!.IndexOf(',');SyncHelpers.Require(data.StartsWith("data:")&&comma>5&&data[..comma].EndsWith(";base64"),"Invalid attachment.");var mime=data[5..comma].Replace(";base64","");SyncHelpers.Require(new[]{"image/png","image/jpeg","image/webp","image/gif","application/pdf","text/plain","text/csv"}.Contains(mime),"Supported attachments: images, PDF, text and CSV.");byte[] bytes;try{bytes=Convert.FromBase64String(data[(comma+1)..]);}catch{throw new SyncRejectedException("Invalid attachment encoding.");}SyncHelpers.Require(bytes.Length>0&&bytes.Length<=1024*1024,"Attachment must be under 1 MB.");ValidateFile(bytes,mime);attachmentJson=new JsonObject{["dataUrl"]=data,["name"]=attachment.Str("name",160)??"Attachment",["type"]=mime,["size"]=bytes.Length}.ToJsonString();}
            if (m.Str("productId") is { Length: > 0 } productId)
            {
                var product = db.Products.AsNoTracking().SingleOrDefault(p => p.ClientId == productId && p.ShopOwnerId == t.ShopOwnerId);
                SyncHelpers.Require(product != null, "The product does not belong to this shop.");
                if (attachmentJson == null) attachmentJson = new JsonObject { ["type"] = "product", ["id"] = product!.ClientId, ["name"] = product.Name, ["price"] = product.Price, ["image"] = product.ImageUrl ?? "", ["url"] = "/Customer/customer.html/customer-product-details.html?id=" + Uri.EscapeDataString(product.ClientId) }.ToJsonString();
            }
            if (text.Length == 0&&attachmentJson==null) continue;
            SyncHelpers.Require(added < 20, "Too many messages at once.");
            var msg = new ThreadMessage { ClientId = id, SenderId = senderId, Side = side, Body = text, AttachmentJson=attachmentJson, SentAt = DateTime.UtcNow };
            t.Messages.Add(msg);
            known.Add(id);
            added++;
        }
        if (added > 0)
        {
            t.LastMessageAt = DateTime.UtcNow;
            if (side == "Requester") t.RequesterReadAt = t.LastMessageAt; else t.OtherReadAt = t.LastMessageAt;
        }
        return added;
    }

    public static string Snippet(MessageThread t) => t.Messages.OrderBy(m => m.SentAt).LastOrDefault()?.Body is { } b ? (b.Length > 140 ? b[..140] + "…" : b) : "";
}

// =====================================================================================================
// customerShopMessages (Customer): the customer's conversations with shops. A new conversation names the
// shop (shopOwnerId / providerId); the customer can only add their own messages.
// =====================================================================================================
public sealed class CustomerShopMessagesSync(NotificationService notifications) : ISyncHandler
{
    public string Key => "customerShopMessages";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !ctx.Is(AppRoles.Customer)) return new JsonArray();
        var list = SyncHelpers.ReadWithPictures(Threads.Conversations(ctx.Db).Where(t => t.Kind == Threads.CustomerShop && t.RequesterId == ctx.UserId)
            .OrderByDescending(t => t.LastMessageAt));
        var shopIds = list.Select(t => t.ShopOwnerId).Distinct().ToList();
        var shops = await ctx.Db.Users.AsNoTracking().Where(u => shopIds.Contains(u.Id)).Select(u => new ApplicationUser
        {
            Id = u.Id, Name = u.Name, ProviderProfile = u.ProviderProfile == null ? null : new ProviderProfile { ProviderKey = u.ProviderProfile.ProviderKey, BusinessName = u.ProviderProfile.BusinessName }
        }).ToDictionaryAsync(u => u.Id);
        foreach (var t in list) t.ShopOwner = t.ShopOwnerId == null ? null : shops.GetValueOrDefault(t.ShopOwnerId);
        return Json.ToArray(list.Select(t => new JsonObject
        {
            ["id"] = t.ClientId, ["shopOwnerId"] = t.ShopOwnerId, ["providerId"] = Lookup.ProviderKey(t.ShopOwner),
            ["shopName"] = Lookup.ProviderName(t.ShopOwner), ["subject"] = t.Subject, ["unread"] = Threads.Unread(t, "Requester"),
            ["updatedAt"] = Json.Iso(t.LastMessageAt),
            ["messages"] = Json.ToArray(t.Messages.OrderBy(m => m.SentAt).Select(m => new JsonObject
            {
                ["id"] = m.ClientId[(t.ClientId.Length + 1)..], ["sender"] = m.Side == "Requester" ? "customer" : "owner", ["text"] = m.Body, ["attachment"] = m.AttachmentJson==null?null:JsonNode.Parse(m.AttachmentJson), ["date"] = Json.Iso(m.SentAt)
            }))
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !ctx.Is(AppRoles.Customer)) return;
        var db = ctx.Db;
        var mine = SyncHelpers.ReadWithPictures(db.MessageThreads.Include(t => t.Messages).Where(t => t.Kind == Threads.CustomerShop && t.RequesterId == ctx.UserId));
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 60);
            if (string.IsNullOrEmpty(id)) continue;
            var t = mine.FirstOrDefault(x => x.ClientId == id);
            if (t == null)
            {
                var shop = await Lookup.ProviderAsync(db, o.Str("shopOwnerId", 64) ?? o.Str("providerId", 64));
                SyncHelpers.Require(shop != null && shop.AppRole == AppRoles.ShopOwner && SyncHelpers.ActiveApproved(shop), "This shop can't receive messages right now.");
                SyncHelpers.Require(!await db.MessageThreads.AnyAsync(x => x.ClientId == id), "This conversation already exists.");
                t = new MessageThread { ClientId = id, Kind = Threads.CustomerShop, RequesterId = ctx.UserId!, ShopOwnerId = shop!.Id, ShopOwner = shop, Subject = ListSync.Clean(o.Str("subject", 180), 180) };
                db.MessageThreads.Add(t);
                mine.Add(t);
            }
            var added = Threads.Append(db, t, o["messages"] as JsonArray, "Requester", ctx.UserId!, m => m.Str("sender", 20) is null or "customer");
            if (added == 0 && o["unread"]?.ToString() == "0") t.RequesterReadAt = DateTime.UtcNow;
            if (added > 0)
                await notifications.NotifyAsync(t.ShopOwnerId!, AppRoles.ShopOwner, "NEW_MESSAGE", "New message from " + (ctx.User.Name is { Length: > 0 } n ? n : "a customer"),
                    Threads.Snippet(t), t.ClientId, $"msg:{t.ClientId}:{t.Messages.Count}");
        }
    }
}

// =====================================================================================================
// shopOwnerMessages (Shop Owner): conversations customers started with this shop. The shop can reply and
// mark them read; it can't start or delete them.
// =====================================================================================================
public sealed class ShopOwnerMessagesSync(NotificationService notifications) : ISyncHandler
{
    public string Key => "shopOwnerMessages";

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !ctx.Is(AppRoles.ShopOwner)) return new JsonArray();
        var list = await Threads.Load(ctx.Db).AsNoTracking().Where(t => t.Kind == Threads.CustomerShop && t.ShopOwnerId == ctx.UserId)
            .OrderByDescending(t => t.LastMessageAt).ToListAsync();
        return Json.ToArray(list.Select(t => new JsonObject
        {
            ["id"] = t.ClientId, ["customerId"] = t.RequesterId, ["customerName"] = t.Requester.Name is { Length: > 0 } n ? n : "Customer",
            ["subject"] = t.Subject, ["unread"] = Threads.Unread(t, "Other"), ["updatedAt"] = Json.Iso(t.LastMessageAt),
            ["messages"] = Json.ToArray(t.Messages.OrderBy(m => m.SentAt).Select(m => new JsonObject
            {
                ["id"] = m.ClientId[(t.ClientId.Length + 1)..], ["sender"] = m.Side == "Requester" ? "customer" : "owner", ["text"] = m.Body, ["attachment"] = m.AttachmentJson == null ? null : JsonNode.Parse(m.AttachmentJson), ["date"] = Json.Iso(m.SentAt)
            }))
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !ctx.Is(AppRoles.ShopOwner)) return;
        var mine = await Threads.Load(ctx.Db).Where(t => t.Kind == Threads.CustomerShop && t.ShopOwnerId == ctx.UserId).ToListAsync();
        foreach (var o in incoming.Objects())
        {
            var t = mine.FirstOrDefault(x => x.ClientId == o.Str("id", 60));
            if (t == null) continue; // shops reply to existing conversations only
            var added = Threads.Append(ctx.Db, t, o["messages"] as JsonArray, "Other", ctx.UserId!, m => m.Str("sender", 20) is "owner" or "shop" or "Shop Owner");
            if (added == 0 && o["unread"]?.ToString() == "0") t.OtherReadAt = DateTime.UtcNow;
            if (added > 0)
                await notifications.NotifyAsync(t.RequesterId, AppRoles.Customer, "MESSAGE_REPLY", "New reply from " + Lookup.ProviderName(ctx.User),
                    Threads.Snippet(t), t.ClientId, $"msg:{t.ClientId}:{t.Messages.Count}");
        }
    }
}

// =====================================================================================================
// adminMessages (Admin): support conversations between the platform team and customers / providers.
// Admin can start one with a real account, reply, mark read and delete. The other person is notified of
// each Admin reply.
// =====================================================================================================
public sealed class AdminMessagesSync(NotificationService notifications) : ISyncHandler
{
    public string Key => "adminMessages";

    static string ParticipantType(ApplicationUser u) => u.AppRole switch
    {
        AppRoles.ShopOwner => "Shop Owner", AppRoles.EventCoordinator => "Event Coordinator", _ => "Customer"
    };

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (ctx.User == null || !ctx.IsAdmin) return new JsonArray();
        var list = await Threads.Load(ctx.Db).AsNoTracking().Where(t => t.Kind == Threads.Support).OrderByDescending(t => t.LastMessageAt).ToListAsync();
        return Json.ToArray(list.Select(t =>
        {
            var type = ParticipantType(t.Requester);
            return new JsonObject
            {
                ["id"] = t.ClientId, ["participantType"] = type, ["participantId"] = t.RequesterId,
                ["participantName"] = t.Requester.AppRole == AppRoles.Customer ? t.Requester.Name : Lookup.ProviderName(t.Requester),
                ["subject"] = t.Subject ?? "Support", ["unreadCount"] = Threads.Unread(t, "Other"), ["updatedAt"] = Json.Iso(t.LastMessageAt),
                ["messages"] = Json.ToArray(t.Messages.OrderBy(m => m.SentAt).Select(m => new JsonObject
                {
                    ["id"] = m.ClientId[(t.ClientId.Length + 1)..], ["sender"] = m.Side == "Requester" ? type : "Admin", ["text"] = m.Body, ["attachment"] = m.AttachmentJson == null ? null : JsonNode.Parse(m.AttachmentJson), ["createdAt"] = Json.Iso(m.SentAt)
                }))
            };
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (ctx.User == null || !ctx.IsAdmin) return;
        var db = ctx.Db;
        var all = await Threads.Load(db).Where(t => t.Kind == Threads.Support).ToListAsync();
        var keep = new HashSet<string>();
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 60);
            if (string.IsNullOrEmpty(id)) continue;
            keep.Add(id);
            var t = all.FirstOrDefault(x => x.ClientId == id);
            if (t == null)
            {
                var person = await db.Users.FirstOrDefaultAsync(u => u.Id == o.Str("participantId", 64) && u.DeletedAt == null && u.AppRole != AppRoles.Admin);
                SyncHelpers.Require(person != null, "Choose an existing customer or provider for this conversation.");
                SyncHelpers.Require(!await db.MessageThreads.AnyAsync(x => x.ClientId == id), "This conversation already exists.");
                t = new MessageThread { ClientId = id, Kind = Threads.Support, RequesterId = person!.Id, Requester = person, Subject = ListSync.Clean(o.Str("subject", 180), 180) };
                db.MessageThreads.Add(t);
                all.Add(t);
            }
            var added = Threads.Append(db, t, o["messages"] as JsonArray, "Other", ctx.UserId!, m => m.Str("sender", 20) == "Admin");
            if (added == 0 && o["unreadCount"]?.ToString() == "0") t.OtherReadAt = DateTime.UtcNow;
            if (added > 0)
                await notifications.NotifyAsync(t.RequesterId, t.Requester.AppRole, "SUPPORT_REPLY", "Message from the Élora team" + (t.Subject is { Length: > 0 } s ? ": " + s : ""),
                    Threads.Snippet(t), t.ClientId, $"msg:{t.ClientId}:{t.Messages.Count}");
        }
        // Support history is append-only; omitted rows never mean deletion.

    }
}

// =====================================================================================================
// supportMessages (Customer, Shop Owner, Coordinator): the signed-in person's own conversations with the
// Élora team. They can start one and add their own messages; every Admin is notified.
// =====================================================================================================
public sealed class SupportMessagesSync(NotificationService notifications) : ISyncHandler
{
    public string Key => "supportMessages";
    static bool Allowed(SyncContext ctx) => ctx.User != null && (ctx.Is(AppRoles.Customer) || ctx.Is(AppRoles.ShopOwner) || ctx.Is(AppRoles.EventCoordinator));

    public async Task<JsonNode> ProjectAsync(SyncContext ctx, string key)
    {
        if (!Allowed(ctx)) return new JsonArray();
        var list = SyncHelpers.ReadWithPictures(Threads.Conversations(ctx.Db).Where(t => t.Kind == Threads.Support && t.RequesterId == ctx.UserId)
            .OrderByDescending(t => t.LastMessageAt));
        return Json.ToArray(list.Select(t => new JsonObject
        {
            ["id"] = t.ClientId, ["shopName"] = "Élora team", ["subject"] = t.Subject, ["unread"] = Threads.Unread(t, "Requester"), ["updatedAt"] = Json.Iso(t.LastMessageAt),
            ["messages"] = Json.ToArray(t.Messages.OrderBy(m => m.SentAt).Select(m => new JsonObject
            {
                ["id"] = m.ClientId[(t.ClientId.Length + 1)..], ["sender"] = m.Side == "Requester" ? "customer" : "owner", ["text"] = m.Body, ["attachment"] = m.AttachmentJson == null ? null : JsonNode.Parse(m.AttachmentJson), ["date"] = Json.Iso(m.SentAt)
            }))
        }));
    }

    public async Task ApplyAsync(SyncContext ctx, string key, JsonArray incoming)
    {
        if (!Allowed(ctx)) return;
        var db = ctx.Db;
        var mine = await Threads.Load(db).Where(t => t.Kind == Threads.Support && t.RequesterId == ctx.UserId).ToListAsync();
        foreach (var o in incoming.Objects())
        {
            var id = o.Str("id", 60);
            if (string.IsNullOrEmpty(id)) continue;
            var t = mine.FirstOrDefault(x => x.ClientId == id);
            if (t == null)
            {
                SyncHelpers.Require(mine.Count < 50, "You have too many open conversations.");
                SyncHelpers.Require(!await db.MessageThreads.AnyAsync(x => x.ClientId == id), "This conversation already exists.");
                t = new MessageThread { ClientId = id, Kind = Threads.Support, RequesterId = ctx.UserId!, Requester = ctx.User!, Subject = ListSync.Clean(o.Str("subject", 180), 180) is { Length: > 0 } s ? s : "Support" };
                db.MessageThreads.Add(t);
                mine.Add(t);
            }
            var added = Threads.Append(db, t, o["messages"] as JsonArray, "Requester", ctx.UserId!, m => m.Str("sender", 20) is null or "customer");
            if (added == 0 && o["unread"]?.ToString() == "0") t.RequesterReadAt = DateTime.UtcNow;
            if (added > 0) await SupportThreadState.SetAsync(db, t, "Open");
            if (added > 0)
                foreach (var adminId in await db.Users.Where(u => u.AppRole == AppRoles.Admin && u.DeletedAt == null).Select(u => u.Id).ToListAsync())
                    await notifications.NotifyAsync(adminId, AppRoles.Admin, "SUPPORT_MESSAGE", "New support message from " + (ctx.User!.Name is { Length: > 0 } n ? n : "a user"),
                        Threads.Snippet(t), t.ClientId, $"msg:{t.ClientId}:{t.Messages.Count}");
        }
    }
}
