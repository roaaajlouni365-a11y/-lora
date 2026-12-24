/* Cumulative presentation only. Server-paged screens opt in through render(). */
(() => {
  'use strict';
  if (window.EloraShowMore) return;
  const ar = () => document.documentElement.lang.startsWith('ar') || localStorage.getItem('eb-lang') === 'ar';
  function render(host, shown, total, more, busy = false) {
    if (!host) return;
    host.classList.add('eb-show-more');
    host.dataset.moreManaged = 'true';
    host.replaceChildren();
    host.hidden = total === 0;
    if (!total) return;
    const count = document.createElement('span');
    count.setAttribute('role', 'status');
    count.textContent = ar() ? `عرض ${shown} من ${total}` : `Showing ${shown} of ${total}`;
    const progress = document.createElement('progress');
    progress.max = total; progress.value = shown;
    progress.setAttribute('aria-label', ar() ? 'العناصر المعروضة' : 'Items shown');
    host.append(count, progress);
    if (shown < total) {
      const button = document.createElement('button');
      button.type = 'button';
      button.disabled = busy;
      button.textContent = busy ? (ar() ? 'جارٍ التحميل…' : 'Loading…') : (ar() ? 'عرض المزيد' : 'Show more');
      const chevron = document.createElement('span'); chevron.textContent = '⌄'; chevron.setAttribute('aria-hidden', 'true');
      button.append(' ', chevron);
      button.addEventListener('click', more);
      host.append(button);
    }
  }
  window.EloraShowMore = { render };
  const selector = 'main tbody, .main tbody, main .notification-list, #bookingsList, #recipientsGrid, #wishlistGrid, #notificationsList, #inventoryGrid, #productsGrid, #providersGrid, #coordinatorDirectory, #promotionGrid, #promotionsGrid, #methodsGrid, #rolesGrid, #faqList, #servicesGrid, #packagesGrid, #categoryGrid, #feedbackList, #ticketsList, #requestsList, #verificationList, #serviceList, #reviewList, #reviewsList, #remindersGrid, #remindersList, [data-show-more]';
  const explicit = new Set(['productsTableBody', 'productsGrid', 'reviewsList', 'notificationsList', 'recipientsGrid', 'wishlistGrid']);
  const states = new Map();
  function eligible(node) {
    return !node.hidden && node.style.display !== 'none' && !node.classList.contains('hidden') && !node.querySelector('td[colspan]');
  }
  function update(state) {
    const rows = [...state.list.children].filter(eligible);
    [...state.list.children].forEach((node) => node.removeAttribute('data-eb-more-hidden'));
    rows.slice(state.limit).forEach(node => node.setAttribute('data-eb-more-hidden', ''));
    render(state.pager, Math.min(state.limit, rows.length), rows.length, () => { state.limit += state.size; update(state); });
    state.pager.hidden = rows.length <= state.size || (typeof state.list.getClientRects === 'function' && state.list.getClientRects().length === 0);
  }
  function scan() {
    for (const [list, state] of states) if (!list.isConnected) { state.pager.remove(); states.delete(list); }
    document.querySelectorAll(selector).forEach(list => {
      if (states.has(list) || list.closest('dialog,[role="dialog"],.modal') || list.dataset.moreManaged) return;
      // These screens render cumulative subsets themselves, including their grid/table switch.
      const path = ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase();
      if (explicit.has(list.id) && ((path.includes('shopowner-products') && /products/.test(list.id)) ||
          (path.includes('shopowner-notifications') && list.id === 'notificationsList') ||
          (path.includes('shopowner-reviews') && list.id === 'reviewsList') ||
          path.includes('customer-recipients') || path.includes('customer-wishlist'))) return;
      const pager = document.createElement('div');
      const table = list.tagName === 'TBODY' ? list.closest('table') : null;
      const anchor = table ? (table.parentElement.children.length === 1 ? table.parentElement : table) : list;
      anchor.after(pager);
      const size = Number(list.dataset.showMore) || (table ? 10 : 12);
      const state = { list, pager, size, limit: size };
      states.set(list, state); update(state);
    });
  }
  function start() {
    const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = '/Share/elora-show-more.css?v=1'; document.head.append(link);
    scan();
    let queued = false;
    const dirty = new Set();
    new MutationObserver(mutations => {
      let changed = false;
      for (const mutation of mutations) {
        if (mutation.target.closest?.('.eb-show-more')) continue;
        if (mutation.type === 'childList') changed = true;
        for (const [list, state] of states) {
          if ((mutation.type === 'childList' && mutation.target === list) ||
              (mutation.type === 'attributes' && mutation.target.parentElement === list)) { state.limit = state.size; dirty.add(state); changed = true; }
          else if (mutation.type === 'attributes' && (mutation.target === list || mutation.target.contains?.(list))) { dirty.add(state); changed = true; }
        }
      }
      if (!changed || queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; scan(); dirty.forEach(update); dirty.clear(); });
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
    document.addEventListener('input', event => {
      if (event.target.matches('input[type="search"],select')) states.forEach(state => { state.limit = state.size; update(state); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

