/**
 * ZYRA Main Application Controller
 * Connects Hero Carousel, Marketplace Catalog, Ad Studio, Pricing Toggle,
 * Shopping Cart Drawer, Coupons, Demo Checkout, Drafts, Auth & Contact Modals.
 */
(function () {
  const cfg = window.ZYRA_CONFIG;
  const data = window.ZYRA_DATA;
  const api = window.ZyraAPI;
  const studio = window.ZyraStudio;

  const ICONS = {
    'trending-up': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    layers: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    award: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
    'share-2': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    film: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/></svg>',
    'bar-chart': '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  };

  let state = {
    heroIndex: 0,
    heroTimer: null,
    reviewIndex: 0,
    category: 'all',
    search: '',
    sort: 'popular',
    annualBilling: false,
    templates: [...data.templates],
    cart: api.getCart(),
    appliedCoupon: null,
    user: api.getUser(),
  };

  function money(n) {
    return `${cfg.CURRENCY_SYMBOL}${Number(n || 0).toFixed(2).replace(/\.00$/, '')}`;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(message) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  /* ---------- Hero Carousel ---------- */
  function renderHero() {
    const slidesWrap = document.getElementById('hero-slides');
    const dotsWrap = document.getElementById('hero-dots');
    if (!slidesWrap || !dotsWrap) return;

    slidesWrap.innerHTML = data.heroSlides
      .map((s, idx) => {
        const previewTpl = data.templates[idx % data.templates.length];
        const primaryAttr = s.primaryHref === '#contact-modal'
          ? 'data-open-modal="contact-modal" href="#contact"'
          : `href="${s.primaryHref}"`;
        return `
          <div class="hero-slide ${idx === state.heroIndex ? 'active' : ''}" style="background-image:url('${s.image}')">
            <div class="container hero-grid">
              <div>
                <span class="hero-eyebrow">${escapeHtml(s.eyebrow)}</span>
                <h1 class="hero-title">${escapeHtml(s.title)}</h1>
                <p class="hero-subtitle">${escapeHtml(s.subtitle)}</p>
                <div class="hero-ctas">
                  <a class="btn btn-brand btn-lg" ${primaryAttr}>${escapeHtml(s.primaryText)}</a>
                  <a class="btn btn-outline-light btn-lg" href="${s.secondaryHref}">${escapeHtml(s.secondaryText)}</a>
                </div>
                <div class="hero-trust">
                  <span>${ICONS.check} Instant PNG Export</span>
                  <span>${ICONS.check} Commercial License</span>
                  <span>${ICONS.check} Backend & DB Ready</span>
                </div>
              </div>
              <div class="hero-floating-card">
                <div class="hero-card-label">
                  <span>Featured Template</span>
                  <span>${escapeHtml(previewTpl.formatLabel)}</span>
                </div>
                <div style="aspect-ratio:4/3; border-radius:10px; overflow:hidden;">
                  ${studio.buildAdArtworkMarkup(previewTpl.defaultConfig, { mini: true })}
                </div>
                <div class="hero-card-stat">
                  <div>
                    <strong>${escapeHtml(s.statValue)}</strong>
                    <small>${escapeHtml(s.statLabel)}</small>
                  </div>
                  <button type="button" class="btn btn-brand btn-sm" data-customize-id="${previewTpl.id}">Customize · ${money(previewTpl.price)}</button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    dotsWrap.innerHTML = data.heroSlides
      .map((_, idx) => `<button type="button" class="hero-dot ${idx === state.heroIndex ? 'active' : ''}" data-hero-dot="${idx}" aria-label="Go to slide ${idx + 1}"></button>`)
      .join('');
  }

  function setHeroSlide(idx) {
    state.heroIndex = (idx + data.heroSlides.length) % data.heroSlides.length;
    document.querySelectorAll('.hero-slide').forEach((el, i) => el.classList.toggle('active', i === state.heroIndex));
    document.querySelectorAll('.hero-dot').forEach((el, i) => el.classList.toggle('active', i === state.heroIndex));
  }

  function startHeroAutoplay() {
    clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => setHeroSlide(state.heroIndex + 1), 6500);
  }

  /* ---------- Marketplace Catalog ---------- */
  function renderCategoryPills() {
    const wrap = document.getElementById('category-pills');
    if (!wrap) return;
    wrap.innerHTML = data.categories
      .map((c) => `<button type="button" class="pill-btn ${state.category === c.slug ? 'active' : ''}" data-cat="${c.slug}">${escapeHtml(c.name)}</button>`)
      .join('');
  }

  function renderTemplates() {
    const grid = document.getElementById('templates-grid');
    if (!grid) return;

    let list = [...state.templates];
    if (state.category !== 'all') list = list.filter((t) => t.category === state.category);
    if (state.search) {
      const q = state.search.toLowerCase();
      list = list.filter((t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.categoryLabel.toLowerCase().includes(q));
    }
    if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (state.sort === 'newest') list.sort((a, b) => b.id - a.id);
    else list.sort((a, b) => b.sales - a.sales);

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><h3>No templates match your search</h3><p>Try clearing filters or switching to All Templates.</p></div>`;
      return;
    }

    grid.innerHTML = list
      .map((t) => {
        const tagClass = t.badgeType === 'emerald' ? 'emerald' : t.badgeType === 'navy' ? 'navy' : t.badgeType === 'amber' ? 'amber' : '';
        return `
          <article class="tpl-card">
            <div class="tpl-preview-wrap">
              <span class="tpl-tag ${tagClass}">${escapeHtml(t.badge)}</span>
              <span class="tpl-format-chip">${escapeHtml(t.formatLabel)}</span>
              ${studio.buildAdArtworkMarkup(t.defaultConfig, { mini: true })}
              <div class="tpl-hover-cta">
                <button type="button" class="btn btn-brand" data-customize-id="${t.id}">Open in Ad Studio</button>
              </div>
            </div>
            <div class="tpl-body">
              <div class="tpl-meta">
                <span>${escapeHtml(t.categoryLabel)}</span>
                <span class="tpl-rating">★ ${t.rating.toFixed(1)} <span style="color:var(--muted);font-weight:500">(${t.sales.toLocaleString()})</span></span>
              </div>
              <h3>${escapeHtml(t.title)}</h3>
              <p>${escapeHtml(t.description)}</p>
              <div class="tpl-price-row">
                <div>
                  <span class="price-now">${money(t.price)}</span>
                  ${t.originalPrice ? `<span class="price-old">${money(t.originalPrice)}</span>` : ''}
                </div>
                <span class="price-sku">${escapeHtml(t.sku)}</span>
              </div>
              <div class="tpl-actions">
                <button type="button" class="btn btn-outline-dark btn-sm" data-customize-id="${t.id}">Customize</button>
                <button type="button" class="btn btn-brand btn-sm" data-add-template="${t.id}">Add to Cart</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* ---------- Pricing Plans ---------- */
  function renderPlans() {
    const grid = document.getElementById('pricing-grid');
    if (!grid) return;
    grid.innerHTML = data.pricingPlans
      .map((p) => {
        const price = state.annualBilling ? p.annualPrice : p.monthlyPrice;
        return `
          <div class="price-card ${p.isPopular ? 'popular' : ''}">
            ${p.isPopular ? '<span class="popular-ribbon">Most Popular</span>' : ''}
            <h3>${escapeHtml(p.name)}</h3>
            <p style="margin:0; font-size:0.92rem; opacity:0.8">${escapeHtml(p.tagline)}</p>
            <div class="plan-amount">${money(price)}<small> / mo${state.annualBilling ? ' billed yearly' : ''}</small></div>
            <ul class="plan-features">
              ${p.features.map((f) => `<li>${ICONS.check}<span>${escapeHtml(f)}</span></li>`).join('')}
            </ul>
            <button type="button" class="btn ${p.isPopular ? 'btn-brand' : 'btn-outline-dark'} btn-block" data-add-plan="${p.id}">
              Choose ${escapeHtml(p.name)}
            </button>
          </div>
        `;
      })
      .join('');
  }

  /* ---------- Services ---------- */
  function renderServices() {
    const grid = document.getElementById('services-grid');
    if (!grid) return;
    grid.innerHTML = data.services
      .map(
        (s) => `
        <div class="service-card">
          <div class="icon-circle">${ICONS[s.icon] || ICONS.layers}</div>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.description)}</p>
          <div class="service-meta">
            <span>${escapeHtml(s.price)}</span>
            <span>·</span>
            <span>${escapeHtml(s.delivery)}</span>
          </div>
        </div>
      `
      )
      .join('');
  }

  /* ---------- Testimonials ---------- */
  function renderReviews() {
    const box = document.getElementById('review-card');
    const dots = document.getElementById('review-dots');
    if (!box || !dots) return;
    const r = data.testimonials[state.reviewIndex];
    box.innerHTML = `
      <div class="review-avatar">${escapeHtml(r.initials)}</div>
      <h4 style="color:#fff; font-size:1.25rem; margin-bottom:2px;">${escapeHtml(r.name)}</h4>
      <small style="color:var(--brand); font-weight:700; letter-spacing:0.04em;">${escapeHtml(r.role)}</small>
      <div class="review-stars">${'★'.repeat(r.rating)}</div>
      <p class="review-quote">“${escapeHtml(r.quote)}”</p>
    `;
    dots.innerHTML = data.testimonials
      .map((_, i) => `<button type="button" class="hero-dot ${i === state.reviewIndex ? 'active' : ''}" data-review-dot="${i}" aria-label="Show review ${i + 1}"></button>`)
      .join('');
  }

  /* ---------- Blog Cards ---------- */
  function renderBlogs() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;
    grid.innerHTML = data.blogs
      .map(
        (b) => `
        <article class="blog-card">
          <div class="blog-thumb">
            <img src="${b.image}" alt="${escapeHtml(b.title)}" loading="lazy" />
            <span class="blog-tag">${escapeHtml(b.tag)}</span>
          </div>
          <div class="blog-body">
            <div class="blog-date">${escapeHtml(b.date)}</div>
            <h3>${escapeHtml(b.title)}</h3>
            <p>${escapeHtml(b.excerpt)}</p>
          </div>
        </article>
      `
      )
      .join('');
  }

  /* ---------- Cart Logic ---------- */
  function saveAndRenderCart() {
    api.saveCart(state.cart);
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById('cart-count-badge');
    if (badge) badge.textContent = totalCount;

    const body = document.getElementById('cart-items-body');
    if (!body) return;

    if (!state.cart.length) {
      body.innerHTML = `<div class="empty-state"><h4>Your cart is empty</h4><p>Add an ad template, custom creation, or monthly plan to preview checkout.</p></div>`;
    } else {
      body.innerHTML = state.cart
        .map(
          (item) => `
          <div class="cart-item">
            <div class="cart-thumb" style="${item.bg ? `background:${escapeHtml(item.bg)}` : ''}">
              ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />` : ''}
            </div>
            <div>
              <h5>${escapeHtml(item.title)}</h5>
              <small>${escapeHtml(item.meta || item.type)}</small>
              <div class="qty-row">
                <button type="button" class="qty-btn" data-qty-minus="${escapeHtml(item.key)}">−</button>
                <span style="font-weight:700; min-width:18px; text-align:center;">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-plus="${escapeHtml(item.key)}">+</button>
              </div>
            </div>
            <div style="text-align:right">
              <strong style="color:var(--dark); display:block;">${money(item.price * item.qty)}</strong>
              <button type="button" class="btn-ghost" style="font-size:0.75rem; padding:4px 0; color:#e11d48;" data-remove-item="${escapeHtml(item.key)}">Remove</button>
            </div>
          </div>
        `
        )
        .join('');
    }

    const totals = calcTotals();
    const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setEl('cart-subtotal', money(totals.subtotal));
    setEl('cart-discount', totals.discount > 0 ? `−${money(totals.discount)}` : money(0));
    setEl('cart-tax', money(totals.tax));
    setEl('cart-total', money(totals.total));
    const couponMsg = document.getElementById('coupon-status');
    if (couponMsg) {
      couponMsg.textContent = state.appliedCoupon ? `Applied: ${state.appliedCoupon.code} (${state.appliedCoupon.label})` : 'Tip: Try promo code SAVE20';
    }
  }

  function calcTotals() {
    const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
    let discount = 0;
    if (state.appliedCoupon && subtotal > 0) {
      if (state.appliedCoupon.type === 'percent') discount = (subtotal * state.appliedCoupon.value) / 100;
      else discount = Math.min(state.appliedCoupon.value, subtotal);
    }
    const taxable = Math.max(0, subtotal - discount);
    const tax = taxable * cfg.TAX_RATE;
    return {
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      total: Number((taxable + tax).toFixed(2)),
    };
  }

  function addToCart(entry) {
    const existing = state.cart.find((i) => i.key === entry.key);
    if (existing) existing.qty += 1;
    else state.cart.push({ ...entry, qty: 1 });
    saveAndRenderCart();
    openCart();
    toast(`Added "${entry.title}" to cart`);
  }

  function openCart() {
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('drawer-backdrop').classList.add('open');
  }
  function closeCart() {
    document.getElementById('cart-drawer').classList.remove('open');
    document.getElementById('drawer-backdrop').classList.remove('open');
  }

  /* ---------- Modals ---------- */
  function openModal(id) {
    closeCart();
    document.querySelectorAll('.modal-wrap').forEach((m) => m.classList.remove('open'));
    const m = document.getElementById(id);
    if (m) m.classList.add('open');
    document.getElementById('modal-backdrop').classList.add('open');
    if (id === 'drafts-modal') renderDraftsModal();
  }
  function closeModals() {
    document.querySelectorAll('.modal-wrap').forEach((m) => m.classList.remove('open'));
    document.getElementById('modal-backdrop').classList.remove('open');
  }

  function renderDraftsModal() {
    const listWrap = document.getElementById('drafts-list');
    if (!listWrap) return;
    const drafts = api.listDrafts();
    const countEl = document.getElementById('draft-count-badge');
    if (countEl) countEl.textContent = drafts.length;
    if (!drafts.length) {
      listWrap.innerHTML = `<div class="empty-state"><h4>No saved drafts yet</h4><p>Customize an ad in the Ad Studio and click “Save Draft” to keep it here (demo storage, DB-ready).</p></div>`;
      return;
    }
    listWrap.innerHTML = drafts
      .map(
        (d) => `
        <div class="draft-card">
          <div>
            <strong style="color:var(--dark); display:block;">${escapeHtml(d.title)}</strong>
            <small style="color:var(--muted);">${escapeHtml(d.aspectRatio)} · ${new Date(d.updatedAt).toLocaleString()}</small>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-brand btn-sm" data-load-draft="${d.id}">Load</button>
            <button type="button" class="btn btn-outline-dark btn-sm" data-del-draft="${d.id}">Delete</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function updateAuthUI() {
    const btn = document.getElementById('auth-btn');
    if (!btn) return;
    btn.textContent = state.user ? `Hi, ${state.user.fullName.split(' ')[0]}` : 'Sign In';
    const drafts = api.listDrafts();
    const countEl = document.getElementById('draft-count-badge');
    if (countEl) countEl.textContent = drafts.length;
  }

  /* ---------- Animated Counters ---------- */
  function initCounters() {
    const nums = document.querySelectorAll('[data-count-to]');
    if (!nums.length) return;
    const run = (el) => {
      const target = Number(el.dataset.countTo);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = `${val.toLocaleString()}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            run(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    nums.forEach((el) => obs.observe(el));
  }

  /* ---------- Global Events ---------- */
  function bindEvents() {
    document.body.addEventListener('click', (e) => {
      const catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        state.category = catBtn.dataset.cat;
        renderCategoryPills();
        renderTemplates();
        return;
      }

      const customizeBtn = e.target.closest('[data-customize-id]');
      if (customizeBtn) {
        const tpl = state.templates.find((t) => String(t.id) === customizeBtn.dataset.customizeId);
        if (tpl) {
          studio.loadTemplate(tpl);
          document.getElementById('studio').scrollIntoView({ behavior: 'smooth' });
          toast(`Loaded "${tpl.title}" into Ad Studio`);
        }
        return;
      }

      const addTplBtn = e.target.closest('[data-add-template]');
      if (addTplBtn) {
        const tpl = state.templates.find((t) => String(t.id) === addTplBtn.dataset.addTemplate);
        if (tpl) {
          addToCart({
            key: `tpl-${tpl.id}`,
            type: 'template',
            title: tpl.title,
            meta: tpl.formatLabel,
            price: tpl.price,
            image: tpl.image,
            bg: tpl.bgGradient,
          });
        }
        return;
      }

      const addPlanBtn = e.target.closest('[data-add-plan]');
      if (addPlanBtn) {
        const plan = data.pricingPlans.find((p) => String(p.id) === addPlanBtn.dataset.addPlan);
        if (plan) {
          const price = state.annualBilling ? plan.annualPrice : plan.monthlyPrice;
          addToCart({
            key: `plan-${plan.id}-${state.annualBilling ? 'yr' : 'mo'}`,
            type: 'plan',
            title: `${plan.name} Plan`,
            meta: state.annualBilling ? 'Annual billing (per mo)' : 'Monthly billing',
            price,
            image: '',
            bg: 'linear-gradient(135deg, #092032, #ff4d29)',
          });
        }
        return;
      }

      const heroDot = e.target.closest('[data-hero-dot]');
      if (heroDot) {
        setHeroSlide(Number(heroDot.dataset.heroDot));
        startHeroAutoplay();
        return;
      }

      const revDot = e.target.closest('[data-review-dot]');
      if (revDot) {
        state.reviewIndex = Number(revDot.dataset.reviewDot);
        renderReviews();
        return;
      }

      const openModalBtn = e.target.closest('[data-open-modal]');
      if (openModalBtn) {
        e.preventDefault();
        openModal(openModalBtn.dataset.openModal);
        return;
      }

      if (e.target.closest('[data-close-modal]')) {
        closeModals();
        return;
      }

      const minus = e.target.closest('[data-qty-minus]');
      if (minus) {
        const item = state.cart.find((i) => i.key === minus.dataset.qtyMinus);
        if (item) {
          item.qty -= 1;
          if (item.qty <= 0) state.cart = state.cart.filter((i) => i.key !== item.key);
          saveAndRenderCart();
        }
        return;
      }

      const plus = e.target.closest('[data-qty-plus]');
      if (plus) {
        const item = state.cart.find((i) => i.key === plus.dataset.qtyPlus);
        if (item) { item.qty += 1; saveAndRenderCart(); }
        return;
      }

      const rem = e.target.closest('[data-remove-item]');
      if (rem) {
        state.cart = state.cart.filter((i) => i.key !== rem.dataset.removeItem);
        saveAndRenderCart();
        return;
      }

      const loadDraftBtn = e.target.closest('[data-load-draft]');
      if (loadDraftBtn) {
        const found = api.listDrafts().find((d) => String(d.id) === loadDraftBtn.dataset.loadDraft);
        if (found) {
          studio.loadTemplate(null, found);
          closeModals();
          document.getElementById('studio').scrollIntoView({ behavior: 'smooth' });
          toast(`Loaded draft "${found.title}"`);
        }
        return;
      }

      const delDraftBtn = e.target.closest('[data-del-draft]');
      if (delDraftBtn) {
        api.deleteDraft(Number(delDraftBtn.dataset.delDraft));
        renderDraftsModal();
        updateAuthUI();
        toast('Draft removed');
      }
    });

    // Hero arrows
    document.getElementById('hero-prev')?.addEventListener('click', () => { setHeroSlide(state.heroIndex - 1); startHeroAutoplay(); });
    document.getElementById('hero-next')?.addEventListener('click', () => { setHeroSlide(state.heroIndex + 1); startHeroAutoplay(); });

    // Mobile nav toggle
    document.getElementById('mobile-toggle')?.addEventListener('click', () => {
      document.getElementById('nav-links')?.classList.toggle('open');
    });
    document.querySelectorAll('#nav-links a').forEach((a) => {
      a.addEventListener('click', () => document.getElementById('nav-links')?.classList.remove('open'));
    });

    // Search & sort
    document.getElementById('template-search')?.addEventListener('input', (e) => {
      state.search = e.target.value.trim();
      renderTemplates();
    });
    document.getElementById('template-sort')?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderTemplates();
    });

    // Billing toggle
    document.getElementById('billing-switch')?.addEventListener('click', (e) => {
      state.annualBilling = !state.annualBilling;
      e.currentTarget.classList.toggle('annual', state.annualBilling);
      renderPlans();
    });

    // Cart drawer
    document.getElementById('open-cart-btn')?.addEventListener('click', openCart);
    document.getElementById('close-cart-btn')?.addEventListener('click', closeCart);
    document.getElementById('drawer-backdrop')?.addEventListener('click', closeCart);
    document.getElementById('modal-backdrop')?.addEventListener('click', closeModals);

    // Apply coupon
    document.getElementById('apply-coupon-btn')?.addEventListener('click', async () => {
      const code = document.getElementById('coupon-input').value;
      try {
        const totals = calcTotals();
        const coupon = await api.validateCoupon(code, totals.subtotal);
        state.appliedCoupon = coupon;
        saveAndRenderCart();
        toast(`Promo code ${coupon.code} applied!`);
      } catch (err) {
        toast(err.message);
      }
    });

    // Proceed to checkout
    document.getElementById('checkout-btn')?.addEventListener('click', () => {
      if (!state.cart.length) { toast('Add at least one item to checkout.'); return; }
      const t = calcTotals();
      const sum = document.getElementById('checkout-total-label');
      if (sum) sum.textContent = money(t.total);
      document.getElementById('checkout-success').style.display = 'none';
      document.getElementById('checkout-form').style.display = 'block';
      openModal('checkout-modal');
    });

    document.getElementById('checkout-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const t = calcTotals();
      const order = await api.createOrder({
        customer_name: fd.get('name'),
        customer_email: fd.get('email'),
        customer_phone: fd.get('phone'),
        company_name: fd.get('company'),
        items: state.cart,
        subtotal_amount: t.subtotal,
        discount_amount: t.discount,
        tax_amount: t.tax,
        total_amount: t.total,
      });
      state.cart = [];
      state.appliedCoupon = null;
      saveAndRenderCart();
      document.getElementById('checkout-form').style.display = 'none';
      const success = document.getElementById('checkout-success');
      success.style.display = 'block';
      success.innerHTML = `
        <div class="empty-state">
          <div class="icon-circle" style="margin:0 auto 14px; background:#ecfdf5; color:#059669;">${ICONS.check}</div>
          <h3>Order Confirmed (Demo)</h3>
          <p>Order <strong>${escapeHtml(order.orderNumber)}</strong> for <strong>${money(order.total_amount)}</strong> has been recorded locally.<br/>Once your database credentials are connected, this writes directly into <code>orders</code> &amp; <code>order_items</code>.</p>
          <button type="button" class="btn btn-brand" data-close-modal>Continue Browsing</button>
        </div>
      `;
      toast(`Order ${order.orderNumber} placed (demo)!`);
    });

    // Studio actions
    document.getElementById('studio-download-btn')?.addEventListener('click', async () => {
      toast('Rendering high-res PNG...');
      const res = await studio.exportPng();
      if (res && res.ok === false) toast(res.reason);
      else toast('PNG advertisement downloaded!');
    });

    document.getElementById('studio-save-btn')?.addEventListener('click', async () => {
      const current = studio.getState();
      await api.saveDraft(current);
      updateAuthUI();
      toast(`Saved draft "${current.title}"`);
    });

    document.getElementById('studio-add-cart-btn')?.addEventListener('click', () => {
      const current = studio.getState();
      addToCart({
        key: `custom-${current.templateId}-${current.aspectRatio}-${Date.now()}`,
        type: 'custom_design',
        title: current.title || 'Custom Ad Design',
        meta: `Custom Studio Export · ${current.aspectRatio}`,
        price: cfg.CUSTOM_AD_PRICE,
        image: current.config.bgType === 'image' ? current.config.image : '',
        bg: current.config.bgGradient,
      });
    });

    document.getElementById('studio-reset-btn')?.addEventListener('click', () => {
      const current = studio.getState();
      const base = state.templates.find((t) => t.id === current.templateId) || state.templates[0];
      studio.loadTemplate(base);
      toast('Reset to template defaults');
    });

    // Contact form
    document.getElementById('contact-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await api.submitInquiry({
        full_name: fd.get('name'),
        email: fd.get('email'),
        service_type: fd.get('service'),
        message: fd.get('message'),
      });
      e.target.reset();
      closeModals();
      toast('Inquiry received! Ready to sync with contact_inquiries table.');
    });

    // Auth form (demo)
    document.getElementById('auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.user = await api.loginDemo(fd.get('email'), fd.get('name'));
      updateAuthUI();
      closeModals();
      toast(`Welcome, ${state.user.fullName}! (Demo session)`);
    });
    document.getElementById('auth-btn')?.addEventListener('click', () => {
      if (state.user) {
        api.logout();
        state.user = null;
        updateAuthUI();
        toast('Signed out of demo session');
      } else {
        openModal('auth-modal');
      }
    });

    // Newsletter
    document.getElementById('newsletter-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletter-email');
      if (!input.value.trim()) return;
      await api.subscribeNewsletter(input.value.trim());
      input.value = '';
      toast('Subscribed to weekly ad templates & tips!');
    });
  }

  /* ---------- Init ---------- */
  async function init() {
    state.templates = await api.getTemplates();
    studio.init(state.templates, data.colorPresets, data.bgPresets);
    renderHero();
    renderCategoryPills();
    renderTemplates();
    renderPlans();
    renderServices();
    renderReviews();
    renderBlogs();
    saveAndRenderCart();
    updateAuthUI();
    initCounters();
    bindEvents();
    startHeroAutoplay();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
