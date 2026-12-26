# Order Status cycle: audit report

Date: 26 December 2026. Tested on an isolated site with a temporary database.

## Workflow

Expected (diagram): Pending → Confirmed → Processing → Ready → OutForDelivery → Delivered → Completed → Reviewed → end.
Pending → Cancelled → end.

Actual: Pending → Confirmed → Preparing → Ready → Out for Delivery → Delivered, then a review. The differences:

| Diagram | Site |
|---|---|
| Processing | The status is called Preparing |
| Delivered → Completed | Delivered is the last status. Completed is shown as a step once the order is delivered and paid |
| Completed → Reviewed | The review is a separate record, allowed only after Delivered. The order status stays Delivered, and Reviewed is shown as a step |
| Cancelled only from Pending | The customer can cancel from Pending and Confirmed. A shop or admin can too, with a reason |
| - | The shop can reject a Pending order (Rejected), with a reason |
| Ready → OutForDelivery | A Ready order can also go straight to Delivered |
| One status | Each shop has its own status in an order. The order shows the least advanced one |

## Counts

| Test IDs | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 24 | 17 | 6 | 0 | 0 | 1 | 0 |

`tests/order-status-cycle/status.cjs` holds 63 checks (55 before the approved additions). All passed before and after the fixes: the status rules on the server were right.
The bugs were in the pages.

## Bugs fixed

1. **Security: text written by a customer could run as code in the shop's Order Tracking page** (stored XSS). A cancellation reason was added to the page as HTML. It is now added as plain text.
2. **A rejected order did not show the reason** to the customer, only "Rejected". The reason was inside a closed section.
3. **My Orders in Arabic showed statuses in English,** for example "الطلب: Rejected". The feedback button was also in English.
4. **The admin Analytics chart left out Ready and Rejected orders.** They were a grey part without a name.
5. **The shop's tracking steps showed "Not provided"** when a step had no note. They now show "Status updated."
6. **The admin's Total Revenue counted paid orders that were rejected.** They are left out now, like cancelled ones.
7. **The AI Assistant had no Arabic word for Ready.**
8. **Admin Analytics always showed 0 for revenue, services and subscriptions.** The page was never sent that data. Found while testing the approved changes.

## Test cases

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| ST-01 | Every status to every other one, by shop and by admin (208 attempts) | Only the allowed changes | As expected | PASS | status.cjs |
| ST-02 | New order | Pending | Pending | PASS | status.cjs |
| ST-03 | Each step to Delivered | Customer sees it with its time | As expected | PASS | status.cjs, browser |
| ST-04 | Cancel button during the steps | Pending and Confirmed only | As expected | PASS | status.cjs |
| ST-05 | History | Each status once, in order | As expected | PASS | status.cjs |
| ST-06 | Notifications | One for each status | As expected | PASS | status.cjs |
| ST-07 | Review before and after Delivered, and twice | Refused, saved, refused | As expected | PASS | status.cjs |
| ST-08 | Customer cancels from each status | Pending and Confirmed only; stock returned | As expected | PASS | status.cjs |
| ST-09 | Reject or cancel without a reason | Refused | Refused | PASS | status.cjs |
| ST-10 | Customer, other customer, coordinator, visitor change the status | Refused | Refused | PASS | status.cjs |
| ST-11 | Two people change it at the same moment | One change; stock returned once | As expected | PASS | status.cjs |
| ST-12 | Tracking number, and a note that is too long | Shown; refused | As expected | PASS | status.cjs |
| ST-13 | Order collected from the shop | No Out for Delivery | As expected | PASS | status.cjs |
| ST-14 | Status list in the shop and admin pages | Only the next allowed statuses | As expected | PASS | Browser |
| ST-15 | HTML in a cancellation reason | Shown as text | First run: the code ran in the shop's page. Now shown as text | FIXED & RETESTED | Browser |
| ST-16 | Rejected order, customer's page | Reason visible | Visible | FIXED & RETESTED | Browser, Arabic phone |
| ST-17 | My Orders in Arabic | Arabic statuses | Arabic | FIXED & RETESTED | Browser, Arabic phone |
| ST-18 | Admin Analytics chart | Every status named | 8 statuses, 20 of 20 orders | FIXED & RETESTED | Browser |
| ST-19 | Ready order in the assistant, in Arabic | Arabic word | "جاهز" | FIXED & RETESTED | Chat request |
| ST-20 | Total Revenue with a paid rejected order; shop step without a note | Not counted; "Status updated." | Both changed in the code, not seen on a page | NOT TESTED | Code |
| ST-21 | Completed and Reviewed steps on the tracking page | Completed when delivered and paid; Reviewed when a review exists; neither earlier | As expected | PASS | status.cjs, browser |
| ST-22 | Card payment of 32.43 USD for a 23 JOD order | Totals use 23 JOD | 23 JOD | PASS | pay.cjs |
| ST-23 | Analytics revenue and services | Same as the paid payments | First run: 0. Now JOD 204.00 and 9 services | FIXED & RETESTED | Browser |
| ST-24 | Payments page total | Same as Analytics | JOD 204.00 | PASS | Browser |

## Regression

payment 62/62, shop 45/45, assistant 69/69, coordinator 56/56, Gift Styling 38/38, platform 145/145.
Node tests: 261 of 262. `catalogue-media-http.test.cjs` still fails; it was failing before this cycle and expects an older image format.
The sign-in tests were not run again.

## Modified files

- `Web/wwwroot/shopOwner/shopowner.js/shopowner-order-tracking.js`
- `Web/wwwroot/Customer/customer.js/customer-order-unified.js`, `customer-orders-paged.js`, `customer-ui.js`
- `Web/wwwroot/Admin/admin.js/admin-analytics.js`, `admin-orders.js`
- `Web/Services/Ai/Tools/AssistantToolService.cs`
- `shopowner-order-tracking.cshtml`, `customer-order-tracking.cshtml`, `customer-orders.cshtml`, `admin-analytics.cshtml`, `admin-orders.cshtml` (versions)
- `Web/Services/CustomerOrdersQueryService.cs`, `Web/Services/Sync/BillingSync.cs`, `Web/Controllers/PageDataKeys.cs`
- `Web/wwwroot/js/eventbox-marketplace.js`, `admin-payments.js`, `admin-payments.cshtml`
- `tests/payment-cycle/pay.cjs` (one more check)
- New: `tests/order-status-cycle/status.cjs`

Database: no migration, and nothing changed in the real database.

## Approved changes, applied

1. Completed and Reviewed are the last two steps on the customer's tracking page. Display only.
2. Analytics and Payments totals are in JOD. A card payment in USD counts at the JOD price of its order or subscription.
