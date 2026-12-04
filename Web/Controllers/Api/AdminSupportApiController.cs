using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using EventBox.Web.Services.Sync;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Controllers.Api;

/// <summary>The shared support-team inbox. Private shop/coordinator conversations are deliberately excluded.</summary>
[Route("{areaPrefix:regex(^Admin$)}/api/support")]
public sealed class AdminSupportApiController(AccountService accounts, SyncService sync, IAntiforgery antiforgery,
    AppDbContext db, NotificationService notifications) : AreaApiController(accounts, sync, antiforgery)
{
    async Task<ApplicationUser?> Admin() { var u = await CurrentUserAsync(); return u?.AppRole == AppRoles.Admin ? u : null; }
    static readonly string[] Roles = [AppRoles.Customer, AppRoles.ShopOwner, AppRoles.EventCoordinator];

    [HttpGet("users")]
    public async Task<IActionResult> Users([FromQuery] string? role, [FromQuery] string? q)
    {
        if (await Admin() == null) return Unauthorized();
        if (!Roles.Contains(role ?? "")) return BadRequest(new { message = "Choose a recipient role." });
        var people = db.Users.AsNoTracking().Where(u => u.DeletedAt == null && u.AccountAccessStatus == "Active" && u.AppRole == role);
        var term = (q ?? "").Trim();
        if (term.Length > 100) return BadRequest();
        if (term.Length > 0) people = people.Where(u => u.Name.Contains(term) || u.Email!.Contains(term));
        Response.Headers.CacheControl = "no-store";
        return Ok(await people.OrderBy(u => u.Name).Take(30).Select(u => new { u.Id, u.Name, role = u.AppRole }).ToListAsync());
    }

    [HttpGet]
    public async Task<IActionResult> Inbox()
    {
        if (await Admin() == null) return Unauthorized();
        IssueXsrfToken(); Response.Headers.CacheControl = "no-store";
        // The sidebar polls this metadata; do not transfer every attachment/history on every refresh.
        var threads = await db.MessageThreads.AsNoTracking().Where(t => t.Kind == Threads.Support)
            .Select(t => new { t.ClientId, Name = t.Requester.Name, Role = t.Requester.AppRole, t.Subject, t.LastMessageAt,
                Unread = t.Messages.Count(m => m.Side == "Requester" && (t.OtherReadAt == null || m.SentAt > t.OtherReadAt)),
                Preview = t.Messages.OrderByDescending(m => m.SentAt).Select(m => m.Body).FirstOrDefault() })
            .OrderByDescending(t => t.LastMessageAt).ToListAsync();
        var states = await db.SupportTickets.AsNoTracking().Where(t => t.Channel == SupportThreadState.Channel).ToDictionaryAsync(t => t.ClientId, t => t.Status);
        var contacts = await db.ContactMessages.AsNoTracking().OrderByDescending(c => c.CreatedAt).ToListAsync();
        var contactThreads = contacts.Select(c => ContactThreadId(c.ClientId)).ToHashSet();
        var rows = threads.Where(t => !contactThreads.Contains(t.ClientId)).Select(t => new {
            id = t.ClientId, kind = "thread", name = t.Name, role = t.Role, subject = t.Subject,
            status = states.GetValueOrDefault(SupportThreadState.Key(t.ClientId), "Open"),
            unread = t.Unread, updatedAt = t.LastMessageAt, preview = t.Preview is { Length: > 140 } p ? p[..140] + "…" : t.Preview ?? ""
        }).Cast<object>().ToList();
        rows.AddRange(contacts.Select(c => {
            var linked = threads.FirstOrDefault(t => t.ClientId == ContactThreadId(c.ClientId));
            return (object)new { id = c.ClientId, kind = "contact", name = c.FullName, role = "Contact", subject = c.Subject ?? c.InquiryType,
                status = linked != null ? states.GetValueOrDefault(SupportThreadState.Key(linked.ClientId), "Open") : c.Status is "Closed" or "Resolved" ? "Resolved" : c.Status is "Replied" or "AwaitingReply" ? "AwaitingReply" : "Open",
                unread = linked?.Unread ?? (c.Status == "New" ? 1 : 0), updatedAt = linked?.LastMessageAt ?? c.UpdatedAt ?? c.CreatedAt, preview = linked?.Preview ?? c.Message };
        }));
        var threadIds = threads.Select(t => t.ClientId).ToHashSet();
        return Ok(new { conversations = rows, unread = threads.Sum(t => t.Unread) + contacts.Count(c => c.Status == "New" && !threadIds.Contains(ContactThreadId(c.ClientId))) });
    }

    [HttpGet("unread")]
    public async Task<IActionResult> Unread()
    {
        if (await Admin() == null) return Unauthorized();
        Response.Headers.CacheControl = "no-store";
        var unread = await db.ThreadMessages.CountAsync(m => m.Thread.Kind == Threads.Support && m.Side == "Requester"
            && (m.Thread.OtherReadAt == null || m.SentAt > m.Thread.OtherReadAt));
        // A contact inquiry with a linked thread is a single conversation, even when marked unread.
        var newContacts = await db.ContactMessages.Where(c => c.Status == "New").Select(c => c.ClientId).ToListAsync();
        var linkedIds = (await db.MessageThreads.Where(t => t.Kind == Threads.Support && t.ClientId.StartsWith("contact-"))
            .Select(t => t.ClientId).ToListAsync()).ToHashSet();
        unread += newContacts.Count(id => !linkedIds.Contains(ContactThreadId(id)));
        return Ok(new { unread });
    }

    [HttpGet("detail")]
    public async Task<IActionResult> Detail([FromQuery] string id, [FromQuery] string kind = "thread")
    {
        if (await Admin() == null) return Unauthorized();
        Response.Headers.CacheControl = "no-store";
        if (kind == "contact")
        {
            var c = await db.ContactMessages.AsNoTracking().FirstOrDefaultAsync(c => c.ClientId == id);
            if (c == null) return NotFound();
            var linkedId = ContactThreadId(c.ClientId);
            var linked = await Threads.Load(db).AsNoTracking().FirstOrDefaultAsync(t => t.ClientId == linkedId && t.Kind == Threads.Support);
            var messages = linked == null ? new JsonArray(new JsonObject { ["text"] = c.Message, ["sender"] = "Requester", ["date"] = Json.Iso(c.CreatedAt) })
                : Json.ToArray(linked.Messages.OrderBy(m => m.SentAt).Select(m => new JsonObject { ["text"] = m.Body, ["sender"] = m.Side, ["date"] = Json.Iso(m.SentAt),
                    ["read"] = m.Side == "Other" && linked.RequesterReadAt >= m.SentAt, ["attachment"] = m.AttachmentJson == null ? null : JsonNode.Parse(m.AttachmentJson) }));
            return Ok(new { id, kind, name = c.FullName, role = "Contact", subject = c.Subject ?? c.InquiryType, c.Email, c.Phone,
                category = c.InquiryType, canReply = c.UserId != null, guest = c.UserId == null,
                messages, reply = linked == null ? c.AdminReply : null });
        }
        var t = await Threads.Load(db).AsNoTracking().FirstOrDefaultAsync(t => t.ClientId == id && t.Kind == Threads.Support);
        if (t == null) return NotFound();
        return Ok(new { id, kind, name = t.Requester.Name, role = t.Requester.AppRole, subject = t.Subject, canReply = t.Requester.DeletedAt == null && t.Requester.AccountAccessStatus == "Active",
            messages = t.Messages.OrderBy(m => m.SentAt).Select(m => new { id = m.ClientId, text = m.Body, sender = m.Side, date = m.SentAt,
                read = m.Side == "Other" && t.RequesterReadAt >= m.SentAt, attachment = m.AttachmentJson == null ? null : JsonNode.Parse(m.AttachmentJson) }) });
    }

    [HttpPost("action")]
    [RequestSizeLimit(1_600_000)]
    public async Task<IActionResult> Action([FromBody] JsonObject request)
    {
        var admin = await Admin(); if (admin == null) return Unauthorized();
        var action = request.Str("action", 20); var id = request.Str("id", 64); var kind = request.Str("kind", 16) ?? "thread";
        if (action is not ("send" or "read" or "unread" or "status" or "start")) return BadRequest();
        await using var tx = await db.Database.BeginTransactionAsync();
        try
        {
            MessageThread? t = null;
            if (kind == "contact")
            {
                var c = await db.ContactMessages.FirstOrDefaultAsync(c => c.ClientId == id);
                if (c == null) return NotFound();
                var linkedId = ContactThreadId(c.ClientId);
                t = await Threads.Load(db).FirstOrDefaultAsync(t => t.ClientId == linkedId && t.Kind == Threads.Support);
                if (action is "read" or "unread") c.Status = action == "unread" ? "New" : c.Status == "New" ? "Read" : c.Status;
                else if (action == "status") c.Status = ValidStatus(request.Str("status", 16));
                else if (action == "send")
                {
                    SyncHelpers.Require(c.UserId != null, "Guest inquiries have no in-app recipient. No email has been sent. Use your approved external support channel.");
                    if (t == null)
                    {
                        t = new MessageThread { ClientId = linkedId, Kind = Threads.Support, RequesterId = c.UserId!, Subject = c.Subject ?? c.InquiryType ?? "Contact inquiry" };
                        t.Messages.Add(new ThreadMessage { ClientId = linkedId + ":inquiry", SenderId = c.UserId!, Side = "Requester", Body = c.Message, SentAt = c.CreatedAt });
                        db.MessageThreads.Add(t);
                    }
                    c.AdminReply = Threads.Text(request); c.Status = "Replied";
                }
                else return BadRequest();
                c.UpdatedAt = DateTime.UtcNow;
            }
            else if (action == "start")
            {
                var personId = request.Str("recipientId", 64);
                var person = await db.Users.FirstOrDefaultAsync(u => u.Id == personId && u.DeletedAt == null && u.AccountAccessStatus == "Active" && Roles.Contains(u.AppRole));
                SyncHelpers.Require(person != null, "Choose an active customer, owner or coordinator.");
                var subject = ListSync.Clean(request.Str("subject", 180), 180);
                if (subject.Length == 0) subject = "Support";
                t = await Threads.Load(db).FirstOrDefaultAsync(t => t.Kind == Threads.Support && t.RequesterId == personId && t.Subject == subject);
                if (t == null) { t = new MessageThread { ClientId = "sup-" + Guid.NewGuid().ToString("N"), Kind = Threads.Support, RequesterId = person!.Id, Requester = person, Subject = subject }; db.MessageThreads.Add(t); }
            }
            else
            {
                t = await Threads.Load(db).FirstOrDefaultAsync(t => t.ClientId == id && t.Kind == Threads.Support);
                if (t == null) return NotFound();
            }
            if (t != null)
            {
                if (action is "send" or "start")
                {
                    var recipient = await db.Users.FirstOrDefaultAsync(u => u.Id == t.RequesterId && u.DeletedAt == null && u.AccountAccessStatus == "Active" && Roles.Contains(u.AppRole));
                    SyncHelpers.Require(recipient != null, "This recipient cannot receive messages.");
                    var messageId = request.Str("messageId", 24);
                    SyncHelpers.Require(!string.IsNullOrWhiteSpace(messageId), "A message identifier is required.");
                    SyncHelpers.Require(t.ClientId.Length + messageId!.Length + 1 <= 64, "The message identifier is too long for this conversation.");
                    var incoming = new JsonObject { ["id"] = messageId, ["text"] = request.Str("text", 4000), ["attachment"] = request["attachment"]?.DeepClone() };
                    SyncHelpers.Require(Threads.Text(incoming).Length > 0 || incoming["attachment"] != null, "Write a message or attach a file.");
                    var count = Threads.Append(db, t, new JsonArray(incoming), "Other", admin.Id, _ => true);
                    if (count > 0)
                    {
                        await SupportThreadState.SetAsync(db, t, "AwaitingReply");
                        await notifications.NotifyAsync(t.RequesterId, recipient!.AppRole, "SUPPORT_REPLY", "Message from the Élora team", Threads.Snippet(t), t.ClientId, $"msg:{t.ClientId}:{t.Messages.Count}");
                    }
                }
                else if (action == "read") t.OtherReadAt = DateTime.UtcNow;
                else if (action == "unread") t.OtherReadAt = t.Messages.Where(m => m.Side == "Requester").Select(m => (DateTime?)m.SentAt).Max()?.AddTicks(-1);
                else if (action == "status") await SupportThreadState.SetAsync(db, t, ValidStatus(request.Str("status", 16)));
            }
            db.AuditLogs.Add(new AuditLog { Type = "SUPPORT_" + action!.ToUpperInvariant(), ActorId = admin.Id, EntityType = "Support", EntityId = t?.ClientId ?? id });
            await db.SaveChangesAsync(); await tx.CommitAsync();
            return Ok(new { ok = true, threadId = t?.ClientId });
        }
        catch (SyncRejectedException ex) { return BadRequest(new { ok = false, message = ex.Message }); }
    }
    static string ContactThreadId(string contactId) => "contact-" + SupportThreadState.Key(contactId)[7..];
    static string ValidStatus(string? value)
    {
        SyncHelpers.Require(value is "Open" or "AwaitingReply" or "Resolved", "Choose a supported status."); return value!;
    }
}
