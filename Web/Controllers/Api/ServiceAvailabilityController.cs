using EventBox.Web.Data;
using EventBox.Web.Data.Entities;
using EventBox.Web.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;

namespace EventBox.Web.Controllers.Api;

/// <summary>Public occupancy only. Never returns customer or booking identities.</summary>
public sealed class ServiceAvailabilityController(AppDbContext db) : ControllerBase
{
    public static readonly Expression<Func<Booking, bool>> BlocksTime =
        booking => booking.Status == "Confirmed" || booking.Status == "In Progress";

    [HttpGet("/Customer/api/service-availability/{id}")]
    public async Task<IActionResult> BusyTimes(string id, DateTime from, DateTime to, CancellationToken ct)
    {
        Response.Headers.CacheControl = "no-store";
        if (id.Length > 64 || from.Kind != DateTimeKind.Utc || to.Kind != DateTimeKind.Utc ||
            to <= from || to - from > TimeSpan.FromDays(45)) return BadRequest();
        var service = await db.CoordinatorServices.AsNoTracking()
            .Where(s => s.ClientId == id && s.Status == "Active" && s.ArchivedAt == null &&
                s.Provider.AppRole == EventBox.Web.Data.Entities.AppRoles.EventCoordinator &&
                s.Provider.AccountApprovalStatus == "Approved" && s.Provider.AccountAccessStatus == "Active" &&
                (s.Provider.ProviderProfile == null || s.Provider.ProviderProfile.ListingStatus != "Hidden") &&
                s.Provider.DeletedAt == null && s.Provider.SubscriptionStatus == "Active" && s.Provider.SubscriptionExpiresAt > DateTime.UtcNow)
            .Select(s => new { s.ProviderId }).FirstOrDefaultAsync(ct);
        if (service == null) return NotFound();
        var rows = await db.Bookings.AsNoTracking().Where(BlocksTime)
            .Where(b => b.ProviderId == service.ProviderId && b.StartAt < to && b.StartAt > from.AddDays(-2))
            .Select(b => new { b.StartAt, b.EndAt, Duration = b.Service.DurationMinutes })
            .ToListAsync(ct);
        return Ok(rows.Select(b => new {
            start = Json.Iso(b.StartAt),
            end = Json.Iso(b.EndAt ?? b.StartAt.AddMinutes(b.Duration is > 0 ? b.Duration.Value : 60))
        }).Where(b => b.end != null));
    }
}
