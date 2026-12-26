# Coordinator request cycle report, 25 Dec 2026

Cycle: browse coordinators, request, proposal, customer decision, service, completion, feedback.

All tests that write data ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was not changed. No migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 24 | 18 | 6 | 0 | 0 | 0 | 0 |

The automated test holds 40 checks, and all of them pass. The main path was also clicked through in the browser, from the coordinator list to the review, on both the customer and the coordinator side.

## Expected and actual workflow

The site follows the diagram closely. The differences are listed as D1 to D8 in `TEST-CASES.md`. The main ones: budget is written in the requirements, reference images are sent in the chat, and preparation is part of the Confirmed status.

## Corrected diagram

This is how the site works today.

```mermaid
flowchart TD
A["Browse coordinators"] --> B["Coordinator profile"] --> C["Choose service, date and time"]
C --> D["Guests, place, requirements and budget"] --> L{"Logged in?"}
L -- "No" --> M["Log in, request is kept"] --> E["Submit request"]
L -- "Yes" --> E
E --> F["Coordinator dashboard and notification"] --> G["Review request"]
E -. "reference images in the chat" .-> G
G --> H{"Can provide the service?"}
H -- "No" --> I["Reject with a reason"]
H -- "Yes" --> J["Send price offer"] --> K{"Customer decision"}
K -- "Decline with a reason" --> N["Request closed"]
K -- "Resend with changes" --> G
K -- "Accept" --> O{"Time still free?"}
O -- "No" --> P["Message, choose another time"] --> G
O -- "Yes" --> Q["Confirmed"] --> R["In progress"] --> S["Completed"] --> T["Customer notified"] --> U["Feedback"]
```

## Bugs found and fixed

1. The coordinator's account could overwrite what the customer wrote: requirements, guests, place and date. The site's own buttons did not do this on purpose, but an old open page could. The server now keeps the customer's details.
2. After a request was rejected or cancelled, its price offer still said "Offered". It now says "Closed".
3. A price offer appeared twice in the status history on the customer's booking page.
4. On phones, the coordinator's bookings page was wider than the screen and the details window was cut off.
5. A long link in the requirements stretched the coordinator's table and pushed the action buttons out of view.
6. The same request sent twice in one message to the server was saved twice. The booking form does not do this.

## Regression

- Coordinator cycle: 40 of 40.
- Platform cycle: 145 of 145.
- Gift Styling: 38 of 38.
- Shopping cycle: 45 of 45.
- Node suite: 251 of 251.

Gift Styling and shopping ran after the server fixes and before the last two style fixes, which only affect coordinator pages.

## Modified files

- `Web/Services/Sync/CoordinationSync.cs`
- `Web/wwwroot/Customer/customer.js/customer-booking-details.js`
- `Web/Areas/Customer/Views/Pages/customer-booking-details.cshtml` (script version)
- `Web/wwwroot/EventCoordinator/coordinator.css/coordinator-refresh.css`
- `Web/Areas/Coordinator/Views/Pages/*.cshtml` (style version)
- `tests/coordinator-cycle/coord.cjs` (new)

The site must be restarted from Visual Studio for these changes.

## Limits of this check

- To test completion, the start time of a test booking was moved to the past in the temporary database.
- Declining an offer was tested through the server, not by clicking.
- Real e-mail was not tested.

## Suggestions

All were approved and applied on 25 Dec 2026, then checked in the browser:

1. The request form says that reference images can be sent in the chat.
2. A "Request changes" button beside the offer opens the existing resend form.
3. After sending, the new request's details page opens.
4. The coordinator can cancel a confirmed booking. A reason is required and the customer sees it.
5. "Booking details updated" is hidden in both histories, for old bookings too.

Found while testing and fixed: resending a request with the same date was recorded as "selected a new available date". It now says the details were changed (`Web/Services/Sync/CoordinationSync.cs`).

Regression after these changes: coordinator 47/47, photographer 47/47, gift 38/38, shop 45/45, platform 145/145, Node 251/251.

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| BRW-01 | List, search, no match | Correct, clear empty message | Correct | PASS | Browser |
| BRW-02 | Suspended coordinator | Not listed, cannot be booked | Marked suspended, which the list page hides; request refused | PASS | `coord.cjs`, code |
| BRW-03 | Profile from the list | Right coordinator and services | Correct | PASS | Browser |
| REQ-01 | Visitor signs in | Request kept, sent once | Every field and the time kept | PASS | Browser |
| REQ-02 | Requirements, date, guests, place | Coordinator sees all | Correct; bug 6 fixed | FIXED & RETESTED | Browser, `coord.cjs` |
| REQ-03 | Unavailable times | Refused with a message | 7 cases refused | PASS | `coord.cjs` |
| REQ-04 | Reference image | Arrives in the chat | Fixed in the Gift Styling cycle | PASS | `gift.cjs` |
| DSH-01 | New request on the dashboard | Shown with a notification | Correct | PASS | Browser |
| DSH-02 | Coordinator reviews | Every detail readable | Bug 5 fixed | FIXED & RETESTED | Browser |
| REJ-01 | Coordinator rejects | Reason required, customer told | Correct | PASS | Browser, `coord.cjs` |
| REJ-02 | Reject after an offer | Offer closed too | Bug 2 fixed | FIXED & RETESTED | Browser, `coord.cjs` |
| PRO-01 | Proposal | Customer sees price and terms | 280.00 JOD with terms; bug 3 fixed | FIXED & RETESTED | Browser, `coord.cjs` |
| PRO-02 | Coordinator changes the customer's words | They stay | Bug 1 fixed | FIXED & RETESTED | `coord.cjs` |
| DEC-01 | Accept | Confirmed at the offered price | Correct | PASS | Browser, `coord.cjs` |
| DEC-02 | Modify | Old offer withdrawn | Correct | PASS | `coord.cjs` |
| DEC-03 | Reject | Reason required, closed | Correct | PASS | `coord.cjs` |
| DEC-04 | Time lost after the offer | Refused, request open | Correct in both cases | PASS | `coord.cjs` |
| DEC-05 | Coordinator suspended after the offer | Refused | Refused, but the message speaks about the subscription | PASS | `coord.cjs` |
| SRV-01 | Start, complete early, complete | In order | Early completion refused | PASS | Browser, `coord.cjs` |
| SRV-02 | Changes after closing | Refused | Refused | PASS | `coord.cjs` |
| NTF-01 | Notifications | Right person, right booking | Correct; opened from both sides | PASS | Browser, `coord.cjs` |
| FDB-01 | Feedback | After completion, once | Correct | PASS | Browser, `coord.cjs` |
| ACC-01 | Another customer or coordinator | Refused | Refused | PASS | `coord.cjs` |
| LNG-01 | Arabic and phone width | No sideways scrolling | Bug 4 fixed | FIXED & RETESTED | Browser |
