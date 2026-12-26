# Occasion cycle report, 25 Dec 2026

Cycle: homepage, shop by occasion, filtered products, product, cart, checkout, order confirmation.

All tests that write data ran on a temporary database that is deleted afterwards. `LammaEventBox_Dev` was only read. No database changes or migrations.

## Result

| Total | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 16 | 13 | 3 | 0 | 0 | 0 | 0 |

## Expected and actual workflow

The steps follow the diagram. Graduation and Wedding were missing and were added after approval, so the site now has every occasion in the diagram, plus Valentine's Day and Congratulations. The differences found before that are listed as D1 to D6 in `TEST-CASES.md`.

## Corrected diagram

This is how the site works today.

```mermaid
flowchart TD
H["Homepage"] --> S["Shop by Occasion"] --> O{"Select occasion"}
O --> B["Birthday"]
O --> A["Anniversary"]
O --> V["Valentine's Day"]
O --> C["Congratulations"]
O --> G1["Graduation"]
O --> W["Wedding"]
O --> X["Other special occasions"]
B --> F["Filtered products"]
A --> F
V --> F
C --> F
G1 --> F
W --> F
X --> F
F --> Q{"Any products?"}
Q -- "No" --> R["Message, clear filters"] --> F
Q -- "Yes" --> P["Product details"] --> K["Add to cart"] --> L{"Logged in?"}
L -- "No" --> G["Log in or register, cart is kept"] --> T["Checkout"]
L -- "Yes" --> T
T --> Z["Order confirmation"]
```

## Bugs found and fixed

All three are in `customer-category-shop.js`.

1. After visiting two occasions, the Back button could show the first occasion's products under the second one. For example, Birthday products appeared under Anniversary.
2. After an occasion, "Shop" in the menu still showed only that occasion's products, with nothing on the page to say so. It now shows all products. Going back from a product still keeps the occasion.
3. Arabic products that say "عيد الميلاد" appeared under Other, because only "عيد ميلاد" was recognised.

## Added after approval

Graduation and Wedding are on the homepage tiles, in the shop filter and in the shop owner's product form. Products without a chosen occasion are placed by their text, in English and Arabic. A graduation product is shown under both Graduation and Congratulations. The two pictures were cropped from pictures already in the project. The seven tiles fit in one row on wide screens, two rows between 961 and 1200 px, and a swipeable row below that.

Few products have these occasions today: 5 mention weddings and 1 mentions graduation.

The open occasion is shown above the products, such as "Birthday ×". Pressing it removes that occasion from the filter and the address. Checked with one and two occasions, an empty category, Arabic, phone width and dark mode.

## Regression

- Platform cycle: 145 of 145.
- Shopping cycle: 45 of 45.
- Node suite: 251 of 251.

## Modified files

- `Web/wwwroot/Customer/customer.js/customer-category-shop.js`
- `Web/wwwroot/Customer/customer.css/customer-marketplace-topbar.css`
- `Web/Areas/Customer/Views/Pages/customer-categories.cshtml` (file versions)
- `Web/Areas/Customer/Views/Pages/customer-home.cshtml`
- `Web/wwwroot/Customer/customer.css/home-sections.css`
- `Web/wwwroot/Share/home/occasion-graduation.jpg`, `occasion-wedding.jpg` (new)
- `Web/Areas/ShopOwner/Views/Pages/shopowner-add-product.cshtml`

## Suggestions that need approval

None. The label for the open occasion was approved and added.

## Test table

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| OCC-01 | Every homepage tile | Opens its own occasion | The first five links are correct. Birthday, Valentine and Congratulations opened by click, Anniversary by its address, Other through the filter panel | PASS | Browser |
| OCC-02 | Shop owner's chosen occasions | Used instead of the text | Correct | PASS | Browser |
| OCC-03 | Product without a choice | Read from its text | "عيد الميلاد" was missed; fixed | FIXED & RETESTED | Browser |
| OCC-04 | Product with several occasions | Under each one | Correct | PASS | Browser |
| OCC-05 | Occasion without products | Message and a way to clear | Correct | PASS | Browser |
| OCC-06 | Unknown occasion in the address | All products, no error | Correct | PASS | Browser |
| OCC-07 | Panel shows the occasion; reset | Checked; reset shows all | Correct | PASS | Browser |
| OCC-08 | Occasion with category or price | Both apply | Correct | PASS | Browser |
| OCC-09 | Graduation and Wedding occasions | As in the diagram | Added; tiles, filter, product form and Back work | PASS | Browser |
| NAV-01 | Open a product and go back | Same occasion | Correct, price filter kept too | PASS | Browser |
| NAV-02 | Another page, then Back | Same occasion | Showed another occasion's products; fixed | FIXED & RETESTED | Browser |
| NAV-03 | A second occasion from the homepage | The second only | Correct | PASS | Browser |
| NAV-04 | Occasion, then Shop | All products | Still filtered; fixed | FIXED & RETESTED | Browser |
| PRD-01 | Shop owner changes occasions | Saved and used | Saved, product moved to the new occasion | PASS | Browser |
| ORD-01 | Occasion to confirmation, visitor signs in | One order, right total | 23.00 JOD, cart empty afterwards | PASS | Browser |
| LNG-01 | Arabic and phone width | Same results, no sideways scrolling | Correct | PASS | Browser |
