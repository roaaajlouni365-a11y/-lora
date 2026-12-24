/* Presentation only: reuse the existing conversations, forms and account actions. */
(() => {
 const start = () => {
  if (document.body.dataset.page !== 'customer-coordinator-messages') return;
  const ar = localStorage.getItem('eb-lang') === 'ar';
  const host = document.getElementById('customerConversations');
  const layout = host?.querySelector('.chat-layout');
  if (!layout) return;
  if (layout.dataset.inboxEnhanced) return;
  layout.dataset.inboxEnhanced = 'true';
  const list = layout.querySelector('.chat-list');
  const tools = document.createElement('div');
  tools.className = 'inbox-rail-tools';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.innerHTML = '<i class="fa-solid fa-outdent" aria-hidden="true"></i>';
  toggle.setAttribute('aria-controls', 'inboxConversationList');
  list.id = 'inboxConversationList';
  const search = document.createElement('button');
  search.type = 'button';
  search.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';
  search.title = ar ? 'بحث في المحادثات' : 'Search conversations';
  search.setAttribute('aria-label', search.title);
  tools.append(toggle, search);
  list.prepend(tools);
  function compact(value) {
    layout.classList.toggle('inbox-compact', value);
    toggle.setAttribute('aria-expanded', String(!value));
    toggle.title = value ? (ar ? 'عرض قائمة المحادثات' : 'Expand conversations') : (ar ? 'تصغير قائمة المحادثات' : 'Collapse conversations');
    toggle.setAttribute('aria-label', toggle.title);
  }
  compact(Boolean(layout.querySelector('.chat-thread-head,.shop-active-window')));
  toggle.addEventListener('click', () => compact(!layout.classList.contains('inbox-compact')));
  search.addEventListener('click', () => {
    compact(false);
    list.querySelector('input[type="search"]')?.focus();
  });
  list.addEventListener('click', event => {
    if (event.target.closest('.shop-conversation-row')) {
      list.querySelectorAll('.chat-person.active').forEach(row => row.classList.remove('active'));
      compact(true);
    }
  });
  const savedRows = key => {
    const rows = window.EventBoxAuth.read(key, []);
    return Array.isArray(rows) ? rows : [];
  };
  function unreadBadge(row, count) {
    if (!row) return;
    let badge = row.querySelector('.inbox-unread');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'inbox-unread';
      badge.setAttribute('aria-hidden', 'true');
      row.append(badge);
    }
    const text = count > 99 ? '99+' : String(count);
    if (badge.textContent !== text) badge.textContent = text;
    badge.hidden = count === 0;
    row.classList.toggle('has-unread', count > 0);
    row.dataset.inboxBaseLabel ||= row.getAttribute('aria-label') || row.title || '';
    const label = row.dataset.inboxBaseLabel + (count ? ` (${count} ${ar ? 'رسائل جديدة' : 'unread messages'})` : '');
    row.title = label;
    row.setAttribute('aria-label', label);
  }
  function updateUnread() {
    const user = window.EventBoxAuth.current();
    if (!user) return;
    const messages = savedRows('eb.coordinatorMessages');
    list.querySelectorAll('.chat-person').forEach(row => {
      const id = new URL(row.href, location.href).searchParams.get('coordinator');
      unreadBadge(row, messages.filter(message => String(message.customerId) === String(user.id) && String(message.coordinatorId) === id && String(message.senderId) !== String(user.id) && !message.readByCustomer).length);
    });
    const shops = savedRows('customerShopMessages');
    list.querySelectorAll('.shop-conversation-row').forEach(row => {
      const thread = shops.find(thread => String(thread.id) === row.dataset.threadId);
      unreadBadge(row, Math.max(0, Number(thread?.unread) || 0));
    });
    unreadBadge(document.getElementById('eloraTeamMessages'), savedRows('supportMessages').reduce((count, thread) => count + Math.max(0, Number(thread.unread) || 0), 0));
  }
  function decorate() {
    list.querySelectorAll('.chat-person:not([data-inbox-label])').forEach(row => {
      const name = row.querySelector('strong')?.textContent || 'Conversation';
      row.title = name;
      row.setAttribute('aria-label', name);
      row.dataset.inboxLabel = 'true';
      if (row.classList.contains('active')) row.setAttribute('aria-current', 'true');
    });
    list.querySelectorAll('.shop-conversation-row:not([data-inbox-label])').forEach(row => {
      const name = row.querySelector('strong')?.textContent || 'Shop';
      row.title = name;
      row.setAttribute('aria-label', name);
      row.dataset.inboxLabel = 'true';
      const avatar = document.createElement('span');
      avatar.className = 'inbox-shop-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = '<i class="fa-solid fa-store"></i>';
      row.prepend(avatar);
    });
    const team = document.getElementById('eloraTeamMessages');
    if (team && !team.dataset.inboxLabel) {
      const label = team.textContent;
      team.title = label;
      team.setAttribute('aria-label', label);
      team.replaceChildren();
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-users';
      icon.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.textContent = label;
      team.append(icon, text);
      team.dataset.inboxLabel = 'true';
      list.append(team);
    }
    updateUnread();
  }
  decorate();
  // Account navigation is loaded asynchronously; shop rows can be redrawn by search.
  const observer = new MutationObserver(decorate);
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('eventbox:data-changed', updateUnread);
  window.addEventListener('storage', updateUnread);
  window.addEventListener('focus', updateUnread);
  window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
 };
 const boot = () => {
   start();
   // The server bridge can restore the message markup after account hydration.
   const hydration = new MutationObserver(() => {
     const layout = document.querySelector('#customerConversations .chat-layout');
     if (layout && !layout.dataset.inboxEnhanced) start();
   });
   hydration.observe(document.getElementById('customerConversations') || document.body, { childList: true, subtree: true });
   window.addEventListener('pagehide', () => hydration.disconnect(), { once: true });
 };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
 else boot();
})();
