# Login and authorization review

## Scope and data isolation

Integration tests create a new `EloraLoginTest_<random>` SQL database, refuse an existing database, and delete their database in `finally`. They do not read the application's database connection. No application migrations or production records were changed.

## Changes

- General password login preserves `RememberMe` and uses the authenticated server role. The customer login script no longer rewrites provider destinations according to the selected role. Admin uses its separate endpoint and cookie.
- Protected dashboard HTML now checks authentication on the server, including direct URL access. Pending providers go to approval status; incomplete shop owners go to onboarding. Protected responses retain `Cache-Control: no-store`.
- Authentication cookies validate the current database role, access status, deletion flag, and security stamp on requests. Suspension, deletion, or stamp changes invalidate existing sessions.
- Authentication and antiforgery cookies require Secure outside Development. Authentication cookies remain HttpOnly, SameSite=Lax, and scoped by area. Sessions have a 24-hour sliding expiry; persistent browser cookies require RememberMe.
- Locked-account login uses the same invalid-credentials message as an incorrect password.

## Verified automatically

`tests/login-flow-tests` completed **86 passed, 0 failed**, including a repeat after the final session-validation and cache changes. This covers general customer login, shop owners, all three provider types, separate Admin login, actual role selection despite a spoofed role input, cookie flags and persistence, pending approval, incomplete shop onboarding, expired subscription dashboard access, cross-area HTML denial, logout, suspended/deleted login denial, and identical incorrect-password/missing-account messages.

`node --check` passed for the updated customer login script. Application build passed with no errors.

## Remaining verification and limitations

- Browser interaction across all account types has not been completed for this review.
- Natural 24-hour session expiry, revocation of an already-issued session after changing account status, and exhaustive permission tests for every endpoint have not yet been exercised dynamically.
- Expired subscription login was tested. Publishing, new-booking restrictions, and completing existing bookings need their separate subscription regression suite; login success alone does not prove those rules.
- Production HTTPS cookie behavior was configured but not exercised over deployed HTTPS.
- Build reports NU1902 for Microsoft.AspNetCore.Identity.EntityFrameworkCore 10.0.15. Dependency remediation is still outstanding.
