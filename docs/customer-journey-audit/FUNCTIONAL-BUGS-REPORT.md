# Functional bugs report

Audit build of the working tree on `http://localhost:5052` (Development, startup jobs skipped, database `LammaEventBox_Dev`), Chrome driven by scripts, 24-25 Dec 2026. The user's own site on 5050 was frozen in the Visual Studio debugger for most of the audit, so it was not used for the results below.

Fixed: 18. Retested at run time: 17. BUG-017 was compiled but not exercised. Limits of each retest are stated in its row. Nothing is committed.

## BUG-001 Stored script injection from a customer order into the shop owner page

| Field | Detail |
|---|---|
| Page | /shopOwner/shopowner-orders |
| Severity | Critical |
| Reproduction | Place an order with an HTML image tag with an error handler as the full name; sign in as the shop; open Orders. |
| Expected | The name is shown as text. |
| Actual (before) | The script ran in the shop owner session. |
| Root cause | Order, customer, message and feedback fields were inserted with `innerHTML` without escaping. |
| Fix | A `safeHtml` helper escapes these values in each page script. |
| Files | Web/wwwroot/shopOwner/shopowner.js/shopowner-{orders,order-details,customers,customer-details,calendar,feedback,messages,returns-refunds,product-details}.js |
| Retest | Fixed and retested on Orders with the same order: nothing ran, the text is shown. Customers, Feedback, Messages and Returns load without errors or injected elements. `order-details`, `customer-details` and `product-details` are not loaded by any view and Calendar redirects to the dashboard, so those four were checked by code reading and tests only. |

## BUG-002 Customer text rendered as HTML in the customer's own pages

| Field | Detail |
|---|---|
| Page | /Customer/customer-recipients, customer-reminders, customer-feedback, customer-payment-methods |
| Severity | Medium |
| Reproduction | Add a recipient named `&lt;b>Lina&lt;/b>`; submit feedback containing `&lt;u>`. |
| Expected | Shown as typed. |
| Actual (before) | Rendered as HTML. |
| Root cause | Same unescaped `innerHTML` pattern. |
| Fix | Same helper. |
| Files | Web/wwwroot/Customer/customer.js/customer-{recipients,reminders,feedback,payment-methods}.js |
| Retest | Fixed and retested on recipients, reminders and feedback. Payment methods: code reading only, no saved card exists. |

## BUG-003 "Choose another date & resend request" does nothing

| Field | Detail |
|---|---|
| Page | /Customer/customer-booking-details -> customer-coordinator-details |
| Severity | High |
| Reproduction | Open a pending booking, choose another date. |
| Expected | The booking dialog opens with the current details. |
| Actual (before) | "This request cannot be rescheduled." |
| Root cause | The target page did not receive the `eb.bookings` data. |
| Fix | Added the key to the page data list. |
| Files | Web/Controllers/PageDataKeys.cs |
| Retest | Fixed and retested: dialog opens prefilled and the booking moved from 11 to 12 January 2027. |

## BUG-004 A customer can rewrite a sent booking through the sync endpoint

| Field | Detail |
|---|---|
| Page | POST /Customer/api/sync (eb.bookings) |
| Severity | High |
| Reproduction | Send the own booking id with another date, place and guest count. |
| Expected | Only the reschedule action can change them. |
| Actual (before) | The stored date, time and place changed, and the coordinator could no longer quote. |
| Root cause | `BookingsSync.ApplyAsync` merged every client field. |
| Fix | For customers, date, time, place, guests, notes and price keep their stored values outside RescheduleRequest. |
| Files | Web/Services/Sync/CoordinationSync.cs |
| Retest | Fixed and retested: forged values ignored; quote and reschedule still work. |

## BUG-005 Booking outside working hours by claiming another local time

| Field | Detail |
|---|---|
| Page | POST /Customer/api/sync (eb.bookings) |
| Severity | Medium |
| Reproduction | Send startAt 03:00 Amman with bookingTime 10:00. |
| Expected | Refused. |
| Actual (before) | Accepted. |
| Root cause | Working hours were checked against the client's bookingDate/bookingTime instead of the reserved instant. |
| Fix | Local time is derived from startAt in Asia/Amman. |
| Files | Web/Services/Sync/CoordinationSync.cs |
| Retest | Fixed and retested: refused with the working-hours message; a valid slot is accepted. |

## BUG-006 Saved settings are not shown after reload

| Field | Detail |
|---|---|
| Page | /Customer/customer-settings |
| Severity | Medium |
| Reproduction | Turn Marketing on and Order updates off, save, reload. |
| Expected | The saved values are shown. |
| Actual (before) | Defaults were shown. |
| Root cause | The page received no `customerSettings` data. |
| Fix | Added the key. |
| Files | Web/Controllers/AreaPagesController.cs |
| Retest | Fixed and retested. |

## BUG-007 Account overview shows zero for everything

| Field | Detail |
|---|---|
| Page | /Customer/customer-account |
| Severity | Medium |
| Reproduction | Sign in with existing bookings and reminders; open the overview. |
| Expected | Real counts. |
| Actual (before) | 0 in every box. |
| Root cause | The page received no records. |
| Fix | Added the five keys used by the overview. |
| Files | Web/Controllers/AreaPagesController.cs |
| Retest | Fixed and retested: 4 bookings and 1 reminder shown. |

## BUG-008 "View coordinator" from a service opens an unavailable profile

| Field | Detail |
|---|---|
| Page | /Customer/customer-coordinator-details |
| Severity | High |
| Reproduction | Services -> a service -> View coordinator. |
| Expected | The coordinator profile. |
| Actual (before) | "This coordinator profile is not available." |
| Root cause | The link carries the owner id, the page searched only by profile id. |
| Fix | The lookup accepts both ids. |
| Files | Web/wwwroot/Customer/customer.js/customer-coordinator-details.js |
| Retest | Fixed and retested. |

## BUG-009 "View Provider" in search results leads to a missing page

| Field | Detail |
|---|---|
| Page | /Customer/customer-search-results |
| Severity | High |
| Reproduction | Search, then View Provider. |
| Expected | The provider's products. |
| Actual (before) | 404 (`customer-provider-details` does not exist). |
| Root cause | Link to a page that was never migrated. |
| Fix | Link opens the shop page filtered by that provider. |
| Files | Web/wwwroot/Customer/customer.js/customer-search-results.js, Web/wwwroot/Customer/customer.js/customer-category-shop.js |
| Retest | Fixed and retested: 3 products of the provider listed. |

## BUG-010 Script error on the reminders page

| Field | Detail |
|---|---|
| Page | /Customer/customer-reminders |
| Severity | Medium |
| Reproduction | Open the page. |
| Expected | No error. |
| Actual (before) | Exception on a missing link element. |
| Root cause | Selector assumed a link that canonical URLs changed. |
| Fix | Null-safe selector. |
| Files | Web/wwwroot/Customer/customer.js/customer-reminders.js |
| Retest | Fixed and retested. |

## BUG-011 A one-time reminder can be set in the past

| Field | Detail |
|---|---|
| Page | /Customer/customer-reminders |
| Severity | Low |
| Reproduction | Add a non-repeating reminder dated 2020. |
| Expected | A validation message. |
| Actual (before) | Saved. |
| Root cause | No date check. |
| Fix | Validation added. |
| Files | Web/wwwroot/Customer/customer.js/customer-reminders.js |
| Retest | Fixed and retested. Yearly reminders may still start from a past date. |

## BUG-012 Back from a product loses the shop category

| Field | Detail |
|---|---|
| Page | /Customer/customer-product-details |
| Severity | Low |
| Reproduction | Shop -> Flowers -> a product -> Back. |
| Expected | Flowers, same sort. |
| Actual (before) | The unfiltered shop. |
| Root cause | The referrer check expected a `.html` address. |
| Fix | Accepts both address forms. |
| Files | Web/wwwroot/Customer/customer.js/customer-product-page.js |
| Retest | Fixed and retested. |

## BUG-013 Gift message is not visible after the cart

| Field | Detail |
|---|---|
| Page | Checkout, confirmation, tracking, shop orders |
| Severity | High |
| Reproduction | Build a package with a gift message and order it. |
| Expected | The customer and the shop see the message. |
| Actual (before) | Stored but never shown to the shop; the cart showed the raw key `giftMessage`. |
| Root cause | The label builder skipped the field. |
| Fix | The message is part of the package label (escaped). |
| Files | Web/wwwroot/Customer/customer.js/customer-{cart,checkout,order-confirmation,order-unified}.js, Web/wwwroot/shopOwner/shopowner.js/shopowner-{orders,order-details}.js |
| Retest | Fixed and retested on cart, checkout, confirmation, tracking and the shop order window. Checkout and cart were rechecked with a new package. |

## BUG-014 Misleading error when the session has expired

| Field | Detail |
|---|---|
| Page | /Customer/customer-checkout |
| Severity | Medium |
| Reproduction | Fill checkout, lose the session, Place Order. |
| Expected | Told to sign in again. |
| Actual (before) | "The server could not be reached." |
| Root cause | The bridge replaced every failed reply with one text. |
| Fix | 400/401 show a session message; other server messages are passed through. |
| Files | Web/wwwroot/js/eventbox-server-bridge.js |
| Retest | Fixed and retested. |

## BUG-015 A review is accepted without a purchase

| Field | Detail |
|---|---|
| Page | POST /Customer/api/sync (reviews) |
| Severity | Medium |
| Reproduction | Post a review for a product never bought. |
| Expected | Refused. |
| Actual (before) | Stored as Pending. |
| Root cause | The server checked the order only if one was sent. |
| Fix | An owned delivered order or completed booking is now required. |
| Files | Web/Services/Sync/EngagementSync.cs |
| Retest | Fixed and retested. |

## BUG-016 HTML file accepted as a message attachment

| Field | Detail |
|---|---|
| Page | POST /Customer/api/sync (eb.coordinatorMessages) |
| Severity | Low |
| Reproduction | Send a `text/html` attachment. |
| Expected | Refused. |
| Actual (before) | Stored (the pages did not render it). |
| Root cause | No server check for message attachments. |
| Fix | Bookings and messages share one type, size and encoding check. |
| Files | Web/Services/Sync/SyncCore.cs, Web/Services/Sync/CoordinationSync.cs |
| Retest | Fixed and retested: HTML refused, PNG accepted. |

## BUG-017 Celebration Studio ignores published reviews when ranking

| Field | Detail |
|---|---|
| Page | AI studio plan |
| Severity | Low |
| Reproduction | Read `EloraStudioService`. |
| Expected | Published reviews count. |
| Actual (before) | Only status "Approved" counted, while moderation writes "Published". |
| Root cause | Status mismatch. |
| Fix | Both statuses count. |
| Files | Web/Services/Ai/Studio/EloraStudioService.cs |
| Retest | Fixed, builds. NOT retested at run time. |

## BUG-018 Account menu badges missing on canonical addresses

| Field | Detail |
|---|---|
| Page | Account side menu |
| Severity | Low |
| Reproduction | Open an account page with unread notifications. |
| Expected | Badges on Bookings and Notifications. |
| Actual (before) | No badge. |
| Root cause | Selector matched only `.html` links. |
| Fix | Selector handles both. |
| Files | Web/wwwroot/Customer/customer.js/customer-account-shell.js |
| Retest | Fixed and retested (visible in `screenshots/d-settings.png`). |

## Open issues, not fixed

| ID | Severity | Problem | Cause | What is needed |
|---|---|---|---|---|
| OPEN-01 | High | Shop by Occasion: all five homepage tiles open "0 results". | No product has an `occasions` value and the shop owner form has no such field. | Fixed: products use the occasions chosen by the shop owner (new field), otherwise the name and description. |
| OPEN-02 | Medium | Settings: Language and Appearance are saved but change nothing. The floating buttons do work. | `customer-settings.js` never applies the values. | Fixed: both fields are applied on save. |
| OPEN-03 | Medium | Services: only the demo coordinator can receive bookings; other services say "Booking temporarily unavailable". | The other providers have no availability set. | Data: set working hours for the providers used in the demo. |
| OPEN-04 | Medium | A signed-in customer cannot change the password. | Not implemented; only Forgot password exists. | Feature decision. |
| OPEN-05 | Medium | A cash order stays "Unpaid" after Delivered unless the separate collect-cash action is used. | Business rule. | Decision. |
| OPEN-06 | Medium | A coordinator can mark a future booking Completed. | No date rule on the server. | Business rule decision. |
| OPEN-07 | Medium | An order cancelled while a Stripe session is open could still be paid, and there is no refund call. | Code reading; not executed. | Payment behaviour, needs approval. |
| OPEN-08 | Low | A refused booking also shows "Unable to save... Browser storage may be full." | Page-level catch text. | Fixed: only the server reason is shown. |
| OPEN-09 | Low | `/favicon.ico` returns 404. | No icon file. | Fixed: new Élora icon. |
| OPEN-10 | Low | Shop owner dashboard does not receive `eb.orders`. | Page data list, other role. | Outside the customer scope; code reading. |
| OPEN-11 | Low | `catalogue-media-http` test fails. | Demo product data; failed before this audit too. | Fix the demo record or the test. |
| OPEN-12 | Low | Coupons are never applied and scheduled gifts are never sent. | Not implemented (code reading). | Do not present as working. |
| OPEN-13 | Low | Demo data: a coordinator with a meaningless description, a duplicated "Kids Face Painting" title, "party of birthday", a service with a broken image in the booking dialog. | Data. | Clean before the defense, with approval. |
