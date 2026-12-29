using System.Data;
using System.Text.Json.Nodes;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Sync;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Payments;

/// <summary>Administrator changes to a subscription's period and status. Payment records are never touched here:
/// only Stripe confirms a payment, and cancelling does not refund one.</summary>
public sealed class SubscriptionAdminService(AppDbContext db, NotificationService notifications)
{
    public const string AuditType = "SUBSCRIPTION_UPDATED";
    public const int MaxYearsAhead = 5;

    public sealed record Edit(string? Status, DateTime? EndsAt, string? Note, string? SeenStatus, DateTime? SeenEndsAt);
    public sealed record Result(bool Ok, string? Message);
    public sealed record LastNote(string Note, string? By, DateTime At);

    /// <summary>The same view of the two subscription tables.</summary>
    sealed class Period(DateTime? start, DateTime? end, string status, Action<Period> save)
    {
        public DateTime? Start = start, End = end;
        public string Status = status;
        public bool Live(DateTime now) => Status == "Active" && End > now;
        public void Save() => save(this);
        /// <summary>The status the Admin pages show (see EventBoxMarketplace.subscriptions).</summary>
        public string Shown(DateTime now) => Status != "Active" ? Status : End == null ? "Review Required" : End <= now ? "Expired" : Start > now ? "Scheduled" : "Active";
    }

    static Period Of(ProviderSubscription s) => new(s.StartsAt, s.EndsAt, s.Status, p => { s.StartsAt = p.Start!.Value; s.EndsAt = p.End; s.Status = p.Status; });
    static Period Of(CustomerSubscription s) => new(s.StartsAt, s.EndsAt, s.Status, p => { s.StartsAt = p.Start; s.EndsAt = p.End; s.Status = p.Status; });

    public async Task<Result> UpdateAsync(ApplicationUser admin, string id, Edit edit)
    {
        if (edit.Status is not ("Active" or "Cancelled")) return new(false, "Choose Active or Cancelled.");
        var note = edit.Note?.Trim();
        if (note?.Length > 300) return new(false, "The note can be up to 300 characters.");

        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        Period target; List<Period> others; ApplicationUser owner; string plan;
        if (await db.ProviderSubscriptions.Include(s => s.Plan).Include(s => s.Provider).FirstOrDefaultAsync(s => s.ClientId == id && s.Status != "Failed") is { } ps)
        {
            target = Of(ps); owner = ps.Provider; plan = ps.Plan.Name;
            others = (await db.ProviderSubscriptions.Where(s => s.ProviderId == ps.ProviderId && s.Id != ps.Id && s.Status == "Active").ToListAsync()).Select(Of).ToList();
        }
        else if (await db.CustomerSubscriptions.Include(s => s.Plan).Include(s => s.Customer).FirstOrDefaultAsync(s => s.ClientId == id && s.Status != "Failed") is { } cs)
        {
            target = Of(cs); owner = cs.Customer; plan = cs.Plan.Name;
            others = (await db.CustomerSubscriptions.Where(s => s.CustomerId == cs.CustomerId && s.Id != cs.Id && s.Status == "Active").ToListAsync()).Select(Of).ToList();
        }
        else return new(false, "Subscription not found.");

        var now = DateTime.UtcNow;
        if (target.Shown(now) != edit.SeenStatus || !Same(target.End, edit.SeenEndsAt))
            return new(false, "This subscription changed while you were editing it. Reload and try again.");

        var before = new { target.Status, target.End };
        var wasLive = target.Live(now);
        var provider = owner.AppRole != AppRoles.Customer;
        // Access the account holds without a subscription record (granted before records existed) is kept.
        var hasAccess = provider && owner.SubscriptionStatus == "Active" && owner.SubscriptionExpiresAt > now;
        var firstStart = others.Append(target).Where(p => p.Live(now)).Min(p => p.Start);
        var unrecorded = !hasAccess ? null : firstStart == null ? owner.SubscriptionExpiresAt : firstStart > now ? firstStart : null;

        TimeSpan shift = default;
        if (edit.Status == "Cancelled")
        {
            if (target.Status == "Cancelled") { if (string.IsNullOrEmpty(note)) return new(false, "Nothing was changed."); }
            else if (target.Status == "Active" && !wasLive) return new(false, "This subscription has already ended.");
            else
            {
                if (wasLive) shift = (target.Start > now ? target.Start!.Value : now) - target.End!.Value;
                target.Status = "Cancelled";
            }
        }
        else
        {
            if (target.Status == "Pending" || target.Start == null)
                return new(false, "This subscription has not been paid, so it can't be activated. It becomes active when the payment is confirmed.");
            if (edit.EndsAt is not { } end) return new(false, "Choose an end date.");
            if (end <= now || end <= target.Start) return new(false, "The end date must be in the future and after the start date.");
            if (end > now.AddYears(MaxYearsAhead)) return new(false, $"The end date can be up to {MaxYearsAhead} years ahead.");
            if (target.Status == "Active" && Same(target.End, end)) { if (string.IsNullOrEmpty(note)) return new(false, "Nothing was changed."); }
            else
            {
                if (!wasLive && others.Any(p => p.Live(now))) return new(false, "This account already has another active subscription. Edit that one instead.");
                if (wasLive) shift = end - target.End!.Value;
                target.Status = "Active"; target.End = end;
            }
        }

        var changed = target.Status != before.Status || !Same(target.End, before.End);
        if (changed)
        {
            // A renewal paid in advance follows this period: move it along so its paid days are neither lost nor doubled.
            if (wasLive)
                foreach (var next in others.Where(p => p.Live(now) && p.Start >= before.End!.Value.AddMinutes(-1)))
                {
                    next.Start += shift; next.End += shift; next.Save();
                }
            target.Save();
            if (provider && before.Status != "Pending")
            {
                var ends = others.Append(target).Where(p => p.Live(now)).Select(p => p.End).Append(unrecorded).Max();
                owner.SubscriptionStatus = ends == null ? "Cancelled" : "Active";
                owner.SubscriptionExpiresAt = ends ?? now;
            }
            await notifications.NotifyAsync(owner.Id, owner.AppRole, "SUBSCRIPTION_UPDATED",
                target.Status == "Cancelled" ? "Subscription cancelled" : "Subscription updated",
                target.Status == "Cancelled" ? $"Your {plan} plan was cancelled by the Élora team." : $"Your {plan} plan now ends on {target.End:dd MMM yyyy}.",
                id, $"{id}:updated:{now.Ticks}");
        }
        db.AuditLogs.Add(new AuditLog
        {
            Type = AuditType, ActorId = admin.Id, EntityType = "Subscription", EntityId = id,
            DataJson = new JsonObject
            {
                ["fromStatus"] = before.Status, ["toStatus"] = target.Status,
                ["fromEnd"] = Json.Iso(before.End), ["toEnd"] = Json.Iso(target.End), ["note"] = string.IsNullOrEmpty(note) ? null : note
            }.ToJsonString()
        });
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return new(true, !changed ? "Note saved." : target.Status == "Cancelled" ? "Subscription cancelled." : "Subscription updated.");
    }

    /// <summary>The most recent note an administrator left on this subscription.</summary>
    public async Task<LastNote?> LastNoteAsync(string id)
    {
        var rows = await db.AuditLogs.AsNoTracking().Where(a => a.Type == AuditType && a.EntityType == "Subscription" && a.EntityId == id)
            .OrderByDescending(a => a.Id).Take(50).ToListAsync();
        foreach (var row in rows)
            if (JsonNode.Parse(row.DataJson ?? "{}")?["note"]?.GetValue<string>() is { Length: > 0 } note)
                return new(note, await db.Users.AsNoTracking().Where(u => u.Id == row.ActorId).Select(u => u.Name).FirstOrDefaultAsync(), row.Timestamp);
        return null;
    }

    static bool Same(DateTime? a, DateTime? b) => a == null || b == null ? a == b : Math.Abs((a.Value - b.Value).TotalSeconds) < 1;
}
