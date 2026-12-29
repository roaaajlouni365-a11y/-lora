/* Application review: presentation only. Every decision goes through the authorized repository (EventBoxAdminProviders).
   The content is drawn in a shadow root, so the shared Admin and dark-mode sheets cannot reshape it and its own styles
   (admin-shop-review-view.css) cannot reach the page behind it. */
(() => {
  'use strict';
  let arabic = false;
  try { arabic = localStorage.getItem('eb-lang') === 'ar'; } catch (_) {}
  const t = (en, ar) => arabic ? ar : en;
  const LIMIT = 500;
  let dialog, root, live, opener, busy = false, confirming = null;

  // ---- Small builders: text always goes in as text, never as markup ----------------------------------------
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
    close: 'M5 5l14 14 M19 5L5 19', store: 'M4 10v10h16V10 M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z M9 20v-6h6v6',
    pin: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z M12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', calendar: 'M4 5h16v16H4z M8 2v5 M16 2v5 M4 10h16',
    text: 'M5 4h14v16H5z M8 9h8 M8 13h8 M8 17h4', file: 'M6 2h8l5 5v15H6z M14 2v5h5 M9 13h7 M9 17h7', image: 'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6 M15 9v.01',
    history: 'M3 12a9 9 0 1 0 3-6.700 M3 4v5h5 M12 7v5l3 2', down: 'M6 9l6 6 6-6', scales: 'M12 3v18 M7 21h10 M4 7h16 M4 7l-2 7a3 3 0 0 0 5 0L5 7 M20 7l-3 7a3 3 0 0 0 5 0l-2-7',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', save: 'M12 3v12 M7 10l5 5 5-5 M4 20h16', check: 'M5 12l5 5L20 7'
  };
  function icon(name) {
    const box = document.createElement('template');
    box.innerHTML = '<svg class="icon icon-' + name + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + PATHS[name] + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return box.content.firstChild;
  }

  // ---- Values ----------------------------------------------------------------------------------------------
  const missing = () => t('Not provided', 'غير متوفر');
  const WORDS = { Approved: 'مقبول', Rejected: 'مرفوض', Pending: 'قيد الانتظار', Suspended: 'المتجر موقوف', Reactivated: 'أعيد تفعيل المتجر', Deleted: 'محذوف', Draft: 'مسودة', Submitted: 'تم تقديم الطلب' };
  const TONES = { Approved: 'good', Pending: 'wait', Rejected: 'bad', Suspended: 'bad', Deleted: 'bad' };
  const word = value => arabic ? WORDS[value] || value : value;
  const badge = value => h('span', { class: 'badge ' + (TONES[value] || 'plain') }, word(value));
  function day(value, withTime) {
    const date = new Date(value);
    if (!value || Number.isNaN(date.getTime())) return '';
    return date.toLocaleString(arabic ? 'ar-JO-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}) });
  }
  function image(value) { try { const url = new URL(value, location.href); return value && ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch (_) { return ''; } }
  function experience(value) {
    if (!/^\d+(\.\d+)?$/.test(String(value))) return value;
    return arabic ? value + ' سنوات' : value + (Number(value) === 1 ? ' year' : ' years');
  }
  // The last approval or rejection on record; older records only keep the reason.
  function decisionOf(p) {
    const entries = (p.decisionHistory || []).filter(event => (event.decision || event.type) === p.accountApprovalStatus);
    const last = entries[entries.length - 1];
    return { reason: last?.note || p.adminNote || '', date: day(last?.timestamp) };
  }

  // ---- Documents --------------------------------------------------------------------------------------------
  const size = bytes => bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round((bytes || 0) / 1024)) + ' KB';
  async function preview(file, type, button) {
    const tab = window.open('', '_blank');
    if (!tab) { say(t('Allow pop-ups to preview this document.', 'اسمح بالنوافذ المنبثقة لمعاينة المستند.')); return; }
    tab.opener = null; button.disabled = true;
    try {
      const response = await fetch(file, { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw Error();
      const address = URL.createObjectURL(new Blob([await response.arrayBuffer()], { type }));
      tab.location.replace(address);
      setTimeout(() => URL.revokeObjectURL(address), 60000);
    } catch (_) { tab.close(); say(t('The document could not be opened. Please try again.', 'تعذّر فتح المستند. حاول مرة أخرى.')); }
    finally { button.disabled = false; }
  }
  async function loadDocuments(p, box) {
    box.replaceChildren(h('p', { class: 'quiet', role: 'status' }, t('Loading documents…', 'جارٍ تحميل المستندات…')));
    try {
      if (!p.canonicalUserId) throw Error();
      const response = await fetch('/Admin/api/provider-documents?ownerId=' + encodeURIComponent(p.canonicalUserId), { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw Error();
      const { documents } = await response.json();
      if (!box.isConnected) return;
      if (!documents.length) { box.replaceChildren(h('p', { class: 'none' }, icon('file'), t('No documents submitted', 'لم تُقدَّم أي مستندات'))); return; }
      box.replaceChildren(h('ul', { class: 'files' }, documents.map(item => {
        const file = '/Admin/api/provider-documents/' + encodeURIComponent(item.id), picture = /^image\/(png|jpe?g|webp|gif)$/i.test(item.type);
        return h('li', {}, icon(picture ? 'image' : 'file'), h('span', { class: 'file-name' }, h('bdi', { title: item.name }, item.name), h('small', {}, h('bdi', {}, size(item.size)))),
          (picture || item.type === 'application/pdf') && h('button', { type: 'button', class: 'link', 'aria-label': t('Preview ', 'معاينة ') + item.name, onclick: event => preview(file, item.type, event.currentTarget) }, icon('eye'), h('span', {}, t('Preview', 'معاينة'))),
          h('a', { class: 'link', href: file, download: item.name, 'aria-label': t('Download ', 'تنزيل ') + item.name, title: t('Download', 'تنزيل') }, icon('save')));
      })));
    } catch (_) {
      if (!box.isConnected) return;
      box.replaceChildren(h('p', { class: 'problem', role: 'alert' }, t('Documents could not be loaded. ', 'تعذّر تحميل المستندات. '), h('button', { type: 'button', class: 'link', onclick: () => loadDocuments(p, box) }, t('Try again', 'إعادة المحاولة'))));
    }
  }

  // ---- Left column --------------------------------------------------------------------------------------------
  function summary(p) {
    const face = h('span', { class: 'logo', 'aria-hidden': 'true' }, [...(p.name || 'S')][0].toUpperCase()), photo = image(p.image), applied = day(p.date);
    if (photo) face.append(h('img', { src: photo, alt: '', onerror: event => event.target.remove() }));
    return h('section', { class: 'shop' }, face,
      h('div', { class: 'shop-name' }, h('h2', { dir: 'auto', title: p.name }, p.name || missing()), h('p', {}, icon('pin'), h('span', {}, [p.businessType, p.location].filter(Boolean).join(' · ') || missing()))),
      h('div', { class: 'shop-state' }, badge(p.accountApprovalStatus || p.status), p.accountApprovalStatus === 'Approved' && p.accountAccessStatus === 'Suspended' && badge('Suspended')),
      h('p', { class: 'shop-date' }, icon('calendar'), applied ? t('Applied ', 'تاريخ التقديم ') + applied : p.applicationStage === 'BusinessOnboarding' ? t('Not submitted', 'لم يُقدَّم بعد') : t('Date not recorded', 'التاريخ غير مسجّل')));
  }
  const section = (name, title, ...content) => h('section', {}, h('h3', {}, icon(name), title), ...content);
  function history(p) {
    const events = [...(p.decisionHistory || [])].reverse();
    const extra = [[t('Owner', 'صاحب المتجر'), p.ownerName], [t('Services', 'الخدمات'), p.services]].filter(([, value]) => value);
    return h('details', {}, h('summary', {}, icon('history'), h('span', {}, t('Application history', 'سجل الطلب')), icon('down')),
      h('div', { class: 'history' },
        events.length ? h('ol', {}, events.map(event => h('li', {}, h('strong', {}, word(event.decision || event.type)), h('time', {}, day(event.timestamp, true) || t('Date not recorded', 'التاريخ غير مسجّل')), event.note && h('p', { dir: 'auto' }, event.note))))
          : h('p', { class: 'quiet' }, t('No decisions have been recorded yet.', 'لا توجد قرارات مسجّلة بعد.')),
        extra.length > 0 && h('dl', { class: 'rows' }, extra.map(([label, value]) => h('div', {}, h('dt', {}, label), h('dd', { dir: 'auto' }, value)))),
        p.historyNeedsReview && h('p', { class: 'problem' }, t('Historical data requires manual review.', 'البيانات القديمة تحتاج مراجعة يدوية.'))));
  }

  // ---- Decision panel ------------------------------------------------------------------------------------------
  const ACTIONS = {
    Approved: { label: () => t('Approve', 'قبول'), ask: () => t('Approve this application?', 'قبول هذا الطلب؟'), info: () => t('The shop will be able to sell on Élora and its owner will be notified.', 'سيتمكن المتجر من البيع على إيلورا وسيصل إشعار لصاحبه.'), done: () => t('Application approved.', 'تم قبول الطلب.') },
    Rejected: { label: () => t('Reject', 'رفض'), ask: () => t('Reject this application?', 'رفض هذا الطلب؟'), info: () => t('This cannot be changed later. The owner will see your reason.', 'لا يمكن تغيير القرار لاحقًا، وسيرى صاحب المتجر السبب.'), done: () => t('Application rejected.', 'تم رفض الطلب.') },
    Suspended: { label: () => t('Suspend store', 'إيقاف المتجر'), ask: () => t('Suspend this store?', 'إيقاف هذا المتجر؟'), info: () => t('The owner will not be able to use the store until you reactivate it.', 'لن يتمكن صاحب المتجر من استخدامه حتى تعيد تفعيله.'), done: () => t('Store suspended.', 'تم إيقاف المتجر.') },
    Reactivated: { label: () => t('Reactivate store', 'إعادة تفعيل المتجر'), ask: () => t('Reactivate this store?', 'إعادة تفعيل هذا المتجر؟'), info: () => t('The owner will be able to use the store again.', 'سيتمكن صاحب المتجر من استخدامه مرة أخرى.'), done: () => t('Store reactivated.', 'تمت إعادة تفعيل المتجر.') }
  };
  function decisionPanel(p) {
    const actions=p.accountApprovalStatus==='Pending'?[['Approved','Approve Application'],['Rejected','Reject Application']]:[];if(p.accountApprovalStatus==='Approved')actions.push(p.accountAccessStatus==='Suspended'?['Reactivated','Reactivate Store']:['Suspended','Suspend Store']);
    const blocked = p.identityReviewRequired || p.historyNeedsReview || p.status === 'Deleted' || p.applicationStage === 'BusinessOnboarding';
    const pending = p.accountApprovalStatus === 'Pending', recorded = decisionOf(p);
    const panel = h('aside', { class: 'decision', 'aria-labelledby': 'decisionTitle' }, h('h3', { id: 'decisionTitle' }, icon('scales'), pending ? t('Decision', 'القرار') : t('Decision summary', 'ملخص القرار')));
    if (!pending) panel.append(badge(p.accountApprovalStatus || p.status),
      h('p', { class: 'label' }, t('Decision reason', 'سبب القرار')),
      h('p', { class: 'reason' + (recorded.reason ? '' : ' quiet'), dir: 'auto' }, recorded.reason || t('No reason was recorded.', 'لم يُسجَّل سبب.')),
      ...(recorded.date ? [h('p', { class: 'recorded' }, icon('calendar'), t('Recorded on ', 'سُجّل بتاريخ ') + recorded.date)] : []));
    if (blocked) panel.append(h('p', { class: 'problem', role: 'status' }, p.reviewReason || t('This application cannot be reviewed in its current state.', 'لا يمكن مراجعة هذا الطلب بحالته الحالية.')));
    if (blocked || !actions.length) return panel;

    const note = h('textarea', { id: 'shopReviewNote', maxlength: String(LIMIT), rows: pending ? '5' : '3', 'aria-describedby': 'shopReviewHint shopReviewProblem', placeholder: pending ? t('Explain your decision to the shop owner…', 'اشرح القرار لصاحب المتجر…') : t('Optional note for the shop owner…', 'ملاحظة لصاحب المتجر (اختياري)…') });
    const count = h('span', { id: 'shopReviewNoteCount' }, '0 / ' + LIMIT), problem = h('p', { class: 'problem', id: 'shopReviewProblem', role: 'alert' }), controls = h('div', { class: 'controls' });
    note.addEventListener('input', () => { count.textContent = note.value.length + ' / ' + LIMIT; if (note.value.trim()) fault(''); });
    function fault(message) { problem.textContent = message; note.toggleAttribute('aria-invalid', !!message); if (message) { note.setAttribute('aria-invalid', 'true'); note.focus(); } }
    function choices(focusOn) {
      confirming = null; note.readOnly = false;
      controls.replaceChildren(...actions.map(([value]) => h('button', { type: 'button', name: 'reviewDecision', value, class: 'button ' + (value === 'Approved' || value === 'Reactivated' ? 'primary' : 'danger'), onclick: () => {
        if (value === 'Rejected' && !note.value.trim()) { fault(t('Enter a rejection reason.', 'اكتب سبب الرفض.')); return; }
        fault(''); confirm(value);
      } }, value === 'Approved' && icon('check'), value === 'Rejected' && icon('close'), ACTIONS[value].label())));
      if (focusOn) controls.querySelector('[value=' + focusOn + ']')?.focus();
    }
    function confirm(value) {
      const action = ACTIONS[value]; note.readOnly = true; confirming = () => choices(value);
      const yes = h('button', { type: 'button', class: 'button ' + (value === 'Approved' || value === 'Reactivated' ? 'primary' : 'danger solid'), onclick: () => commit(value, yes) }, t('Confirm', 'تأكيد'));
      controls.replaceChildren(h('div', { class: 'confirm', role: 'group', 'aria-labelledby': 'confirmTitle', 'aria-describedby': 'confirmText' }, h('strong', { id: 'confirmTitle' }, action.ask()), h('p', { id: 'confirmText' }, action.info()),
        h('div', { class: 'controls' }, yes, h('button', { type: 'button', class: 'button', onclick: () => choices(value) }, t('Go back', 'رجوع')))));
      yes.focus(); controls.scrollIntoView({ block: 'nearest' });
    }
    async function commit(value, yes) {
      if (busy) return;
      busy = true; root.querySelectorAll('button').forEach(button => { button.disabled = true; }); yes.textContent = t('Saving…', 'جارٍ الحفظ…');
      // The repository saves in one blocking request: let the browser draw "Saving…" first.
      await new Promise(done => setTimeout(done, 30));
      try {
        const result = await window.EventBoxAdminProviders.decide(p.id, value, note.value.trim());
        busy = false; confirming = null; draw(find(p.id) || p);
        say(result.warning || ACTIONS[value].done()); root.getElementById('close').focus();
      } catch (error) {
        busy = false; root.querySelectorAll('button').forEach(button => { button.disabled = false; });
        choices(); fault(error.message);
      }
    }
    choices();
    panel.append(...(pending ? [] : [h('h4', {}, t('Store access', 'حالة المتجر'))]), h('label', { class: 'label', for: 'shopReviewNote' }, pending ? t('Decision reason', 'سبب القرار') : t('Note', 'ملاحظة')), note,
      h('p', { class: 'hint' }, h('span', { id: 'shopReviewHint' }, pending ? t('Required to reject', 'مطلوب عند الرفض') : t('Optional', 'اختياري')), count), problem, controls);
    return panel;
  }

  // ---- Window -----------------------------------------------------------------------------------------------------
  function say(message) { live.textContent = message; live.classList.add('is-shown'); clearTimeout(say.timer); say.timer = setTimeout(() => live.classList.remove('is-shown'), 4000); }
  function close() { if (!busy) dialog.close(); }
  function find(id) {
    const matches = window.EventBoxAdminProviders.list({ includeDrafts: true }).filter(p => String(p.id) === String(id) || String(p.canonicalUserId) === String(id));
    return matches.length === 1 ? matches[0] : null;
  }
  function draw(p) {
    const files = h('div', { class: 'shop-review-documents' }), decision = decisionPanel(p);
    const facts = [[t('Phone', 'الهاتف'), p.phone, 'ltr'], [t('Email', 'البريد الإلكتروني'), p.email, 'ltr'], [t('Experience', 'الخبرة'), experience(p.experience)], [t('Product activities', 'أنشطة المنتجات'), (p.productActivities || []).join(', ') || p.businessType]];
    root.querySelector('.window')?.remove();
    root.append(h('div', { class: 'window' },
      h('header', {}, h('div', {}, h('nav', { 'aria-label': t('Breadcrumb', 'مسار التنقل') }, h('button', { type: 'button', class: 'crumb', onclick: close }, t('Shop owners', 'أصحاب المتاجر')), h('span', { 'aria-hidden': 'true' }, '/'), h('span', { 'aria-current': 'page' }, t('Application review', 'مراجعة الطلب'))), h('h1', { id: 'title' }, t('Application review', 'مراجعة الطلب'))),
        h('button', { type: 'button', class: 'close', id: 'close', 'aria-label': t('Close', 'إغلاق'), onclick: close }, icon('close'))),
      h('div', { class: 'body' }, summary(p), h('div', { class: 'columns' },
        h('div', { class: 'main' },
          section('store', t('Business information', 'معلومات المتجر'), h('dl', { class: 'rows' }, facts.map(([label, value, dir]) => h('div', {}, h('dt', {}, label), h('dd', { class: value ? null : 'quiet' }, value ? h('bdi', { dir }, value) : missing()))))),
          section('text', t('Business description', 'وصف المتجر'), h('p', { class: 'description' + (p.description ? '' : ' quiet'), dir: 'auto' }, p.description || t('No description provided.', 'لا يوجد وصف.'))),
          section('file', t('Documents', 'المستندات'), files), history(p)), decision)),
      h('footer', {}, decision.querySelector('[name=reviewDecision]') && h('button', { type: 'button', class: 'button primary jump', onclick: () => { decision.scrollIntoView({ block: 'start', behavior: 'smooth' }); root.getElementById('shopReviewNote')?.focus({ preventScroll: true }); } }, t('Make a decision', 'اتخاذ القرار')), h('button', { type: 'button', class: 'button', onclick: close }, t('Close', 'إغلاق')))));
    loadDocuments(p, files);
  }
  function build() {
    dialog = h('dialog', { class: 'application-review notranslate', translate: 'no', 'aria-label': t('Application review', 'مراجعة الطلب') });
    const host = h('div', { lang: arabic ? 'ar' : 'en', dir: arabic ? 'rtl' : 'ltr' }), css = h('link', { rel: 'stylesheet', href: '/Admin/admin.css/admin-shop-review-view.css?v=1' });
    // Nothing is shown before its styles are here.
    host.style.visibility = 'hidden';
    const reveal = () => { host.style.removeProperty('visibility'); if (dialog.open) root.getElementById('close')?.focus(); };
    css.addEventListener('load', reveal); css.addEventListener('error', reveal);
    root = host.attachShadow({ mode: 'open' }); live = h('p', { class: 'toast', role: 'status' });
    root.append(css, live); dialog.append(host); document.body.append(dialog);
    // Escape first leaves the confirmation, then closes the window; it does nothing while a decision is being saved.
    dialog.addEventListener('keydown', event => { if (event.key === 'Escape' && (busy || confirming)) { event.preventDefault(); if (!busy) confirming(); } });
    dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });
    dialog.addEventListener('close', () => { confirming = null; live.classList.remove('is-shown'); document.body.classList.remove('shop-review-open'); returnFocus(); });
    dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  }
  function returnFocus() {
    // The list behind is redrawn after a decision, so its button may be a new one.
    const target = opener?.isConnected ? opener : [...document.querySelectorAll('a[href*="admin-provider-details.html"]')].find(link => link.getAttribute('href') === opener?.getAttribute?.('href'));
    target?.focus();
  }
  function open(id, source) {
    if (!window.EventBoxAdminProviders) return;
    const p = find(id);
    if (!p) return;
    opener = source || document.activeElement;
    if (!dialog) build();
    confirming = null; draw(p);
    document.body.classList.add('shop-review-open');
    if (!dialog.open) dialog.showModal();
    root.getElementById('close').focus();
  }

  window.EloraAdminShopReview = { open };
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || link.target === '_blank') return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !url.pathname.endsWith('/admin-provider-details.html') || !window.EventBoxAdminProviders) return;
    event.preventDefault(); event.stopImmediatePropagation(); open(url.searchParams.get('id'), link);
  }, true);
})();
