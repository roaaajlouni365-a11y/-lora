using EventBox.Web.Infrastructure;
using EventBox.Web.Services.Sync;
using EventBox.Web.Data.Entities;

namespace EventBox.Web.Controllers;

/// <summary>Limits the initial MVC projection to the data used by a screen.</summary>
internal static class PageDataKeys
{
    // Prefix handlers (cart and wishlist) are resolved to the current user's key by SyncService.
    private static readonly Dictionary<string, string[]> Screens = new(StringComparer.Ordinal)
    {
        ["customer-create-account"] = [],
        ["customer-search-results"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "reviews"],
        ["admin-analytics"] = ["eb.orders", "eb.bookings", "shopProducts", "eb.payments", "eventCoordinatorServices", "shopServices", "shopSubscriptions", "coordinatorSubscriptions"],
        ["admin-calendar"] = ["eb.bookings", "eb.orders"],
        ["admin-create-booking"] = ["eb.bookings", "eventCoordinatorServices", "shopServices"],
        ["admin-feedback"] = ["customerFeedback"],
        ["admin-order-tracking"] = ["eb.orders"],
        ["admin-product-details"] = ["shopProducts", "reviews", "eb.orders"],
        ["admin-returns-refunds"] = ["adminReturnsRefunds", "eb.orders"],
        ["coordinator-notifications"] = ["eb.bookings", "eb.coordinatorMessages"],
        ["coordinator-pending-approval"] = [],
        ["coordinator-profile"] = ["eb.bookings", "eventCoordinatorServices", "reviews"],
        ["shopowner-business-profile"] = [],
        ["shopowner-categories"] = ["adminCategories", "shopProducts"],
        ["shopowner-earnings"] = ["shopOwnerTransactions", "shopPayouts"],
        ["shopowner-help"] = ["shopSupportTickets", "supportMessages"],
        ["shopowner-notifications"] = [],
        ["shopowner-onboarding"] = [],
        ["shopowner-order-tracking"] = ["eb.orders", "shopOwnerTransactions"],
        ["shopowner-payment"] = ["eb.payments"],
        ["shopowner-pending-approval"] = [],
        ["shopowner-profile"] = [],
        ["shopowner-reports"] = ["shopOwnerAnalyticsHistory", "shopOwnerTransactions"],
        ["shopowner-verification"] = [],
        ["customer-home"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "reviews", "adminCategories"],
        ["customer-categories"] = ["shopProducts", "reviews", "adminCategories"],
        ["customer-category-products"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "reviews", "adminCategories"],
        ["customer-services"] = ["eventCoordinatorServices", "shopServices", "reviews", "adminCategories"],
        ["customer-ready-packages"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "reviews"],
        ["customer-product-details"] = ["shopProducts", "reviews"],
        ["customer-coordinators"] = ["eventCoordinatorServices", "reviews"],
        ["customer-coordinator-details"] = ["eventCoordinatorServices", "reviews", "eventCoordinatorAvailability", "eb.bookings"],
        ["customer-ai-recommendation"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "reviews"],
        ["customer-ai-suggestions"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "reviews"],
        ["customer-cart"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "eb.payments"],
        ["customer-checkout"] = ["shopProducts", "eventCoordinatorServices", "shopServices", "eb.payments", "customerRecipients", "eb.orders"],
        ["customer-order-confirmation"] = ["eb.orders", "eb.bookings"],
        ["customer-budget-preferences"] = ["customerSettings"],
        ["customer-about"] = [],
        ["customer-how-it-works"] = [],
        ["customer-help"] = ["supportMessages"],
        ["customer-refund-cancellation-policy"] = [],
        ["admin-dashboard"] = ["adminCustomers", "adminProviders", "shopProducts", "eventCoordinatorServices", "shopServices", "eb.orders", "eb.bookings", "reviews", "adminComplaints", "adminPayments"],
        ["admin-customers"] = ["adminCustomers", "eb.orders", "eb.bookings"],
        ["admin-providers"] = ["adminProviders"],
        ["admin-coordinators"] = ["adminProviders"],
        ["admin-provider-verification"] = ["adminProviders"],
        ["admin-products"] = ["shopProducts", "adminCategories"],
        ["admin-services"] = ["eventCoordinatorServices", "shopServices", "eb.bookings"],
        ["admin-orders"] = ["eb.orders"],
        ["admin-bookings"] = ["eb.bookings"],
        ["admin-reviews"] = ["reviews"],
        ["admin-notifications"] = [],
        ["admin-profile"] = ["adminProfile"],
        ["admin-settings"] = ["adminSettings"],
        ["admin-content-management"] = ["adminContent"],
        ["admin-categories"] = ["adminCategories"],
        ["admin-subscriptions"] = ["shopSubscriptions", "coordinatorSubscriptions", "eb.subscriptionPlans"],
        ["admin-payments"] = ["eb.payments", "eb.orders", "eb.bookings"],
        ["admin-payouts"] = ["adminPayouts"],
        ["admin-complaints"] = ["adminComplaints"],
        ["admin-contact-messages"] = ["adminContactMessages"],
        ["admin-help"] = ["adminHelpTickets"],
        ["admin-messages"] = ["adminMessages", "supportMessages"],
        ["admin-promotions"] = ["adminPromotions"],
        ["admin-coupons"] = ["adminCoupons"],
        ["admin-roles-permissions"] = ["adminRoles"],
        ["admin-reminders"] = ["adminReminders"],
        ["shopowner-dashboard"] = ["shopProducts", "eb.orders", "shopOwnerBookings", "shopOwnerTransactions", "shopOwnerAnalyticsHistory", "shopOwnerCustomers", "shopOwnerFeedback"],
        ["shopowner-products"] = ["shopProducts", "adminCategories"],
        ["shopowner-add-product"] = ["shopProducts", "adminCategories"],
        ["shopowner-inventory"] = ["shopProducts", "eb.inventoryMovements"],
        ["shopowner-bookings"] = ["shopOwnerBookings", "shopServices"],
        ["shopowner-orders"] = ["eb.orders", "shopOwnerTransactions", "shopProducts"],
        ["shopowner-customers"] = ["shopOwnerCustomers"],
        ["shopowner-customer-details"] = ["shopOwnerCustomers", "eb.orders", "shopOwnerBookings"],
        ["shopowner-analytics"] = ["eb.orders", "shopOwnerBookings", "shopOwnerCustomers", "shopOwnerFeedback", "shopOwnerCoupons", "shopProducts"],
        ["shopowner-finances"] = ["shopOwnerTransactions", "shopPayouts", "eb.payments"],
        ["shopowner-payment-history"] = ["eb.payments", "shopOwnerTransactions"],
        ["shopowner-payouts"] = ["shopPayouts"],
        ["shopowner-reviews"] = ["reviews", "shopOwnerFeedback"],
        ["shopowner-feedback"] = ["shopOwnerFeedback"],
        ["shopowner-messages"] = ["shopOwnerMessages", "shopOwnerCustomers", "supportMessages"],
        ["shopowner-settings"] = ["shopOwnerSettings"],
        ["shopowner-services"] = ["shopServices"],
        ["shopowner-service-packages"] = ["shopOwnerServicePackages", "shopServices"],
        ["shopowner-availability"] = ["shopAvailability"],
        ["shopowner-calendar"] = ["shopOwnerBookings", "shopAvailability"],
        ["shopowner-subscription"] = ["shopSubscriptions", "eb.subscriptionPlans", "eb.payments"],
        ["shopowner-coupons"] = ["shopOwnerCoupons"],
        ["shopowner-promotions"] = ["shopOwnerPromotions"],
        ["shopowner-returns-refunds"] = ["shopOwnerReturnsRefunds"],
        ["shopowner-support"] = ["shopSupportTickets", "supportMessages"],
        ["shopowner-contact"] = ["shopOwnerContactRequests"],
        ["coordinator-dashboard"] = ["eventCoordinatorServices", "eb.bookings", "reviews", "eventCoordinatorAvailability", "eb.coordinatorMessages"],
        ["coordinator-services"] = ["eventCoordinatorServices", "eventCoordinatorAvailability", "eb.bookings"],
        ["coordinator-bookings"] = ["eb.bookings", "eventCoordinatorServices", "eventCoordinatorAvailability"],
        ["coordinator-calendar"] = ["eb.bookings", "eventCoordinatorAvailability"],
        ["coordinator-messages"] = ["eb.coordinatorMessages", "eb.bookings", "supportMessages"],
        ["coordinator-reviews"] = ["reviews", "coordinatorFeedback", "eb.bookings"],
        ["coordinator-subscription"] = ["coordinatorSubscriptions", "eb.subscriptionPlans", "eb.payments", "eb.bookings"],
    };

    public static IEnumerable<string>? For(string page, ApplicationUser? user, SyncService sync)
    {
        if (page.Contains("login", StringComparison.Ordinal) || page.Contains("register", StringComparison.Ordinal)
            || page.Contains("forgot-password", StringComparison.Ordinal) || page.Contains("reset-password", StringComparison.Ordinal))
            return [];
        if (!Screens.TryGetValue(page, out var screen)) return null;
        var keys = new HashSet<string>(screen, StringComparer.Ordinal) { "eb.users.v1", "eb.notifications.v1" };
        return sync.KeysFor(user).Where(k => keys.Contains(k)
            || (page is "customer-home" or "customer-categories" or "customer-services" or "customer-category-products" or "customer-ready-packages" or "customer-product-details" or "customer-cart" or "customer-checkout"
                && (k.StartsWith("eb.cart.", StringComparison.Ordinal) || k.StartsWith("eb.wishlist.", StringComparison.Ordinal))));
    }
}
