# Check Availability modal verification

Implemented a two-step booking modal scoped to the public coordinator page. Step one uses calendar, genuine available start/end times, and the selected service summary. Step two collects guest count, venue and optional requirements with the selection summary. Back preserves the fields; Continue requires an available date/time. No migrations or API route changes were made.

Guest count is checked by the client transaction and server sync handler. Server validation also requires the actual service duration. Existing server availability, blocked intervals, capacity and overlap checks remain in place. Legacy callers without guestCount remain supported.

## Verified

- .NET build: succeeded, 0 errors, 3 existing warnings.
- JavaScript syntax: both modified runtime scripts passed.
- Offline automated regression tests: 196 passed, 0 failed, including 3 guest capacity tests (valid capacity, invalid/over capacity, legacy compatibility).
- Logs: artifacts/wizard-build2.log and artifacts/wizard-offline-final.txt.

## Blocked / not passed

Browser verification and HTTP regression checks could not complete: SQL Server (MSSQLSERVER) is stopped. App startup fails connecting to LammaEventBox_Dev on localhost before listening on port 5050. Starting the service was attempted but denied by Windows service permissions. HTTP failures were connection refused, not passed tests. No booking was created in the marketplace. Full browser, Arabic/RTL, dark mode, mobile and real database booking/overlap tests remain unverified for this change.

## Remaining verification

1. Start SQL Server (MSSQLSERVER) using Windows Services with administrator permissions; do not run migrations.
2. From Web run `dotnet run --no-build --launch-profile http`.
3. Open an existing active coordinator service and Check Availability.
4. Verify three desktop columns, disabled past/unavailable dates, Continue disabled until selection, and end time matching service duration.
5. Continue, enter venue and guest count, then Back and Continue; confirm selections persist. Check above-capacity and non-integer guest counts are rejected.
6. Check the modal at 390px width, Arabic/RTL and dark mode. Restore preferences afterward.
7. Use an isolated booking fixture to submit a request and verify server rejection of invalid duration, blocked intervals and overlapping bookings under the existing capacity rules.
8. With the app running, rerun `node --test tests/*.test.cjs`.

Runtime files changed: customer-coordinator-details.js, customer-coordinator-premium.css, eventbox-transactions.js, CoordinationSync.cs. Added tests/booking-guest-capacity.test.cjs. Existing unrelated working changes were retained. No commit or push performed.
