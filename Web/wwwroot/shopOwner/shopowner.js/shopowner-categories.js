document.addEventListener('DOMContentLoaded', function () {
  const categoryGrid = document.getElementById('categoryGrid');
  const categoryList = document.getElementById('categoryList');
  const categoryListWrap = document.getElementById('categoryListWrap');
  const emptyState = document.getElementById('emptyState');
  const categorySearch = document.getElementById('categorySearch');
  const globalSearch = document.getElementById('dashboardSearch');
  const viewButtons = Array.from(document.querySelectorAll('.category-view-toggle'));
  const statusButtons = Array.from(document.querySelectorAll('.category-status-tab'));
  const categoriesApi = window.EventBoxCategories;
  const productsApi = window.EventBoxShopProducts;
  const viewKey = 'lamma-categories-view';
  let products = [];
  let view = 'grid';
  let statusFilter = 'all';

  if (!categoriesApi || !productsApi) {
    categoryGrid.textContent = 'Category data is unavailable. Reload this page.';
    return;
  }
  categoriesApi.migrateProductRecords();
  const catalog = categoriesApi.productCategories;
  function readProducts() {
    try { return productsApi.list().map(productsApi.view); }
    catch (error) { console.error('Could not load the signed-in shop owner products.', error); return []; }
  }
  function normalize(value) { return categoriesApi.normalizeProductCategory(value).toLowerCase(); }
  function categoryProducts(category) {
    return products.filter(product => normalize(product.category ?? product.categoryName) === category.name.toLowerCase());
  }
  function isActive(category) { return String(category.status || 'Active').toLowerCase() !== 'inactive' && category.active !== false; }
  function imageSource(product) {
    const raw = String(product?.image || '').trim();
    const legacy = raw.match(/^<img\b[^>]*src\s*=\s*["']([^"']+)["']/i);
    return legacy ? legacy[1] : raw;
  }
  function addHeroImage(container, category, product) {
    const raw = imageSource(product);
    const isImage = /^(https?:|data:image\/|blob:|\.?\.?\/)|\.(png|jpe?g|gif|webp|svg)(?:[?#]|$)/i.test(raw);
    if (isImage) {
      const image = document.createElement('img');
      image.src = raw; image.alt = (product?.name || category.name) + ' category'; image.loading = 'lazy';
      image.addEventListener('error', () => { image.remove(); container.classList.add('category-hero-fallback'); }, { once: true });
      container.appendChild(image);
    } else {
      container.classList.add('category-hero-fallback');
      const icon = document.createElement('i'); icon.className = 'fa-solid ' + category.icon; icon.setAttribute('aria-hidden', 'true'); container.appendChild(icon);
    }
  }
  function latestDate(items) {
    const times = items.map(p => Date.parse(p.updatedAt || p.createdAt || '')).filter(t => !Number.isNaN(t));
    return times.length ? new Date(Math.max(...times)) : null;
  }
  function makeCategoryCard(category) {
    const matching = categoryProducts(category);
    const active = isActive(category);
    const inStock = matching.filter(p => Number(p.stock) > 0).length;
    const latest = latestDate(matching);
    const card = document.createElement('article'); card.className = 'category-card cat-card';
    const head = document.createElement('div'); head.className = 'cat-card-head';
    const icon = document.createElement('span'); icon.className = 'cat-card-icon';
    const glyph = document.createElement('i'); glyph.className = 'fa-solid ' + category.icon; glyph.setAttribute('aria-hidden', 'true'); icon.appendChild(glyph);
    const badge = document.createElement('span'); badge.className = 'cat-card-badge' + (active ? '' : ' inactive'); badge.textContent = active ? 'Active' : 'Inactive';
    head.append(icon, badge);
    const title = document.createElement('h3'); title.textContent = category.name;
    const description = document.createElement('p'); description.className = 'cat-card-desc'; description.textContent = category.description;
    const meta = document.createElement('div'); meta.className = 'cat-card-meta';
    const count = document.createElement('div'); count.innerHTML = '<i class="fa-solid fa-box" aria-hidden="true"></i>';
    const countText = document.createElement('div'); countText.innerHTML = '<strong></strong><small></small>';
    countText.querySelector('strong').textContent = matching.length + ' ' + (matching.length === 1 ? 'Product' : 'Products');
    countText.querySelector('small').textContent = inStock + ' in stock';
    count.appendChild(countText);
    const updated = document.createElement('div'); updated.innerHTML = '<i class="fa-regular fa-calendar" aria-hidden="true"></i>';
    const updatedText = document.createElement('div'); updatedText.innerHTML = '<small>Last updated</small><strong></strong>';
    updatedText.querySelector('strong').textContent = latest ? latest.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No products yet';
    updated.appendChild(updatedText);
    meta.append(count, updated);
    const actions = document.createElement('div'); actions.className = 'cat-card-actions';
    const link = document.createElement('a'); link.className = 'cat-card-view'; link.href = 'shopowner-products.html?category=' + encodeURIComponent(category.name); link.innerHTML = '<i class="fa-regular fa-eye" aria-hidden="true"></i> View Products';
    const add = document.createElement('a'); add.className = 'cat-card-add'; add.href = 'shopowner-add-product.html'; add.title = 'Add product'; add.setAttribute('aria-label', 'Add product'); add.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i>';
    actions.append(link, add);
    card.append(head, title, description, meta, actions); return card;
  }
  function makeListRow(category) {
    const matching = categoryProducts(category); const row = document.createElement('tr');
    const productCell = document.createElement('td'); const icon = document.createElement('span'); icon.className = 'category-list-icon';
    const glyph = document.createElement('i'); glyph.className = 'fa-solid ' + category.icon; glyph.setAttribute('aria-hidden', 'true'); icon.appendChild(glyph);
    const name = document.createElement('strong'); name.textContent = category.name; productCell.append(icon, name); row.appendChild(productCell);
    const description = document.createElement('td'); description.textContent = category.description; row.appendChild(description);
    const count = document.createElement('td'); count.textContent = String(matching.length); row.appendChild(count);
    const status = document.createElement('td'); const badge = document.createElement('span'); badge.className = 'status-badge ' + (isActive(category) ? 'status-active' : 'status-inactive'); badge.textContent = isActive(category) ? 'Active' : 'Inactive'; status.appendChild(badge); row.appendChild(status);
    const action = document.createElement('td'); const link = document.createElement('a'); link.className = 'category-view-link'; link.href = 'shopowner-products.html?category=' + encodeURIComponent(category.name); link.textContent = 'View Products'; action.appendChild(link); row.appendChild(action); return row;
  }
  function setView(nextView, persist = true) {
    view = nextView === 'list' ? 'list' : 'grid';
    categoryGrid.hidden = view !== 'grid'; categoryListWrap.hidden = view !== 'list';
    viewButtons.forEach(button => { const active = button.dataset.view === view; button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active)); });
    if (persist) { try { localStorage.setItem(viewKey, view); } catch (_) {} }
  }
  function render() {
    const term = categorySearch.value.trim().toLowerCase();
    const visible = catalog.filter(category => {
      const matchesSearch = category.name.toLowerCase().includes(term) || String(category.description || '').toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? isActive(category) : !isActive(category));
      return matchesSearch && matchesStatus;
    });
    categoryGrid.replaceChildren(); categoryList.replaceChildren();
    visible.forEach(category => { categoryGrid.appendChild(makeCategoryCard(category)); categoryList.appendChild(makeListRow(category)); });
    const hasResults = visible.length > 0;
    categoryGrid.hidden = view !== 'grid' || !hasResults;
    categoryListWrap.hidden = view !== 'list' || !hasResults;
    emptyState.style.display = hasResults ? 'none' : 'block';
    const emptyHeading = emptyState.querySelector('h3'); const emptyMessage = emptyState.querySelector('p');
    if (emptyHeading) emptyHeading.textContent = term || statusFilter !== 'all' ? 'No matching categories' : 'No categories found';
    if (emptyMessage) emptyMessage.textContent = statusFilter === 'inactive' ? 'There are no inactive categories in the current catalog.' : 'Try a different search to find a category.';
    document.getElementById('categoryResults').textContent = 'Showing ' + visible.length + ' of ' + catalog.length + ' categories';
    document.getElementById('totalCategories').textContent = catalog.length.toLocaleString();
    document.getElementById('activeCategories').textContent = catalog.filter(isActive).length.toLocaleString();
    document.getElementById('inactiveCategories').textContent = catalog.filter(category => !isActive(category)).length.toLocaleString();
    document.getElementById('totalProducts').textContent = products.length.toLocaleString();
    document.getElementById('allCategoriesCount').textContent = String(catalog.length);
    document.getElementById('activeTabCount').textContent = String(catalog.filter(isActive).length);
    document.getElementById('inactiveTabCount').textContent = String(catalog.filter(category => !isActive(category)).length);
  }
  categorySearch.addEventListener('input', () => { if (globalSearch && globalSearch.value !== categorySearch.value) globalSearch.value = categorySearch.value; render(); });
  globalSearch?.addEventListener('input', () => { categorySearch.value = globalSearch.value; render(); });
  statusButtons.forEach(button => button.addEventListener('click', () => {
    statusFilter = button.dataset.status;
    statusButtons.forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', String(active)); });
    render();
  }));
  viewButtons.forEach(button => button.addEventListener('click', () => { setView(button.dataset.view); render(); }));
  function refresh() { products = readProducts(); render(); }
  window.addEventListener('storage', event => { if (!event.key || ['shopProducts', 'adminProducts', 'shopOwnerProducts', 'products'].includes(event.key)) { categoriesApi.migrateProductRecords(); refresh(); } });
  window.addEventListener('eventbox:shop-products-changed', refresh);
  try { view = localStorage.getItem(viewKey) === 'list' ? 'list' : 'grid'; } catch (_) { view = 'grid'; }
  products = readProducts(); setView(view, false); render();
});
