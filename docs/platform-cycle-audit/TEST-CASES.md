# Platform cycle: test cases

Prepared from the supplied workflow diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Role, customer choice (shopping / assistant / services / account), order or booking request, provider or admin
processing, customer updates, completion, customer feedback.

## Differences between the diagram and the code

| # | Diagram | Code |
|---|---|---|
| D1 | No Shop Owner | `AppRoles` has Customer, ShopOwner, EventCoordinator and Admin. The shop owner processes each shop's part of an order. |
| D2 | Photographer is a role | Photographer and Activity Provider are `ProviderType` values of an EventCoordinator account, with the same pages. |
| D3 | Orders go to Admin | Orders go to the shop owners of the items. Admin sees all orders, can change them, and confirms cash collection. |
| D4 | A request goes straight to management | Coordinator sends a price offer and the customer accepts or declines it. |
| D5 | No rejection or cancellation | Orders and bookings can be rejected or cancelled, with a reason. |
| D6 | No approval step | Admin approves providers before they can work. Reviews are moderated before they are public. |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| ROLE-01 | Each role signs in and opens its home page | Page opens |
| ROLE-02 | Each role opens another role's page by URL | Refused or sent to sign in |
| ROLE-03 | Signed-out visitor opens protected pages | Sent to sign in |
| ROLE-04 | Pending provider opens the workspace | Sent to the pending page |
| ORD-01 | Customer places an order from two shops | One order, two shop parts, correct total |
| ORD-02 | Each shop owner sees only their part | No items of the other shop |
| ORD-03 | Admin sees the order | Same number and total |
| ORD-04 | Notifications after ordering | Customer, both shops and admin |
| ORD-05 | Same checkout sent twice | One order |
| ORD-06 | Empty cart, missing address, bad phone, zero quantity, changed price, too many items | Refused with a message, nothing saved |
| ORD-07 | Stock after ordering | Reduced once |
| ORD-08 | Shop owner skips a step | Refused |
| ORD-09 | Shop owner moves each step to Delivered | Customer and admin see each status |
| ORD-10 | Shop owner rejects without and with a reason | Refused, then saved; stock returns |
| ORD-11 | Customer cancels while Pending | Cancelled, stock returns |
| ORD-12 | Customer cancels after Preparing | Refused |
| ORD-13 | Another customer reads or cancels the order | Refused |
| ORD-14 | Another shop changes the order | Refused |
| ORD-15 | Two customers buy the last item together | One order; the other gets a clear message |
| ORD-16 | Same status sent twice at once | Changed once |
| ORD-17 | Admin confirms cash before and after delivery, twice | Refused, saved, not repeated |
| BKG-01 | Customer requests a coordinator, photographer and activity service | Pending; provider sees it |
| BKG-02 | Notifications after a request | Customer, provider and admin |
| BKG-03 | Past date, closed hours, too many guests | Refused with a message |
| BKG-04 | Same request twice | One booking |
| BKG-05 | Provider sends an offer; bad price or no terms | Saved; bad input refused |
| BKG-06 | Customer accepts | Confirmed with the agreed price |
| BKG-07 | Customer declines without and with a reason | Refused, then cancelled |
| BKG-08 | Provider declines without and with a reason | Refused, then rejected |
| BKG-09 | Completing before the start time | Refused |
| BKG-10 | Start and complete after the start time | Customer and admin see Completed |
| BKG-11 | Another provider or customer changes the booking | Refused |
| BKG-12 | Two customers accept the same time together | One is confirmed |
| BKG-13 | Same offer accepted twice at once | Confirmed once |
| BKG-14 | Customer cancels a confirmed booking | Cancelled; provider told |
| REV-01 | Review before completion | Refused |
| REV-02 | Review a delivered product and a completed booking | Pending, then public after admin approval |
| REV-03 | Same review twice, or rating 0 or 6 | Refused |
| REV-04 | Provider replies | Customer sees the reply |
| SES-01 | Save after the session ended | Asked to sign in; nothing saved |
| SES-02 | Save without the anti-forgery token | Refused |
| UI-01 | Order from product page to tracking in the browser | Works |
| UI-02 | Shop owner processes it in the browser | Works; customer page shows it |
| UI-03 | Booking request, offer, acceptance in the browser | Works |
| UI-04 | Reload, back and forward during checkout | No duplicate, no lost cart |
| UI-05 | Empty and loading states | Clear message |
| UI-06 | Assistant opens and answers | Answer or a clear unavailable message |
| UI-07 | My Account shows the same records | Same status |
| REV-05 | Provider pages show the bookings and reviews | Reviews, profile, messages and dashboard show the real records |
| UI-08 | Admin orders, order tracking and bookings pages | Right numbers, totals, filters; an update is saved |
| UI-09 | Provider presses Message on a booking | The conversation opens and the customer receives the message |
| UI-10 | Connection drops or session ends while cancelling | Clear message, nothing saved |
| UI-11 | Changed pages in Arabic, dark mode and at phone width | Readable, no page-wide sideways scroll |
| UI-12 | Loading state on a slow connection | Loading message |
| AI-01 | Assistant answers with the local AI model | Model answer |
| PAY-01 | Card payment | Paid through Stripe test mode |
| MAIL-01 | Real e-mail delivery | Message arrives |
