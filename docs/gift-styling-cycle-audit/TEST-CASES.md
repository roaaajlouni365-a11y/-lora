# Gift Styling cycle: test cases

Prepared from the supplied diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Gift Styling, select gift or service, occasion, budget, preferences, colors and packaging, reference images, additional requirements, review, submit, provider reviews, proposal, customer decision (reject, request changes, accept), confirm, prepare, delivery or handover, completed, feedback.

## Differences between the diagram and the code

The site has two routes. **A** is the page called Gift Styling: the customer builds a package of shop products and buys it. **B** is a request to a coordinator, with a price offer.

| # | Diagram | Code |
|---|---|---|
| D1 | One Gift Styling request | Gift Styling (A) is a package that goes to the cart and becomes an order. It has no provider review or proposal. |
| D2 | Provider prepares a proposal | Exists only in B. |
| D3 | Select occasion | A has an occasion field in the budget helper only. In B it is written in the requirements. |
| D4 | Specify budget | A has a budget helper that suggests products. In B it is written in the requirements. |
| D5 | Colors and packaging | A has color and style filters and shop options, when a product has them. There is no packaging choice. In B it is written in the requirements. |
| D6 | Upload reference images | No upload in either form. In B images can be sent in the chat with the coordinator. |
| D7 | Request changes | No button. In B the customer resends the request with new details, or uses the chat, and the coordinator sends a new offer. |
| D8 | Prepare gift, delivery or handover | A has every order step. B has In Progress and Completed. |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| GFT-01 | Every Gift Styling link on the homepage | Opens the package page |
| GFT-02 | Choose, change and remove products | Total always correct |
| GFT-03 | One category only | Refused with a hint |
| GFT-04 | Gift message and choices after a refresh | Kept |
| GFT-05 | Visitor adds the package and signs in | Package in the cart once |
| GFT-06 | A chosen product sells out before adding | Clear message, nothing added |
| GFT-07 | Double click on Add package | One package |
| GFT-08 | Package to checkout and confirmation | One order, right total, gift message kept |
| GFT-09 | Shop sees the package and the gift message | Shown on the order |
| GFT-10 | Shop prepares and delivers, then feedback | Delivered, review saved |
| BUD-01 | Budget helper: too low, normal, too high | Message, plan within budget, message |
| REQ-01 | Request with occasion, budget, colors in the requirements | Saved; coordinator sees it all |
| REQ-02 | Requirements over the limit | Not lost silently |
| REQ-03 | Reference image in the chat; wrong file type or size | Image arrives; bad file refused with a message |
| PRO-01 | Coordinator sends an offer | Customer sees price and terms |
| PRO-02 | Customer asks for changes, new offer | Old offer cannot be accepted, new one can |
| PRO-03 | Reject | Reason required, request closed, no more offers |
| PRO-04 | Accept, start, complete, feedback | Each step saved, review once |
| ACC-01 | Another customer or provider touches the request | Refused |
| LNG-01 | Arabic and phone width | Readable, no sideways scrolling |
