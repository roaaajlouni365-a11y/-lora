# Tab-scoped shared authentication — implementation report

Approved project: `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master`

## Root cause and affected functions

`eb.session.v1` and the legacy identity snapshots (`currentUser`, `currentCustomer`, `currentShopOwner`, `currentAdmin`) were browser-wide localStorage records. Login replaced them, logout removed them, and the shared storage handler reloaded other tabs on session changes. Several page controllers independently read these snapshots, so changing only EventBoxAuth.current() would have left account identity inconsistent.

The central changes are in EventBoxAuth's read/write/current, login/loginOwner, logout/clearLegacySessions, requireRole and session initialization. startSession centralizes successful login/registration session creation. beginProviderRegistration and saveProviderOnboarding now write only tab-local identity snapshots. Credential validation and approval decision functions remain unchanged. New display-compatible sessionData and storageFor adapters route only identity/pending-login state to sessionStorage; business records still use the existing localStorage keys. Existing consumers of EventBoxAuth.read(EventBoxAuth.KEYS.session) require no repository changes.

Dependent controllers were updated only at legacy identity reads/writes/removals, or at readObject helpers that handle identity keys. Non-identity keys in those helpers continue reading localStorage. The Customer registration controller now calls the existing canonical login after its existing registration persistence, rather than fabricating a standalone currentCustomer login. The shared Owner header listens for same-tab session-change events. No layouts, HTML, CSS, product/order/booking/payment/subscription business algorithms or Admin approval decisions were changed.

## Migration and runtime behavior

- Each tab stores `eb.session.v1` in sessionStorage, including a version-2 marker, canonical user ID/role, issuedAt and tab binding. No passwords are stored in new identity snapshots.
- Existing browser-wide localStorage sessions/snapshots are left untouched and ignored. Every existing tab must reload the updated code and authenticate once. There is no account, password, approval or business-data migration.
- Refresh and same-tab navigation retain the session. A window-name binding plus a tab marker rejects copied sessionStorage when opening a fresh tab. Initial opener references are detached so later navigation does not look like another new tab.
- An additional BroadcastChannel probe detects duplicate windows that copied both the name binding and tab storage; only the copied session is cleared. No account identity, credentials or session payload is broadcast. Probe detection is asynchronous. Without BroadcastChannel, normal fresh/opener copies are still rejected, but a browser that copies both window.name and sessionStorage without an opener cannot be distinguished reliably from a restored tab. This browser-specific edge case still needs interactive verification.
- Logout clears only the current tab's identity, and a capture handler prevents duplicate legacy logout handlers from acting afterward. Login in another tab does not write a shared session or force reloads.
- Canonical users remain shared. Guards recheck account access/approval on initialization, shared account events, focus/pageshow and before protected click/submit handlers. Suspended/deleted accounts lose access; Pending/Rejected Owners remain restricted to the existing status/onboarding routes. Role changes and duplicate account IDs cannot authenticate through stale snapshots.
- Products, inventory, applications, approvals, orders, bookings, notifications and subscriptions keep their existing shared repositories. Shared data events still refresh the page, while session/snapshot events are not imported from other tabs.
- Guest pending login/shopping actions are now tab-local, preventing one tab from consuming another tab's pending login action. Cart/wishlist repository behavior is unchanged.
- No polling or background server process was introduced. This remains frontend demo authorization, not secure production authentication.

## Tests actually performed

95 automated tests passed: 18 new tab/session tests plus all 77 existing Phase A, product ownership, workflow and profile-header tests. The previous test harnesses now provide genuine separate sessionStorage maps rather than pretending sessions live in localStorage.

The new tests cover three isolated role contexts with a common localStorage map; actual login-form controllers for all three roles and canonical login after Customer registration; tab focus; reconstructed page refresh/navigation; isolated logout; copied opener and duplicate-name sessions; storage unavailable; expired Customer sessions; wrong-role/duplicate/deleted/suspended account guards; unchanged old browser-wide session data; Pending/Approved/Rejected/Suspended/Reactivated decisions via the actual Admin adapter; actual Customer order and booking creation shared with Owner/Admin; inventory reads; canonical Customer order/booking views; tab-local pending actions; and rejection of shared session-storage events.

All project JavaScript/CJS files passed syntax parsing. Static checks found no remaining direct localStorage calls for the four legacy identity keys in role controllers, no dependent HTML page missing EventBoxAuth, and exactly one core script per role page. SHA-256 comparison confirmed no existing HTML/CSS/image changes or removed files. Reversing only the documented identity-storage substitutions reproduced the original hashes for all dependent source files except the specifically documented Customer registration and Owner header changes. Canonical product/order repositories and Admin approval adapter source hashes are unchanged.

Command executed from the approved project:

`node --test --test-reporter=dot tests/tab-sessions.test.cjs tests/shopowner-profile-header.test.cjs tests/shopowner-products.test.cjs tests/shopowner-workflows.test.cjs tests/shopowner-approval-flow.test.cjs`

These tests run actual JavaScript modules in Node VM/DOM fixtures with queued storage and BroadcastChannel messages. **They are not real browser tests.** No live browser storage or accounts were accessed or repaired. Real-browser multi-tab behavior remains unverified because local browser interaction is unavailable under the current tool restriction.

## Manual browser verification still required

1. Reload all previously open project tabs to load the changed scripts (Ctrl+F5 if cached). Do not clear storage.
2. Log in separately as Admin, an approved active Owner, and Customer in three tabs on the same origin.
3. Switch, refresh and navigate within each tab; confirm its identity and role persist.
4. Log out of Customer, then Owner; confirm other sessions remain active. Log back in and repeat.
5. Open and duplicate tabs; confirm inherited authentication is cleared without logging out the original tab. Check browser Back/Forward navigation as well.
6. Submit an Owner application, review/approve it from Admin, and confirm access updates. Suspend the Owner; confirm protected actions are denied while the Customer remains authenticated.
7. Create an order/booking through the existing Customer flows and confirm the appropriate shared views update. Confirm old accounts, products and transaction histories remain intact.

## Exact modified files

- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-add-product.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-add-provider.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-add-service.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-analytics.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-booking-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-bookings.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-calendar.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-categories.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-complaints.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-contact-messages.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-content-management.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-coupons.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-create-booking.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-customer-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-customers.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-dashboard.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-feedback.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-help.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-messages.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-notifications.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-order-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-order-tracking.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-orders.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-payments.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-payouts.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-product-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-products.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-profile.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-promotions.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-provider-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-provider-verification.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-providers.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-reminders.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-returns-refunds.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-reviews.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-roles-permissions.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-send-notification.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-service-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-services.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-settings.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-subscription-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-subscriptions.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-about.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-booking-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-bookings.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-categories.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-contact.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-feedback.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-forgot-password.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-home.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-how-it-works.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-login.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-notifications.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-order-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-order-tracking.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-orders.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-payment-methods.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-profile.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-recipient-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-recipients.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-register.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-reminders.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-reviews.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-settings.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-subscription.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-wishlist.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/js/eventbox-core.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-add-product.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-add-service.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-analytics.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-availability.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-booking-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-bookings.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-business-profile.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-calendar.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-categories.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-contact.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-coupons.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-customer-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-customers.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-earnings.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-feedback.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-finances.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-help.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-inventory.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-messages.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-notifications.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-onboarding.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-order-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-order-tracking.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-orders.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-payment-history.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-payment.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-payouts.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-pending-approval.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-product-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-profile-header.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-profile.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-promotions.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-returns-refunds.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-review-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-reviews.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-service-details.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-service-packages.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-services.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-settings.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-subscription.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-support.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-verification.js`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-approval-flow.test.cjs`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-products.test.cjs`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-workflows.test.cjs`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/tab-sessions.test.cjs`
- `C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/tab-sessions-implementation-report.md` (this report)
