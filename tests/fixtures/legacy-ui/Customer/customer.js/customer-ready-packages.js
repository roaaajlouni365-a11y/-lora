(function () {
  'use strict';
  const A = window.EventBoxAuth;
  const M = window.EventBoxMarketplace;
  const T = window.EventBoxTransactions;
  const normalizeCategory = value => window.EventBoxCategories?.normalizeProductCategory(value) || value;
  const $ = selector => document.querySelector(selector);
  const templates = [
    { id: 'sweet-bloom', name: 'Sweet Bloom', description: 'A fresh bouquet and a celebration cake, chosen by you.', categories: ['Flowers', 'Cakes'], icon: 'fa-heart' },
    { id: 'celebration-trio', name: 'Celebration Trio', description: 'Flowers, cake, and a gift for an extra thoughtful surprise.', categories: ['Flowers', 'Cakes', 'Gifts'], icon: 'fa-gift' },
    { id: 'little-surprise', name: 'Little Surprise', description: 'A flower arrangement and a gift for a special moment.', categories: ['Flowers', 'Gifts'], icon: 'fa-sparkles' }
  ];
  const icons = { Flowers: 'fa-seedling', Cakes: 'fa-cake-candles', Gifts: 'fa-gift' };
  const fallback = { Flowers: '../../Share/flowers.png', Cakes: '../../Share/cakes.png', Gifts: '../../Share/gifts.png' };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const safeImage = (value, category) => {
    try {
      const url = new URL(value, location.href);
      return ['http:', 'https:'].includes(url.protocol) || url.protocol === 'data:' && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(value) ? url.href : fallback[category];
    } catch (_) { return fallback[category]; }
  };
  const stock = product => Number(product.stockQuantity ?? product.stock ?? 0);
  const variants = product => Array.isArray(product.variants) ? product.variants.filter(variant => variant.available !== false && Number(variant.stockQuantity ?? variant.stock ?? 0) > 0) : [];
  const eligible = product => {
    const owner = M.ownerFor(product);
    return ['Flowers', 'Cakes', 'Gifts'].includes(normalizeCategory(product.category)) && M.catalogueVisible(product) && product.availability !== false && stock(product) > 0 && owner?.role === 'ShopOwner' && owner.accountApprovalStatus === 'Approved' && owner.accountAccessStatus === 'Active' && (!Array.isArray(product.variants) || !product.variants.length || variants(product).length > 0);
  };
  let template = null;
  let products = [];

  function list() {
    products = M.products().filter(eligible);
    return products;
  }
  function selected(category) {
    const input = document.querySelector(`input[name="package-${category}"]:checked`);
    return products.find(product => String(product.id) === input?.value && product.__source === input?.dataset.source && normalizeCategory(product.category) === category);
  }
  function choice(category) {
    const product = selected(category);
    if (!product) return null;
    const select = $(`#variant-${category}`);
    const variant = select && select.value ? variants(product).find(row => String(row.id) === select.value) : null;
    if (Array.isArray(product.variants) && product.variants.length && !variant) return null;
    return { product, variant, color: $(`#color-${category}`)?.value || '', price: Number(variant?.price ?? product.price) };
  }
  function updateSummary() {
    if (!template) return;
    let total = 0;
    let complete = true;
    template.categories.forEach(category => {
      const row = choice(category);
      if (!row || !Number.isFinite(row.price) || row.price < 0) complete = false;
      else total += row.price;
    });
    $('#packageTotal').textContent = total.toFixed(2) + ' JD';
    $('#addPackage').disabled = !complete;
  }
  function renderVariant(category) {
    const host = $(`#variantHost-${category}`);
    const product = selected(category);
    host.replaceChildren();
    if (product?.variants?.length) {
      const label = document.createElement('label');
      label.className = 'package-variant';
      label.textContent = 'Choose an available option or color';
      const select = document.createElement('select');
      select.id = `variant-${category}`;
      select.setAttribute('aria-label', `${category} option or color`);
      const empty = document.createElement('option'); empty.value = ''; empty.textContent = 'Choose an option'; select.append(empty);
      variants(product).forEach(variant => {
        const option = document.createElement('option');
        option.value = String(variant.id);
        option.textContent = `${variant.name || variant.label || variant.color || 'Option'} · ${Number(variant.price ?? product.price).toFixed(2)} JD`;
        select.append(option);
      });
      label.append(select); host.append(label);
      select.addEventListener('change', updateSummary);
    }
    if (product && ['Flowers', 'Cakes'].includes(category)) {
      const label = document.createElement('label');
      label.className = 'package-variant';
      label.textContent = 'Preferred color (optional request; shop confirmation needed)';
      const select = document.createElement('select');
      select.id = `color-${category}`;
      ['As pictured', 'Pink', 'White', 'Red', 'Yellow', 'Purple', 'Blue'].forEach(color => {
        const option = document.createElement('option'); option.value = color; option.textContent = color; select.append(option);
      });
      label.append(select); host.append(label);
    }
    updateSummary();
  }
  function renderSlot(category) {
    const rows = products.filter(product => normalizeCategory(product.category) === category);
    return `<section class="package-slot"><div class="package-slot-head"><i class="fa-solid ${icons[category]}" aria-hidden="true"></i><div><h3>Choose ${category.toLowerCase()}</h3><small>${rows.length} available ${rows.length === 1 ? 'product' : 'products'} from EventBox shops</small></div></div>${rows.length ? `<div class="package-options">${rows.map(product => `<label class="package-option"><input type="radio" name="package-${category}" value="${esc(product.id)}" data-source="${esc(product.__source)}"><img src="${esc(safeImage(product.image || product.imageUrl || product.images?.[0], category))}" alt=""><strong>${esc(product.name)}</strong><span>${esc(product.providerName || '')}</span><span class="package-price">From ${Number(product.price).toFixed(2)} JD</span></label>`).join('')}</div><div id="variantHost-${category}"></div>` : `<p class="package-empty">No ${category.toLowerCase()} are available right now. This package can be ordered when a shop adds them.</p>`}</section>`;
  }
  function open(id, restore) {
    template = templates.find(item => item.id === id);
    if (!template) return;
    list();
    $('#builderTitle').textContent = template.name;
    $('#builderDescription').textContent = template.description;
    $('#packageSlots').innerHTML = template.categories.map(renderSlot).join('');
    $('#packageBuilder').hidden = false;
    $('#packageFeedback').textContent = '';
    for (const category of template.categories) {
      const prior = restore?.[category];
      const input = prior ? [...document.querySelectorAll(`input[name="package-${category}"]`)].find(row => row.value === String(prior.id) && row.dataset.source === prior.source) : null;
      if (input) input.checked = true;
      else if (document.querySelectorAll(`input[name="package-${category}"]`).length === 1) document.querySelector(`input[name="package-${category}"]`).checked = true;
      renderVariant(category);
      if (prior?.variantId && $(`#variant-${category}`)) $(`#variant-${category}`).value = prior.variantId;
      if (prior?.color && $(`#color-${category}`)) $(`#color-${category}`).value = prior.color;
    }
    updateSummary();
    $('#packageBuilder').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function add() {
    if (!template) return;
    const choices = template.categories.map(category => ({ category, row: choice(category) }));
    if (choices.some(item => !item.row)) { $('#packageFeedback').textContent = 'Choose a product and any required option in each section.'; return; }
    if (!A.customerLoggedIn()) {
      const restore = Object.fromEntries(choices.map(({ category, row }) => [category, { id: row.product.id, source: row.product.__source, variantId: row.variant?.id || '', color: row.color }]));
      sessionStorage.setItem('eb.pendingPackageBuilder', JSON.stringify({ id: template.id, restore }));
      A.requireCustomer('customer-ready-packages.html');
      return;
    }
    const user = A.current();
    const cart = A.getCart(user.id);
    const packageId = A.id('pkg');
    const lines = choices.map(({ category, row }) => ({
      id: row.product.id, productSourceKey: row.product.__source, name: row.product.name,
      image: row.product.image || row.product.imageUrl || '', price: row.price, quantity: 1,
      variantId: row.variant?.id || null,
      options: { packageId, packageName: template.name, packagePart: category, ...(row.color && row.color !== 'As pictured' ? { preferredColor: row.color } : {}), ...(row.variant ? { variantId: row.variant.id, variantName: row.variant.name || row.variant.label || row.variant.color || 'Option' } : {}) }
    }));
    const combined = [...cart, ...lines];
    for (const line of lines) {
      const check = T.validateCartQuantity(line, 1, combined.filter(item => item !== line));
      if (!check.ok) { $('#packageFeedback').textContent = check.message; return; }
    }
    if (!A.saveCart(user.id, combined)) { $('#packageFeedback').textContent = 'The package could not be saved to your cart. Please try again.'; return; }
    location.href = 'customer-cart.html';
  }
  function init() {
    const user = A.customerLoggedIn() ? A.current() : null;
    $('#packageLogin').hidden = !!user;
    $('#packageAccount').hidden = !user;
    if (user) $('#packageCustomerName').textContent = user.name || 'My Account';
    list();
    $('#packageTemplates').innerHTML = templates.map(item => {
      const counts = item.categories.map(category => ({ category, count: products.filter(product => normalizeCategory(product.category) === category).length }));
      const available = counts.every(row => row.count > 0);
      return `<article class="package-template"><span class="package-template-icon"><i class="fa-solid ${item.icon}" aria-hidden="true"></i></span><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p><ul>${counts.map(row => `<li>${esc(row.category)} · ${row.count} available</li>`).join('')}</ul><p class="package-template-status ${available ? 'is-available' : 'is-unavailable'}">${available ? 'Ready to customize with current products' : 'Waiting for available products in every category'}</p><button class="package-button" type="button" data-package="${item.id}" ${available ? '' : 'disabled'}>${available ? 'Choose products' : 'Currently unavailable'}</button></article>`;
    }).join('');
    $('#packageTemplates').addEventListener('click', event => { const button = event.target.closest('[data-package]'); if (button) open(button.dataset.package); });
    $('#packageSlots').addEventListener('change', event => { const category = event.target.name?.replace('package-', ''); if (category && template?.categories.includes(category)) renderVariant(category); });
    $('#changePackage').addEventListener('click', () => { $('#packageBuilder').hidden = true; template = null; $('#packageChoices').scrollIntoView({ behavior: 'smooth' }); });
    $('#addPackage').addEventListener('click', add);
    try { const pending = JSON.parse(sessionStorage.getItem('eb.pendingPackageBuilder') || 'null'); if (pending?.id) { sessionStorage.removeItem('eb.pendingPackageBuilder'); open(pending.id, pending.restore); } } catch (_) { sessionStorage.removeItem('eb.pendingPackageBuilder'); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
