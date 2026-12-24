# Package addition after login — 13 December 2026

Guest Add Package now stores a session-scoped add intention in addition to the draft. On the authenticated return, the builder claims that intention and resumes the existing validated cart save, then opens Cart. Ordinary saved drafts do not trigger additions. No changes to login handlers, authentication endpoints or database schema.

The intention is claimed synchronously before requests, and processing disables the button. A stable package ID is reused for retries. If a lost response left the package already saved, a refreshed cart recognizes the existing package rather than adding it again. Validation/network errors keep the draft, show feedback and require an explicit retry. Changed or expired intentions do not auto-add; automatic login continuation expires after 30 minutes.

Modified: `Web/wwwroot/Customer/customer.js/customer-package-builder.js`, the script version in `Web/Areas/Customer/Views/Pages/customer-ready-packages.cshtml`, and new `tests/package-login-resume.test.cjs`.

Verification: 216 tests passed, zero failures/skips (`PACKAGE-LOGIN-RESUME-TESTS.txt`), JavaScript syntax passed, build succeeded with zero errors and three existing warnings. The updated page returned HTTP 200 and referenced the latest script.

Seven new tests run the actual builder initialization and click handlers against isolated DOM/auth/cart fixtures: ordinary draft does not add; guest click + authenticated return saves once and opens Cart; stock change prevents saving; reload does not repeat; committed-but-lost response retries do not duplicate; network failure retains draft; expired/edited intentions and repeated claims are rejected. No real account/cart/database was modified. An actual password/Google login with a signed-in browser account was not exercised in this verification.
