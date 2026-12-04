# Shop Owner Login and Admin Applications — 2026-10-17

Primary project: `C:\Users\user\Desktop\mster codex\EventBox_Demo_Connected (1)\master-category-redesign\master`.

## Findings before edits

- Confirmed code defect: Admin Dashboard read only providers.status and seeded sample providers. New onboarding stores canonical accountApprovalStatus and can have no successful legacy mirror, or a mirror without status. The previously integrated Providers page used EventBoxAdminProviders.list(), but Dashboard did not. Its first-five rows also favored older entries.
- Confirmed login behavior: email, password and role were combined into a generic lookup, so a role conflict and a password mismatch shared an error. Pending accounts were rejected before reaching their Pending page. Demo initialization had previously stopped resetting existing account credentials/approval/access; silently restoring defaults would violate this task.
- NOT established: whether the real browser record for owner@eventbox.demo exists, its role, its password match, approval/access state, or whether Login/Admin share an origin. No real browser storage was inspected or changed. The supplied /shopOwner/shopowner.html/shopowner-login.html is a relative path and does not establish scheme/host/port or primary project route. Full Login and Admin URLs were requested.
- Existing account repair: none performed. A missing/corrupt/conflicting account would need separately approved non-destructive repair after inspection. A failed password match cannot be repaired by silently resetting it.

## Changes

- Existing EventBoxAuth.login() dispatches ShopOwner verification to an internal helper using the SAME eb.users.v1 and eb.session.v1. No second login system. Saved email whitespace is normalized for comparison only; passwords and roles are exact, and records are not rewritten. Duplicate email/IDs, corrupt data, wrong role, inactive/suspended and rejected states fail safely. State-specific feedback follows valid credential verification. No automatic role/password/approval repair.
- Shop Owner Login initialization and attempts do not seed/import/repair user accounts. Other roles retain their existing authentication path. Successful login retains activity logging and sanitized legacy display snapshots; full credentials are not returned by the Owner verifier.
- Verified Pending owners get an application-only session and Pending/Onboarding route. Store product guards still require Approved + Active. Approved owners follow existing password/subscription/dashboard routing; no subscription is activated to force dashboard access.
- Onboarding requires an existing stable provider/application identity and verifies the saved canonical completion before reporting success. Storage failure leaves the canonical draft unsubmitted.
- Admin Dashboard now reads the same canonical provider projection as Providers and Review, refreshes on focus/storage/data changes, and puts newest pending rows first. It does not seed samples or overwrite old provider records.
- Canonical applications include their stable providerApplicationId in the Admin projection. Explicit new BusinessOnboarding drafts without a legacy application are excluded until submission. Historical providers remain preserved. Existing approve/reject stable identity matching remains in place and approval does not lift suspension.
- HTML changes are script dependencies/cache versions only. No CSS, page design, product ownership/inventory logic, or Customer files changed in this task.

## Verification

`node --test tests/shopowner-products.test.cjs tests/shopowner-workflows.test.cjs`: **49 passed, 0 failed**. Tests run real JS controllers against isolated VM/DOM/storage fixtures; they are NOT real browser tests.

New coverage: existing fictional owner@eventbox.demo fixture logs in to Dashboard with stored valid credentials; invalid passwords stay rejected; a previously changed fictional password remains unchanged; startup does not repair missing/corrupt records; role conflicts stay blocked; Pending routes to status without product access; actual Login submit follows canonical route; completed canonical application appears on actual Admin Dashboard with no providers mirror; correct stable application is approved; approved Owner login succeeds and preserves subscription gating; failed onboarding cannot fabricate submission. Existing tests cover rejection, suspension, non-reactivation on approval, ownership isolation, persistence and data preservation.

Existing customer-transactions-test.cjs was executed read-only and passed checkout, order/booking views, duplicate submissions, unpaid state, persistence, account isolation, image rendering, failure feedback, and service request flow. It was not edited.

Changed application JS syntax and both changed HTML script dependency paths were checked successfully.

## Unverified / next required evidence

- The user’s specific saved Demo account is not verified; passing an isolated fixture is not proof that their browser record has valid credentials/role. No claim is made that their original login failure is resolved.
- Real browser testing remains unavailable because local website access was blocked by saved/managed policy. No workaround was attempted. Actual refresh/navigation, cache behavior, storage origin and UI interactions need manual verification.
- Full URLs including scheme, hostname, port and project path are needed for BOTH Login and Admin. Browser localStorage is isolated by origin/browser profile; unrelated contexts cannot synchronize without a backend.
- Any proposed inspection of actual browser account metadata, or account repair, requires the user’s permission. Do not export passwords, tokens, or complete storage.

## Exact files modified (7)

- [js/eventbox-core.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/js/eventbox-core.js>)
- [shopOwner/shopowner.js/shopowner-login.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.js/shopowner-login.js>)
- [shopOwner/shopowner.html/shopowner-login.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/shopOwner/shopowner.html/shopowner-login.html>)
- [Admin/admin.js/admin-dashboard.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-dashboard.js>)
- [Admin/admin.html/admin-dashboard.html](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.html/admin-dashboard.html>)
- [Admin/admin.js/admin-provider-approval.js](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/Admin/admin.js/admin-provider-approval.js>)
- [tests/shopowner-workflows.test.cjs](<C:/Users/user/Desktop/mster codex/EventBox_Demo_Connected (1)/master-category-redesign/master/tests/shopowner-workflows.test.cjs>)

Additional report file: `C:\Users\user\Desktop\mster codex\EventBox_Demo_Connected (1)\master-category-redesign\master\tests\shopowner-login-approval-report.md`.