/* Admin side menu in the customer account style: name on top, grouped links with line icons, folds to icons.
   Loaded in the head so the saved state applies before the first paint. admin-shell.js still owns the links;
   this file only arranges them, so counters, permissions and addresses stay as they are. */
(() => {
  'use strict';
  const root = document.documentElement, KEY = 'eb.ui.adminNavCollapsed';
  try { root.classList.toggle('admin-nav-folded', localStorage.getItem(KEY) === 'true'); } catch (_) {}
  const arabic = () => { try { return localStorage.getItem('eb-lang') === 'ar'; } catch (_) { return false; } };

  const GROUPS = [
    ['Monitor', 'المتابعة', ['dashboard', 'analytics']],
    ['Operations', 'العمليات', ['customers', 'providers', 'coordinators', 'orders', 'bookings', 'payments', 'subscriptions']],
    ['Catalog', 'الكتالوج', ['products', 'categories', 'services']],
    ['Engagement', 'التواصل', ['reviews', 'feedback', 'messages']],
    ['Settings', 'الإعدادات', ['profile', 'settings']]
  ];
  const ICONS = {
    dashboard: 'M3 10l9-7 9 7v11h-6v-7H9v7H3z',
    analytics: 'M4 3v18h17 M8 15l4-5 3 3 5-7',
    customers: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21v-2a7 7 0 0 1 14 0v2 M16 3.5a4 4 0 0 1 0 7 M19 14a6 6 0 0 1 3 5v2',
    providers: 'M4 10v11h16V10 M3 3h18l1 6a3 3 0 0 1-5 1 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-1z M10 21v-6h4v6',
    coordinators: 'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16 M12 12.5l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 14.8l2-.3z',
    products: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
    categories: 'M3 3h9l9 9-9 9-9-9z M7.5 8.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    services: 'M3 18h18 M5 18a7 7 0 0 1 14 0 M12 11V8 M10 8h4 M2 21h20',
    orders: 'M5 7h14l2 14H3L5 7z M8 7V5a4 4 0 0 1 8 0v2',
    bookings: 'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16 M8 15l3 3 5-5',
    payments: 'M3 6h18v15H3z M3 6V3h15 M15 12h6v5h-6z',
    subscriptions: 'M3 5h18v14H3z M3 10h18 M6 15h5',
    reviews: 'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
    feedback: 'M12 3a9 8 0 1 1-4 15l-5 3 1.5-5A8 8 0 0 1 12 3z M8 11h.01 M12 11h.01 M16 11h.01',
    messages: 'M3 3h18v14H8l-5 4V3z M7 8h10 M7 12h7',
    profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 22v-3a8 8 0 0 1 16 0v3',
    settings: 'M3 6h18 M3 12h18 M3 18h18 M7 3v6 M16 9v6 M9 15v6',
    logout: 'M9 3H3v18h6 M9 12h12 M16 7l5 5-5 5',
    fold: 'M4 6h16 M4 12h16 M4 18h16'
  };
  const make = (tag, className, text) => { const node = document.createElement(tag); node.className = className; if (text) node.textContent = text; return node; };
  function lineIcon(name) {
    const box = document.createElement('template');
    box.innerHTML = '<svg class="side-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICONS[name] || ICONS.dashboard) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return box.content.firstChild;
  }
  // Links that admin-shell.js would otherwise add after the page is drawn. Same addresses, so it finds them and adds nothing.
  const LATE_LINKS = [
    ['coordinators', 'admin-coordinators.html', 'Event Coordinators', 'منسقو الفعاليات'],
    ['categories', 'admin-categories.html', 'Categories', 'التصنيفات'],
    ['reviews', 'admin-reviews.html', 'Reviews', 'التقييمات'],
    ['feedback', 'admin-feedback.html', 'Feedback', 'الملاحظات'],
    ['messages', 'admin-messages.html', 'Messages', 'الرسائل والدعم']
  ];
  // The counters and scroll position of the last page, shown until this page has read its own.
  const LAST = 'eb.ui.adminNavLast';
  const readLast = () => { try { return JSON.parse(sessionStorage.getItem(LAST)) || {}; } catch (_) { return {}; } };
  const signedInName = () => {
    const current = window.EventBoxAuth?.current?.()?.name;
    if (current) return current;
    try { return JSON.parse(document.getElementById('elora-page-state').textContent).user?.name; } catch (_) { return ''; }
  };
  const keyOf = link => (link.getAttribute('href') || '').split(/[?#]/)[0].split('/').pop().replace(/^admin-/, '').replace(/\.html$/, '');

  // Groups the links. Moves nothing when they are already in order, so it can run after every menu change.
  function arrange(nav) {
    const links = new Map();
    for (const link of nav.querySelectorAll(':scope > a[href]')) {
      const key = keyOf(link);
      if (links.has(key)) links.set(key + ' ' + links.size, link); else links.set(key, link);
      if (!link.querySelector('.side-icon')) { link.querySelector(':scope > i')?.remove(); link.prepend(lineIcon(key)); }
    }
    const wanted = [];
    GROUPS.forEach(([name, nameAr, keys], index) => {
      const own = keys.filter(key => links.has(key)).map(key => { const link = links.get(key); links.delete(key); return link; });
      if (index === GROUPS.length - 1) own.push(...links.values());
      if (!own.length) return;
      let title = nav.querySelector(':scope > .side-group[data-group="' + name + '"]');
      if (!title) { title = make('p', 'side-group notranslate', arabic() ? nameAr : name); title.dataset.group = name; title.setAttribute('translate', 'no'); }
      wanted.push(title, ...own);
    });
    if (wanted.some((node, index) => nav.children[index] !== node)) nav.prepend(...wanted);
  }

  function build() {
    const side = document.querySelector('aside.sidebar'), nav = side?.querySelector('nav');
    if (!nav || side.querySelector('.side-head')) return;
    const last = readLast();
    side.classList.add('admin-side');
    if (!side.id) side.id = 'adminSideMenu';

    const head = make('div', 'side-head'), fold = make('button', 'side-fold');
    fold.type = 'button'; fold.setAttribute('aria-controls', side.id); fold.append(lineIcon('fold'));
    head.append(fold);
    const logo = side.querySelector('.logo');
    if (logo) {
      // The same wordmark eventbox-brand.js draws; eb-brand tells it the logo is ready.
      if (!logo.classList.contains('eb-brand')) {
        const mark = make('span', 'eb-wordmark notranslate', 'Élora'); mark.lang = 'fr'; mark.setAttribute('translate', 'no');
        (logo.querySelector('h2') || logo).replaceChildren(mark); logo.classList.add('eb-brand');
      }
      head.append(logo);
    }

    const identity = make('div', 'side-identity notranslate'), initials = make('span', 'side-initials'), name = document.createElement('strong');
    identity.setAttribute('translate', 'no'); initials.setAttribute('aria-hidden', 'true');
    identity.append(initials, name, make('small', '', arabic() ? 'لوحة الإدارة' : 'Admin Panel'));
    side.prepend(head, identity);
    const paintName = () => {
      const full = signedInName() || (arabic() ? 'المدير' : 'Administrator');
      if (name.textContent === full) return;
      name.textContent = full;
      initials.textContent = full.trim().split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase();
    };
    paintName();
    for (const event of ['eventbox:data-changed', 'eventbox:session-changed', 'storage']) window.addEventListener(event, paintName);

    const logout = side.querySelector('.logout-btn');
    if (logout) {
      logout.querySelector('i')?.remove(); logout.prepend(lineIcon('logout'));
      for (const child of [...logout.childNodes]) if (child.nodeType === 3 && child.textContent.trim()) { const text = document.createElement('span'); text.textContent = child.textContent.trim(); child.replaceWith(text); }
    }

    const present = new Set([...nav.querySelectorAll(':scope > a[href]')].map(keyOf));
    for (const [key, href, text, textAr] of LATE_LINKS) {
      if (present.has(key)) continue;
      const link = make('a', 'nav-item'), title = document.createElement('span');
      link.setAttribute('href', href); title.textContent = arabic() ? textAr : text; link.append(title); nav.append(link);
    }
    const here = keyOf({ getAttribute: () => location.pathname.toLowerCase() });
    for (const link of nav.querySelectorAll(':scope > a[href]')) {
      const key = keyOf(link), saved = last.badges?.[key];
      if (key === here) link.setAttribute('aria-current', 'page');
      if (saved && !link.querySelector('small')) link.append(make('small', saved[0], saved[1]));
    }
    arrange(nav);
    side.scrollTop = last.scroll || 0;
    window.addEventListener('pagehide', () => {
      const badges = {};
      for (const badge of nav.querySelectorAll('a > :is(.admin-pending-count,.support-unread)')) if (!badge.hidden && badge.textContent) badges[keyOf(badge.parentElement)] = [badge.className, badge.textContent];
      try { sessionStorage.setItem(LAST, JSON.stringify({ scroll: side.scrollTop, badges })); } catch (_) {}
    });
    new MutationObserver(() => arrange(nav)).observe(nav, { childList: true });

    const label = () => {
      const folded = root.classList.contains('admin-nav-folded');
      const text = folded ? (arabic() ? 'توسيع القائمة' : 'Expand sidebar') : (arabic() ? 'طي القائمة' : 'Collapse sidebar');
      fold.title = text; fold.setAttribute('aria-label', text); fold.setAttribute('aria-expanded', String(!folded));
    };
    label();
    fold.addEventListener('click', () => {
      root.classList.add('admin-nav-animate');
      const folded = root.classList.toggle('admin-nav-folded');
      setTimeout(() => root.classList.remove('admin-nav-animate'), 320);
      try { localStorage.setItem(KEY, String(folded)); } catch (_) {}
      label();
    });
  }
  // Resting the mouse on a menu link fetches that page in the background, so the click does not wait for the server.
  function prepareOnHover() {
    if (root.classList.contains('eb-in-popup') || !HTMLScriptElement.supports?.('speculationrules')) return;
    const rules = document.createElement('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({ prefetch: [{ where: { selector_matches: '.admin-side nav a.nav-item:not([aria-current=page])' }, eagerness: 'moderate' }] });
    document.head.append(rules);
  }
  // Build the menu the moment its markup is read, before the browser draws it, so it looks the same on every page.
  const early = new MutationObserver(() => {
    const side = document.querySelector('aside.sidebar');
    if (side?.nextSibling) { early.disconnect(); build(); }
  });
  early.observe(root, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => { early.disconnect(); build(); });
  document.addEventListener('DOMContentLoaded', prepareOnHover);
})();
