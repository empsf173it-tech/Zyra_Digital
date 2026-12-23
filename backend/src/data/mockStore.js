/**
 * Demo Data Store (mirrors frontend/assets/js/data.js & database/seed_demo.sql)
 * Used automatically when DB_CLIENT=mock until database credentials are added.
 */

const categories = [
  { id: 1, name: 'Social Media', slug: 'social-media', display_order: 1 },
  { id: 2, name: 'Flash Sale', slug: 'flash-sale', display_order: 2 },
  { id: 3, name: 'Banner Ads', slug: 'banner-ads', display_order: 3 },
  { id: 4, name: 'Stories & Reels', slug: 'stories-reels', display_order: 4 },
  { id: 5, name: 'Product Launch', slug: 'product-launch', display_order: 5 },
  { id: 6, name: 'Email & Promo', slug: 'email-promo', display_order: 6 },
];

const templates = [
  {
    id: 1, sku: 'PRX-101', category_id: 2, category_slug: 'flash-sale',
    title: 'Pulse Audio Flash Sale', slug: 'pulse-audio-flash-sale',
    short_description: 'Bold dark-navy & coral electronics flash sale ad with giant discount tag.',
    badge: 'Bestseller', format_label: '1080×1080 Square', aspect_ratio: '1:1',
    width_px: 1080, height_px: 1080, preview_image_url: 'assets/images/ad-headphones.jpg',
    price: 29.00, original_price: 49.00, currency: 'USD', rating_avg: 4.9, sales_count: 1420,
    is_featured: true,
  },
  {
    id: 2, sku: 'PRX-102', category_id: 5, category_slug: 'product-launch',
    title: 'Lumina Skincare Launch', slug: 'lumina-skincare-launch',
    short_description: 'Editorial warm terracotta poster ideal for beauty & wellness product launches.',
    badge: 'New', format_label: '1080×1350 Poster', aspect_ratio: '4:5',
    width_px: 1080, height_px: 1350, preview_image_url: 'assets/images/about-team.jpg',
    price: 24.00, original_price: 39.00, currency: 'USD', rating_avg: 4.8, sales_count: 980,
    is_featured: true,
  },
  {
    id: 3, sku: 'PRX-103', category_id: 1, category_slug: 'social-media',
    title: 'Velocity Sneaker Drop', slug: 'velocity-sneaker-drop',
    short_description: 'High-impact kinetic athletic footwear ad tailored for Instagram & Meta ads.',
    badge: 'Hot Deal', format_label: '1080×1080 Square', aspect_ratio: '1:1',
    width_px: 1080, height_px: 1080, preview_image_url: 'assets/images/ad-sneakers.jpg',
    price: 34.00, original_price: 59.00, currency: 'USD', rating_avg: 4.9, sales_count: 1890,
    is_featured: true,
  },
  {
    id: 4, sku: 'PRX-104', category_id: 4, category_slug: 'stories-reels',
    title: 'Roast & Co. Cafe Promo', slug: 'roast-co-cafe-promo',
    short_description: 'Appetizing vertical 9:16 story template built for cafes & food delivery.',
    badge: 'Trending', format_label: '1080×1920 Story', aspect_ratio: '9:16',
    width_px: 1080, height_px: 1920, preview_image_url: 'assets/images/ad-coffee.jpg',
    price: 19.00, original_price: 29.00, currency: 'USD', rating_avg: 4.7, sales_count: 740,
    is_featured: true,
  },
  {
    id: 5, sku: 'PRX-105', category_id: 3, category_slug: 'banner-ads',
    title: 'Horizon Luxury Villa Banner', slug: 'horizon-luxury-villa-banner',
    short_description: 'Wide 16:9 twilight real estate display banner with crisp pricing callout.',
    badge: 'Pro Pack', format_label: '1200×628 Banner', aspect_ratio: '16:9',
    width_px: 1200, height_px: 628, preview_image_url: 'assets/images/ad-villa.jpg',
    price: 39.00, original_price: 65.00, currency: 'USD', rating_avg: 4.9, sales_count: 512,
    is_featured: true,
  },
  {
    id: 6, sku: 'PRX-106', category_id: 6, category_slug: 'email-promo',
    title: 'Agency Growth Campaign Kit', slug: 'agency-growth-campaign-kit',
    short_description: 'Complete promo header & email ad card bundle for SaaS and B2B agencies.',
    badge: 'Bundle', format_label: '1200×628 Banner', aspect_ratio: '16:9',
    width_px: 1200, height_px: 628, preview_image_url: 'assets/images/hero-studio.jpg',
    price: 49.00, original_price: 99.00, currency: 'USD', rating_avg: 5.0, sales_count: 2110,
    is_featured: true,
  },
];

const plans = [
  { id: 1, name: 'Starter', slug: 'starter', monthly_price: 19, annual_price: 15, is_popular: false },
  { id: 2, name: 'Pro Marketer', slug: 'pro-marketer', monthly_price: 49, annual_price: 39, is_popular: true },
  { id: 3, name: 'Agency Unlimited', slug: 'agency-unlimited', monthly_price: 99, annual_price: 79, is_popular: false },
];

const coupons = {
  SAVE20: { code: 'SAVE20', discount_type: 'percent', discount_value: 20, min_order_amount: 15 },
  WELCOME10: { code: 'WELCOME10', discount_type: 'fixed', discount_value: 10, min_order_amount: 25 },
};

// In-memory mock collections
const designs = [];
const orders = [];
const inquiries = [];
const subscribers = [];

module.exports = { categories, templates, plans, coupons, designs, orders, inquiries, subscribers };
