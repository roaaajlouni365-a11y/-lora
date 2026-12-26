document.addEventListener('DOMContentLoaded', function () {
  const table = document.getElementById('inventoryTable');
  const grid = document.getElementById('inventoryGrid');
  const tableView = document.getElementById('inventoryTableView');
  const search = document.getElementById('inventorySearch');
  const globalSearch = document.getElementById('dashboardSearch');
  const categoryFilter = document.getElementById('categoryFilter');
  const stockFilter = document.getElementById('stockFilter');
  const sort = document.getElementById('inventorySort');
  const message = document.getElementById('inventoryMessage');
  const repo = window.EventBoxShopProducts;
  const viewButtons = Array.from(document.querySelectorAll('.inventory-view-toggle'));
  const viewKey = 'lamma-inventory-view';
  let ownerId;
  let products = [];
  let currentView = 'grid';

  function showMessage(text, type) {
    message.textContent = text;
    message.className = 'message ' + type;
    message.hidden = false;
  }

  try {
    ownerId = repo.account().id;
  } catch (error) {
    showMessage(error.message, 'error');
    return;
  }

  let owner;
  try { owner = JSON.parse(EventBoxAuth.sessionData.getItem('currentShopOwner')); }
  catch (_) { showMessage('Unable to read your account. Please log in again.', 'error'); return; }
  if (!owner || typeof owner !== 'object' || Array.isArray(owner)) {
    window.location.href = 'shopowner-login.html';
    return;
  }

  document.getElementById('logoutBtn').addEventListener('click', function () {
    try {
      EventBoxAuth.sessionData.removeItem('currentShopOwner');
      window.location.href = 'shopowner-login.html';
    } catch (_) { showMessage('Unable to log out. Please try again.', 'error'); }
  });

  const ownerName = String(owner.name || owner.fullName || owner.ownerName || 'Shop Owner');
  const businessName = String(owner.businessName || owner.shopName || owner.storeName || 'Shop Owner');
  document.getElementById('ownerName').textContent = ownerName;
  document.getElementById('ownerBusiness').textContent = businessName;
  document.getElementById('ownerAvatar').textContent = ownerName.trim().charAt(0).toUpperCase() || 'S';

  function readProducts() { return repo.list(ownerId).map(repo.view); }
  function getStock(product) { return repo.stock(product); }
  function getStatus(product) {
    const stock = getStock(product);
    if (stock === null) return 'invalid';
    if (stock === 0) return 'out';
    return stock <= 5 ? 'low' : 'available';
  }
  function getCategory(product) { return String(product.category || 'Gifts'); }
  function getImageSource(product) {
    const raw = String(product.image || '').trim();
    const legacy = raw.match(/^<img\b[^>]*src\s*=\s*["']([^"']+)["']/i);
    return legacy ? legacy[1] : raw;
  }
  function makeImage(product) {
    const box = document.createElement('div');
    box.className = 'inventory-product-image';
    const source = getImageSource(product);
    const isImage = /^(https?:|data:image\/|blob:|\.?\.?\/)|\.(png|jpe?g|gif|webp|svg)(?:[?#]|$)/i.test(source);
    if (!isImage) {
      box.classList.add('image-fallback');
      box.textContent = source || '🎁';
      return box;
    }
    const image = document.createElement('img');
    image.src = source;
    image.alt = product.name || 'Product image';
    image.loading = 'lazy';
    image.addEventListener('error', function () {
      box.replaceChildren();
      box.classList.add('image-fallback');
      box.textContent = '🎁';
    }, { once: true });
    box.appendChild(image);
    return box;
  }
  function setView(view, persist = true) {
    currentView = view === 'list' ? 'list' : 'grid';
    grid.hidden = currentView !== 'grid';
    tableView.hidden = currentView !== 'list';
    viewButtons.forEach(button => {
      const active = button.dataset.view === currentView;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (persist) { try { localStorage.setItem(viewKey, currentView); } catch (_) {} }
  }
  function renderCategories() {
    const selected = categoryFilter.value;
    categoryFilter.replaceChildren(new Option('All Categories', ''));
    [...new Set(products.map(getCategory))].sort((a, b) => a.localeCompare(b)).forEach(value => categoryFilter.add(new Option(value, value)));
    if ([...categoryFilter.options].some(option => option.value === selected)) categoryFilter.value = selected;
  }
  function renderStatistics() {
    const units = products.reduce((sum, product) => sum + (getStock(product) ?? 0), 0);
    document.getElementById('totalProducts').textContent = products.length.toLocaleString();
    document.getElementById('totalUnits').textContent = units.toLocaleString();
    document.getElementById('lowStockCount').textContent = products.filter(product => getStatus(product) === 'low').length.toLocaleString();
    document.getElementById('outOfStockCount').textContent = products.filter(product => getStatus(product) === 'out').length.toLocaleString();
  }
  function filteredProducts() {
    const term = search.value.trim().toLowerCase();
    const result = products.filter(product => {
      const matchesSearch = String(product.name || '').toLowerCase().includes(term) || String(product.id).toLowerCase().includes(term);
      const matchesCategory = !categoryFilter.value || getCategory(product) === categoryFilter.value;
      const status = getStatus(product);
      const selectedStatus = stockFilter.value;
      const matchesStatus = selectedStatus === 'all' || (selectedStatus === 'available' ? status === 'available' : status === selectedStatus);
      return matchesSearch && matchesCategory && matchesStatus;
    });
    const stockValue = product => getStock(product) ?? -1;
    result.sort((a, b) => {
      if (sort.value === 'oldest') return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
      if (sort.value === 'name') return String(a.name || '').localeCompare(String(b.name || ''));
      if (sort.value === 'stock-low') return stockValue(a) - stockValue(b);
      if (sort.value === 'stock-high') return stockValue(b) - stockValue(a);
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
    return result;
  }
  function makeStockForm(product, compact = false) {
    const stock = getStock(product);
    const form = document.createElement('form');
    form.className = 'inventory-stock-form' + (compact ? ' compact' : '');
    const stepper = document.createElement('div');
    stepper.className = 'inventory-stepper';
    const decrement = document.createElement('button');
    decrement.type = 'button'; decrement.textContent = '−'; decrement.setAttribute('aria-label', 'Decrease stock');
    const input = document.createElement('input');
    input.type = 'number'; input.min = '0'; input.max = '1000000'; input.step = '1'; input.required = true;
    input.value = stock === null ? '' : stock;
    input.setAttribute('aria-label', 'Stock quantity for ' + (product.name || product.id));
    const increment = document.createElement('button');
    increment.type = 'button'; increment.textContent = '+'; increment.setAttribute('aria-label', 'Increase stock');
    decrement.addEventListener('click', () => { if (input.value !== '') input.value = Math.max(0, Number(input.value) - 1); });
    increment.addEventListener('click', () => { input.value = Math.min(1000000, Number(input.value || 0) + 1); });
    stepper.append(decrement, input, increment);
    const save = document.createElement('button');
    save.type = 'submit'; save.className = 'save-btn';
    save.innerHTML = '<i class="fa-regular fa-floppy-disk" aria-hidden="true"></i><span>Save Changes</span>';
    form.append(stepper, save);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (form.reportValidity()) saveStock(product.id, input.value);
    });
    return form;
  }
  function makeCard(product, maxStock) {
    const status = getStatus(product);
    const stock = getStock(product);
    const labels = { available: 'In Stock', low: 'Low Stock', out: 'Out of Stock', invalid: 'Needs Correction' };
    const card = document.createElement('article');
    card.className = 'inventory-product-card';
    const visual = document.createElement('div');
    visual.className = 'inventory-card-visual';
    visual.appendChild(makeImage(product));
    const badge = document.createElement('span');
    badge.className = 'status-badge ' + status; badge.textContent = labels[status]; visual.appendChild(badge);
    const body = document.createElement('div'); body.className = 'inventory-product-body';
    const name = document.createElement('h3'); name.textContent = product.name || 'Unnamed Product';
    const category = document.createElement('p'); category.className = 'inventory-product-category'; category.textContent = 'Category: ' + getCategory(product);
    const price = document.createElement('strong'); price.className = 'inventory-product-price';
    const amount = Number(product.price); price.textContent = Number.isFinite(amount) && amount >= 0 ? amount.toFixed(2) + ' JOD' : '—';
    const stockLine = document.createElement('div'); stockLine.className = 'inventory-stock-line';
    const stockText = document.createElement('span'); stockText.innerHTML = '<i class="fa-solid fa-box" aria-hidden="true"></i> Available Stock: ' + (stock === null ? '—' : stock.toLocaleString()) + ' units';
    const ratio = document.createElement('span'); ratio.className = 'inventory-stock-number'; ratio.textContent = stock === null ? '—' : stock.toLocaleString();
    stockLine.append(stockText, ratio);
    const progress = document.createElement('div'); progress.className = 'inventory-progress'; progress.setAttribute('role', 'progressbar'); progress.setAttribute('aria-label', 'Stock level relative to products in this view'); progress.setAttribute('aria-valuemin', '0'); progress.setAttribute('aria-valuemax', String(maxStock || 1)); progress.setAttribute('aria-valuenow', String(stock ?? 0));
    const fill = document.createElement('span'); fill.style.width = stock === null ? '0%' : Math.max(stock > 0 ? 4 : 0, Math.round(stock / (maxStock || 1) * 100)) + '%'; progress.appendChild(fill);
    body.append(name, category, price, stockLine, progress, makeStockForm(product));
    card.append(visual, body);
    return card;
  }
  function makeCell(row, text) { const cell = document.createElement('td'); if (text !== undefined) cell.textContent = text; row.appendChild(cell); return cell; }
  function makeRow(product) {
    const row = document.createElement('tr');
    const productCell = makeCell(row);
    const image = makeImage(product); image.classList.add('inventory-table-image');
    const info = document.createElement('div'); info.className = 'inventory-table-product';
    const name = document.createElement('strong'); name.textContent = product.name || 'Unnamed Product';
    const id = document.createElement('small'); id.textContent = 'ID: ' + product.id;
    info.append(name, id); productCell.append(image, info);
    makeCell(row, getCategory(product));
    const amount = Number(product.price); makeCell(row, Number.isFinite(amount) && amount >= 0 ? amount.toFixed(2) + ' JOD' : '—');
    const stock = getStock(product); makeCell(row, stock === null ? '—' : stock);
    const status = getStatus(product); const badge = document.createElement('span'); badge.className = 'status-badge ' + status;
    badge.textContent = ({ available: 'In Stock', low: 'Low Stock', out: 'Out of Stock', invalid: 'Needs Correction' })[status]; makeCell(row).appendChild(badge);
    makeCell(row).appendChild(makeStockForm(product, true));
    const link = document.createElement('a'); link.className = 'details-link'; link.href = 'shopowner-product-details.html?id=' + encodeURIComponent(product.id); link.textContent = 'View'; makeCell(row).appendChild(link);
    return row;
  }
  function render() {
    const filtered = filteredProducts();
    const maxStock = filtered.reduce((max, product) => Math.max(max, getStock(product) ?? 0), 0);
    grid.replaceChildren(); table.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('div'); empty.className = 'inventory-empty';
      empty.textContent = products.length ? 'No products match your filters.' : 'No products yet. Add your first product.';
      grid.appendChild(empty);
      const row = document.createElement('tr'); const cell = makeCell(row, empty.textContent); cell.colSpan = 7; cell.className = 'empty-cell'; table.appendChild(row);
    } else {
      filtered.forEach(product => { grid.appendChild(makeCard(product, maxStock)); table.appendChild(makeRow(product)); });
    }
    document.getElementById('resultsCount').textContent = 'Showing ' + filtered.length + ' of ' + products.length + ' products';
    setView(currentView, false);
  }
  function saveStock(productId, value) {
    const quantity = Number(value);
    if (value === '' || !Number.isSafeInteger(quantity) || quantity < 0 || quantity > 1000000) {
      showMessage('Enter a whole number between 0 and 1,000,000.', 'error'); return;
    }
    try {
      repo.update(productId, {}, { stock: quantity, reason: 'Manual inventory adjustment' }, ownerId);
      products = readProducts(); renderCategories(); renderStatistics(); render();
      showMessage('Stock updated successfully.', 'success');
    } catch (error) { showMessage(error.message || 'Unable to save stock. Check browser storage and try again.', 'error'); }
  }
  search.addEventListener('input', () => { if (globalSearch && globalSearch.value !== search.value) globalSearch.value = search.value; render(); });
  globalSearch?.addEventListener('input', () => { search.value = globalSearch.value; render(); });
  categoryFilter.addEventListener('change', render); stockFilter.addEventListener('change', render); sort.addEventListener('change', render);
  viewButtons.forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  window.addEventListener('storage', event => { if (event.key === 'shopProducts' || event.key === null) refresh(); });
  window.addEventListener('eventbox:shop-products-changed', refresh); window.addEventListener('focus', refresh);
  function refresh() { try { products = readProducts(); renderCategories(); renderStatistics(); render(); } catch (error) { showMessage(error.message || 'Unable to load your saved inventory.', 'error'); } }
  try { currentView = localStorage.getItem(viewKey) === 'list' ? 'list' : 'grid'; } catch (_) { currentView = 'grid'; }
  refresh();
});
