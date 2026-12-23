/**
 * ZYRA REST API Routes
 * Mapped 1:1 with the 13 database tables in database/DATABASE_SCHEMA.md
 */
const express = require('express');
const router = express.Router();
const store = require('../data/mockStore');
const { getDbMode, getPool } = require('../config/db');

// GET /api/health
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ZYRA API', dbMode: getDbMode(), timestamp: new Date().toISOString() });
});

// GET /api/categories
router.get('/categories', async (_req, res, next) => {
  try {
    if (getDbMode() === 'mock') return res.json({ data: store.categories });
    const pool = getPool();
    const sql = 'SELECT * FROM template_categories WHERE is_active = 1 ORDER BY display_order ASC';
    const result = getDbMode() === 'mysql' ? (await pool.query(sql))[0] : (await pool.query('SELECT * FROM template_categories WHERE is_active = TRUE ORDER BY display_order ASC')).rows;
    res.json({ data: result });
  } catch (err) { next(err); }
});

// GET /api/templates?category=&search=&sort=
router.get('/templates', async (req, res, next) => {
  try {
    const { category, search, sort } = req.query;
    if (getDbMode() === 'mock') {
      let items = [...store.templates];
      if (category && category !== 'all') items = items.filter((t) => t.category_slug === category);
      if (search) {
        const q = String(search).toLowerCase();
        items = items.filter((t) => t.title.toLowerCase().includes(q) || t.short_description.toLowerCase().includes(q));
      }
      if (sort === 'price-asc') items.sort((a, b) => a.price - b.price);
      if (sort === 'price-desc') items.sort((a, b) => b.price - a.price);
      if (sort === 'popular') items.sort((a, b) => b.sales_count - a.sales_count);
      return res.json({ data: items, total: items.length });
    }
    const pool = getPool();
    const sql = getDbMode() === 'mysql'
      ? 'SELECT t.*, c.slug AS category_slug, c.name AS category_name FROM ad_templates t JOIN template_categories c ON c.id = t.category_id WHERE t.is_active = 1 ORDER BY t.sales_count DESC'
      : 'SELECT t.*, c.slug AS category_slug, c.name AS category_name FROM ad_templates t JOIN template_categories c ON c.id = t.category_id WHERE t.is_active = TRUE ORDER BY t.sales_count DESC';
    const rows = getDbMode() === 'mysql' ? (await pool.query(sql))[0] : (await pool.query(sql)).rows;
    res.json({ data: rows, total: rows.length });
  } catch (err) { next(err); }
});

// GET /api/plans
router.get('/plans', (_req, res) => {
  res.json({ data: store.plans });
});

// POST /api/designs (Save customized ad from Ad Studio)
router.post('/designs', async (req, res, next) => {
  try {
    const { template_id, design_title, aspect_ratio, config_json } = req.body || {};
    if (!design_title || !config_json) {
      return res.status(400).json({ error: 'design_title and config_json are required.' });
    }
    const design = {
      id: Date.now(),
      template_id: template_id || null,
      design_title,
      aspect_ratio: aspect_ratio || '1:1',
      config_json,
      status: 'draft',
      created_at: new Date().toISOString(),
    };
    if (getDbMode() === 'mock') {
      store.designs.unshift(design);
      return res.status(201).json({ data: design, mode: 'mock' });
    }
    res.status(201).json({ data: design, note: 'Wire INSERT INTO user_ad_designs here once DB credentials are active.' });
  } catch (err) { next(err); }
});

// GET /api/designs
router.get('/designs', (_req, res) => {
  res.json({ data: store.designs });
});

// POST /api/coupons/validate
router.post('/coupons/validate', (req, res) => {
  const code = String((req.body && req.body.code) || '').trim().toUpperCase();
  const subtotal = Number((req.body && req.body.subtotal) || 0);
  const coupon = store.coupons[code];
  if (!coupon) return res.status(404).json({ error: 'Invalid promo code.' });
  if (subtotal < coupon.min_order_amount) {
    return res.status(400).json({ error: `Minimum order of $${coupon.min_order_amount} required.` });
  }
  const discount = coupon.discount_type === 'percent'
    ? (subtotal * coupon.discount_value) / 100
    : Math.min(coupon.discount_value, subtotal);
  res.json({ data: { ...coupon, discount_amount: Number(discount.toFixed(2)) } });
});

// POST /api/orders (Checkout submission)
router.post('/orders', (req, res) => {
  const { customer_name, customer_email, items, subtotal_amount, discount_amount, tax_amount, total_amount } = req.body || {};
  if (!customer_name || !customer_email || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Customer details and at least one cart item are required.' });
  }
  const order = {
    id: Date.now(),
    order_number: `PRX-2026-${String(store.orders.length + 1).padStart(4, '0')}`,
    customer_name,
    customer_email,
    subtotal_amount,
    discount_amount: discount_amount || 0,
    tax_amount: tax_amount || 0,
    total_amount,
    payment_status: 'paid',
    order_status: 'completed',
    items,
    created_at: new Date().toISOString(),
  };
  store.orders.unshift(order);
  res.status(201).json({ data: order, mode: getDbMode() });
});

// POST /api/inquiries (Contact modal)
router.post('/inquiries', (req, res) => {
  const { full_name, email, message, service_type, phone, company_name } = req.body || {};
  if (!full_name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const inquiry = {
    id: Date.now(),
    full_name, email, phone, company_name, service_type, message,
    status: 'new',
    created_at: new Date().toISOString(),
  };
  store.inquiries.unshift(inquiry);
  res.status(201).json({ data: inquiry, mode: getDbMode() });
});

// POST /api/newsletter
router.post('/newsletter', (req, res) => {
  const email = String((req.body && req.body.email) || '').trim().toLowerCase();
  if (!email || !email.includes('@')) return res.status(400).json({ error: 'Valid email is required.' });
  if (!store.subscribers.includes(email)) store.subscribers.push(email);
  res.status(201).json({ data: { email, subscribed: true }, mode: getDbMode() });
});

// Auth placeholders (ready for bcrypt + JWT once DB is connected)
router.post('/auth/register', (req, res) => {
  const { full_name, email } = req.body || {};
  if (!full_name || !email) return res.status(400).json({ error: 'Full name and email are required.' });
  res.status(201).json({ data: { id: Date.now(), full_name, email, role: 'customer' }, token: 'demo-jwt-token-replace-with-real-secret', mode: getDbMode() });
});

router.post('/auth/login', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email is required.' });
  res.json({ data: { id: 1, full_name: email.split('@')[0], email, role: 'customer' }, token: 'demo-jwt-token-replace-with-real-secret', mode: getDbMode() });
});

module.exports = router;
