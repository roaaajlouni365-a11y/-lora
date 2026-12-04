# System audit — baseline and implementation order

Approved primary: C:\Users\user\Desktop\mster codex\EventBox_Demo_Connected (1)\master-category-redesign\master

Static inventory: 443 files, including 128 HTML pages, 133 JavaScript files, 133 CSS files, 38 images, 5 automated test files and prior reports. Sibling Admin/shopOwner/Share directories still exist outside the approved primary. They have not been modified or merged. The approved primary is the development source of truth; the live browser server root cannot be confirmed through the available browser tools.

Before code edits a complete ZIP snapshot of these 443 files was created inside the approved primary at tests/system-audit-prechange-ee796355b9d9431d8b63203a43672290.zip. All 443 entry SHA-256 hashes matched the source. The separate Documents/EventBox_BACKUP_2026-10-17_ec15216a239648e6a6b993e62c4443d0 directory also exists and was not changed.

## Verified source-level causes

- Customer account sections are same-origin iframes sharing their tab's sessionStorage. Current tab initialization mistakenly treats an iframe's distinct window.name as a new tab and clears that shared authentication. Duplicate-tab probes also need to exclude same-tab frames.
- Canonical accounts are eb.users.v1. Admin Customers reads those accounts, but its Details reads adminCustomers. Numeric coercion in status handlers cannot address string IDs. Customer Profile saves legacy customers and a display snapshot without updating the canonical profile.
- Shop approval uses the verified Admin adapter and canonical account/application IDs from Phase A. The duplicated Providers/Shop Owners navigation is intentional old compatibility UI that now needs one visible Shop Owners entry. Draft/Suspended/Review Required explain why totals need not equal the three displayed decision counters.
- Shop Owner products are in shopProducts, whereas Admin Products and Add Product use adminProducts and hardcoded adminProviders fallbacks. Multiple Admin mutations coerce IDs with Number and destructive delete handlers remove historical records. Details must write to the actual product source and preserve all unedited properties.
- Customer checkout creates canonical eb.orders; Shop Owner order projections already read that key. Several Admin pages and detail/analytics readers use only legacy order keys. Order creation is not atomic across order/inventory/cart writes and does not consistently validate stale catalogue data. Store-specific rejection currently does not restore reserved stock.
- Booking creation exists in Customer provider details and writes eb.bookings. Shop Owner/Admin pages primarily read legacy booking arrays. Service sources include shopOwnerServices, shopServices and adminServices; stable ownership must be verified before accepting or displaying provider-specific records.
- Admin pages contain default sample collections and first-load writes (products/orders/bookings/subscriptions). Payments/analytics derive some records from unrelated collections and require truth-preserving projections. Existing stored history must not be wiped; no new samples should be inserted on page load.
- Static HTML link/asset scan found two missing image references: Customer home ../../Share/event-box-hero-realistic.png and Customer login customer-login-image.png. Existing local image assets can repair those paths. No floral Hero reference video was attached to the current request; visual fidelity to an unseen reference cannot be verified.
- Admin Settings is a review-only item: adminSettings persists General, Business (commission/delivery/approval flags), Notifications and System fields. These are largely configuration forms; source inspection does not demonstrate enforcement of commissions, actual email delivery, role permissions or maintenance/session-timeout policies. Do not implement those policies automatically.

## Data policy and dependency order

1. Audit and verified pre-change backup (done). Keep existing localStorage records and stable IDs; no automatic read-time migrations, reassignment or deletion. Add a shared compatibility/repository boundary using existing collections and explicit writes only.
2. Repair same-tab iframe authentication and canonical Customer profiles/Admin customer views. Preserve independent real tabs and role/access checks.
3. Unify Admin terminology/shell and accurate application status counts/links while preserving canonical Phase A decisions.
4. Connect Admin product list/add/details to canonical Owner products and eligible shops, preserve metadata, support image editing and reversible archival.
5. Harden canonical checkout and connect Admin order/details/analytics readers, Owner fulfillment, stock restoration, Customer tracking and recipient-specific notifications.
6. Connect actual service/bookings, payment/subscription projections and analytics without fabricated confirmations or transactions.
7. Apply narrowly scoped shared layout/responsive corrections using existing Admin Products/brand styles, inventory spacing and real controls. Keep Settings review-only; preserve Hero structure.
8. Run regression, integration, storage-failure, identity/ownership and static-link checks after each phase. Browser rendering/interactive tests remain unverified under the current local-browser tool restriction; distinguish these from Node DOM/VM tests.

## Storage keys found in source

`adminProducts`, `adminProviders`, `adminCategories`, `adminProfile`, `currentUser`, `lastAddedProvider`, `adminServices`, `adminBookings`, `shopOwnerBookings`, `adminCustomers`, `adminComplaints`, `adminContactMessages`, `adminContent`, `adminCoupons`, `adminOrders`, `shopOwnerOrders`, `eb.users.v1`, `currentAdmin`, `adminFeedback`, `adminPasswordResetRequests`, `adminHelpTickets`, `adminMessages`, `adminNotifications`, `eb.orders`, `adminPayments`, `adminPayouts`, `adminPasswordLastChanged`, `adminPromotions`, `providers`, `adminReminders`, `adminReturnsRefunds`, `adminReviews`, `adminRoles`, `adminSentNotifications`, `shopOwnerReviews`, `adminSettings`, `adminSubscriptions`, `currentCustomer`, `giftPreferences`, `customerNotifications`, `selectedCategory`, `lastOrder`, `contactMessages`, `customerFeedback`, `customers`, `reminders`, `eb.pendingShopping`, `eb.pendingCustomerAction`, `pendingSubscriptionPlan`, `paymentMethods`, `shopProducts`, `customerRecipients`, `reminderRecipientDraft`, `giftRecipientContext`, `customerReminders`, `giftReminderContext`, `reviews`, `customerSettings`, `customerSubscription`, `products`, `eb.inventoryMovements`, `eb.subscriptionPlans`, `eb.payments`, `eb.bookings`, `currentShopOwner`, `shopOwnerServices`, `shopOwnerAnalyticsHistory`, `shopAvailability`, `customerBookings`, `shopOwnerCategories`, `shopOwnerContactRequests`, `shopOwnerCoupons`, `shopOwnerCustomers`, `shopOwnerTransactions`, `shopOwnerFeedback`, `shopOwnerMessages`, `shopOwnerNotifications`, `shopSubscriptions`, `pendingShopSubscription`, `shopPayouts`, `Name`, `Price`, `Stock`, `shopOwnerPromotions`, `shopOwnerReturnsRefunds`, `shopOwnerServicePackages`, `shopServices`, `shopOwnerSettings`, `shopSupportTickets`

Keys Name/Price/Stock are false positives from prompt/helper calls, not confirmed storage repositories. Dynamic per-account keys (cart, wishlist, recipient/reminder/payment metadata) and canonical KEYS constants are also used; they must remain scoped to the actual customer. No browser storage was opened during this source audit.

## HTML page inventory

- Admin\admin.html\admin-add-product.html
- Admin\admin.html\admin-add-provider.html
- Admin\admin.html\admin-add-service.html
- Admin\admin.html\admin-analytics.html
- Admin\admin.html\admin-booking-details.html
- Admin\admin.html\admin-bookings.html
- Admin\admin.html\admin-calendar.html
- Admin\admin.html\admin-categories.html
- Admin\admin.html\admin-complaints.html
- Admin\admin.html\admin-contact-messages.html
- Admin\admin.html\admin-content-management.html
- Admin\admin.html\admin-coupons.html
- Admin\admin.html\admin-create-booking.html
- Admin\admin.html\admin-customer-details.html
- Admin\admin.html\admin-customers.html
- Admin\admin.html\admin-dashboard.html
- Admin\admin.html\admin-feedback.html
- Admin\admin.html\admin-forgot-password.html
- Admin\admin.html\admin-help.html
- Admin\admin.html\admin-login.html
- Admin\admin.html\admin-messages.html
- Admin\admin.html\admin-notifications.html
- Admin\admin.html\admin-order-details.html
- Admin\admin.html\admin-order-tracking.html
- Admin\admin.html\admin-orders.html
- Admin\admin.html\admin-payments.html
- Admin\admin.html\admin-payouts.html
- Admin\admin.html\admin-product-details.html
- Admin\admin.html\admin-products.html
- Admin\admin.html\admin-profile.html
- Admin\admin.html\admin-promotions.html
- Admin\admin.html\admin-provider-details.html
- Admin\admin.html\admin-provider-verification.html
- Admin\admin.html\admin-providers.html
- Admin\admin.html\admin-reminders.html
- Admin\admin.html\admin-returns-refunds.html
- Admin\admin.html\admin-reviews.html
- Admin\admin.html\admin-roles-permissions.html
- Admin\admin.html\admin-send-notification.html
- Admin\admin.html\admin-service-details.html
- Admin\admin.html\admin-services.html
- Admin\admin.html\admin-settings.html
- Admin\admin.html\admin-subscription-details.html
- Admin\admin.html\admin-subscriptions.html
- Customer\customer.html\customer-about.html
- Customer\customer.html\customer-account.html
- Customer\customer.html\customer-ai-recommendation.html
- Customer\customer.html\customer-ai-suggestions.html
- Customer\customer.html\customer-booking-details.html
- Customer\customer.html\customer-bookings.html
- Customer\customer.html\customer-budget-preferences.html
- Customer\customer.html\customer-cart.html
- Customer\customer.html\customer-categories.html
- Customer\customer.html\customer-category-products.html
- Customer\customer.html\customer-checkout.html
- Customer\customer.html\customer-contact.html
- Customer\customer.html\customer-feedback.html
- Customer\customer.html\customer-forgot-password.html
- Customer\customer.html\customer-help.html
- Customer\customer.html\customer-home.html
- Customer\customer.html\customer-how-it-works.html
- Customer\customer.html\customer-login.html
- Customer\customer.html\customer-notifications.html
- Customer\customer.html\customer-order-confirmation.html
- Customer\customer.html\customer-order-details.html
- Customer\customer.html\customer-order-tracking.html
- Customer\customer.html\customer-orders.html
- Customer\customer.html\customer-payment-methods.html
- Customer\customer.html\customer-product-details.html
- Customer\customer.html\customer-profile.html
- Customer\customer.html\customer-provider-details.html
- Customer\customer.html\customer-recipient-details.html
- Customer\customer.html\customer-recipients.html
- Customer\customer.html\customer-refund-cancellation-policy.html
- Customer\customer.html\customer-register.html
- Customer\customer.html\customer-reminders.html
- Customer\customer.html\customer-reviews.html
- Customer\customer.html\customer-search-results.html
- Customer\customer.html\customer-settings.html
- Customer\customer.html\customer-subscription.html
- Customer\customer.html\customer-wishlist.html
- shopOwner\shopowner.html\shopowner-add-product.html
- shopOwner\shopowner.html\shopowner-add-service.html
- shopOwner\shopowner.html\shopowner-analytics.html
- shopOwner\shopowner.html\shopowner-availability.html
- shopOwner\shopowner.html\shopowner-booking-details.html
- shopOwner\shopowner.html\shopowner-bookings.html
- shopOwner\shopowner.html\shopowner-business-profile.html
- shopOwner\shopowner.html\shopowner-calendar.html
- shopOwner\shopowner.html\shopowner-categories.html
- shopOwner\shopowner.html\shopowner-contact.html
- shopOwner\shopowner.html\shopowner-coupons.html
- shopOwner\shopowner.html\shopowner-customer-details.html
- shopOwner\shopowner.html\shopowner-customers.html
- shopOwner\shopowner.html\shopowner-dashboard.html
- shopOwner\shopowner.html\shopowner-earnings.html
- shopOwner\shopowner.html\shopowner-feedback.html
- shopOwner\shopowner.html\shopowner-finances.html
- shopOwner\shopowner.html\shopowner-forgot-password.html
- shopOwner\shopowner.html\shopowner-help.html
- shopOwner\shopowner.html\shopowner-inventory.html
- shopOwner\shopowner.html\shopowner-login.html
- shopOwner\shopowner.html\shopowner-messages.html
- shopOwner\shopowner.html\shopowner-notifications.html
- shopOwner\shopowner.html\shopowner-onboarding.html
- shopOwner\shopowner.html\shopowner-order-details.html
- shopOwner\shopowner.html\shopowner-order-tracking.html
- shopOwner\shopowner.html\shopowner-orders.html
- shopOwner\shopowner.html\shopowner-payment-history.html
- shopOwner\shopowner.html\shopowner-payment.html
- shopOwner\shopowner.html\shopowner-payouts.html
- shopOwner\shopowner.html\shopowner-pending-approval.html
- shopOwner\shopowner.html\shopowner-product-details.html
- shopOwner\shopowner.html\shopowner-products.html
- shopOwner\shopowner.html\shopowner-profile.html
- shopOwner\shopowner.html\shopowner-promotions.html
- shopOwner\shopowner.html\shopowner-register.html
- shopOwner\shopowner.html\shopowner-reports.html
- shopOwner\shopowner.html\shopowner-returns-refunds.html
- shopOwner\shopowner.html\shopowner-review-details.html
- shopOwner\shopowner.html\shopowner-reviews.html
- shopOwner\shopowner.html\shopowner-service-details.html
- shopOwner\shopowner.html\shopowner-service-packages.html
- shopOwner\shopowner.html\shopowner-services.html
- shopOwner\shopowner.html\shopowner-settings.html
- shopOwner\shopowner.html\shopowner-subscription.html
- shopOwner\shopowner.html\shopowner-support.html
- shopOwner\shopowner.html\shopowner-verification.html
