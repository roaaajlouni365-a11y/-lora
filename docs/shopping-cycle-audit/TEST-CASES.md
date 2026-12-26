# Shopping cycle: test cases

Prepared from the supplied diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Shop, browse, search and filter, product details, quantity and options, availability, cart, continue shopping or checkout, delivery information, order summary, payment method, order validation, order, confirmation, processing, tracking, delivery, completion, review.

## Differences between the diagram and the code

| # | Diagram | Code |
|---|---|---|
| D1 | Admin processes the order | Each shop processes its own part. The admin can also change the status, and confirms the cash payment. |
| D2 | No sign-in step | Browsing and the cart are open to visitors. Checkout needs a customer account. |
| D3 | Search is a step after browsing | Search, filters and sorting are on the browsing page. Search is optional. |
| D4 | Availability is checked once, before the cart | It is checked on the product page, in the cart and again when the order is saved. |
| D5 | Delivery, then "Completed Order" | "Delivered" is the last status. There is no separate completed step. |
| D6 | No rejection or cancellation | A shop can reject, and the customer can cancel before preparation. Stock is returned. |
| D7 | An invalid order returns to checkout | The customer stays on checkout with a message; the cart and the typed details are kept. |
| D8 | Review ends the cycle | A review is public only after the admin approves it. |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| SHP-01 | Search by name, no match, special characters | Right results, or a clear empty message |
| SHP-02 | Category, price and occasion filters, reset | Only matching products; reset shows all |
| SHP-03 | Sort by price | Right order; unavailable products last |
| SHP-04 | Minimum above maximum, letters in the price | Clear message or ignored, never a broken list |
| SHP-05 | Open a product and go back | Search and filters are kept and visible |
| PRD-01 | Product details | Name, price, stock and shop match the database |
| PRD-02 | Quantity 0, negative, above stock, decimal | Kept between 1 and the stock |
| PRD-03 | Product with options | An option is required; its own price and stock are used |
| PRD-04 | Unavailable product or option | Cannot be added; way back to the shop |
| PRD-05 | Unknown or hidden product address | Clear message and a link to the shop |
| CRT-01 | Add, change, remove, clear | Totals always match |
| CRT-02 | Price or name changed in the request | Database values are used |
| CRT-03 | Quantity above stock, two options over the product stock | Refused, cart unchanged |
| CRT-04 | Stock ends while the product is in the cart | Marked unavailable, checkout closed, can be removed |
| CRT-05 | Continue shopping | Returns to the shop with the cart kept |
| CHK-01 | Missing or wrong delivery details | Clear message at the field, nothing saved |
| CHK-02 | Order summary | Same items and total as the cart |
| CHK-03 | Payment method | Cash works; card is closed when not configured |
| CHK-04 | Price changes while checkout is open | Refused with a message, nothing saved |
| CHK-05 | Stock ends while checkout is open | Refused with a message, nothing saved |
| CHK-06 | A product is added in another tab while checkout is open | It is not lost |
| CHK-07 | Order button pressed repeatedly | One order |
| CHK-08 | Real card payment | Paid on the Stripe page |
| ORD-01 | Order with an option | Right price; product and option stock reduced |
| ORD-02 | Reject or cancel an order with an option | Both stocks returned |
| ORD-03 | Confirmation page, and reload | Right number, items and total; no second order |
| ORD-04 | Shop and admin processing | Statuses in order; skipping refused |
| ORD-05 | Tracking page at each status | Shows the current status |
| ORD-06 | Delivery and cash payment | Delivered, then Paid |
| REV-01 | Review before and after delivery | Refused before, allowed after, once |
| REV-02 | Review becomes public | Only after approval |
