/**
 * ZYRA Unified API Client
 * Seamlessly runs in DEMO MODE (localStorage + mock data) until DEMO_MODE is set to false.
 * Every method maps 1:1 to a REST endpoint in backend/src/routes/api.js.
 */
window.ZyraAPI = (function () {
  const cfg = window.ZYRA_CONFIG;

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_e) {
      // Ignore quota errors in restricted browsing modes
    }
  }

  async function request(path, options) {
    const res = await fetch(`${cfg.API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const payload = await res.json();
    if (!res.ok) throw new Error(payload.error || 'Request failed');
    return payload;
  }

  return {
    getTemplates: async function () {
      if (cfg.DEMO_MODE) return window.ZYRA_DATA.templates;
      const res = await request('/templates');
      return res.data;
    },

    getPlans: async function () {
      if (cfg.DEMO_MODE) return window.ZYRA_DATA.pricingPlans;
      const res = await request('/plans');
      return res.data;
    },

    validateCoupon: async function (code, subtotal) {
      const clean = String(code || '').trim().toUpperCase();
      if (cfg.DEMO_MODE) {
        const c = window.ZYRA_DATA.coupons[clean];
        if (!c) throw new Error('Invalid code. Try SAVE20 or WELCOME10.');
        if (subtotal < c.min) throw new Error(`Add at least $${c.min} to use ${clean}.`);
        const discount = c.type === 'percent' ? (subtotal * c.value) / 100 : Math.min(c.value, subtotal);
        return { ...c, discountAmount: Number(discount.toFixed(2)) };
      }
      const res = await request('/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: clean, subtotal }),
      });
      return {
        code: res.data.code,
        label: `${res.data.discount_value}${res.data.discount_type === 'percent' ? '%' : '$'} off`,
        discountAmount: res.data.discount_amount,
      };
    },

    listDrafts: function () {
      return readStorage(cfg.STORAGE_KEYS.DRAFTS, []);
    },

    saveDraft: async function (draft) {
      if (cfg.DEMO_MODE) {
        const drafts = readStorage(cfg.STORAGE_KEYS.DRAFTS, []);
        const saved = { ...draft, id: draft.id || Date.now(), updatedAt: new Date().toISOString() };
        const idx = drafts.findIndex((d) => d.id === saved.id);
        if (idx >= 0) drafts[idx] = saved;
        else drafts.unshift(saved);
        writeStorage(cfg.STORAGE_KEYS.DRAFTS, drafts.slice(0, 20));
        return saved;
      }
      const res = await request('/designs', {
        method: 'POST',
        body: JSON.stringify({
          template_id: draft.templateId,
          design_title: draft.title,
          aspect_ratio: draft.aspectRatio,
          config_json: draft.config,
        }),
      });
      return res.data;
    },

    deleteDraft: function (id) {
      const drafts = readStorage(cfg.STORAGE_KEYS.DRAFTS, []).filter((d) => d.id !== id);
      writeStorage(cfg.STORAGE_KEYS.DRAFTS, drafts);
      return drafts;
    },

    createOrder: async function (orderPayload) {
      if (cfg.DEMO_MODE) {
        const orders = readStorage(cfg.STORAGE_KEYS.ORDERS, []);
        const order = {
          ...orderPayload,
          orderNumber: `PRX-2026-${String(orders.length + 1041).padStart(4, '0')}`,
          createdAt: new Date().toISOString(),
          mode: 'demo',
        };
        orders.unshift(order);
        writeStorage(cfg.STORAGE_KEYS.ORDERS, orders);
        return order;
      }
      const res = await request('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });
      return { ...res.data, orderNumber: res.data.order_number };
    },

    submitInquiry: async function (payload) {
      if (cfg.DEMO_MODE) {
        const inquiries = readStorage(cfg.STORAGE_KEYS.INQUIRIES, []);
        const item = { ...payload, id: Date.now(), createdAt: new Date().toISOString() };
        inquiries.unshift(item);
        writeStorage(cfg.STORAGE_KEYS.INQUIRIES, inquiries);
        return item;
      }
      const res = await request('/inquiries', { method: 'POST', body: JSON.stringify(payload) });
      return res.data;
    },

    subscribeNewsletter: async function (email) {
      if (cfg.DEMO_MODE) {
        const list = readStorage(cfg.STORAGE_KEYS.NEWSLETTER, []);
        if (!list.includes(email)) {
          list.push(email);
          writeStorage(cfg.STORAGE_KEYS.NEWSLETTER, list);
        }
        return { email, subscribed: true };
      }
      const res = await request('/newsletter', { method: 'POST', body: JSON.stringify({ email }) });
      return res.data;
    },

    getCart: function () {
      return readStorage(cfg.STORAGE_KEYS.CART, []);
    },

    saveCart: function (cart) {
      writeStorage(cfg.STORAGE_KEYS.CART, cart);
    },

    getUser: function () {
      return readStorage(cfg.STORAGE_KEYS.USER, null);
    },

    loginDemo: async function (email, fullName) {
      if (cfg.DEMO_MODE) {
        const user = { id: 1, email, fullName: fullName || email.split('@')[0], role: 'customer' };
        writeStorage(cfg.STORAGE_KEYS.USER, user);
        return user;
      }
      const res = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email }) });
      writeStorage(cfg.STORAGE_KEYS.USER, res.data);
      return res.data;
    },

    logout: function () {
      try {
        localStorage.removeItem(cfg.STORAGE_KEYS.USER);
      } catch (_e) {
        // no-op
      }
    },
  };
})();
