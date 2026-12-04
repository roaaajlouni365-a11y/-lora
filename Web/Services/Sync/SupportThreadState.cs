using System.Security.Cryptography;
using System.Text;
using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using Microsoft.EntityFrameworkCore;

namespace EventBox.Web.Services.Sync;

/// <summary>Links existing support tickets to existing threads without copying message history or adding tables.</summary>
static class SupportThreadState
{
    public const string Channel = "MessageThread";
    public static string Key(string threadId) => "thread-" + Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(threadId)))[..32];
    public static async Task SetAsync(AppDbContext db, MessageThread thread, string status)
    {
        var key = Key(thread.ClientId);
        var ticket = db.SupportTickets.Local.FirstOrDefault(t => t.ClientId == key)
            ?? await db.SupportTickets.FirstOrDefaultAsync(t => t.ClientId == key && t.Channel == Channel);
        if (ticket == null)
        {
            ticket = new SupportTicket { ClientId = key, Channel = Channel, RequesterId = thread.RequesterId, Subject = thread.Subject ?? "Support" };
            db.SupportTickets.Add(ticket);
        }
        ticket.Status = status;
        ticket.UpdatedAt = DateTime.UtcNow;
    }
}
