# Admin cycle: audit report

Date: 26 December 2026. Tested on an isolated site with a temporary database.

## Workflow

Expected (diagram): Admin Login → Dashboard → Orders, Products, Customers, Categories, Service Providers, Activities, Feedback, Reports.
Orders → order status → customer notifications. The others change what the customer website shows.

Actual: the same, with these differences:

| Diagram | Site |
|---|---|
| Manage Categories → Update Product Catalog | The four categories (Gifts, Flowers, Cakes, Chocolate) are fixed. The admin edits their description and icon. Customers do not see these two texts yet |
| Manage Provider Availability | Each provider sets their own hours. The admin can suspend a provider, or remove one from the customer directory ("Unlist") |
| Manage Activities | Activities and workshops are in the Services page, with all provider services |
| Manage Feedback | Two pages: Reviews (products and services, shown to customers after approval) and Feedback (messages about the site, answered by the admin) |
| Reports | The Analytics page |

## Counts

| Test IDs | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 27 | 13 | 14 | 0 | 0 | 0 | 0 |

`tests/admin-cycle/admin.cjs`: 90 passed and 8 failed at first. Now 119 of 119, with new checks.

## Bugs fixed

1. **The Feedback page showed five invented people** (Sarah Ahmad, Omar Ali...) and never the real messages. It now shows and saves what customers sent. The type filter now has the customers' types.
2. **"Unlist Coordinator" did not stop anything.** The services stayed visible and customers could still book. Now they are hidden everywhere, also in the assistant, budget and studio. New requests are refused. Earlier bookings stay.
3. **Categories page:** Edit and Delete did nothing, products were always 0, and a new name, status or category said "saved" but was lost. Edit works now, the counts are real, and a change that is not possible is refused with the reason.
4. **Customers page:** orders, bookings and spending were always 0, "Joined" was "Invalid Date", and New Customers was always 0. New now means joined in the last 30 days.
5. **Services page:** bookings were always 0, duration was "-", and the price was JOD 0.00.
6. **Product details** did not receive the orders it reads.
7. **The dashboard menu had Event Coordinators twice.** The count of waiting shops and coordinators was missing there.
8. **Security: the admin's private note on a product was sent to every visitor's browser.** Only the shop gets it now.
9. **Security: a record id sent by a browser could contain HTML,** and some admin pages put ids inside the page. Such ids are refused.
10. Feedback accepted any status text. Only the four real statuses are accepted.

## Test cases

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| ADM-01 | Admin sign-in: wrong password; customer, shop, coordinator | Refused | Refused | PASS | admin.cjs |
| ADM-02 | 15 admin pages opened by admin, customer, shop, visitor | Admin only | As expected | PASS | admin.cjs |
| ADM-03 | Admin moves an order to Delivered | Customer sees each status and gets one notification | As expected | PASS | admin.cjs |
| ADM-04 | Add and edit a product; wrong price, name, category, stock | Customers see it; refused | As expected | PASS | admin.cjs |
| ADM-05 | Product Inactive, Draft, Archived, Active | Hidden and not sold, then back | As expected | PASS | admin.cjs, browser |
| ADM-06 | Category description and icon; product counts | Saved; real counts | Edit did not open and counts were 0. Correct now | FIXED & RETESTED | admin.cjs, browser |
| ADM-07 | Rename, disable, add, delete a category | Saved, or refused with the reason | Said "saved" and was lost. Refused with the reason now | FIXED & RETESTED | admin.cjs, browser |
| ADM-08 | Suspend, reactivate, delete a customer | Signed out at once; orders kept | As expected | PASS | admin.cjs |
| ADM-09 | Suspend and reactivate a shop | Products hidden, then back | As expected | PASS | admin.cjs |
| ADM-10 | Reject and approve a provider | Provider told, reason saved | As expected | PASS | admin.cjs |
| ADM-11 | Add, edit, stop an activity; wrong values | Customers see it; refused | As expected | PASS | admin.cjs |
| ADM-12 | Provider hours | Only the provider changes them; customers cannot book when closed | As expected | PASS | admin.cjs |
| ADM-13 | Remove a coordinator from the directory | Services hidden, no new bookings | Still visible and booked. Hidden and refused now | FIXED & RETESTED | admin.cjs |
| ADM-14 | Approve and reject a review | Shown; hidden; once only | As expected | PASS | admin.cjs |
| ADM-15 | Analytics and Dashboard data | Every order, booking, product, payment | As expected | PASS | admin.cjs |
| ADM-16 | Site feedback and the admin's answer | Reaches the admin, answer reaches the customer | Invented people were shown. Real messages now | FIXED & RETESTED | admin.cjs, browser |
| ADM-17 | HTML in a record id | Refused | Refused now | FIXED & RETESTED | admin.cjs |
| ADM-18 | Private note on a product | Customers never get it | Was sent to them. Not any more | FIXED & RETESTED | admin.cjs |
| ADM-19 | Customers and Services pages | Real orders, bookings, dates, prices | Were 0 and "Invalid Date". Correct now | FIXED & RETESTED | admin.cjs, browser |
| ADM-20 | Dashboard menu | Each link once | Event Coordinators was there twice | FIXED & RETESTED | Browser |
| ADM-21 | Delete a feedback message | No button that cannot work | The delete button is removed. The server keeps the message | FIXED & RETESTED | admin.cjs, browser |
| ADM-22 | Shop Owners and Coordinators pages | Open with real data | As expected | PASS | Browser |
| ADM-23 | Customer count "New" | Joined in the last 30 days | Was always 0 | FIXED & RETESTED | Browser |
| ADM-24 | Admin hides a product, the shop shows it again | Refused with the reason; the shop can still edit it; the admin can show it | As expected. A product the shop hid itself is not affected | FIXED & RETESTED | admin.cjs |
| ADM-25 | Admin answers feedback | One notification for each answer; it opens the feedback page | As expected | FIXED & RETESTED | admin.cjs, browser |
| ADM-26 | Categories and Feedback in the admin menu | On every admin page; the whole menu can be reached | As expected. The menu now scrolls on short screens | FIXED & RETESTED | Browser |
| ADM-27 | Buttons in Categories | Only Edit | Add and Delete are removed | FIXED & RETESTED | Browser |

## Regression

assistant 69/69, order status 62/62, payment 63/63, shopping 45/45, Gift Styling 38/38, coordinator, photographer and activity 56/56 each, platform 145/145.
Node tests: 261 of 262. `catalogue-media-http.test.cjs` was already failing before this cycle. The full sign-in tests were not run again.

## Remaining issues

- Products the admin hid before this change have no mark, so their shop can still show them again.
- The category window still has the name and status fields. A change in them is refused with the reason.
- The note in the Services status window is not saved.
- The messages for refused changes are in English.
- Not opened in this cycle: the detail windows (customer, product, service) and the pages outside the diagram.

## Modified files

- Server: `PageDataKeys.cs`, `ServiceAvailabilityController.cs`, `SyncCore.cs`, `SyncService.cs`, `CoordinationSync.cs`, `DerivedSync.cs`, `EngagementSync.cs`, `ProductsSync.cs`, `SiteKnowledgeService.cs`, `BudgetPlannerService.cs`, `EloraStudioService.cs`
- Admin scripts: `admin-feedback.js`, `admin-categories.js`, `admin-customers.js`, `admin-customer-details.js`, `admin-services.js`, `admin-shell.js`, `admin-pending-badges.js`
- `eventbox-popup-templates.js` (one version), and the views that load these files
- For the approved suggestions: `ProductsSync.cs`, `EngagementSync.cs`, `admin-shell.js`, `admin-home-colors.css`, `admin-categories`, `admin-feedback`, `customer-notifications`, `customer-feedback.js`, `customer-ui.js`
- New: `tests/admin-cycle/admin.cjs`

Database: no migration, and nothing changed in the real database.

## Approved suggestions, applied

1. Categories and Feedback are in the admin menu.
2. A product that the admin hides stays hidden until the admin shows it again. The mark is stored with the product (`adminHold` in `ClientJson`), so there is no migration.
3. The customer gets a notification in the site when the admin answers their feedback. No email is sent.
4. The buttons that could never work are removed.

## Suggestion for after the defense

- Let the admin hide a whole category from the customer website, and show the category descriptions there.
