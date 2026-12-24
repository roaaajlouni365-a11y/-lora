using EventBox.Web.Data.Entities;
using EventBox.Web.Services.Sync;

namespace EventBox.Web.Services;

public static class ProviderSubscriptionAccess
{
    public const string Restriction = "The provider's subscription is inactive. New requests and offers are paused until renewal. Existing confirmed bookings remain valid. / اشتراك مقدم الخدمة غير فعّال. الطلبات والعروض الجديدة متوقفة حتى التجديد. الحجوزات المؤكدة تبقى سارية.";

    public static bool Active(ApplicationUser provider, DateTime now) =>
        provider.AppRole != AppRoles.EventCoordinator ||
        provider.AccountApprovalStatus == "Approved" && provider.AccountAccessStatus == "Active" &&
        provider.DeletedAt == null && provider.SubscriptionStatus == "Active" &&
        provider.SubscriptionExpiresAt is { } end && end > now;

    public static void Require(ApplicationUser provider) =>
        SyncHelpers.Require(Active(provider, DateTime.UtcNow), Restriction);
}
