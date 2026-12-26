# Shopping cycle report, 25 Dec 2026

Cycle: shop, search and filter, product, options, cart, checkout, order, processing, tracking, delivery, review.

All tests that write data ran on temporary databases that are deleted afterwards. `LammaEventBox_Dev` was only read. No database changes or migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED |
|---|---|---|---|---|---|
| 31 | 26 | 4 | 0 | 1 | 0 |

`tests/shopping-cycle/shop.cjs` makes 45 checks for this cycle; all pass.

## Expected and actual workflow

The code follows the diagram, with eight differences listed as D1 to D8 in `TEST-CASES.md`. The main ones: each shop processes its own part of the order, not only the admin; checkout needs a customer account; "Delivered" is the last status; an order can be rejected or cancelled.

## Corrected diagram

```mermaid
flowchart TD
S["Shop"] --> B["Browse products"]
B -. "optional" .-> F["Search and filter"] --> D["Product details"]
B --> D
D --> Q["Select quantity and options"] --> A{"Available?"}
A -- "No" --> N["Choose another product"] --> B
A -- "Yes" --> C["Add to cart"] --> K["Shopping cart"] --> W{"Continue shopping?"}
W -- "Yes" --> B
W -- "No" --> L{"Logged in?"}
L -- "No" --> R["Log in or register, cart is kept"] --> H["Checkout"]
L -- "Yes" --> H
H --> I["Delivery information, order summary, payment method"] --> V{"Order valid?"}
V -- "No, message shown" --> H
V -- "Yes" --> O["Create order"] --> OC["Order confirmation"]
OC --> P["Each shop processes its part, admin supervises"]
P --> T["Order tracking"]
T -- "Rejected or cancelled" --> X["Stock returned"]
T --> Y["Delivered, order complete"] --> G["Customer review"] --> M["Admin approves, review is public"]
```

## Bugs found and fixed

1. A product added in another tab while checkout was open was deleted from the cart by the order. Only the ordered products now leave the cart (`OrderService.cs`).
2. When a price changed during checkout, the page kept the old price, so every new attempt was refused. The summary now shows the current prices and the customer can order. The price and stock messages also have Arabic text (`customer-checkout.js`).
3. Letters in the maximum price emptied the shop, and a minimum above the maximum cleared the filters without updating the list. Both are now handled (`customer-category-shop.js`).
4. After returning from a product through "Marketplace", a price or occasion filter could stay active while the filter panel showed the default values. The panel now shows the active filters (`customer-category-shop.js`).

## Regression

- Platform cycle: 145 of 145.
- Node suite: 251 of 251.
- HTTP tests: 9 of 10. The failure is the older `catalogue-media-http` one. These tests use the development site, which still runs the previous server code.

## Remaining issues

- Real card payment was not tested, because card payment is not configured.
- Checkout, confirmation, tracking and the shop's order page do not show the chosen product option, such as a colour. This does not affect anyone today: no product has options, and the shop pages have no way to add them.

## Modified files

- `Web/Services/OrderService.cs`
- `Web/wwwroot/Customer/customer.js/customer-checkout.js`, `customer-category-shop.js`, `customer-order-unified.js`
- `Web/wwwroot/Customer/customer.css/customer-marketplace-topbar.css`, `customer-order-unified.css`
- `Web/Areas/Customer/Views/Pages/customer-checkout.cshtml`, `customer-categories.cshtml`, `customer-order-tracking.cshtml` (file versions), `customer-order-confirmation.cshtml` (title)
- `tests/shopping-cycle/shop.cjs` (new)

## Suggestions

All four were approved and done on 25 Dec 2026, then checked in the browser in both languages. After them, `shop.cjs`, `cycle.cjs` and the Node suite were run again and pass.

1. Order tracking on a computer: the page scrolls sideways, because the row of buttons under the order is pushed 294 pixels to the side. Proposal: remove that margin. The buttons will then start at the left edge of the card.
2. Shop: sorting (price, rating, newest) works in the code but the menu is hidden. Proposal: show it beside the search field.
3. Order confirmation: the title says "ORDER CONFIRMED" while the status is Pending. Proposal: "ORDER RECEIVED".
4. Order tracking: "Delivery method: Not provided" appears on every normal order. Proposal: hide the row when it is empty.

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| SHP-01 | Search: name, no match, special characters | Right results or a clear message | Correct | PASS | Browser |
| SHP-02 | Category, price and occasion filters, reset | Only matching products | Correct | PASS | Browser |
| SHP-03 | Sort by price | Right order, unavailable last | Correct; the menu was hidden and is now shown | PASS | Browser |
| SHP-04 | Minimum above maximum, letters | Message or ignored | The list became empty or out of step; fixed | FIXED & RETESTED | Browser |
| SHP-05 | Open a product and go back | Filters kept and visible | Kept, but the panel could show default values; fixed | FIXED & RETESTED | Browser |
| PRD-01 | Product details | Match the database | Match | PASS | `shop.cjs`, browser |
| PRD-02 | Quantity 0, negative, decimal, above stock | Between 1 and the stock | Corrected automatically | PASS | Browser |
| PRD-03 | Product with options | Option required, own price and stock | Correct | PASS | `shop.cjs`, browser |
| PRD-04 | Unavailable product or option | Cannot be added | Refused; closed option cannot be chosen | PASS | `shop.cjs`, browser |
| PRD-05 | Unknown or hidden product | Message and link to the shop | Correct | PASS | `shop.cjs`, browser |
| CRT-01 | Add, change, remove, clear | Totals match | Match | PASS | `shop.cjs` |
| CRT-02 | Changed price or name in the request | Database values used | Database values used | PASS | `shop.cjs` |
| CRT-03 | Quantity above stock | Refused, cart unchanged | Refused | PASS | `shop.cjs` |
| CRT-04 | Stock ends while in the cart | Marked unavailable, checkout closed | Correct | PASS | `shop.cjs`, browser |
| CRT-05 | Continue shopping | Shop opens, cart kept | Correct | PASS | Browser |
| CHK-01 | Missing or wrong delivery details | Message at the field, nothing saved | Correct | PASS | `shop.cjs`, browser |
| CHK-02 | Order summary | Same as the cart | Same: 37.00 JOD | PASS | Browser |
| CHK-03 | Payment method | Cash works, card closed | Correct | PASS | `shop.cjs`, browser |
| CHK-04 | Price changes during checkout | Refused with a message, can continue | Refused, but could never continue; fixed | FIXED & RETESTED | `shop.cjs`, browser |
| CHK-05 | Stock ends during checkout | Refused, nothing saved | Refused | PASS | `shop.cjs` |
| CHK-06 | Product added in another tab | Not lost | It was lost; fixed | FIXED & RETESTED | `shop.cjs` |
| CHK-07 | Order button pressed repeatedly | One order | One order | PASS | `shop.cjs`, browser |
| CHK-08 | Real card payment | Paid on the Stripe page | Card payment is not configured | BLOCKED | - |
| ORD-01 | Order with an option | Right price, both stocks reduced | Correct | PASS | `shop.cjs` |
| ORD-02 | Reject or cancel | Both stocks returned | Returned | PASS | `shop.cjs` |
| ORD-03 | Confirmation, and reload | Right details, no second order | Correct | PASS | Browser |
| ORD-04 | Shop and admin processing | In order, skipping refused | Correct | PASS | `shop.cjs`, `cycle.cjs` |
| ORD-05 | Tracking | Current status shown | Correct for the customer at each status; page seen at Pending and Delivered | PASS | `shop.cjs`, browser |
| ORD-06 | Delivery and cash payment | Delivered, then Paid | Correct | PASS | `cycle.cjs` |
| REV-01 | Review before and after delivery | Refused, then allowed once | Correct | PASS | `shop.cjs`, browser |
| REV-02 | Review becomes public | Only after approval | Correct | PASS | `shop.cjs` |
