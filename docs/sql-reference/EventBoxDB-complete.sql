-- EventBoxDB: original schema plus proposed tables for current EventBox features.
-- For a NEW SQL Server database. This script does not connect the browser app to SQL.
-- The current app uses string IDs and browser storage; an API and ID migration are required.
-- OrderItems permits separate lines for variants of the same product.

CREATE DATABASE EventBoxDB;
GO

USE EventBoxDB;
GO

CREATE TABLE Users (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    full_name NVARCHAR(160) NOT NULL,
    email NVARCHAR(254) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    phone NVARCHAR(32),
    role VARCHAR(24) NOT NULL,
    account_status VARCHAR(16) NOT NULL DEFAULT 'Active',
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE ProviderProfiles (
    user_id UNIQUEIDENTIFIER PRIMARY KEY REFERENCES Users(id),
    provider_type VARCHAR(24) NOT NULL,
    business_name NVARCHAR(160) NOT NULL,
    description NVARCHAR(1200),
    city NVARCHAR(80) NOT NULL,
    image_url NVARCHAR(2048),
    approval_status VARCHAR(16) NOT NULL DEFAULT 'Pending',
    accept_bookings BIT NOT NULL DEFAULT 1,
    approved_by UNIQUEIDENTIFIER REFERENCES Users(id),
    approved_at DATETIME2,
    admin_note NVARCHAR(1000)
);
GO

CREATE TABLE Products (
    id INT IDENTITY(1,1) PRIMARY KEY,
    shop_owner_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    name NVARCHAR(180) NOT NULL,
    category VARCHAR(24) NOT NULL,
    description NVARCHAR(2000),
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    status VARCHAR(16) NOT NULL DEFAULT 'Active',
    image_url NVARCHAR(2048),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE Orders (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    order_number NVARCHAR(32) NOT NULL UNIQUE,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    status VARCHAR(24) NOT NULL DEFAULT 'Pending',
    payment_method VARCHAR(24) NOT NULL DEFAULT 'CashOnDelivery',
    payment_status VARCHAR(16) NOT NULL DEFAULT 'Unpaid',
    delivery_name NVARCHAR(160) NOT NULL,
    delivery_phone NVARCHAR(32) NOT NULL,
    delivery_email NVARCHAR(254),
    delivery_city NVARCHAR(80) NOT NULL,
    delivery_address NVARCHAR(500) NOT NULL,
    delivery_notes NVARCHAR(1000),
    subtotal DECIMAL(10,2) NOT NULL,
    delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    placed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CHECK (subtotal >= 0 AND delivery_fee >= 0 AND total = subtotal + delivery_fee)
);
GO

CREATE TABLE Services (
    id INT IDENTITY(1,1) PRIMARY KEY,
    coordinator_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    title NVARCHAR(180) NOT NULL,
    category VARCHAR(40) NOT NULL,
    description NVARCHAR(2000),
    city NVARCHAR(80) NOT NULL,
    starting_price DECIMAL(10,2),
    duration_hours DECIMAL(5,2),
    status VARCHAR(16) NOT NULL DEFAULT 'Active',
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE InventoryMovements (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    product_id INT NOT NULL REFERENCES Products(id),
    actor_user_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    order_id BIGINT REFERENCES Orders(id),
    quantity_delta INT NOT NULL,
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    reason NVARCHAR(120) NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE OrderFulfillments (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES Orders(id),
    shop_owner_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    status VARCHAR(24) NOT NULL DEFAULT 'Pending',
    tracking_number NVARCHAR(80),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    UNIQUE (order_id, shop_owner_id),
    UNIQUE (id, order_id)
);
GO

CREATE TABLE OrderItems (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    fulfillment_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    product_id INT NOT NULL REFERENCES Products(id),
    product_name NVARCHAR(180) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (fulfillment_id, order_id)
        REFERENCES OrderFulfillments(id, order_id),
    CHECK (quantity > 0 AND unit_price >= 0)
);
GO

CREATE TABLE OrderStatusHistory (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    fulfillment_id BIGINT NOT NULL REFERENCES OrderFulfillments(id),
    changed_by UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    status VARCHAR(24) NOT NULL,
    note NVARCHAR(1000),
    changed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE ProviderAvailability (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    provider_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    rule_type VARCHAR(16) NOT NULL,
    day_of_week TINYINT,
    blocked_date DATE,
    start_time TIME,
    end_time TIME,
    is_enabled BIT NOT NULL DEFAULT 1,
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE Bookings (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    service_id INT NOT NULL REFERENCES Services(id),
    requested_for DATETIME2 NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'Pending',
    event_type NVARCHAR(80),
    event_location NVARCHAR(300),
    customer_notes NVARCHAR(1200),
    quoted_price DECIMAL(10,2),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE BookingStatusHistory (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    booking_id BIGINT NOT NULL REFERENCES Bookings(id),
    changed_by UNIQUEIDENTIFIER REFERENCES Users(id),
    status VARCHAR(16) NOT NULL,
    note NVARCHAR(1000),
    changed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE Recipients (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    full_name NVARCHAR(160) NOT NULL,
    relationship NVARCHAR(80),
    phone NVARCHAR(32),
    email NVARCHAR(254),
    city NVARCHAR(80),
    address NVARCHAR(500),
    birthday DATE,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE GiftSchedules (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    recipient_id BIGINT NOT NULL REFERENCES Recipients(id),
    product_id INT REFERENCES Products(id),
    occasion NVARCHAR(100) NOT NULL,
    event_date DATE NOT NULL,
    repeats_yearly BIT NOT NULL DEFAULT 1,
    reminder_days_before SMALLINT NOT NULL DEFAULT 7,
    delivery_mode VARCHAR(16) NOT NULL DEFAULT 'ReminderOnly',
    status VARCHAR(16) NOT NULL DEFAULT 'Active',
    note NVARCHAR(800),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE Conversations (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    coordinator_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    last_message_at DATETIME2,
    UNIQUE (customer_id, coordinator_id)
);
GO

CREATE TABLE Messages (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    conversation_id BIGINT NOT NULL REFERENCES Conversations(id),
    sender_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    body NVARCHAR(4000) NOT NULL,
    sent_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    read_at DATETIME2
);
GO

CREATE TABLE Reviews (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    fulfillment_id BIGINT REFERENCES OrderFulfillments(id),
    booking_id BIGINT REFERENCES Bookings(id),
    rating TINYINT NOT NULL,
    comment NVARCHAR(2000),
    status VARCHAR(16) NOT NULL DEFAULT 'Pending',
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CHECK (
        (fulfillment_id IS NOT NULL AND booking_id IS NULL)
        OR
        (fulfillment_id IS NULL AND booking_id IS NOT NULL)
    )
);
GO

CREATE UNIQUE INDEX UX_Reviews_Customer_Fulfillment
ON Reviews(customer_id, fulfillment_id)
WHERE fulfillment_id IS NOT NULL;
GO

CREATE UNIQUE INDEX UX_Reviews_Customer_Booking
ON Reviews(customer_id, booking_id)
WHERE booking_id IS NOT NULL;
GO

CREATE TABLE Notifications (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    user_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    type VARCHAR(40) NOT NULL,
    title NVARCHAR(180) NOT NULL,
    message NVARCHAR(1000) NOT NULL,
    related_type VARCHAR(32),
    related_id NVARCHAR(80),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    read_at DATETIME2
);
GO

CREATE TABLE SubscriptionPlans (
    plan_key VARCHAR(40) PRIMARY KEY,
    audience VARCHAR(16) NOT NULL,
    name NVARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'JOD',
    duration_days SMALLINT NOT NULL,
    benefits NVARCHAR(1000),
    status VARCHAR(12) NOT NULL DEFAULT 'Active'
);
GO

CREATE TABLE ProviderSubscriptions (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    provider_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    plan_key VARCHAR(40) NOT NULL REFERENCES SubscriptionPlans(plan_key),
    amount DECIMAL(10,2) NOT NULL,
    starts_at DATETIME2 NOT NULL,
    ends_at DATETIME2,
    status VARCHAR(16) NOT NULL DEFAULT 'Pending',
    auto_renew BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE PaymentMethods (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    provider_token NVARCHAR(240) NOT NULL UNIQUE,
    brand NVARCHAR(40) NOT NULL,
    last_four CHAR(4) NOT NULL,
    expiry_month TINYINT NOT NULL,
    expiry_year SMALLINT NOT NULL,
    is_default BIT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE CustomerSubscriptions (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    plan_key VARCHAR(40) NOT NULL REFERENCES SubscriptionPlans(plan_key),
    price DECIMAL(10,2) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'Pending',
    payment_status VARCHAR(16) NOT NULL DEFAULT 'Unpaid',
    auto_renew BIT NOT NULL DEFAULT 0,
    starts_at DATETIME2,
    ends_at DATETIME2,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE Payments (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    payer_user_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    order_id BIGINT REFERENCES Orders(id),
    booking_id BIGINT REFERENCES Bookings(id),
    provider_subscription_id BIGINT REFERENCES ProviderSubscriptions(id),
    customer_subscription_id BIGINT REFERENCES CustomerSubscriptions(id),
    payment_method_id BIGINT REFERENCES PaymentMethods(id),
    amount DECIMAL(10,2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'JOD',
    method VARCHAR(24) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'Pending',
    transaction_reference NVARCHAR(100),
    request_key NVARCHAR(100),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CHECK (
        (CASE WHEN order_id IS NULL THEN 0 ELSE 1 END
       + CASE WHEN booking_id IS NULL THEN 0 ELSE 1 END
       + CASE WHEN provider_subscription_id IS NULL THEN 0 ELSE 1 END
       + CASE WHEN customer_subscription_id IS NULL THEN 0 ELSE 1 END) = 1
    )
);
GO

ALTER TABLE Products
ADD notes NVARCHAR(500);
GO

SELECT id, name, category, price
FROM Products
WHERE status = 'Active';

SELECT category,
       COUNT(*) AS product_count,
       AVG(price) AS average_price,
       MIN(price) AS lowest_price,
       MAX(price) AS highest_price
FROM Products
WHERE status = 'Active'
GROUP BY category
HAVING COUNT(*) > 0;

SELECT Users.full_name, Orders.order_number, Orders.status
FROM Users
INNER JOIN Orders ON Users.id = Orders.customer_id;

SELECT Users.full_name, Orders.order_number
FROM Users
LEFT JOIN Orders ON Users.id = Orders.customer_id;

SELECT Users.full_name, Orders.order_number
FROM Users
RIGHT JOIN Orders ON Users.id = Orders.customer_id;

SELECT Users.full_name, Orders.order_number
FROM Users
FULL OUTER JOIN Orders ON Users.id = Orders.customer_id;

SELECT Orders.order_number, OrderItems.product_name, OrderItems.quantity
FROM Orders
INNER JOIN OrderItems ON Orders.id = OrderItems.order_id;

CREATE NONCLUSTERED INDEX IX_Products_Owner_Status
ON Products(shop_owner_id, status, category);
GO

CREATE NONCLUSTERED INDEX IX_Orders_Customer_Date
ON Orders(customer_id, placed_at);
GO

CREATE VIEW ActiveServices AS
SELECT id, coordinator_id, title, category, city, starting_price
FROM Services
WHERE status = 'Active';
GO

CREATE FUNCTION OrderTotal (@OrderId BIGINT)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @Total DECIMAL(10,2);

    SELECT @Total = SUM(quantity * unit_price)
    FROM OrderItems
    WHERE order_id = @OrderId;

    RETURN ISNULL(@Total, 0);
END;
GO

CREATE PROCEDURE GetCustomerOrders
    @CustomerId UNIQUEIDENTIFIER
AS
BEGIN
    SELECT order_number, status, total, placed_at
    FROM Orders
    WHERE customer_id = @CustomerId;
END;
GO

SELECT name, price
FROM Products
WHERE price > (SELECT AVG(price) FROM Products);
GO

CREATE TRIGGER NewOrderNotification
ON Orders
AFTER INSERT
AS
BEGIN
    INSERT INTO Notifications (user_id, type, title, message)
    SELECT customer_id, 'Order', N'طلب جديد',
           N'تم استلام طلبك وهو قيد المراجعة.'
    FROM inserted;
END;
GO

-- Proposed SQL Server additions for the current EventBox UI.
-- Run after the original EventBoxDB script on a NEW database only.
-- This file defines storage; the browser application does not yet call a SQL API.

CREATE TABLE ProductCategories (
    name VARCHAR(24) NOT NULL PRIMARY KEY,
    is_active BIT NOT NULL DEFAULT 1,
    CONSTRAINT CK_ProductCategories_FixedNames CHECK (name IN ('Gifts', 'Flowers', 'Cakes')),
    CONSTRAINT CK_ProductCategories_Active CHECK (is_active = 1)
);
GO
INSERT INTO ProductCategories (name) VALUES ('Gifts'), ('Flowers'), ('Cakes');
GO
UPDATE Products SET category = 'Gifts'
WHERE category IN ('Birthday Gifts', 'Gift Boxes');
GO
ALTER TABLE Products ADD CONSTRAINT FK_Products_ProductCategories
    FOREIGN KEY (category) REFERENCES ProductCategories(name);
GO

-- Each selectable colour or option can have its own price and available stock.
CREATE TABLE ProductVariants (
    id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES Products(id),
    name NVARCHAR(120) NOT NULL,
    color NVARCHAR(80),
    price DECIMAL(10,2),
    stock_quantity INT NOT NULL DEFAULT 0,
    is_available BIT NOT NULL DEFAULT 1,
    CONSTRAINT CK_ProductVariants_Price CHECK (price IS NULL OR price >= 0),
    CONSTRAINT CK_ProductVariants_Stock CHECK (stock_quantity >= 0),
    CONSTRAINT UQ_ProductVariants_IdProduct UNIQUE (id, product_id)
);
GO
CREATE TABLE ProductImages (
    id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    product_id INT NOT NULL REFERENCES Products(id),
    image_url NVARCHAR(2048) NOT NULL,
    alt_text NVARCHAR(240),
    sort_order SMALLINT NOT NULL DEFAULT 0,
    is_primary BIT NOT NULL DEFAULT 0
);
GO
CREATE UNIQUE INDEX UX_ProductImages_OnePrimary
ON ProductImages(product_id) WHERE is_primary = 1;
GO

-- A ready package is a template; customers choose the actual products.
CREATE TABLE ReadyPackageTemplates (
    id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    name NVARCHAR(160) NOT NULL,
    description NVARCHAR(1000),
    status VARCHAR(16) NOT NULL DEFAULT 'Active',
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO
CREATE TABLE ReadyPackageSlots (
    template_id INT NOT NULL REFERENCES ReadyPackageTemplates(id),
    category VARCHAR(24) NOT NULL REFERENCES ProductCategories(name),
    is_required BIT NOT NULL DEFAULT 1,
    PRIMARY KEY (template_id, category)
);
GO
-- Keep each chosen item attached to its package in the purchased order.
ALTER TABLE OrderItems ADD
    variant_id INT NULL,
    package_group_key NVARCHAR(80) NULL,
    package_name NVARCHAR(160) NULL,
    selected_options_json NVARCHAR(MAX) NULL,
    CONSTRAINT FK_OrderItems_ProductVariant FOREIGN KEY (variant_id, product_id)
        REFERENCES ProductVariants(id, product_id),
    CONSTRAINT CK_OrderItems_OptionsJson CHECK
        (selected_options_json IS NULL OR ISJSON(selected_options_json) = 1);
GO

-- Customer cart and wishlist are account-specific rather than global.
CREATE TABLE CartItems (
    id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    product_id INT NOT NULL REFERENCES Products(id),
    variant_id INT NULL,
    quantity INT NOT NULL,
    package_group_key NVARCHAR(80),
    package_name NVARCHAR(160),
    selected_options_json NVARCHAR(MAX),
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_CartItems_ProductVariant FOREIGN KEY (variant_id, product_id)
        REFERENCES ProductVariants(id, product_id),
    CONSTRAINT CK_CartItems_Quantity CHECK (quantity > 0),
    CONSTRAINT CK_CartItems_OptionsJson CHECK
        (selected_options_json IS NULL OR ISJSON(selected_options_json) = 1)
);
GO
CREATE INDEX IX_CartItems_Customer ON CartItems(customer_id);
GO
CREATE TABLE WishlistItems (
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    product_id INT NOT NULL REFERENCES Products(id),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    PRIMARY KEY (customer_id, product_id)
);
GO

-- Coordinator and shop applications retain every review decision.
CREATE TABLE ProviderApplicationHistory (
    id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    provider_id UNIQUEIDENTIFIER NOT NULL REFERENCES ProviderProfiles(user_id),
    actor_user_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    previous_status VARCHAR(16),
    new_status VARCHAR(16) NOT NULL,
    note NVARCHAR(1000),
    changed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT CK_ProviderApplicationHistory_Status CHECK
        (new_status IN ('Pending', 'Approved', 'Rejected'))
);
GO
CREATE TABLE ProviderPortfolioImages (
    id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    provider_id UNIQUEIDENTIFIER NOT NULL REFERENCES ProviderProfiles(user_id),
    image_url NVARCHAR(2048) NOT NULL,
    caption NVARCHAR(240),
    sort_order SMALLINT NOT NULL DEFAULT 0,
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

-- The existing ProviderAvailability table already supports weekly hours,
-- whole blocked dates and partial blocked times through rule_type/date/time.
ALTER TABLE ProviderAvailability ADD CONSTRAINT CK_ProviderAvailability_TimeRange
    CHECK (start_time IS NULL OR end_time IS NULL OR start_time < end_time);
GO
CREATE INDEX IX_ProviderAvailability_ProviderDate
ON ProviderAvailability(provider_id, blocked_date, start_time);
GO
CREATE INDEX IX_Bookings_ServiceDateStatus
ON Bookings(service_id, requested_for, status);
GO

-- Reviews of purchased products can point to the exact product as well as
-- the order fulfillment. Existing service/booking reviews remain valid.
ALTER TABLE Reviews ADD product_id INT NULL REFERENCES Products(id);
GO
CREATE UNIQUE INDEX UX_Reviews_Customer_ProductFulfillment
ON Reviews(customer_id, product_id, fulfillment_id)
WHERE product_id IS NOT NULL AND fulfillment_id IS NOT NULL;
GO

-- These tables model the existing shop management screens. Their current
-- browser implementations need backend endpoints before SQL will be used.
CREATE TABLE Coupons (
    id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    shop_owner_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    code NVARCHAR(40) NOT NULL,
    name NVARCHAR(120) NOT NULL,
    discount_type VARCHAR(16) NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    minimum_order DECIMAL(10,2) NOT NULL DEFAULT 0,
    usage_limit INT,
    starts_at DATETIME2,
    ends_at DATETIME2,
    status VARCHAR(16) NOT NULL DEFAULT 'Active',
    CONSTRAINT UQ_Coupons_ShopCode UNIQUE (shop_owner_id, code),
    CONSTRAINT CK_Coupons_Type CHECK (discount_type IN ('Percent', 'Fixed')),
    CONSTRAINT CK_Coupons_Value CHECK (discount_value > 0),
    CONSTRAINT CK_Coupons_Dates CHECK (starts_at IS NULL OR ends_at IS NULL OR starts_at < ends_at)
);
GO
CREATE TABLE CouponRedemptions (
    coupon_id BIGINT NOT NULL REFERENCES Coupons(id),
    order_id BIGINT NOT NULL REFERENCES Orders(id),
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    discount_amount DECIMAL(10,2) NOT NULL,
    redeemed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    PRIMARY KEY (coupon_id, order_id),
    CONSTRAINT CK_CouponRedemptions_Amount CHECK (discount_amount >= 0)
);
GO
CREATE TABLE ReturnRequests (
    id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    order_item_id BIGINT NOT NULL REFERENCES OrderItems(id),
    customer_id UNIQUEIDENTIFIER NOT NULL REFERENCES Users(id),
    reason NVARCHAR(1000) NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'Requested',
    requested_amount DECIMAL(10,2),
    approved_amount DECIMAL(10,2),
    shop_note NVARCHAR(1000),
    created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT CK_ReturnRequests_Amounts CHECK
        ((requested_amount IS NULL OR requested_amount >= 0)
         AND (approved_amount IS NULL OR approved_amount >= 0))
);
GO
