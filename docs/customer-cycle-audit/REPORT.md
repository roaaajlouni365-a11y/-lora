# Customer cycle report, 25 Dec 2026

Cycle: visit, homepage, 3D boutique, customer goal, sign-in, confirmation, tracking, completion, feedback.

All tests that write data ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was only read. No database changes or migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED |
|---|---|---|---|---|---|
| 24 | 19 | 3 | 0 | 1 | 1 |

## Expected and actual workflow

The diagram asks for sign-in after each choice, then continues the selected process. The code does this, with seven differences listed as D1 to D7 in `TEST-CASES.md`. The main ones: Gift Styling builds a package that goes to the cart, a visitor can fill the cart before signing in, and a booking is confirmed only after a price offer is accepted.

## Corrected diagram

```mermaid
flowchart TD
V["Visit ÉLORA"] --> F{"First visit?"}
F -- "Yes" --> X["3D boutique"]
F -- "No" --> H["Homepage, boutique at the top"]
X --> S["Explore or skip"]
H --> S
S --> G{"Customer goal"}
G --> P["Shop products"]
G --> K["Gift Styling: build a package"]
G --> B["Activity, photography or coordinator"]
G --> A["AI Assistant"]
A -- "recommended product" --> P
P --> C["Cart"]
K --> L1{"Logged in?"}
L1 -- "No" --> R1["Log in or register"] --> C
L1 -- "Yes" --> C
C --> L2{"Logged in?"}
L2 -- "No" --> R2["Log in or register"] --> O["Checkout"]
L2 -- "Yes" --> O
O --> OC["Order confirmation"]
B --> D["Booking details"] --> L3{"Logged in?"}
L3 -- "No" --> R3["Log in or register"] --> Q["Request sent"]
L3 -- "Yes" --> Q
Q --> PO["Price offer"] --> AC{"Accepted?"}
AC -- "Yes" --> BC["Booking confirmed"]
AC -- "No" --> Z["Rejected or cancelled"]
OC --> T["Track"]
BC --> T
T --> E["Completion"] --> FB["Feedback"]
T --> Z
```

## Bugs found and fixed

1. A visitor who filled a booking request lost the date, time and details after signing in. They are now kept in that browser tab for 30 minutes and shown again (`customer-coordinator-details.js`).
2. A task left at the sign-in page took the place of the next one, so the customer returned to the wrong page (`eventbox-core.js`).
3. "Message Coordinator" as a visitor ended on the homepage after sign-in. Private customer pages are now remembered (`AreaPagesController.cs`, `customer-login.js`).
4. The first homepage circle was empty when an activity had no photo (`home-sections.js`).

## Regression

- `tests/platform-cycle/cycle.cjs`: 145 passed, 0 failed, after the server changes.
- `tests/auth-cycle/auth.cjs` (new): 39 passed, 0 failed.
- Node suite without HTTP: 251 of 251.
- HTTP tests on the running site: 9 of 10. The one failure, `catalogue-media-http`, existed before this work. That site still ran the previous server code; the new code was tested on the temporary site.

## Remaining

- Not checked: live AI answers, 3D frame rate, card payment.

## Suggestions

All three were approved and done on 25 Dec 2026, then checked in the browser.

| # | Page | Problem | Suggestion |
|---|---|---|---|
| 1 | Booking request | A visitor learns about sign-in only after filling the form | The button reads "Sign in to send" for visitors, as the cart does |
| 2 | Gift recommendations | "Best Match" and "Alternative Pick" appear on the same product | Show one label |
| 3 | Gift recommendations | "JOD 10.00" here, "10.00 JOD" elsewhere | One format |

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| VIS-01 | First visit, then a later visit | Boutique first, homepage later | `/experience`, then `customer-home` | PASS | HTTP redirects |
| VIS-02 | Skip Experience | Discover section | Discover section shown | PASS | Browser |
| VIS-03 | Homepage links and photos | Every page opens, photos appear | Links open. The first circle was empty when an activity had no photo | FIXED & RETESTED | HTTP list, browser |
| VIS-04 | Visitor opens private pages | Asked to sign in | Asked to sign in | PASS | HTTP |
| GATE-01 | Cart, checkout, sign in | Checkout with the same cart | Same cart | PASS | Browser |
| GATE-02 | Cart and package, register | Same cart after registration | Cart, package and gift message kept | PASS | Browser |
| GATE-03 | Fill a booking request, send, sign in | Same request with the entered data | The data was lost; it is now restored and sent | FIXED & RETESTED | Browser, saved booking |
| GATE-04 | Build a package and register | Package in the cart | 2 items, 30.00 JOD, message kept | PASS | Browser |
| GATE-05 | Save a favourite and sign in | Saved, same page | Saved, homepage | PASS | Browser |
| GATE-06 | Leave one task, start another, sign in | Returns to the latest task | Returned to the old task; fixed | FIXED & RETESTED | Browser |
| GATE-07 | Wrong password, empty form, used e-mail | Clear message, task kept | Clear message, task kept | PASS | Browser |
| GATE-08 | Return address on another site or role | Ignored | 3 addresses checked, all ignored | PASS | Browser |
| GOAL-01 | Product to confirmation | Order saved | One order, 43.00 JOD, Pending | PASS | Browser, server state |
| GOAL-02 | Activity request | Booking Pending | Booking Pending | PASS | `cycle.cjs` |
| GOAL-03 | Photography request | Booking Pending | Booking Pending | PASS | Browser, `cycle.cjs` |
| GOAL-04 | Coordinator request | Booking Pending | Booking Pending | PASS | `cycle.cjs` |
| GOAL-05 | Package with one category, then two | Refused, then accepted | Button disabled, then added | PASS | Browser |
| GOAL-06 | Open an assistant recommendation | Product page | Product page | PASS | Browser, without the live model |
| GOAL-07 | Gift finder | Real products or a clear message | 2 real products, marked "not AI" | PASS | Browser |
| END-01 | Tracking, completion, feedback | Work for each role | 145 checks passed | PASS | `cycle.cjs` |
| END-02 | Double submit, back, refresh | No duplicate | One order and one booking after repeated clicks | PASS | Browser |
| END-03 | Arabic and phone width | Readable, no sideways scroll | Provider page and account pages at 390 px; homepage in Arabic at desktop width | PASS | Browser |
| AI-01 | Live model answers | Model answer | The model is not running on this computer | BLOCKED | Fallback only |
| GPU-01 | 3D frame rate | Smooth | Not measured, because of the graphics card risk | NOT TESTED | - |
