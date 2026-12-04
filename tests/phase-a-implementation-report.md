# Phase A — Shop Owner Applications and Admin Management

Date: 2026-10-17 (Asia/Amman).

Approved project: `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master`.

## Delivered scope

- Added Shop Owners navigation to all 42 Admin pages containing the existing sidebar. Providers remains present. Shop Owners reuses admin-providers.html?view=shop-owners and the existing canonical provider/account model; no second owner/application collection was introduced.
- Shop Owners shows actual canonical accounts, incomplete registrations as Draft, completed applications as Pending, reviewed states, Suspended shops, and historical entries requiring identity review. Search also matches canonical account/store/application identifiers. Providers remains available at its original route.
- Registration retains stable canonical account, provider and application IDs. New self-registration creates one draft account/application atomically. General provider creation retains required password onboarding; it does not silently convert invited accounts into completed password onboarding.
- Completed onboarding validates required business information, preserves immutable account identity and credential email, saves and verifies canonical submission, and records Registered/Submitted events. Repeated submission returns the existing record instead of overwriting business information, review decisions or generating another notification.
- Admin details show canonical owner/store/application IDs, owner name, business information, approval/access separately, historical identity references, actual document references and decision history.
- Approve/Reject/Suspend/Reactivate controls use the existing canonical adapter and active Admin authorization. Review decisions append history with actor/time/note and the preceding review snapshot. Approval never lifts suspension; reactivation is explicit and requires an approved, suspended account. Rejection retains the existing required-reason validation.
- Stable identity checks reject missing, conflicting or duplicated account/store/application identifiers and duplicate historical provider mappings. They do not match by display name/email, assign ownership, or perform legacy repair. Unknown historical rows stay visible as Review Required with decision controls disabled.
- Static claims that Business Registration and Identity documents were Submitted were removed. The page renders stored document references as Provided — not verified, or reports that no supporting documents were provided. No upload service or document-verification claim was added.
- Canonical application/decision notifications use the existing eb.notifications.v1 collection with event-derived deduplication IDs. Admin notification is emitted after successful submission, not for an incomplete registration. Failed notification persistence returns a warning rather than pretending delivery.

## Root causes addressed

1. Shop Owners lacked a distinct navigation/management view despite sharing canonical records with Providers.
2. Approval/access decisions had only last-value fields, no explicit reactivation action, and no durable decision trail. Historical review information could be replaced without a prior-state snapshot.
3. Only the second duplicated provider row was previously flagged; canonical store aliases and other ambiguous identity mappings also required safe denial.
4. Admin document statuses were hardcoded as Submitted without actual documents.
5. Onboarding's legacy mirror helper could replace corrupt data with an empty array, overwrite conflicting identity/review fields, or replace old history. It now preserves those records, reports the mirror failure and retains the successfully saved canonical application for review.
6. Backend-style submission success needed canonical validation/persistence checks and idempotency. Incomplete/duplicate/replayed submissions now cannot fabricate another submitted application.
7. Providers and Shop Owners share the same pathname, so Admin active-link highlighting needed to distinguish their query views.

## Data and safety behavior

- Authoritative accounts/applications remain in eb.users.v1. Existing provider mirrors remain in providers/shopOwners. No competing collection or automatic migration was added.
- Application fields added only through explicit registration/submission/review actions: applicationHistory, applicationSubmittedAt, stage/completion metadata, review actor/time and separate approval/access updates.
- All existing account fields, passwords, roles and unrelated metadata are preserved when reviewing. History stores actual previous review evidence without inventing an old date or approver.
- General provider creation still requires password onboarding; self-registration alone completes that existing step using the user's submitted fictional demo credential.
- Canonical write failure aborts success. If a legacy mirror or notification fails after canonical save, the result explicitly reports that partial outcome; canonical Admin views continue reading the saved application when the legacy source remains readable.
- Corrupt or conflicting historical mirrors are not repaired or cleared. Corrupt provider collections require manual review and can prevent the existing Admin reader from opening them; no silent fallback overwrites them.
- No browser data was inspected or changed by the tools. Automated fixtures use isolated memory storage. No files were deleted.
- The implementation remains a frontend demo, not secure backend authorization.

## Verification

Command: `node --test tests/shopowner-products.test.cjs tests/shopowner-workflows.test.cjs tests/shopowner-approval-flow.test.cjs`.

Result: **70 passed, 0 failed**: 16 Phase 1 product tests, 33 existing workflow/regression tests and 21 Phase A tests. These exercise real source handlers using VM/DOM/storage fixtures, not a browser.

Phase A coverage includes actual registration/onboarding submit handlers; draft versus submitted visibility; one stable application; canonical Admin visibility; all four decision buttons; explicit reactivation; rejection/suspension guards; duplicate accounts/submissions/decisions; notification isolation/deduplication; historical identity denial; malformed history preservation; document rendering; read-only historical review evidence; refresh initialization; canonical/mirror/notification storage failures; all 42 sidebar links; and actual Core query-aware highlighting.

The pre-existing root customer-transactions-test.cjs was executed read-only and passed checkout/order views, duplicate submissions, unpaid state, persistence, account isolation, booking requests and failed-save feedback. That file was not edited.

All 5 modified application scripts parsed successfully. All 140 local script/CSS references across the 45 changed HTML pages resolved.

SHA-256 comparison against an in-memory baseline captured before Phase A found 53 implementation/test files changed and no deleted files. No Customer files, Shop Owner product/inventory logic, subscription/payment logic, backup or archive were modified. Admin product/payment/subscription HTML pages changed only for the common sidebar insertion and shared script cache version.

## Required real-browser verification

Real-browser access remains unavailable under the existing saved/managed access policy. No alternate-origin/tool workaround was attempted. Responsive appearance, native validation, actual refresh/storage events and click behavior remain manually unverified.

1. Hard-refresh the approved project's pages (Ctrl+Shift+R; do not clear site storage).
2. Register a new fictional Owner or reuse an appropriate existing draft. Verify it appears as Draft in Admin Shop Owners; complete onboarding and verify one Pending application with the same application ID.
3. Review details, actual document availability and identifiers. Approve; log in again as that Owner and verify approval is recognized. Existing subscription routing remains unchanged.
4. Reject a suitable test application with a reason; verify protected Owner access is denied.
5. Suspend an approved test shop; verify access is denied. Verify approval does not remove suspension. Explicitly reactivate; verify access returns according to existing gates.
6. Refresh/reopen the Admin view and verify the same application/history remain, without duplicate notifications.
7. Verify unlinked historical rows stay Review Required and have no enabled decision controls.
8. Check sidebar active state and layout on desktop/mobile.

## Unresolved / deliberately excluded

- Shared browser-wide sessions are unchanged. Logging into Admin in another tab still switches the existing shared identity. Use sequential role logins for Phase A verification; tab isolation requires its separate approval.
- Subscription/payment, product moderation and public visibility policies are unchanged. No Phase B, C or D work was started and no subscription/demo entitlement was activated.
- Historical identity association/repair is not performed. Unverified/corrupt records need a separately approved, non-destructive review/repair.
- The existing global notification pages still read legacy inbox collections; this phase persists canonical application notifications but does not rewrite those unrelated inbox controllers or their badges. End-to-end legacy inbox presentation remains a separate integration item.
- No backend email/push delivery, document upload service, document authenticity verification, or real payment processing is claimed.

## Exact files changed in Phase A (53 implementation/test files)

- [Admin/admin.css/admin-provider-details.css](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.css/admin-provider-details.css>)
- [Admin/admin.html/admin-add-product.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-add-product.html>)
- [Admin/admin.html/admin-add-provider.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-add-provider.html>)
- [Admin/admin.html/admin-add-service.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-add-service.html>)
- [Admin/admin.html/admin-analytics.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-analytics.html>)
- [Admin/admin.html/admin-booking-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-booking-details.html>)
- [Admin/admin.html/admin-bookings.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-bookings.html>)
- [Admin/admin.html/admin-calendar.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-calendar.html>)
- [Admin/admin.html/admin-categories.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-categories.html>)
- [Admin/admin.html/admin-complaints.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-complaints.html>)
- [Admin/admin.html/admin-contact-messages.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-contact-messages.html>)
- [Admin/admin.html/admin-content-management.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-content-management.html>)
- [Admin/admin.html/admin-coupons.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-coupons.html>)
- [Admin/admin.html/admin-create-booking.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-create-booking.html>)
- [Admin/admin.html/admin-customer-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-customer-details.html>)
- [Admin/admin.html/admin-customers.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-customers.html>)
- [Admin/admin.html/admin-dashboard.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-dashboard.html>)
- [Admin/admin.html/admin-feedback.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-feedback.html>)
- [Admin/admin.html/admin-help.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-help.html>)
- [Admin/admin.html/admin-messages.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-messages.html>)
- [Admin/admin.html/admin-notifications.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-notifications.html>)
- [Admin/admin.html/admin-order-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-order-details.html>)
- [Admin/admin.html/admin-order-tracking.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-order-tracking.html>)
- [Admin/admin.html/admin-orders.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-orders.html>)
- [Admin/admin.html/admin-payments.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-payments.html>)
- [Admin/admin.html/admin-payouts.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-payouts.html>)
- [Admin/admin.html/admin-product-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-product-details.html>)
- [Admin/admin.html/admin-products.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-products.html>)
- [Admin/admin.html/admin-profile.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-profile.html>)
- [Admin/admin.html/admin-promotions.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-promotions.html>)
- [Admin/admin.html/admin-provider-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-provider-details.html>)
- [Admin/admin.html/admin-provider-verification.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-provider-verification.html>)
- [Admin/admin.html/admin-providers.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-providers.html>)
- [Admin/admin.html/admin-reminders.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-reminders.html>)
- [Admin/admin.html/admin-returns-refunds.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-returns-refunds.html>)
- [Admin/admin.html/admin-reviews.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-reviews.html>)
- [Admin/admin.html/admin-roles-permissions.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-roles-permissions.html>)
- [Admin/admin.html/admin-send-notification.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-send-notification.html>)
- [Admin/admin.html/admin-service-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-service-details.html>)
- [Admin/admin.html/admin-services.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-services.html>)
- [Admin/admin.html/admin-settings.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-settings.html>)
- [Admin/admin.html/admin-subscription-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-subscription-details.html>)
- [Admin/admin.html/admin-subscriptions.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-subscriptions.html>)
- [Admin/admin.js/admin-provider-approval.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-provider-approval.js>)
- [Admin/admin.js/admin-provider-details.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-provider-details.js>)
- [Admin/admin.js/admin-providers.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-providers.js>)
- [js/eventbox-core.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/js/eventbox-core.js>)
- [shopOwner/shopowner.html/shopowner-onboarding.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-onboarding.html>)
- [shopOwner/shopowner.html/shopowner-pending-approval.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-pending-approval.html>)
- [shopOwner/shopowner.html/shopowner-register.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-register.html>)
- [shopOwner/shopowner.js/shopowner-onboarding.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-onboarding.js>)
- [tests/shopowner-approval-flow.test.cjs](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-approval-flow.test.cjs>)
- [tests/shopowner-workflows.test.cjs](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-workflows.test.cjs>)

Additional documentation created: [C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/phase-a-implementation-report.md](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/phase-a-implementation-report.md>).

Stopped after Phase A. Further phases require explicit approval.
