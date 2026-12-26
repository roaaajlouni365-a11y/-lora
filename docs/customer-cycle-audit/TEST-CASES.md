# Customer cycle: test cases

Prepared from the supplied diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Visit, homepage, 3D boutique, explore or skip, discover, customer goal (six choices), sign-in check, continue, confirmation, tracking, completion, feedback.

## Differences between the diagram and the code

| # | Diagram | Code |
|---|---|---|
| D1 | Homepage, then the 3D boutique | The first visit opens the 3D boutique on its own page. Later visits open the homepage, where the boutique is the first section. |
| D2 | Gift Styling is a service request | Gift Styling is a package builder. The package goes to the cart and becomes an order. |
| D3 | Activity and photography have booking details; a coordinator has a service request | All three use the same booking request form. |
| D4 | A request goes from confirmation to tracking | The provider sends a price offer and the customer accepts it before the booking is confirmed. |
| D5 | Sign-in is checked after product selection | A visitor can fill the cart. Sign-in is needed at checkout, and the cart is kept. |
| D6 | No rejection or cancellation | Orders and bookings can be rejected or cancelled. |
| D7 | Recommendations return to the goal | Recommendations link directly to the product or service page. |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| VIS-01 | First visit to `/`, then a later visit | Boutique first, homepage later |
| VIS-02 | Skip Experience on the homepage | Goes to the Discover section |
| VIS-03 | Every homepage goal link as a visitor | Opens the right page |
| VIS-04 | Visitor opens private pages | Sent to sign in |
| GATE-01 | Visitor fills the cart, checks out, signs in | Checkout opens with the same cart |
| GATE-02 | Visitor does the same and registers instead | Checkout opens with the same cart |
| GATE-03 | Visitor fills a booking request, sends it, signs in | Returns to the same request with the entered data |
| GATE-04 | Visitor builds a gift package and signs in | The package is in the cart |
| GATE-05 | Visitor saves a favourite and signs in | Saved, back on the same page |
| GATE-06 | Visitor leaves one sign-in, starts another task, signs in | Returns to the latest task only |
| GATE-07 | Wrong password, empty registration, duplicate e-mail | Clear message, task kept |
| GATE-08 | Return address on another site | Ignored |
| GOAL-01 | Product: details, cart, checkout, confirmation | Order saved |
| GOAL-02 | Activity: request | Booking saved as Pending |
| GOAL-03 | Photography: request | Booking saved as Pending |
| GOAL-04 | Coordinator: request | Booking saved as Pending |
| GOAL-05 | Gift Styling: fewer than two categories, then a valid package | Refused, then in the cart |
| GOAL-06 | Assistant recommendation opens the product | Product page opens |
| GOAL-07 | Gift finder on the homepage | Real products or a clear message |
| END-01 | Tracking, completion and feedback for orders and bookings | Work for each role |
| END-02 | Double submit, back, forward and refresh | No duplicate |
| END-03 | Arabic and phone width on the pages of this cycle | Readable, no page-wide sideways scroll |
| AI-01 | Live model answers | Model answer |
| GPU-01 | 3D frame rate on the real graphics card | Smooth |
