# Gift Styling cycle report, 25 Dec 2026

Cycle: Gift Styling, from choosing a gift or service to delivery and feedback.

All tests that write data ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was only read. No database changes or migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 20 | 19 | 1 | 0 | 0 | 0 | 0 |

The automated test holds 38 checks for these cases, and all of them pass.

## Expected and actual workflow

The diagram shows one request with a proposal. The site has two separate routes: the Gift Styling page builds a package that is bought directly, and a coordinator request receives a price offer. The differences are listed as D1 to D8 in `TEST-CASES.md`.

## Corrected diagram

This is how the site works today.

```mermaid
flowchart TD
S["Gift Styling need"] --> R{"Route"}
R -- "Ready products" --> A1["Build your package: cake, flowers, chocolate, gifts"]
A1 -. "optional" .-> A2["Budget helper: occasion and budget"] -.-> A1
A1 --> A3{"Two categories or more?"}
A3 -- "No" --> A1
A3 -- "Yes" --> A4["Gift message and review"] --> A5["Log in, cart, checkout"] --> A6["Shop prepares the gift"] --> A7["Delivery"] --> F["Feedback"]
R -- "Custom request" --> B1["Choose coordinator service, date and time"] --> B2["Requirements: occasion, budget, colors, packaging"] --> B3["Review and submit"] --> B4["Coordinator reviews"]
B2 -. "reference images in the chat" .-> B4
B4 --> B5["Price offer"] --> B6{"Customer decision"}
B6 -- "Decline with a reason" --> B7["Request closed"]
B6 -- "Resend with changes" --> B4
B6 -- "Accept" --> B8["Confirmed"] --> B9["In progress"] --> B10["Completed"] --> F
```

## Bugs found and fixed

All of them concern reference images in the chat.

1. The server read only the first 4,000 letters of an attachment, which is about 3 KB. Ordinary photos were therefore refused with "Invalid attachment content". This affected the coordinator chat and the shop chat. Files up to 1 MB now arrive complete.
2. A picture without text was refused in the coordinator chat, although the page allows it. It is now accepted, as in the shop chat. An empty message is still refused.
3. The coordinator chat accepted any file renamed to an image. Images, text files and PDF are now checked by their content, as in the shop chat.

## Regression

- Gift Styling: 38 of 38.
- Platform cycle: 145 of 145.
- Shopping cycle: 45 of 45.
- Node suite: 251 of 251.

## Modified files

- `Web/Services/Sync/SyncCore.cs`
- `Web/Services/Sync/MessagingSync.cs`
- `Web/Services/Sync/CoordinationSync.cs`
- `tests/gift-styling-cycle/gift.cjs` (new)

The site must be restarted from Visual Studio for these changes.

## Limits of this check

- The budget helper, accepting and declining an offer, and the shop's side of the order were tested through the server, not by clicking.
- Arabic and phone width were checked on the Gift Styling page, not on the coordinator request pages.
- Card payment and real e-mail were not tested.

## Suggestions

Approved and applied on 25 Dec 2026, then checked in the browser:

1. The request form says that reference images can be sent in the chat.
2. A "Request changes" button beside the offer opens the existing resend form. The date and details can both be changed.
3. Gift Styling links to the event coordinators: "Want something custom? Ask a coordinator".

Still needs approval:

4. Separate fields for occasion, budget and colors. This is a larger change and is better left until after the defense.
5. Replace the presentation diagram with the corrected one above.

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| GFT-01 | Gift Styling links on the homepage | Package page | Three links point to it; one opened by click | PASS | Browser |
| GFT-02 | Choose, change and remove | Total correct | 10, 20, then 10 JOD | PASS | Browser |
| GFT-03 | One category only | Refused with a hint | Button disabled, hint shown | PASS | Browser |
| GFT-04 | Refresh | Choices and message kept | Kept | PASS | Browser |
| GFT-05 | Visitor adds and signs in | In the cart once | Two products, once each | PASS | Browser |
| GFT-06 | Product sells out | Message, nothing added | Correct | PASS | `gift.cjs` |
| GFT-07 | Double click on Add package | One package | One package, as a visitor | PASS | Browser |
| GFT-08 | Checkout and confirmation | One order, message kept | 23.00 JOD, message shown | PASS | Browser, `gift.cjs` |
| GFT-09 | Shop sees package and message | On the order | Received by the shop | PASS | `gift.cjs`, code |
| GFT-10 | Deliver, then feedback | Delivered, review saved | Correct | PASS | `gift.cjs` |
| BUD-01 | Budget low, normal, high | Message or plan in budget | Correct | PASS | `gift.cjs` |
| REQ-01 | Requirements in a request | Saved, coordinator sees all | Correct | PASS | `gift.cjs` |
| REQ-02 | Very long requirements | Not lost silently | 2,500 letters kept | PASS | `gift.cjs` |
| REQ-03 | Reference image, wrong type or size | Arrives; bad file refused | Three bugs above, fixed | FIXED & RETESTED | Browser, `gift.cjs` |
| PRO-01 | Coordinator sends an offer | Price and terms shown | 60.00 JOD with terms | PASS | Browser, `gift.cjs` |
| PRO-02 | Changes, then a new offer | Old offer refused, new accepted | Correct | PASS | Browser, `gift.cjs` |
| PRO-03 | Reject | Reason required, closed | Correct | PASS | `gift.cjs` |
| PRO-04 | Accept, start, complete, feedback | Each step saved, review once | Correct | PASS | `gift.cjs` |
| ACC-01 | Another customer or provider | Refused | Refused | PASS | `gift.cjs` |
| LNG-01 | Arabic and phone width | No sideways scrolling | Correct on the Gift Styling page | PASS | Browser |
