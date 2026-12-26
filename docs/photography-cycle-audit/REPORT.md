# Photography cycle report, 25 Dec 2026

Cycle: browse photographers, profile and portfolio, package, date and time, request, photographer's answer, session, completion, feedback.

All tests that write data ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was only read. No migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 17 | 15 | 2 | 0 | 0 | 0 | 0 |

`tests/coordinator-cycle/coord.cjs` can now run as a photographer. It holds 47 checks, and all pass. The path was also clicked through in the browser on both sides, from the list to the review.

## Expected and actual workflow

Photographers use the same booking system as event coordinators. The site covers every step of the diagram, with the differences D1 to D7 in `TEST-CASES.md`. The main ones:

- Availability is checked before the request, and again at the request, the offer and the confirmation.
- "Accept Booking" is a price offer. The customer confirms by accepting it.
- "Suggest another time" opens the chat, and the customer resends the request with the new time.
- A rejected request is closed, so the customer sends a new one.

## Corrected diagram

This is how the site works today.

```mermaid
flowchart TD
A["Photography services"] --> B["Browse photographers"] --> C["Profile and portfolio"]
C --> D["Choose service (package)"] --> E["Choose a free date and time"] --> F["Event details"]
F --> L{"Logged in?"}
L -- "No" --> M["Log in, request is kept"] --> G["Submit request"]
L -- "Yes" --> G
G --> H["Photographer dashboard and notification"] --> I{"Can take the session?"}
I -- "No" --> J["Reject with a reason, request closed"] -. "new request" .-> E
I -- "Another time suits" --> K["Suggest it in the chat"] --> N["Customer resends with the new time"] --> H
I -- "Yes" --> O["Send price offer"] --> P{"Customer decision"}
P -- "Decline with a reason" --> Q["Request closed"]
P -- "Accept" --> R{"Time still free?"}
R -- "No" --> S["Message, choose another time"] --> N
R -- "Yes" --> T["Confirmed"] --> U["In progress (session)"] --> V["Completed"] --> W["Feedback"]
```

## Bugs found and fixed

All three appear when a service has no photo, for photographers, coordinators and activity providers.

1. Service cards on the public profile broke: the text was squeezed into the photo's place and the button stretched across the card.
2. The booking window showed a broken image.
3. The provider's own service list showed a broken image. It now shows the default picture.

## Data corrected later on 25 Dec 2026, with approval

- "party of birthday" had no length in minutes. It is now 540, the 9 hours already written in the service.
- "Engagement Event Photography" had no length and was booked as 1 hour. It is now 3 hours, as its description says.
- The photographer Rand, and the providers Yara and Amal, had no active subscription, so new bookings were closed. They are active until 24 Jan 2027. No payment was recorded.

## Regression

- Photographer: 47 of 47. Coordinator: 47 of 47.
- Platform cycle: 145 of 145. Gift Styling: 38 of 38. Shopping: 45 of 45.
- Node suite: 251 of 251.

## Modified files

- `Web/wwwroot/Customer/customer.js/customer-coordinator-details.js`
- `Web/wwwroot/Customer/customer.css/customer-coordinator-premium.css`
- `Web/Areas/Customer/Views/Pages/customer-coordinator-details.cshtml` (versions)
- `Web/wwwroot/EventCoordinator/coordinator.js/coordinator-app.js`
- `Web/Areas/Coordinator/Views/Pages/*.cshtml` (script version)
- `tests/coordinator-cycle/coord.cjs`
- For the approved suggestions: `eventbox-marketplace.js`, `customer-ui.js`, `customer-coordinators.js`, `customer-coordinator-messages.js`, `customer-bookings.js`, `customer-booking-details.js`, `customer-category-shop.js`, `customer-flower-catalogue.js`, `customer-category-products.js`, and the versions in their views

The site must be restarted from Visual Studio for these changes.

## Limits of this check

- To test completion, the time of a test session was moved to the past in the temporary database.
- The portfolio was saved through the page's own save function, not with the file picker.
- Real e-mail was not tested.

## Approved suggestions, applied on 25 Dec 2026

1. Photographers are called "photographer" instead of "coordinator" in the search box, service cards, profile, booking window, booking details and messages, in both languages. The word comes from one function, `providerText` in `eventbox-marketplace.js`.
2. Photographer profiles have a "Portfolio" tab beside Services. Other providers keep it inside "About".
3. Pending requests on the photographer's page have a "Suggest another time" button. It opens the chat with a sentence ready to complete and send. Nothing is sent automatically.
4. "1 hour" instead of "1 hours", and no empty hours line.

Also fixed while testing: a chat link that uses the provider's public number opened an empty conversation instead of the existing one.

Retest: English and Arabic, desktop and phone width, photographer and customer sides, and a coordinator's profile, which is unchanged. Every regression result above was run again after these changes and still passes.

Not changed: activity providers are still called "coordinator" in the same places, and so are a few server messages.

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| BRW-01 | Photography from the homepage and menu | Photographers only | The link lists photographers, the menu lists their services | PASS | Browser |
| BRW-02 | Profile and portfolio | Photos and videos shown, photo opens | Correct, filters work | PASS | Browser |
| BRW-03 | No portfolio or services | Clear message | Correct, seen on an activity provider, same page | PASS | Browser |
| PKG-01 | Photographer adds a package | Photography categories only, shown to customers | Correct; bugs 1 and 3 fixed | FIXED & RETESTED | Browser, `coord.cjs` |
| PKG-02 | One of several packages | Right price, duration and booking | Correct; bug 2 fixed | FIXED & RETESTED | Browser, `coord.cjs` |
| PKG-03 | Package paused after the page was opened | Refused | Refused | PASS | `coord.cjs` |
| AVL-01 | Booked, blocked and closed times | Not offered, refused | Correct | PASS | Browser, `coord.cjs` |
| AVL-02 | Long session near closing time | Only times that fit | 2.5 hours ends at 3:30 PM start, closing at 6 PM | PASS | Browser, `coord.cjs` |
| BKG-01 | Visitor books and signs in | Kept and sent once | Every field and the time kept, one request | PASS | Browser |
| BKG-02 | Photographer dashboard | Request and details shown | Correct | PASS | Browser |
| REJ-01 | Reject | Reason required, customer told | Correct | PASS | Browser, `coord.cjs` |
| ALT-01 | Another time in the chat, then resend | New time saved, old offer withdrawn | Correct | PASS | Browser, `coord.cjs` |
| ACC-01 | Offer and confirmation | Confirmed at the offered price | 90.00 JOD confirmed | PASS | Browser, `coord.cjs` |
| ACC-02 | Two customers, same time | One confirmed | One confirmed | PASS | `coord.cjs` |
| SRV-01 | Session, completion, feedback | In order, one review | Early completion refused, review waits for approval | PASS | Browser, `coord.cjs` |
| SEC-01 | Another customer or provider | Refused | Refused | PASS | `coord.cjs` |
| LNG-01 | Arabic and phone width | Readable, no sideways scrolling | Correct | PASS | Browser |
