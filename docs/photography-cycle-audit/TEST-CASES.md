# Photography cycle: test cases

Prepared from the supplied diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Photography services, browse photographers, profile and portfolio, select photographer, select package, date and time, event details, submit, photographer dashboard, review availability, accept or reject or suggest another time, customer confirmation, confirmed, session, completion, feedback.

## Differences between the diagram and the code

Photographers use the same booking system as event coordinators.

| # | Diagram | Code |
|---|---|---|
| D1 | Photographer reviews availability after the request | Checked before it: the customer sees only free times. The server checks again at request, offer and acceptance. |
| D2 | Accept Booking | The photographer sends a final price and terms. This is the acceptance. |
| D3 | Customer Confirmation | The customer accepts the price offer, which confirms the booking. |
| D4 | Suggest Alternative | No button at the time of the audit (added later, see `REPORT.md`). The photographer writes in the chat, and the customer resends the request with another time. |
| D5 | Reject, then choose another date | A rejected request is closed. The customer sends a new one. |
| D6 | Photography Package | Called a service. It has a price, duration, capacity and photos. |
| D7 | Photography Session | Shown as In Progress. |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| BRW-01 | Photography from the homepage and menu | Photographers only |
| BRW-02 | Profile and portfolio | Photos and videos shown, photo opens |
| BRW-03 | Photographer without a portfolio or services | Clear message |
| PKG-01 | Photographer adds a package | Photography categories only, shown to customers |
| PKG-02 | Customer picks one of several packages | Right price, duration and booking |
| PKG-03 | Package paused after the page was opened | Request refused |
| AVL-01 | Booked, blocked and closed times | Not offered, refused by the server |
| AVL-02 | Long session near closing time | Only times that fit are offered |
| BKG-01 | Visitor books and signs in | Request kept and sent once |
| BKG-02 | Photographer dashboard | Request and details shown |
| REJ-01 | Reject | Reason required, customer told, can request again |
| ALT-01 | Suggest another time in the chat, customer resends | New time saved, old offer withdrawn |
| ACC-01 | Offer and customer confirmation | Confirmed at the offered price |
| ACC-02 | Two customers, same time | One confirmed |
| SRV-01 | Session, completion, feedback | In order, one review |
| SEC-01 | Another customer or provider | Refused |
| LNG-01 | Arabic and phone width | Readable, no sideways scrolling |
