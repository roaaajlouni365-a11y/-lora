# Élora end-to-end checklist

Status key: PASS = observed result at the stated layer; PENDING = not yet verified; FAIL = observed mismatch. Automated fixture checks do not establish live end-to-end success. No real records changed during this session.

| Role / page | Action | Expected | Actual / status |
|---|---|---|---|
| Customer / Home | Open local homepage | Public page loads | PASS, browser rendered homepage |
| Customer / Event Planning | Select category and open service | Event services and provider link appear | PASS, catalogue and service dialog rendered |
| Customer / View coordinator | Open public profile | Verified profile and services section visible | PASS, public profile rendered |
| Customer / View Service | Open service separately | Price, duration, capacity and booking control visible | PASS, service detail and Check Availability & Book rendered; submission untested |
| Customer / Check Availability & Book | Open booking calendar | Dates, availability and continuation control appear | PASS, calendar rendered with available and closed dates; no request submitted |
| Provider / Registration | Register isolated test provider | Pending application | PENDING |
| Admin / Provider verification | Review and approve test application; separately reject another with reason | Correct access and status | PENDING |
| Provider / Profile | Save and publish profile | Public profile visible independently | PENDING, existing profile visibility observed above |
| Provider / Services | Create and publish test service | Active bookable service appears | PENDING |
| Provider / Availability | Set working hours and blocked time | Only full-duration slots offered | PENDING |
| Customer / Service | Submit valid test booking; try missing fields and excess guests | Pending request; invalid inputs blocked | PENDING live |
| Provider / Bookings → Details | Reject separate test request with reason | Customer sees rejection and reason | PENDING live |
| Provider / Bookings → Details | Send final price and terms on test request | Awaiting customer decision | PENDING |
| Customer / My Bookings | Decline offer with reason on separate request | Reason recorded | PENDING |
| Customer / My Bookings | Accept current offer | Full duration rechecked before confirmation | PENDING |
| Provider / Availability | Block offered slot before customer accepts | No confirmation on conflict | PENDING |
| Customer / My Bookings | Reschedule same conflicted request | Details retained, provider reviews again | PENDING |
| Provider / Bookings | Start then complete confirmed test booking | In Progress then Completed | PENDING |
| Customer / Reviews | Rate completed service; try premature or duplicate review | Valid review appears, invalid attempts blocked | PENDING |
| Photographer | Repeat registration through review lifecycle | Independent profile, active service and booking lifecycle | PENDING |
| Activity / Workshop provider | Repeat registration through review lifecycle | Independent profile, active service and booking lifecycle | PENDING |
| Customer / Shop | Browse, filter, customize, cart, checkout and track test order | Correct totals, stock and order status | PENDING live |
| Store Owner / Store | Register, submit, receive approval, publish product and manage stock | Approved store and visible product | PENDING live |
| Store Owner / Orders | Process test order and update fulfillment | Only own items updated; customer sees status | PENDING live |
| Admin / Management | Inspect users, providers, stores, services, orders, reviews, notifications and permissions | Authorized actions and accurate state | PENDING live |
| All roles | Check Arabic/English, RTL, validation, cross-role access, stale offers and duplicate submissions | Consistent UI and server-side boundaries | PENDING live |

## Automated checks

An additional 83 isolated tests passed for store products and services, inquiries, checkout references, tab sessions, admin applications, package building and login resume. Total selected tests: 158 passed, 0 failed.

The server currently limits appointment booking creation to event coordinator services in `CoordinationSync.CreateAsync`; photographer and activity booking support needs separate verification. Their live booking lifecycle remains pending.

75 passed, 0 failed in selected Node fixture tests for guest capacity, coordinator public data, inline rejection, service forms, store workflows and approval, and customer cart. These are isolated tests, not a complete live lifecycle. Run details are in the test files under `tests/`.

## Data protection

Use disposable isolated fixtures or an explicitly authorized test environment for writes. Existing accounts and bookings remain read-only. Database migrations require explicit approval.
