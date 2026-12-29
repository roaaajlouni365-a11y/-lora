/* Customer details inside the shared popup (eventbox-core.js opens it, admin-popup-host.js loads the template).
   The view is drawn in a shadow root, so the many shared Admin and dark-mode sheets cannot reshape it and its own
   styles (admin-customer-details.css) cannot reach any other page. The data comes from EventBoxMarketplace only. */
(() => {
  'use strict';
  const RECENT = 5, PAGE = 10, RETURN_KEY = 'eb.ui.customerDetailsTab';
  let arabic = false;
  try { arabic = localStorage.getItem('eb-lang') === 'ar'; } catch (_) {}
  const t = (en, ar) => arabic ? ar : en;
  const customerId = new URLSearchParams(location.search).get('id');

  // ---- Small builders: text always goes in as text, never as markup -----------------------------------
  function h(tag, attributes, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
      else node.setAttribute(name, value === true ? '' : value);
    }
    node.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
    return node;
  }
  const PATHS = {
    mail: 'M3 5h18v14H3z M3 6l9 7 9-7', phone: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',
    pin: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z M12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
    calendar: 'M4 5h16v16H4z M8 2v5 M16 2v5 M4 10h16', wallet: 'M3 6h18v14H3z M3 6V4h14v2 M15 11h6v4h-6z',
    box: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    copy: 'M9 9h12v12H9z M5 15H3V3h12v2', done: 'M5 12l5 5L20 7', arrow: 'M4 12h16 M14 6l6 6-6 6', message: 'M3 4h18v13H9l-5 4v-4H3z',
    manage: 'M4 7h9 M17 7h3 M4 17h3 M11 17h9 M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M9 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', alert: 'M12 3l10 18H2z M12 10v5 M12 18v.01'
  };
  function icon(name) {
    const box = document.createElement('template');
    box.innerHTML = '<svg class="icon icon-' + name + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + PATHS[name] + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return box.content.firstChild;
  }

  // ---- Values --------------------------------------------------------------------------------------
  const money = value => 'JOD ' + (Number(value) || 0).toFixed(2);
  function day(value) {
    if (!value) return '–';
    const date = new Date(String(value).length > 10 ? value : value + 'T00:00:00');
    return Number.isNaN(date.getTime()) ? '–' : date.toLocaleDateString(arabic ? 'ar-JO-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  const initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(word => [...word][0] || '').join('').toUpperCase();
  const WORDS = {
    active: 'نشط', suspended: 'موقوف', deleted: 'محذوف', pending: 'قيد الانتظار', confirmed: 'مؤكد', accepted: 'مقبول', approved: 'معتمد', preparing: 'قيد التجهيز',
    processing: 'قيد المعالجة', 'in progress': 'قيد التنفيذ', ready: 'جاهز', 'out for delivery': 'قيد التوصيل', delivered: 'تم التسليم', completed: 'مكتمل',
    cancelled: 'ملغي', canceled: 'ملغي', rejected: 'مرفوض', declined: 'مرفوض', failed: 'فشل', paid: 'مدفوع', succeeded: 'مدفوع', unpaid: 'غير مدفوع', refunded: 'مسترد',
    new: 'زبون جديد', regular: 'زبون دائم', vip: 'زبون مميز'
  };
  const word = value => arabic ? WORDS[String(value).toLowerCase()] || value : value;
  const TONES = {
    good: ['active', 'completed', 'delivered', 'paid', 'succeeded', 'confirmed', 'accepted', 'approved', 'ready'],
    wait: ['pending', 'unpaid', 'preparing', 'processing', 'in progress', 'out for delivery'],
    bad: ['cancelled', 'canceled', 'rejected', 'declined', 'failed', 'suspended', 'deleted', 'expired']
  };
  function badge(value, dot) {
    const key = String(value).toLowerCase(), tone = Object.keys(TONES).find(name => TONES[name].includes(key)) || 'plain';
    return h('span', { class: 'badge ' + tone + (dot ? ' has-dot' : '') }, word(value));
  }
  function identifier(value) {
    const id = String(value), button = h('button', { type: 'button', class: 'copy', title: t('Copy ID', 'نسخ الرقم'), 'aria-label': t('Copy ID ', 'نسخ الرقم ') + id }, icon('copy'));
    button.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(id); } catch (_) { say(t('The ID could not be copied.', 'تعذّر نسخ الرقم.')); return; }
      button.replaceChildren(icon('done')); say(t('ID copied.', 'تم نسخ الرقم.'));
      setTimeout(() => button.replaceChildren(icon('copy')), 1600);
    });
    return h('span', { class: 'id' }, h('bdi', { dir: 'ltr', title: '#' + id }, '#' + id), button);
  }

  // ---- The shared popup around this page -----------------------------------------------------------------
  let layer = null;
  try { layer = window.frameElement?.closest('#eventboxPageDialog') || null; } catch (_) {}
  const closeButton = layer?.querySelector('.eb-dialog-close');
  function dressDialog() {
    if (!layer) return;
    const top = layer.ownerDocument, title = layer.querySelector('#ebDialogTitle'), before = title.textContent;
    const heading = top.createElement('strong'), subtitle = top.createElement('small');
    heading.textContent = t('Customer details', 'تفاصيل الزبون'); subtitle.textContent = t('Customer profile', 'ملف الزبون');
    const show = () => {
      if (gone) return;
      title.classList.add('notranslate'); title.setAttribute('translate', 'no'); title.replaceChildren(heading, subtitle);
      layer.dataset.view = 'customer-details'; layer.dir = arabic ? 'rtl' : 'ltr';
    };
    let gone = false;
    if (top.getElementById('customerDetailsDialogCss')) show();
    else {
      const css = top.createElement('link');
      css.id = 'customerDetailsDialogCss'; css.rel = 'stylesheet'; css.href = '/Admin/admin.css/admin-customer-details-dialog.css?v=1';
      css.addEventListener('load', show); css.addEventListener('error', show); top.head.append(css);
    }
    // While the window is open the page behind it cannot be reached with the keyboard.
    const behind = [...top.body.children].filter(node => node !== layer && !node.inert && !node.matches('.eb-lang-toggle,.eb-theme-toggle'));
    behind.forEach(node => { node.inert = true; });
    window.addEventListener('pagehide', () => {
      gone = true;
      behind.forEach(node => { node.inert = false; });
      delete layer.dataset.view; layer.removeAttribute('dir'); title.textContent = before;
    }, { once: true });
  }

  // ---- State and shell --------------------------------------------------------------------------------
  let root, view, live, customer = null, orders = [], bookings = [], tab = 'overview', managing = false, drawn = '';
  const shown = { orders: PAGE, bookings: PAGE };
  function say(message) { live.textContent = ''; live.textContent = message; live.classList.add('is-shown'); clearTimeout(say.timer); say.timer = setTimeout(() => live.classList.remove('is-shown'), 2400); }
  function state(name, title, text, action) {
    view.replaceChildren(h('section', { class: 'state', role: name === 'alert' ? 'alert' : null }, icon(name), h('h2', {}, title), h('p', {}, text), action));
  }
  function read() {
    const store = window.EventBoxMarketplace, own = row => String(row.customerId ?? row.customer?.id) === customerId;
    const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000, newest = (a, b) => (Date.parse(b.createdAt || b.date) || 0) - (Date.parse(a.createdAt || a.date) || 0);
    customer = customerId ? store.customers().find(item => String(item.id) === customerId) || null : null;
    // Same rule as the customers list: an account from the last 30 days is a new customer.
    if (customer && Date.parse(customer.joinedAt) > monthAgo) customer = { ...customer, type: 'New' };
    orders = customer ? store.orders().filter(own).sort(newest) : [];
    bookings = customer ? store.bookings().filter(own).sort(newest) : [];
  }

  // ---- Tables -------------------------------------------------------------------------------------------
  function open(page, id) {
    // "Back" in the window returns to the tab the record was opened from.
    try { sessionStorage.setItem(RETURN_KEY, JSON.stringify({ id: customerId, tab, shown })); } catch (_) {}
    window.EventBoxPopup.navigate(page + '?id=' + encodeURIComponent(id));
  }
  function detailLink(page, id, label) {
    return h('a', {
      class: 'view', href: page + '?id=' + encodeURIComponent(id), title: label, 'aria-label': label + ' #' + id,
      onclick: event => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); open(page, id); }
    }, icon('eye'), h('span', {}, label));
  }
  const KINDS = {
    orders: {
      icon: 'box', name: () => t('orders', 'الطلبات'), rows: () => orders,
      recent: () => t('Recent orders', 'آخر الطلبات'), all: () => t('View all orders', 'عرض كل الطلبات'),
      empty: () => [t('No orders yet', 'لا توجد طلبات بعد'), t('This customer hasn’t placed any orders.', 'لم يطلب هذا الزبون أي منتج بعد.')],
      columns: () => [
        [t('Order ID', 'رقم الطلب'), row => identifier(row.id), 'wide'], [t('Date', 'التاريخ'), row => day(row.date)],
        [t('Total', 'الإجمالي'), row => h('bdi', { class: 'money' }, money(row.total))], [t('Payment', 'الدفع'), row => badge(row.paymentStatus)],
        [t('Status', 'الحالة'), row => badge(row.status)], [t('Action', 'الإجراء'), row => detailLink('admin-order-details.html', row.id, t('View order', 'عرض الطلب')), 'last']
      ]
    },
    bookings: {
      icon: 'calendar', name: () => t('bookings', 'الحجوزات'), rows: () => bookings,
      recent: () => t('Recent bookings', 'آخر الحجوزات'), all: () => t('View all bookings', 'عرض كل الحجوزات'),
      empty: () => [t('No bookings yet', 'لا توجد حجوزات بعد'), t('This customer hasn’t booked any services.', 'لم يحجز هذا الزبون أي خدمة بعد.')],
      columns: () => [
        [t('Service', 'الخدمة'), row => h('span', { class: 'name', title: row.serviceName }, row.serviceName), 'wide'], [t('Booking ID', 'رقم الحجز'), row => identifier(row.id), 'wide'],
        [t('Date', 'التاريخ'), row => day(row.bookingDate || row.date)], [t('Time', 'الوقت'), row => h('bdi', {}, row.bookingTime || row.time || '–')],
        [t('Amount', 'المبلغ'), row => h('bdi', { class: 'money' }, money(row.amount))], [t('Status', 'الحالة'), row => badge(row.status)],
        [t('Action', 'الإجراء'), row => detailLink('admin-booking-details.html', row.id, t('View booking', 'عرض الحجز')), 'last']
      ]
    }
  };
  function table(kind, rows, caption) {
    const columns = kind.columns();
    return h('div', { class: 'table' }, h('table', {},
      h('caption', {}, caption),
      h('thead', {}, h('tr', {}, columns.map(([label, , size]) => h('th', { scope: 'col', class: size || null }, label)))),
      h('tbody', {}, rows.map(row => h('tr', {}, columns.map(([label, cell, size]) => h('td', { 'data-label': label, class: size || null }, cell(row))))))));
  }
  function empty(kind) {
    const [title, text] = kind.empty();
    return h('div', { class: 'empty' }, icon(kind.icon), h('strong', {}, title), h('p', {}, text));
  }
  function recent(key) {
    const kind = KINDS[key], rows = kind.rows();
    return h('section', { class: 'card' },
      h('header', {}, icon(kind.icon), h('h2', {}, kind.recent()), rows.length > 0 && h('button', { type: 'button', class: 'more-link', onclick: () => select(key, true) }, kind.all(), icon('arrow'))),
      rows.length ? table(kind, rows.slice(0, RECENT), kind.recent()) : empty(kind));
  }
  function all(key) {
    const kind = KINDS[key], rows = kind.rows(), left = rows.length - shown[key];
    if (!rows.length) return h('section', { class: 'card' }, empty(kind));
    return h('section', { class: 'card' }, table(kind, rows.slice(0, shown[key]), kind.name()),
      h('footer', {}, h('span', {}, t(`Showing ${Math.min(shown[key], rows.length)} of ${rows.length}`, `عرض ${Math.min(shown[key], rows.length)} من ${rows.length}`)),
        left > 0 && h('button', {
          type: 'button', class: 'button', onclick: () => {
            const from = shown[key]; shown[key] += PAGE; panel();
            root.querySelectorAll('tbody tr')[from]?.querySelector('button,a')?.focus();
          }
        }, t('Show more', 'عرض المزيد'))));
  }

  // ---- Customer card and account status ---------------------------------------------------------------------
  function fact(name, label, value, ltr) {
    const known = String(value || '').trim();
    return h('div', { class: 'fact' }, icon(name), h('div', {}, h('dt', {}, label), h('dd', { class: known ? null : 'missing' }, known ? h('bdi', { dir: ltr ? 'ltr' : null }, known) : t('Not provided', 'غير متوفر'))));
  }
  function avatar() {
    const face = h('span', { class: 'avatar', 'aria-hidden': 'true' }, initials(customer.name)), photo = String(customer.profileImage || customer.avatar || '').trim();
    if (/^(data:image\/(png|jpe?g|webp|gif);base64,|https?:|\/Admin\/api\/media\/)/i.test(photo)) face.append(h('img', { src: photo, alt: '', onerror: event => event.target.remove() }));
    return face;
  }
  function profile() {
    return h('section', { class: 'profile' },
      h('div', { class: 'who' }, avatar(),
        h('div', { class: 'names' },
          h('div', { class: 'title' }, h('h1', { dir: 'auto', title: customer.name }, customer.name), badge(customer.status, true), h('span', { class: 'badge type' }, arabic ? word(customer.type) : customer.type + ' customer')),
          h('p', {}, icon('mail'), h('bdi', { dir: 'ltr', title: customer.email }, customer.email || t('Not provided', 'غير متوفر'))),
          identifier(customer.id)),
        h('div', { class: 'tools' },
          h('button', { type: 'button', class: 'button', id: 'manage', 'aria-expanded': String(managing), 'aria-controls': 'manager', onclick: () => manage(!managing) }, icon('manage'), t('Change status', 'تغيير الحالة')),
          h('a', { class: 'button', href: '/Admin/admin-messages?customer=' + encodeURIComponent(customer.id), target: '_top' }, icon('message'), t('Message', 'مراسلة')))),
      managing && manager(),
      !managing && customer.statusReason && h('p', { class: 'note' }, h('b', {}, t('Status note: ', 'ملاحظة الحالة: ')), customer.statusReason),
      h('dl', { class: 'facts' },
        fact('phone', t('Phone', 'الهاتف'), customer.phone, true), fact('pin', t('Location', 'الموقع'), customer.location),
        fact('calendar', t('Joined', 'تاريخ الانضمام'), day(customer.joinedAt)), fact('wallet', t('Total spent', 'إجمالي المشتريات'), money(customer.totalSpent), true)));
  }
  function manager() {
    const options = ['Active', 'Suspended'];
    if (!options.includes(customer.status)) options.push(customer.status);
    const status = h('select', { id: 'status' }, options.map(value => h('option', { value, selected: value === customer.status }, word(value))));
    const note = h('textarea', { id: 'note', rows: '2', maxlength: '300', placeholder: t('Optional reason or internal note…', 'سبب أو ملاحظة داخلية (اختياري)…') }, customer.statusReason || '');
    const problem = h('p', { class: 'problem', role: 'alert' });
    return h('form', {
      id: 'manager', class: 'manager', onsubmit: event => {
        event.preventDefault();
        if (status.value === customer.status && !['Active', 'Suspended'].includes(status.value)) { problem.textContent = t('Choose Active or Suspended.', 'اختر نشط أو موقوف.'); return; }
        try { window.EventBoxMarketplace.setCustomerStatus(customer.id, status.value, note.value.trim()); } catch (error) { problem.textContent = error.message; return; }
        read(); manage(false); say(t('Customer status updated.', 'تم تحديث حالة الزبون.'));
      }
    },
      h('div', {}, h('label', { for: 'status' }, t('Account status', 'حالة الحساب')), status),
      h('div', { class: 'grow' }, h('label', { for: 'note' }, t('Note', 'ملاحظة')), note),
      h('div', { class: 'actions' }, h('button', { type: 'submit', class: 'button primary' }, t('Save', 'حفظ')), h('button', { type: 'button', class: 'button', onclick: () => manage(false) }, t('Cancel', 'إلغاء'))), problem);
  }
  function manage(openNow) {
    managing = openNow;
    view.querySelector('.profile').replaceWith(profile());
    (openNow ? root.getElementById('status') : root.getElementById('manage')).focus();
  }

  // ---- Tabs -------------------------------------------------------------------------------------------------
  const TABS = [['overview', () => t('Overview', 'نظرة عامة')], ['orders', () => t('Orders', 'الطلبات')], ['bookings', () => t('Bookings', 'الحجوزات')]];
  function panel() {
    const body = root.getElementById('panel');
    body.setAttribute('aria-labelledby', 'tab-' + tab);
    body.replaceChildren(...(tab === 'overview' ? [recent('orders'), recent('bookings')] : [all(tab)]));
  }
  function select(name, focus) {
    tab = name;
    for (const button of root.querySelectorAll('[role=tab]')) {
      const current = button.id === 'tab-' + name;
      button.setAttribute('aria-selected', String(current)); button.tabIndex = current ? 0 : -1;
      if (current && focus) button.focus();
    }
    panel();
  }
  function tabs() {
    const list = h('div', { class: 'tabs', role: 'tablist', 'aria-label': t('Customer sections', 'أقسام ملف الزبون') }, TABS.map(([name, label]) => h('button', {
      type: 'button', role: 'tab', id: 'tab-' + name, 'aria-controls': 'panel', 'aria-selected': String(name === tab), tabindex: name === tab ? '0' : '-1', onclick: () => select(name)
    }, label(), name !== 'overview' && h('span', { class: 'count' }, String(KINDS[name].rows().length)))));
    list.addEventListener('keydown', event => {
      const step = { ArrowRight: arabic ? -1 : 1, ArrowLeft: arabic ? 1 : -1 }[event.key], at = TABS.findIndex(([name]) => name === tab);
      const next = step ? (at + step + TABS.length) % TABS.length : { Home: 0, End: TABS.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault(); select(TABS[next][0], true);
    });
    return list;
  }

  function draw() {
    try { read(); } catch (error) {
      console.error('Customer details could not be read.', error);
      state('alert', t('Could not load this customer', 'تعذّر تحميل بيانات الزبون'), t('Check your connection and try again.', 'تحقق من الاتصال وحاول مرة أخرى.'),
        h('button', { type: 'button', class: 'button primary', onclick: () => location.reload() }, t('Try again', 'إعادة المحاولة')));
      drawn = ''; return;
    }
    if (!customer) { state('alert', t('Customer not found', 'الزبون غير موجود'), t('This account may have been removed.', 'ربما تمت إزالة هذا الحساب.')); drawn = ''; return; }
    // Background refreshes redraw only when something changed, and never while the status is being edited.
    const now = JSON.stringify([customer, orders, bookings]);
    if (now === drawn || managing) return;
    const active = root.activeElement?.id;
    drawn = now;
    view.replaceChildren(profile(), tabs(), h('div', { id: 'panel', class: 'panel', role: 'tabpanel', tabindex: '-1' }));
    panel();
    if (active) root.getElementById(active)?.focus();
  }

  function start() {
    const host = document.getElementById('customerDetails');
    root = host.attachShadow({ mode: 'open' });
    live = h('p', { class: 'toast', role: 'status' });
    view = h('main', { class: 'view-root' }, h('div', { class: 'loading', role: 'status' }, h('span', {}, t('Loading customer…', 'جارٍ تحميل بيانات الزبون…')), h('i'), h('i'), h('i')));
    const css = h('link', { rel: 'stylesheet', href: '/Admin/admin.css/admin-customer-details.css?v=6' });
    host.lang = arabic ? 'ar' : 'en'; host.dir = arabic ? 'rtl' : 'ltr';
    // Nothing is shown before its styles are here.
    host.style.visibility = 'hidden';
    const reveal = () => host.style.removeProperty('visibility');
    css.addEventListener('load', reveal); css.addEventListener('error', reveal);
    root.append(css, view, live);
    dressDialog();
    try {
      const back = JSON.parse(sessionStorage.getItem(RETURN_KEY));
      sessionStorage.removeItem(RETURN_KEY);
      if (back?.id === customerId && TABS.some(([name]) => name === back.tab)) { tab = back.tab; Object.assign(shown, back.shown); }
    } catch (_) {}
    draw();
    for (const event of ['eventbox:data-changed', 'storage', 'focus']) window.addEventListener(event, draw);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      if (managing) manage(false); else closeButton?.click();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
