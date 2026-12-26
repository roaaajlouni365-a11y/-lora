# Occasion cycle: test cases

Prepared from the supplied diagram before any fix. Results are in `REPORT.md`.
All writes run on a temporary database, never on `LammaEventBox_Dev`.

## Cycle

Homepage, shop by occasion, select an occasion, filtered products, product details, cart, checkout, order confirmation.

## Differences between the diagram and the code

| # | Diagram | Code |
|---|---|---|
| D1 | Graduation, Birthday, Wedding, Anniversary, Other | Birthday, Anniversary, Valentine's Day, Congratulations, Other |
| D2 | Graduation is an occasion | Products that mention graduation are under Congratulations |
| D3 | Wedding is an occasion | There is no wedding tile or filter |
| D4 | One way to the filtered products | The occasion filter is also in the shop's filter panel, where several can be chosen |
| D5 | Not shown | The shop owner can choose occasions for a product. Without a choice, they are read from its name and description |
| D6 | Checkout follows the cart | Checkout needs a customer account; the cart is kept through sign-in |

## Cases

| ID | Scenario | Expected result |
|---|---|---|
| OCC-01 | Every homepage tile | Opens the shop with its own occasion |
| OCC-02 | Shop owner's chosen occasions | Used instead of the text |
| OCC-03 | Product without a choice | Read from its English or Arabic text; otherwise Other |
| OCC-04 | Product with several occasions | Appears under each one |
| OCC-05 | Occasion without products | Clear message and a way to clear the filter |
| OCC-06 | Unknown or changed occasion in the address | All products, no error |
| OCC-07 | The panel shows the active occasion; reset | Checked; reset shows all products |
| OCC-08 | Occasion with category, search or price | Both conditions apply |
| OCC-09 | Graduation and Wedding occasions | Available, as in the diagram |
| NAV-01 | Open a product and go back | Same occasion |
| NAV-02 | Open another page from the menu and press Back | Same occasion |
| NAV-03 | One occasion, then the homepage, then another | The second occasion only |
| NAV-04 | Occasion, then Shop from the menu | All products |
| PRD-01 | Shop owner saves and changes occasions | Saved and used in the shop |
| ORD-01 | Occasion to order confirmation as a visitor who signs in | One order with the right total |
| LNG-01 | Arabic and phone width | Same results, no sideways scrolling |
