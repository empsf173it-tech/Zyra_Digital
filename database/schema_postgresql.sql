-- ============================================================
-- ZYRA - Digital Marketing & Ad Template Marketplace
-- Database Schema for PostgreSQL 15+
-- Total Tables: 13
-- ============================================================

-- 1. users
CREATE TABLE users (
  id            BIGSERIAL PRIMARY KEY,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  company_name  VARCHAR(140),
  phone         VARCHAR(40),
  role          VARCHAR(20)  NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'creator', 'admin')),
  avatar_url    VARCHAR(500),
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 2. template_categories
CREATE TABLE template_categories (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  slug          VARCHAR(80)  NOT NULL UNIQUE,
  description   VARCHAR(255),
  icon          VARCHAR(60),
  display_order INT          NOT NULL DEFAULT 0,
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 3. ad_templates
CREATE TABLE ad_templates (
  id                  BIGSERIAL PRIMARY KEY,
  category_id         INT           NOT NULL REFERENCES template_categories(id) ON DELETE RESTRICT,
  sku                 VARCHAR(40)   NOT NULL UNIQUE,
  title               VARCHAR(160)  NOT NULL,
  slug                VARCHAR(180)  NOT NULL UNIQUE,
  short_description   VARCHAR(320)  NOT NULL,
  badge               VARCHAR(40),
  format_label        VARCHAR(60)   NOT NULL,
  aspect_ratio        VARCHAR(16)   NOT NULL DEFAULT '1:1',
  width_px            INT           NOT NULL DEFAULT 1080,
  height_px           INT           NOT NULL DEFAULT 1080,
  preview_image_url   VARCHAR(500)  NOT NULL,
  default_config_json JSONB         NOT NULL DEFAULT '{}'::jsonb,
  price               NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  original_price      NUMERIC(10,2),
  currency            CHAR(3)       NOT NULL DEFAULT 'USD',
  rating_avg          NUMERIC(2,1)  NOT NULL DEFAULT 4.8,
  sales_count         INT           NOT NULL DEFAULT 0,
  is_featured         BOOLEAN       NOT NULL DEFAULT FALSE,
  is_active           BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 4. user_ad_designs
CREATE TABLE user_ad_designs (
  id                   BIGSERIAL PRIMARY KEY,
  user_id              BIGINT REFERENCES users(id) ON DELETE SET NULL,
  template_id          BIGINT NOT NULL REFERENCES ad_templates(id) ON DELETE RESTRICT,
  design_title         VARCHAR(160) NOT NULL,
  aspect_ratio         VARCHAR(16)  NOT NULL DEFAULT '1:1',
  width_px             INT          NOT NULL DEFAULT 1080,
  height_px            INT          NOT NULL DEFAULT 1080,
  config_json          JSONB        NOT NULL DEFAULT '{}'::jsonb,
  rendered_preview_url VARCHAR(500),
  status               VARCHAR(20)  NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'ready', 'ordered', 'archived')),
  created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 5. pricing_plans
CREATE TABLE pricing_plans (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(100)  NOT NULL,
  slug           VARCHAR(100)  NOT NULL UNIQUE,
  tagline        VARCHAR(200)  NOT NULL,
  monthly_price  NUMERIC(10,2) NOT NULL,
  annual_price   NUMERIC(10,2) NOT NULL,
  currency       CHAR(3)       NOT NULL DEFAULT 'USD',
  features_json  JSONB         NOT NULL DEFAULT '[]'::jsonb,
  template_limit INT,
  is_popular     BOOLEAN       NOT NULL DEFAULT FALSE,
  display_order  INT           NOT NULL DEFAULT 0,
  is_active      BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 6. services
CREATE TABLE services (
  id                SERIAL PRIMARY KEY,
  title             VARCHAR(120)  NOT NULL,
  slug              VARCHAR(120)  NOT NULL UNIQUE,
  short_description VARCHAR(320)  NOT NULL,
  icon              VARCHAR(60)   NOT NULL,
  starting_price    NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  delivery_days     INT,
  display_order     INT           NOT NULL DEFAULT 0,
  is_active         BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 7. coupons
CREATE TABLE coupons (
  id               SERIAL PRIMARY KEY,
  code             VARCHAR(40)   NOT NULL UNIQUE,
  discount_type    VARCHAR(10)   NOT NULL DEFAULT 'percent' CHECK (discount_type IN ('percent', 'fixed')),
  discount_value   NUMERIC(10,2) NOT NULL,
  min_order_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  max_uses         INT,
  used_count       INT           NOT NULL DEFAULT 0,
  expires_at       TIMESTAMPTZ,
  is_active        BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 8. cart_items
CREATE TABLE cart_items (
  id          BIGSERIAL PRIMARY KEY,
  user_id     BIGINT REFERENCES users(id) ON DELETE CASCADE,
  session_id  VARCHAR(120),
  item_type   VARCHAR(20)   NOT NULL DEFAULT 'template' CHECK (item_type IN ('template', 'custom_design', 'plan')),
  template_id BIGINT REFERENCES ad_templates(id) ON DELETE SET NULL,
  design_id   BIGINT REFERENCES user_ad_designs(id) ON DELETE SET NULL,
  plan_id     INT REFERENCES pricing_plans(id) ON DELETE SET NULL,
  quantity    INT           NOT NULL DEFAULT 1,
  unit_price  NUMERIC(10,2) NOT NULL,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 9. orders
CREATE TABLE orders (
  id                BIGSERIAL PRIMARY KEY,
  order_number      VARCHAR(40)   NOT NULL UNIQUE,
  user_id           BIGINT REFERENCES users(id) ON DELETE SET NULL,
  customer_name     VARCHAR(120)  NOT NULL,
  customer_email    VARCHAR(160)  NOT NULL,
  customer_phone    VARCHAR(40),
  company_name      VARCHAR(140),
  coupon_id         INT REFERENCES coupons(id) ON DELETE SET NULL,
  subtotal_amount   NUMERIC(10,2) NOT NULL,
  discount_amount   NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  tax_amount        NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  total_amount      NUMERIC(10,2) NOT NULL,
  currency          CHAR(3)       NOT NULL DEFAULT 'USD',
  payment_status    VARCHAR(20)   NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method    VARCHAR(40),
  payment_reference VARCHAR(120),
  order_status      VARCHAR(20)   NOT NULL DEFAULT 'new' CHECK (order_status IN ('new', 'processing', 'completed', 'cancelled')),
  notes             TEXT,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 10. order_items
CREATE TABLE order_items (
  id             BIGSERIAL PRIMARY KEY,
  order_id       BIGINT        NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_type      VARCHAR(20)   NOT NULL CHECK (item_type IN ('template', 'custom_design', 'plan')),
  template_id    BIGINT REFERENCES ad_templates(id) ON DELETE SET NULL,
  design_id      BIGINT REFERENCES user_ad_designs(id) ON DELETE SET NULL,
  plan_id        INT REFERENCES pricing_plans(id) ON DELETE SET NULL,
  item_title     VARCHAR(180)  NOT NULL,
  quantity       INT           NOT NULL DEFAULT 1,
  unit_price     NUMERIC(10,2) NOT NULL,
  line_total     NUMERIC(10,2) NOT NULL,
  download_url   VARCHAR(500),
  download_count INT           NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 11. testimonials
CREATE TABLE testimonials (
  id            SERIAL PRIMARY KEY,
  client_name   VARCHAR(120) NOT NULL,
  client_role   VARCHAR(100) NOT NULL,
  company_name  VARCHAR(120),
  avatar_url    VARCHAR(500),
  rating        SMALLINT     NOT NULL DEFAULT 5,
  quote         TEXT         NOT NULL,
  is_featured   BOOLEAN      NOT NULL DEFAULT TRUE,
  display_order INT          NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 12. contact_inquiries
CREATE TABLE contact_inquiries (
  id           BIGSERIAL PRIMARY KEY,
  full_name    VARCHAR(120) NOT NULL,
  email        VARCHAR(160) NOT NULL,
  phone        VARCHAR(40),
  company_name VARCHAR(140),
  service_type VARCHAR(100),
  budget_range VARCHAR(60),
  message      TEXT         NOT NULL,
  status       VARCHAR(20)  NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed')),
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 13. newsletter_subscribers
CREATE TABLE newsletter_subscribers (
  id            BIGSERIAL PRIMARY KEY,
  email         VARCHAR(160) NOT NULL UNIQUE,
  source        VARCHAR(60)  NOT NULL DEFAULT 'footer',
  is_subscribed BOOLEAN      NOT NULL DEFAULT TRUE,
  subscribed_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_templates_category ON ad_templates(category_id);
CREATE INDEX idx_templates_featured ON ad_templates(is_featured, is_active);
CREATE INDEX idx_designs_user ON user_ad_designs(user_id, status);
CREATE INDEX idx_cart_user ON cart_items(user_id);
CREATE INDEX idx_cart_session ON cart_items(session_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_order_items_order ON order_items(order_id);
