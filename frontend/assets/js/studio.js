/**
 * ZYRA Interactive Live Ad Creator Studio
 * - Real-time DOM preview across 1:1, 4:5, 9:16, and 16:9 ratios
 * - 4 art-directed layouts: Bold Split, Glass Card, Corner Badge, Centered Impact
 * - Supports custom product photo upload (client-side FileReader)
 * - High-resolution PNG exporter powered by HTML5 <canvas> (works 100% offline!)
 */
window.ZyraStudio = (function () {
  const RATIOS = {
    '1:1': { label: 'Square 1:1', width: 1080, height: 1080, cssRatio: '1 / 1' },
    '4:5': { label: 'Poster 4:5', width: 1080, height: 1350, cssRatio: '4 / 5' },
    '9:16': { label: 'Story 9:16', width: 1080, height: 1920, cssRatio: '9 / 16' },
    '16:9': { label: 'Banner 16:9', width: 1200, height: 628, cssRatio: '1200 / 628' },
  };

  let state = null;
  let onChangeHook = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildAdArtworkMarkup(cfg, options) {
    const isMini = Boolean(options && options.mini);
    const layout = cfg.layout || 'split';
    const accent = cfg.accent || '#ff4d29';
    const overlayAlpha = Math.max(0, Math.min(90, Number(cfg.overlay ?? 45))) / 100;
    const fontScale = Number(cfg.fontScale || 100) / 100;
    const bgStyle = cfg.bgType === 'image' && cfg.image
      ? `background-image: url('${escapeHtml(cfg.image)}'); background-size: cover; background-position: center;`
      : `background: ${cfg.bgGradient || 'linear-gradient(135deg, #092032 0%, #ff4d29 100%)'};`;

    const overlayStyle = layout === 'split'
      ? `background: linear-gradient(95deg, rgba(9,32,50,${Math.min(0.94, overlayAlpha + 0.34)}) 0%, rgba(9,32,50,${Math.max(0.28, overlayAlpha)}) 58%, rgba(9,32,50,0.16) 100%);`
      : layout === 'centered'
        ? `background: radial-gradient(circle at center, rgba(9,32,50,${Math.min(0.88, overlayAlpha + 0.12)}) 0%, rgba(9,32,50,${Math.min(0.92, overlayAlpha + 0.25)}) 100%);`
        : `background: linear-gradient(180deg, rgba(9,32,50,${Math.max(0.2, overlayAlpha - 0.15)}) 0%, rgba(9,32,50,${Math.min(0.92, overlayAlpha + 0.35)}) 100%);`;

    const priceHtml = cfg.priceTag
      ? `<div class="ad-art-price">
           <span class="ad-price-now" style="color:${escapeHtml(accent)}">${escapeHtml(cfg.priceTag)}</span>
           ${cfg.comparePrice ? `<span class="ad-price-old">${escapeHtml(cfg.comparePrice)}</span>` : ''}
         </div>`
      : '';

    const accentDecor = `<div class="ad-art-glow" style="background:${escapeHtml(accent)}"></div>`;

    return `
      <div class="ad-artwork ad-layout-${escapeHtml(layout)} ${isMini ? 'ad-artwork-mini' : ''}" style="${bgStyle}; --ad-accent:${escapeHtml(accent)}; --ad-font-scale:${fontScale};">
        <div class="ad-art-overlay" style="${overlayStyle}"></div>
        ${accentDecor}
        <div class="ad-art-inner">
          <div class="ad-art-top">
            <span class="ad-art-brand">${escapeHtml(cfg.brand)}</span>
            ${cfg.badge ? `<span class="ad-art-badge" style="background:${escapeHtml(accent)}">${escapeHtml(cfg.badge)}</span>` : ''}
          </div>
          <div class="ad-art-body">
            <h3 class="ad-art-headline">${escapeHtml(cfg.headline)}</h3>
            ${cfg.subheadline ? `<p class="ad-art-sub">${escapeHtml(cfg.subheadline)}</p>` : ''}
            <div class="ad-art-footer">
              <span class="ad-art-cta" style="background:${escapeHtml(accent)}">${escapeHtml(cfg.cta || 'Shop Now')}</span>
              ${priceHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPreview() {
    const stage = document.getElementById('studio-canvas-frame');
    const dimLabel = document.getElementById('studio-dim-label');
    const ratioInfo = RATIOS[state.aspectRatio] || RATIOS['1:1'];

    if (!stage) return;
    stage.style.aspectRatio = ratioInfo.cssRatio;
    stage.dataset.ratio = state.aspectRatio;
    stage.innerHTML = buildAdArtworkMarkup(state.config, { mini: false });

    if (dimLabel) {
      dimLabel.textContent = `${ratioInfo.label} · ${ratioInfo.width} × ${ratioInfo.height} px`;
    }
    if (typeof onChangeHook === 'function') onChangeHook(state);
  }

  function syncInputsFromState() {
    const map = {
      'st-design-title': state.title,
      'st-brand': state.config.brand,
      'st-badge': state.config.badge,
      'st-headline': state.config.headline,
      'st-subheadline': state.config.subheadline,
      'st-cta': state.config.cta,
      'st-price': state.config.priceTag,
      'st-compare-price': state.config.comparePrice,
      'st-accent-picker': state.config.accent,
      'st-overlay': state.config.overlay,
      'st-font-scale': state.config.fontScale,
    };
    Object.keys(map).forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = map[id] ?? '';
    });

    const overlayVal = document.getElementById('st-overlay-val');
    if (overlayVal) overlayVal.textContent = `${state.config.overlay}%`;
    const fontVal = document.getElementById('st-font-scale-val');
    if (fontVal) fontVal.textContent = `${state.config.fontScale}%`;

    document.querySelectorAll('[data-studio-ratio]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.studioRatio === state.aspectRatio);
    });
    document.querySelectorAll('[data-studio-layout]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.studioLayout === state.config.layout);
    });
    document.querySelectorAll('[data-studio-color]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.studioColor.toLowerCase() === (state.config.accent || '').toLowerCase());
    });
    document.querySelectorAll('[data-studio-bg]').forEach((btn) => {
      const match = state.config.bgType === 'image'
        ? btn.dataset.bgValue === state.config.image
        : btn.dataset.bgValue === state.config.bgGradient;
      btn.classList.toggle('active', match);
    });
    const tplSelect = document.getElementById('st-template-select');
    if (tplSelect) tplSelect.value = String(state.templateId || '');
  }

  function loadTemplate(template, customDraft) {
    if (customDraft) {
      state = JSON.parse(JSON.stringify(customDraft));
    } else {
      state = {
        id: null,
        templateId: template.id,
        title: `${template.title} — Custom`,
        aspectRatio: template.aspectRatio || '1:1',
        config: JSON.parse(JSON.stringify(template.defaultConfig)),
      };
    }
    syncInputsFromState();
    renderPreview();
  }

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function parseGradientStops(gradString) {
    const hexes = String(gradString || '').match(/#[0-9a-fA-F]{3,8}/g);
    if (hexes && hexes.length >= 2) return hexes;
    return ['#092032', '#ff4d29'];
  }

  async function exportPng() {
    const ratioInfo = RATIOS[state.aspectRatio] || RATIOS['1:1'];
    const W = ratioInfo.width;
    const H = ratioInfo.height;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const cfg = state.config;
    const accent = cfg.accent || '#ff4d29';
    const overlayAlpha = Math.max(0, Math.min(90, Number(cfg.overlay ?? 45))) / 100;
    const fontScale = Number(cfg.fontScale || 100) / 100;
    const pad = Math.round(Math.min(W, H) * 0.08);

    // 1. Background
    if (cfg.bgType === 'image' && cfg.image) {
      try {
        const img = await loadImageElement(cfg.image);
        const imgRatio = img.width / img.height;
        const canvasRatio = W / H;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (imgRatio > canvasRatio) {
          sw = img.height * canvasRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / canvasRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      } catch (_e) {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#092032');
        g.addColorStop(1, accent);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    } else {
      const stops = parseGradientStops(cfg.bgGradient);
      const g = ctx.createLinearGradient(0, 0, W, H);
      stops.forEach((hex, idx) => g.addColorStop(idx / Math.max(1, stops.length - 1), hex));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Overlay scrim
    const ov = ctx.createLinearGradient(0, 0, cfg.layout === 'split' ? W : 0, cfg.layout === 'split' ? H * 0.35 : H);
    if (cfg.layout === 'split') {
      ov.addColorStop(0, `rgba(9,32,50,${Math.min(0.94, overlayAlpha + 0.34)})`);
      ov.addColorStop(0.65, `rgba(9,32,50,${Math.max(0.28, overlayAlpha)})`);
      ov.addColorStop(1, 'rgba(9,32,50,0.18)');
    } else {
      ov.addColorStop(0, `rgba(9,32,50,${Math.max(0.18, overlayAlpha - 0.12)})`);
      ov.addColorStop(1, `rgba(9,32,50,${Math.min(0.92, overlayAlpha + 0.38)})`);
    }
    ctx.fillStyle = ov;
    ctx.fillRect(0, 0, W, H);

    // Subtle accent border bar
    ctx.fillStyle = accent;
    ctx.fillRect(0, H - 10, W, 10);

    // 3. Glass container if glass layout
    if (cfg.layout === 'glass') {
      const gx = pad * 0.7;
      const gy = H * 0.22;
      const gw = W - pad * 1.4;
      const gh = H * 0.68;
      ctx.fillStyle = 'rgba(9,32,50,0.52)';
      drawRoundedRect(ctx, gx, gy, gw, gh, 28);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    const centered = cfg.layout === 'centered';
    ctx.textAlign = centered ? 'center' : 'left';
    const textX = centered ? W / 2 : pad;
    const maxTextW = centered ? W - pad * 2 : (cfg.layout === 'split' ? W * 0.68 : W - pad * 2);

    // 4. Brand wordmark + Badge
    const brandSize = Math.round(Math.min(W, H) * 0.032);
    ctx.font = `700 ${brandSize}px Barlow, sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(cfg.brand || '').toUpperCase(), pad, pad + brandSize * 0.6);

    if (cfg.badge) {
      const bSize = Math.round(Math.min(W, H) * 0.025);
      ctx.font = `800 ${bSize}px Barlow, sans-serif`;
      const bText = String(cfg.badge).toUpperCase();
      const bw = ctx.measureText(bText).width + bSize * 1.8;
      const bh = bSize * 1.9;
      const bx = W - pad - bw;
      const by = pad - bSize * 0.4;
      ctx.fillStyle = accent;
      drawRoundedRect(ctx, bx, by, bw, bh, bh / 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(bText, bx + bw / 2, by + bh * 0.68);
      ctx.textAlign = centered ? 'center' : 'left';
    }

    // 5. Headline
    const hSize = Math.round(Math.min(W, H) * 0.082 * fontScale);
    ctx.font = `800 ${hSize}px Barlow, sans-serif`;
    const hLines = wrapCanvasText(ctx, String(cfg.headline || '').toUpperCase(), maxTextW);
    const subSize = Math.round(Math.min(W, H) * 0.034);
    ctx.font = `500 ${subSize}px Barlow, sans-serif`;
    const sLines = wrapCanvasText(ctx, cfg.subheadline || '', maxTextW);

    const hBlock = hLines.length * hSize * 1.06;
    const sBlock = sLines.length * subSize * 1.38;
    const ctaH = Math.round(Math.min(W, H) * 0.09);
    const totalContentH = hBlock + sBlock + ctaH + 56;
    let y = centered ? (H - totalContentH) / 2 + hSize : H - pad - totalContentH + hSize;

    ctx.font = `800 ${hSize}px Barlow, sans-serif`;
    ctx.fillStyle = '#ffffff';
    hLines.forEach((line) => {
      ctx.fillText(line, textX, y);
      y += hSize * 1.06;
    });

    y += 14;
    ctx.font = `500 ${subSize}px Barlow, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    sLines.forEach((line) => {
      ctx.fillText(line, textX, y);
      y += subSize * 1.38;
    });

    // 6. CTA Button + Price
    y += 28;
    const ctaSize = Math.round(Math.min(W, H) * 0.032);
    ctx.font = `700 ${ctaSize}px Barlow, sans-serif`;
    const ctaText = cfg.cta || 'Shop Now';
    const ctaW = Math.max(ctaSize * 6.5, ctx.measureText(ctaText).width + ctaSize * 2.2);
    const ctaX = centered ? (W - ctaW) / 2 : pad;
    ctx.fillStyle = accent;
    drawRoundedRect(ctx, ctaX, y, ctaW, ctaH, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(ctaText, ctaX + ctaW / 2, y + ctaH * 0.62);

    if (cfg.priceTag) {
      const pSize = Math.round(Math.min(W, H) * 0.056);
      const px = centered ? W / 2 : ctaX + ctaW + 36;
      const py = centered ? y + ctaH + pSize + 18 : y + ctaH * 0.68;
      ctx.textAlign = centered ? 'center' : 'left';
      ctx.font = `800 ${pSize}px Barlow, sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(cfg.priceTag, px, py);
      if (cfg.comparePrice && !centered) {
        const pw = ctx.measureText(cfg.priceTag).width;
        const oSize = Math.round(pSize * 0.56);
        ctx.font = `500 ${oSize}px Barlow, sans-serif`;
        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        const ox = px + pw + 18;
        ctx.fillText(cfg.comparePrice, ox, py - 2);
        const ow = ctx.measureText(cfg.comparePrice).width;
        ctx.strokeStyle = 'rgba(255,255,255,0.62)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ox, py - oSize * 0.3);
        ctx.lineTo(ox + ow, py - oSize * 0.3);
        ctx.stroke();
      }
    }

    const safeName = (state.title || 'zyra-ad').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${safeName}-${state.aspectRatio.replace(':', 'x')}.png`;
      link.href = dataUrl;
      link.click();
      return { ok: true };
    } catch (_err) {
      return {
        ok: false,
        reason: 'Browser blocked PNG export from a local file:// image. Open via Live Server / localhost, switch to a gradient background, or upload your own photo to download.',
      };
    }
  }

  function init(templates, colorPresets, bgPresets, onChange) {
    onChangeHook = onChange;

    // Populate template selector
    const tplSelect = document.getElementById('st-template-select');
    if (tplSelect) {
      tplSelect.innerHTML = templates
        .map((t) => `<option value="${t.id}">${escapeHtml(t.title)} ($${t.price})</option>`)
        .join('');
      tplSelect.addEventListener('change', (e) => {
        const found = templates.find((t) => String(t.id) === e.target.value);
        if (found) loadTemplate(found);
      });
    }

    // Populate color swatches
    const swatchBox = document.getElementById('st-color-swatches');
    if (swatchBox) {
      swatchBox.innerHTML = colorPresets
        .map(
          (c) => `<button type="button" class="swatch-btn" data-studio-color="${c.hex}" title="${c.name}" style="background:${c.hex}" aria-label="${c.name}"></button>`
        )
        .join('');
      swatchBox.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-studio-color]');
        if (!btn) return;
        state.config.accent = btn.dataset.studioColor;
        syncInputsFromState();
        renderPreview();
      });
    }

    // Populate background presets
    const bgBox = document.getElementById('st-bg-presets');
    if (bgBox) {
      bgBox.innerHTML = bgPresets
        .map((bg) => {
          const style = bg.type === 'image'
            ? `background-image:url('${bg.value}'); background-size:cover; background-position:center;`
            : `background:${bg.value};`;
          return `<button type="button" class="bg-preset-btn" data-studio-bg="${bg.id}" data-bg-type="${bg.type}" data-bg-value="${escapeHtml(bg.value)}" title="${bg.label}" style="${style}"><span>${escapeHtml(bg.label)}</span></button>`;
        })
        .join('');
      bgBox.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-studio-bg]');
        if (!btn) return;
        state.config.bgType = btn.dataset.bgType;
        if (btn.dataset.bgType === 'image') state.config.image = btn.dataset.bgValue;
        else state.config.bgGradient = btn.dataset.bgValue;
        syncInputsFromState();
        renderPreview();
      });
    }

    // Upload custom product photo
    const upload = document.getElementById('st-photo-upload');
    if (upload) {
      upload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          state.config.bgType = 'image';
          state.config.image = ev.target.result;
          syncInputsFromState();
          renderPreview();
        };
        reader.readAsDataURL(file);
      });
    }

    // Bind ratio buttons
    document.querySelectorAll('[data-studio-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.aspectRatio = btn.dataset.studioRatio;
        syncInputsFromState();
        renderPreview();
      });
    });

    // Bind layout buttons
    document.querySelectorAll('[data-studio-layout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.config.layout = btn.dataset.studioLayout;
        syncInputsFromState();
        renderPreview();
      });
    });

    // Bind text inputs
    const fieldBindings = [
      ['st-design-title', (v) => (state.title = v)],
      ['st-brand', (v) => (state.config.brand = v)],
      ['st-badge', (v) => (state.config.badge = v)],
      ['st-headline', (v) => (state.config.headline = v)],
      ['st-subheadline', (v) => (state.config.subheadline = v)],
      ['st-cta', (v) => (state.config.cta = v)],
      ['st-price', (v) => (state.config.priceTag = v)],
      ['st-compare-price', (v) => (state.config.comparePrice = v)],
      ['st-accent-picker', (v) => (state.config.accent = v)],
      ['st-overlay', (v) => {
        state.config.overlay = Number(v);
        const lbl = document.getElementById('st-overlay-val');
        if (lbl) lbl.textContent = `${v}%`;
      }],
      ['st-font-scale', (v) => {
        state.config.fontScale = Number(v);
        const lbl = document.getElementById('st-font-scale-val');
        if (lbl) lbl.textContent = `${v}%`;
      }],
    ];
    fieldBindings.forEach(([id, setter]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        setter(e.target.value);
        renderPreview();
      });
    });

    // Load first template initially
    if (templates && templates.length) loadTemplate(templates[0]);
  }

  return {
    init,
    loadTemplate,
    exportPng,
    buildAdArtworkMarkup,
    getState: () => JSON.parse(JSON.stringify(state)),
    getRatios: () => RATIOS,
  };
})();
