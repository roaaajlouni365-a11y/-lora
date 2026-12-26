# Security and performance report

Audit build of the working tree on `http://localhost:5052` (Development, startup jobs skipped, database `LammaEventBox_Dev`), Chrome driven by scripts, 24-25 Dec 2026. The user's own site on 5050 was frozen in the Visual Studio debugger for most of the audit, so it was not used for the results below. Defensive checks only, on local test accounts.

## Confirmed and fixed

- BUG-001 stored script injection, customer to shop owner (Critical).
- BUG-002 stored HTML in the customer's own pages.
- BUG-004 and BUG-005 booking data and working hours trusted from the browser.
- BUG-015 review without a purchase.
- BUG-016 message attachment type not checked.

## Checks that passed

- Another customer's order, booking or data cannot be read or changed; customer accounts cannot use shop or admin APIs.
- Requests without the anti-forgery token get 400. Cookies are HttpOnly and SameSite=Lax. Lockout after 5 wrong passwords is configured (read from the code, not triggered).
- Forged price and status values are ignored. Password reset links work once; the reply is the same for unknown emails.
- Page state contained no secrets and no other customer's data.

## Remaining risks

| Risk | Level | Recommendation (needs approval) |
|---|---|---|
| No Content-Security-Policy | Medium | nosniff, SAMEORIGIN framing and Referrer-Policy were added on 25 Dec 2026. CSP later, because pages use inline scripts |
| Public provider data includes business phone and email | Low | Subscription dates and password onboarding status were removed on 25 Dec 2026. Remove contact fields the pages do not need |
| Password rules are only 8 characters on the server; the page asks for more | Low | Same rules on both sides |
| Card order cancelled during an open Stripe session (code reading) | Medium | Expire the session on cancel, add a refund step |
| `customer-orders.js` still has unescaped output but no page loads it | Low | Delete it or escape it |

This was not a penetration test. Admin pages and production hosting were not tested.

## Measurements (local machine)

| Item | Result |
|---|---|
| Static-data pages, first byte | 7-30 ms |
| Homepage, first byte / loaded | 585 ms / 1089 ms, 79 requests, about 1.15 MB |
| Shop, first byte | 470-920 ms |
| Feedback page, first byte | 1843 ms |
| Order confirmation, first call | 3441 ms |
| `/Customer/api/state` | 12.6 MB, mostly images stored inside the data |
| AI tools with the model off | 3.3-4.5 s, spent before falling back |
| 3D page start | 1.7 s with software rendering |
| Homepage script memory after the mobile 3D run | 271 MB, single sample |

## Performance recommendations (need approval)

1. Return image addresses instead of embedded images in `/api/state`.
2. Shorten the wait before the AI fallback when the model is not running.
3. Find out why the feedback and first confirmation loads are slow (not diagnosed).

## Demo note

Under the Visual Studio debugger the whole site stops when the assistant is used and Ollama is off, because the debugger pauses on the connection exception. Use Ctrl+F5, or start Ollama first. Without the debugger the fallback works.
