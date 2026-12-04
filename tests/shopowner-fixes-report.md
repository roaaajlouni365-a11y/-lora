# Shop Owner fixes and verification — 2026-10-17

Approved primary project: `C:\Users\user\Desktop\mster codex\EventBox_Demo_Connected (1)\master-category-redesign\master`.
All writes for this work were confined to this primary project. No backup, archive, root duplicate, Customer/Admin visual redesign, or storage replacement was performed. Tests use isolated in-memory storage and do not change the browser’s actual customer records.

## Results by issue

1. **Session investigation: not reproduced in the automated scenarios; original browser cause remains unconfirmed.** Inspection found no public Home/Product Details initialization that clears the canonical Owner session. Tests execute both real page scripts and Customer core initialization and preserve that session. Existing seed() reset credentials/access/approval for demo accounts on page load; that mutation was removed for existing accounts. requireRole() no longer calls seed() on each guard. Registration, onboarding, and Pending views now use the existing canonical account, with no second authentication system. This is hardening and regression coverage, not proof that the user’s browser-specific failure has been reproduced or eliminated.

2. **Registration/onboarding connected.** Previously registration/onboarding used legacy account snapshots while page guards expected eb.users.v1 + eb.session.v1, causing redirects. beginProviderRegistration() now creates the existing canonical provider application and application-only ShopOwner session; saveProviderOnboarding() preserves stable identity and approval. Register → Business Onboarding → Pending Approval is tested using actual controllers. Validation and storage errors are explicit. Normal store management still requires Approved + Active; no application is automatically approved.

3. **Forgot Password made honest.** The previous generic success interface implied an email recovery flow without a backend. The form now returns the same “recovery unavailable/no email sent” outcome for every valid address, without checking account existence, generating tokens, writing passwords, or sending requests. Future backend contract is documented in the JS: random token, hashed token storage, expiry, single use, rate limiting, actual email, password hashing, session revocation. Actual recovery is deliberately deferred until that infrastructure exists.

4. **Soft archive/restore implemented.** Phase 1 deliberately disabled deletion. remove() now archives a verified owned product; restore() reverses an archive created by this adapter. Full product/unknown metadata stays in shopProducts; stock is not removed. Duplicate archive/restore, foreign ownership, unknown ownership, conflicting IDs and malformed histories are rejected. Products adds Active/Archived/All management filtering and confirmation. Customer category/search/provider listings filter archived flags; Product Details blocks archived access/addition; canonical createOrder() blocks archived cart entries. Historical order snapshots remain unchanged. Archived legacy records whose archive origin/status cannot safely be reversed require manual review.

5. **Inventory layout scoped.** New CSS applies only to shopowner-inventory-page. It corrects content/sidebar offsets, summary grid, filter spacing, table overflow and stock form wrapping at desktop/tablet/mobile breakpoints. No shared sidebar or Admin/Customer CSS changed. The existing All Statuses filter value was “all”, but its predicate did not accept it; that one predicate was corrected. Added the missing Details column heading. Visual responsiveness is not browser-verified.

6. **Orders unified.** Dashboard previously seeded/read shopOrders; Orders conditionally read eb.orders, exposed whole multi-vendor orders and then wrote shopOwnerOrders; Details/Tracking also used that legacy collection and numeric coercion rejected string IDs. EventBoxShopOrders now reads eb.orders only, without seeding or migrating. Store projections contain only verified owned items and item subtotal; shared delivery fees are not arbitrarily attributed to each store. Fields map canonical nested customer/delivery data; missing optional values are labelled Not provided; invalid dates do not become Invalid Date. Dashboard statistics/recent rows, Orders modal, Details and Tracking use the same adapter. Allowed transitions are validated and recorded per store; overall status aggregates outstanding stores. Other-store fulfillment and order metadata remain intact. Customer My Orders reads the same record and displays store statuses/rejection reasons. Payment state is never set to Paid by fulfillment updates. New order item ownership derives from stored products, not cart claims; new-order notifications resolve to canonical owner IDs.

## Separately approved Admin synchronization

Root cause: Admin review changed providers.status, while authentication and Shop Owner guards read eb.users.v1.accountApprovalStatus/accountAccessStatus.

EventBoxAdminProviders.list() overlays canonical account state without rewriting records and includes canonical applications missing from the legacy mirror. decide() requires the existing active Admin session; resolves unique stable user/provider/store/application IDs; never matches by name/email; rejects unmatched/conflicting/duplicate applications. Only review fields and approval/access state are patched. Approve/Reject buttons use it; rejection needs a reason. Suspended access is separate from approval, and approval never reactivates a suspended account. No new suspension UI or unrelated Admin permission change was added. Canonical save failure aborts; legacy mirror failure after canonical success produces an explicit partial-save warning, and views remain canonical.

Exact Admin integration files: Admin/admin.js/admin-provider-approval.js (new adapter), admin-providers.js (read projection), admin-provider-details.js (decision actions), and their two HTML script dependencies. Shared guard hooks are in js/eventbox-core.js. Tests are in tests/shopowner-workflows.test.cjs.

## Data behavior

- Existing keys retained: eb.users.v1, eb.session.v1, providers, shopProducts, eb.orders and the existing notification collection. No second product/order/account collection.
- Product archive metadata: archived, archivedAt, archivedBy, archiveHistory. Existing metadata and historical stock are preserved.
- Canonical order fulfillment metadata: fulfillments[canonicalOwnerId] with providerId, storeName, status and history. This is written only on an explicit successful status action; reads never migrate orders. Legacy Processing/Completed are interpreted as Preparing/Delivered without rewriting history.
- Account lifecycle metadata: applicationStage, onboardingCompleted/onboardingCompletedAt, existing separate accountApprovalStatus/accountAccessStatus; review timestamp/actor/rejectionReason. Stable credential email is not changed by business onboarding.
- Existing unmatched historical products/applications/orders are preserved. No automatic ownership assignment or approval. Actual browser storage was inaccessible, so no claim is made about the number or IDs of unmatched records in the user’s browser.

## Verification actually performed

`node --test tests/shopowner-products.test.cjs tests/shopowner-workflows.test.cjs`: **43 passed, 0 failed** (16 product integrity tests + 27 workflow tests). Includes real JS handlers in DOM mocks, login/public browsing/logout, registration/onboarding/Pending, honest recovery, archive/restore, cross-owner and multi-vendor isolation, canonical status writes, Customer My Orders, Admin Pending/Approved/Rejected/Suspended, stable identity rejection, storage errors and actual Admin approve/Orders modal controls.

Existing read-only execution of C:/Users/user/Desktop/mster codex/customer-transactions-test.cjs also passed: checkout/order views, duplicate submission, unpaid state, persistence, account isolation, booking request/confirmation boundaries, validation, image DOM rendering and failed-write feedback. This pre-existing test file was not modified.

Syntax parsed successfully for 22 changed application scripts. 74 local script/CSS references across 16 directly affected pages resolved to files.

**Real browser tests were not completed:** local website access was blocked by saved/managed browser policy. No alternate-origin/tool workaround was attempted. Native form interaction, responsive visual comparison, real multi-tab BroadcastChannel behavior and actual browser localStorage data remain unverified. VM tests are not labelled browser tests.

## Remaining boundaries

- Original reported session loss still needs reproduction against the user’s active browser/session; no unverified root cause is claimed.
- Email password recovery requires a secure backend; no recovery success is simulated.
- localStorage remains a frontend demo. Existing checkout multi-key persistence is not a backend transaction. No refund/stock-restoration policy rewrite was added to store fulfillment rejection in this scope.
- Ambiguous ownership or provider identities require explicit manual association/review, not guessed migration.
- No later development phase is started by this work.

## Exact files changed in this work (41 implementation/test files)

- [js/eventbox-core.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/js/eventbox-core.js>)
- [shopOwner/shopowner.js/shopowner-product-repository.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-product-repository.js>)
- [shopOwner/shopowner.js/shopowner-products.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-products.js>)
- [shopOwner/shopowner.js/shopowner-product-details.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-product-details.js>)
- [shopOwner/shopowner.js/shopowner-inventory.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-inventory.js>)
- [shopOwner/shopowner.js/shopowner-register.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-register.js>)
- [shopOwner/shopowner.js/shopowner-onboarding.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-onboarding.js>)
- [shopOwner/shopowner.js/shopowner-pending-approval.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-pending-approval.js>)
- [shopOwner/shopowner.js/shopowner-forgot-password.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-forgot-password.js>)
- [shopOwner/shopowner.js/shopowner-dashboard.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-dashboard.js>)
- [shopOwner/shopowner.js/shopowner-orders.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-orders.js>)
- [shopOwner/shopowner.js/shopowner-order-details.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-order-details.js>)
- [shopOwner/shopowner.js/shopowner-order-tracking.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-order-tracking.js>)
- [shopOwner/shopowner.js/shopowner-order-repository.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-order-repository.js>)
- [Admin/admin.js/admin-provider-approval.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-provider-approval.js>)
- [Admin/admin.js/admin-providers.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-providers.js>)
- [Admin/admin.js/admin-provider-details.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-provider-details.js>)
- [Customer/customer.js/customer-category-products.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-category-products.js>)
- [Customer/customer.js/customer-product-details.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-product-details.js>)
- [Customer/customer.js/customer-orders.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-orders.js>)
- [Customer/customer.js/customer-search-results.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-search-results.js>)
- [Customer/customer.js/customer-provider-details.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.js/customer-provider-details.js>)
- [shopOwner/shopowner.html/shopowner-products.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-products.html>)
- [shopOwner/shopowner.html/shopowner-product-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-product-details.html>)
- [shopOwner/shopowner.html/shopowner-inventory.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-inventory.html>)
- [shopOwner/shopowner.html/shopowner-register.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-register.html>)
- [shopOwner/shopowner.html/shopowner-onboarding.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-onboarding.html>)
- [shopOwner/shopowner.html/shopowner-pending-approval.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-pending-approval.html>)
- [shopOwner/shopowner.html/shopowner-forgot-password.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-forgot-password.html>)
- [shopOwner/shopowner.html/shopowner-dashboard.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-dashboard.html>)
- [shopOwner/shopowner.html/shopowner-orders.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-orders.html>)
- [shopOwner/shopowner.html/shopowner-order-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-order-details.html>)
- [shopOwner/shopowner.html/shopowner-order-tracking.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-order-tracking.html>)
- [Admin/admin.html/admin-providers.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-providers.html>)
- [Admin/admin.html/admin-provider-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-provider-details.html>)
- [Customer/customer.html/customer-category-products.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.html/customer-category-products.html>)
- [Customer/customer.html/customer-product-details.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.html/customer-product-details.html>)
- [Customer/customer.html/customer-orders.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Customer/customer.html/customer-orders.html>)
- [shopOwner/shopowner.css/shopowner-inventory-layout.css](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.css/shopowner-inventory-layout.css>)
- [tests/shopowner-products.test.cjs](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-products.test.cjs>)
- [tests/shopowner-workflows.test.cjs](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-workflows.test.cjs>)

This report is an additional documentation file: `C:\Users\user\Desktop\mster codex\EventBox_Demo_Connected (1)\master-category-redesign\master\tests\shopowner-fixes-report.md`.