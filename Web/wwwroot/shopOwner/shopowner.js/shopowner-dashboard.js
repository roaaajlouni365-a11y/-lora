document.addEventListener('DOMContentLoaded', function () {
    const repo = window.EventBoxShopOrders;
    const products = window.EventBoxShopProducts;
    const table = document.getElementById('recentOrdersTable');
    const search = document.getElementById('dashboardSearch');
    const salesPeriod = document.getElementById('salesPeriod');
    const rangeButtons = [...document.querySelectorAll('[data-sales-range]')];
    let ownerId;
    let orders = [];
    let activeProducts = [];
    let chartRange = 'monthly';

    try {
        ownerId = products.account().id;
    } catch (error) {
        if (table) {
            const row = document.createElement('tr');
            row.className = 'empty-row';
            const cell = document.createElement('td');
            cell.colSpan = 5;
            cell.textContent = error.message;
            row.appendChild(cell);
            table.replaceChildren(row);
        }
        return;
    }

    const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
    const parseDate = value => {
        const parsed = value ? new Date(value) : null;
        return parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;
    };
    const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const localDate = value => {
        const parsed = parseDate(value);
        return parsed ? parsed.toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}) : '—';
    };
    const money = value => `${number(value).toFixed(2)} JOD`;

    function renderRecentOrders() {
        const query = (search?.value || '').trim().toLowerCase();
        const visible = orders.filter(order => [order.orderNumber, order.customerName, order.status, order.total, ...(order.items || []).flatMap(item => [item.name, item.productName])]
            .some(value => String(value ?? '').toLowerCase().includes(query))).slice(0, 5);
        table.replaceChildren();
        if (!visible.length) {
            const row = document.createElement('tr');
            row.className = 'empty-row';
            const cell = document.createElement('td');
            cell.colSpan = 5;
            cell.textContent = orders.length ? 'No orders match your search.' : 'No orders for your store yet.';
            row.appendChild(cell);
            table.appendChild(row);
            return;
        }

        visible.forEach(order => {
            const row = document.createElement('tr');
            const orderCell = document.createElement('td');
            const orderLink = document.createElement('a');
            orderLink.className = 'order-number-link';
            orderLink.href = 'shopowner-order-tracking.html?id=' + encodeURIComponent(order.id);
            orderLink.textContent = order.orderNumber;
            orderCell.appendChild(orderLink);
            row.appendChild(orderCell);

            for (const value of [order.customerName, money(order.total)]) {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            }

            const statusCell = document.createElement('td');
            const pill = document.createElement('span');
            pill.className = 'status-pill';
            pill.dataset.status = order.status;
            pill.textContent = order.status;
            statusCell.appendChild(pill);
            row.appendChild(statusCell);

            const dateCell = document.createElement('td');
            dateCell.textContent = localDate(order.date);
            row.appendChild(dateCell);
            table.appendChild(row);
        });
    }

    function salesInSelectedPeriod() {
        const selected = salesPeriod?.value || 'this-month';
        const today = new Date();
        const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        return orders.filter(order => order.status === 'Delivered').reduce((sum, order) => {
            if (selected === 'all-time') return sum + number(order.total);
            const date = parseDate(order.date);
            if (!date) return sum;
            const matches = selected === 'last-month'
                ? date.getFullYear() === lastMonth.getFullYear() && date.getMonth() === lastMonth.getMonth()
                : date.getFullYear() === thisMonth.getFullYear() && date.getMonth() === thisMonth.getMonth();
            return sum + (matches ? number(order.total) : 0);
        }, 0);
    }

    function buildRevenueBuckets() {
        const today = new Date();
        if (chartRange === 'weekly') {
            const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const start = new Date(end);
            start.setDate(end.getDate() - 6);
            return Array.from({length:7}, (_, index) => {
                const date = new Date(start);
                date.setDate(start.getDate() + index);
                return {key:dateKey(date), label:date.toLocaleDateString('en-US', {weekday:'short'}), total:0};
            });
        }
        if (chartRange === 'yearly') {
            const firstYear = today.getFullYear() - 4;
            return Array.from({length:5}, (_, index) => {
                const year = firstYear + index;
                return {key:String(year), label:String(year), total:0};
            });
        }
        return Array.from({length:6}, (_, index) => {
            const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            return {key, label:date.toLocaleDateString('en-US', {month:'short'}), total:0};
        });
    }

    function renderRevenueChart() {
        const chart = document.getElementById('revenueChart');
        const buckets = buildRevenueBuckets();
        const values = new Map(buckets.map(bucket => [bucket.key, bucket]));
        orders.filter(order => order.status === 'Delivered').forEach(order => {
            const date = parseDate(order.date);
            if (!date) return;
            const key = chartRange === 'weekly' ? dateKey(date)
                : chartRange === 'yearly' ? String(date.getFullYear())
                    : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const bucket = values.get(key);
            if (bucket) bucket.total += number(order.total);
        });

        const total = buckets.reduce((sum, bucket) => sum + bucket.total, 0);
        document.getElementById('analyticsRevenueTotal').textContent = money(total);
        const width = 640, height = 184, left = 66, right = 12, top = 12, bottom = 30;
        const plotWidth = width - left - right, plotHeight = height - top - bottom;
        const maxValue = Math.max(...buckets.map(bucket => bucket.total), 0);
        const maxAxis = maxValue ? Math.ceil(maxValue / 5) * 5 : 10;
        const grid = [0, 1, 2, 3, 4].map(index => {
            const y = top + index * plotHeight / 4;
            const amount = maxAxis * (1 - index / 4);
            return `<line class="revenue-grid-line" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"/><text class="revenue-axis-label" x="1" y="${y + 3}">${amount.toFixed(0)} JOD</text>`;
        }).join('');
        const step = buckets.length > 1 ? plotWidth / (buckets.length - 1) : 0;
        const points = buckets.map((bucket, index) => ({
            bucket,
            x: left + index * step,
            y: top + plotHeight - (bucket.total / maxAxis) * plotHeight
        }));
        const linePath = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        const baseY = top + plotHeight;
        const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${baseY} L${points[0].x.toFixed(1)},${baseY} Z`;
        const defs = '<defs><linearGradient id="revenueAreaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#700B12" stop-opacity=".35"/><stop offset="100%" stop-color="#700B12" stop-opacity=".03"/></linearGradient></defs>';
        const bars = defs + `<path class="revenue-area" d="${areaPath}" fill="url(#revenueAreaFill)"/><path class="revenue-line" d="${linePath}" fill="none" stroke="#700B12" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` + points.map((p, index) => {
            const current = index === points.length - 1;
            return `<circle class="revenue-point${current ? ' current' : ''}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${current ? 5.5 : 4}" fill="${current ? '#FFFFFF' : '#700B12'}" stroke="#700B12" stroke-width="${current ? 2.5 : 0}"><title>${p.bucket.label}: ${money(p.bucket.total)}</title></circle><text class="revenue-axis-label revenue-bucket-label" text-anchor="middle" x="${p.x.toFixed(1)}" y="${height - 6}">${p.bucket.label}</text>`;
        }).join('');
        const empty = maxValue ? '' : `<text class="revenue-empty-label" text-anchor="middle" x="${left + plotWidth / 2}" y="${top + plotHeight / 2}">No delivered sales in this period</text>`;
        chart.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Delivered revenue, ${chartRange}">${grid}${bars}${empty}</svg>`;
    }

    function renderTopProducts() {
        const list = document.getElementById('topSellingProducts');
        const totals = new Map();
        orders.filter(order => order.status === 'Delivered').forEach(order => {
            (Array.isArray(order.items) ? order.items : []).forEach(item => {
                const name = String(item.name || item.productName || '').trim();
                const quantity = Math.max(0, number(item.quantity));
                if (!name || name === 'Not provided' || !quantity) return;
                const current = totals.get(name) || {name, quantity:0, revenue:0};
                current.quantity += quantity;
                current.revenue += number(item.price) * quantity;
                totals.set(name, current);
            });
        });
        const top = [...totals.values()].sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue).slice(0, 3);
        list.replaceChildren();
        if (!top.length) {
            const empty = document.createElement('li');
            empty.className = 'top-products-empty';
            empty.textContent = 'No completed product sales yet.';
            list.appendChild(empty);
            return;
        }
        top.forEach(product => {
            const item = document.createElement('li');
            item.className = 'top-product-item';
            const icon = document.createElement('span');
            icon.className = 'top-product-icon';
            icon.innerHTML = '<i class="fa-solid fa-cube" aria-hidden="true"></i>';
            const details = document.createElement('div');
            details.className = 'top-product-details';
            const name = document.createElement('strong');
            name.textContent = product.name;
            const revenue = document.createElement('span');
            revenue.textContent = money(product.revenue);
            details.append(name, revenue);
            const sold = document.createElement('span');
            sold.className = 'sold-badge';
            sold.textContent = `${product.quantity} Sold`;
            item.append(icon, details, sold);
            list.appendChild(item);
        });
    }

    function renderOrderStatuses() {
        const list = document.getElementById('orderStatusList');
        const groups = [
            {label:'Delivered', test:status => status === 'Delivered', color:'#700B12'},
            {label:'In Progress', test:status => ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery'].includes(status), color:'#A65B60'},
            {label:'Pending', test:status => status === 'Pending', color:'#DEBAB6'},
            {label:'Cancelled / Rejected', test:status => ['Cancelled', 'Rejected'].includes(status), color:'#E5D5CE'}
        ].map(group => ({...group, count:orders.filter(order => group.test(order.status)).length}));
        const total = orders.length;
        list.replaceChildren();
        const donutHost = list.parentElement.querySelector('.order-status-donut') || (() => {
            const host = document.createElement('div');
            host.className = 'order-status-donut';
            list.parentElement.insertBefore(host, list);
            return host;
        })();
        const radius = 54, circumference = 2 * Math.PI * radius;
        let offset = 0;
        const segments = total ? groups.filter(g => g.count).map(group => {
            const length = group.count / total * circumference;
            const segment = `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="${group.color}" stroke-width="22" stroke-dasharray="${length.toFixed(2)} ${(circumference - length).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 70 70)"><title>${group.label}: ${group.count}</title></circle>`;
            offset += length;
            return segment;
        }).join('') : '';
        donutHost.innerHTML = `<svg viewBox="0 0 140 140" role="img" aria-label="Orders by status"><circle cx="70" cy="70" r="${radius}" fill="none" stroke="#F2DFDB" stroke-width="22"/>${segments}</svg><div class="order-status-donut-center"><strong>${total}</strong><span>Orders</span></div>`;
        groups.forEach(group => {
            const row = document.createElement('li');
            row.className = 'order-status-row';
            const details = document.createElement('div');
            details.className = 'order-status-details';
            const label = document.createElement('span');
            label.textContent = group.label;
            label.style.setProperty("--status-color", group.color);
            const value = document.createElement('strong');
            value.textContent = `${group.count} (${total ? Math.round(group.count / total * 100) : 0}%)`;
            details.append(label, value);
            const track = document.createElement('span');
            track.className = 'order-status-track';
            const fill = document.createElement('span');
            fill.className = 'order-status-fill';
            fill.style.width = `${total ? group.count / total * 100 : 0}%`;
            fill.style.backgroundColor = group.color;
            track.appendChild(fill);
            row.append(details, track);
            list.appendChild(row);
        });
        renderDeliveryGauge(groups[0].count, total);
    }

    // Half-circle gauge: share of this shop's orders that were delivered (real order data).
    function renderDeliveryGauge(delivered, total) {
        const host = document.getElementById('deliveryGauge');
        if (!host) return;
        const pct = total ? delivered / total : 0;
        const r = 80, arc = Math.PI * r;
        const shown = (pct * 100).toFixed(1).replace(/\.0$/, '');
        host.innerHTML = `
            <svg viewBox="0 0 200 116" role="img" aria-label="Delivery rate ${shown}%">
                <path d="M20 100 A ${r} ${r} 0 0 1 180 100" fill="none" stroke="#E5D5CE" stroke-width="22" stroke-linecap="round"/>
                <path d="M20 100 A ${r} ${r} 0 0 1 180 100" fill="none" stroke="url(#gaugeFill)" stroke-width="22" stroke-linecap="round"
                      stroke-dasharray="${(pct * arc).toFixed(2)} ${arc.toFixed(2)}" class="gauge-arc"/>
                <defs><linearGradient id="gaugeFill" x1="0" x2="1"><stop offset="0" stop-color="#700B12"/><stop offset="1" stop-color="#700B12"/></linearGradient></defs>
            </svg>
            <div class="gauge-center"><strong>${shown}%</strong><span>Delivered</span></div>
            <div class="gauge-foot"><span><b>${delivered}</b> delivered</span><span><b>${total}</b> total orders</span></div>`;
    }

    function setText(id, value) {
        const node = document.getElementById(id);
        if (node) node.textContent = String(value);
    }

    function refresh() {
        try {
            orders = repo.list(ownerId);
            activeProducts = products.list(ownerId).filter(product => !products.archived(product));
            document.getElementById('totalProducts').textContent = String(activeProducts.length);
            document.getElementById('totalOrders').textContent = String(orders.length);
            document.getElementById('pendingOrders').textContent = String(orders.filter(order => order.status === 'Pending').length);
            document.getElementById('totalSales').textContent = money(salesInSelectedPeriod());
            const stockLevels = activeProducts.map(product => products.stock(product));
            setText('deliveredOrders', orders.filter(order => order.status === 'Delivered').length);
            // Same limits as the Inventory page: 0 is out of stock, 1 to 5 is low.
            setText('lowStockProducts', stockLevels.filter(stock => stock !== null && stock > 0 && stock <= 5).length);
            setText('outOfStockProducts', stockLevels.filter(stock => stock === 0).length);
            renderRecentOrders();
            renderRevenueChart();
            renderTopProducts();
            renderOrderStatuses();
        } catch (error) {
            ['totalSales', 'totalOrders', 'totalProducts', 'pendingOrders', 'analyticsRevenueTotal', 'deliveredOrders', 'lowStockProducts', 'outOfStockProducts'].forEach(id => {
                const node = document.getElementById(id);
                if (node) node.textContent = '—';
            });
            document.getElementById('revenueChart').innerHTML = '<div class="chart-empty">Revenue data is unavailable.</div>';
            document.getElementById('topSellingProducts').replaceChildren();
            const productMessage = document.createElement('li');
            productMessage.className = 'top-products-empty';
            productMessage.textContent = 'Product data is unavailable.';
            document.getElementById('topSellingProducts').appendChild(productMessage);
            document.getElementById('orderStatusList').replaceChildren();
            const statusMessage = document.createElement('li');
            statusMessage.className = 'order-status-empty';
            statusMessage.textContent = 'Order data is unavailable.';
            document.getElementById('orderStatusList').appendChild(statusMessage);
            if (table) {
                table.replaceChildren();
                const row = document.createElement('tr');
                row.className = 'empty-row';
                const cell = document.createElement('td');
                cell.colSpan = 5;
                cell.textContent = error.message;
                row.appendChild(cell);
                table.appendChild(row);
            }
        }
    }

    search?.addEventListener('input', renderRecentOrders);
    salesPeriod?.addEventListener('change', () => {
        document.getElementById('totalSales').textContent = money(salesInSelectedPeriod());
    });
    rangeButtons.forEach(button => button.addEventListener('click', () => {
        chartRange = button.dataset.salesRange;
        rangeButtons.forEach(tab => {
            const active = tab === button;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-pressed', String(active));
        });
        renderRevenueChart();
    }));
    document.getElementById('logoutBtn')?.addEventListener('click', function (event) {
        event.preventDefault();
        EventBoxAuth.logout();
        location.href = 'shopowner-login.html';
    });
    window.addEventListener('eventbox:data-changed', refresh);
    window.addEventListener('eventbox:shop-products-changed', refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    refresh();
});
