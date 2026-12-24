/* Customer-built packages use real catalogue products and the existing atomic cart save. */
(function (root) {
  'use strict';
  const categories = ['Cakes', 'Flowers', 'Chocolate', 'Gifts'];
  const stock = p => Math.max(0, Math.floor(Number(p.stockQuantity ?? p.stock) || 0));
  const validPrice = n => Number.isFinite(Number(n)) && Number(n) >= 0;
  const availableVariants = p => (Array.isArray(p.variants) ? p.variants : []).filter(v => v.available !== false && stock(v) > 0 && validPrice(v.price ?? p.price));
  function eligible(p, market, normalize = x => x) {
    const owner = market.ownerFor(p);
    return categories.includes(normalize(p.category)) && market.catalogueVisible(p) && p.availability !== false && stock(p) > 0 && validPrice(p.price) && owner?.role === 'ShopOwner' && owner.accountApprovalStatus === 'Approved' && owner.accountAccessStatus === 'Active' && (!p.variants?.length || availableVariants(p).length > 0);
  }
  function resolve(products, selection, category, market, normalize = x => x) {
    if (!selection) return null;
    const product = products.find(p => String(p.id) === String(selection.id) && String(p.__source || '') === String(selection.source || '') && normalize(p.category) === category);
    if (!product || !eligible(product, market, normalize)) return null;
    const variant = product.variants?.length ? availableVariants(product).find(v => String(v.id) === String(selection.variantId)) : null;
    if (product.variants?.length && !variant) return null;
    return { product, variant, price: Number(variant?.price ?? product.price) };
  }
  function buildLines(products, selections, market, normalize, packageId, packageName, message) {
    const chosen = Object.keys(selections).filter(c => categories.includes(c));
    if (chosen.length < 2) throw Error('Choose products from at least two categories.');
    return chosen.map(category => {
      const row = resolve(products, selections[category], category, market, normalize);
      if (!row) throw Error('A selected product or option is no longer available. Please choose again.');
      return { id: row.product.id, productSourceKey: row.product.__source, name: row.product.name, image: row.variant?.image || row.product.image || row.product.imageUrl || '', price: row.price, quantity: 1, variantId: row.variant?.id || null, options: { packageId, packageName, packagePart: category, ...(message ? { giftMessage: message } : {}), ...(row.variant ? { variantId: row.variant.id, variantName: row.variant.name || row.variant.label || row.variant.color || 'Option' } : {}) } };
    });
  }
  function signature(selections, message) {
    return JSON.stringify([categories.filter(c => selections[c]).map(c => [c, String(selections[c].id), String(selections[c].source || ''), String(selections[c].variantId || '')]), String(message || '').trim()]);
  }
  // Session-scoped intention, separate from a merely saved draft. Claim before awaiting any request.
  function intentStore(storage, key, now = Date.now) {
    const read = () => { try { const v = JSON.parse(storage.getItem(key) || 'null'); return v && typeof v.id === 'string' && typeof v.signature === 'string' ? v : null; } catch (_) { return null; } };
    const write = v => storage.setItem(key, JSON.stringify(v));
    return {
      obtain(value, makeId) { const old = read(); return old?.signature === value ? old : { id: makeId(), signature: value, createdAt: now(), state: 'manual' }; },
      set(intent, state) { write({ ...intent, state }); },
      claim(value) { const v = read(); if (!v || v.state !== 'awaiting-login') return null; if (v.signature !== value || !Number.isFinite(v.createdAt) || now() - v.createdAt > 30 * 60 * 1000 || now() < v.createdAt) { storage.removeItem(key); return null; } write({ ...v, state: 'processing' }); return v; },
      clear() { storage.removeItem(key); }
    };
  }
  function alreadySaved(cart, lines, packageId) {
    const saved = cart.filter(x => x.options?.packageId === packageId);
    if (!saved.length) return false;
    if (saved.length !== lines.length || !lines.every(line => saved.some(x => String(x.id) === String(line.id) && String(x.variantId || x.options?.variantId || '') === String(line.variantId || '') && x.options?.packagePart === line.options.packagePart))) throw Error('This package changed in your cart. Please review your cart before trying again.');
    return true;
  }
  const api = { categories, stock, availableVariants, eligible, resolve, buildLines, signature, intentStore, alreadySaved };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;
  root.EloraPackageBuilder = api;
  function init() {
    const A = root.EventBoxAuth, M = root.EventBoxMarketplace, T = root.EventBoxTransactions;
    const $ = id => document.getElementById(id);
    if (!$('packageProducts') || !A || !M || !T) return;
    const normalize = value => root.EventBoxCategories?.normalizeProductCategory(value) || value;
    const ar = localStorage.getItem('eb-lang') === 'ar';
    const t = (en, arabic) => ar ? arabic : en;
    const labels = ar ? { Cakes: 'الكيك', Flowers: 'الورد', Chocolate: 'الشوكولاتة', Gifts: 'الهدايا' } : { Cakes: 'Cake', Flowers: 'Flowers', Chocolate: 'Chocolate', Gifts: 'Gifts' };
    const icons = { Cakes: 'fa-cake-candles', Flowers: 'fa-seedling', Chocolate: 'fa-table-cells-large', Gifts: 'fa-gift' };
    const money = n => Number(n).toFixed(2) + (ar ? ' د.أ' : ' JOD');
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const image = (p, variant) => {
      const raw = variant?.image || p.image || p.imageUrl || (typeof p.images?.[0] === 'string' ? p.images[0] : p.images?.[0]?.url);
      if (!raw) return '/Share/GiftBoxes.jpg';
      try { const u = new URL(raw, location.href); if (['http:', 'https:'].includes(u.protocol) || /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(raw)) return u.href; } catch (_) { }
      return '/Share/GiftBoxes.jpg';
    };
    const dialog = $('packageOptionDialog');
    let active = 'Cakes', products = [], selections = {}, page = 1, busy = false, optionProduct = null, optionTrigger = null;
    const storageKey = 'eb.ui.custom-package.v1', pageSize = 6;
    const intention = intentStore(sessionStorage, 'eb.ui.custom-package.add-intent.v1');
    const currentSignature = () => signature(selections, $('packageMessage').value);
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.querySelector('.pb-page').dir = ar ? 'rtl' : 'ltr';
    document.querySelectorAll('.pb-page [data-en]').forEach(n => n.textContent = ar ? n.dataset.ar : n.dataset.en);
    $('packageSearch').setAttribute('aria-label', t('Search products', 'البحث عن المنتجات'));
    $('packageMessage').placeholder = t('Write something thoughtful…', 'اكتب رسالة لطيفة…');
    dialog.querySelector('.pb-close').setAttribute('aria-label', t('Close options', 'إغلاق الخيارات'));
    function readProducts() { products = M.products(); }
    function fitSummary() {
      const panel = document.querySelector('.pb-summary');
      if (typeof panel?.getBoundingClientRect !== 'function') return;
      panel.classList.toggle('pb-summary-tall', panel.getBoundingClientRect().height > root.innerHeight - 130);
    }
    function persist() {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ selections, active, message: $('packageMessage').value })); } catch (_) { }
    }
    function attrs(p, kind) {
      const values = kind === 'color' ? [p.color, ...(Array.isArray(p.colors) ? p.colors : []), ...availableVariants(p).map(v => v.color)] : [p.shape, p.style, ...availableVariants(p).map(v => v.shape || v.style)];
      return [...new Set(values.filter(v => typeof v === 'string' && v.trim()).map(v => v.trim()))];
    }
    function options() {
      const rows = products.filter(p => normalize(p.category) === active && eligible(p, M, normalize));
      for (const [kind, id, label] of [['color', 'packageColor', t('All colors', 'كل الألوان')], ['style', 'packageStyle', t('All styles', 'كل الأشكال')]]) {
        const values = [...new Set(rows.flatMap(p => attrs(p, kind)))].sort();
        $(id).innerHTML = '<option value="">' + label + '</option>' + values.map(v => '<option value="' + esc(v) + '">' + esc(v) + '</option>').join('');
        $(id + 'Label').hidden = values.length === 0;
      }
    }
    function renderTabs() {
      $('packageTabs').innerHTML = categories.map(c => `<button type="button" id="pb-tab-${c}" role="tab" aria-selected="${c === active}" aria-controls="packageProducts" tabindex="${c === active ? 0 : -1}" data-category="${c}"><i class="fa-solid ${icons[c]}" aria-hidden="true"></i>${labels[c]}${selections[c] ? '<span class="pb-check" aria-hidden="true">✓</span>' : ''}</button>`).join('');
      $('packageProducts').setAttribute('aria-labelledby', 'pb-tab-' + active);
    }
    function renderProducts() {
      const query = $('packageSearch').value.trim().toLocaleLowerCase(), color = $('packageColor').value, style = $('packageStyle').value;
      const rows = products.filter(p => normalize(p.category) === active && eligible(p, M, normalize) && [p.name, p.description, p.providerName, ...attrs(p, 'color'), ...attrs(p, 'style')].join(' ').toLocaleLowerCase().includes(query) && (!color || attrs(p, 'color').includes(color)) && (!style || attrs(p, 'style').includes(style)));
      const shown = rows.slice(0, page * pageSize);
      $('packageResults').textContent = t(`${rows.length} available products`, `${rows.length} منتجات متوفرة`);
      $('packageSearch').placeholder = t('Search ' + labels[active].toLowerCase() + '…', 'ابحث في ' + labels[active] + '…');
      $('packageProducts').innerHTML = shown.length ? shown.map(p => {
        const picked = selections[active], chosen = picked && String(p.id) === String(picked.id) && String(p.__source || '') === String(picked.source || '');
        const prices = p.variants?.length ? availableVariants(p).map(v => Number(v.price ?? p.price)) : [Number(p.price)];
        return `<article class="pb-product ${chosen ? 'is-selected' : ''}"><img src="${esc(image(p))}" alt="${esc(p.name)}" loading="lazy"><div class="pb-product-copy"><h3>${esc(p.name)}</h3><small>${esc(p.providerName || M.ownerFor(p)?.businessName || '')}</small><span class="pb-product-price">${p.variants?.length ? t('From ', 'ابتداءً من ') : ''}${money(Math.min(...prices))}</span><button type="button" data-product="${esc(p.id)}" data-source="${esc(p.__source || '')}" aria-pressed="${!!chosen}">${chosen ? t('✓ Selected', '✓ تم الاختيار') : t('+ Choose', '+ اختيار')}</button></div></article>`;
      }).join('') : `<p class="pb-empty">${t('No available products match. Try another category or clear your search.', 'لا توجد منتجات متوفرة مطابقة. جرّب تصنيفاً آخر أو امسح البحث.')}</p>`;
      root.EloraShowMore.render($('packageMore'), shown.length, rows.length, () => { page++; renderProducts(); });
    }
    function summary() {
      let total = 0, invalid = false;
      const chosen = categories.filter(c => selections[c]);
      $('packageSelections').innerHTML = chosen.length ? chosen.map(c => {
        const row = resolve(products, selections[c], c, M, normalize);
        if (!row) { invalid = true; return `<div class="pb-selection"><span aria-hidden="true">!</span><div><h3>${labels[c]}</h3><small>${t('This selection is no longer available. Choose again.', 'هذا الاختيار لم يعد متوفراً. اختَر منتجاً آخر.')}</small><button type="button" class="pb-change" data-change="${c}">${t('Change', 'تغيير')}</button></div><button type="button" class="pb-remove" data-remove="${c}" aria-label="${t('Remove ', 'إزالة ')}${labels[c]}">×</button></div>`; }
        total += row.price;
        return `<div class="pb-selection"><img src="${esc(image(row.product, row.variant))}" alt=""><div><h3>${esc(row.product.name)}</h3><small>${esc(row.variant?.name || row.variant?.label || row.variant?.color || labels[c])} · ${t('Qty 1', 'الكمية 1')}</small><strong>${money(row.price)}</strong><button type="button" class="pb-change" data-change="${c}">${t('Change', 'تغيير')}</button></div><button type="button" class="pb-remove" data-remove="${c}" aria-label="${t('Remove ', 'إزالة ')}${esc(row.product.name)}">×</button></div>`;
      }).join('') : `<p class="pb-empty">${t('Your package starts here. Choose a product from any category.', 'باكجك بيبدأ هون. اختَر منتجاً من أي تصنيف.')}</p>`;
      $('packageSelectionCount').textContent = t(`${chosen.length} ${chosen.length === 1 ? 'item' : 'items'} selected`, `تم اختيار ${chosen.length} منتجات`);
      $('packageTotal').textContent = money(total);
      $('packageRequirement').textContent = invalid ? t('Update unavailable selections before adding your package.', 'عدّل الاختيارات غير المتوفرة قبل إضافة الباكج.') : chosen.length < 2 ? t('Choose from at least two categories to build a package.', 'اختَر من تصنيفين على الأقل لتكوين باكج.') : t('Review your choices before checkout.', 'راجع اختياراتك قبل الدفع.');
      $('addPackage').disabled = busy || invalid || chosen.length < 2;
      $('packageAddExtra').hidden = chosen.length === categories.length;
      renderTabs(); persist(); fitSummary();
    }
    function switchCategory(category) {
      if (!categories.includes(category)) return;
      active = category; page = 1; $('packageSearch').value = ''; options(); renderTabs(); renderProducts(); persist();
    }
    function selectProduct(p, variantId = null) {
      selections[normalize(p.category)] = { id: p.id, source: p.__source || '', variantId };
      $('packageFeedback').textContent = ''; summary(); renderProducts();
    }
    function choose(p, trigger) {
      if (!p || !eligible(p, M, normalize)) return;
      if (!p.variants?.length) { selectProduct(p); return; }
      optionProduct = p; optionTrigger = trigger;
      $('packageOptionTitle').textContent = p.name;
      $('packageOptionDescription').textContent = t('Options and colors below are offered by this shop.', 'الخيارات والألوان أدناه متوفرة حسب بيانات المتجر.');
      $('packageVariant').innerHTML = '<option value="">' + t('Choose an option', 'اختَر خياراً') + '</option>' + availableVariants(p).map(v => '<option value="' + esc(v.id) + '">' + esc(v.name || v.label || v.color || t('Option', 'خيار')) + ' · ' + money(v.price ?? p.price) + '</option>').join('');
      $('packageVariant').value = selections[active]?.id === p.id ? selections[active].variantId || '' : '';
      updateVariant(); dialog.showModal(); $('packageVariant').focus();
    }
    function updateVariant() {
      const v = optionProduct && availableVariants(optionProduct).find(x => String(x.id) === $('packageVariant').value);
      $('packageConfirmOption').disabled = !v;
      $('packageVariantPrice').textContent = v ? money(v.price ?? optionProduct.price) : t('Select an option to see its price.', 'اختَر خياراً لعرض سعره.');
    }
    async function add(resumedIntent = null) {
      if (busy || (!resumedIntent && $('addPackage').disabled)) return;
      busy = true; summary(); $('packageFeedback').textContent = t('Checking your selections…', 'جارٍ التحقق من اختياراتك…');
      let success = false;
      let intent;
      try {
        intent = resumedIntent || intention.obtain(currentSignature(), () => A.id('pkg'));
        if (!A.customerLoggedIn()) { persist(); intention.set(intent, 'awaiting-login'); if (A.requireCustomer('customer-ready-packages.html') !== true || !A.customerLoggedIn()) return; }
        intention.set(intent, 'processing');
        await root.EloraCommerce?.ready;
        await root.EloraCommerce?.refresh(); readProducts();
        const user = A.current();
        const lines = buildLines(products, selections, M, normalize, intent.id, t('Custom gift package', 'باكج هدية مخصص'), $('packageMessage').value.trim());
        const cart = A.getCart(user.id);
        if (!alreadySaved(cart, lines, intent.id)) {
          const combined = [...cart, ...lines];
          for (const line of lines) { const check = T.validateCartQuantity(line, 1, combined.filter(x => x !== line)); if (!check.ok) throw Error(check.message); }
          if (!A.saveCart(user.id, combined)) throw Error(t('Your package could not be saved. Please try again.', 'تعذر حفظ الباكج. حاول مجدداً.'));
        }
        success = true;
        try { intention.clear(); sessionStorage.removeItem(storageKey); } catch (_) { }
        location.assign('customer-cart.html');
      } catch (error) { try { if (intent) intention.set(intent, 'manual'); } catch (_) { } $('packageFeedback').textContent = error.message || t('Could not add your package. Please try again.', 'تعذرت إضافة الباكج. حاول مجدداً.'); }
      finally { if (!success) { busy = false; summary(); } }
    }
    readProducts();
    try { const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null'); if (saved) { selections = Object.fromEntries(Object.entries(saved.selections || {}).filter(([c, s]) => categories.includes(c) && s && typeof s === 'object')); if (categories.includes(saved.active)) active = saved.active; $('packageMessage').value = String(saved.message || '').slice(0, 500); } } catch (_) { }
    // Retain a selection that was waiting for sign-in in the previous builder.
    try { const old = JSON.parse(sessionStorage.getItem('eb.pendingPackageBuilder') || 'null'); if (old?.restore && !Object.keys(selections).length) { for (const c of categories) if (old.restore[c]) selections[c] = old.restore[c]; } sessionStorage.removeItem('eb.pendingPackageBuilder'); } catch (_) { }
    $('packageTabs').addEventListener('click', e => { const b = e.target.closest('[data-category]'); if (b) switchCategory(b.dataset.category); });
    $('packageTabs').addEventListener('keydown', e => { const i = categories.indexOf(active); if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return; e.preventDefault(); const step = (e.key === 'ArrowRight' ? 1 : -1) * (ar ? -1 : 1); switchCategory(e.key === 'Home' ? categories[0] : e.key === 'End' ? categories.at(-1) : categories[(i + step + categories.length) % categories.length]); $('pb-tab-' + active).focus(); });
    $('packageProducts').addEventListener('click', e => { const b = e.target.closest('[data-product]'); if (b) choose(products.find(p => String(p.id) === b.dataset.product && String(p.__source || '') === b.dataset.source), b); });
    $('packageSelections').addEventListener('click', e => { const remove = e.target.closest('[data-remove]'), change = e.target.closest('[data-change]'); if (remove) { delete selections[remove.dataset.remove]; summary(); renderProducts(); } if (change) { switchCategory(change.dataset.change); $('packageSearch').focus({ preventScroll: true }); } });
    $('packageAddExtra').onclick = () => { switchCategory(categories.find(c => !selections[c]) || active); $('packageSearch').focus({ preventScroll: true }); };
    for (const [id, event] of [['packageSearch', 'input'], ['packageColor', 'change'], ['packageStyle', 'change']]) $(id).addEventListener(event, () => { page = 1; renderProducts(); });
    $('packageMessage').addEventListener('input', persist);
    $('packageVariant').addEventListener('change', updateVariant);
    $('packageConfirmOption').onclick = () => { const p = optionProduct, id = $('packageVariant').value; if (!p || !availableVariants(p).some(v => String(v.id) === id)) return; selectProduct(p, id); dialog.close(); };
    dialog.addEventListener('close', () => { const next = optionTrigger?.isConnected ? optionTrigger : document.querySelector(`[data-product="${CSS.escape(String(optionProduct?.id || ''))}"]`); next?.focus({ preventScroll: true }); optionProduct = null; });
    $('addPackage').onclick = () => add();
    $('packageProducts').addEventListener('error', e => { if (e.target.tagName === 'IMG') { e.target.onerror = null; if (!e.target.src.endsWith('/Share/GiftBoxes.jpg')) e.target.src = '/Share/GiftBoxes.jpg'; } }, true);
    root.addEventListener('eventbox:data-changed', e => { if (busy || !/products|shop|users|categor/i.test(String(e.detail))) return; readProducts(); summary(); renderProducts(); });
    options(); summary(); renderProducts();
    const summaryPanel = document.querySelector('.pb-summary');
    if (summaryPanel && root.ResizeObserver) new root.ResizeObserver(fitSummary).observe(summaryPanel);
    root.addEventListener('resize', fitSummary, { passive: true });
    if (A.customerLoggedIn()) {
      try { const pending = intention.claim(currentSignature()); if (pending) void add(pending); } catch (_) { $('packageFeedback').textContent = t('Could not restore the pending action. Please add your package again.', 'تعذّر استعادة طلب الإضافة. اضغط إضافة الباكج مجدداً.'); }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})(typeof window !== 'undefined' ? window : globalThis);
