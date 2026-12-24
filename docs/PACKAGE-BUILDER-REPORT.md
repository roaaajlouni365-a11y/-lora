# Build Your Package — 13 December 2026

Replaced the Ready Packages template chooser with a customer-built package on the existing URL. Customers choose one product per category (Cake, Flowers, Chocolate, Gifts), review/change/remove selections, add an optional gift message and see an item subtotal. At least two categories are required to form a package. Items use actual catalogue images, prices and available product variants. No products or prices were seeded or mocked in the live page.

## Changed

- `Web/Areas/Customer/Views/Pages/customer-ready-packages.cshtml`: compact builder, category tabs, real product selection, sticky summary and accessible option dialog. Existing budget planner remains in an optional disclosure.
- `Web/wwwroot/Customer/customer.js/customer-package-builder.js`: selection state, search, incremental Show More, available metadata filters, explicit required variant selection, current-price totals, sign-in return state and grouped atomic cart save through the original APIs.
- `Web/wwwroot/Customer/customer.css/customer-package-builder.css`: scoped layout, responsive/RTL/theme support and bounded summary on desktop.
- `Web/Areas/Customer/Views/Pages/customer-categories.cshtml` and `customer-marketplace-topbar.css`: visible Build Your Package link in Shop.
- `Web/wwwroot/js/eventbox-brand.js`: renamed Shop submenu entry and Arabic label. Customer asset references refreshed.
- `tests/package-builder.test.cjs`: six targeted tests.

## Preserved business rules

Product visibility, approved/active shop checks, stock, required variants and server-side cart validation remain. Package parts share the existing `packageId`, `packageName` and `packagePart` metadata. No fabricated color choices or unverified customization promises are shown; color/style filters appear only when that metadata exists. A saved selection cannot override current product/variant prices. The add control locks during processing. Success requires the original atomic `saveCart` acknowledgement; the UI never reports success for a failed save.

No backend, database schema, authentication, checkout, payment or fulfillment changes. No commit/push/branch changes.

## Verification

- Build passed: zero errors, three existing warnings.
- 209 Node tests passed, zero failures/skips; `PACKAGE-BUILDER-TESTS.txt`.
- JavaScript syntax validation passed.
- Real browser catalogue: Vintage Raspberry Cake (20 JOD) + Blush Pink & White Rose Bouquet (22 JOD) = 42 JOD. Removing the cake reduced the subtotal to 22 and disabled package addition. Choosing Chocolate Berry Drip Cake (25 JOD) updated the subtotal to 47 JOD.
- Changing categories, searching (including empty state), selecting products, removing selections and Show More (6 → 12) verified. Reload preserved the two selections and gift message.
- Guest Add Package opened the existing login page; returning preserved the package. No account was logged into and no cart/order/payment was submitted against a real account.
- Shop's visible builder link opened the new builder on the retained ready-packages URL. Navbar/menu labels updated.
- Arabic RTL, English LTR, light/dark themes and mobile 390px verified. No mobile document overflow. Desktop summary scrolls within its available height on short screens.
- Variant availability, explicit choice, fresh prices, invalid/stale selections, visibility/approval/stock boundaries and all four product categories were tested using isolated unit fixtures. A live variant dialog was not exercised because the chosen real browser products did not have variants; no real catalogue data was modified to manufacture one.

Authenticated package saving was retained and inspected against the existing server cart path, but was not submitted in browser testing. Browser previews used real existing product data; isolated unit fixtures were used only in the test suite.
