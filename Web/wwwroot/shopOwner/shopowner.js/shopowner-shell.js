/* Shared Shop Owner shell: keep the sidebar identical on every owner page. */
document.addEventListener('DOMContentLoaded', function () {
  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;
  const middle = document.querySelector('.dashboard-middle-grid');
  const revenue = middle?.querySelector('.revenue-panel');
  const recent = document.querySelector('.recent-orders-panel');
  const right = middle?.querySelector('.dashboard-right-stack');
  const orderStatus = document.querySelector('.order-status-panel');
  if (middle && revenue && recent && right && orderStatus) {
    const topProducts = right.querySelector('.top-products-panel');
    const delivery = right.querySelector('.gauge-panel');
    const bottom = document.querySelector('.dashboard-bottom-grid');
    if (topProducts && delivery && bottom) {
      middle.append(revenue, topProducts); bottom.append(recent, delivery, orderStatus); right.remove();
      document.querySelector('.shop-dashboard-main')?.classList.add('owner-dashboard-approved');
      const theme = document.createElement('link'); theme.rel = 'stylesheet';
      theme.href = '/shopOwner/shopowner.css/shopowner-dashboard-approved.css?v=1'; document.head.append(theme);
    }
  }
  const inbox = document.querySelector('.messages-layout');
  if (inbox) {
    const style = document.createElement('link'); style.rel = 'stylesheet';
    style.href = '/shopOwner/shopowner.css/shopowner-inbox-design.css?v=1'; document.head.append(style);
    const panel = inbox.querySelector('.conversations-panel');
    const search = document.getElementById('conversationSearch');
    const ar = document.documentElement.lang.startsWith('ar');
    const tools = document.createElement('div'); tools.className = 'owner-inbox-tools';
    const list = document.createElement('button'); list.type = 'button';
    list.innerHTML = '<i class="fa-solid fa-list" aria-hidden="true"></i>';
    list.setAttribute('aria-label', ar ? 'عرض قائمة المحادثات' : 'Toggle conversation list');
    list.setAttribute('aria-expanded', 'true');
    const find = document.createElement('button'); find.type = 'button';
    find.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
    find.setAttribute('aria-label', ar ? 'البحث في المحادثات' : 'Search conversations');
    const compact = value => {inbox.classList.toggle('owner-inbox-compact', value);list.setAttribute('aria-expanded', String(!value));};
    list.addEventListener('click', () => compact(!inbox.classList.contains('owner-inbox-compact')));
    find.addEventListener('click', () => {compact(false);search?.focus();});
    tools.append(list, find); panel?.prepend(tools);
    const placeSupport = () => {
      const support = document.getElementById('eloraTeamMessages');
      if (!support || !panel) return false;
      const footer = document.createElement('div'); footer.className = 'owner-inbox-support';
      panel.append(footer); footer.append(support); return true;
    };
    if (!placeSupport()) {
      const supportObserver = new MutationObserver(() => {if (placeSupport()) supportObserver.disconnect();});
      supportObserver.observe(document.body, {childList:true,subtree:true});
    }
    document.getElementById('conversationList')?.addEventListener('click', event => {
      if (event.target.closest('.conversation-item') && document.getElementById('chatContent')?.classList.contains('show')) compact(true);
    });
    const send = document.getElementById('sendMessageBtn');
    if (send) {const label = document.createElement('span');label.textContent = ar ? 'إرسال' : 'Send';send.append(label);}
  }
  // Keep the dashboard action in the title row, outside the old clipped top bar.
  const welcome = document.querySelector('.dashboard-welcome');
  const addProduct = document.querySelector('.dashboard-add-product, .dashboard-topbar .topbar-new');
  if (welcome && addProduct) {
    addProduct.classList.remove('topbar-new');
    addProduct.classList.add('btn', 'add-product-btn', 'dashboard-add-product');
    addProduct.replaceChildren();
    const icon = document.createElement('i'); icon.className = 'fa-solid fa-plus'; icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = document.documentElement.lang.startsWith('ar') ? 'إضافة منتج' : 'Add product';
    addProduct.append(icon, text); welcome.append(addProduct);
  }

  // One consistent primary creation action, retaining the original link or button and its listeners.
  const creationAction = document.querySelector('.products-header .add-product-btn, .dashboard-add-product, .dashboard-topbar .topbar-new, .categories-page-header .add-category-btn, .page-header a[href="shopowner-add-product.html"], #addServiceBtn, #addPackageBtn');
  if (creationAction && !document.documentElement.classList.contains('eb-in-popup')) {
    const ar = document.documentElement.lang.startsWith('ar');
    const kind = creationAction.id === 'addServiceBtn' ? 'service' : creationAction.id === 'addPackageBtn' ? 'package' : 'product';
    const label = ar ? ({product:'إضافة منتج',service:'إضافة خدمة',package:'إضافة باقة'})[kind] : 'Add ' + kind;
    creationAction.classList.add('owner-page-add');
    creationAction.classList.remove('topbar-new', 'products-header-add-icon', 'dashboard-add-product');
    creationAction.setAttribute('aria-label', label); creationAction.title = label;
    creationAction.innerHTML = '<i class="fa-solid fa-plus" aria-hidden="true"></i>';
    const caption = document.createElement('span'); caption.textContent = label;
    creationAction.append(caption);
    document.body.append(creationAction);
    const alignHeader = () => {
      const profile = document.querySelector('.so-header');
      if (!profile) return false;
      const group = document.createElement('div'); group.className = 'owner-header-actions';
      document.body.append(group); group.append(creationAction, profile);
      return true;
    };
    if (!alignHeader()) {
      const observer = new MutationObserver(() => {if (alignHeader()) observer.disconnect();});
      observer.observe(document.body, {childList:true,subtree:true});
    }
  }

  const nav = sidebar.querySelector('.sidebar-menu, .sidebar-nav, nav');
  if (nav) {
    const items = [
      ['shopowner-dashboard.html', 'Dashboard', 'fa-solid fa-house'],
      ['shopowner-ai-studio.html', 'AI Studio', 'fa-solid fa-wand-magic-sparkles'],
      ['shopowner-products.html', 'Products', 'fa-solid fa-box'],
      ['shopowner-inventory.html', 'Inventory', 'fa-solid fa-warehouse'],
      ['shopowner-categories.html', 'Categories', 'fa-solid fa-layer-group'],
      ['shopowner-orders.html', 'Orders', 'fa-solid fa-cart-shopping'],
      ['shopowner-messages.html', 'Messages', 'fa-regular fa-comments'],
      ['shopowner-reviews.html', 'Reviews', 'fa-solid fa-star'],
      ['shopowner-analytics.html', 'Analytics', 'fa-solid fa-chart-line'],
      ['shopowner-notifications.html', 'Notifications', 'fa-solid fa-bell'],
      ['shopowner-subscription.html', 'Subscription', 'fa-solid fa-repeat'],
      ['shopowner-profile.html', 'Profile', 'fa-solid fa-user']
    ];
    const owner=window.EventBoxAuth?.current();
    if(owner?.role==='ShopOwner'&&owner.accountApprovalStatus==='Approved'&&Array.isArray(owner.offerings)&&owner.offerings.includes('Services'))items.splice(4,0,['shopowner-services.html','Shop Services','fa-solid fa-concierge-bell']);
    const page = new URLSearchParams(location.search).get('page') || ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split('/').pop().toLowerCase();
    const activePage = ({
      'shopowner-add-product.html': 'shopowner-products.html',
      'shopowner-product-details.html': 'shopowner-products.html',
      'shopowner-add-service.html': 'shopowner-services.html',
      'shopowner-service-details.html': 'shopowner-services.html',
      'shopowner-order-details.html': 'shopowner-orders.html',
      'shopowner-order-tracking.html': 'shopowner-orders.html',
      'shopowner-returns-refunds.html': 'shopowner-orders.html',
      'shopowner-review-details.html': 'shopowner-reviews.html',
      'shopowner-feedback.html': 'shopowner-reviews.html',
      'shopowner-business-profile.html': 'shopowner-profile.html',
      'shopowner-settings.html': 'shopowner-profile.html'
    })[page] || page;

    window.EloraProviderNav?.remember(items);
    nav.setAttribute('aria-label', 'Shop owner navigation');
    nav.innerHTML = items.map(([href, label, icon]) => {
      const active = href === activePage;
      return `<a class="nav-item${active ? ' active' : ''}" href="${href}"${active ? ' aria-current="page"' : ''}><i class="${icon}" aria-hidden="true"></i><span>${label}</span></a>`;
    }).join('');
  }

  // Count pending store fulfillments, rather than every customer's complete order.
  const ordersLink = nav?.querySelector('a[href="shopowner-orders.html"]');
  if (ordersLink) {
    const badge = document.createElement('b');
    badge.className = 'owner-pending-orders-badge notranslate';
    badge.hidden = true;
    badge.style.cssText = 'margin-inline-start:auto;flex:0 0 auto;min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:20px;background:#700B12;color:#fff;display:inline-flex;align-items:center;justify-content:center;font:700 12px Arial,sans-serif;';
    ordersLink.append(badge);
    function refreshOrderBadge() {
      try {
        const owner = window.EventBoxAuth?.current();
        if (owner?.role !== 'ShopOwner') { badge.style.display='none'; return; }
        let pending;
        if (window.EventBoxShopOrders) pending=window.EventBoxShopOrders.list(owner.id).filter(o=>o.status==='Pending').length;
        else {
          const records=JSON.parse(localStorage.getItem('eb.orders')||'[]');
          const ids=new Set();
          for(const order of records) {
            const fulfillment=order.fulfillments?.[owner.id];
            const ownsItems=(order.items||[]).some(item=>['providerId','shopOwnerId','ownerId','storeId'].some(key=>item[key]!=null&&String(item[key])===String(owner.id)));
            if ((fulfillment||ownsItems) && (fulfillment?.status||order.status)==='Pending') ids.add(order.id);
          }
          pending=ids.size;
        }
        badge.textContent=String(pending);
        badge.hidden=pending===0;
        badge.style.display=pending ? 'inline-flex' : 'none';
        badge.setAttribute('aria-label',pending+' pending orders');
        badge.title=pending+' pending orders';
      } catch (_) { badge.hidden=true; badge.style.display='none'; }
    }
    refreshOrderBadge();
    window.addEventListener('eventbox:data-changed',refreshOrderBadge);
    window.addEventListener('storage',refreshOrderBadge);
    window.addEventListener('focus',refreshOrderBadge);
  }

  // Unread messages and notifications, counted like the customer account menu.
  if (nav?.querySelector('a[href="shopowner-messages.html"]')) {
    const unreadBadge = (href, words) => {
      const link = nav?.querySelector('a[href="' + href + '"]');
      if (!link) return () => {};
      const badge = document.createElement('b');
      badge.className = 'nav-count notranslate'; badge.hidden = true; link.append(badge);
      return count => {
        badge.hidden = !count; badge.style.display = count ? 'inline-flex' : 'none';
        badge.textContent = count > 99 ? '99+' : String(count);
        const label = count + ' ' + words[document.documentElement.lang.startsWith('ar') ? 1 : 0];
        badge.setAttribute('aria-label', label); badge.title = label;
      };
    };
    const showMessages = unreadBadge('shopowner-messages.html', ['unread messages', 'رسائل غير مقروءة']);
    const showNotifications = unreadBadge('shopowner-notifications.html', ['unread notifications', 'إشعارات غير مقروءة']);
    const unreadThreads = rows => (Array.isArray(rows) ? rows : []).reduce((sum, thread) => sum + Math.max(0, Number(thread.unread) || 0), 0);
    function refreshUnread() {
      const user = window.EventBoxAuth?.current();
      if (user?.role !== 'ShopOwner') { showMessages(0); showNotifications(0); return; }
      try { showNotifications(window.EventBoxMarketplace ? window.EventBoxMarketplace.notifications().filter(note => !note.read).length : window.EventBoxAuth.unreadCount(user.id)); } catch (_) { showNotifications(0); }
      // Most pages open without the conversations; the count then comes from the request below.
      try { const stored = localStorage.getItem('shopOwnerMessages'); if (stored !== null) showMessages(unreadThreads(JSON.parse(stored))); } catch (_) { showMessages(0); }
    }
    refreshUnread();
    ['eventbox:data-changed', 'storage', 'focus', 'pageshow'].forEach(name => window.addEventListener(name, refreshUnread));
    if (window.EventBoxAuth?.current()?.role === 'ShopOwner') {
      fetch('/shopOwner/api/state/refresh?keys=shopOwnerMessages', { credentials: 'same-origin', cache: 'no-store' })
        .then(response => response.json()).then(data => { const rows = data.keys?.shopOwnerMessages; if (Array.isArray(rows)) showMessages(unreadThreads(rows)); })
        .catch(() => { /* The badge is only a hint; the page works without it. */ });
    }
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

/* Desktop rail preference stays in the browser, outside server-synced business data. */
document.addEventListener('DOMContentLoaded', function () {
  const side = document.querySelector('body.shopowner-shell .sidebar');
  if (!side || side.dataset.foldReady) return;
  side.dataset.foldReady = '1';
  const nav = side.querySelector('nav');
  if (!nav) return;
  nav.id = 'owner-sidebar-navigation';
  const logout = side.querySelector('.logout-btn');
  if (logout) {
    logout.setAttribute('aria-label', document.documentElement.lang.startsWith('ar') ? 'تسجيل الخروج' : 'Log out');
    if (!logout.querySelector('i')) {
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-arrow-right-from-bracket'; icon.setAttribute('aria-hidden', 'true');
      logout.prepend(icon);
    }
  }
  // elora-provider-nav.js may already have drawn the button during the first paint.
  const drawn = side.querySelector('.owner-collapse-toggle');
  const button = drawn || document.createElement('button');
  button.type = 'button'; button.classList.add('owner-collapse-toggle');
  button.setAttribute('aria-controls', nav.id);
  button.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  if (!drawn) side.prepend(button);
  window.EloraProviderNav?.layout(side, button, side.querySelector('.logo, .sidebar-logo'));
  let collapsed = false;
  try { collapsed = localStorage.getItem('eb.ui.ownerSidebarCollapsed') === 'true'; } catch (_) {}
  function apply(animate) {
    window.EloraProviderNav?.set(collapsed, animate);
    document.body.classList.toggle('owner-sidebar-collapsed', collapsed);
    button.setAttribute('aria-expanded', String(!collapsed));
    const ar = document.documentElement.lang.startsWith('ar');
    const text = ar ? (collapsed ? 'فتح القائمة الجانبية' : 'طي القائمة الجانبية') : (collapsed ? 'Expand sidebar' : 'Collapse sidebar');
    button.setAttribute('aria-label', text); button.title = text;
    nav.querySelectorAll('a').forEach(link => {
      const label = link.querySelector('span')?.textContent.trim();
      if (label) { link.setAttribute('aria-label', label); link.title = collapsed ? label : ''; }
    });
  }
  button.addEventListener('click', () => {
    collapsed = !collapsed; apply(true);
    try { localStorage.setItem('eb.ui.ownerSidebarCollapsed', String(collapsed)); } catch (_) {}
  });
  apply();
});

/* Light / dark mode for the Shop Owner pages (a display preference kept only in this browser). */
(function () {
  const KEY = 'eb.ui.shopTheme';
  const read = () => window.EloraTheme?.get() === 'dark';
  const apply = dark => {
    document.body.classList.toggle('shop-dark', dark);
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(dark));
      btn.innerHTML = dark ? '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Light mode</span>' : '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Dark mode</span>';
    });
  };
  function toggle() { window.EloraTheme?.toggle(); apply(read()); }
  function init() {
    if (!document.body.classList.contains('shopowner-shell')) return;
    const sidebar = document.querySelector('.sidebar');
    const logout = sidebar && sidebar.querySelector('.logout-btn');
    if (sidebar) {
      const drawn = sidebar.querySelector('[data-theme-toggle]');
      const btn = drawn || document.createElement('button');
      btn.type = 'button'; btn.className = 'theme-toggle'; btn.setAttribute('data-theme-toggle', '');
      btn.addEventListener('click', toggle);
      if (!drawn) logout ? sidebar.insertBefore(btn, logout) : sidebar.appendChild(btn);
    }
    const bar = document.querySelector('.dashboard-topbar .topbar-new');
    if (bar && !document.querySelector('.dashboard-topbar [data-theme-toggle]')) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'topbar-icon-toggle'; btn.setAttribute('data-theme-toggle', ''); btn.title = 'Switch light / dark mode';
      btn.addEventListener('click', toggle);
      bar.insertAdjacentElement('afterend', btn);
    }
    apply(read());
    window.addEventListener('elora:theme-changed',()=>apply(read()));
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
