# Customer test results

Audit build of the working tree on `http://localhost:5052` (Development, startup jobs skipped, database `LammaEventBox_Dev`), Chrome driven by scripts, 24-25 Dec 2026. The user's own site on 5050 was frozen in the Visual Studio debugger for most of the audit, so it was not used for the results below.

"Evidence" names a screenshot in `screenshots/`, a bug ID, or the audit script that produced the result (scripts and their output are in the session scratch folder, not in the repository).

| Status | Tests |
|---|---|
| Passed | 47 |
| Fixed and retested | 19 |
| Failed | 1 |
| Blocked | 5 |
| Not executed | 6 |
| Not implemented | 1 |
| Total | 79 |

| Test ID | Journey | Scenario | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|---|
| CT-001 | Homepage | Section order | Approved order | Hero, four circles, featured, occasions, gift finder, services, feedback, footer (a quote band and the gift finder sit between approved sections) | Passed | t: r4, screenshots |
| CT-002 | Homepage | Four circular categories open the right pages | Correct targets | Activities, Gift Styling, Coordinators, Photographers all correct | Passed | crop |
| CT-003 | Homepage | Broken images or script errors | None | None | Passed | r4 |
| CT-004 | Homepage | Internal links (133 addresses) | All open | 5 pointed to a missing provider page, now corrected | Fixed and retested | BUG-009 |
| CT-005 | Homepage | Shop by occasion shows products | Products | Birthday 25, Anniversary 14, Valentine's Day 4 (one of them a temporary test tag), Congratulations 18, Other 8 | Fixed and retested | OPEN-01 |
| CT-006 | 3D boutique | Loads and starts | Starts | 1.7 s on the test machine, software rendering | Passed | x0.png |
| CT-007 | 3D boutique | Scroll through shelves, assembly, ribbon, reveal | Stages in order | All seven sampled positions correct | Passed | x3, x5, x6.png |
| CT-008 | 3D boutique | Reverse scroll | Returns to the earlier stage | Same stage shown | Passed | t-3d |
| CT-009 | 3D boutique | Refresh half way | Same stage, no blank screen | The Foundation shown at the same position | Passed | x-refresh.png |
| CT-010 | 3D boutique | Skip Experience | Goes to the homepage sections | Position 5412, the first section | Passed | t-3d2 |
| CT-011 | 3D boutique | Mobile 390 px | Works, no sideways scroll | Works | Passed | x-mobile.png |
| CT-012 | 3D boutique | Tablet | Works | Not opened at a tablet size | Not executed |  |
| CT-013 | 3D boutique | Frame rate and long-run memory on the real GPU | Smooth | Skipped: the laptop had GPU blue screens | Not executed |  |
| CT-014 | Registration | Empty, bad email, weak password, mismatch, duplicate | Clear messages | Clear messages | Passed | t-reg |
| CT-015 | Registration | Valid account | Created and signed in | Created and signed in | Passed | t-reg |
| CT-016 | Authentication | Login and logout | Work | Work | Passed | t-reg |
| CT-017 | Authentication | Protected pages when signed out (6) | Redirect to login | Redirected | Passed | t-reg |
| CT-018 | Authentication | Forgot and reset password, link reuse | Works once | Works, reuse refused | Passed | t-reset |
| CT-019 | Authentication | Fingerprint / Face ID sign in | Works | Needs a real device | Blocked |  |
| CT-020 | Authentication | Remember me across a browser restart | Stays signed in |  | Not executed |  |
| CT-021 | Profile | Edit with validation, persists | Saved | Saved | Passed | t-prof |
| CT-022 | Profile | Change password while signed in | Available | No such function | Not implemented | OPEN-04 |
| CT-023 | Profile | Change email address | Works safely |  | Not executed |  |
| CT-024 | Profile | Account overview counts | Real counts | Real counts | Fixed and retested | BUG-007 |
| CT-025 | Profile | Settings persist | Saved values shown | Shown | Fixed and retested | BUG-006 |
| CT-026 | Profile | Language and Appearance fields in Settings | Applied | Dark, light, Arabic and English applied and kept after reload | Fixed and retested | OPEN-02 |
| CT-027 | Profile | Recipients: add, HTML in name | Shown as text | Shown as text | Fixed and retested | BUG-002 |
| CT-028 | Profile | Reminders: load, past date | No error, refused | Correct | Fixed and retested | BUG-010, 011 |
| CT-029 | Profile | Reminders: negative budget | Refused | Refused | Passed | r1 |
| CT-030 | Discovery | Product list, search, filter, sort | Correct | Correct | Passed | t-disc |
| CT-031 | Discovery | View Provider | Provider products | 3 results | Fixed and retested | BUG-009 |
| CT-032 | Product | Details, add to cart, out of stock | Correct | Correct, disabled when out of stock | Passed | t-disc, t-edge |
| CT-033 | Product | Back keeps category and sort | Kept | Kept | Fixed and retested | BUG-012 |
| CT-034 | Personalization | Gift message kept through the order | Shown to customer and shop | Shown | Fixed and retested | BUG-013 |
| CT-035 | Gift styling | Package builder: rules, refresh, double click, total | Correct | Correct | Passed | t-pkg |
| CT-036 | Booking | Calendar, slot, capacity, double submit | One valid booking | Correct | Passed | t-book |
| CT-037 | Booking | Coordinator quote, accept, confirm | Confirmed at the quoted price | Confirmed at 90 JD | Passed | t-book2 |
| CT-038 | Booking | Decline a quote with a reason | Closed | Cancelled | Passed | r3 |
| CT-039 | Booking | Double booking, past, closed hours, over capacity | Refused | Refused | Passed | t-book3 |
| CT-040 | Booking | Claimed time different from the reserved time | Refused | Refused | Fixed and retested | BUG-005 |
| CT-041 | Booking | Change a sent booking outside reschedule | Ignored | Ignored | Fixed and retested | BUG-004 |
| CT-042 | Booking | Reschedule | Date changes | Changed | Fixed and retested | BUG-003 |
| CT-043 | Coordinators | Open from a service | Profile | Profile | Fixed and retested | BUG-008 |
| CT-044 | Coordinators | Messages both ways of display, HTML as text | Safe | Safe | Passed | t-svc |
| CT-045 | Coordinators | Attachment types | Only permitted types | HTML refused, PNG accepted | Fixed and retested | BUG-016 |
| CT-046 | Photography | Photographers list | Only photographers | 1 photographer | Passed | last2 |
| CT-047 | Photography | Full photographer booking | Booked | The provider has no bookable availability | Blocked | OPEN-03 |
| CT-048 | Activities | Activity providers list | Only activity providers | 1 provider | Passed | last2 |
| CT-049 | Activities | Full activity booking | Booked | No bookable availability | Blocked | OPEN-03 |
| CT-050 | AI assistant | Model unavailable: clear fallback, English and Arabic | Notice and real catalogue results | Correct, 3.7-4.5 s | Passed | t-ai |
| CT-051 | AI assistant | Empty and too long text | Refused | 400 and 413 | Passed | t-ai2 |
| CT-052 | AI assistant | Live model answers, accuracy, hallucinations | Correct | Ollama was not running; not started because of the GPU problem | Blocked |  |
| CT-053 | AI tools | Gift recommendation, budget, studio without the model | Database results | 3.3-4.3 s | Passed | t-ai3 |
| CT-054 | Wishlist | Add, list, remove, empty state | Works | Works | Passed | t-prof2 |
| CT-055 | Wishlist | Add to cart from favorites | Line added | Quantity went from 1 to 2 | Passed | w |
| CT-056 | Cart | Guest cart, quantities, merge at login | Kept | Kept | Passed | t-cart |
| CT-057 | Checkout | Validation and cash order, total | One order, JD 125 | One order after three quick clicks | Passed | t-check |
| CT-058 | Checkout | Offline while placing the order | Message, no duplicate | Correct | Passed | t-edge |
| CT-059 | Checkout | Expired session | Told to sign in again | Correct | Fixed and retested | BUG-014 |
| CT-060 | Payment | Stripe sandbox: success, decline, cancel | Works | No Stripe test keys configured; option is disabled | Blocked |  |
| CT-061 | Confirmation | Items, totals, gift message | Correct | Correct | Passed | r2 |
| CT-062 | Tracking | Pending to Delivered seen by the customer | Each step | Each step | Passed | t-life |
| CT-063 | Tracking | Invalid status jumps, cancel after delivery | Refused | Refused | Passed | t-life |
| CT-064 | Tracking | Cancel restores stock | Restored | Restored for 3 products | Passed | t-cancel |
| CT-065 | Notifications | Created for orders and bookings; mark all as read | Kept after reload | 11 to 0, kept | Passed | t-last |
| CT-066 | Reviews | Booking review goes to approval | Pending | Pending | Passed | t-rev |
| CT-067 | Reviews | Review without a purchase | Refused | Refused | Fixed and retested | BUG-015 |
| CT-068 | Reviews | Admin approves, review appears | Published | Admin account not used without permission; covered only by the review-flow program | Not executed |  |
| CT-069 | Security | Another customer's order, booking, data | Refused | Refused | Passed | t-reg |
| CT-070 | Security | Missing anti-forgery token | 400 | 400 | Passed | t-reg |
| CT-071 | Security | Script injection customer to shop | Not executed | Not executed | Fixed and retested | BUG-001 |
| CT-072 | Responsive | 24 pages at 1920, 1440, 1280, 1024, 768, 390, 360 px | No sideways overflow | None | Passed | t-resp |
| CT-073 | Accessibility | Text contrast below 3:1, 8 pages, light and dark | None | None found (text over images is not measured) | Passed | t-theme |
| CT-074 | Accessibility | Names for buttons and fields | All named | 17 pages scanned; only buttons inside closed menus are reported, and they have text | Fixed and retested | UX-010 |
| CT-075 | Accessibility | Screen reader session | Usable |  | Not executed |  |
| CT-076 | Language | Arabic right-to-left, 4 pages | No overflow | Correct layout; partly untranslated, see UX-005 | Passed | ar-*.png |
| CT-077 | Regression | `review-flow-tests` program | Passes | 24 checks passed | Passed | cs1 |
| CT-078 | Regression | `customer-flow-tests` program | Passes | 86 checks passed | Passed | cs2 |
| CT-079 | Regression | Node suite | All pass | One failure, present before the audit (OPEN-11). Four files that hard-code port 5050 hung there and passed when sent to 5052 (23 tests) | Failed | n1, n2, h-* |

## After the approved changes (25 Dec 2026)

| Check | Result |
|---|---|
| 17 pages at 7 widths (360 to 1920) | No horizontal overflow |
| 11 pages in Arabic, right to left | No overflow |
| Checkout with cash, then cancel the order | Passed, order cancelled |
| Messages, confirmation, grouped notifications, empty favorites | Passed |
| Shop owner saves and clears product occasions | Passed, test value removed |
| Studio plan without the AI model | Plan returned after about 10 s |
| Homepage 3D frame with the new framing header | Loads |
| Node suite | 260 of 261 passed; the one failure is `catalogue-media-http` (OPEN-11), present before the audit |
| customer-flow-tests / review-flow-tests | 88 and 24 checks passed |

Three test expectations were updated because an approved change altered them: JD to JOD (two tests) and the number of full pages, 127 to 128, because the studio is now a full page. The updated `ai-customer-tests` were not run.
