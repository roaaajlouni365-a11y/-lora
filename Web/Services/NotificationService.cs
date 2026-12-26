using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services;

/// <summary>Creates in-app notifications on the server, de-duplicated by event key
/// (same rule as notification() in js/eventbox-transactions.js). Important events are also emailed,
/// but only after the database save succeeded, so a rolled-back change never sends an email.</summary>
public sealed class NotificationService
{
    readonly AppDbContext db;
    readonly EmailService email;
    readonly ILogger<NotificationService> log;
    readonly List<(string To, string Type, string Subject, string Html)> pendingEmails = [];

    public NotificationService(AppDbContext db, EmailService email, ILogger<NotificationService> log)
    {
        this.db = db; this.email = email; this.log = log;
        db.SavedChanges += (_, _) => _ = FlushEmailsAsync();
    }

    /// <summary>Events worth an email. Chat messages and low-stock alerts stay in-app only.</summary>
    static bool Emailed(string type) =>
        type.StartsWith("ORDER_", StringComparison.Ordinal) || type.StartsWith("BOOKING_", StringComparison.Ordinal)
        || type is "PAYMENT_RECEIVED" or "NEW_ORDER" or "NEW_BOOKING" or "PROVIDER_APPLICATION" or "COORDINATOR_APPLICATION"
        || type.StartsWith("SUBSCRIPTION_", StringComparison.Ordinal) || type.StartsWith("APPLICATION_", StringComparison.Ordinal);

    /// <summary>The switch on the customer's Settings page that covers this event; null when it is always sent
    /// (order receipts, payments, messages and answers).</summary>
    static string? Preference(string type) =>
        type.StartsWith("ORDER_", StringComparison.Ordinal) && type != "ORDER_CREATED" ? "orderUpdates"
        : type.StartsWith("BOOKING_", StringComparison.Ordinal) ? "bookingUpdates"
        : type.StartsWith("SUBSCRIPTION_", StringComparison.Ordinal) ? "subscriptionUpdates"
        : type.Contains("REMINDER", StringComparison.Ordinal) ? "reminderUpdates" : null;

    /// <summary>Settings the customer switched off. A setting that was never saved counts as on.</summary>
    static Task<List<string>> SwitchedOffAsync(AppDbContext db, string customerId) =>
        db.UserSettings.AsNoTracking().Where(s => s.UserId == customerId && s.Value == "false").Select(s => s.Key).ToListAsync();

    public static async Task<bool> WantsAsync(AppDbContext db, string customerId, string type) =>
        Preference(type) is not { } key || !(await SwitchedOffAsync(db, customerId)).Contains(key);

    public async Task NotifyAsync(string recipientId, string role, string type, string title, string message, string? relatedEntityId, string eventKey)
    {
        if (string.IsNullOrEmpty(recipientId)) return;
        var pending = db.ChangeTracker.Entries<Notification>().Any(e => e.Entity.RecipientId == recipientId && e.Entity.EventKey == eventKey);
        if (pending || await db.Notifications.AnyAsync(n => n.RecipientId == recipientId && n.EventKey == eventKey)) return;
        var off = role == AppRoles.Customer ? await SwitchedOffAsync(db, recipientId) : [];
        if (Preference(type) is { } preference && off.Contains(preference)) return;
        db.Notifications.Add(new Notification
        {
            ClientId = Json.NewId("ntf"), RecipientId = recipientId, RecipientRole = role, Type = type,
            Title = Trim(title, 180), Message = Trim(message, 1000), RelatedEntityId = relatedEntityId, EventKey = Trim(eventKey, 200)
        });
        if (Emailed(type) && !off.Contains("emailNotifications"))
        {
            // Looked up now (inside the request) so sending after the save never touches the DbContext.
            var p = await db.Users.AsNoTracking().Where(u => u.Id == recipientId && u.DeletedAt == null)
                .Select(u => new { u.Email, u.Name }).FirstOrDefaultAsync();
            if (!string.IsNullOrWhiteSpace(p?.Email))
            {
                var body = $"<p>Hi {EmailService.Esc(string.IsNullOrWhiteSpace(p.Name) ? "there" : p.Name)},</p>" +
                           $"<p>{EmailService.Esc(Trim(message, 1000))}</p><p>You can see the details in your &Eacute;lora account.</p>";
                pendingEmails.Add((p.Email!, type, Trim(title, 180), body));
            }
        }
    }

    async Task FlushEmailsAsync()
    {
        if (pendingEmails.Count == 0) return;
        var batch = pendingEmails.ToList();
        pendingEmails.Clear();
        foreach (var b in batch)
        {
            try { await email.SendAsync(b.To, b.Subject, b.Html); }
            catch (Exception ex) { log.LogError(ex, "Could not send the {Type} email", b.Type); }
        }
    }

    public async Task<List<string>> ActiveAdminIdsAsync() =>
        await db.Users.Where(u => u.AppRole == AppRoles.Admin && u.AccountAccessStatus == "Active" && u.DeletedAt == null).Select(u => u.Id).ToListAsync();

    static string Trim(string value, int max) => value.Length > max ? value[..max] : value;
}
