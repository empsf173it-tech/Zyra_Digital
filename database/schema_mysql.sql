-- ============================================================
-- ZYRA - Digital Marketing & Ad Template Marketplace
-- Database Schema for MySQL 8.0+ / MariaDB 10.6+
-- Total Tables: 13
-- ============================================================

CREATE DATABASE IF NOT EXISTS zyra_ads
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE zyra_ads;

-- 1. users
CREATE TABLE users (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name       VARCHAR(120) NOT NULL,
  email           VARCHAR(160) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  company_name    VARCHAR(140) NULL,
  phone           VARCHAR(40)  NULL,
  role            ENUM('customer', 'creator', 'admin') NOT NULL DEFAULT 'customer',
  avatar_url      VARCHAR(500) NULL,
  is_active       TINYINT(1)   NOT NULL DEFAULT 1,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- 2. template_categories
CREATE TABLE template_categories (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(80)  NOT NULL,
  slug            VARCHAR(80)  NOT NULL UNIQUE,
  description     VARCHAR(255) NULL,
  icon            VARCHAR(60)  NULL,
  display_order   INT          NOT NULL DEFAULT 0,
  is_active       TINYINT(1)   NOT NULL DEFAULT 1,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. ad_templates
CREATE TABLE ad_templates (
  id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id         INT UNSIGNED NOT NULL,
  sku                 VARCHAR(40)  NOT NULL UNIQUE,
  title               VARCHAR(160) NOT NULL,
  slug                VARCHAR(180) NOT NULL UNIQUE,
  short_description   VARCHAR(320) NOT NULL,
  badge               VARCHAR(40)  NULL,
  format_label        VARCHAR(60)  NOT NULL,
  aspect_ratio        VARCHAR(16)  NOT NULL DEFAULT '1:1',
  width_px            INT UNSIGNED NOT NULL DEFAULT 1080,
  height_px           INT UNSIGNED NOT NULL DEFAULT 1080,
  preview_image_url   VARCHAR(500) NOT NULL,
  default_config_json JSON         NOT NULL,
  price               DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  original_price      DECIMAL(10,2) NULL,
  currency            CHAR(3)       NOT NULL DEFAULT 'USD',
  rating_avg          DECIMAL(2,1)  NOT NULL DEFAULT 4.8,
  sales_count         INT UNSIGNED  NOT NULL DEFAULT 0,
  is_featured         TINYINT(1)    NOT NULL DEFAULT 0,
  is_active           TINYINT(1)    NOT NULL DEFAULT 1,
  created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_templates_category FOREIGN KEY (category_id) REFERENCES template_categories(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_templates_category (category_id),
  INDEX idx_templates_featured (is_featured, is_active),
  INDEX idx_templates_price (price)
) ENGINE=InnoDB;

-- 4. user_ad_designs
CREATE TABLE user_ad_designs (
  id                   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id              BIGINT UNSIGNED NULL,
  template_id          BIGINT UNSIGNED NOT NULL,
  design_title         VARCHAR(160) NOT NULL,
  aspect_ratio         VARCHAR(16)  NOT NULL DEFAULT '1:1',
  width_px             INT UNSIGNED NOT NULL DEFAULT 1080,
  height_px            INT UNSIGNED NOT NULL DEFAULT 1080,
  config_json          JSON         NOT NULL,
  rendered_preview_url VARCHAR(500) NULL,
  status               ENUM('draft', 'ready', 'ordered', 'archived') NOT NULL DEFAULT 'draft',
  created_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_designs_user FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_designs_template FOREIGN KEY (template_id) REFERENCES ad_templates(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_designs_user (user_id, status)
) ENGINE=InnoDB;

-- 5. pricing_plans
CREATE TABLE pricing_plans (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100)  NOT NULL,
  slug            VARCHAR(100)  NOT NULL UNIQUE,
  tagline         VARCHAR(200)  NOT NULL,
  monthly_price   DECIMAL(10,2) NOT NULL,
  annual_price    DECIMAL(10,2) NOT NULL,
  currency        CHAR(3)       NOT NULL DEFAULT 'USD',
  features_json   JSON          NOT NULL,
  template_limit  INT           NULL COMMENT 'NULL means unlimited',
  is_popular      TINYINT(1)    NOT NULL DEFAULT 0,
  display_order   INT           NOT NULL DEFAULT 0,
  is_active       TINYINT(1)    NOT NULL DEFAULT 1,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 6. services
CREATE TABLE services (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title             VARCHAR(120)  NOT NULL,
  slug              VARCHAR(120)  NOT NULL UNIQUE,
  short_description VARCHAR(320)  NOT NULL,
  icon              VARCHAR(60)   NOT NULL,
  starting_price    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  delivery_days     INT UNSIGNED  NULL,
  display_order     INT           NOT NULL DEFAULT 0,
  is_active         TINYINT(1)    NOT NULL DEFAULT 1,
  created_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 7. coupons
CREATE TABLE coupons (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  code             VARCHAR(40)   NOT NULL UNIQUE,
  discount_type    ENUM('percent', 'fixed') NOT NULL DEFAULT 'percent',
  discount_value   DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  max_uses         INT UNSIGNED  NULL,
  used_count       INT UNSIGNED  NOT NULL DEFAULT 0,
  expires_at       DATETIME      NULL,
  is_active        TINYINT(1)    NOT NULL DEFAULT 1,
  created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 8. cart_items
CREATE TABLE cart_items (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT UNSIGNED NULL,
  session_id  VARCHAR(120)    NULL,
  item_type   ENUM('template', 'custom_design', 'plan') NOT NULL DEFAULT 'template',
  template_id BIGINT UNSIGNED NULL,
  design_id   BIGINT UNSIGNED NULL,
  plan_id     INT UNSIGNED    NULL,
  quantity    INT UNSIGNED    NOT NULL DEFAULT 1,
  unit_price  DECIMAL(10,2)   NOT NULL,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_template FOREIGN KEY (template_id) REFERENCES ad_templates(id) ON DELETE SET NULL,
  CONSTRAINT fk_cart_design FOREIGN KEY (design_id) REFERENCES user_ad_designs(id) ON DELETE SET NULL,
  CONSTRAINT fk_cart_plan FOREIGN KEY (plan_id) REFERENCES pricing_plans(id) ON DELETE SET NULL,
  INDEX idx_cart_user (user_id),
  INDEX idx_cart_session (session_id)
) ENGINE=InnoDB;

-- 9. orders
CREATE TABLE orders (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_number      VARCHAR(40)   NOT NULL UNIQUE,
  user_id           BIGINT UNSIGNED NULL,
  customer_name     VARCHAR(120)  NOT NULL,
  customer_email    VARCHAR(160)  NOT NULL,
  customer_phone    VARCHAR(40)   NULL,
  company_name      VARCHAR(140)  NULL,
  coupon_id         INT UNSIGNED  NULL,
  subtotal_amount   DECIMAL(10,2) NOT NULL,
  discount_amount   DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  tax_amount        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_amount      DECIMAL(10,2) NOT NULL,
  currency          CHAR(3)       NOT NULL DEFAULT 'USD',
  payment_status    ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  payment_method    VARCHAR(40)   NULL,
  payment_reference VARCHAR(120)  NULL,
  order_status      ENUM('new', 'processing', 'completed', 'cancelled') NOT NULL DEFAULT 'new',
  notes             TEXT          NULL,
  created_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_orders_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (order_status, payment_status)
) ENGINE=InnoDB;

-- 10. order_items
CREATE TABLE order_items (
  id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id       BIGINT UNSIGNED NOT NULL,
  item_type      ENUM('template', 'custom_design', 'plan') NOT NULL,
  template_id    BIGINT UNSIGNED NULL,
  design_id      BIGINT UNSIGNED NULL,
  plan_id        INT UNSIGNED    NULL,
  item_title     VARCHAR(180)    NOT NULL,
  quantity       INT UNSIGNED    NOT NULL DEFAULT 1,
  unit_price     DECIMAL(10,2)   NOT NULL,
  line_total     DECIMAL(10,2)   NOT NULL,
  download_url   VARCHAR(500)    NULL,
  download_count INT UNSIGNED    NOT NULL DEFAULT 0,
  created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_template FOREIGN KEY (template_id) REFERENCES ad_templates(id) ON DELETE SET NULL,
  CONSTRAINT fk_order_items_design FOREIGN KEY (design_id) REFERENCES user_ad_designs(id) ON DELETE SET NULL,
  CONSTRAINT fk_order_items_plan FOREIGN KEY (plan_id) REFERENCES pricing_plans(id) ON DELETE SET NULL,
  INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB;

-- 11. testimonials
CREATE TABLE testimonials (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_name   VARCHAR(120) NOT NULL,
  client_role   VARCHAR(100) NOT NULL,
  company_name  VARCHAR(120) NULL,
  avatar_url    VARCHAR(500) NULL,
  rating        TINYINT UNSIGNED NOT NULL DEFAULT 5,
  quote         TEXT         NOT NULL,
  is_featured   TINYINT(1)   NOT NULL DEFAULT 1,
  display_order INT          NOT NULL DEFAULT 0,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 12. contact_inquiries
CREATE TABLE contact_inquiries (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name    VARCHAR(120) NOT NULL,
  email        VARCHAR(160) NOT NULL,
  phone        VARCHAR(40)  NULL,
  company_name VARCHAR(140) NULL,
  service_type VARCHAR(100) NULL,
  budget_range VARCHAR(60)  NULL,
  message      TEXT         NOT NULL,
  status       ENUM('new', 'contacted', 'quoted', 'closed') NOT NULL DEFAULT 'new',
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_inquiries_status (status)
) ENGINE=InnoDB;

-- 13. newsletter_subscribers
CREATE TABLE newsletter_subscribers (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(160) NOT NULL UNIQUE,
  source        VARCHAR(60)  NOT NULL DEFAULT 'footer',
  is_subscribed TINYINT(1)   NOT NULL DEFAULT 1,
  subscribed_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
