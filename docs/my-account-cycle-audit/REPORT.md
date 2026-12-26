# My Account cycle: audit report

Date: 26 December 2026. Tested on an isolated site with a temporary database.

## Workflow

Expected (diagram): My Account → Personal Profile (edit, save), My Orders (track), My Service Requests (track), My Bookings (track), Wishlist (add to cart), Notifications (view related details), Account Settings (change password).

Actual: every step works. Differences:

| Diagram | Site |
|---|---|
| My Service Requests and My Bookings are two items | One page, My Bookings. A request is a booking with the status Pending, and it has its own tab |
| Wishlist | Called "Favorites" on the page and in the side menu. It holds products only |
| Seven items | The side menu also has Overview, AI Studio, Reviews, Messages, Reminders, Recipients, Subscriptions and Payment Methods |
| Change Password under Account Settings | The same. My Profile also has a reset link by email |

## Counts

| Test IDs | PASS | FIXED & RETESTED | FAIL | BLOCKED | NOT TESTED | REQUIRES APPROVAL |
|---|---|---|---|---|---|---|
| 37 | 26 | 11 | 0 | 0 | 0 | 0 |

`tests/my-account-cycle/account.cjs`: 65 of 65 after the fixes.

## Bugs fixed

1. **Changing the email signed the customer out.** The new email was saved, but the next page asked for a sign-in. This device now stays signed in and other devices are signed out. The fix is shared, so shops and coordinators get it too.
2. **An email with a character such as `'` broke the account's password change.** Such emails are accepted everywhere now.
3. **The notification switches in Settings did nothing.** Order Updates, Booking Updates, Occasion Reminders, Subscription Updates and Email Notifications are now respected. The "Order placed" receipt, payments and messages are always sent inside the site.
4. **One occasion was announced twice,** once by the server and once by the page. It is announced once now.
5. **A reminder that was read became unread again** on the next page. It stays read now.
6. **Profile accepted a phone number without digits,** and the server also accepted a birth date in the future and empty values. They are refused with a message. Older saved values are left as they are.
7. **"Payment received" and "Payment refunded" opened the list of orders.** They open the order itself now.
8. **A visitor who opened a Favorites link was sent home after signing in.** The page now returns, like the other account pages.

## Test cases

| Test ID | Scenario | Expected Result | Actual Result | Status | Evidence |
|---|---|---|---|---|---|
| ACC-01 | 7 account pages: customer, visitor, shop, coordinator | Customer only; visitors sign in and return | Favorites did not return. Correct now | FIXED & RETESTED | account.cjs |
| ACC-02 | Sign out | Account pages closed | As expected | PASS | account.cjs |
| PRO-01 | Edit all fields and save | Saved and shown after a reload | As expected | PASS | account.cjs, browser |
| PRO-02 | Change own role or status | Ignored | As expected | PASS | account.cjs |
| PRO-03 | Change or read another customer's profile | Not possible | As expected | PASS | account.cjs |
| PRO-04 | Used or invalid email, empty name, wrong phone or birth date | Refused with a message | Phone, birth date and empty values were accepted. Refused now | FIXED & RETESTED | account.cjs, browser |
| PRO-05 | HTML in a field | Shown as text | As expected | PASS | account.cjs |
| PRO-06 | New email | Saved | As expected | PASS | account.cjs, browser |
| PRO-07 | Still signed in after a new email | Yes | Was signed out. Correct now | FIXED & RETESTED | account.cjs, browser |
| PRO-08 | Other devices after a new email | Signed out | As expected | PASS | account.cjs |
| PRO-09 | Sign in with the new and the old email | New only | As expected | PASS | account.cjs |
| ORD-01 | My Orders | Own orders | As expected | PASS | account.cjs, browser |
| ORD-02 | Track an order after the shop accepts it | New status | As expected | PASS | account.cjs, browser |
| ORD-03 | Track another customer's order | Refused | As expected | PASS | account.cjs |
| SRV-01 | Service request | Listed as Pending | As expected | PASS | account.cjs |
| SRV-02 | Price offer on the request | Shown | As expected | PASS | account.cjs |
| BKG-01 | Offer accepted | Confirmed booking | As expected | PASS | account.cjs |
| BKG-02 | Another customer's booking | Not visible | As expected | PASS | account.cjs |
| WSH-01 | Save twice; unknown product | Once; ignored | As expected | PASS | account.cjs |
| WSH-02 | Another customer reads or empties it | Not possible | As expected | PASS | account.cjs |
| WSH-04 | Add to Cart from Favorites | In the cart, still a favorite | As expected | PASS | account.cjs, browser |
| WSH-05 | Sold-out favorite | Shown as sold out, refused | As expected | PASS | account.cjs |
| NTF-01 | Order and booking notifications | Linked to their record; Open shows it | As expected | PASS | account.cjs, browser |
| NTF-02 | Another customer reads, deletes or sends one | Not possible | As expected | PASS | account.cjs |
| NTF-03 | Mark as read, delete | Saved | As expected | PASS | account.cjs |
| NTF-06 | Open a payment notification | The order | Opened the list. Correct now | FIXED & RETESTED | Browser |
| SET-01 | Save settings; another customer's settings | Saved; not possible | As expected | PASS | account.cjs, browser |
| SET-03 | Order Updates off | No status notifications | Still sent. Correct now | FIXED & RETESTED | account.cjs |
| SET-04 | Booking Updates off | No booking notifications; the coordinator is still told | Still sent. Correct now | FIXED & RETESTED | account.cjs |
| SET-07 | Email Notifications off | No emails, still told in the site | Still sent. Correct now | FIXED & RETESTED | account.cjs, email folder |
| REM-02 | Occasion announced by the page and the server | Once | Twice. Correct now | FIXED & RETESTED | account.cjs, database |
| REM-03 | Reminder that was read | Stays read | Became unread. Correct now | FIXED & RETESTED | account.cjs |
| REM-04 | Occasion Reminders off | Not announced | Still sent. Correct now | FIXED & RETESTED | account.cjs |
| PWD-01 | Wrong current, weak, same or empty password | Refused with a message | As expected | PASS | account.cjs, browser |
| PWD-02 | Change the password | This device stays, others are signed out, only the new one works | Failed for an email with `'`. Correct now | FIXED & RETESTED | account.cjs, browser |
| PWD-05 | Visitor changes a password | Refused | As expected | PASS | account.cjs |
| UI-01 | Overview, Profile, Notifications and Settings in Arabic at phone width | No sideways scrolling | As expected | PASS | Browser |

## Remaining issues

- A test customer in the local development database (Audita Tester) has Order Updates switched off. That account gets no order status notifications from now on. Other customers have everything on.
- "Marketing Messages" and "Personalized Recommendations" are saved, but nothing on the site uses them (suggestion 1).
- `tests/auth-cycle/auth.cjs` was not run again in this cycle. Sign-in, sign-out and password change are covered by `account.cjs`; password recovery and registration errors are not.

## Modified files

- `Web/Controllers/Api/StateApiController.cs`, `Web/Services/Sync/UsersSync.cs`, `Web/Program.cs`: email change, profile rules, characters allowed in an email
- `Web/Services/NotificationService.cs`, `Web/Services/ReminderDeliveryWorker.cs`, `Web/Services/Sync/CustomerSync.cs`: notification switches, reminders
- `Web/Controllers/AreaPagesController.cs`: Favorites returns after sign-in
- `customer-profile.js`, `customer-notifications.js` and their two views (`?v=`)
- New: `tests/my-account-cycle/account.cjs`

Database changes: none. No migration.

## Regression

| Suite | Result |
|---|---|
| my-account | 65/65 |
| ai-assistant | 69/69 |
| shopping | 45/45 |
| payment | 63/63 |
| coordinator, photographer, activity | 56/56 each |
| coordinator-dashboard | 68/68 |
| gift-styling | 38/38 |
| order-status | 62/62 |
| admin | 119/119 |
| platform | 145/145 |
| Node tests | 261/262. The failure is the known `catalogue-media-http.test.cjs` |

## Suggestions (not applied, need approval)

1. Hide the "Marketing Messages" and "Personalized Recommendations" switches, because they have no effect.
2. Ask for the current password before the email is changed. Someone who finds the account open could otherwise take it over.
3. Short messages at the bottom right ("Added to your cart") are partly covered by the round buttons. Move them up.
4. Dark mode: section titles in Settings and the top of My Profile show a box in a different shade.
5. Side menu: the customer's name is half hidden under "Collapse sidebar" on some pages.
6. Settings: password errors are in the normal text color, not red.
