# Change log

All changes are uncommitted in the working tree. No schema, price, payment or visual change. No package added.

| Path | Reason and updated behaviour | Previous behaviour | Bug | Verification |
|---|---|---|---|---|
| Web/wwwroot/shopOwner/shopowner.js/shopowner-{orders,order-details,customers,customer-details,calendar,feedback,messages,returns-refunds,product-details}.js | A `safeHtml` helper escapes these values in each page script. | The script ran in the shop owner session. | BUG-001 | Fixed and retested on Orders with the same order: nothing ran, the text is shown |
| Web/wwwroot/Customer/customer.js/customer-{recipients,reminders,feedback,payment-methods}.js | Same helper. | Rendered as HTML. | BUG-002 | Fixed and retested on recipients, reminders and feedback |
| Web/Controllers/PageDataKeys.cs | Added the key to the page data list. | "This request cannot be rescheduled." | BUG-003 | Fixed and retested: dialog opens prefilled and the booking moved from 11 to 12 January 2027. |
| Web/Services/Sync/CoordinationSync.cs | For customers, date, time, place, guests, notes and price keep their stored values outside RescheduleRequest. | The stored date, time and place changed, and the coordinator could no longer quote. | BUG-004 | Fixed and retested: forged values ignored; quote and reschedule still work. |
| Web/Services/Sync/CoordinationSync.cs | Local time is derived from startAt in Asia/Amman. | Accepted. | BUG-005 | Fixed and retested: refused with the working-hours message; a valid slot is accepted. |
| Web/Controllers/AreaPagesController.cs | Added the key. | Defaults were shown. | BUG-006 | Fixed and retested. |
| Web/Controllers/AreaPagesController.cs | Added the five keys used by the overview. | 0 in every box. | BUG-007 | Fixed and retested: 4 bookings and 1 reminder shown. |
| Web/wwwroot/Customer/customer.js/customer-coordinator-details.js | The lookup accepts both ids. | "This coordinator profile is not available." | BUG-008 | Fixed and retested. |
| Web/wwwroot/Customer/customer.js/customer-search-results.js, Web/wwwroot/Customer/customer.js/customer-category-shop.js | Link opens the shop page filtered by that provider. | 404 (`customer-provider-details` does not exist). | BUG-009 | Fixed and retested: 3 products of the provider listed. |
| Web/wwwroot/Customer/customer.js/customer-reminders.js | Null-safe selector. | Exception on a missing link element. | BUG-010 | Fixed and retested. |
| Web/wwwroot/Customer/customer.js/customer-reminders.js | Validation added. | Saved. | BUG-011 | Fixed and retested |
| Web/wwwroot/Customer/customer.js/customer-product-page.js | Accepts both address forms. | The unfiltered shop. | BUG-012 | Fixed and retested. |
| Web/wwwroot/Customer/customer.js/customer-{cart,checkout,order-confirmation,order-unified}.js, Web/wwwroot/shopOwner/shopowner.js/shopowner-{orders,order-details}.js | The message is part of the package label (escaped). | Stored but never shown to the shop; the cart showed the raw key `giftMessage`. | BUG-013 | Fixed and retested on cart, checkout, confirmation, tracking and the shop order window |
| Web/wwwroot/js/eventbox-server-bridge.js | 400/401 show a session message; other server messages are passed through. | "The server could not be reached." | BUG-014 | Fixed and retested. |
| Web/Services/Sync/EngagementSync.cs | An owned delivered order or completed booking is now required. | Stored as Pending. | BUG-015 | Fixed and retested. |
| Web/Services/Sync/SyncCore.cs, Web/Services/Sync/CoordinationSync.cs | Bookings and messages share one type, size and encoding check. | Stored (the pages did not render it). | BUG-016 | Fixed and retested: HTML refused, PNG accepted. |
| Web/Services/Ai/Studio/EloraStudioService.cs | Both statuses count. | Only status "Approved" counted, while moderation writes "Published". | BUG-017 | Fixed, builds |
| Web/wwwroot/Customer/customer.js/customer-account-shell.js | Selector handles both. | No badge. | BUG-018 | Fixed and retested (visible in `screenshots/d-settings.png`). |
| 19 views in `Web/Areas/Customer/Views` and `Web/Areas/ShopOwner/Views/Pages` | `audit-1` added to the version of the changed scripts, so browsers load the new files | Old version text | all | Pages loaded in the retest |
| `docs/customer-journey-audit/` | These reports and screenshots | - | - | - |

## Approved changes, 25 Dec 2026

| Files | Change |
|---|---|
| `customer.js/customer-ui.js`, `customer.css/customer-ui.css` (new), loaded by the customer views | Site messages, confirmation, phone button, fixed Arabic phrases, account header, empty states |
| `Views/Shared/_EloraStudioMain.cshtml` (new), `_EloraStudio.cshtml`, `customer-ai-studio.cshtml`, `Share/elora-studio.js` | Customer studio inside the shared page |
| Customer scripts and views, `eventbox-core.js`, `eventbox-brand.js`, `AccountService.cs` | Élora name, JOD |
| `Services/Ai/*`, `OrderService.cs`, `BillingSync.cs` | JOD in displayed text only; no amounts changed |
| `eventbox-transactions.js` | Shows the server reason |
| `customer-settings`, `customer-notifications`, `customer-wishlist`, `customer-checkout`, `customer-category-shop` | UX-007, 011, 013, 014, OPEN-01, OPEN-02 |
| `shopowner-add-product` view and script, `shopowner-product-repository.js` | Occasions field |
| `Program.cs`, `UsersSync.cs` | Response headers; fewer public provider fields |
| `favicon.ico` (new) | Élora icon |
| `tests/customer-cart-regression`, `tests/midnight-theme`, `tests/ai-customer-tests` | Expectations updated |

No payment, price, booking rule or database structure was changed.

Limit: `eventbox-server-bridge.js` got a new version only on the checkout page. Other pages may use the cached copy until the browser refreshes it; the only difference is the wording of errors.

The style changes in `customer-orders-paged.css`, `customer-order-unified.css`, `customer-palette.css` and the style version in the customer views were there before this audit and were kept.

## Account menu and page clean-up, 25 Dec 2026

| Files | Change |
|---|---|
| `customer-account-shell.js`, `customer-ui.css`, account views | The account menu is fixed beside the page on every account page, folds to icons with one menu button, and keeps its state and scroll position. Its script now loads in the head and holds the first paint, so the menu does not appear late |
| `customer-ai-studio.cshtml` | Account menu added for signed-in customers |
| `customer-bookings.cshtml` | Subtitle, visible count and scroll bar removed |
| `customer-personal-pages.js`, `customer-ui.css` | Reminders and Recipients: search and filter on one line, above the calendar |
| `customer-wishlist.cshtml` | Gift helper moved from the page end to a slim row under the heading |
| `customer-subscription.cshtml` | Intro texts removed, plan cards moved up and widened |

## Test data left in the development database

- Account `audit.customer2@elora.test` with one recipient, reminders, settings, feedback, messages, two pending reviews, a cart with a few items, and bookings that are Cancelled or Completed.
- Four orders of the demo customer: one Delivered, three Cancelled with stock restored. One cancelled order has a test tag as the customer name. The cancelled package order notified two other shops inside the site.
- Items in the demo customer's cart.
- Password reset messages as files in `Web/App_Data/outbox`. No real email was sent.

## Settings spacing and repeated review invitation, 25 Dec 2026

- Settings: section subtitles removed, spacing reduced. The account menu fits a laptop screen and its fold button stays visible.
- My Orders and order tracking did not load the customer's saved reviews and dismissed invitations, so the "Your order has arrived!" window came back for purchases already reviewed, and the server correctly refused the duplicate. Both pages now load these two lists (`Web/Controllers/AreaPagesController.cs`).
- Checked: no window for a customer whose deliveries are all reviewed; "Maybe later" is remembered; a new review is saved as Pending and the window does not return.
- Test data: two Pending 4-star reviews by the demo customer on order EV-MY2U8Y59J7WXUK.

## Shop owner and coordinator menu, page spacing and dark mode, 25 Dec 2026

- Shared fixed menu for shop owner and coordinator (`Share/elora-provider-nav.js/.css`): stays in place between pages, folds with the same motion as the customer menu, remembers its state.
- Owner AI Studio is a normal owner page with the menu and the owner colours.
- Owner page titles share the first row with the account chip; content starts about 90px from the top (was up to 198px). My Profile fits a 1536x730 window without scrolling.
- Unread notifications are white rows with a coloured edge; only the selected category chip is filled.
- Coordinator pages use the shop owner menu colours, button shapes and page spacing.
- Dark mode: the old burgundy owner palette in `eventbox-dashboard-theme.css` now uses the midnight tokens; remaining burgundy, blush and white patches for customer, owner, coordinator and admin are mapped in `elora-dark-theme.css`. Two analytics charts read their colours from CSS variables.
- `midnight-theme.test.cjs` expects 129 full pages (owner AI Studio became one).
- Known, not changed: `shopowner-returns-refunds` seeds sample requests on first open; saving them fails for a second shop because the client ids already exist, so the page shows "Changes could not be saved".

## Dark mode on every admin, coordinator and shop owner page, and pop-up fixes, 25 Dec 2026

- Scanned the admin, coordinator and shop owner pages, including hidden dialogs, for burgundy, blush or white patches and for low-contrast text and icons. Fixes are in `elora-dark-theme.css` (`?v=midnight-5`). The pop-up host loads the same version.
- Shop owner "Edit product" and other detail pop-ups opened the login page, because the shared pop-up host is an Admin page. The product editor now opens its own page and the other owner pop-ups use a new owner host, `shopowner-product-details.cshtml`.
- Admin order, booking, customer, service and subscription details showed "not found": the host page only received product data. It now receives the data of the requested page (`AreaPagesController.cs`). Opening takes about 4 seconds, so the dialog shows a spinner.
- Links without `.html`, such as admin "Add service" (previously a 404), open in the pop-up again.
- `midnight-theme.test.cjs` expects 130 full pages.
- Known, not changed: the shop owner customer details pop-up reads the old browser-only customer list, so it still shows "Customer Not Found".

## Shop owner customer details and returns, 25 Dec 2026

- Customer details compared text ids as numbers, so every customer was "not found" (this corrects the last note of the previous section). It now finds the customer by id and shows the shop's own orders and bookings for them. Built-in sample customers were removed.
- "Add Note" and the notes card are hidden there: notes have no table, so they were never saved.
- "Message" opens the full messages page. A shop can only reply to conversations a customer started, as before.
- `PageDataKeys.cs` had a wrong key name for `shopowner-returns-refunds` (`shopReturnsRefunds`). The page saw no data and tried to save four sample requests. It now reads the shop's real requests, and shows the empty state when there are none.
- `elora-dark-theme.css` is now `?v=midnight-6` and the pop-up host `?v=midnight-6`.

## Dark mode hover colours and coordinator chat, 25 Dec 2026

- Table rows in dark mode turned near-white under the pointer (coordinator bookings). They now use `--dark-hover`.
- The assistant's "Sign in" button was gold text on gold; also fixed: homepage preview in admin content management, payment step number, small admin labels, booking button icon and the pending-orders badge.
- Coordinator's own Arabic messages sat on the left: `margin-inline-start` follows the bubble's own (rtl) direction. The rule now uses `margin-left:auto`.
- Hover, focus and pressed colours were scanned on the admin, coordinator, shop owner and main customer pages.
- `elora-dark-theme.css?v=midnight-7`.

## Faster page switching and menu badges, 25 Dec 2026

- `eb.bookings` and `eventCoordinatorAvailability` loaded every provider's profile and service photos (megabytes) only to read a name. They now read the few fields they show. The JSON output is byte-identical (compared before and after for admin, customer and coordinator).
- Coordinators no longer receive other providers' profiles in `eb.users.v1`, as shop owners already did not.
- The SQL connection uses larger packets (`PacketSize = 16383`).
- Server wait on the test copy: coordinator dashboard 1321 → 207 ms, coordinator bookings 1421 → 194, customer bookings 2572 → 270, customer account 1758 → 35. The HTML of coordinator pages went from 8.2 to 3.1 MB.
- Folded menus: the count sits beside the icon instead of over it (customer, coordinator, shop owner).
- The shop owner dashboard did not receive `eb.orders`, so orders, pending orders and recent orders always showed 0.

## Shop owner Analytics shows real numbers, 25 Dec 2026

- Removed the sample products, services, revenue history and the fixed growth percentages. The page now reads the shop's own orders, bookings, customers, reviews and coupons (`PageDataKeys.cs`), with the same order list as the dashboard.
- Revenue, the chart and top products count delivered orders and completed bookings. Periods over a month are grouped by month. Empty sections show a short note.

## Prototype wording, one currency label and shop owner feedback, 25 Dec 2026

- Removed "prototype" wording from customer Help, Payment Methods and Subscription, and shop owner Finances and Payouts.
- Admin and shop owner pages, scripts and pop-ups now write JOD, as the customer pages do. Prices, calculations and the assistant's reading of "JD" are unchanged.
- `shopowner-feedback.js` compared text ids as numbers, so the view button opened nothing. It now compares them as text.
- `shopowner-review-details.js` has the same comparison but no page loads it; left as is.
- Changed scripts have a new `?v=`.

## Real password change for every role, 25 Dec 2026

- The admin and shop owner "Change Password" forms only showed a success message; the password never changed. They now call the server, and customers (Settings) and coordinators (Profile) have the same form.
- `POST /{area}/api/account/change-password` checks the current password, uses the same rule as the reset page (8 characters, an uppercase letter and a number), counts wrong attempts towards the 5-attempt lockout and writes `PASSWORD_CHANGED` to the audit log. Other sessions are signed out; the current one stays. The usual "Your password was changed" notice is sent.
- Shared script: `Share/elora-change-password.js`. No database change.
- Test: `tests/login-flow-tests --password-only --role=login-test|shop|coordinator|admin`, on a temporary database that it deletes. 20 of 20 for each role.

## A booking cannot be completed before it starts, 25 Dec 2026

- `CoordinationSync.cs` refuses "Completed" while the booking's start time is in the future, for coordinators and Admin. The page shows the same message, and the coordinator's "Mark complete" button is disabled until then.
- "Start service" is still allowed before the start time.
- Test: `tests/subscription-verification` now checks that early completion is refused and that completion works after the start time.

## Analytics in the shop owner menu, 25 Dec 2026

- `shopowner-shell.js` lists Analytics after Reviews, on every shop owner page (`?v=analytics-1`).

## Platform cycle audit, 25 Dec 2026

- Orders saved at the same moment no longer fail with error 500; the server retries.
- Shop owner and admin pages show and search the order and booking numbers the customer sees. The owner sees the full address.
- Admin dashboard, orders, order tracking and bookings show the real records, and tracking updates are saved.
- Provider Reviews, Profile, Messages and Dashboard pages now receive the bookings, so reviews, counters and new conversations work (`PageDataKeys.cs`).
- A dropped connection on order tracking shows a clear message.
- Test: `tests/platform-cycle/cycle.cjs`. Full report: `docs/platform-cycle-audit/REPORT.md`.

## Arabic labels and price offer label, 25 Dec 2026

- `eventbox-brand.js`: Google Translate no longer translates text that is already Arabic, which produced wrong words. Menu labels and page headings have a fixed Arabic text. Other English text is still translated by Google.
- My Bookings shows "Price offer received" and the offered price while an offer is waiting for the customer.

## Customer and sign-in cycle audits, 25 Dec 2026

- A booking request filled by a visitor is kept through sign-in, in the same tab, for 30 minutes.
- After sign-in the customer returns to the latest task, or to the private page that was opened.
- The server applies the same password rule to customer registration as to recovery.
- Registration and recovery messages have Arabic text. The first homepage circle keeps its photo when an activity has none.
- Test: `tests/auth-cycle/auth.cjs`. Reports: `docs/customer-cycle-audit/REPORT.md` and `docs/auth-cycle-audit/REPORT.md`.

## Six approved interface changes, 25 Dec 2026

- Booking request: visitors see "Sign in to send request".
- Gift recommendations: the best match has one label, and prices are written "10.00 JOD".
- Password updated: the coloured block is removed in the light and dark themes.
- Sign-in: the wrong password message mentions the 10 minute wait after 5 attempts.
- Forgot password: the Back button has a fixed Arabic label.

## Shopping cycle audit, 25 Dec 2026

- An order removes only the ordered products from the cart.
- Checkout shows current prices and stock after a refused order, with Arabic messages for both cases.
- The shop price filter handles letters and reversed limits, and the panel shows the active filters after returning from a product.
- Details: `docs/shopping-cycle-audit/REPORT.md`.
- Approved interface changes: sort menu beside the shop search, no sideways scrolling on order tracking, empty delivery method hidden, and "ORDER RECEIVED" on the confirmation page.

## Occasion cycle audit, 25 Dec 2026

- Shop filters stay with the address they were used on, so one occasion never appears under another or under the full shop.
- "عيد الميلاد" is recognised as a birthday.
- Details: `docs/occasion-cycle-audit/REPORT.md`.
- Graduation and Wedding added to the homepage tiles, the shop filter and the product form.
- The open occasion is shown above the products and can be removed there.

## Gift Styling cycle audit, 25 Dec 2026

- Pictures and files up to 1 MB now arrive complete in the coordinator and shop chats. Files over about 3 KB were refused before.
- The coordinator chat accepts a picture without text, and checks that a file really is the type it claims.
- Test: `tests/gift-styling-cycle/gift.cjs`. Report: `docs/gift-styling-cycle-audit/REPORT.md`.

## Coordinator request cycle audit, 25 Dec 2026

- The server keeps the customer's requirements, guests, place and date when the coordinator updates a booking.
- An unanswered price offer is marked "Closed" when its request is rejected or cancelled, and each offer appears once in the status history.
- The coordinator's bookings page fits phone screens, and long links wrap.
- Test: `tests/coordinator-cycle/coord.cjs`. Report: `docs/coordinator-cycle-audit/REPORT.md`.

## Photography cycle audit, 25 Dec 2026

- Services without a photo display correctly on the public profile, in the booking window and in the provider's list.
- `tests/coordinator-cycle/coord.cjs` can run as a photographer or activity provider, and holds 47 checks.
- Report: `docs/photography-cycle-audit/REPORT.md`.
- Approved changes: photographer wording, "Portfolio" tab, "Suggest another time" button, and correct hours wording.
- Chat links that use the provider's public number open the existing conversation.

## Approved Gift Styling and Coordinator suggestions, 25 Dec 2026

- Customer: image hint in the request form, "Request changes" beside the offer, the new request opens after sending, and a coordinator link on Gift Styling.
- Coordinator: "Cancel booking" for a confirmed booking, with a required reason.
- "Booking details updated" is no longer shown, and a resend with the same date is recorded as changed details.

## Activities cycle audit, 25 Dec 2026

- Activities, workshops and photography services are always listed under their own group on the services pages.
- The server refuses a booking without a number of guests or participants.
- Report: `docs/activities-cycle-audit/REPORT.md`.

## Approved Activities suggestions, 25 Dec 2026

- Activity providers are called "activity provider", and guests are "participants", on their cards, pages, bookings and messages.
- The details window of an activity shows its price, duration and participant limit, and opens that activity.

## AI Assistant cycle audit, 25 Dec 2026

- The assistant recommends photographers, coordinators, activities and workshops, not only products.
- Exclusions and allergies are respected, and a request can be refined (cheaper, others, new budget, new preference).
- Test: `tests/ai-assistant-cycle/ai.cjs`. Report: `docs/ai-assistant-cycle-audit/REPORT.md`.
- Approved changes: photographer starter button, product card when a purchase is refused, and the round phone button hidden while the assistant is open.
- "I want to buy a gift" is treated as a search.

## Checkout & Payment cycle (26 December 2026)

- Card orders must be paid before the shop can accept them.
- After a failed or cancelled card payment the customer can choose cash on delivery.
- The card page is closed when an order is cancelled, rejected or changed to cash. Admins are told when a paid order needs a refund.
- Report: `docs/payment-cycle-audit/REPORT.md`.
- Approved additions: admin Refund button for cancelled paid orders, cancellation of card orders unpaid for 24 hours (only with Stripe configured), Complete Your Payment title, and Arabic refusal messages for the shop.

## Order Status cycle (26 December 2026)

- Security: notes in the shop's Order Tracking page are added as text, so customer text cannot run as code.
- Customers see why an order was rejected, and Arabic statuses in My Orders.
- Admin Analytics names every order status; Total Revenue leaves out rejected orders.
- Report: `docs/order-status-cycle-audit/REPORT.md`.
- Approved additions: Completed and Reviewed steps on the tracking page; admin totals in JOD.
- Admin Analytics now receives payments, services and subscriptions; it showed 0 for them before.

## Admin cycle (26 December 2026)

- Feedback page shows the real customer messages instead of invented ones.
- "Unlist Coordinator" hides the services everywhere and stops new requests.
- Categories, Customers, Services and Product details pages show real numbers. Changes that cannot be saved say so.
- Security: the admin's product note stays private; record ids with HTML are refused.
- Report: `docs/admin-cycle-audit/REPORT.md`.
- Approved suggestions applied: Categories and Feedback in the admin menu, a product hidden by the admin stays hidden for the shop, a notification when feedback is answered, buttons that could not work removed.

## Coordinator dashboard cycle (26 December 2026)

- Dashboard counts all upcoming bookings, the calendar shows bookings after midnight on the right day, and the unread counts are on every coordinator page.
- Report: `docs/coordinator-dashboard-cycle-audit/REPORT.md`.
- Approved suggestions: "In progress" and "Completed" cards on the dashboard, a service the admin stops stays stopped, dashboard rows open the booking itself, and a service can be started only from the day of the booking.

## My Account cycle (26 December 2026)

- Changing the email keeps the person signed in on this device, for every role.
- The notification switches in customer Settings are respected, for notifications and emails.
- An occasion is announced once, and a reminder that was read stays read.
- Profile phone and birth date are checked, and payment notifications open the order.
- Report: `docs/my-account-cycle-audit/REPORT.md`.

## AI answers with the model running (26 December 2026)

- Gift Finder: a product that matches the customer's interest is shown even when the model leaves it out.
- Assistant: damaged or returned orders get the refund answer, and "How do I become a provider?" explains how to create a provider account.
- Test: `tests/ai-assistant-cycle/ai.cjs`, with `fake-ollama.cjs`. Report: `docs/ai-assistant-cycle-audit/REPORT.md`.

## Gifts chosen by personality (26 December 2026)

- Assistant and Gift Finder: describe the person ("هادية وبتحب البساطة") and the AI reads the character, then real products are ranked by their own descriptions, with the reason shown. Usually about 3 seconds.
- Assistant: "كم رسوم التوصيل؟" gives the checkout price. Empty gift boxes and children's cakes are not offered to adults.
- Texts: the waiting messages say "a few seconds", and the Gift Finder's last field invites character words.
- Settings: `Ai:Features:GiftPersonality`, `Ai:RankGiftsWithModel` (off), `Ai:KeepAliveMinutes`. Restart the site.
- Test: `tests/ai-assistant-cycle/personality.cjs`. Report: `docs/ai-assistant-cycle-audit/REPORT.md`.
- Second round: the character is read right for 28 of 30 unseen descriptions (24 before), traits are rarely added, disliked things are not traits, and the model is prepared when the site starts.
- Third round: 25 characters instead of 15, the person's hobby is noticed, a hobby with no product is said plainly, no lilies for homes with cats, no sweets for someone on a diet. A described person takes about 4 seconds.
- Assistant colours: the text of link buttons such as "Sign in" is readable again (white on burgundy), in both themes. The page palette was overriding it.

## Better answers, coming back to the chat, and provider menus (26 December 2026)

- Assistant: several people in one message are read and served one by one, with a reason for each product in natural sentences. "ليش اخترتهم؟" explains the choice. If nothing has a coffee flavour within the budget, the answer says so.
- Message limits per 10 minutes: Gift Finder 8 to 100, reading a gift request 20 to 200, assistant 20 to 300 (`appsettings.json`).
- Coming back from a product: the assistant opens again with the same conversation at the same place, and the Celebration Studio keeps its tab, form and results (browser session only, per signed-in customer).
- Celebration Studio, Gift DNA: the relationship saved with the recipient is used, and the reasons are plain sentences ("اخترته لأختك لأن وصفه بيذكر الشوكولاتة").
- Shop Owner and Coordinator side menus have the colours of the customer account menu, in both themes, with round count badges. The Shop Owner menu now also counts unread messages and notifications.
- Files: `GiftVoice.cs` (new), `GiftPersonality.cs`, `GiftEvidence.cs`, `EloraAssistantService.cs`, `EloraStudioService.cs`, `elora-assistant.js`, `elora-studio.js`, `eventbox-brand.js`, `elora-provider-nav.css`, `shopowner-shell.js`. Restart the site.

## Everyday questions and a stronger reading of people (26 December 2026)

- Assistant: payment, delivery, discounts, wrapping, address, password, best sellers, contact and small talk are answered from what the site really does, in Arabic or English. Unusual wording is understood by meaning.
- Personality: the model compares each person with three similar examples. New descriptions read right: 25 of 30. "Cheaper" with no cheaper product keeps the products on the screen.
- Files: `EloraAssistantService.Everyday.cs`, `QuestionMeaning.cs`, `SupportArabic.cs`, `PersonExamples.cs` (new), `EloraAssistantService.cs`, `SiteKnowledgeService.cs`, `GiftPersonality.cs`, `appsettings.json`. Restart the site and give it about two minutes to prepare the model.
- Test: `tests/ai-assistant-cycle/personality.cjs everyday`. Report: `docs/ai-assistant-cycle-audit/REPORT.md`.

## Clear answers to every question (27 December 2026)

- Assistant: 14 new subjects are answered (pick-up, sending to someone else, changing an order, allergies, custom designs, abroad, invoices, large quantities, booking, reminders and more), in short lines.
- The model never writes text about the site; it only chooses the meaning or the page. This removed an invented answer about a showroom.
- Files: `EloraAssistantService.Everyday.cs`, `EloraAssistantService.cs`, `QuestionMeaning.cs`, `SiteKnowledgeService.cs`, `SupportArabic.cs`, `AiOptions.cs`. Restart the site and wait about two minutes.
- Test: `tests/ai-assistant-cycle/personality.cjs everyday` (400 questions). Report: `docs/ai-assistant-cycle-audit/REPORT.md`.
- "Did you mean ...?" buttons and a support link appear when the assistant is not sure of a question. About 370 more phrasings are known. Tests: `personality.cjs buttons` and `personality.cjs everyday` (559 questions).
- The assistant refuses requests for passwords or other customers' data, explains how it chooses, and reads two people in one message. Discussion questions: `docs/ai-assistant-cycle-audit/DISCUSSION-QUESTIONS.md`. Test: `personality.cjs everyday:discussion`.

## Everyday conversation, 27 Dec 2026

| Files | Change |
|---|---|
| `Web/Services/Ai/Assistant/TalkMeaning.cs`, `EloraAssistantService.Chat.cs`, `EloraAssistantService.cs`, `SiteKnowledgeService.cs` | Ordinary talk and one-word messages are understood and answered; the last two messages help to understand the next one |
| `Web/appsettings.json`, `Web/Services/Ai/AiOptions.cs`, `GiftPersonality.cs` | The new `EloraTalk` feature is registered and warmed up |
| `tests/ai-assistant-cycle/talk.json`, `personality.cjs`, `everyday.json` | 80 messages of talk and 20 requests that must stay requests |
| `EloraAssistantService.Chat.cs`, `EloraAssistantService.cs`, `GiftLexicon.cs`, `personality.cjs` | A message that only tells the budget ("الرينج 50", "معي خمسين", "my range is 50") adjusts the last request |
