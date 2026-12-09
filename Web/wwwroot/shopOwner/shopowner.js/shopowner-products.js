document.addEventListener('DOMContentLoaded', function () {
    const repo = window.EventBoxShopProducts;
    const table = document.getElementById('productsTable');
    const grid = document.getElementById('productsGrid');
    const tableView = document.getElementById('productsTableView');
    const search = document.getElementById('productSearch');
    const category = document.getElementById('categoryFilter');
    const stockFilter = document.getElementById('stockFilter');
    const sort = document.getElementById('productSort');
    const emptyMessage = document.getElementById('productsEmpty');
    const viewButtons = Array.from(document.querySelectorAll('.view-toggle'));
    const viewKey = 'lamma-products-view';
    const requestedCategory = new URLSearchParams(window.location.search).get('category');
    const categoryBackLink = document.getElementById('categoryBackLink');
    if (requestedCategory && categoryBackLink) {
        categoryBackLink.hidden = false;
        categoryBackLink.addEventListener('click', function (event) {
            try {
                const previous = new URL(document.referrer);
                if (previous.origin === location.origin && previous.pathname.toLowerCase().endsWith('/shopowner-categories.html')) {
                    event.preventDefault();
                    history.back();
                }
            } catch (_) { /* The Categories page link remains the direct-navigation fallback. */ }
        });
    }
    let ownerId;
    let products = [];
    let currentView = 'grid';

    function makeCell(row, content) {
        const td = document.createElement('td');
        if (typeof Node !== 'undefined' && content instanceof Node) td.appendChild(content);
        else if (content !== undefined) td.textContent = content;
        row.appendChild(td);
        return td;
    }

    function imageNode(product, className) {
        const box = document.createElement('div');
        box.className = className;
        const raw = String(product.image || '').trim();
        const legacy = raw.match(/<img\b[^>]*src\s*=\s*["']([^"']+)["']/i);
        const src = legacy ? legacy[1] : raw;
        const isImage = legacy || /^(?:https?:|data:image\/|blob:|\.?\.?\/)|\.(png|jpe?g|gif|webp|svg)(?:[?#]|$)/i.test(src);
        if (isImage) {
            const image = document.createElement('img');
            image.src = src;
            image.alt = product.name;
            image.loading = 'lazy';
            image.addEventListener('error', function () {
                box.replaceChildren();
                box.classList.add('image-fallback');
                box.textContent = '🎁';
            }, { once: true });
            box.appendChild(image);
        } else {
            box.classList.add('image-fallback');
            box.textContent = raw || '🎁';
        }
        return box;
    }

    function makeProductInfo(product, card = false) {
        const info = document.createElement('div');
        info.className = card ? 'product-card-info' : 'product-info';
        info.append(imageNode(product, card ? 'product-card-image' : 'product-image'));
        const names = document.createElement('div');
        const name = document.createElement(card ? 'h3' : 'div');
        name.className = 'product-name';
        name.textContent = product.name;
        names.appendChild(name);
        if (!card) {
            const id = document.createElement('small');
            id.textContent = 'ID: ' + product.id;
            names.appendChild(id);
        } else {
            const categoryLabel = document.createElement('span');
            categoryLabel.className = 'product-card-category';
            categoryLabel.textContent = product.category;
            names.appendChild(categoryLabel);
        }
        info.appendChild(names);
        return info;
    }

    function makeStatus(product) {
        const status = document.createElement('span');
        const archived = repo.archived(product);
        status.className = 'product-status ' + (archived ? 'status-archived' : product.stock > 0 ? 'status-in-stock' : 'status-out-stock');
        status.textContent = archived ? 'Archived' : product.stock === null ? 'Needs Correction' : product.stock > 0 ? 'In Stock' : 'Out of Stock';
        return status;
    }

    function makeActions(product) {
        const actions = document.createElement('div');
        actions.className = 'product-actions';
        const archived = repo.archived(product);
        for (const [label, className, icon] of [
            ['Edit', 'edit-btn', 'fa-pen'],
            [archived ? 'Restore' : 'Archive', archived ? 'delete-btn restore-btn' : 'delete-btn', archived ? 'fa-rotate-left' : 'fa-box-archive']
        ]) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = className;
            button.dataset.id = product.id;
            button.setAttribute('aria-label', label + ' ' + product.name);
            const iconNode = document.createElement('i');
            iconNode.className = 'fa-solid ' + icon;
            iconNode.setAttribute('aria-hidden', 'true');
            button.append(iconNode, document.createTextNode(' ' + label));
            actions.appendChild(button);
        }
        return actions;
    }

    function populateCategories() {
        const selected = category.dataset.initialCategory || category.value || requestedCategory || 'All';
        const categories = [...new Set(products.map(product => String(product.category || '').trim()).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b));
        category.replaceChildren(new Option('All Categories', 'All'));
        categories.forEach(name => category.add(new Option(name, name)));
        if (categories.includes(selected)) category.value = selected;
        else category.value = 'All';
        delete category.dataset.initialCategory;
    }

    function getVisibleProducts() {
        const query = search.value.trim().toLocaleLowerCase();
        const statusMode = stockFilter.value || 'active';
        const selectedCategory = category.value || 'All';
        const visible = products.filter(product => {
            const isArchived = repo.archived(product);
            const matchesStatus = statusMode === 'all' ||
                (statusMode === 'archived' ? isArchived :
                    statusMode === 'in' ? !isArchived && product.stock > 0 :
                        statusMode === 'out' ? !isArchived && product.stock === 0 : !isArchived);
            const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
            const searchable = [product.name, product.id, product.category, product.description, product.sku]
                .filter(value => value != null).join(' ').toLocaleLowerCase();
            return matchesStatus && matchesCategory && searchable.includes(query);
        });
        const nameCompare = (a, b) => String(a.name).localeCompare(String(b.name), undefined, { sensitivity: 'base' });
        const dateValue = product => {
            const parsed = Date.parse(product.createdAt || product.createdDate || '');
            return Number.isFinite(parsed) ? parsed : 0;
        };
        visible.sort((a, b) => {
            switch (sort.value) {
                case 'oldest': return dateValue(a) - dateValue(b);
                case 'price-asc': return Number(a.price) - Number(b.price);
                case 'price-desc': return Number(b.price) - Number(a.price);
                case 'name-asc': return nameCompare(a, b);
                case 'name-desc': return nameCompare(b, a);
                default: return dateValue(b) - dateValue(a);
            }
        });
        return visible;
    }

    function renderTable(visible) {
        table.replaceChildren();
        visible.forEach(product => {
            const row = document.createElement('tr');
            makeCell(row, makeProductInfo(product));
            makeCell(row, product.id);
            makeCell(row, product.category);
            makeCell(row, Number(product.price).toFixed(2) + ' JD');
            makeCell(row, product.stock === null ? '—' : String(product.stock));
            makeCell(row, makeStatus(product));
            makeCell(row, makeActions(product));
            table.appendChild(row);
        });
    }

    const categoryIcons = { gifts: 'fa-gift', flowers: 'fa-seedling', cakes: 'fa-cake-candles' };
    function iconLine(icon, text, className) {
        const line = document.createElement('p');
        line.className = className;
        const glyph = document.createElement('i');
        glyph.className = icon;
        glyph.setAttribute('aria-hidden', 'true');
        line.append(glyph, document.createTextNode(' ' + text));
        return line;
    }

    function renderGrid(visible) {
        grid.replaceChildren();
        visible.forEach(product => {
            const card = document.createElement('article');
            card.className = 'product-card product-row-card';
            const media = imageNode(product, 'product-card-image');
            media.classList.add('product-card-media');
            card.appendChild(media);
            const body = document.createElement('div');
            body.className = 'product-row-body';
            body.appendChild(makeStatus(product));
            const name = document.createElement('h3');
            name.className = 'product-name';
            name.textContent = product.name;
            body.appendChild(name);
            body.appendChild(iconLine('fa-solid ' + (categoryIcons[String(product.category).toLowerCase()] || 'fa-tag'), product.category, 'product-row-category'));
            const price = document.createElement('strong');
            price.className = 'product-card-price';
            price.textContent = Number(product.price).toFixed(2) + ' JD';
            body.appendChild(price);
            body.appendChild(iconLine('fa-solid fa-cube', 'Stock: ' + (product.stock === null ? '—' : product.stock), 'product-card-stock'));
            const actions = makeActions(product);
            actions.classList.add('product-row-actions');
            body.appendChild(actions);
            card.appendChild(body);
            grid.appendChild(card);
        });
    }

    let page = 1;
    let pageSize = 6;
    const pager = document.createElement('div');
    pager.className = 'products-pager';
    tableView.after(pager);
    function renderPager(total) {
        pager.replaceChildren();
        pager.hidden = total === 0;
        const pages = Math.max(1, Math.ceil(total / pageSize));
        const from = total ? (page - 1) * pageSize + 1 : 0;
        const summary = document.createElement('p');
        summary.textContent = 'Showing ' + from + '–' + Math.min(page * pageSize, total) + ' of ' + total + ' products';
        const nav = document.createElement('div');
        nav.className = 'products-pager-nav';
        const add = (label, target, icon, current) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.disabled = target < 1 || target > pages || (target === page && !current);
            if (current) { button.className = 'is-current'; button.setAttribute('aria-current', 'page'); }
            if (icon) { button.innerHTML = '<i class="fa-solid ' + icon + '" aria-hidden="true"></i>'; button.setAttribute('aria-label', label); }
            else button.textContent = label;
            button.addEventListener('click', () => { page = target; render(); });
            nav.appendChild(button);
        };
        add('First page', 1, 'fa-angles-left');
        add('Previous page', page - 1, 'fa-angle-left');
        for (let n = 1; n <= pages; n++) add(String(n), n, null, n === page);
        add('Next page', page + 1, 'fa-angle-right');
        add('Last page', pages, 'fa-angles-right');
        const size = document.createElement('label');
        size.className = 'products-pager-size';
        size.append('Items per page: ');
        const select = document.createElement('select');
        [6, 12, 24].forEach(n => select.add(new Option(String(n), String(n), false, n === pageSize)));
        select.addEventListener('change', () => { pageSize = Number(select.value); page = 1; render(); });
        size.appendChild(select);
        pager.append(summary, nav, size);
    }

    function applyView(view, persist = true) {
        currentView = view === 'table' ? 'table' : 'grid';
        grid.hidden = currentView !== 'grid';
        tableView.hidden = currentView !== 'table';
        viewButtons.forEach(button => {
            const active = button.dataset.view === currentView;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        if (persist) {
            try { localStorage.setItem(viewKey, currentView); } catch (_) { /* View remains usable if storage is unavailable. */ }
        }
    }

    function render() {
        const loading = document.getElementById('productsLoading');
        loading.hidden = false;
        emptyMessage.hidden = true;
        try {
            products = repo.list(ownerId).map(repo.view);
            document.getElementById('productCount').textContent = products.length;
            document.getElementById('inStockCount').textContent = products.filter(product => product.stock !== null && product.stock > 0).length;
            document.getElementById('outOfStockCount').textContent = products.filter(product => product.stock === 0).length;
            populateCategories();
            const visible = getVisibleProducts();
            const pages = Math.max(1, Math.ceil(visible.length / pageSize));
            if (page > pages) page = pages;
            const shown = visible.slice((page - 1) * pageSize, page * pageSize);
            renderTable(shown);
            renderGrid(shown);
            renderPager(visible.length);
            if (!visible.length) {
                emptyMessage.textContent = products.length ? 'No products match your search and filters.' : 'No products are available for your verified store.';
                emptyMessage.hidden = false;
            }
        } catch (error) {
            table.replaceChildren();
            grid.replaceChildren();
            emptyMessage.textContent = error.message;
            emptyMessage.hidden = false;
        } finally {
            loading.hidden = true;
        }
    }

    function handleAction(event) {
        const button = event.target.closest('button[data-id]');
        if (!button) return;
        try {
            repo.get(button.dataset.id, ownerId);
            if (button.classList.contains('edit-btn')) {
                EventBoxPopup.navigate('shopowner-add-product.html?id=' + encodeURIComponent(button.dataset.id));
            } else if (button.classList.contains('restore-btn')) {
                if (confirm('Restore this product to the active catalogue?')) repo.restore(button.dataset.id, ownerId);
            } else if (button.classList.contains('delete-btn')) {
                if (confirm('Archive this product? It will remain in history and cannot be purchased until restored.')) repo.remove(button.dataset.id, ownerId);
            }
            render();
        } catch (error) { alert(error.message); }
    }

    try { ownerId = repo.account().id; }
    catch (error) { alert(error.message); return; }

    if (requestedCategory) category.dataset.initialCategory = requestedCategory;
    viewButtons.forEach(button => button.addEventListener('click', () => applyView(button.dataset.view)));
    try {
        const saved = localStorage.getItem(viewKey);
        applyView(saved === 'table' ? 'table' : 'grid', false);
    } catch (_) { applyView('grid', false); }
    table.addEventListener('click', handleAction);
    grid.addEventListener('click', handleAction);
    document.querySelector('.product-controls').addEventListener('input', () => { page = 1; }, true);
    document.querySelector('.product-controls').addEventListener('change', () => { page = 1; }, true);
    stockFilter.addEventListener('change', render);
    sort.addEventListener('change', render);
    const globalSearch = document.getElementById('dashboardSearch');
    search.addEventListener('input', () => {
        if (globalSearch && globalSearch.value !== search.value) globalSearch.value = search.value;
        render();
    });
    globalSearch?.addEventListener('input', () => {
        search.value = globalSearch.value;
        render();
    });
    category.addEventListener('change', render);
    window.addEventListener('storage', event => { if (event.key === 'shopProducts' || event.key === null) render(); });
    window.addEventListener('eventbox:shop-products-changed', event => {
        if (event.detail?.ownerId && String(event.detail.ownerId) !== String(ownerId)) return;
        if (event.detail?.action === 'created') page = 1;
        render();
    });
    window.addEventListener('focus', render);
    render();
});
