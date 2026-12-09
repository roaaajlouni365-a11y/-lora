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
