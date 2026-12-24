# Subscription verification

Verification used a fresh SQL Server catalog named with the EloraSubscriptionTest_ prefix and fixture-only customer, admin, coordinator, photographer, and activity accounts. The application used port 5092 and a connection-string override. No existing application records were edited. Schema was created only for the fresh fixture database with EnsureCreated. No migrations were created or applied. SMTP was disabled for the isolated app.

## Results

| Scenario | Result | Evidence |
| --- | --- | --- |
| Coordinator booking lifecycle | PASS browser and SQL integration | Customer submitted request, provider sent offer, customer accepted, provider started and completed service |
| Photographer booking lifecycle | PASS browser and SQL integration | Same sequence, with expiry inserted after confirmation and completion still succeeding |
| Activity/workshop booking lifecycle | PASS browser and SQL integration | Participant selection, request, offer, acceptance, start, completion |
| Expired subscriptions block requests, offers and confirmation | PASS SQL integration for all three subtypes | Actual production sync handlers with transactional database writes and rejected responses |
| Expired subscriptions stop bookings on public services | PASS SQL integration for all three subtypes | Public service stays listed with bookingAvailable=false while owner projection preserves data |
| Expired publishing blocked, draft editing permitted | PASS SQL integration for all three subtypes | Inactive to Active transition rejected, Draft edit saved |
| Confirmed bookings remain executable after expiry | PASS SQL integration all three, browser photographer | Confirmed to In Progress to Completed while subscription was expired |
| Pending requests paused and preserved | PASS SQL integration all three | Projected subscriptionPaused flag and confirmation rejection, followed by acceptance after renewal |
| Renewal restores access | PASS SQL integration all three, genuine Stripe sandbox/browser activity | Activity provider expired before successful card payment, then service date and time selectable after return |
| Genuine Stripe declined test card | PASS browser | Hosted sandbox reported card declined for the designated test number |
| Unpaid and failed payment cannot activate or extend access | PASS SQL/payment integration with simulated Stripe HTTP responses | Pending stays pending, failed payment and subscription persisted as Failed, previous expiry unchanged |
| Genuine Stripe successful test payment | PASS browser and persisted state | Hosted sandbox checkout returned through normal production confirmation handler, subscription Active, payment Paid |
| Duplicate concurrent webhook delivery | PASS controller/database integration | Production webhook controller, fixture signing secret, genuine paid Stripe test session re-read by production gateway, expiry and notification counts unchanged |
| Invalid webhook signature | PASS controller integration | Invalid signature rejected |
| Late failure after captured payment | PASS controller/database integration | Already paid subscription stays Paid and Active |
| Remaining paid time preserved | PASS SQL/payment integration with simulated Stripe HTTP responses | Nine existing days plus thirty purchased days retained |
| Successful payment without application return | PASS payment/controller integration, external delivery BLOCKED | A second genuine sandbox payment used an intentionally nonexistent return path so application return handler never ran. The app stayed Pending until a locally signed fixture webhook was delivered to the production controller. Controller re-read genuine paid Stripe session, then activated subscription |
| Provider and admin notifications | PASS browser and SQL integration | New booking notifications visible to provider/admin, subscription activation to provider and payment notification to admin |
| Stripe-origin automatic webhook delivery | BLOCKED | No configured Stripe webhook secret and no Stripe CLI or forwarding endpoint available |

The controller webhook tests simulate delivery, not Stripe's external network delivery or Stripe's retry infrastructure. The production signature verification and Stripe API re-read execute normally against the sandbox session.

## Fixes found during verification

- Subscription checking now runs before duplicate booking detection. Previously an expired provider's duplicate request could receive a successful response before subscription validation.
- Subscription configuration now includes testMode. Previously the subscription UI could show production-style payment text even with a sandbox key configured.

## Automated runs

- Booking/access integration run passed 57 checks across the three provider subtypes.
- Genuine sandbox paid-session webhook replay passed 10 checks.
- Genuine sandbox no-return payment webhook processing passed 11 checks.
- Simulated Stripe response/payment integration passed 11 checks.
- Existing service, subtype, guest-count and released-slot Node regression tests passed 10 tests.
- Application and test harness built successfully. Existing compiler/package warnings remain.

## Reproduction

Run from the EventBox solution directory. The harness refuses any database without its exact test prefix and generated-name shape. Its descriptor is stored in the OS temporary directory. Fixture credentials are test-only.

```powershell
dotnet run --project tests/subscription-verification/SubscriptionVerification.csproj --artifacts-path "$env:TEMP/elora-subverify-artifacts" -- seed
dotnet run --project tests/subscription-verification/SubscriptionVerification.csproj --artifacts-path "$env:TEMP/elora-subverify-artifacts" -- run
dotnet run --project tests/subscription-verification/SubscriptionVerification.csproj --artifacts-path "$env:TEMP/elora-subverify-artifacts" -- payment-integration
```

Seed creates a fresh catalog. The run command is intended for that fresh fixture. Payment-check and webhook-check require the corresponding genuine paid sandbox sessions created during browser testing. They must not be represented as offline tests.

The isolated databases are retained for reviewing the test evidence. Production port 5050 was not restarted or replaced. The last testMode API fix was compiled after browser testing, so its displayed label still needs browser re-verification on the rebuilt server.
