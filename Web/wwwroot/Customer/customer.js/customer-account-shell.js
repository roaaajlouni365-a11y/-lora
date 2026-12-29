/* Customer account pages: one floating glass bar replaces the site navbar and the old side menu.
   Guests who open an unprotected account page keep the site navbar. */
(() => {
  'use strict';
  const auth = window.EventBoxAuth, user = auth?.current(), main = document.querySelector('main');
  if (!user || user.role !== 'Customer' || !main || document.getElementById('customerAccountBar')) return;

  let arabic = false;
  try { arabic = localStorage.getItem('eb-lang') === 'ar'; } catch (_) {}
  const t = (en, ar) => arabic ? ar : en;
  const pageKey = ((window.EloraPagePath && window.EloraPagePath()) || location.pathname).split('/').pop().replace(/^customer-/, '').replace(/\.html$/, '');
  const activeRoute = pageKey.startsWith('order-') ? 'orders' : pageKey === 'booking-details' ? 'bookings' : pageKey === 'recipient-details' ? 'recipients' : pageKey;
  const url = route => 'customer-' + route + '.html';

  // Shown in the bar from the left; when room runs out the last ones move into More first.
  const MAIN = [['account', 'Overview', 'نظرة عامة'], ['profile', 'My Profile', 'ملفي الشخصي'], ['ai-studio', 'AI Studio', 'استوديو الذكاء'],
    ['orders', 'My Orders', 'طلباتي'], ['bookings', 'My Bookings', 'حجوزاتي'], ['wishlist', 'Favorites', 'المفضلة']];
  const MORE = [['reviews', 'Reviews', 'التقييمات'], ['reminders', 'My Reminders', 'تذكيراتي'], ['recipients', 'My Recipients', 'المستلمون'],
    ['subscription', 'Subscriptions', 'الاشتراكات'], ['payment-methods', 'Payment Methods', 'طرق الدفع'], ['settings', 'Settings', 'الإعدادات']];
  const ICONS = {
    account: 'M3.5 10.5 12 4l8.5 6.5V20h-6v-6h-5v6h-6z',
    profile: 'M12 11.5a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5zM4.5 20.5a7.5 7.5 0 0 1 15 0',
    'ai-studio': 'M11 3.5l1.9 5.6 5.6 1.9-5.6 1.9L11 18.5l-1.9-5.6L3.500 11l5.600-1.900zM18.500 16v5M16 18.500h5',
    orders: 'M5.500 8h13l1 12.500h-15zM8.500 8V7a3.500 3.500 0 0 1 7 0v1',
    bookings: 'M4 6h16v14.500H4zM8 3.500v4M16 3.500v4M4 10.500h16M9 15.500l2 2 4-4',
    wishlist: 'M12 20.500S3.500 15.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6.500-8.500 11.500-8.500 11.500z',
    'coordinator-messages': 'M4 5h16v11.500H10L5.500 20v-3.500H4zM8 9.500h8M8 12.500h5',
    notifications: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4',
    reviews: 'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z',
    reminders: 'M12 20.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15zM12 9v4l2.500 2M4 6l2.500-2.500M20 6l-2.500-2.500',
    recipients: 'M9 11.500a3.250 3.250 0 1 0 0-6.500 3.250 3.250 0 0 0 0 6.500zM3 19.500a6 6 0 0 1 12 0M16 5.300a3.250 3.250 0 0 1 0 5.900M17.500 14a6 6 0 0 1 3.500 5.500',
    subscription: 'M5 7.500h14v12H5zM5 11.500h14M12 7.500v12M12 7.500S7.500 7.500 7.500 5.200 11 3 12 7.500c1-4.500 4.500-4.500 4.500-2.300S12 7.500 12 7.500z',
    'payment-methods': 'M3.500 6h17v12.500h-17zM3.500 10h17M7 15h3.500',
    settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
    shop: 'M4 9.500 5.500 4h13L20 9.500M4 9.500a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0 2.700 2.700 0 0 0 5.300 0M5.500 12.500v8h13v-8',
    cart: 'M3 4.500h2.500L8 15.500h10l2-8H6.300M9.500 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM16.500 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    logout: 'M10 4H4.500v16H10M9.500 12H20M16 8l4 4-4 4',
    chevron: 'M7 10l5 5 5-5', menu: 'M4 7h16M4 12h16M4 17h16', close: 'M6 6l12 12M18 6 6 18'
  };
  function el(tag, cls, text) { const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node; }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); svg.classList.add('account-bar-icon', 'is-' + name);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', ICONS[name]); svg.append(path);
    return svg;
  }
  function button(cls, label, glyph) {
    const node = el('button', cls); node.type = 'button'; node.setAttribute('aria-label', label); node.title = label;
    if (glyph) node.append(icon(glyph));
    return node;
  }
  function link(route, label) {
    const node = el('a', 'account-bar-link'); node.href = url(route); node.dataset.route = route;
    node.append(icon(route), el('span', 'account-bar-label', label));
    if (route === activeRoute) node.setAttribute('aria-current', 'page');
    return node;
  }

  // ---- Page frame -----------------------------------------------------------------------------------
  document.body.classList.add('el-account-shell');
  document.documentElement.dir = arabic ? 'rtl' : 'ltr';
  document.documentElement.lang = arabic ? 'ar' : 'en';
  main.classList.add('account-content');
  if (pageKey === 'account') { main.className = 'account-content'; main.replaceChildren(); }
  main.querySelectorAll('.profile-menu,.account-navigation').forEach(node => node.remove());
  const shell = el('div', 'account-shell');
  main.before(shell);
  shell.append(main);

  // ---- The bar --------------------------------------------------------------------------------------
  const name = user.name || [user.firstName, user.lastName].filter(Boolean).join(' ') || t('My Account', 'حسابي');
  const bar = el('header', 'account-bar notranslate');
  bar.id = 'customerAccountBar';
  bar.setAttribute('translate', 'no');

  const logo = el('a', 'account-bar-logo');
  logo.href = url('home'); logo.setAttribute('aria-label', t('Élora home', 'الصفحة الرئيسية لإيلورا'));
  const wordmark = el('span', 'eb-wordmark notranslate', 'Élora'); wordmark.lang = 'fr';
  logo.append(wordmark);

  const menu = el('nav', 'account-bar-menu');
  menu.id = 'customerAccountNavigation';
  menu.setAttribute('aria-label', t('My account navigation', 'قائمة حسابي'));
  const drawerHead = el('div', 'account-bar-drawer-head');
  const drawerClose = button('account-bar-tool', t('Close menu', 'إغلاق القائمة'), 'close');
  drawerHead.append(el('strong', '', t('My Account', 'حسابي')), drawerClose);
  const track = el('div', 'account-bar-track');
  const pill = el('span', 'account-bar-pill'); pill.setAttribute('aria-hidden', 'true');
  const list = el('ul', 'account-bar-links');
  const more = el('div', 'account-bar-more');
  const moreButton = el('button', 'account-bar-link account-bar-more-button');
  moreButton.type = 'button';
  moreButton.append(el('span', 'account-bar-label', t('More', 'المزيد')), icon('chevron'));
  const morePanel = el('ul', 'account-bar-drop');
  morePanel.id = 'customerAccountMore';
  const row = ([route, en, ar]) => { const li = el('li'); li.append(link(route, t(en, ar))); return li; };
  const movable = MAIN.map(row);
  list.append(...movable);
  morePanel.append(...MORE.map(row));
  more.append(moreButton, morePanel);
  track.append(pill, list, more);
  const prefs = el('div', 'account-bar-prefs');
  menu.append(drawerHead, track, prefs);

  const tools = el('div', 'account-bar-tools');
  const tool = (route, label) => {
    const node = el('a', 'account-bar-tool'); node.href = url(route); node.dataset.route = route; node.append(icon(route));
    node.title = label; node.setAttribute('aria-label', label);
    if (route === activeRoute) node.setAttribute('aria-current', 'page');
    return node;
  };
  const switches = el('div', 'account-bar-switches');
  const person = el('div', 'account-bar-person');
  const avatar = () => {
    const face = el('span', 'account-bar-avatar', name.split(/\s+/).slice(0, 2).map(part => part[0]).join(''));
    const photo = String(user.profileImage || '').trim();
    if (/^(data:image\/(png|jpe?g|webp|gif);base64,|https?:|\/(?!\/))/i.test(photo)) {
      const img = el('img'); img.alt = ''; img.src = photo; img.addEventListener('error', () => img.remove(), { once: true }); face.append(img);
    }
    return face;
  };
  const personButton = button('account-bar-avatar-button', t('Account menu', 'قائمة الحساب'));
  personButton.append(avatar());
  const personPanel = el('div', 'account-bar-drop account-bar-person-drop');
  personPanel.id = 'customerAccountPerson';
  const card = el('div', 'account-bar-identity'), copy = el('div');
  copy.append(el('strong', '', name), el('small', '', user.email || ''));
  card.append(avatar(), copy);
  // The site navbar is gone from these pages, so the way back to shopping stays here.
  const plain = (route, label, glyph) => { const node = link(route, label); node.querySelector('svg').replaceWith(icon(glyph)); return node; };
  ICONS.categories = ICONS.shop;
  const signOut = el('button', 'account-bar-link account-bar-signout');
  signOut.type = 'button';
  signOut.append(icon('logout'), el('span', 'account-bar-label', t('Logout', 'تسجيل الخروج')));
  signOut.addEventListener('click', () => window.EventBoxCustomerSignOut());
  personPanel.append(card, plain('categories', t('Shop', 'تسوّق الهدايا'), 'shop'), plain('cart', t('Cart', 'السلة'), 'cart'), signOut);
  person.append(personButton, personPanel);
  const hamburger = button('account-bar-tool account-bar-hamburger', t('Open menu', 'فتح القائمة'), 'menu');
  tools.append(tool('coordinator-messages', t('Messages', 'الرسائل')), tool('notifications', t('Notifications', 'الإشعارات')), switches, person, hamburger);
  bar.append(logo, menu, tools);
  const shade = el('div', 'account-bar-shade');
  shell.before(bar, shade);

  // ---- Dropdowns ------------------------------------------------------------------------------------
  const dropdowns = [[more, moreButton, morePanel], [person, personButton, personPanel]];
  function setOpen(entry, open) {
    entry[0].classList.toggle('is-open', open);
    entry[1].setAttribute('aria-expanded', String(open));
  }
  const closeAll = except => dropdowns.forEach(entry => { if (entry !== except) setOpen(entry, false); });
  dropdowns.forEach(entry => {
    entry[1].setAttribute('aria-controls', entry[2].id);
    setOpen(entry, false);
    entry[1].addEventListener('click', () => { closeAll(entry); setOpen(entry, !entry[0].classList.contains('is-open')); });
    entry[0].addEventListener('focusout', event => { if (event.relatedTarget && !entry[0].contains(event.relatedTarget)) setOpen(entry, false); });
  });
  document.addEventListener('pointerdown', event => { if (!event.target.closest?.('.account-bar-more,.account-bar-person')) closeAll(); });

  // ---- Phone drawer ---------------------------------------------------------------------------------
  const phone = matchMedia('(max-width: 767px)');
  hamburger.setAttribute('aria-controls', menu.id);
  function drawer(open, refocus = true) {
    document.body.classList.toggle('account-drawer-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    menu.inert = phone.matches && !open;
    if (open) { closeAll(); drawerClose.focus(); } else if (refocus) hamburger.focus();
  }
  hamburger.addEventListener('click', () => drawer(true));
  drawerClose.addEventListener('click', () => drawer(false));
  shade.addEventListener('click', () => drawer(false));
  document.addEventListener('keydown', event => {
    const drawerOpen = document.body.classList.contains('account-drawer-open');
    if (event.key === 'Escape') {
      const open = dropdowns.find(entry => entry[0].classList.contains('is-open'));
      if (open) { setOpen(open, false); open[1].focus(); } else if (drawerOpen) drawer(false);
    }
    if (event.key === 'Tab' && drawerOpen) {
      const stops = [...menu.querySelectorAll('a,button')].filter(node => node.offsetParent), first = stops[0], last = stops.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  // ---- Fitting the links and the sliding active marker ----------------------------------------------
  function markActive() {
    const current = track.querySelector('[aria-current=page]');
    moreButton.classList.toggle('has-current', !phone.matches && !!current && morePanel.contains(current));
    more.classList.toggle('has-news', [...morePanel.querySelectorAll('.account-bar-count')].some(count => !count.hidden));
    return !current ? null : morePanel.contains(current) ? moreButton : current;
  }
  function placePill(target) {
    pill.hidden = !target || phone.matches;
    if (pill.hidden) return;
    const box = target.getBoundingClientRect(), base = track.getBoundingClientRect();
    pill.style.width = box.width + 'px';
    pill.style.transform = 'translateX(' + (box.left - base.left) + 'px)';
  }
  function fit() {
    list.append(...movable);
    if (!phone.matches) for (let i = movable.length - 1; i >= 0 && list.offsetWidth + more.offsetWidth + 2 > track.clientWidth; i--) morePanel.prepend(movable[i]);
    placePill(markActive());
  }
  function layout() {
    (phone.matches ? prefs : tools.querySelector('.account-bar-person')).before(switches);
    if (phone.matches) prefs.append(switches);
    drawer(false, false);
    fit();
  }
  layout();
  phone.addEventListener('change', layout);
  // The links change width with the window and also with the theme's font.
  const resized = new ResizeObserver(fit);
  resized.observe(bar); resized.observe(list); resized.observe(moreButton);
  document.fonts?.ready.then(fit);

  // The marker starts from the page the customer came from and slides to this one.
  const FROM = 'eb.ui.accountNavFrom';
  let from = null;
  try { from = sessionStorage.getItem(FROM); sessionStorage.setItem(FROM, activeRoute); } catch (_) {}
  const target = markActive(), start = from && from !== activeRoute && track.querySelector('[data-route="' + CSS.escape(from) + '"]');
  if (start && target) {
    placePill(morePanel.contains(start) ? moreButton : start);
    pill.getBoundingClientRect();
    requestAnimationFrame(() => requestAnimationFrame(() => { pill.classList.add('is-sliding'); placePill(markActive()); }));
  } else requestAnimationFrame(() => pill.classList.add('is-sliding'));

  // The site's own language and theme buttons move into the bar with the listeners they already have,
  // and the site navbar leaves once the shared scripts have finished with it.
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('header.navbar')?.remove();
    for (const selector of ['.eb-lang-toggle', '.eb-theme-toggle']) {
      const control = document.querySelector(selector);
      if (control) { control.classList.add('account-bar-tool'); switches.append(control); }
    }
    fit();
  });

  // ---- Live unread badges ---------------------------------------------------------------------------
  const rows = key => { const value = auth.read(key, []); return Array.isArray(value) ? value : []; };
  function badge(route, count, label) {
    const node = bar.querySelector('[data-route="' + route + '"]');
    if (!node) return;
    let mark = node.querySelector('.account-bar-count');
    if (!mark) { mark = el('span', 'account-bar-count'); mark.setAttribute('aria-hidden', 'true'); node.append(mark); }
    mark.hidden = count === 0;
    mark.textContent = count > 99 ? '99+' : String(count);
    const title = label + (count ? ' (' + count + ' ' + t('new', 'جديد') + ')' : '');
    node.title = title; node.setAttribute('aria-label', title);
  }
  function badges() {
    const news = auth.notifications(user.id).filter(n => !n.read && !n.isRead && !n.dismissed && (!n.recipientRole || n.recipientRole === 'Customer'));
    const coordinator = rows('eb.coordinatorMessages').filter(m => String(m.customerId) === String(user.id) && String(m.senderId) !== String(user.id) && !m.readByCustomer).length;
    const unread = key => rows(key).reduce((sum, thread) => sum + Math.max(0, Number(thread.unread) || 0), 0);
    badge('coordinator-messages', coordinator + unread('customerShopMessages') + unread('supportMessages'), t('Messages', 'الرسائل'));
    badge('bookings', news.filter(n => /BOOKING/i.test(n.type || n.eventType || '')).length, t('My Bookings', 'حجوزاتي'));
    badge('notifications', news.length, t('Notifications', 'الإشعارات'));
    fit();
  }
  badges();
  for (const event of ['eventbox:data-changed', 'storage', 'focus', 'pageshow']) window.addEventListener(event, badges);

  // ---- Page extras ----------------------------------------------------------------------------------
  if (pageKey !== 'account' && !main.querySelector('.account-page-back,.recipient-back')) {
    const back = el('a', 'account-page-back account-shared-back', '← Back');
    back.href = url('account'); back.setAttribute('aria-label', 'Back to account overview');
    main.prepend(back);
  }
  if (pageKey === 'recipients' && new URLSearchParams(location.search).get('action') === 'add') document.getElementById('addRecipientBtn')?.click();
  const extra = pageKey === 'bookings' ? 'customer-history-modal.js?v=phase3-ux1' : pageKey === 'account' ? 'customer-account-overview.js?v=1' : '';
  if (extra) { const script = el('script'); script.src = '../customer.js/' + extra; document.body.append(script); }
})();
