# Shop / Services split — 13 December 2026

- Shop keeps the existing `customer-categories.html` URL and displays physical products only: Gifts, Cakes, Chocolate and Flowers.
- New `customer-services.html` reuses the same Razor catalogue and assets, displaying Events, Photography, Venues and Activities only. No duplicate design or mock listings.
- Shared customer navbar now has Shop and Services & Experiences, with separate category menus, active-page states and Arabic labels. Existing menu, account, cart and mobile controls remain.
- Legacy service-category links under categories/category-products redirect to services, preserving query parameters.
- Existing product cart/variant flows and service coordinator/booking entry remain. Search and cumulative Show More stay in place. Services filters use available service categories instead of product pricing/occasions. Preference keys are separated by section.

## Files

- `Web/Areas/Customer/Controllers/PagesController.cs`: compatibility redirects.
- `Web/Areas/Customer/Views/Pages/customer-categories.cshtml`: shared mode and conditional categories.
- `Web/Areas/Customer/Views/Pages/customer-services.cshtml`: shared-view entry.
- `Web/Areas/Customer/Views/Shared/_CustomerNavbar.cshtml`: both section links.
- `Web/wwwroot/Customer/customer.js/customer-category-shop.js`: isolated datasets, categories, search and filters.
- `Web/wwwroot/js/eventbox-brand.js`: shared navigation and Arabic labels.
- `Web/wwwroot/Customer/customer.css/customer-marketplace-topbar.css`: five categories per section, original styling.
- Customer page references refreshed for shared navbar asset caching.
- `tests/catalogue-sections.test.cjs`: five separation and route tests.

## Verified

- Build succeeded, zero errors, three pre-existing warnings.
- 203 Node tests passed, zero failures/skips (`CATALOGUE-SPLIT-TESTS.txt`). Both changed JavaScript files passed syntax checks.
- Browser: real current catalogue has 33 shop products and one published service. Each section's All is isolated. Shop Show More displayed 12 then 24; Flowers filtering returned only flower products.
- Browser: service search empty state, service category filters, Photography empty state, All restoration, and service detail panel linking to the existing coordinator profile.
- Browser: English/Arabic, LTR/RTL, mobile 390px (no document overflow), mobile navigation, and dark/light switching. Desktop navigation has no overlap with logo/actions.
- Tests: visible/approved record boundaries, four service classifications, shared page rendering and legacy redirects preserving query parameters.

No booking/order was submitted, payment made or database record altered during this change. Full authenticated checkout/booking submission was not repeated; those workflows were retained. No commit, push, merge or branch change.
