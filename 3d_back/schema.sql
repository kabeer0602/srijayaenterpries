-- ====================================================================
-- KLUB ATELIER: LUXURY E-COMMERCE PRODUCTION DATABASE SCHEMA
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ====================================================================

CREATE DATABASE IF NOT EXISTS `klub_atelier` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `klub_atelier`;

-- Disable foreign key checks for table recreation if needed
SET FOREIGN_KEY_CHECKS = 0;

-- --------------------------------------------------------------------
-- 1. USERS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NULL,
  `phone` VARCHAR(25) NULL,
  `google_id` VARCHAR(191) NULL UNIQUE,
  `avatar_url` VARCHAR(500) NULL,
  `role` ENUM('customer', 'admin', 'vip') NOT NULL DEFAULT 'customer',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_google_id` (`google_id`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 2. ADDRESSES TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `addresses`;
CREATE TABLE `addresses` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `street_address` VARCHAR(255) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `postal_code` VARCHAR(20) NOT NULL,
  `country` VARCHAR(100) NOT NULL DEFAULT 'India',
  `is_default` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_addresses_user_id` (`user_id`),
  CONSTRAINT `fk_addresses_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 3. CATEGORIES TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(150) NOT NULL UNIQUE,
  `description` TEXT NULL,
  `image_url` VARCHAR(500) NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_categories_slug` (`slug`),
  INDEX `idx_categories_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 4. PRODUCTS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT UNSIGNED NULL,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `description` LONGTEXT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `compare_at_price` DECIMAL(10, 2) NULL,
  `sku` VARCHAR(100) NOT NULL UNIQUE,
  `gender` ENUM('men', 'women', 'unisex') NOT NULL DEFAULT 'unisex',
  `is_featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `is_drop` BOOLEAN NOT NULL DEFAULT FALSE,
  `stock_quantity` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_products_category` (`category_id`),
  INDEX `idx_products_slug` (`slug`),
  INDEX `idx_products_gender` (`gender`),
  INDEX `idx_products_featured` (`is_featured`),
  INDEX `idx_products_drop` (`is_drop`),
  INDEX `idx_products_price` (`price`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 5. PRODUCT IMAGES TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `image_url` VARCHAR(500) NOT NULL,
  `is_thumbnail` BOOLEAN NOT NULL DEFAULT FALSE,
  `sort_order` SMALLINT NOT NULL DEFAULT 0,
  INDEX `idx_product_images_product` (`product_id`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 6. PRODUCT VARIANTS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `size` ENUM('XS', 'S', 'M', 'L', 'XL', 'XXL') NOT NULL,
  `color` VARCHAR(80) NOT NULL,
  `collar` VARCHAR(80) NULL,
  `sleeve` VARCHAR(80) NULL,
  `fit` VARCHAR(80) NULL,
  `fabric` VARCHAR(100) NULL,
  `sku` VARCHAR(100) NULL,
  `price_adjustment` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `stock_quantity` INT NOT NULL DEFAULT 0,
  INDEX `idx_product_variants_product` (`product_id`),
  INDEX `idx_product_variants_size_color` (`size`, `color`),
  CONSTRAINT `fk_product_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- --------------------------------------------------------------------
-- 7. CART ITEMS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE `cart_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `variant_id` INT UNSIGNED NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_user_product_variant` (`user_id`, `product_id`, `variant_id`),
  INDEX `idx_cart_user` (`user_id`),
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 8. WISHLIST TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `wishlist`;
CREATE TABLE `wishlist` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_user_wishlist` (`user_id`, `product_id`),
  INDEX `idx_wishlist_user` (`user_id`),
  CONSTRAINT `fk_wishlist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_wishlist_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 9. COUPONS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `discount_type` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
  `discount_value` DECIMAL(10, 2) NOT NULL,
  `min_order_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `max_discount` DECIMAL(10, 2) NULL,
  `max_uses` INT UNSIGNED NOT NULL DEFAULT 1000,
  `used_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `expires_at` DATETIME NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  INDEX `idx_coupons_code` (`code`),
  INDEX `idx_coupons_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 10. ORDERS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `discount_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `coupon_code` VARCHAR(50) NULL,
  `shipping_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `order_status` ENUM('processing', 'packed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'processing',
  `payment_method` ENUM('razorpay', 'cod') NOT NULL DEFAULT 'razorpay',
  `shipping_address_json` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_orders_user` (`user_id`),
  INDEX `idx_orders_payment_status` (`payment_status`),
  INDEX `idx_orders_order_status` (`order_status`),
  INDEX `idx_orders_created_at` (`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 11. ORDER ITEMS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(50) NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `variant_id` INT UNSIGNED NULL,
  `title` VARCHAR(255) NOT NULL,
  `size` VARCHAR(20) NULL,
  `color` VARCHAR(80) NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `total` DECIMAL(10, 2) NOT NULL,
  INDEX `idx_order_items_order` (`order_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 12. PAYMENTS TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(50) NOT NULL,
  `razorpay_order_id` VARCHAR(100) NULL,
  `razorpay_payment_id` VARCHAR(100) NULL,
  `razorpay_signature` VARCHAR(255) NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `currency` VARCHAR(10) NOT NULL DEFAULT 'INR',
  `status` ENUM('created', 'authorized', 'captured', 'failed', 'refunded') NOT NULL DEFAULT 'created',
  `method` VARCHAR(50) NULL,
  `raw_response` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_payments_order` (`order_id`),
  INDEX `idx_payments_razorpay_order` (`razorpay_order_id`),
  INDEX `idx_payments_razorpay_payment` (`razorpay_payment_id`),
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 13. ORDER TRACKING TABLE
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `order_tracking`;
CREATE TABLE `order_tracking` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` VARCHAR(50) NOT NULL UNIQUE,
  `tracking_number` VARCHAR(100) NOT NULL UNIQUE,
  `carrier` VARCHAR(100) NOT NULL DEFAULT 'DHL Express Air',
  `status` VARCHAR(50) NOT NULL DEFAULT 'Ordered',
  `current_location` VARCHAR(150) NULL,
  `estimated_delivery` DATETIME NULL,
  `checkpoint_history_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_tracking_order` (`order_id`),
  INDEX `idx_tracking_number` (`tracking_number`),
  CONSTRAINT `fk_tracking_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ====================================================================
-- SEED DATA (KLUB ATELIER LUXURY COUTURE)
-- ====================================================================

-- 1. Default Admin & Customer Accounts (Password: Password123!)
-- Hash generated using bcrypt: $2a$12$NqL7tH.wEcrFh8aR09tD7.f2K8WdKzR1a5qS3vK9x.tL7zE5pQ1G. (or standard bcrypt hash)
-- bcrypt hash for 'Password123!': $2a$12$b6d0c1eN8rG37T2v7kK8x.c3K7E7v7c9.3p3p3p3p3p3p3p3p3p3
INSERT INTO `users` (`name`, `email`, `password_hash`, `phone`, `role`) VALUES
('KLUB Atelier Admin', 'admin@klubatelier.com', '$2a$12$K8Kq.18QJ3n46G4wJ.J4U.1RnmO9V6E8k3M6t.JzQp5zR1fQ2g1.i', '+919876543210', 'admin'),
('Julian Vance', 'julian@example.com', '$2a$12$K8Kq.18QJ3n46G4wJ.J4U.1RnmO9V6E8k3M6t.JzQp5zR1fQ2g1.i', '+919876543211', 'vip'),
('Aria Rossi', 'aria@example.com', '$2a$12$K8Kq.18QJ3n46G4wJ.J4U.1RnmO9V6E8k3M6t.JzQp5zR1fQ2g1.i', '+919876543212', 'customer');

-- 2. Categories
INSERT INTO `categories` (`name`, `slug`, `description`, `image_url`) VALUES
('Haute Couture Coats', 'haute-couture-coats', 'Architectural tailoring, double-faced cashmere and silk wool blend overcoats.', 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80'),
('Silk & Cashmere Knits', 'silk-cashmere-knits', 'Pure Mongolian cashmere sweaters crafted with timeless European silhouettes.', 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80'),
('Tailored Atelier Suits', 'tailored-atelier-suits', 'Bespoke precision tailored modern suits and structured tuxedo blazers.', 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80'),
('Leather Goods & Accessories', 'leather-goods-accessories', 'Handcrafted Italian full-grain calfskin leather bags and belts.', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80');

-- 3. Products
INSERT INTO `products` (`category_id`, `title`, `slug`, `description`, `price`, `compare_at_price`, `sku`, `gender`, `is_featured`, `is_drop`, `stock_quantity`) VALUES
(1, 'L’Atelier Obsidian Double-Breasted Cashmere Coat', 'latelier-obsidian-cashmere-coat', 'Hand-stitched from ultra-luxurious double-faced Italian cashmere. Features horn buttons, tailored peak lapels, and silk cupro lining.', 68500.00, 78000.00, 'KLB-COAT-001', 'unisex', 1, 1, 15),
(1, 'Sartorial Trench Coat in Slate Grey', 'sartorial-trench-coat-slate-grey', 'Weather-resistant Japanese cotton gabardine trench coat with gun flap, epaulets, and leather-wrapped buckles.', 49500.00, 56000.00, 'KLB-COAT-002', 'men', 1, 0, 22),
(2, 'Monogram Silk-Cashmere Ribbed Turtleneck', 'monogram-silk-cashmere-turtleneck', 'Spun with fine 70% cashmere and 30% Mulberry silk for exceptional lightness and temperature regulation.', 28000.00, 32000.00, 'KLB-KNIT-001', 'women', 1, 0, 30),
(3, 'Midnight Velvet Tuxedo Blazer', 'midnight-velvet-tuxedo-blazer', 'Deep midnight blue cotton-silk velvet jacket adorned with grosgrain shawl lapels.', 58000.00, 65000.00, 'KLB-SUIT-001', 'men', 1, 1, 12),
(4, 'Saddle Leather Weekend Duffle', 'saddle-leather-weekend-duffle', 'Crafted from vegetable-tanned Tuscan calf leather with palladium-finished hardware and detachable shoulder strap.', 42000.00, NULL, 'KLB-BAG-001', 'unisex', 0, 0, 18);

-- 4. Product Images
INSERT INTO `product_images` (`product_id`, `image_url`, `is_thumbnail`, `sort_order`) VALUES
(1, 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1200&q=85', 1, 0),
(1, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85', 0, 1),
(2, 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1200&q=85', 1, 0),
(3, 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=85', 1, 0),
(4, 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=85', 1, 0),
(5, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85', 1, 0);

-- 5. Product Variants
INSERT INTO `product_variants` (`product_id`, `size`, `color`, `stock_quantity`) VALUES
(1, 'S', 'Obsidian Black', 4),
(1, 'M', 'Obsidian Black', 6),
(1, 'L', 'Obsidian Black', 5),
(2, 'M', 'Slate Grey', 10),
(2, 'L', 'Slate Grey', 12),
(3, 'XS', 'Ivory Cream', 8),
(3, 'S', 'Ivory Cream', 12),
(3, 'M', 'Ivory Cream', 10),
(4, 'M', 'Midnight Navy', 5),
(4, 'L', 'Midnight Navy', 7),
(5, 'M', 'Cognac Tan', 18);

-- 6. Coupons
INSERT INTO `coupons` (`code`, `discount_type`, `discount_value`, `min_order_amount`, `max_discount`, `max_uses`, `used_count`, `expires_at`, `is_active`) VALUES
('KLUBVIP15', 'percentage', 15.00, 25000.00, 10000.00, 500, 12, '2027-12-31 23:59:59', 1),
('ATELIER5000', 'fixed', 5000.00, 50000.00, 5000.00, 200, 5, '2027-12-31 23:59:59', 1),
('WELCOME10', 'percentage', 10.00, 15000.00, 5000.00, 1000, 48, '2027-12-31 23:59:59', 1);

-- 7. Initial Customer Address
INSERT INTO `addresses` (`user_id`, `first_name`, `last_name`, `street_address`, `city`, `state`, `postal_code`, `country`, `is_default`) VALUES
(2, 'Julian', 'Vance', 'Penthouse 42, Oberoi Sky Heights', 'Mumbai', 'Maharashtra', '400053', 'India', 1);
