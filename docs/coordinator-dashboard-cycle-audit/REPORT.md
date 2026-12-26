# Coordinator dashboard cycle: audit report

Date: 26 December 2026. Tested on an isolated site with a temporary database. The customer's side was audited earlier in `docs/coordinator-cycle-audit/REPORT.md`.

## Workflow

Expected (diagram): Login → Dashboard → New Requests, Active Services, Completed Services, Profile and Availability.
New request → details → accept or reject → proposal → customer response (approved, or changes and a new proposal) → start → progress → complete → notify → completed services.

Actual: the same order, and the server refuses to skip a step. Differences:

| Diagram | Site |
|---|---|
| Accept Request, then Prepare Proposal | One step: sending a price offer accepts the request |
| Approved? Yes / Changes Required | The customer can also decline the offer with a reason, which closes the request |
| Update Progress | The status "In Progress" only. There are no progress notes. Coordinator and customer can write in the chat |
| Notify Customer at the end | The customer is notified at every step |
| Active and Completed Services from the dashboard | Added after approval: the "In progress" and "Completed" cards open Bookings with that filter. The "Active services" card still counts the services the coordinator offers |
| Profile and Availability | Two pages: Profile, and Calendar & Availability |

## Counts

| Test IDs | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 24 | 16 | 8 | 0 | 0 | 0 | 0 |

`tests/coordinator-dashboard-cycle/dash.cjs`: 57 of 58 at first. After the fixes and the approved suggestions the test has 68 checks, and all pass.

## Bugs fixed

1. **Dashboard: "Upcoming bookings" never went above 4.** With 5 confirmed bookings it said 4. It now counts all.
2. **Calendar: a booking between midnight and 3 AM was shown on the day before.** It is on its own day now.
3. **The unread counts in the side menu were missing on some pages:** Bookings on Services and Subscription, Messages on six pages. They now appear on every page.
4. **Profile: the form allowed 120 letters for Specialization, but only 80 were saved,** without a message. The form now stops at 80.

## Test cases

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| CDB-01 | 9 pages: coordinator, customer, admin, visitor, unapproved coordinator | Approved coordinator only | As expected | PASS | dash.cjs |
| CDB-02 | Add, edit, stop, activate a service; wrong values; another provider | Customers see it; refused | As expected | PASS | dash.cjs |
| CDB-03 | Working hours; wrong hours | Saved; refused, old hours kept | As expected | PASS | dash.cjs |
| CDB-04 | New request | All details, one notification, private to the coordinator | As expected | PASS | dash.cjs, browser |
| CDB-05 | Skip a step from Pending | Refused | As expected | PASS | dash.cjs |
| CDB-06 | Proposal; wrong price or no terms; second proposal | Customer sees the last one; refused | As expected | PASS | dash.cjs, browser |
| CDB-07 | Changes required, new proposal, approved | New details reach the coordinator; Confirmed at the last price | As expected | PASS | dash.cjs |
| CDB-08 | Day off on a day with a confirmed booking | Booking stays, new requests refused | As expected | PASS | dash.cjs |
| CDB-09 | Start; cancel without a reason; another provider | Started; refused | As expected | PASS | dash.cjs, browser |
| CDB-10 | Subscription expired | No new proposals; confirmed services continue | As expected | PASS | dash.cjs |
| CDB-11 | Complete; reopen | Customer told once, history complete; refused | As expected | PASS | dash.cjs |
| CDB-12 | Reject | Reason required, customer sees it | As expected | PASS | dash.cjs, browser |
| CDB-13 | Delete a service that has a request | Hidden, the request can still be answered | As expected | PASS | dash.cjs |
| CDB-14 | Edit the profile; change own role or approval | Customers see it; refused | As expected | PASS | dash.cjs |
| CDB-15 | Upcoming count with 5 bookings | 5 | Was 4. Correct now | FIXED & RETESTED | Browser |
| CDB-16 | Booking at 1 AM in the calendar | Its own day | Was the day before. Correct now | FIXED & RETESTED | Browser |
| CDB-17 | Unread counts in the menu | On every page | Were missing on some. Checked on Services and Calendar | FIXED & RETESTED | Browser |
| CDB-18 | Long specialization | Not cut silently | Was cut at 80. The form stops at 80 now | FIXED & RETESTED | dash.cjs |
| CDB-19 | Status filter from the dashboard link | Pending requests only | As expected | PASS | Browser |
| CDB-20 | Arabic at phone width, dashboard | No sideways scrolling | As expected | PASS | Browser |
| CDB-21 | Admin stops a service, the coordinator activates it | Refused until the admin activates it | The coordinator could activate it. Refused now, with a note on the service | FIXED & RETESTED | dash.cjs, browser |
| CDB-22 | Start service before the day of the booking | Refused | Was allowed. Allowed now only from the day, Jordan time | FIXED & RETESTED | dash.cjs, browser |
| CDB-23 | "In progress" and "Completed" on the dashboard | Right count, open the filtered list | Did not exist. Added | FIXED & RETESTED | Browser |
| CDB-24 | Open a request from the dashboard | Its own details | Opened the whole list. Opens the details now | FIXED & RETESTED | Browser |

## Regression

All passed after the last change: dashboard 68, assistant 69, shopping 45, payment 63, coordinator, photographer and activity 56 each, gift 38, order status 62, platform 145, admin 119.

Two failures on the way came from the tests, not the site. The admin test failed one check while the coordinator test was suspending the same account at the same time. It then failed three checks on a new database, because it relied on the assistant test to approve the shop's categories. It now does that itself.
The gift test could not sign in while other tests ran in parallel, and passed on its own.

Node tests: 261 of 262. `catalogue-media-http.test.cjs` was already failing. The full sign-in tests were not run again.

## Remaining issues

- Services the admin stopped before this change have no hold. The admin has to activate and stop them once more.
- To test completion, the booking's start time was moved to the past in the temporary database.

## Modified files

- `Web/wwwroot/EventCoordinator/coordinator.js/coordinator-app.js`, and its version in the coordinator views
- `Web/Controllers/PageDataKeys.cs`
- `Web/Services/Sync/CoordinationSync.cs`
- `Web/wwwroot/EventCoordinator/coordinator.css/coordinator-refresh.css`
- `tests/admin-cycle/admin.cjs` (setup only)
- New: `tests/coordinator-dashboard-cycle/dash.cjs`

Database: no migration, and nothing changed in the real database.

## Suggestions

Approved and applied: the two dashboard cards, the admin's stop on services, direct links to a booking's details, and starting a service only from the day of the booking.

For after the defense: progress notes that the customer can read.
