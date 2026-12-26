# Platform cycle report, 25 Dec 2026

Cycle: role, customer choice, order or booking request, provider or admin processing, customer updates, completion, feedback.

All tests that write data ran on temporary databases that were deleted afterwards. `LammaEventBox_Dev` was only read. No database changes or migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED |
|---|---|---|---|---|---|
| 57 | 45 | 8 | 0 | 2 | 2 |

- `tests/platform-cycle/cycle.cjs`: 145 checks passed, 0 failed.
- Node regression suite: 260 of 261 passed. The one failure, `catalogue-media-http` ("compact catalogue preserves product data"), existed before this work.

## Expected and actual workflow

Expected (diagram): Customer orders go to Admin. Service requests go to a Service Coordinator, photography to a Photographer. Then updates, completion, feedback.

Actual (code): an order goes to the **shop owner** of each item, and Admin oversees it and confirms cash. A request goes to an Event Coordinator account of type coordinator, photographer or activity provider. The provider sends a price offer, and the booking is confirmed only when the customer accepts. Orders and bookings can be rejected or cancelled. Reviews are public only after Admin approval.

The six differences, D1 to D6, are in `TEST-CASES.md`. The corrected diagram is `cycle-diagram.svg` (source `cycle-diagram.mmd`).

## Bugs found and fixed

1. Orders placed, changed or cancelled at the same moment could return error 500 (database deadlock). `OrderService.cs` now retries, then gives a clear message.
2. Shop owner could not find an order by the number the customer sees.
3. Shop owner saw only the street, without area and city.
4. Admin dashboard showed 0 customers and shop owners, because the user list arrived after the page was drawn.
5. Admin orders: internal id instead of the order number, wrong total and date, missing statuses in filters.
6. Admin order tracking always said "Order Not Found", and an update was kept only in the browser. It now reads and saves the real order. The "Estimated Delivery" field, which was never saved, was removed.
7. The shop selector in the admin status popup appeared outside the popup.
8. Admin bookings: internal id instead of the booking number, wrong time, missing statuses in filters.
9. Coordinators, photographers and activity providers always saw 0 reviews on their Reviews page, and 0 bookings and customers on their profile. The page never received the bookings (`PageDataKeys.cs`).
10. "Message" on a provider's booking opened an empty inbox. Same cause.
11. Shop owner messages did not receive the customer list needed to start a conversation. Found in the code; the conversation opens now. Sending from this page was not tested.
12. A dropped connection on order tracking showed the raw text "Failed to fetch".

## Remaining

- Not checked: live AI answers, card payment, real e-mail, loading state on a slow connection.
- "Start service" is allowed before the booking date.
- A cash order stays "Unpaid" after delivery until Admin confirms the cash. This is by design.
- `shopowner-bookings` reads coordinator bookings that its page does not receive. It is outside this cycle and was not tested.

## Suggestions that need approval

Items 1 and 2 were approved and done on 25 Dec 2026, and checked in the browser in both languages. Nothing else below was changed.

| # | Page | Problem and why it matters | Suggestion |
|---|---|---|---|
| 1 (done) | All pages in Arabic | Automatic translation gives wrong words. Admin menu: Reviews is "بريطاني". Provider reviews: "Average rating" is also wrong. It looks careless in a demo | Fixed Arabic text for menus and headings |
| 2 (done) | My Bookings (customer) | The list does not say that a price offer is waiting; it only shows "Pending". The customer may miss it | A small "Price offer: 80.00 JOD" label on the card |
| 3 | Owner and admin popups | At about 1024 px the side menu covers the left part of the popup | Put the popup above the menu |
| 4 | Owner, admin and provider tables | Status and Actions are cut or need sideways scrolling | Keep the Actions column visible |
| 5 | Order confirmation | Says "Order confirmed" while the order is Pending | "Order received" |
| 6 | Order status | Customer sees "Accepted", owner and admin see "Confirmed" | One word everywhere |
| 7 | Added-to-cart popup | The total includes delivery without saying so | Show a delivery line |
| 8 | Several pages | "JOD 20.00" and "20.00 JOD"; "1 hours", "1 reviews" | One format, correct singular |
| 9 | Products and bookings without a photo | Broken image icon in two popups | The icon already used elsewhere |
| 10 | Photographer pages | "Event Planning" and "coordinator" wording | Use the provider type |
| 11 | Session ended | "An active Customer session is required." | "Your session ended. Please sign in again." with a link |
| 12 | Booking history | The offer appears twice, as "Pending" and as "Price offer sent" | Show it once |
| 13 | Floating buttons | Cover text in the bottom corner | Leave space under the content |

## Business decisions

- Block "Start service" before the booking date?
- Replace the diagram in the presentation with the corrected one?

## Modified files

- Server: `Web/Services/OrderService.cs`, `Web/Controllers/PageDataKeys.cs`
- Shop owner: `shopowner-orders.js`, `shopowner-order-tracking.js`, `shopowner-order-details.js`, `shopowner-order-repository.js`
- Admin: `admin-pending-badges.js`, `admin-orders.js`, `admin-order-tracking.js`, `admin-bookings.js`, `admin-order-details.js`, `admin-booking-details.js`, `admin-dashboard.js`
- Customer: `customer-order-unified.js`, `customer-bookings.js`
- Shared: `eventbox-brand.js`, `eventbox-transactions.js`, `eventbox-popup-templates.js`
- Views that load these files, for the new `?v=`, plus `admin-orders.cshtml`, `admin-order-tracking.cshtml` and `admin-bookings.cshtml`
- Tests: `tests/platform-cycle/cycle.cjs`

## Test cases

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| ROLE-01 | Each role signs in and opens its home page | Page opens | As expected (6 checks) | PASS | HTTP test |
| ROLE-02 | Each role opens another role's page by URL | Refused or sent to sign in | As expected (1 check) | PASS | HTTP test |
| ROLE-03 | Signed-out visitor opens protected pages | Sent to sign in | As expected (5 checks) | PASS | HTTP test |
| ROLE-04 | Pending provider opens the workspace | Sent to the pending page | As expected (1 check) | PASS | HTTP test |
| ORD-01 | Customer places an order from two shops | One order, two shop parts, correct total | As expected (1 check) | PASS | HTTP test |
| ORD-02 | Each shop owner sees only their part | No items of the other shop | As expected (1 check) | PASS | HTTP test |
| ORD-03 | Admin sees the order | Same number and total | As expected (1 check) | PASS | HTTP test |
| ORD-04 | Notifications after ordering | Customer, both shops and admin | As expected (4 checks) | PASS | HTTP test |
| ORD-05 | Same checkout sent twice | One order | As expected (1 check) | PASS | HTTP test |
| ORD-06 | Empty cart, missing address, bad phone, zero quantity, changed price, too many items | Refused with a message, nothing saved | As expected (13 checks) | PASS | HTTP test |
| ORD-07 | Stock after ordering | Reduced once | As expected (1 check) | PASS | HTTP test |
| ORD-08 | Shop owner skips a step | Refused | As expected (1 check) | PASS | HTTP test |
| ORD-09 | Shop owner moves each step to Delivered | Customer and admin see each status | As expected (6 checks) | PASS | HTTP test |
| ORD-10 | Shop owner rejects without and with a reason | Refused, then saved; stock returns | As expected (3 checks) | PASS | HTTP test |
| ORD-11 | Customer cancels while Pending | Cancelled, stock returns | First run: server error 500 (database deadlock) when requests met. Now cancelled and stock returned | FIXED & RETESTED | HTTP test |
| ORD-12 | Customer cancels after Preparing | Refused | As expected (1 check) | PASS | HTTP test |
| ORD-13 | Another customer reads or cancels the order | Refused | As expected (3 checks) | PASS | HTTP test |
| ORD-14 | Another shop changes the order | Refused | As expected (1 check) | PASS | HTTP test |
| ORD-15 | Two customers buy the last item together | One order; the other gets a clear message | First run: one buyer got error 500. Now one order, and a clear message for the other | FIXED & RETESTED | HTTP test, also 8 orders at once for 5 pieces |
| ORD-16 | Same status sent twice at once | Changed once | First run: error 500. Now changed once | FIXED & RETESTED | HTTP test |
| ORD-17 | Admin confirms cash before and after delivery, twice | Refused, saved, not repeated | As expected (3 checks) | PASS | HTTP test |
| BKG-01 | Customer requests a coordinator, photographer and activity service | Pending; provider sees it | As expected (3 checks) | PASS | HTTP test |
| BKG-02 | Notifications after a request | Customer, provider and admin | As expected (9 checks) | PASS | HTTP test |
| BKG-03 | Past date, closed hours, too many guests | Refused with a message | As expected (6 checks) | PASS | HTTP test |
| BKG-04 | Same request twice | One booking | As expected (1 check) | PASS | HTTP test |
| BKG-05 | Provider sends an offer; bad price or no terms | Saved; bad input refused | As expected (7 checks) | PASS | HTTP test |
| BKG-06 | Customer accepts | Confirmed with the agreed price | As expected (3 checks) | PASS | HTTP test |
| BKG-07 | Customer declines without and with a reason | Refused, then cancelled | As expected (2 checks) | PASS | HTTP test |
| BKG-08 | Provider declines without and with a reason | Refused, then rejected | As expected (2 checks) | PASS | HTTP test |
| BKG-09 | Completing before the start time | Refused | As expected (3 checks) | PASS | HTTP test |
| BKG-10 | Start and complete after the start time | Customer and admin see Completed | As expected (3 checks) | PASS | HTTP test |
| BKG-11 | Another provider or customer changes the booking | Refused | As expected (3 checks) | PASS | HTTP test |
| BKG-12 | Two customers accept the same time together | One is confirmed | As expected (1 check) | PASS | HTTP test |
| BKG-13 | Same offer accepted twice at once | Confirmed once | As expected (1 check) | PASS | HTTP test |
| BKG-14 | Customer cancels a confirmed booking | Cancelled; provider told | As expected (1 check) | PASS | HTTP test |
| REV-01 | Review before completion | Refused | As expected (4 checks) | PASS | HTTP test |
| REV-02 | Review a delivered product and a completed booking | Pending, then public after admin approval | As expected (8 checks) | PASS | HTTP test |
| REV-03 | Same review twice, or rating 0 or 6 | Refused | As expected (6 checks) | PASS | HTTP test |
| REV-04 | Provider replies | Customer sees the reply | As expected (4 checks) | PASS | HTTP test |
| SES-01 | Save after the session ended | Asked to sign in; nothing saved | As expected (2 checks) | PASS | HTTP test |
| SES-02 | Save without the anti-forgery token | Refused | As expected (1 check) | PASS | HTTP test |
| UI-01 | Order from product page to tracking in the browser | Works | Product, cart, checkout, confirmation, My Orders and tracking work; a double click saved one order | PASS | Browser and database |
| UI-02 | Shop owner processes it in the browser | Works; customer page shows it | Search by order number found nothing and only the street was shown. Both work now; customer page shows the new status | FIXED & RETESTED | Browser |
| UI-03 | Booking request, offer, acceptance in the browser | Works | Double click saved one request; offer 80.00 JOD, accepted, started, completed, reviewed, approved | PASS | Browser and database |
| UI-04 | Reload, back and forward during checkout | No duplicate, no lost cart | Cart and form kept, no second order | PASS | Browser |
| UI-05 | Empty and loading states | Clear message | Clear messages for empty cart, favourites, conversations, unknown order and unknown booking | PASS | Browser |
| UI-06 | Assistant opens and answers | Answer or a clear unavailable message | Opens; lists the real orders; says smart search is unavailable while the model is off | PASS | Browser, model off |
| UI-07 | My Account shows the same records | Same status | 8 orders and 7 bookings, same as the database | PASS | Browser and database |
| REV-05 | Provider pages show the bookings and reviews | Reviews, profile, messages and dashboard show the real records | Reviews always showed 0 and Message opened an empty inbox. Now the real data is shown | FIXED & RETESTED | HTTP test and browser |
| UI-08 | Admin orders, order tracking and bookings pages | Right numbers, totals, filters; an update is saved | Counts were 0, totals and numbers wrong, tracking always "Order Not Found" and never saved. All correct now | FIXED & RETESTED | Browser and database |
| UI-09 | Provider presses Message on a booking | The conversation opens and the customer receives the message | Empty inbox before. Now the chat opens and the customer received the message | FIXED & RETESTED | Browser |
| UI-10 | Connection drops or session ends while cancelling | Clear message, nothing saved | Dropped connection showed the raw text "Failed to fetch". Now a clear message; ended session is refused; nothing saved | FIXED & RETESTED | Browser |
| UI-11 | Changed pages in Arabic, dark mode and at phone width | Readable, no page-wide sideways scroll | Tracking, bookings, provider reviews and messages at 375 px in Arabic: no sideways scroll. Admin orders in Arabic. Admin orders, tracking and provider reviews in dark mode. Some Arabic words are wrong, see suggestions | PASS | Browser |
| UI-12 | Loading state on a slow connection | Loading message | The loading text exists in the code but was not watched on a slow connection | NOT TESTED | - |
| AI-01 | Assistant answers with the local AI model | Model answer | The model is off; it was not started because the laptop has graphics driver blue screens | BLOCKED | - |
| PAY-01 | Card payment | Paid through Stripe test mode | No Stripe test keys on the isolated site | BLOCKED | - |
| MAIL-01 | Real e-mail delivery | Message arrives | No real messages were sent, on purpose | NOT TESTED | - |
