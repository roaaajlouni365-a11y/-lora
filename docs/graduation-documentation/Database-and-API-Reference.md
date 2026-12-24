# ÉLORA Database and API Reference

This file supports the graduation report. The columns were read from the live local database on 24 December 2026. PK means primary key, FK means foreign key and UQ means unique.

## Additional API endpoints

The main endpoints are in Section 3.6 of the report.

| Purpose | Method and endpoint | Access |
|---|---|---|
| Anti-forgery token | GET `/{area}/api/account/csrf` | Public |
| Shared sign-in and sign-out | POST `/Customer/api/account/login-any`, `/{area}/api/account/logout` | Public; signed-in user |
| Provider onboarding | POST `/shopOwner/api/account/provider-onboarding` | Shop owner |
| Passkeys | POST `/{area}/api/passkey/register-options`, `register`, `login-options`, `login` | Signed-in user; public for sign-in |
| Order list and details | GET `/{area}/api/orders`, `/{area}/api/orders/{id}` | By role and owner |
| Product and service images | GET `/Customer/api/catalogue-images/{id}`, `service-images/{id}/{index}`, `provider-images/{id}/{field}` | Public, visible records |
| Coordinator image | GET `/EventCoordinator/api/service-images/{id}/{index}` | Service owner |
| Gift options and last result | GET `/Customer/api/ai/gift-recommendations/options`, `latest` | Customer data for last result |
| Assistant lookup | POST `/Customer/api/ai/assistant/lookup` | Customer |
| Customer studio | GET `settings`, `categories`, `calendar`; POST `plan`, `dna`, `gifts`, `calendar`, `calendar/ideas`, `saved-plan`, `remove-saved-plan` under `/Customer/api/ai/studio` | Customer |
| Shop studio | GET `/shopOwner/api/ai/studio/shop`; POST `copy` | Shop owner |
| Payment settings and return | GET `/Customer/api/payments/config`, `return` | Public setting; payment session |
| Subscriptions | GET `/{area}/api/payments/subscription-config`, `subscription-return`; POST `subscription-checkout` | Customer, shop or coordinator |
| Provider documents | GET and POST `/{area}/api/provider-documents`, GET `/{id}` | Provider owner or admin |
| Review moderation | POST `/Admin/api/review-moderation` | Admin |
| Admin messages | POST `/Admin/api/notifications/send`; GET `/Admin/api/support`, `users`, `unread`, `detail`; POST `action` | Admin |
| AI health | GET `/Admin/api/ai/health` | Admin |

## Data dictionary

### AdminRolePermissions

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| RoleId | bigint | FK | No | Links to the admin role |
| Permission | nvarchar(60) |  | No | Permission name |

### AdminRoles

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| Name | nvarchar(80) |  | No | Display name |
| Description | nvarchar(300) |  | Yes | Description text |
| AccessLevel | nvarchar(24) |  | No | Access level label |
| SystemRole | bit |  | No | Built-in role flag |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |

### AspNetRoleClaims

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| RoleId | nvarchar(450) | FK | No | Links to the Identity role |
| ClaimType | nvarchar(max) |  | Yes | Claim name |
| ClaimValue | nvarchar(max) |  | Yes | Claim value |

### AspNetRoles

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | nvarchar(450) | PK | No | Row identifier |
| Name | nvarchar(256) |  | Yes | Display name |
| NormalizedName | nvarchar(256) | UQ | Yes | Upper-case name for lookup |
| ConcurrencyStamp | nvarchar(max) |  | Yes | Change stamp managed by Identity |

### AspNetUserClaims

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| UserId | nvarchar(450) | FK | No | Account that owns the row; links to the user account |
| ClaimType | nvarchar(max) |  | Yes | Claim name |
| ClaimValue | nvarchar(max) |  | Yes | Claim value |

### AspNetUserLogins

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| LoginProvider | nvarchar(450) | PK | No | Sign-in provider |
| ProviderKey | nvarchar(450) | PK | No | Provider identifier |
| ProviderDisplayName | nvarchar(max) |  | Yes | Name shown for the provider |
| UserId | nvarchar(450) | FK | No | Account that owns the row; links to the user account |

### AspNetUserPasskeys

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| CredentialId | varbinary(1024) | PK | No | Passkey credential identifier |
| UserId | nvarchar(450) | FK | No | Account that owns the row; links to the user account |
| Data | nvarchar(max) |  | No | Public key and passkey details |

### AspNetUserRoles

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| UserId | nvarchar(450) | PK/FK | No | Account that owns the row; links to the user account |
| RoleId | nvarchar(450) | PK/FK | No | Links to the Identity role |

### AspNetUserTokens

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| UserId | nvarchar(450) | PK/FK | No | Account that owns the row; links to the user account |
| LoginProvider | nvarchar(450) | PK | No | Sign-in provider |
| Name | nvarchar(450) | PK | No | Token name |
| Value | nvarchar(max) |  | Yes | Token value managed by Identity |

### AspNetUsers

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | nvarchar(450) | PK | No | Row identifier |
| AppRole | nvarchar(24) |  | No | Customer, ShopOwner, EventCoordinator or Admin |
| Name | nvarchar(160) |  | No | Display name |
| FirstName | nvarchar(80) |  | Yes | First name |
| LastName | nvarchar(80) |  | Yes | Last name |
| City | nvarchar(80) |  | Yes | City |
| Bio | nvarchar(1200) |  | Yes | Short biography |
| DateOfBirth | nvarchar(10) |  | Yes | Birth date |
| Gender | nvarchar(24) |  | Yes | Gender |
| AccountApprovalStatus | nvarchar(24) |  | No | Pending, Approved or Rejected |
| AccountAccessStatus | nvarchar(16) |  | No | Active or suspended access |
| SubscriptionStatus | nvarchar(16) |  | No | Provider subscription state |
| SubscriptionExpiresAt | datetime2 |  | Yes | Subscription end |
| PasswordOnboardingStatus | nvarchar(16) |  | No | Whether a password still has to be set |
| StatusReason | nvarchar(500) |  | Yes | Reason for the access status |
| RejectionReason | nvarchar(1000) |  | Yes | Reason for a rejected application |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| DeletedAt | datetime2 |  | Yes | Time of soft deletion |
| ProfileJson | nvarchar(max) |  | Yes | Extra profile fields (JSON) |
| UserName | nvarchar(256) |  | Yes | Sign-in name |
| NormalizedUserName | nvarchar(256) | UQ | Yes | Upper-case sign-in name |
| Email | nvarchar(256) |  | Yes | Email address |
| NormalizedEmail | nvarchar(256) |  | Yes | Upper-case email for lookup |
| EmailConfirmed | bit |  | No | Email confirmation flag |
| PasswordHash | nvarchar(max) |  | Yes | Password hash; never the password |
| SecurityStamp | nvarchar(max) |  | Yes | Changes when sign-ins must end |
| ConcurrencyStamp | nvarchar(max) |  | Yes | Change stamp managed by Identity |
| PhoneNumber | nvarchar(max) |  | Yes | Phone number |
| PhoneNumberConfirmed | bit |  | No | Phone confirmation flag |
| TwoFactorEnabled | bit |  | No | Two-factor flag managed by Identity |
| LockoutEnd | datetimeoffset |  | Yes | End of the lockout |
| LockoutEnabled | bit |  | No | Lockout allowed |
| AccessFailedCount | int |  | No | Failed sign-ins in a row |

### AuditLogs

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| Type | nvarchar(40) |  | No | Kind of record |
| ActorId | nvarchar(max) |  | Yes | User who did the action |
| EntityType | nvarchar(80) |  | Yes | Kind of changed record |
| EntityId | nvarchar(80) |  | Yes | Identifier of the changed record |
| DataJson | nvarchar(max) |  | Yes | Extra details (JSON) |
| Timestamp | datetime2 |  | No | Event time (UTC) |

### BookingStatusHistory

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| BookingId | bigint | FK | No | Links to the booking |
| Status | nvarchar(16) |  | No | Current status |
| ActorId | nvarchar(max) |  | Yes | User who did the action |
| Reason | nvarchar(1000) |  | Yes | Reason text |
| Timestamp | datetime2 |  | No | Event time (UTC) |

### Bookings

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| BookingNumber | nvarchar(32) | UQ | No | Number shown to users |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| ProviderId | nvarchar(450) | FK | No | Provider account; links to the user account |
| ServiceId | int | FK | No | Links to the service |
| StartAt | datetime2 |  | No | Start time |
| EndAt | datetime2 |  | Yes | End time |
| Location | nvarchar(300) |  | Yes | Event place |
| Notes | nvarchar(2000) |  | Yes | Free notes |
| Status | nvarchar(16) |  | No | Pending, Confirmed, In Progress, Completed, Rejected or Cancelled |
| PaymentStatus | nvarchar(16) |  | No | Payment state |
| PriceType | nvarchar(16) |  | No | Fixed, starting or custom price |
| Price | decimal(10,2) |  | Yes | Agreed price in JD |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |
| ClientJson | nvarchar(max) |  | Yes | Guests, offer and offer history (JSON) |

### CartItems

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| ProductId | int | FK | No | Links to the product |
| VariantId | int | FK | Yes | Links to the product option |
| Quantity | int |  | No | Number of units |
| OptionsJson | nvarchar(max) |  | Yes | Selected options (JSON) |
| CustomizationJson | nvarchar(max) |  | Yes | Customization and package data (JSON) |
| AddedAt | datetime2 |  | No | Time added |
| ClientJson | nvarchar(max) |  | Yes | Extra page fields (JSON) |

### Categories

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| Name | nvarchar(24) | UQ | No | Display name |
| Description | nvarchar(200) |  | Yes | Description text |
| Icon | nvarchar(40) |  | Yes | Icon name |

### ClientRecords

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| Key | nvarchar(100) |  | No | Setting or record key |
| Scope | nvarchar(470) |  | No | Area of the record |
| ItemId | nvarchar(100) |  | No | Identifier inside the list |
| OwnerUserId | nvarchar(450) |  | Yes | Owner account identifier |
| Json | nvarchar(max) |  | No | Stored record (JSON) |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### Complaints

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| CustomerId | nvarchar(450) | FK | Yes | Customer account; links to the user account |
| CustomerName | nvarchar(160) |  | Yes | Customer name at that time |
| Type | nvarchar(24) |  | No | Kind of record |
| ReferenceId | nvarchar(64) |  | Yes | Related order or booking |
| ProviderId | nvarchar(450) | FK | Yes | Provider account; links to the user account |
| ProviderName | nvarchar(160) |  | Yes | Provider name at that time |
| Subject | nvarchar(180) |  | No | Subject line |
| Message | nvarchar(4000) |  | No | Message text |
| Priority | nvarchar(12) |  | No | Priority level |
| Status | nvarchar(16) |  | No | Current status |
| ResolutionNote | nvarchar(2000) |  | Yes | How it was solved |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### ContactMessages

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| UserId | nvarchar(450) | FK | Yes | Account that owns the row; links to the user account |
| FullName | nvarchar(120) |  | No | Full name |
| Email | nvarchar(254) |  | No | Email address |
| Phone | nvarchar(32) |  | Yes | Phone number |
| InquiryType | nvarchar(60) |  | Yes | Topic of the inquiry |
| Message | nvarchar(4000) |  | No | Message text |
| Status | nvarchar(16) |  | No | Current status |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| AdminReply | nvarchar(2000) |  | Yes | Administrator reply |
| Subject | nvarchar(180) |  | Yes | Subject line |
| UpdatedAt | datetime2 |  | Yes | Last change time (UTC) |

### Conversations

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| CoordinatorId | nvarchar(450) | FK | No | Links to the user account |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| LastMessageAt | datetime2 |  | Yes | Time of the last message |

### CoordinatorServices

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| ProviderId | nvarchar(450) | FK | No | Provider account; links to the user account |
| Name | nvarchar(180) |  | No | Display name |
| Category | nvarchar(80) |  | Yes | Category name |
| Description | nvarchar(4000) |  | Yes | Description text |
| Status | nvarchar(16) |  | No | Current status |
| PriceType | nvarchar(16) |  | No | Fixed, starting or custom price |
| Price | decimal(10,2) |  | Yes | Price in JD |
| DurationMinutes | int |  | Yes | Service length in minutes |
| Location | nvarchar(300) |  | Yes | Place |
| City | nvarchar(80) |  | Yes | City |
| MaxBookingsPerDay | int |  | Yes | Daily limit |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |
| ArchivedAt | datetime2 |  | Yes | Time of archiving |
| ClientJson | nvarchar(max) |  | Yes | Capacity, included services and gallery (JSON) |

### Coupons

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| OwnerId | nvarchar(450) | FK | Yes | Shop owner; empty for platform records; links to the user account |
| Code | nvarchar(40) |  | No | Coupon code |
| Name | nvarchar(120) |  | Yes | Display name |
| Type | nvarchar(16) |  | No | Kind of record |
| Value | decimal(10,2) |  | No | Discount value |
| TargetType | nvarchar(24) |  | Yes | What the record applies to |
| TargetName | nvarchar(160) |  | Yes | Name of the target |
| MinimumOrder | decimal(10,2) |  | Yes | Minimum order value |
| UsageLimit | int |  | Yes | Maximum uses |
| UsedCount | int |  | No | Uses recorded |
| PerCustomerLimit | int |  | Yes | Maximum uses per customer |
| StartDate | datetime2 |  | Yes | First valid date |
| EndDate | datetime2 |  | Yes | Last valid date |
| Status | nvarchar(16) |  | No | Current status |
| Description | nvarchar(500) |  | Yes | Description text |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### CustomerFeedback

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| Type | nvarchar(40) |  | No | Kind of record |
| Subject | nvarchar(180) |  | No | Subject line |
| Message | nvarchar(4000) |  | No | Message text |
| Rating | tinyint |  | Yes | Score from 1 to 5 |
| Status | nvarchar(16) |  | No | Current status |
| AdminResponse | nvarchar(2000) |  | Yes | Administrator answer |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### CustomerSubscriptions

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| PlanKey | nvarchar(40) | FK | No | Links to the plan |
| Price | decimal(10,2) |  | No | Price in JD |
| Status | nvarchar(16) |  | No | Current status |
| PaymentStatus | nvarchar(16) |  | No | Payment state |
| AutoRenew | bit |  | No | Renewal flag |
| StartsAt | datetime2 |  | Yes | Start of the period |
| EndsAt | datetime2 |  | Yes | End of the period |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| ClientId | nvarchar(64) |  | No | Public identifier used by pages and links |

### FaqItems

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| Question | nvarchar(300) |  | No | Question text |
| Answer | nvarchar(2000) |  | No | Answer text |
| Published | bit |  | No | Visible to the public |
| SortOrder | int |  | No | Display order |

### GiftRecommendationRuns

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| PreferencesJson | nvarchar(4000) |  | No | Validated form answers (JSON) |
| ResultJson | nvarchar(max) |  | No | Checked suggestions (JSON) |
| Source | nvarchar(16) |  | No | AI or database result |
| Model | nvarchar(80) |  | Yes | AI model name |
| CandidateCount | int |  | No | Products sent for ranking |
| DurationMs | int |  | No | Processing time in milliseconds |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |

### HomepageSections

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| Name | nvarchar(80) |  | No | Display name |
| Heading | nvarchar(160) |  | Yes | Heading text |
| Description | nvarchar(600) |  | Yes | Description text |
| Visible | bit |  | No | Visible to the public |
| SortOrder | int |  | No | Display order |

### InventoryMovements

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| ProductId | int | FK | No | Links to the product |
| VariantId | int | FK | Yes | Links to the product option |
| ActorUserId | nvarchar(450) | FK | No | User who made the change; links to the user account |
| OrderId | bigint | FK | Yes | Links to the order |
| QuantityDelta | int |  | No | Units added or removed |
| PreviousStock | int |  | No | Stock before |
| NewStock | int |  | No | Stock after |
| Reason | nvarchar(120) |  | No | Reason text |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |

### MessageThreads

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| Kind | nvarchar(16) |  | No | Value or conversation kind |
| RequesterId | nvarchar(450) | FK | No | User who started the conversation; links to the user account |
| ShopOwnerId | nvarchar(450) | FK | Yes | Shop owner account; links to the user account |
| Subject | nvarchar(180) |  | Yes | Subject line |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| LastMessageAt | datetime2 |  | No | Time of the last message |
| RequesterReadAt | datetime2 |  | Yes | Last reading by the requester |
| OtherReadAt | datetime2 |  | Yes | Last reading by the other side |

### Messages

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| ConversationId | bigint | FK | No | Links to the conversation |
| SenderId | nvarchar(450) | FK | No | User who sent the message; links to the user account |
| Body | nvarchar(4000) |  | No | Message text |
| AttachmentJson | nvarchar(max) |  | Yes | Attachment data (JSON) |
| ReadByCustomer | bit |  | No | Read by the customer |
| ReadByCoordinator | bit |  | No | Read by the coordinator |
| SentAt | datetime2 |  | No | Sending time (UTC) |
| ClientJson | nvarchar(max) |  | Yes | Extra page fields (JSON) |

### Notifications

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| RecipientId | nvarchar(450) | FK | No | Receiver; links to the user account |
| RecipientRole | nvarchar(24) |  | No | Role of the receiver |
| Type | nvarchar(40) |  | No | Kind of record |
| Title | nvarchar(180) |  | No | Short title |
| Message | nvarchar(1000) |  | No | Message text |
| RelatedEntityId | nvarchar(80) |  | Yes | Related order, booking or message |
| EventKey | nvarchar(200) |  | Yes | Prevents duplicate notifications |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| ReadAt | datetime2 |  | Yes | Reading time |
| DismissedAt | datetime2 |  | Yes | Time the user closed it |

### OrderFulfillments

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| OrderId | bigint | FK | No | Links to the order |
| ShopOwnerId | nvarchar(450) | FK | No | Shop owner account; links to the user account |
| StoreName | nvarchar(160) |  | No | Shop name at that time |
| Status | nvarchar(24) |  | No | Status of this shop's part |
| TrackingNumber | nvarchar(80) |  | Yes | Tracking reference |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### OrderItems

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| OrderId | bigint | FK | No | Links to the order |
| FulfillmentId | bigint | FK | No | Links to the shop part of the order |
| ProductId | int | FK | No | Links to the product |
| VariantId | int | FK | Yes | Links to the product option |
| ProductName | nvarchar(180) |  | No | Product name at that time |
| Sku | nvarchar(80) |  | Yes | Stock code |
| CategoryName | nvarchar(24) |  | Yes | Category at order time |
| ImageUrl | nvarchar(max) |  | Yes | Main image address |
| UnitPrice | decimal(10,2) |  | No | Price of one unit at order time |
| Quantity | int |  | No | Number of units |
| OptionsJson | nvarchar(max) |  | Yes | Selected options (JSON) |
| CustomizationJson | nvarchar(max) |  | Yes | Customization and package data (JSON) |
| StockRestored | bit |  | No | Stock already returned |

### OrderStatusHistory

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| OrderId | bigint | FK | No | Links to the order |
| FulfillmentId | bigint | FK | Yes | Links to the shop part of the order |
| Status | nvarchar(24) |  | No | Current status |
| ActorId | nvarchar(max) |  | Yes | User who did the action |
| Reason | nvarchar(1000) |  | Yes | Reason text |
| Timestamp | datetime2 |  | No | Event time (UTC) |

### Orders

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| OrderNumber | nvarchar(32) | UQ | No | Number shown to users |
| RequestId | nvarchar(100) |  | Yes | Prevents a duplicate order |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| Status | nvarchar(24) |  | No | Overall order status |
| PaymentMethod | nvarchar(40) |  | No | Selected payment method |
| PaymentStatus | nvarchar(16) |  | No | Payment state |
| DeliveryName | nvarchar(160) |  | No | Receiver name |
| DeliveryPhone | nvarchar(32) |  | No | Receiver phone |
| DeliveryEmail | nvarchar(254) |  | Yes | Receiver email |
| DeliveryCity | nvarchar(80) |  | No | Delivery city |
| DeliveryAddress | nvarchar(500) |  | No | Delivery address |
| DeliveryNotes | nvarchar(1000) |  | Yes | Delivery notes |
| DeliveryJson | nvarchar(max) |  | Yes | Original delivery form (JSON) |
| Subtotal | decimal(10,2) |  | No | Sum of the items |
| DeliveryFee | decimal(10,2) |  | No | Delivery fee |
| Total | decimal(10,2) |  | No | Subtotal plus delivery fee |
| CancellationReason | nvarchar(1000) |  | Yes | Reason for cancelling |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### PaymentMethods

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| ProviderToken | nvarchar(240) | UQ | Yes | Token from the payment provider, not a card number |
| Brand | nvarchar(40) |  | No | Card brand |
| LastFour | nvarchar(4) |  | No | Last four digits |
| ExpiryMonth | tinyint |  | Yes | Expiry month |
| ExpiryYear | smallint |  | Yes | Expiry year |
| IsDefault | bit |  | No | Default method flag |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| DeletedAt | datetime2 |  | Yes | Time of soft deletion |

### Payments

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| PayerUserId | nvarchar(450) | FK | No | User who pays; links to the user account |
| OrderId | bigint | FK | Yes | Links to the order |
| BookingId | bigint | FK | Yes | Links to the booking |
| ProviderSubscriptionId | bigint | FK | Yes | Links to the provider subscription |
| CustomerSubscriptionId | bigint | FK | Yes | Links to the customer subscription |
| PaymentMethodId | bigint | FK | Yes | Links to the saved payment method |
| Amount | decimal(10,2) |  | No | Amount |
| Currency | nvarchar(3) |  | No | Currency code |
| Method | nvarchar(40) |  | No | Cash or card |
| Status | nvarchar(16) |  | No | Current status |
| TransactionReference | nvarchar(100) |  | Yes | Receipt or transaction reference |
| RequestKey | nvarchar(100) |  | Yes | Prevents a duplicate payment |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| FailureReason | nvarchar(400) |  | Yes | Reason for a failure |
| PaidAt | datetime2 |  | Yes | Payment time |
| Provider | nvarchar(24) |  | Yes | Payment service name |
| ProviderPaymentId | nvarchar(100) |  | Yes | Identifier at the payment service |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### Payouts

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| ProviderId | nvarchar(450) | FK | No | Provider account; links to the user account |
| GrossAmount | decimal(10,2) |  | No | Amount before commission |
| CommissionRate | decimal(10,2) |  | No | Commission rate |
| CommissionAmount | decimal(10,2) |  | No | Commission amount |
| NetAmount | decimal(10,2) |  | No | Amount after commission |
| Currency | nvarchar(3) |  | No | Currency code |
| Method | nvarchar(40) |  | Yes | Transfer method |
| Status | nvarchar(16) |  | No | Current status |
| Reference | nvarchar(100) |  | Yes | Payment or transfer reference |
| Note | nvarchar(1000) |  | Yes | Note |
| AdminNote | nvarchar(1000) |  | Yes | Internal administrator note |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |
| ProcessedAt | datetime2 |  | Yes | Processing time |

### PlatformSettings

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| Section | nvarchar(40) |  | No | Settings section |
| Key | nvarchar(60) |  | No | Setting or record key |
| Kind | nvarchar(8) |  | No | Value or conversation kind |
| Value | nvarchar(4000) |  | Yes | Stored value |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### ProductEmbeddings

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| ProductId | int | FK/UQ | No | Links to the product |
| Model | nvarchar(80) |  | No | AI model name |
| ModelVersion | nvarchar(80) |  | No | Version of the embedding model |
| ContentHash | nvarchar(64) |  | No | Detects changed product text |
| Dimensions | int |  | No | Length of the vector |
| Vector | varbinary(max) |  | No | Embedding numbers in binary form |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### ProductImages

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| ProductId | int | FK | No | Links to the product |
| Url | nvarchar(max) |  | No | Image address |
| SortOrder | int |  | No | Display order |

### ProductVariants

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| ProductId | int | FK | No | Links to the product |
| ClientId | nvarchar(64) |  | No | Public identifier used by pages and links |
| Name | nvarchar(120) |  | No | Display name |
| Price | decimal(10,2) |  | Yes | Option price; empty uses the product price |
| StockQuantity | int |  | No | Units available |
| Available | bit |  | No | Option can be selected |

### Products

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | int | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| ShopOwnerId | nvarchar(450) | FK | No | Shop owner account; links to the user account |
| CategoryId | int | FK | No | Links to the category |
| Name | nvarchar(180) |  | No | Display name |
| Sku | nvarchar(80) |  | Yes | Stock code |
| Description | nvarchar(4000) |  | Yes | Description text |
| Price | decimal(10,2) |  | No | Price in JD |
| DiscountPrice | decimal(10,2) |  | Yes | Optional discount price |
| StockQuantity | int |  | No | Units available |
| LowStockLimit | int |  | Yes | Low-stock warning level |
| Status | nvarchar(16) |  | No | Visibility status |
| ImageUrl | nvarchar(max) |  | Yes | Main image address |
| AdminNote | nvarchar(1000) |  | Yes | Internal administrator note |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |
| ArchivedAt | datetime2 |  | Yes | Time of archiving |
| ClientJson | nvarchar(max) |  | Yes | Tags, occasions and other fields (JSON) |

### Promotions

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| OwnerId | nvarchar(450) | FK | Yes | Shop owner; empty for platform records; links to the user account |
| Name | nvarchar(120) |  | No | Display name |
| Type | nvarchar(16) |  | No | Kind of record |
| Value | decimal(10,2) |  | No | Discount value |
| TargetType | nvarchar(24) |  | Yes | What the record applies to |
| TargetName | nvarchar(160) |  | Yes | Name of the target |
| StartDate | datetime2 |  | Yes | First valid date |
| EndDate | datetime2 |  | Yes | Last valid date |
| UsageLimit | int |  | Yes | Maximum uses |
| UsedCount | int |  | No | Uses recorded |
| Status | nvarchar(16) |  | No | Current status |
| Description | nvarchar(500) |  | Yes | Description text |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### ProviderApplicationEvents

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| UserId | nvarchar(450) | FK | No | Account that owns the row; links to the user account |
| ClientId | nvarchar(64) |  | Yes | Public identifier used by pages and links |
| Type | nvarchar(40) |  | No | Submitted, approved, rejected or other event |
| ActorId | nvarchar(max) |  | Yes | User who did the action |
| Note | nvarchar(1000) |  | Yes | Reason or note |
| Timestamp | datetime2 |  | No | Event time (UTC) |

### ProviderAvailability

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ProviderId | nvarchar(450) | FK | No | Provider account; links to the user account |
| RuleType | nvarchar(16) |  | No | Weekly hours, day off or busy time |
| DayOfWeek | tinyint |  | Yes | Weekday for a weekly rule |
| BlockedDate | nvarchar(10) |  | Yes | Date for a blocked rule |
| StartTime | nvarchar(5) |  | Yes | Start hour |
| EndTime | nvarchar(5) |  | Yes | End hour |
| IsEnabled | bit |  | No | Rule is active |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### ProviderProfiles

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| UserId | nvarchar(450) | PK/FK | No | Account that owns the row; links to the user account |
| ProviderType | nvarchar(24) |  | No | Shop owner, coordinator, photographer or activity provider |
| ProviderKey | nvarchar(64) | UQ | No | Public provider identifier |
| ProviderApplicationId | nvarchar(64) | UQ | Yes | Application number |
| BusinessName | nvarchar(160) |  | No | Business name |
| BusinessCategory | nvarchar(80) |  | Yes | Business category |
| Specialization | nvarchar(80) |  | Yes | Specialization |
| City | nvarchar(80) |  | Yes | City |
| Location | nvarchar(300) |  | Yes | Place |
| BusinessPhone | nvarchar(32) |  | Yes | Business phone |
| BusinessEmail | nvarchar(254) |  | Yes | Business email |
| Description | nvarchar(2000) |  | Yes | Description text |
| RegistrationNumber | nvarchar(80) |  | Yes | Business registration number |
| YearsInBusiness | nvarchar(40) |  | Yes | Years of experience |
| Website | nvarchar(300) |  | Yes | Website address |
| Instagram | nvarchar(300) |  | Yes | Instagram account |
| OfferingsJson | nvarchar(max) |  | Yes | Offered categories or services (JSON) |
| ApplicationStage | nvarchar(40) |  | Yes | Stage of the application |
| OnboardingCompleted | bit |  | No | Business form completed |
| ApplicationSubmittedAt | datetime2 |  | Yes | Submission time |
| ListingStatus | nvarchar(16) |  | Yes | Public listing status |
| ApprovedById | nvarchar(450) | FK | Yes | Administrator who approved; links to the user account |
| ApprovedAt | datetime2 |  | Yes | Approval time |
| AdminNote | nvarchar(1000) |  | Yes | Internal administrator note |
| AcceptBookings | bit |  | No | Accepts new requests |

### ProviderSubscriptions

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ProviderId | nvarchar(450) | FK | No | Provider account; links to the user account |
| PlanKey | nvarchar(40) | FK | No | Links to the plan |
| Amount | decimal(10,2) |  | No | Amount |
| StartsAt | datetime2 |  | No | Start of the period |
| EndsAt | datetime2 |  | Yes | End of the period |
| Status | nvarchar(16) |  | No | Current status |
| AutoRenew | bit |  | No | Renewal flag |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| ClientId | nvarchar(64) |  | No | Public identifier used by pages and links |

### Recipients

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| FullName | nvarchar(160) |  | No | Full name |
| Relationship | nvarchar(80) |  | Yes | Relationship to the customer |
| Birthday | nvarchar(10) |  | Yes | Birthday of the person |
| Gender | nvarchar(24) |  | Yes | Gender |
| Age | int |  | Yes | Age |
| InterestsJson | nvarchar(max) |  | Yes | Interests (JSON) |
| Notes | nvarchar(2000) |  | Yes | Free notes |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |
| DeletedAt | datetime2 |  | Yes | Time of soft deletion |
| ClientJson | nvarchar(max) |  | Yes | Extra page fields (JSON) |

### Reminders

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| RecipientId | bigint | FK | Yes | Receiver; links to the saved recipient |
| RecipientName | nvarchar(160) |  | Yes | Name of the person |
| Occasion | nvarchar(100) |  | No | Occasion name |
| OccasionDate | nvarchar(10) |  | No | Date of the occasion |
| Budget | decimal(10,2) |  | Yes | Optional budget in JD |
| RepeatYearly | bit |  | No | Repeats every year |
| ReminderDays | nvarchar(40) |  | No | Days before the date |
| Notes | nvarchar(2000) |  | Yes | Free notes |
| Status | nvarchar(16) |  | No | Current status |
| GiftPlanEnabled | bit |  | No | A planned gift is attached |
| GiftProductId | int | FK | Yes | Links to the product |
| GiftVariantClientId | nvarchar(64) |  | Yes | Selected option |
| GiftDeliveryMode | nvarchar(16) |  | No | Delivery choice |
| GiftDeliveryAddress | nvarchar(500) |  | Yes | Delivery address |
| GiftDeliveryTiming | nvarchar(24) |  | Yes | Preferred time |
| GiftPaymentMethodId | bigint | FK | Yes | Links to the saved payment method |
| AutomaticGiftConsent | bit |  | No | Stored consent; no automatic order is made |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |
| DeletedAt | datetime2 |  | Yes | Time of soft deletion |
| ClientJson | nvarchar(max) |  | Yes | Extra page fields (JSON) |

### ReturnRequests

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| OrderId | bigint | FK | Yes | Links to the order |
| OrderReference | nvarchar(64) |  | Yes | Order number text |
| ShopOwnerId | nvarchar(450) | FK | Yes | Shop owner account; links to the user account |
| CustomerId | nvarchar(450) | FK | Yes | Customer account; links to the user account |
| CustomerName | nvarchar(160) |  | Yes | Customer name at that time |
| Phone | nvarchar(40) |  | Yes | Phone number |
| ProductReference | nvarchar(64) |  | Yes | Product identifier text |
| ProductName | nvarchar(180) |  | Yes | Product name at that time |
| Type | nvarchar(24) |  | No | Kind of record |
| Reason | nvarchar(1000) |  | Yes | Reason text |
| RequestedAmount | decimal(10,2) |  | Yes | Amount requested |
| RefundAmount | decimal(10,2) |  | Yes | Amount recorded as refunded |
| Status | nvarchar(16) |  | No | Current status |
| AdminNote | nvarchar(1000) |  | Yes | Internal administrator note |
| ShopNote | nvarchar(1000) |  | Yes | Shop note |
| RequestedAt | datetime2 |  | No | Request time |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### ReviewPromptDismissals

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| OrderId | bigint | FK | Yes | Links to the order |
| ProductId | int | FK | Yes | Links to the product |
| PromptKey | nvarchar(240) |  | No | Closed review prompt |
| DismissedAt | datetime2 |  | No | Time the user closed it |

### Reviews

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| ProviderId | nvarchar(450) | FK | Yes | Provider account; links to the user account |
| ProductId | int | FK | Yes | Links to the product |
| OrderId | bigint | FK | Yes | Links to the order |
| BookingId | bigint | FK | Yes | Links to the booking |
| Rating | tinyint |  | No | Score from 1 to 5 |
| Comment | nvarchar(2000) |  | Yes | Review text |
| ProviderReply | nvarchar(2000) |  | Yes | Provider answer |
| Status | nvarchar(16) |  | No | Pending, Published, Hidden, Reported or Rejected |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |
| AdminNote | nvarchar(1000) |  | Yes | Internal administrator note |
| ServiceId | int | FK | Yes | Links to the service |
| TargetName | nvarchar(180) |  | Yes | Name of the target |
| TargetType | nvarchar(16) |  | No | What the record applies to |
| Title | nvarchar(180) |  | Yes | Short title |

### ServicePackageFeatures

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| PackageId | bigint | FK | No | Links to the service package |
| Text | nvarchar(160) |  | No | Feature text |
| SortOrder | int |  | No | Display order |

### ServicePackages

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| OwnerId | nvarchar(450) | FK | No | Shop owner; empty for platform records; links to the user account |
| Name | nvarchar(120) |  | No | Display name |
| Price | decimal(10,2) |  | No | Price in JD |
| Description | nvarchar(1000) |  | Yes | Description text |
| Status | nvarchar(16) |  | No | Current status |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### SubscriptionPlanFeatures

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| PlanKey | nvarchar(40) | FK | No | Links to the plan |
| Text | nvarchar(160) |  | No | Feature text |
| SortOrder | int |  | No | Display order |

### SubscriptionPlans

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| PlanKey | nvarchar(40) | PK | No | Plan identifier |
| Audience | nvarchar(16) |  | No | Provider or customer plan |
| Name | nvarchar(100) |  | No | Display name |
| Price | decimal(10,2) |  | No | Price in JD |
| Currency | nvarchar(3) |  | No | Currency code |
| DurationDays | smallint |  | No | Length in days |
| Status | nvarchar(12) |  | No | Current status |
| Description | nvarchar(300) |  | Yes | Description text |
| SortOrder | int |  | No | Display order |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### SupportTickets

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| Channel | nvarchar(16) |  | No | Page where it started |
| RequesterId | nvarchar(450) | FK | Yes | User who started the conversation; links to the user account |
| Name | nvarchar(160) |  | Yes | Display name |
| Email | nvarchar(256) |  | Yes | Email address |
| Category | nvarchar(40) |  | Yes | Category name |
| Priority | nvarchar(12) |  | No | Priority level |
| Subject | nvarchar(180) |  | No | Subject line |
| Message | nvarchar(4000) |  | No | Message text |
| Status | nvarchar(16) |  | No | Current status |
| AdminResponse | nvarchar(2000) |  | Yes | Administrator answer |
| CreatedAt | datetime2 |  | No | Creation time (UTC) |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### ThreadMessages

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| ClientId | nvarchar(64) | UQ | No | Public identifier used by pages and links |
| ThreadId | bigint | FK | No | Links to the conversation |
| SenderId | nvarchar(450) | FK | No | User who sent the message; links to the user account |
| Side | nvarchar(12) |  | No | Side that sent the message |
| Body | nvarchar(4000) |  | No | Message text |
| SentAt | datetime2 |  | No | Sending time (UTC) |
| AttachmentJson | nvarchar(max) |  | Yes | Attachment data (JSON) |

### UserSettings

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| UserId | nvarchar(450) | FK | No | Account that owns the row; links to the user account |
| Key | nvarchar(60) |  | No | Setting or record key |
| Kind | nvarchar(8) |  | No | Value or conversation kind |
| Value | nvarchar(400) |  | Yes | Stored value |
| UpdatedAt | datetime2 |  | No | Last change time (UTC) |

### WishlistItems

| Column | Data type | Key | Null | Description |
|---|---|---|---|---|
| Id | bigint | PK | No | Row identifier |
| CustomerId | nvarchar(450) | FK | No | Customer account; links to the user account |
| ProductId | int | FK | No | Links to the product |
| AddedAt | datetime2 |  | No | Time added |
| Quantity | int |  | No | Number of units |
