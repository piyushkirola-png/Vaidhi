CREATE DATABASE IF NOT EXISTS vaidhi CHARACTER
SET
  utf8mb4 COLLATE utf8mb4_unicode_ci;

USE vaidhi;

SET
  NAMES utf8mb4;

SET
  FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS shipment_tracking;

DROP TABLE IF EXISTS payment_webhooks;

DROP TABLE IF EXISTS reviews;

DROP TABLE IF EXISTS contact_messages;

DROP TABLE IF EXISTS coupon_usage;

DROP TABLE IF EXISTS payments;

DROP TABLE IF EXISTS order_items;

DROP TABLE IF EXISTS orders;

DROP TABLE IF EXISTS cart_items;

DROP TABLE IF EXISTS carts;

DROP TABLE IF EXISTS wishlist_items;

DROP TABLE IF EXISTS wishlists;

DROP TABLE IF EXISTS product_images;

DROP TABLE IF EXISTS products;

DROP TABLE IF EXISTS categories;

DROP TABLE IF EXISTS addresses;

DROP TABLE IF EXISTS settings;

DROP TABLE IF EXISTS users;

DROP TABLE IF EXISTS coupons;

SET
  FOREIGN_KEY_CHECKS = 1;

CREATE TABLE
  users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    phone VARCHAR(20) DEFAULT NULL,
    is_active TINYINT (1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY users_email_unique (email),
    KEY users_role_idx (role)
  ) ENGINE = InnoDB;

CREATE TABLE
  addresses (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(190) DEFAULT NULL,
    house_no VARCHAR(120) DEFAULT NULL,
    street VARCHAR(255) NOT NULL,
    address_line TEXT,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(12) NOT NULL,
    is_default TINYINT (1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY addresses_user_idx (user_id),
    CONSTRAINT addresses_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  categories (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(160) NOT NULL,
    description TEXT,
    image TEXT,
    is_active TINYINT (1) NOT NULL DEFAULT 1,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY categories_slug_unique (slug),
    KEY categories_active_idx (is_active)
  ) ENGINE = InnoDB;

CREATE TABLE
  products (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    category_id INT UNSIGNED DEFAULT NULL,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    ingredients TEXT,
    weight VARCHAR(60) NOT NULL,
    weight_kg DECIMAL(8, 3) DEFAULT NULL,
    length_cm DECIMAL(8, 2) DEFAULT NULL,
    width_cm DECIMAL(8, 2) DEFAULT NULL,
    height_cm DECIMAL(8, 2) DEFAULT NULL,
    price DECIMAL(10, 2) NOT NULL,
    discount_price DECIMAL(10, 2) DEFAULT NULL,
    expiry_date DATE DEFAULT NULL,
    image TEXT,
    short_description TEXT,
    description MEDIUMTEXT,
    care_instructions TEXT,
    stock INT NOT NULL DEFAULT 0,
    moq INT NOT NULL DEFAULT 1,
    quantity_step INT NOT NULL DEFAULT 1,
    is_featured TINYINT (1) NOT NULL DEFAULT 0,
    is_best_selling TINYINT (1) NOT NULL DEFAULT 0,
    is_active TINYINT (1) NOT NULL DEFAULT 1,
    rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
    review_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY products_slug_unique (slug),
    KEY products_category_idx (category_id),
    KEY products_active_idx (is_active),
    KEY products_stock_idx (stock),
    CONSTRAINT products_category_fk FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
  ) ENGINE = InnoDB;

CREATE TABLE
  product_images (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id INT UNSIGNED NOT NULL,
    url TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY product_images_product_idx (product_id),
    CONSTRAINT product_images_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  wishlists (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY wishlists_user_unique (user_id),
    CONSTRAINT wishlists_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  wishlist_items (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    wishlist_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY wishlist_product_unique (wishlist_id, product_id),
    KEY wishlist_items_product_idx (product_id),
    CONSTRAINT wishlist_items_wishlist_fk FOREIGN KEY (wishlist_id) REFERENCES wishlists (id) ON DELETE CASCADE,
    CONSTRAINT wishlist_items_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  carts (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY carts_user_unique (user_id),
    CONSTRAINT carts_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  cart_items (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    cart_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY cart_product_unique (cart_id, product_id),
    KEY cart_items_product_idx (product_id),
    CONSTRAINT cart_items_cart_fk FOREIGN KEY (cart_id) REFERENCES carts (id) ON DELETE CASCADE,
    CONSTRAINT cart_items_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  coupons (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(40) NOT NULL,
    description TEXT,
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(10, 2) NOT NULL,
    min_order_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    max_discount DECIMAL(10, 2) DEFAULT NULL,
    usage_limit INT DEFAULT NULL,
    used_count INT NOT NULL DEFAULT 0,
    starts_at DATETIME DEFAULT NULL,
    expires_at DATETIME DEFAULT NULL,
    is_active TINYINT (1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY coupons_code_unique (code)
  ) ENGINE = InnoDB;

CREATE TABLE
  orders (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_number VARCHAR(40) NOT NULL,
    idempotency_key VARCHAR(80) DEFAULT NULL,
    user_id INT UNSIGNED DEFAULT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(190) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    shipping_address JSON NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    shipping_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    coupon_code VARCHAR(40) DEFAULT NULL,
    payment_method VARCHAR(30) NOT NULL,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    order_status VARCHAR(30) NOT NULL DEFAULT 'pending',
    payment_gateway VARCHAR(30) DEFAULT NULL,
    gateway_order_id VARCHAR(120) DEFAULT NULL,
    fship_shipping_cost DECIMAL(10, 2) DEFAULT NULL,
    fship_cod_charge DECIMAL(10, 2) DEFAULT NULL,
    waybill VARCHAR(80) DEFAULT NULL,
    fship_order_id VARCHAR(80) DEFAULT NULL,
    courier_id INT DEFAULT NULL,
    courier_name VARCHAR(120) DEFAULT NULL,
    shipping_status VARCHAR(80) DEFAULT NULL,
    shipping_status_code VARCHAR(40) DEFAULT NULL,
    shipping_remark VARCHAR(500) DEFAULT NULL,
    shipping_location VARCHAR(255) DEFAULT NULL,
    tracking_last_synced_at DATETIME DEFAULT NULL,
    pickup_registered_at DATETIME DEFAULT NULL,
    fship_route_code VARCHAR(40) DEFAULT NULL,
    shipment_created_at DATETIME DEFAULT NULL,
    shipment_cancelled_at DATETIME DEFAULT NULL,
    fship_pickup_order_id VARCHAR(80) DEFAULT NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY orders_number_unique (order_number),
    UNIQUE KEY orders_idempotency_unique (idempotency_key),
    KEY orders_user_idx (user_id),
    KEY orders_status_idx (order_status),
    KEY orders_payment_status_idx (payment_status),
    KEY orders_gateway_order_idx (gateway_order_id),
    KEY orders_created_idx (created_at),
    UNIQUE KEY orders_waybill_unique (waybill),
    KEY orders_shipping_status_idx (shipping_status),
    CONSTRAINT orders_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
  ) ENGINE = InnoDB;

CREATE TABLE
  order_items (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_id INT UNSIGNED NOT NULL,
    product_id INT UNSIGNED DEFAULT NULL,
    product_name VARCHAR(200) NOT NULL,
    product_image TEXT,
    weight VARCHAR(60) DEFAULT NULL,
    weight_kg DECIMAL(8, 3) DEFAULT NULL,
    length_cm DECIMAL(8, 2) DEFAULT NULL,
    width_cm DECIMAL(8, 2) DEFAULT NULL,
    height_cm DECIMAL(8, 2) DEFAULT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY order_items_order_idx (order_id),
    KEY order_items_product_idx (product_id),
    CONSTRAINT order_items_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT order_items_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE SET NULL
  ) ENGINE = InnoDB;

CREATE TABLE
  payments (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED DEFAULT NULL,
    gateway VARCHAR(30) NOT NULL,
    gateway_order_id VARCHAR(120) DEFAULT NULL,
    gateway_payment_id VARCHAR(120) DEFAULT NULL,
    signature TEXT,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(30) NOT NULL DEFAULT 'created',
    method VARCHAR(60) DEFAULT NULL,
    raw_response JSON DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY payments_gateway_payment_unique (gateway_payment_id),
    KEY payments_order_idx (order_id),
    KEY payments_gateway_order_idx (gateway_order_id),
    CONSTRAINT payments_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT payments_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
  ) ENGINE = InnoDB;

CREATE TABLE
  coupon_usage (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    coupon_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED DEFAULT NULL,
    order_id INT UNSIGNED DEFAULT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY coupon_usage_coupon_order_unique (coupon_id, order_id),
    KEY coupon_usage_user_idx (user_id),
    CONSTRAINT coupon_usage_coupon_fk FOREIGN KEY (coupon_id) REFERENCES coupons (id) ON DELETE CASCADE,
    CONSTRAINT coupon_usage_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT coupon_usage_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  contact_messages (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    subject VARCHAR(200) DEFAULT NULL,
    message TEXT NOT NULL,
    sender_type VARCHAR(40) NOT NULL DEFAULT 'customer',
    status VARCHAR(30) NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY contact_status_idx (status)
  ) ENGINE = InnoDB;

CREATE TABLE
  reviews (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    product_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED DEFAULT NULL,
    rating INT NOT NULL,
    comment TEXT,
    is_approved TINYINT (1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY reviews_product_idx (product_id),
    KEY reviews_user_idx (user_id),
    CONSTRAINT reviews_product_fk FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
    CONSTRAINT reviews_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
  ) ENGINE = InnoDB;

CREATE TABLE
  payment_webhooks (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    gateway VARCHAR(30) NOT NULL,
    event_id VARCHAR(160) DEFAULT NULL,
    event_type VARCHAR(100) DEFAULT NULL,
    payload JSON NOT NULL,
    signature TEXT,
    processed TINYINT (1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY webhook_gateway_event_unique (gateway, event_id)
  ) ENGINE = InnoDB;

CREATE TABLE
  settings (
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (setting_key)
  ) ENGINE = InnoDB;

CREATE TABLE
  IF NOT EXISTS bulk_enquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    company VARCHAR(190) NULL,
    gstin VARCHAR(40) NULL,
    city VARCHAR(100) NULL,
    quantity VARCHAR(80) NULL,
    message TEXT NULL,
    items JSON NULL,
    status ENUM ('new', 'contacted', 'quoted', 'closed') NOT NULL DEFAULT 'new',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  );

CREATE TABLE
  IF NOT EXISTS shipment_tracking (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_id INT UNSIGNED NOT NULL,
    waybill VARCHAR(80) NOT NULL,
    event_datetime DATETIME DEFAULT NULL,
    status VARCHAR(80) DEFAULT NULL,
    remark VARCHAR(500) DEFAULT NULL,
    location VARCHAR(255) DEFAULT NULL,
    shipment_journey INT DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY shipment_tracking_unique (waybill, event_datetime, status, remark (191)),
    KEY shipment_tracking_order_idx (order_id),
    CONSTRAINT shipment_tracking_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
  ) ENGINE = InnoDB;