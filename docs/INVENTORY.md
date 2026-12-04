# Lamma / Event Box — project inventory (before migration)

Taken on 2026-11-21 from `C:\Users\user\Desktop\EventBox-Final-Merged`. A verified copy of everything
inspected is in `_backup-before-mvc-2026-11-21\` (522 files, checksums identical to the originals).

## Folders

| Folder | Contents |
|---|---|
| `EventBox/Customer/` | `customer.html/` (38 pages), `customer.css/` (48), `customer.js/` (45, incl. the built React carousel `glassy-carousel.bundle.js`) |
| `EventBox/shopOwner/` | `shopowner.html/` (40 pages), `shopowner.css/` (52), `shopowner.js/` (53, incl. product/order/service repositories) |
| `EventBox/EventCoordinator/` | `coordinator.html/` (12 pages), `coordinator.css/` (4), `coordinator.js/coordinator-app.js` |
| `EventBox/Admin/` | `admin.html/` (35 pages), `admin.css/` (49), `admin.js/` (49, incl. the shared popup host) |
| `EventBox/js/` | Shared logic: `eventbox-core.js` (accounts, tab sessions, notifications), `eventbox-marketplace.js` (repositories/scoping), `eventbox-transactions.js` (checkout, order/booking status), `eventbox-brand.js`, `eventbox-login-video.js` |
| `EventBox/Share/` | Brand CSS, palette, categories (`eventbox-categories.js`), popup page templates (`eventbox-popup-templates.js`, 448 KB), logos, 3 videos, 32 event photos, category images |
| `EventBox/ui/` | Source of the React/Tailwind/Framer Motion carousel (`GlassyCarousel.jsx`), already compiled into `customer.js` |
| `EventBox/tests/` | Node test suite (118 tests) + reports |
| `database-for-visual-studio-later/` | Earlier SQL design (`EventBoxDB-complete.sql`, `EventBoxDB-additions.sql`) and a static schema viewer — used as a reference for the EF model |
| `EventBox.zip`, `EventBox-Cycles.html` | Archive / cycle notes (not part of the app) |

`EventBox/EventBox.sln` already pointed at `Web\EventBox.Web.csproj`, which did not exist; the new project
was created at exactly that path. There was no git repository.

Stray file: `System.Management.Automation.Internal.Host.InternalHost` (a 298-byte HTML stub that loads
the popup host) — an accidental PowerShell redirection, not used by any page.

## Pages per role (125)

* **Customer (38):** about, account, ai-recommendation, ai-suggestions, bookings, budget-preferences, cart,
  categories, category-products, checkout, contact, coordinator-details, coordinator-messages, coordinators,
  feedback, forgot-password, help, home, how-it-works, login, notifications, order-confirmation,
  order-details, order-tracking, orders, payment-methods, profile, ready-packages, recipient-details,
  recipients, refund-cancellation-policy, register, reminders, reviews, search-results, settings,
  subscription, wishlist.
* **Shop Owner (40):** add-product, analytics, availability, bookings, business-profile, calendar,
  categories, contact, coupons, customers, dashboard, earnings, feedback, finances, forgot-password, help,
  inventory, login, messages, notifications, onboarding, order-tracking, orders, payment-history, payment,
  payouts, pending-approval, products, profile, promotions, register, reports, returns-refunds, reviews,
  service-packages, services, settings, subscription, support, verification.
  (Service/booking/calendar/availability pages are redirected to the dashboard by `requireRole` — services
  belong to Event Coordinators.)
* **Event Coordinator (12):** bookings, calendar, dashboard, login, messages, notifications,
  pending-approval, profile, register, reviews, services, subscription.
* **Admin (35):** analytics, bookings, calendar, categories, complaints, contact-messages,
  content-management, coordinators, coupons, create-booking, customers, dashboard, feedback,
  forgot-password, help, login, messages, notifications, order-tracking, orders, payments, payouts,
  product-details (**shared popup host** for 23 detail/edit pages of all roles, rendered from
  `eventbox-popup-templates.js`), products, profile, promotions, provider-verification, providers,
  reminders, returns-refunds, reviews, roles-permissions, services, settings, subscriptions.

## How the front end works

* Every page loads `eventbox-core.js` → `eventbox-marketplace.js` → `eventbox-transactions.js` → page
  scripts → `eventbox-brand.js` (order preserved in the migration).
* **Sessions** are per browser tab (`sessionStorage` `eb.session.v1` + a tab id in `window.name`), so
  different roles can be signed in in different tabs. Business data is shared in `localStorage`.
* `eventbox-core.js` seeds three fictional demo accounts (`*@eventbox.demo`, plain-text passwords) on every
  page load except the Shop Owner login.
* All authorization (ownership of products/orders, approvals) was client-side only ("frontend demo").

## Browser storage keys → features

| Key | Feature | Records |
|---|---|---|
| `eb.users.v1` | accounts of all roles, provider applications, approval/access status, profile fields, `applicationHistory` | user |
| `eb.session.v1` (tab) | current tab session | — |
| `shopProducts` (+ legacy `adminProducts`, `shopOwnerProducts`, `products`) | products with `providerId`/`shopOwnerId`, category, price, stock, variants, images, `stockAdjustmentHistory` | product |
| `eb.inventoryMovements` | stock movements (order reservations, restorations, manual changes) | movement |
| `eb.cart.{customerId}`, `eb.wishlist.{customerId}` | cart lines / wishlist items | line |
| `eb.orders` (+ legacy `adminOrders`, `shopOrders`, …) | orders with items, delivery, per-shop `fulfillments` and status history | order |
| `eventCoordinatorServices` (+ `shopServices`, `adminServices`) | coordinator services | service |
| `eventCoordinatorAvailability` | coordinator weekly hours / blocked dates | rule |
| `eb.bookings` | service bookings with status history | booking |
| `eb.coordinatorMessages` | customer ↔ coordinator chat (incl. Zoom invites, attachments) | message |
| `customerRecipients` | gift recipients (name, relationship, birthday, gender, age, interests, notes) | recipient |
| `customerReminders` | occasion reminders (occasion, date, budget, yearly, 30/14/7/1-day alerts) + optional gift plan (product, variant, Reminder/Automatic mode, address, payment method, consent) | reminder |
| `eb.notifications.v1` (+ `customerNotifications`, `adminNotifications`, `shopOwnerNotifications`) | in-app notifications | notification |
| `eb.payments`, `adminPayments`, `eb.subscriptionPlans`, `shopSubscriptions`, `adminSubscriptions`, `customerSubscription` | demo subscription payments (outcome chosen in the UI, `demo:true`) | payment |
| `paymentMethods` | saved cards — brand, last 4, expiry only | method |
| `reviews`, `adminReviews`, `shopOwnerReviews`, `customerFeedback`, `adminFeedback` | reviews and feedback with moderation | review |
| `shopOwnerCoupons`/`adminCoupons`, `shopOwnerPromotions`/`adminPromotions`, `shopOwnerReturnsRefunds`/`adminReturnsRefunds`, `adminComplaints`, `contactMessages`, `adminContent`, `adminRoles`, `*Settings`, `adminProfile`, `giftPreferences` | admin/shop tools | various |
| `eb.audit.v1` | login audit | entry |
| `eb.pendingShopping`, `eb.pendingCustomerAction`, `eb.checkoutIntent.v1`, `eb.pendingPackageBuilder`, `eb.pendingShopSubscription.v1`, `lastOrder`, `selectedCategory` | in-flight UI state | — |

## Data relationships (as used by the scripts)

* User 1—0..1 provider profile (Shop Owner or Event Coordinator; `providerId` key, application history).
* Shop Owner 1—* Product (`providerId`/`shopOwnerId`); Product *—1 Category (exactly Gifts, Flowers, Cakes;
  legacy "Birthday Gifts"/"Gift Boxes" map to Gifts); Product 1—* Variant, 1—* Image, 1—* InventoryMovement.
* Customer 1—* Order; Order 1—* Fulfillment (one per shop, own status + history); Fulfillment 1—* OrderItem
  (product snapshot); Order/Fulfillment 1—* status history; Order 1—* InventoryMovement.
* Customer 1—* CartItem / WishlistItem → Product.
* Coordinator 1—* Service 1—* Booking *—1 Customer; Booking 1—* status history.
* Customer *—* Coordinator through Conversation 1—* Message.
* Customer 1—* Recipient 1—* Reminder; Reminder 0..1→ Product (gift plan) and 0..1→ PaymentMethod.
* User 1—* Notification; Customer 1—* PaymentMethod; Provider/Customer 1—* Subscription 1—* Payment.
* Review → Customer and one of Product/Order/Booking/Provider, with moderation status.
