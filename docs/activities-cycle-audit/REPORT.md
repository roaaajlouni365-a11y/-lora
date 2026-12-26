# Activities & Experiences cycle report, 25 Dec 2026

Cycle: browse activities, details, date and time, participants, availability, review, submit, confirmation, My Bookings, attend, completion, feedback.

All tests that write data ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was only read. No migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 20 | 18 | 2 | 0 | 0 | 0 | 0 |

`tests/coordinator-cycle/coord.cjs URL DB activity` runs the whole path as an activity provider. It now holds 56 checks, and all pass.

## Expected and actual workflow

Activity providers use the same booking system as coordinators and photographers. The site covers every step of the diagram, with the differences D1 to D7 in `TEST-CASES.md`. The main ones:

- Availability is checked before the participants are entered: only free times are offered. The server checks the time and the participants again at submission.
- Submission does not confirm the booking. The provider sends a price offer, and the customer's acceptance confirms it.
- Each time belongs to one booking. Two different customers cannot join the same session.

## Corrected diagram

This is how the site works today.

```mermaid
flowchart TD
A["Activities & Experiences"] --> B["Browse activities"] --> C["Provider profile and activity details"]
C --> D["Choose a free date and time"] --> E["Participants and details"] --> F["Review"]
F --> L{"Logged in?"}
L -- "No" --> M["Log in, request is kept"] --> G["Submit request"]
L -- "Yes" --> G
G --> R{"Time free and participants within the limit?"}
R -- "No" --> D
R -- "Yes" --> P["Pending, shown in My Bookings"] --> Q{"Provider's answer"}
Q -- "Reject with a reason" --> X["Request closed"]
Q -- "Price offer" --> S{"Customer decision"}
S -- "Request changes" --> D
S -- "Decline" --> X
S -- "Accept" --> T["Confirmed"] --> U["In progress (attend)"] --> V["Completed"] --> W["Feedback"]
```

## Bugs found and fixed

1. **Some activities were listed under Venues or Photography.** The services pages chose the group from words in the name, so "Halloween Mask Workshop" went to Venues because of "hall". An activity or workshop is now always listed under Activities, and a photography service always under Photography. "hall" is matched only as a whole word. The rule is in one place, `serviceGroup` in `eventbox-marketplace.js`.
2. **The server accepted a booking with no number of participants.** The form always asks for it, but a request sent without it was saved. The server now refuses it.

## Regression

- Activity, coordinator and photographer: 56 of 56 each.
- Platform cycle: 145 of 145. Gift Styling: 38 of 38. Shopping: 45 of 45.
- Node suite: 252 of 252. `catalogue-sections.test.cjs` was updated to load the new rule.

## Modified files

- `Web/wwwroot/js/eventbox-marketplace.js`
- `Web/wwwroot/Customer/customer.js/customer-category-shop.js`
- `Web/wwwroot/Customer/customer.js/customer-category-products.js`
- `Web/Services/Sync/CoordinationSync.cs`
- `Web/Areas/Customer/Views/Pages/customer-categories.cshtml`, `customer-category-products.cshtml` (versions)
- `tests/coordinator-cycle/coord.cjs`, `tests/catalogue-sections.test.cjs`, `tests/service-group.test.cjs` (new)

The site must be restarted from Visual Studio for these changes. No database changes.

## Limits of this check

- To test completion, the time of a test booking was moved to the past in the temporary database.
- Offer, acceptance and completion were sent through the API. Their buttons are the same ones clicked for coordinators and photographers in the earlier cycles.
- Real e-mail was not tested.

## Suggestions

Approved, applied and checked in the browser in English, and in Arabic at phone width:

1. Activity providers are called "activity provider" instead of "coordinator".
2. "Participants" is used instead of "guests" for activities.
3. The details window of an activity shows its price, duration and participant limit, and its button opens that activity.

Not applied: shared sessions, where several customers join one workshop until it is full. This is a new feature and is better left until after the defense.

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| BRW-01 | Activities from the homepage | Activities listed | Correct after BRW-02 | PASS | Browser |
| BRW-02 | Name contains a word of another category | Listed under Activities | Was under Venues, now under Activities | FIXED & RETESTED | Browser, `service-group.test.cjs` |
| BRW-03 | Directory and profile | Activity providers only | Correct | PASS | Browser |
| DET-01 | Activity details | Price, duration, limit, inclusions | All shown on the activity page | PASS | Browser |
| DET-02 | Provider adds an activity | Activity categories only | Saved from the form, other types refused | PASS | Browser, `coord.cjs` |
| AVL-01 | Booked, blocked, closed, past | Not offered, refused | A booking at 12:00 removed every time that overlaps it; the rest refused | PASS | Browser, `coord.cjs` |
| AVL-02 | Longer than the time left | Not offered, refused | Last start 4:00 PM for 2 hours, closing at 6 PM | PASS | Browser, `coord.cjs` |
| PAR-01 | 1, limit, above, 0, negative, fraction, empty | 1 up to the limit | Empty was accepted by the server, now refused | FIXED & RETESTED | Browser, `coord.cjs` |
| PAR-02 | Limit lowered meanwhile | Refused | Refused | PASS | `coord.cjs` |
| REV-01 | Review and going back | Details kept | Correct | PASS | Browser |
| SUB-01 | Visitor submits and signs in | Kept, sent once | Every field and the time kept | PASS | Browser |
| SUB-02 | Double submission | One request | One request | PASS | Browser, `coord.cjs` |
| CNF-01 | Offer and confirmation | Confirmed at the offered price | 90.00 JOD | PASS | API, browser |
| CNF-02 | Two customers, same time | One confirmed | One confirmed | PASS | `coord.cjs` |
| MYB-01 | My Bookings | Status, date, participants | Status and date in the list, participants in the details | PASS | Browser |
| ATT-01 | Start and completion | In order | Early completion refused | PASS | `coord.cjs` |
| FDB-01 | Feedback | After completion, once | Correct | PASS | Browser, `coord.cjs` |
| CAN-01 | Cancel or reject | Reason required, other side told | Correct | PASS | `coord.cjs` |
| SEC-01 | Another customer or provider | Refused | Refused | PASS | `coord.cjs` |
| LNG-01 | Arabic and phone width | Readable, no sideways scrolling | Correct | PASS | Browser |
