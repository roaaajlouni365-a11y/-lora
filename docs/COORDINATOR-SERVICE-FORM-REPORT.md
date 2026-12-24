# Coordinator service form update

Implemented Add/Edit fields, nine coordinator-only event categories, included-service checkboxes, optional duration and guest capacity, editable profile-city default, starting-price validation and Active/Inactive selection. Legacy categories are retained as an existing-only select option when editing; global categories are unchanged.

Storage: startingPrice, maxGuestCapacity and includedServices use existing CoordinatorService.ClientJson; no schema changes or migrations. DurationMinutes and City use existing columns and are projected from authoritative values. Starting price is informational; existing Custom quote/booking pricing remains unchanged. Existing fixed-price records retain their priceType and price. Guest capacity is distinct from booking concurrency; existing maxBookings metadata survives edits.

Modified runtime files:
- Web/Areas/Coordinator/Views/Pages/coordinator-services.cshtml
- Web/wwwroot/EventCoordinator/coordinator.js/coordinator-app.js
- Web/wwwroot/EventCoordinator/coordinator.css/coordinator-service-form.css (new)
- Web/wwwroot/js/eventbox-marketplace.js
- Web/Services/Sync/CoordinationSync.cs
- Web/Areas/Customer/Views/Pages/customer-coordinator-details.cshtml
- Web/wwwroot/Customer/customer.js/customer-coordinator-details.js
- Web/wwwroot/Customer/customer.css/customer-service-facts.css (new)
- tests/coordinator-service-form.test.cjs (new)

Verified:
- .NET build passed; clean rebuild reports 3 pre-existing warnings.
- JavaScript syntax checks passed.
- 222 automated Node tests passed, 0 failed. Three new isolated repository tests exercise metadata round-trip/edit/status preservation, legacy data preservation, foreign-provider rejection. These are in-memory tests, not SQL integration tests.
- Browser navigation correctly required coordinator login. No authenticated coordinator session was available.

NOT VERIFIED: authenticated SQL-backed add/edit/reload, uploading images, responsive/RTL/dark modal appearance, new-field customer display from a saved service, full customer booking/confirmation lifecycle. No production service or booking records were changed for testing.

Manual completion:
1. Sign in as an approved coordinator; open Services > Add Service. Confirm profile city and nine categories. Attempt blank required fields, negative price, fractional guest count, out-of-range duration; expect validation.
2. Create a disposable inactive service with price, 2.5 hours, capacity, city, image and two included services. Reopen/edit after a reload; confirm all values persist. Change checkbox selections and status; reload again. Confirm legacy services keep their original category and concurrency limit.
3. Activate the disposable service. In a separate customer session open its coordinator profile. Confirm starting price, city, duration, capacity and selected included services.
4. Publish a valid coordinator availability slot; request a booking as customer. Confirm the existing quote-based flow remains unchanged and progress Pending > Confirmed > In Progress > Completed.
5. Check Add/Edit on desktop and mobile in English/LTR, Arabic/RTL and dark mode; ensure keyboard focus and scroll reach all fields and Save/Cancel.

No Git commit, push, branch switch or migration performed.
