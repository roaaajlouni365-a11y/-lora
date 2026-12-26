# Checkout & Payment cycle: audit report

Date: 26 December 2026. Tested on an isolated site with a temporary database.
The card gateway was a local fake of Stripe, used only by the tests. No real card, key or payment was used.

## Workflow

Expected (diagram): Checkout → Validate Order → Calculate Final Total → Select Payment Method.
Cash on Delivery → Pending Payment → Confirm Order. Online → Payment Gateway → Success → Verify Payment on Server → Confirm Order.
Failed → Display Error → Select Payment Method. Cancelled → Select Payment Method.
Then Order Confirmation → Order Processing → Delivery → Completed Order.

Actual: the same steps after the fixes, with these differences:

| Diagram | Site |
|---|---|
| The order is confirmed after payment | The order is saved as Pending and unpaid first, which reserves the stock. The shop accepts it (Confirmed) after payment |
| Failed or Cancelled returns to Select Payment Method | The customer returns to the saved order and chooses "Pay now" or "Pay on delivery instead" |
| Completed Order | The status is called Delivered |
| Cash: Pending Payment | The cash is recorded as paid by an admin after delivery |

## Counts

| Test IDs | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 37 | 28 | 7 | 0 | 1 | 1 | 0 |

`tests/payment-cycle/pay.cjs` held 49 checks in the audit: 39 passed before the fixes, 49 after. With the approved additions it holds 61, and all pass.

## Bugs fixed

1. **A shop or admin could accept and deliver a card order that was never paid.** It now has to be paid first.
2. **After a failed or cancelled card payment the customer could only try the card again.** They can now choose cash on delivery. The open card page is closed first, so the order cannot be paid twice.
3. **The card page stayed open after the order was cancelled or rejected,** so the customer could still pay for it. It is now closed.
4. **A paid card order could be cancelled and nobody was told about the money.** Admins now get a "Refund needed" notification. The admin sends it with the Refund button (added later, see Suggestions).
5. **If the payment arrived after the cancellation, the shop was told that the order was paid.** Now only the admins are told, to refund it.
6. **An unpaid card order said "We'll start preparing it".** It now says that preparation starts after payment.
7. **Retrying checkout with another payment method after a lost connection** could open the wrong step. The saved order now decides. This one was found by reading the code; only the normal paths were run.

## Test cases

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| PAY-01 | Changed total sent from the browser | Server total used | 23 JOD | PASS | pay.cjs |
| PAY-02 | New card order | Unpaid, Pending | As expected | PASS | pay.cjs |
| PAY-03 | Unknown payment method | Refused | Refused | PASS | pay.cjs |
| PAY-04 | Amount sent to the gateway | 23 JOD = 32.43 USD | 32.43 USD | PASS | pay.cjs, browser |
| PAY-05 | Payment opened twice | One card page | One | PASS | pay.cjs |
| PAY-06 | Return without paying | Not confirmed | Payment pending | PASS | pay.cjs |
| PAY-07 | Made-up payment reference | Nothing changes | Nothing changed | PASS | pay.cjs |
| PAY-08 | Shop or admin accepts an unpaid card order | Refused with a reason | Refused | FIXED & RETESTED | pay.cjs, browser (shop) |
| PAY-09 | Paid amount differs from the order | Not accepted | Stays unpaid | PASS | pay.cjs |
| PAY-10 | Success reported four times at once | Paid once, one message each | As expected | PASS | pay.cjs |
| PAY-11 | Pay a paid order again | Refused | Refused | PASS | pay.cjs |
| PAY-12 | Paid order to Delivered | Every step works | Works | PASS | pay.cjs |
| PAY-13 | Browser closed after paying; forged webhook | Webhook confirms; forged one refused | As expected | PASS | pay.cjs |
| PAY-14 | Gateway down, then retry | Error shown, order kept, retry works | As expected | PASS | pay.cjs |
| PAY-15 | Card page expired | A new page opens | Opens | PASS | pay.cjs |
| PAY-16 | Customer cancels on the card page | Returns to the order | Returns | PASS | pay.cjs, browser |
| PAY-17 | Choose cash after a failed or cancelled payment | Order becomes cash on delivery | Works | FIXED & RETESTED | pay.cjs, browser |
| PAY-18 | Old card page after choosing cash | Closed | Closed | FIXED & RETESTED | pay.cjs |
| PAY-19 | Choose cash when already paid, or gateway down | Method not changed | Not changed | FIXED & RETESTED | pay.cjs |
| PAY-20 | Order cancelled or rejected with the card page open | Page closed, stock returned | As expected | FIXED & RETESTED | pay.cjs |
| PAY-21 | Paid order cancelled, or paid after cancelling | Admin told to refund | Told | FIXED & RETESTED | pay.cjs |
| PAY-22 | Cash order | Unpaid, Pending, no card page | As expected | PASS | pay.cjs |
| PAY-23 | Recording cash | Admin only, after delivery, once | As expected | PASS | pay.cjs |
| PAY-24 | Cash order to Delivered | Every step works | Works | PASS | pay.cjs |
| PAY-25 | Another customer or a visitor | Refused | Refused | PASS | pay.cjs |
| PAY-26 | Money moved by itself | Never | No refund sent | PASS | pay.cjs |
| PAY-27 | Text of an unpaid card order | Does not promise preparation | Correct, English and Arabic | FIXED & RETESTED | Browser |
| PAY-28 | Shop's order list | Shows paid or unpaid | Shows it | PASS | Browser |
| PAY-29 | Checkout retried with another method after a lost connection | Saved order decides | Not run | NOT TESTED | Code reading |
| PAY-30 | Payment on the real Stripe page | Paid with a test card | No Stripe key is configured | BLOCKED | - |
| PAY-31 | Refund by a shop or customer, or of an open, unpaid or cash order | Refused | Refused | PASS | pay.cjs |
| PAY-32 | Admin refunds a cancelled paid order, pressed twice, gateway down | One refund, customer told once; error keeps it paid | As expected | PASS | pay.cjs, browser |
| PAY-33 | Late webhook after a refund | Stays refunded | Stays refunded | PASS | pay.cjs |
| PAY-34 | Card order unpaid for over 24 hours | Cancelled, page closed, stock returned, one message each | As expected | PASS | pay.cjs |
| PAY-35 | Newer, cash, being paid now, already paid, or gateway silent | Not cancelled | Not cancelled | PASS | pay.cjs |
| PAY-36 | Title of an unpaid card order | Complete Your Payment, no ✓ | As expected | PASS | Browser, Arabic phone |
| PAY-37 | Shop accepts an unpaid order in Arabic | Reason in Arabic | Arabic | PASS | Browser |

PAY-17 and PAY-27 were seen in Arabic at phone width. The buttons were also seen in English on a computer.

## Regression

shop 45/45, assistant 69/69, coordinator 56/56, Gift Styling 38/38, platform 145/145.
Node tests: 261 of 262 pass. One checkout test failed after the first version of fix 7; the code was corrected and that test file passes.
The other, `catalogue-media-http.test.cjs`, still fails. It reads the site open on port 5050 and expects the older product image format. It is not part of this cycle.
The sign-in tests (`auth.cjs`) were not run again; sign-in code was not changed.

## Remaining limits

- Card payment stays disabled on the site until a Stripe key is saved in User Secrets.
- A refund is only sent when an admin presses the button.
- When only one of several shops cancels its part, that part is refunded by hand in Stripe. The button refunds the whole order.
- The 24-hour cancellation runs only while Stripe is configured, because the site must first ask Stripe if the order was paid. The check runs every 10 minutes.

## Modified files

- `Web/Services/Payments/PaymentService.cs`, `StripeGateway.cs`, `Web/Services/OrderService.cs`
- `Web/Controllers/Api/OrdersApiController.cs`, `PaymentsApiController.cs`
- `Web/wwwroot/js/eventbox-core.js`
- `Web/wwwroot/Customer/customer.js/customer-checkout.js`, `customer-order-confirmation.js`, `customer-order-unified.js`
- `Web/wwwroot/Customer/customer.css/customer-order-confirmation.css`
- `customer-checkout.cshtml`, `customer-order-confirmation.cshtml`, `customer-order-tracking.cshtml` (versions)
- After approval: `Web/Program.cs`, `Web/Services/Payments/UnpaidCardOrderWorker.cs` (new), `Web/wwwroot/Admin/admin.js/admin-card-refund.js` (new), `customer-ui.js`, `shopowner-order-repository.js`, `admin-orders.cshtml`, and versions in four shop pages
- New: `tests/payment-cycle/pay.cjs`, `tests/payment-cycle/fake-stripe.cjs`, `tests/login-flow-tests/FakeStripe.cs`

Database: no migration, and nothing changed in the real database.

## Suggestions

Approved, applied and tested:

1. A "Refund" button for the admin that sends the refund through Stripe.
2. Cancel card orders that stay unpaid for 24 hours, so their stock returns.
3. Replace the ✓ and "Thank You for Your Order!" with "Complete your payment" while a card order is unpaid.
4. Show the shop's refusal message in Arabic.

## Running the tests

Start the isolated site (`tests/login-flow-tests`, `--auth-ui`) with `ASPNETCORE_HOSTINGSTARTUPASSEMBLIES=LoginFlowTests`,
`FAKE_STRIPE_URL=http://127.0.0.1:53990`, `Stripe__SecretKey=sk_test_fake` and `Stripe__WebhookSecret=whsec_fake` and `Orders__UnpaidCardCheckSeconds=2`, then run `pay.cjs`.
