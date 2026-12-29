document.addEventListener('DOMContentLoaded', () => {
  if (!window.EventBoxAuth?.requireRole('Admin')) return;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const formatDate = value => {
    const date = new Date(value);
    return value && Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(localStorage.getItem('eb-lang') === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date) : 'Not provided';
  };
  const safeRows = getter => { try { const rows = getter(); return Array.isArray(rows) ? rows : []; } catch (_) { return []; } };

  const shopTab = $('shopQueueTab');
  const coordinatorTab = $('coordinatorQueueTab');
  const shopPanel = $('shopQueuePanel');
  const coordinatorPanel = $('coordinatorQueuePanel');
  function showQueue(type) {
    const shopsSelected = type === 'shops';
    if (shopTab) { shopTab.classList.toggle('is-active', shopsSelected); shopTab.setAttribute('aria-selected', String(shopsSelected)); shopTab.tabIndex = shopsSelected ? 0 : -1; }
    if (coordinatorTab) { coordinatorTab.classList.toggle('is-active', !shopsSelected); coordinatorTab.setAttribute('aria-selected', String(!shopsSelected)); coordinatorTab.tabIndex = shopsSelected ? -1 : 0; }
    if (shopPanel) shopPanel.hidden = !shopsSelected;
    if (coordinatorPanel) coordinatorPanel.hidden = shopsSelected;
  }
  shopTab?.addEventListener('click', () => showQueue('shops'));
  coordinatorTab?.addEventListener('click', () => showQueue('coordinators'));
  shopTab?.addEventListener('keydown', event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); coordinatorTab?.focus(); showQueue('coordinators'); } });
  coordinatorTab?.addEventListener('keydown', event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); shopTab?.focus(); showQueue('shops'); } });
  showQueue('shops');

  function display() {
    try {
      const repo = window.EventBoxAdminProviders;
      const providerTable = $('pendingProvidersTable');
      const coordinatorTable = $('pendingCoordinatorsTable');
      const users = EventBoxAuth.users().filter(Boolean);
      const shopOwners = users.filter(user => user.role === 'ShopOwner' && !user.deletedAt && user.accountAccessStatus !== 'Deleted');
      const coordinators = users.filter(user => user.role === 'EventCoordinator' && !user.deletedAt && user.accountAccessStatus !== 'Deleted');
      const pendingCoordinatorCount = coordinators.filter(user => user.accountApprovalStatus === 'Pending').length;
      const products = safeRows(() => EventBoxMarketplace.products());
      const services = safeRows(() => EventBoxMarketplace.services());
      const orders = safeRows(() => EventBoxMarketplace.orders());
      const bookings = safeRows(() => EventBoxMarketplace.bookings());
      const customers = safeRows(() => EventBoxMarketplace.customers());
      const providerStatuses = ['Pending', 'Approved', 'Rejected', 'Draft', 'Suspended', 'Review Required', 'Deleted'];
      const providerCounts = Object.fromEntries(providerStatuses.map(status => [status, 0]));
      const providerRows = safeRows(() => repo.list({ includeDrafts: true }));
      const seen = new Set();

      for (const user of shopOwners) {
        if (seen.has(String(user.id))) continue;
        seen.add(String(user.id));
        const matches = providerRows.filter(row => String(row.canonicalUserId) === String(user.id));
        const status = matches.length !== 1 || matches[0].identityReviewRequired ? 'Review Required' : matches[0].status;
        providerCounts[providerStatuses.includes(status) ? status : 'Review Required']++;
      }
      $('totalProviders').textContent = String(seen.size);
      if ($('shopQueuePending')) $('shopQueuePending').textContent = String(providerCounts.Pending);
      if ($('coordinatorQueuePending')) $('coordinatorQueuePending').textContent = String(pendingCoordinatorCount);
      for (const status of providerStatuses) {
        const id = ({ Pending: 'pendingProviders', Approved: 'approvedProviders', Rejected: 'rejectedProviders', Draft: 'draftProviders', Suspended: 'suspendedProviders', 'Review Required': 'reviewProviders', Deleted: 'deletedProviders' })[status];
        if ($(id)) $(id).textContent = String(providerCounts[status]);
      }

      const totals = {
        totalCustomers: customers.length,
        totalCoordinators: coordinators.length,
        totalProducts: products.length,
        totalServices: services.length,
        totalOrders: orders.length,
        totalBookings: bookings.length
      };
      for (const [id, value] of Object.entries(totals)) if ($(id)) $(id).textContent = String(value);

      if (providerTable) {
        providerTable.replaceChildren();
        const pending = providerRows.filter(row => !row.identityReviewRequired && row.status === 'Pending')
          .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)).slice(0, 5);
        for (const record of pending) {
          const row = document.createElement('tr');
          for (const value of [record.name || 'Not provided', record.businessType || 'Not provided', formatDate(record.date), 'Pending']) {
            const cell = document.createElement('td'); cell.textContent = value; row.appendChild(cell);
          }
          const action = document.createElement('td'), link = document.createElement('a');
          link.className = 'review-btn'; link.href = 'admin-provider-details.html?id='+encodeURIComponent(record.id); link.textContent = 'Review';
          action.appendChild(link); row.appendChild(action); providerTable.appendChild(row);
        }
        if (!pending.length) providerTable.innerHTML = '<tr class="empty-row"><td colspan="5">No pending shop owner applications.</td></tr>';
      }

      if (coordinatorTable) {
        coordinatorTable.replaceChildren();
        const pending = coordinators.filter(user => user.accountApprovalStatus === 'Pending')
          .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)).slice(0, 5);
        for (const user of pending) {
          const row = document.createElement('tr');
          for (const value of [user.businessName || user.name || 'Not provided', user.name || 'Not provided', formatDate(user.createdAt), 'Pending']) {
            const cell = document.createElement('td'); cell.textContent = value; row.appendChild(cell);
          }
          const action = document.createElement('td'), link = document.createElement('a');
          link.className = 'review-btn'; link.href = 'admin-coordinators.html?status=Pending'; link.textContent = 'Review';
          action.appendChild(link); row.appendChild(action); coordinatorTable.appendChild(row);
        }
        if (!pending.length) coordinatorTable.innerHTML = '<tr class="empty-row"><td colspan="5">No pending coordinator applications.</td></tr>';
      }

      const activity = [];
      for (const user of [...shopOwners, ...coordinators]) if (user.createdAt) activity.push({ at: user.createdAt, label: `${user.role === 'EventCoordinator' ? 'Coordinator' : 'Shop owner'} application received`, detail: user.businessName || user.name || user.email, href: user.role === 'EventCoordinator' ? 'admin-coordinators.html' : 'admin-providers.html?view=shop-owners' });
      for (const order of orders) if (order.createdAt || order.date) activity.push({ at: order.createdAt || order.date, label: 'Order activity', detail: `${order.orderNumber || order.id || 'Order'} · ${order.status || 'Pending'}`, href: 'admin-orders.html' });
      for (const booking of bookings) if (booking.createdAt || booking.date || booking.bookingDate) activity.push({ at: booking.createdAt || booking.date || booking.bookingDate, label: 'Booking activity', detail: `${booking.serviceName || 'Event booking'} · ${booking.status || 'Pending'}`, href: 'admin-bookings.html' });
      activity.sort((a, b) => (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0));
      const activityList = $('recentAdminActivity');
      if (activityList) activityList.innerHTML = activity.length
        ? activity.slice(0, 6).map(item => `<li><a href="${esc(item.href)}"><span><strong>${esc(item.label)}</strong><small>${esc(item.detail)}</small></span><time>${esc(formatDate(item.at))}</time></a></li>`).join('')
        : '<li class="empty-row">No recent platform activity.</li>';

      for (const [id, status] of [['totalProviders', 'All'], ['pendingProviders', 'Pending'], ['approvedProviders', 'Approved'], ['rejectedProviders', 'Rejected']]) {
        const card = $(id)?.closest('.stat-card');
        if (card && !card.dataset.routeBound) {
          card.dataset.routeBound = '1'; card.setAttribute('role', 'link'); card.tabIndex = 0;
          const open = () => { location.href = `admin-providers.html?view=shop-owners&status=${encodeURIComponent(status)}`; };
          card.addEventListener('click', open);
          card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
        }
      }
    } catch (error) {
      const providerTable = $('pendingProvidersTable');
      if (providerTable) providerTable.innerHTML = `<tr class="empty-row"><td colspan="5">Dashboard data could not be loaded: ${esc(error.message)}</td></tr>`;
    }
  }

  for (const event of ['storage', 'focus', 'eventbox:data-changed']) window.addEventListener(event, display);
  display();
});
