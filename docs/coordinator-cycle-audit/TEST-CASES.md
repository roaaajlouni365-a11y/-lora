# Coordinator request cycle: test cases

Prepared from the supplied diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Browse coordinators, profile, select, requirements, date and budget, reference images, submit, coordinator dashboard, review, can provide (reject or proposal), customer decision (reject, modification, accept), confirm, preparation, in progress, completed, notify customer, feedback.

## Differences between the diagram and the code

| # | Diagram | Code |
|---|---|---|
| D1 | Select a coordinator | The customer selects a coordinator and one of their services. |
| D2 | Any date | Only dates and times the coordinator published. Checked again at offer and at acceptance. |
| D3 | Budget | No budget field. It is written in the requirements. |
| D4 | Upload images before submitting | No upload in the form. Images are sent in the chat. |
| D5 | Modification from the offer | Works through "Choose another date & resend request". The old offer is withdrawn. |
| D6 | Service Preparation, then In Progress | One step: Confirmed, then In Progress. |
| D7 | Not in the diagram | Either side can cancel before the service starts, with a reason. |
| D8 | Notify customer only at the end | Both sides are notified at every step. |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| BRW-01 | Coordinator list, search, no match | Correct results, clear empty message |
| BRW-02 | Suspended or unapproved coordinator | Not listed, cannot be booked |
| BRW-03 | Profile from the list | Right coordinator and services |
| REQ-01 | Visitor fills a request and signs in | Request is kept and sent once |
| REQ-02 | Requirements, date, guests, place | Coordinator sees all of it |
| REQ-03 | Past, closed day, closed hours, blocked date, blocked hours | Refused with a message |
| REQ-04 | Reference image | Arrives in the chat |
| DSH-01 | New request on the dashboard | Shown with a notification |
| DSH-02 | Coordinator reviews the request | Every detail readable |
| REJ-01 | Coordinator rejects | Reason required, customer told |
| REJ-02 | Coordinator rejects after sending an offer | Offer closed too |
| PRO-01 | Coordinator sends a proposal | Customer sees price and terms |
| PRO-02 | Coordinator tries to change what the customer wrote | Customer's words stay |
| DEC-01 | Customer accepts | Confirmed at the offered price |
| DEC-02 | Customer modifies | Old offer withdrawn, new one needed |
| DEC-03 | Customer rejects | Reason required, request closed |
| DEC-04 | Time taken or blocked after the offer | Acceptance refused, request still open |
| DEC-05 | Coordinator suspended after the offer | Acceptance refused |
| SRV-01 | Start, complete early, complete | In order; early completion refused |
| SRV-02 | Changes after closing | Refused |
| NTF-01 | Notification at every step | Right person, opens the right booking |
| FDB-01 | Feedback | After completion only, once |
| ACC-01 | Another customer or coordinator | Refused |
| LNG-01 | Arabic and phone width | Readable, no sideways scrolling |
