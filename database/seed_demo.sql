-- ============================================================
-- ZYRA - Optional Demo Seed Data (MySQL Compatible)
-- Matches the Frontend Demo catalog & price list 1:1
-- ============================================================

USE zyra_ads;

INSERT INTO template_categories (name, slug, description, icon, display_order) VALUES
('Social Media',    'social-media',    'Scroll-stopping Instagram, Facebook & LinkedIn ad creatives', 'share-2',     1),
('Flash Sale',      'flash-sale',      'High-urgency discount, festival & clearance promos',           'zap',         2),
('Banner Ads',      'banner-ads',      'Display, Google Ads & hero landing page banners',              'layout',      3),
('Stories & Reels', 'stories-reels',   'Vertical 9:16 mobile-first story and reel templates',          'smartphone',  4),
('Product Launch',  'product-launch',  'Clean luxury showcases built for new product drops',           'rocket',      5),
('Email & Promo',   'email-promo',     'Campaign headers, newsletters & seasonal offer cards',         'mail',        6);

INSERT INTO ad_templates
  (category_id, sku, title, slug, short_description, badge, format_label, aspect_ratio, width_px, height_px, preview_image_url, default_config_json, price, original_price, rating_avg, sales_count, is_featured)
VALUES
(2, 'PRX-101', 'Pulse Audio Flash Sale', 'pulse-audio-flash-sale',
 'Bold dark-navy & coral electronics flash sale ad with giant discount tag.', 'Bestseller', '1080×1080 Square', '1:1', 1080, 1080,
 'assets/images/ad-headphones.jpg',
 '{"headline":"SOUND THAT HITS HARDER","subheadline":"Limited 48-hour flash drop on studio wireless headphones.","badge":"50% OFF","cta":"Shop the Drop","brand":"PULSE AUDIO","priceTag":"$149","comparePrice":"$299","accent":"#ff4d29","overlay":0.52,"layout":"split"}',
 29.00, 49.00, 4.9, 1420, 1),

(5, 'PRX-102', 'Lumina Skincare Launch', 'lumina-skincare-launch',
 'Editorial warm terracotta poster ideal for beauty & wellness product launches.', 'New', '1080×1350 Poster', '4:5', 1080, 1350,
 'assets/images/about-team.jpg',
 '{"headline":"GLOW NATURALLY, EVERY DAY","subheadline":"Vitamin C + peptide serum formulated for radiant skin.","badge":"NEW LAUNCH","cta":"Discover Now","brand":"LUMINA SKIN","priceTag":"$58","comparePrice":"$74","accent":"#ff4d29","overlay":0.38,"layout":"glass"}',
 24.00, 39.00, 4.8, 980, 1),

(1, 'PRX-103', 'Velocity Sneaker Drop', 'velocity-sneaker-drop',
 'High-impact kinetic athletic footwear ad tailored for Instagram & Meta ads.', 'Hot Deal', '1080×1080 Square', '1:1', 1080, 1080,
 'assets/images/ad-sneakers.jpg',
 '{"headline":"RUN BEYOND LIMITS","subheadline":"Featherweight carbon sole engineered for speed.","badge":"LIMITED RUN","cta":"Grab Your Pair","brand":"VELOCITY","priceTag":"$129","comparePrice":"$179","accent":"#ff4d29","overlay":0.48,"layout":"corner"}',
 34.00, 59.00, 4.9, 1890, 1),

(4, 'PRX-104', 'Roast & Co. Cafe Promo', 'roast-co-cafe-promo',
 'Appetizing vertical 9:16 story template built for cafes & food delivery.', 'Trending', '1080×1920 Story', '9:16', 1080, 1920,
 'assets/images/ad-coffee.jpg',
 '{"headline":"ICED BREW, ZERO WAIT","subheadline":"Buy 1 get 1 free on all signature cold lattes today.","badge":"BOGO TODAY","cta":"Order Pickup","brand":"ROAST & CO.","priceTag":"$6.50","comparePrice":"$13.00","accent":"#f59e0b","overlay":0.44,"layout":"centered"}',
 19.00, 29.00, 4.7, 740, 1),

(3, 'PRX-105', 'Horizon Luxury Villa Banner', 'horizon-luxury-villa-banner',
 'Wide 16:9 twilight real estate display banner with crisp pricing callout.', 'Pro Pack', '1200×628 Banner', '16:9', 1200, 628,
 'assets/images/ad-villa.jpg',
 '{"headline":"MODERN COASTAL LIVING","subheadline":"Private infinity pool residences starting this spring.","badge":"OPEN HOUSE","cta":"Book Viewing","brand":"HORIZON ESTATES","priceTag":"$890K","comparePrice":"","accent":"#ff4d29","overlay":0.45,"layout":"split"}',
 39.00, 65.00, 4.9, 512, 1),

(6, 'PRX-106', 'Agency Growth Campaign Kit', 'agency-growth-campaign-kit',
 'Complete promo header & email ad card bundle for SaaS and B2B agencies.', 'Bundle', '1200×628 Banner', '16:9', 1200, 628,
 'assets/images/hero-studio.jpg',
 '{"headline":"DOUBLE YOUR AD ROAS","subheadline":"Launch high-converting campaigns in under 10 minutes.","badge":"PRO KIT","cta":"Start Free Trial","brand":"ZYRA STUDIO","priceTag":"$49","comparePrice":"$99","accent":"#ff4d29","overlay":0.62,"layout":"glass"}',
 49.00, 99.00, 5.0, 2110, 1);

INSERT INTO pricing_plans (name, slug, tagline, monthly_price, annual_price, features_json, template_limit, is_popular, display_order) VALUES
('Starter', 'starter', 'Perfect for solo founders & small shops', 19.00, 15.00,
 '["10 Premium Ad Templates / mo","Standard PNG & JPG Exports","Full Brand Color & Text Editor","Commercial Usage License","Email Support"]', 10, 0, 1),
('Pro Marketer', 'pro-marketer', 'Built for growing brands & active campaigns', 49.00, 39.00,
 '["Unlimited Template Downloads","4K High-Res Exports (All Ratios)","Save Unlimited Cloud Drafts","Priority New Drops Every Week","No Watermarks & Reseller Rights"]', NULL, 1, 2),
('Agency Unlimited', 'agency-unlimited', 'For marketing teams managing multiple clients', 99.00, 79.00,
 '["Everything in Pro Marketer","Up to 10 Team Seats & Client Folders","Custom Brand Kit Presets","Dedicated Ad Designer Support","REST API & White-Label Exports"]', NULL, 0, 3);

INSERT INTO services (title, slug, short_description, icon, starting_price, delivery_days, display_order) VALUES
('Digital Marketing', 'digital-marketing', 'Full-funnel paid social and search campaigns crafted to convert clicks into loyal buyers.', 'trending-up', 299.00, 7, 1),
('Ad Template Design', 'ad-template-design', 'Bespoke editable advertisement templates tailored to your brand identity and ad platforms.', 'layers', 79.00, 3, 2),
('Brand Identity', 'brand-identity', 'Cohesive logos, typography, color systems, and visual ad guidelines that stand out.', 'award', 449.00, 10, 3),
('Social Media Creatives', 'social-media-creatives', 'Monthly packs of thumb-stopping Instagram, TikTok, and LinkedIn campaign visuals.', 'share-2', 199.00, 5, 4),
('Motion & Reel Ads', 'motion-reel-ads', 'Short-form animated video ads engineered for high completion and swipe-up rates.', 'film', 149.00, 4, 5),
('Conversion Audits', 'conversion-audits', 'Data-backed creative testing and landing page audits that maximize return on ad spend.', 'bar-chart-2', 179.00, 2, 6);

INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_uses, is_active) VALUES
('SAVE20', 'percent', 20.00, 15.00, 1000, 1),
('WELCOME10', 'fixed', 10.00, 25.00, 500, 1);

INSERT INTO testimonials (client_name, client_role, company_name, rating, quote, display_order) VALUES
('Elena Rostova', 'Head of Growth', 'Luminex Beauty', 5,
 'ZYRA cut our ad turnaround time from four days to fifteen minutes. Our Meta click-through rate jumped 42% in the very first week.', 1),
('Marcus Chen', 'Founder', 'Velocity Athletics', 5,
 'The live Ad Studio feels like having a senior creative director inside the browser. We buy every seasonal launch pack the day it drops.', 2),
('Priya Nair', 'Marketing Director', 'Roast & Co.', 5,
 'Clean templates, transparent pricing, and zero clutter. Our local café campaigns finally look like a global agency designed them.', 3);
