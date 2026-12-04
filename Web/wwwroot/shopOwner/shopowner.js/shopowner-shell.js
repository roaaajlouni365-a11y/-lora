/* Shared Shop Owner shell: keep the sidebar identical on every owner page. */
document.addEventListener('DOMContentLoaded', function () {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;

  const nav = sidebar.querySelector('.sidebar-menu, .sidebar-nav, nav');
  if (nav) {
    const items = [
      ['shopowner-dashboard.html', 'Dashboard', 'fa-solid fa-house'],
      ['shopowner-products.html', 'Products', 'fa-solid fa-box'],
      ['shopowner-inventory.html', 'Inventory', 'fa-solid fa-warehouse'],
      ['shopowner-categories.html', 'Categories', 'fa-solid fa-layer-group'],
      ['shopowner-orders.html', 'Orders', 'fa-solid fa-cart-shopping'],
      ['shopowner-reviews.html', 'Reviews', 'fa-solid fa-star'],
      ['shopowner-notifications.html', 'Notifications', 'fa-solid fa-bell'],
      ['shopowner-subscription.html', 'Subscription', 'fa-solid fa-repeat'],
      ['shopowner-profile.html', 'Profile', 'fa-solid fa-user']
    ];
    const page = new URLSearchParams(location.search).get('page') || location.pathname.split('/').pop().toLowerCase();
    const activePage = ({
      'shopowner-add-product.html': 'shopowner-products.html',
      'shopowner-product-details.html': 'shopowner-products.html',
      'shopowner-order-details.html': 'shopowner-orders.html',
      'shopowner-order-tracking.html': 'shopowner-orders.html',
      'shopowner-returns-refunds.html': 'shopowner-orders.html',
      'shopowner-review-details.html': 'shopowner-reviews.html',
      'shopowner-feedback.html': 'shopowner-reviews.html',
      'shopowner-business-profile.html': 'shopowner-profile.html',
      'shopowner-settings.html': 'shopowner-profile.html'
    })[page] || page;

    nav.setAttribute('aria-label', 'Shop owner navigation');
    nav.innerHTML = items.map(([href, label, icon]) => {
      const active = href === activePage;
      return `<a class="nav-item${active ? ' active' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}><i class="${icon}" aria-hidden="true"></i><span>${label}</span></a>`;
    }).join('');
  }

  const header = document.querySelector('main header, .payment-header');
  if (!header || header.querySelector('.owner-menu-toggle')) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'owner-menu-toggle';
  toggle.textContent = '☰ Menu';
  toggle.setAttribute('aria-expanded', 'false');
  header.prepend(toggle);

  const close = () => {
    document.body.classList.remove('owner-nav-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('owner-nav-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  sidebar.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('click', event => {
    if (!sidebar.contains(event.target) && !toggle.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
});

/* Light / dark mode for the Shop Owner pages (a display preference kept only in this browser). */
(function () {
  const KEY = 'eb.ui.shopTheme';
  const read = () => { try { return localStorage.getItem(KEY) === 'dark'; } catch (_) { return false; } };
  const apply = dark => {
    document.body.classList.toggle('shop-dark', dark);
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(dark));
      btn.innerHTML = dark ? '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Light mode</span>' : '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Dark mode</span>';
    });
  };
  function toggle() { const dark = !document.body.classList.contains('shop-dark'); try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch (_) {} apply(dark); }
  function init() {
    if (!document.body.classList.contains('shopowner-shell')) return;
    const sidebar = document.querySelector('.sidebar');
    const logout = sidebar && sidebar.querySelector('.logout-btn');
    if (sidebar && !sidebar.querySelector('[data-theme-toggle]')) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'theme-toggle'; btn.setAttribute('data-theme-toggle', '');
      btn.addEventListener('click', toggle);
      logout ? sidebar.insertBefore(btn, logout) : sidebar.appendChild(btn);
    }
    const bar = document.querySelector('.dashboard-topbar .topbar-new');
    if (bar && !document.querySelector('.dashboard-topbar [data-theme-toggle]')) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'topbar-icon-toggle'; btn.setAttribute('data-theme-toggle', ''); btn.title = 'Switch light / dark mode';
      btn.addEventListener('click', toggle);
      bar.insertAdjacentElement('afterend', btn);
    }
    apply(read());
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
