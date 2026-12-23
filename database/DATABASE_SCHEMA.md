# ZYRA — Database Schema Guide

**Total Tables Required: 13**

This database powers the entire **ZYRA Digital Marketing & Ad Template Marketplace** (user accounts, template catalog with pricing, custom advertisements created in the live Ad Studio, pricing plans, services, coupons, cart, orders, downloads, testimonials, contact inquiries, and newsletter signups).

Ready-to-run SQL scripts are included in this folder:
- MySQL 8.0+ / MariaDB 10.6+: [`schema_mysql.sql`](schema_mysql.sql)
- PostgreSQL 15+: [`schema_postgresql.sql`](schema_postgresql.sql)
- Optional Demo Seed Data: [`seed_demo.sql`](seed_demo.sql)

---

## Entity Overview (13 Tables)

| # | Table Name | Purpose | Key Relationships |
|---|---|---|---|
| 1 | `users` | Customer, creator & admin accounts | Referenced by `user_ad_designs`, `cart_items`, `orders` |
| 2 | `template_categories` | Template filter categories (Social, Flash Sale, Banner, etc.) | Parent of `ad_templates` |
| 3 | `ad_templates` | Master catalog of ad templates for sale with prices | Belongs to `template_categories` |
| 4 | `user_ad_designs` | User-customized advertisements saved from the Ad Studio | Belongs to `users` & `ad_templates` |
| 5 | `pricing_plans` | Monthly / annual subscription bundles | Referenced by `cart_items`, `order_items` |
| 6 | `services` | Digital marketing agency services & starting prices | Standalone |
| 7 | `coupons` | Promo / discount codes (e.g., `SAVE20`) | Referenced by `orders` |
| 8 | `cart_items` | Active shopping cart items (user or guest session) | Links to `users`, `ad_templates`, `user_ad_designs`, `pricing_plans` |
| 9 | `orders` | Checkout order headers, totals, and payment status | Links to `users`, `coupons`; parent of `order_items` |
| 10 | `order_items` | Individual purchased templates, custom ads, or plans | Belongs to `orders` |
| 11 | `testimonials` | Client reviews displayed on homepage | Standalone |
| 12 | `contact_inquiries` | Contact modal & custom ad request submissions | Standalone |
| 13 | `newsletter_subscribers` | Footer newsletter email list | Standalone |

---

## Exact Column Definitions

### 1. `users` (11 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Unique user ID |
| `full_name` | VARCHAR(120) | NOT NULL | Display name |
| `email` | VARCHAR(160) | NOT NULL, UNIQUE | Login email |
| `password_hash` | VARCHAR(255) | NOT NULL | bcrypt/argon2 hash |
| `company_name` | VARCHAR(140) | NULL | Optional brand/company |
| `phone` | VARCHAR(40) | NULL | Contact phone |
| `role` | ENUM/VARCHAR | NOT NULL, DEFAULT `'customer'` | `customer`, `creator`, `admin` |
| `avatar_url` | VARCHAR(500) | NULL | Profile image path |
| `is_active` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Account active flag |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update timestamp |

### 2. `template_categories` (8 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INT | PK, Auto-Increment | Category ID |
| `name` | VARCHAR(80) | NOT NULL | e.g., `Flash Sale` |
| `slug` | VARCHAR(80) | NOT NULL, UNIQUE | e.g., `flash-sale` |
| `description` | VARCHAR(255) | NULL | Short summary |
| `icon` | VARCHAR(60) | NULL | Icon identifier |
| `display_order` | INT | NOT NULL, DEFAULT `0` | Sort order in UI |
| `is_active` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Visible in store |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |

### 3. `ad_templates` (22 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Template ID |
| `category_id` | INT | NOT NULL, FK → `template_categories.id` | Category |
| `sku` | VARCHAR(40) | NOT NULL, UNIQUE | e.g., `PRX-101` |
| `title` | VARCHAR(160) | NOT NULL | Template display name |
| `slug` | VARCHAR(180) | NOT NULL, UNIQUE | URL slug |
| `short_description` | VARCHAR(320) | NOT NULL | Card subtitle |
| `badge` | VARCHAR(40) | NULL | `Bestseller`, `New`, `Hot Deal` |
| `format_label` | VARCHAR(60) | NOT NULL | e.g., `1080×1080 Square` |
| `aspect_ratio` | VARCHAR(16) | NOT NULL, DEFAULT `'1:1'` | `1:1`, `4:5`, `9:16`, `16:9` |
| `width_px` | INT | NOT NULL, DEFAULT `1080` | Export width |
| `height_px` | INT | NOT NULL, DEFAULT `1080` | Export height |
| `preview_image_url` | VARCHAR(500) | NOT NULL | Image asset/CDN URL |
| `default_config_json` | JSON / JSONB | NOT NULL | Default headline, CTA, color, layout |
| `price` | DECIMAL(10,2) | NOT NULL, DEFAULT `0.00` | Selling price |
| `original_price` | DECIMAL(10,2) | NULL | Strike-through MRP |
| `currency` | CHAR(3) | NOT NULL, DEFAULT `'USD'` | Currency code |
| `rating_avg` | DECIMAL(2,1) | NOT NULL, DEFAULT `4.8` | Average rating |
| `sales_count` | INT | NOT NULL, DEFAULT `0` | Purchase counter |
| `is_featured` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `0` | Featured flag |
| `is_active` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Available for sale |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Updated timestamp |

### 4. `user_ad_designs` (12 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Custom ad ID |
| `user_id` | BIGINT | NULL, FK → `users.id` | Owner user |
| `template_id` | BIGINT | NOT NULL, FK → `ad_templates.id` | Base template |
| `design_title` | VARCHAR(160) | NOT NULL | User-given ad name |
| `aspect_ratio` | VARCHAR(16) | NOT NULL, DEFAULT `'1:1'` | Chosen format ratio |
| `width_px` | INT | NOT NULL, DEFAULT `1080` | Output width |
| `height_px` | INT | NOT NULL, DEFAULT `1080` | Output height |
| `config_json` | JSON / JSONB | NOT NULL | Edited text, colors, layout, overlay |
| `rendered_preview_url` | VARCHAR(500) | NULL | Saved PNG URL |
| `status` | ENUM/VARCHAR | NOT NULL, DEFAULT `'draft'` | `draft`, `ready`, `ordered`, `archived` |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Updated timestamp |

### 5. `pricing_plans` (13 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INT | PK, Auto-Increment | Plan ID |
| `name` | VARCHAR(100) | NOT NULL | `Starter`, `Pro Marketer`, `Agency Unlimited` |
| `slug` | VARCHAR(100) | NOT NULL, UNIQUE | URL slug |
| `tagline` | VARCHAR(200) | NOT NULL | Short pitch |
| `monthly_price` | DECIMAL(10,2) | NOT NULL | Monthly billing |
| `annual_price` | DECIMAL(10,2) | NOT NULL | Per-month billed annually |
| `currency` | CHAR(3) | NOT NULL, DEFAULT `'USD'` | Currency |
| `features_json` | JSON / JSONB | NOT NULL | Bullet list of inclusions |
| `template_limit` | INT | NULL | `NULL` = unlimited |
| `is_popular` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `0` | Highlighted badge |
| `display_order` | INT | NOT NULL, DEFAULT `0` | Card order |
| `is_active` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Visible |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |

### 6. `services` (10 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INT | PK, Auto-Increment | Service ID |
| `title` | VARCHAR(120) | NOT NULL | e.g., `Digital Marketing` |
| `slug` | VARCHAR(120) | NOT NULL, UNIQUE | URL slug |
| `short_description` | VARCHAR(320) | NOT NULL | Card summary |
| `icon` | VARCHAR(60) | NOT NULL | Icon name |
| `starting_price` | DECIMAL(10,2) | NOT NULL, DEFAULT `0.00` | Starting price |
| `delivery_days` | INT | NULL | Est. turnaround |
| `display_order` | INT | NOT NULL, DEFAULT `0` | Sort order |
| `is_active` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Active flag |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |

### 7. `coupons` (10 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INT | PK, Auto-Increment | Coupon ID |
| `code` | VARCHAR(40) | NOT NULL, UNIQUE | e.g., `SAVE20` |
| `discount_type` | ENUM/VARCHAR | NOT NULL, DEFAULT `'percent'` | `percent` or `fixed` |
| `discount_value` | DECIMAL(10,2) | NOT NULL | Discount amount |
| `min_order_amount` | DECIMAL(10,2) | NOT NULL, DEFAULT `0.00` | Minimum subtotal |
| `max_uses` | INT | NULL | Usage cap |
| `used_count` | INT | NOT NULL, DEFAULT `0` | Redemption count |
| `expires_at` | DATETIME/TIMESTAMPTZ | NULL | Expiry |
| `is_active` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Active flag |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |

### 8. `cart_items` (11 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Row ID |
| `user_id` | BIGINT | NULL, FK → `users.id` | Logged-in user |
| `session_id` | VARCHAR(120) | NULL | Guest cart token |
| `item_type` | ENUM/VARCHAR | NOT NULL | `template`, `custom_design`, `plan` |
| `template_id` | BIGINT | NULL, FK → `ad_templates.id` | Template FK |
| `design_id` | BIGINT | NULL, FK → `user_ad_designs.id` | Custom design FK |
| `plan_id` | INT | NULL, FK → `pricing_plans.id` | Plan FK |
| `quantity` | INT | NOT NULL, DEFAULT `1` | Item qty |
| `unit_price` | DECIMAL(10,2) | NOT NULL | Snapshot price |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Updated timestamp |

### 9. `orders` (20 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Order ID |
| `order_number` | VARCHAR(40) | NOT NULL, UNIQUE | e.g., `PRX-2026-0001` |
| `user_id` | BIGINT | NULL, FK → `users.id` | Buyer user |
| `customer_name` | VARCHAR(120) | NOT NULL | Full name |
| `customer_email` | VARCHAR(160) | NOT NULL | Receipt email |
| `customer_phone` | VARCHAR(40) | NULL | Phone |
| `company_name` | VARCHAR(140) | NULL | Company |
| `coupon_id` | INT | NULL, FK → `coupons.id` | Applied coupon |
| `subtotal_amount` | DECIMAL(10,2) | NOT NULL | Before discount/tax |
| `discount_amount` | DECIMAL(10,2) | NOT NULL, DEFAULT `0.00` | Coupon savings |
| `tax_amount` | DECIMAL(10,2) | NOT NULL, DEFAULT `0.00` | Tax |
| `total_amount` | DECIMAL(10,2) | NOT NULL | Final payable |
| `currency` | CHAR(3) | NOT NULL, DEFAULT `'USD'` | Currency |
| `payment_status` | ENUM/VARCHAR | NOT NULL, DEFAULT `'pending'` | `pending`, `paid`, `failed`, `refunded` |
| `payment_method` | VARCHAR(40) | NULL | `stripe`, `razorpay`, `card`, etc. |
| `payment_reference` | VARCHAR(120) | NULL | Gateway transaction ID |
| `order_status` | ENUM/VARCHAR | NOT NULL, DEFAULT `'new'` | `new`, `processing`, `completed`, `cancelled` |
| `notes` | TEXT | NULL | Optional order notes |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Updated timestamp |

### 10. `order_items` (13 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Line item ID |
| `order_id` | BIGINT | NOT NULL, FK → `orders.id` | Parent order |
| `item_type` | ENUM/VARCHAR | NOT NULL | `template`, `custom_design`, `plan` |
| `template_id` | BIGINT | NULL, FK → `ad_templates.id` | Template FK |
| `design_id` | BIGINT | NULL, FK → `user_ad_designs.id` | Custom design FK |
| `plan_id` | INT | NULL, FK → `pricing_plans.id` | Plan FK |
| `item_title` | VARCHAR(180) | NOT NULL | Snapshot item name |
| `quantity` | INT | NOT NULL, DEFAULT `1` | Qty |
| `unit_price` | DECIMAL(10,2) | NOT NULL | Unit price snapshot |
| `line_total` | DECIMAL(10,2) | NOT NULL | `quantity × unit_price` |
| `download_url` | VARCHAR(500) | NULL | Signed asset download URL |
| `download_count` | INT | NOT NULL, DEFAULT `0` | Download tracker |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |

### 11. `testimonials` (10 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | INT | PK, Auto-Increment | Review ID |
| `client_name` | VARCHAR(120) | NOT NULL | Client name |
| `client_role` | VARCHAR(100) | NOT NULL | Job title |
| `company_name` | VARCHAR(120) | NULL | Brand/company |
| `avatar_url` | VARCHAR(500) | NULL | Headshot image URL |
| `rating` | SMALLINT/TINYINT | NOT NULL, DEFAULT `5` | 1–5 stars |
| `quote` | TEXT | NOT NULL | Review text |
| `is_featured` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Show on homepage |
| `display_order` | INT | NOT NULL, DEFAULT `0` | Slide order |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |

### 12. `contact_inquiries` (10 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Inquiry ID |
| `full_name` | VARCHAR(120) | NOT NULL | Sender name |
| `email` | VARCHAR(160) | NOT NULL | Sender email |
| `phone` | VARCHAR(40) | NULL | Optional phone |
| `company_name` | VARCHAR(140) | NULL | Brand name |
| `service_type` | VARCHAR(100) | NULL | Selected service |
| `budget_range` | VARCHAR(60) | NULL | Optional budget |
| `message` | TEXT | NOT NULL | Inquiry message |
| `status` | ENUM/VARCHAR | NOT NULL, DEFAULT `'new'` | `new`, `contacted`, `quoted`, `closed` |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Created timestamp |

### 13. `newsletter_subscribers` (5 columns)
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | BIGINT | PK, Auto-Increment | Row ID |
| `email` | VARCHAR(160) | NOT NULL, UNIQUE | Subscriber email |
| `source` | VARCHAR(60) | NOT NULL, DEFAULT `'footer'` | Signup location |
| `is_subscribed` | BOOLEAN/TINYINT | NOT NULL, DEFAULT `1` | Opt-in flag |
| `subscribed_at` | TIMESTAMP | NOT NULL, DEFAULT NOW() | Timestamp |

---

## Note on Column Counts
All 13 tables and column counts above match the exact DDL in `schema_mysql.sql` and `schema_postgresql.sql`.

## Connecting Your Database Later
1. Run `schema_mysql.sql` (or `schema_postgresql.sql`) on your server.
2. Optionally run `seed_demo.sql` to populate the exact demo templates & pricing.
3. Copy `backend/.env.example` to `backend/.env` and fill in your DB credentials (`DB_CLIENT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`).
4. In `frontend/assets/js/config.js`, switch `DEMO_MODE` to `false` and set `API_BASE_URL` to your backend URL.
