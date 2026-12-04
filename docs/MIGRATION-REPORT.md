# Lamma / Event Box → ASP.NET Core MVC (.NET 10) — migration report

Date: 2026-11-21. See also `docs/INVENTORY.md` (what existed before) and `Web/README.md` (short run guide).

## 1. Solution and how to open it

* Solution: `C:\Users\user\Desktop\EventBox-Final-Merged\EventBox\EventBox.sln` (the existing solution file;
  it already referenced `Web\EventBox.Web.csproj`, which now exists).
* Project: `EventBox\Web\EventBox.Web.csproj` — ASP.NET Core MVC, `net10.0`, EF Core 10.0.15, Identity.
* Visual Studio 2026 (or 2022 with the .NET 10 SDK): **File → Open → Project/Solution →** `EventBox.sln`.
  Set `EventBox.Web` as the startup project and choose the **http** profile.
* Backup of the original project before any change: `EventBox-Final-Merged\_backup-before-mvc-2026-11-21\`
  (byte-identical copy). No git repository was created (none existed; a copy was made instead).

```
Web/
  Program.cs                      auth (Identity + one cookie per area), anti-forgery, routing
  Areas/{Customer,ShopOwner,Coordinator,Admin}/
     Controllers/PagesController.cs   serves the pages at their original URLs
     Views/Pages/*.cshtml              the 125 approved pages (generated, see §3)
  Controllers/AreaPagesController.cs  shared page logic + "/" → customer home
  Controllers/Api/                    State/Sync, Account, Orders JSON endpoints (per area)
  Data/AppDbContext.cs, Data/Entities/*.cs, Data/Migrations/*_InitialCreate.cs
  Services/                           AccountService, OrderService, NotificationService
  Services/Sync/                      one handler per server-backed storage key
  Infrastructure/                     SiteAreas, BootstrapAdmin
  wwwroot/                            original CSS/JS/images/videos (unchanged) + js/eventbox-server-bridge.js
  tools/convert-pages.cjs             page → Razor converter (and --check verifier)
```

## 2. How to run it

From `EventBox\Web` (PowerShell):

```powershell
dotnet user-secrets set "ConnectionStrings:EventBox" "Server=localhost;Database=LammaEventBox_Dev;Trusted_Connection=True;TrustServerCertificate=True"
dotnet tool restore
dotnet ef database update
dotnet run --launch-profile http
```

Open http://localhost:5050 (redirects to `/Customer/customer.html/customer-home.html`).

**First Admin account.** There is no Admin sign-up page, so the app creates the first Admin from User
Secrets when the database has none (nothing else is ever seeded):

```powershell
dotnet user-secrets set "Bootstrap:AdminEmail" "you@example.com"
dotnet user-secrets set "Bootstrap:AdminPassword" "a-long-local-password"
```

Customers, Shop Owners and Event Coordinators register through the existing pages; Shop Owners and
Coordinators are approved by the Admin as before.

**Before/after comparison (Development only).** With `dotnet user-secrets set "Compare:ServeOriginal" "true"`
the untouched original site is also served at `/__original/...`, e.g.
`http://localhost:5050/__original/Customer/customer.html/customer-home.html`.

## 3. Pages migrated

All **125** pages (Customer 38, Shop Owner 40, Event Coordinator 12, Admin 35 — list in `INVENTORY.md`)
are Razor views in `Areas/*/Views/Pages`, served by MVC controllers at their **original addresses**, e.g.
`/shopOwner/shopowner.html/shopowner-orders.html`. Because the URLs and the `wwwroot` folder layout are the
same as the static site, every relative link, stylesheet, script, image and video path works unchanged.
Short URLs redirect to them (`/Customer/cart` → `customer-cart.html`, `/Admin` → dashboard), and wrong
casing (`/shopowner/...`) is redirected to the original folder name.

Conversion (`tools/convert-pages.cjs`): the page markup is copied as-is; `@` is escaped as `@@` for Razor
(renders back to `@`); one line is added after `<head>`:
`<script src="../../js/eventbox-server-bridge.js?v=2"></script>`. No `_Layout` is used (`Layout = null`),
because a shared layout could not reproduce the pages' DOM exactly. `node tools/convert-pages.cjs --check`
verifies every view still matches its source page.

The original HTML/CSS/JS folders were **not deleted** (the brief: keep originals until the replacement is
confirmed). After you have checked the pages yourself, `EventBox/{Customer,shopOwner,EventCoordinator,Admin}`
`/*.html` folders, `EventBox/js` and `EventBox/Share` can be archived — `Web/wwwroot` holds the copies.

## 4. Entities and relationships (EF Core 10, SQL Server)

All taken from fields the existing scripts actually save (see `INVENTORY.md`). Money is `decimal(10,2)`
everywhere. **No relationship cascades deletes** (every FK is `Restrict`): orders, items, inventory movements,
status histories, application history and accounts are never removed with a parent. Deletes in the UI are
soft (`DeletedAt`, `ArchivedAt`, `Status = Archived/Cancelled`).

| Entity | Key relationships / notes |
|---|---|
| `ApplicationUser` (Identity) | `Id` keeps the front-end `usr_…` format; `AppRole` (Customer/ShopOwner/EventCoordinator/Admin, check constraint) + Identity role; approval/access/subscription status; `DeletedAt`; `ProfileJson` keeps extra profile fields the pages save (never passwords). Index on role/status. |
| `ProviderProfile` | 1:1 with user; `ProviderKey` (front-end `providerId`, unique), business details, application stage, approval by/at |
| `ProviderApplicationEvent` | user 1—*; append-only application history |
| `Category` | seeded **Gifts, Flowers, Cakes** only (unique name) |
| `Product` | shop owner 1—*, category *—1; unique `ClientId`; price ≥ 0, stock ≥ 0 checks; index (ShopOwnerId, Status, CategoryId); `ArchivedAt` |
| `ProductVariant`, `ProductImage` | product 1—*; variants are never deleted (made unavailable) |
| `InventoryMovement` | product/variant/actor/order; delta, previous and new stock, reason — append-only |
| `CartItem`, `WishlistItem` | customer → product (wishlist table created, not wired yet — §7) |
| `Order` | customer 1—*; unique `OrderNumber`, unique (Customer, RequestId) for idempotent checkout; check `Total = Subtotal + DeliveryFee` |
| `OrderFulfillment` | order 1—*, one per shop (unique Order+Shop) — a shop only ever sees its own |
| `OrderItem` | order and fulfillment; product/variant snapshot, unit price, quantity > 0 |
| `OrderStatusHistory` | order-level and fulfillment-level status history, append-only |
| `Recipient` | customer 1—*; soft delete |
| `Reminder` | customer 1—*, recipient 0..1, gift product 0..1, payment method 0..1; occasion + date live on the reminder (the UI has no separate occasion records, so there is no Occasion table — documented assumption) |
| `PaymentMethod` | customer 1—*; provider token, brand, last 4, expiry only |
| `Notification` | recipient 1—*; unique (Recipient, EventKey) de-duplication |
| `Review` | customer, provider, product, order or booking; rating 1–5 check; moderation status |
| `CoordinatorService` | coordinator 1—*; `PriceType` Custom/Fixed, nullable price |
| `ProviderAvailability` | coordinator weekly rules / blocked dates (table created, not wired yet — §7) |
| `Booking`, `BookingStatusHistory` | customer, coordinator, service; status history append-only |
| `Conversation`, `Message` | unique (Customer, Coordinator); messages never deleted |
| `SubscriptionPlan`, `ProviderSubscription`, `CustomerSubscription`, `Payment` | payment targets exactly one of order/booking/subscriptions (check constraint) — not wired yet (§7) |
| `AuditLog` | logins, profile changes, account access changes, product/order creation |

Documented assumptions: front-end ids are kept in `ClientId` columns so existing links (`?id=prd_…`) keep
working. Where the pages save many presentation fields (product editor tabs, booking/message details),
the full record is also kept in a `ClientJson` column and returned unchanged; the typed columns are
authoritative and always override it (price, stock, status, ownership, category).

## 5. Migration `InitialCreate` and how to apply it

* Migration: `Web/Data/Migrations/20261121153419_InitialCreate.cs` (36 tables + `__EFMigrationsHistory`).
* **Applied** to the local SQL Server (`localhost`, SQL Server 2025, Windows authentication) as a **new**
  database `LammaEventBox_Dev`. Verified after applying: 37 tables, the migration row, categories
  Gifts/Flowers/Cakes, the 4 roles, 0 users/products/orders.
* The existing database `EventBoxDB` (from your earlier SQL script) was **not touched**; no database was
  dropped or overwritten. (A temporary `LammaEventBox_Test` database used for the end-to-end tests below was
  created and dropped by this migration session.)

Visual Studio Package Manager Console (Default project: `EventBox.Web`):

```
Update-Database -Migration InitialCreate
```

dotnet CLI (from `EventBox\Web`):

```powershell
dotnet tool restore
dotnet ef database update
```

For a future model change: `Add-Migration <Name>` / `dotnet ef migrations add <Name> -o Data/Migrations`.

## 6. Local SQL Server and connection string

* The connection string is read from `ConnectionStrings:EventBox`. It is stored in **User Secrets**
  (`UserSecretsId 0eb29969-423f-4295-b209-c4a4e2bbe23b`, outside the project folder) — never in
  `appsettings*.json`. Current value: `Server=localhost;Database=LammaEventBox_Dev;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=False` (Windows auth, no password).
* For SQL authentication or another server, set your own value with `dotnet user-secrets set ...` or the
  environment variable `ConnectionStrings__EventBox`. `appsettings.Local.json` is git-ignored if you prefer a file.
* LocalDB also works: `Server=(localdb)\MSSQLLocalDB;Database=LammaEventBox_Dev;Trusted_Connection=True`.
* If the setting is missing, the app stops at start-up with a message that shows the exact command.

## How the pages use the database now

The page scripts are unchanged and still read and write browser storage. The new
`wwwroot/js/eventbox-server-bridge.js` makes SQL Server the source of truth:

1. Before any page script runs it loads `/{area}/api/state` — the current user's data, already scoped by
   the server — into the storage keys the scripts read.
2. When a page saves a server-backed key, the write goes to `/{area}/api/sync`; the server validates it,
   saves only what this user may change, and returns the stored value, which replaces the page's copy. A
   rejected save shows the server's message and the page's own "could not be saved" path runs.
3. Sign-in/registration/provider onboarding call ASP.NET Core Identity; checkout, order status changes and
   cancellation call `OrderService` (prices and stock from the DB, one transaction).

Security: Identity password hashing and lockout (5 attempts / 10 min), rate-limited account endpoints,
one HttpOnly cookie per area (`/Customer`, `/shopOwner`, `/EventCoordinator`, `/Admin` — keeps the
original "different role per tab" behaviour), anti-forgery token on **every** POST (header
`X-XSRF-TOKEN`), and every user/shop/owner id is taken from the signed-in user on the server, never from
the request. A Shop Owner's state contains only its own products, inventory, orders (only its own items and
fulfillment) and none of the other shops' data. Demo accounts seeded by `eventbox-core.js` are stripped and
can never sign in.

Verified end-to-end (temporary test database, real pages in the browser): Admin sign-in; Shop Owner
registration → onboarding → Admin approval (+ notification); product creation (decimal price, Cakes,
stock movement); customer registration, catalogue, add to cart in the product popup, checkout (49.00 +
3.00 = 52.00, stock 6→4, cart cleared, notifications to shop/customer/admin); Shop Owner sees only its
part of the order and confirms it; customer cancellation restores stock with a movement; recipients and
reminders saved; coordinator registration → approval → service → customer booking → coordinator confirms
with a quoted price → messages both ways. Refused as expected: a second shop editing/claiming the first
shop's product or order, categories other than Gifts/Flowers/Cakes, negative prices, a tampered checkout
price, ordering more than the stock, a customer completing a booking, any POST without the anti-forgery
header.

## 7. Not yet wired to the database (still browser storage only), and why

| Feature (keys) | Why |
|---|---|
| Subscriptions and payments (`eb.payments`, `eb.subscriptionPlans`, `shopSubscriptions`, `customerSubscription`, admin payments/payouts) | The pages record **demo** payments whose outcome is chosen in the UI. There is no payment gateway, so storing them as real payments would be false. Tables exist; the server does **not** block Shop Owners for subscription status. |
| Annual automatic gift delivery (reminder "Automatic" mode) | Stored with address/consent, but **no order is ever placed automatically** — there is no scheduler and no real payment method, so it must not be described as working. The yearly **reminder** feature works as before (notifications created by `eventbox-core.js` are saved for the customer). |
| Saved payment methods (`paymentMethods`) | Browser-only demo cards (brand/last 4); a real gateway token is needed before saving them server-side. Reminders therefore keep no payment-method link on the server. |
| Wishlist (`eb.wishlist.*`) | Table created; simple to add next. |
| Reviews/feedback (`reviews`, `adminReviews`, `shopOwnerReviews`, `customerFeedback`, `adminFeedback`) | Several overlapping legacy keys with migration flags; needs a mapping decision. `Review` table is ready. |
| Coordinator availability (`eventCoordinatorAvailability`) | Table ready; the booking page's slot check still uses the browser copy. |
| Coupons, promotions, returns/refunds, complaints, contact messages, content management, roles/permissions, admin/shop/customer settings, gift preferences, admin profile | Admin and shop tools with no server model in the brief; still demo storage. |
| Admin "add provider" invitation (`createProviderApplication`) and Admin-created services (`adminServices`) | Invitation sets a random password and needs an email/password-setup flow. |
| Legacy keys (`adminProducts`, `shopOwnerProducts`, `products`, `adminOrders`, `shopOrders`, …) | Read by the scripts for old data only; new data uses the canonical keys above. |

## 8. Design confirmation

Nothing was redesigned. CSS, JS, images, fonts and videos in `wwwroot` are byte-identical copies of the
originals (verified with `diff -r`). Every served page was compared with its original file: all 125 are
byte-identical except the one added bridge `<script>` line in `<head>`. A rendered comparison of all 125
pages at 1440×900 (every element's position, size, colour, background, font family/size/weight, display,
visibility, opacity) found **no differences**, with one data-only exception: `customer-search-results.html`
in the original shows a provider card for the fictional "Demo Event Box" shop that `eventbox-core.js` seeds;
the migrated page shows the existing empty state because demo accounts are no longer created.

Known differences that are not visual: the bridge script makes one synchronous request on page load (and on
each save); signing out now signs that role out in every tab of the same browser (one cookie per area);
static texts written into the approved design (e.g. "4.9 (24 reviews)" on the product popup) are part of
the design and were left unchanged — they are not database statistics. Pre-existing issue left as is:
`customer-order-confirmation.html` has two elements with `id="customerName"`, so the card shows "-".

The original Node test suite gives the same result before and after (104 of 118 pass; the same 14 tests
fail on the untouched backup — they predate this migration).
