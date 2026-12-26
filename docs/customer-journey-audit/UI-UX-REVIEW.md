# UI/UX review

All 14 items were approved on 25 Dec 2026 and are implemented in the working tree (not committed). The first picture of each item shows the state before the change. The severities are the reviewer's judgement.

## UX-001 Floating assistant, language and theme buttons

| Field | Detail |
|---|---|
| Page and route | Checkout and shop cards, phone |
| Component | Floating assistant, language and theme buttons |
| Current problem | They cover the left side of form fields and product cards at 390 px. |
| Why it matters | Labels such as Area and Full Address are partly hidden while typing. |
| Severity | High |
| Proposed improvement | Move them to one collapsed button on phones, or hide them on checkout. |
| Affected files | Shared floating controls script and style |
| Expected benefit | Nothing blocks the form |
| Approval status | Approved and implemented |
| What was done | On phones the three buttons sit behind one button. It is hidden on checkout. It can still pass over content while scrolling on other pages; the page end has extra space. |

![UX-001](screenshots/m-cust-checkout.png)

After:

![After UX-001](screenshots/after-ux-001.png)

After:

![After UX-001](screenshots/after-ux-001b.png)

## UX-002 Remaining "Event Box" name

| Field | Detail |
|---|---|
| Page and route | Whole site |
| Component | Remaining "Event Box" name |
| Current problem | Settings, feedback and notification texts say Event Box. |
| Why it matters | Two brand names in one site. |
| Severity | High |
| Proposed improvement | Replace the visible text with ÉLORA. |
| Affected files | Web/Areas/Customer/Views/Pages/customer-{feedback,settings}.cshtml and page scripts |
| Expected benefit | One brand |
| Approval status | Approved and implemented |
| What was done | Customer pages, messages and the tab icon now say Élora. |

![UX-002](screenshots/cust-customer-feedback.png)

## UX-003 Prices

| Field | Detail |
|---|---|
| Page and route | Shop, cart, bookings |
| Component | Prices |
| Current problem | JOD and JD, with and without decimals. |
| Why it matters | Looks inconsistent next to the total. |
| Severity | Medium |
| Proposed improvement | One format everywhere, for example 30.00 JOD. |
| Affected files | Shared price formatting in page scripts |
| Expected benefit | Clear prices |
| Approval status | Approved and implemented |
| What was done | Customer prices, assistant replies and the studio use 0.00 JOD or JOD amounts. The shop owner and admin pages still show JD. |

![UX-003](screenshots/cust-customer-bookings.png)

## UX-004 Title and Back button

| Field | Detail |
|---|---|
| Page and route | Account pages |
| Component | Title and Back button |
| Current problem | Position differs from page to page; My Bookings starts much lower, My Orders touches the top. |
| Why it matters | The page jumps when moving in the menu. |
| Severity | Medium |
| Proposed improvement | One header block: title left, action right, same top space. |
| Affected files | Account page views and styles |
| Expected benefit | Calmer navigation |
| Approval status | Approved and implemented |
| What was done | Same title position on every account page. The extra Back link was removed because the account menu is beside the page. |

![UX-004](screenshots/cust-customer-bookings.png)

After:

![After UX-004](screenshots/after-ux-004.png)

## UX-005 Automatic translation

| Field | Detail |
|---|---|
| Page and route | Whole site in Arabic |
| Component | Automatic translation |
| Current problem | Mixed languages, and wrong words such as "طي البنطلون" for Collapse sidebar. |
| Why it matters | Most visible fault for Arabic readers. |
| Severity | High |
| Proposed improvement | Fixed Arabic text for the menu, shop filters, cart and checkout. |
| Affected files | Navbar, account menu, shop, cart, checkout |
| Expected benefit | Correct Arabic |
| Approval status | Approved and implemented |
| What was done | 300 fixed Arabic phrases for the menu, shop, cart, checkout and account pages. Product names, descriptions and longer texts still use Google Translate. |

![UX-005](screenshots/ar-orders.png)

After:

![After UX-005](screenshots/after-ux-005.png)

## UX-006 Empty page

| Field | Detail |
|---|---|
| Page and route | /Customer/customer-order-tracking without an id |
| Component | Empty page |
| Current problem | One line of text on an empty page. |
| Why it matters | Looks broken. |
| Severity | Low |
| Proposed improvement | A designed empty state with a button to My Orders. |
| Affected files | customer-order-unified.js |
| Expected benefit | Clear next step |
| Approval status | Approved and implemented |
| What was done | Designed empty state with a link to My Orders. |

![UX-006](screenshots/cust-customer-order-tracking.png)

After:

![After UX-006](screenshots/after-ux-006.png)

## UX-007 Card option

| Field | Detail |
|---|---|
| Page and route | /Customer/customer-checkout |
| Component | Card option |
| Current problem | Disabled without a reason. |
| Why it matters | The customer thinks it is an error. |
| Severity | Medium |
| Proposed improvement | Add "Card payment is not available now". |
| Affected files | Web/Areas/Customer/Views/Pages/customer-checkout.cshtml, customer-checkout.js |
| Expected benefit | No confusion |
| Approval status | Approved and implemented |
| What was done | The note "Card payment is not available yet." stays visible. |

![UX-007](screenshots/checkout-light.png)

After:

![After UX-007](screenshots/after-ux-007.png)

## UX-008 Header

| Field | Detail |
|---|---|
| Page and route | /Customer/customer-ai-studio |
| Component | Header |
| Current problem | Different header and title font from the other pages. |
| Why it matters | Feels like another site. |
| Severity | Medium |
| Proposed improvement | Use the shared navigation bar. |
| Affected files | Web/Areas/Customer/Views/Pages/customer-ai-studio.cshtml |
| Expected benefit | Consistency |
| Approval status | Approved and implemented |
| What was done | The customer studio uses the shared navbar, footer, language and theme. The shop owner studio is unchanged. |

![UX-008](screenshots/cust-customer-ai-studio.png)

After:

![After UX-008](screenshots/after-ux-008.png)

## UX-009 Back to shopping

| Field | Detail |
|---|---|
| Page and route | /Customer/customer-ai-recommendation |
| Component | Back to shopping |
| Current problem | Link is stuck to the left edge. |
| Why it matters | Looks unfinished. |
| Severity | Low |
| Proposed improvement | Align it with the page container. |
| Affected files | Page style |
| Expected benefit | Tidy layout |
| Approval status | Approved and implemented |
| What was done | Aligned with the page container. |

![UX-009](screenshots/cust-customer-ai-recommendation.png)

After:

![After UX-009](screenshots/after-ux-009.png)

## UX-010 Icon buttons and fields

| Field | Detail |
|---|---|
| Page and route | Coordinators, notifications, reminders, recipients, search, help |
| Component | Icon buttons and fields |
| Current problem | No accessible name (filter button, delete, more, search, sort). |
| Why it matters | Screen readers announce only "button". |
| Severity | Medium |
| Proposed improvement | Add aria-label values; no visual change. |
| Affected files | The listed views and scripts |
| Expected benefit | Accessibility |
| Approval status | Approved and implemented |
| What was done | Names added. The remaining scan hits are buttons inside closed menus, which have visible text when opened. |

![UX-010](screenshots/cust-customer-recipients.png)

## UX-011 Second menu inside Settings

| Field | Detail |
|---|---|
| Page and route | /Customer/customer-settings |
| Component | Second menu inside Settings |
| Current problem | Repeats the account menu beside it. |
| Why it matters | Two menus for the same thing. |
| Severity | Low |
| Proposed improvement | Remove the inner menu and widen the form. |
| Affected files | Web/Areas/Customer/Views/Pages/customer-settings.cshtml |
| Expected benefit | More room |
| Approval status | Approved and implemented |
| What was done | Inner menu removed, form uses the full width. |

![UX-011](screenshots/cust-customer-settings.png)

After:

![After UX-011](screenshots/after-ux-011.png)

## UX-012 Browser alerts

| Field | Detail |
|---|---|
| Page and route | Reminders, booking, checkout |
| Component | Browser alerts |
| Current problem | Success and errors use the grey browser window; a refused booking also mentions browser storage. |
| Why it matters | Breaks the look and confuses. |
| Severity | Medium |
| Proposed improvement | Use the site message style with one clear text. |
| Affected files | Page scripts |
| Expected benefit | Consistent feedback |
| Approval status | Approved and implemented |
| What was done | Messages and the confirmations that used the browser window use the site style. |

![UX-012](screenshots/reschedule.png)

After:

![After UX-012](screenshots/after-ux-012.png)

## UX-013 List

| Field | Detail |
|---|---|
| Page and route | /Customer/customer-notifications |
| Component | List |
| Current problem | One entry for every status change. |
| Why it matters | Long list for one order. |
| Severity | Low |
| Proposed improvement | Group by order with the latest status. |
| Affected files | customer-notifications.js |
| Expected benefit | Shorter list |
| Approval status | Approved and implemented |
| What was done | One card per order or booking, earlier updates inside it. Read and delete act on the whole card. |

![UX-013](screenshots/cust-customer-notifications.png)

After:

![After UX-013](screenshots/after-ux-013.png)

## UX-014 Empty state and floating buttons

| Field | Detail |
|---|---|
| Page and route | /Customer/customer-wishlist |
| Component | Empty state and floating buttons |
| Current problem | Filters, sort and page numbers show with 0 items; the buttons have another shape and side. |
| Why it matters | Useless controls first. |
| Severity | Low |
| Proposed improvement | Hide them when empty; same buttons as other pages. |
| Affected files | Wishlist view and script |
| Expected benefit | Cleaner page |
| Approval status | Approved and implemented |
| What was done | Search, filters and page numbers are hidden when empty; same floating buttons. |

![UX-014](screenshots/m-cust-wishlist.png)

After:

![After UX-014](screenshots/after-ux-014.png)
