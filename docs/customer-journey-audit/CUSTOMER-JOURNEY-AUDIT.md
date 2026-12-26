# Customer journey audit

Audit build of the working tree on `http://localhost:5052` (Development, startup jobs skipped, database `LammaEventBox_Dev`), Chrome driven by scripts, 24-25 Dec 2026. The user's own site on 5050 was frozen in the Visual Studio debugger for most of the audit, so it was not used for the results below.

## Result

| Item | Count |
|---|---|
| Customer views opened (guest and signed in) | 42 |
| Recorded tests | 79 |
| Passed | 47 |
| Fixed and retested | 19 |
| Failed | 1 |
| Blocked | 5 |
| Not executed | 6 |
| Not implemented | 1 |
| Bugs fixed | 18 (17 retested at run time) |
| Open issues | 9 |
| UX items approved and implemented | 14 |

The main journeys work on the audit build: browse, cart, cash checkout, tracking to delivery, cancellation, booking with quote and confirmation, reschedule, messages, reviews and notifications. This does not mean the site is free of bugs.

## Before the defense

1. Stop and start the site so the C# fixes load. Use Ctrl+F5 instead of F5.
2. Optional: choose occasions for products in the shop owner product form. Until then they come from the product name and description.
3. Show booking with the demo coordinator; other providers have no available times.
4. Show cash on delivery. Card payment needs Stripe test keys.
5. Start Ollama and try the assistant once. Live answers were not tested here.
6. Clean the demo data in OPEN-13.

## Not covered

Live AI answers, card payment, fingerprint sign in, admin approval in the browser, photographer and activity bookings, remember me, email change, screen reader use, tablet and real-GPU performance of the 3D page. The two booking providers other than the demo coordinator could not be booked.

## Reports

- [FUNCTIONAL-BUGS-REPORT.md](FUNCTIONAL-BUGS-REPORT.md)
- [UI-UX-REVIEW.md](UI-UX-REVIEW.md)
- [CUSTOMER-TEST-RESULTS.md](CUSTOMER-TEST-RESULTS.md)
- [SECURITY-AND-PERFORMANCE-REPORT.md](SECURITY-AND-PERFORMANCE-REPORT.md)
- [CHANGE-LOG.md](CHANGE-LOG.md)
