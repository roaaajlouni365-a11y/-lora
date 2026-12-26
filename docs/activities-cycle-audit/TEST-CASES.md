# Activities & Experiences cycle: test cases

Prepared from the supplied diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Activities & Experiences, browse activities, activity details, date and time, participants, check availability, available?, review booking, submit, booking confirmation, My Bookings, attend, completed experience, feedback.

## Differences between the diagram and the code

Activity providers use the same booking system as event coordinators and photographers.

| # | Diagram | Code |
|---|---|---|
| D1 | Availability is checked after date, time and participants | Only free times are offered, so it is checked first. The time and the number of participants are checked again on the server at submission. |
| D2 | Not available, back to date and time | The customer stays in the form with a message and picks another time. |
| D3 | Booking Confirmation follows submission | Submission creates a Pending request. The provider sends a price offer and the customer accepts it. Then it is Confirmed. |
| D4 | Review Booking is its own step | The second step of the form shows the service, date and time beside the details. |
| D5 | Several customers may attend one activity | Each time belongs to one booking. The number of participants is the size of that customer's group. |
| D6 | Attend Activity | Shown as In Progress. |
| D7 | No login in the diagram | Login is required to submit. The request is kept during login. |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| BRW-01 | Activities from the homepage and menu | Activities only, and every activity |
| BRW-02 | An activity whose name contains a word of another category | Still listed under Activities |
| BRW-03 | Activity provider directory and profile | Activity providers only |
| DET-01 | Activity details | Price, duration, participant limit and inclusions |
| DET-02 | Provider adds an activity | Activity categories and inclusions only |
| AVL-01 | Booked, blocked, closed and past times | Not offered, refused by the server |
| AVL-02 | Activity longer than the time left in the day | Not offered, refused |
| PAR-01 | Participants: 1, the limit, above it, 0, negative, fraction, empty | Only 1 up to the limit accepted |
| PAR-02 | Limit lowered after the page was opened | Refused by the server |
| REV-01 | Review before submission | Service, date and time shown, details kept when going back |
| SUB-01 | Visitor submits and signs in | Request kept and sent once |
| SUB-02 | Double submission | One request |
| CNF-01 | Offer and confirmation | Confirmed at the offered price |
| CNF-02 | Two customers, same time | One confirmed |
| MYB-01 | My Bookings | Status, date and participants shown |
| ATT-01 | Start and completion | In order, not completed before the date |
| FDB-01 | Feedback | Only after completion, once |
| CAN-01 | Cancellation by customer or provider | Reason required, other side told |
| SEC-01 | Another customer or provider | Refused |
| LNG-01 | Arabic and phone width | Readable, no sideways scrolling |
