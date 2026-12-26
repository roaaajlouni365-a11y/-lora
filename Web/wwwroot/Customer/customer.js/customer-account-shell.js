
(()=>{'use strict';const auth=window.EventBoxAuth,user=auth?.current();if(!user||user.role!=='Customer')return;const main=document.querySelector('main');if(!main)return;if(document.querySelector('.account-shell'))return;const key=((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split('/').pop().replace(/^customer-/,'').replace(/\.html$/,'');const groups=[['ACCOUNT',[['account','Overview'],['profile','My Profile'],['ai-studio','AI Studio']]],['SHOPPING',[['orders','My Orders'],['bookings','My Bookings'],['reviews','Reviews'],['wishlist','Favorites'],['coordinator-messages','Messages'],['notifications','Notifications']]],['MY OCCASIONS',[['reminders','My Reminders'],['recipients','My Recipients'],['subscription','Subscriptions']]],['PREFERENCES',[['payment-methods','Payment Methods'],['settings','Settings']]]];const name=user.name||[user.firstName,user.lastName].filter(Boolean).join(' ')||'My Account';function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x}function anchor(text,url){const a=el('a','',text);a.href=url;return a}const url=k=>'customer-'+k+'.html';document.body.classList.add('el-account-shell');try{const arabic=localStorage.getItem('eb-lang')==='ar';document.documentElement.dir=arabic?'rtl':'ltr';document.documentElement.lang=arabic?'ar':'en';}catch(_){}main.classList.add('account-content');if(key==='account'){main.className='account-content';main.replaceChildren()}main.querySelectorAll('.profile-menu,.account-navigation').forEach(n=>n.remove());const shell=el('div','account-shell');main.before(shell);const side=el('aside','account-sidebar');side.id='customerAccountNavigation';side.setAttribute('aria-label','My account navigation');const identity=el('div','account-identity');identity.append(el('span','account-initials',name.split(/\s+/).slice(0,2).map(x=>x[0]).join('')),el('strong','',name),el('small','','My Account'));side.append(identity);const close=el('button','account-drawer-close','Close ×');close.type='button';side.prepend(close);for(const [label,items]of groups){side.append(el('p','account-group-label',label));const nav=el('nav');nav.setAttribute('aria-label',label);for(const [route,label]of items){const a=anchor(label,url(route));a.title=label;a.setAttribute('aria-label',label);a.textContent='';const caption=el('span','account-nav-label',label);a.append(caption);const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.innerHTML='<rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 9h8M8 13h8M8 17h4" fill="none" stroke="currentColor" stroke-width="1.5"/>';const paths={'ai-studio':'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',account:'M3 10l9-7 9 7v11h-6v-7H9v7H3z',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 22v-3a8 8 0 0 1 16 0v3',orders:'M5 7h14l2 14H3L5 7z M8 7V5a4 4 0 0 1 8 0v2',reviews:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',bookings:'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16 M8 15l3 3 5-5',wishlist:'M12 21S2 15 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 7-10 13-10 13z','coordinator-messages':'M3 3h18v14H8l-5 4V3z M7 8h10 M7 12h7',notifications:'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3z M10 21h4',reminders:'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16 M12 13v4h3',recipients:'M5 3h15v18H5z M2 7h3 M2 12h3 M2 17h3 M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M8 17a4 4 0 0 1 8 0',subscription:'M3 5h18v14H3z M3 10h18 M6 15h5','payment-methods':'M3 6h18v15H3z M3 6V3h15 M15 12h6v5h-6z',settings:'M3 6h18 M3 12h18 M3 18h18 M7 3v6 M16 9v6 M9 15v6'};icon.innerHTML='<path d="'+(paths[route]||paths.account)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';a.prepend(icon);const active=route===key||(route==='orders'&&key.startsWith('order-'))||(route==='bookings'&&key==='booking-details')||(route==='recipients'&&key==='recipient-details');if(active)a.setAttribute('aria-current','page');nav.append(a)}side.append(nav)}const logout=el('button','account-signout','Logout');logout.type='button';logout.title='Logout';logout.setAttribute('aria-label','Logout');logout.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3H3v18h6 M9 12h12 M16 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="account-nav-label">Logout</span>';logout.onclick=()=>window.EventBoxCustomerSignOut();side.append(logout);shell.append(side,main);function offset(){shell.style.setProperty('--account-header-offset',(Math.ceil(document.querySelector('header.navbar')?.getBoundingClientRect().height||92)+16)+'px')}offset();window.addEventListener('resize',offset);window.addEventListener('load',offset);const toggle=el('button','account-menu-toggle','☰ My Account');toggle.type='button';toggle.setAttribute('aria-controls',side.id);toggle.setAttribute('aria-expanded','false');shell.before(toggle);const shade=el('div','account-drawer-shade');shade.hidden=true;shell.before(shade);function drawer(open){document.body.classList.toggle('account-drawer-open',open);shade.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)close.focus();else toggle.focus()}toggle.onclick=()=>drawer(true);close.onclick=()=>drawer(false);shade.onclick=()=>drawer(false);document.addEventListener('keydown',e=>{if(!document.body.classList.contains('account-drawer-open'))return;if(e.key==='Escape')drawer(false);if(e.key==='Tab'){const focus=[...side.querySelectorAll('a,button')];if(e.shiftKey&&document.activeElement===focus[0]){e.preventDefault();focus.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===focus.at(-1)){e.preventDefault();focus[0].focus()}}});
if(key!=='account'&&!main.querySelector('.account-page-back,.recipient-back')){const back=anchor('← Back','customer-account.html');back.className='account-page-back account-shared-back';back.setAttribute('aria-label','Back to account overview');main.prepend(back)}
if(key==='recipients'&&new URLSearchParams(location.search).get('action')==='add')document.getElementById('addRecipientBtn')?.click();if(key==='bookings'){const script=document.createElement('script');script.src='../customer.js/customer-history-modal.js?v=phase3-ux1';document.body.append(script)}if(key!=='account')return;const overview=document.createElement('script');overview.src='../customer.js/customer-account-overview.js?v=1';document.body.append(overview);
})();

// Live unread badges belong to the shared customer navigation, including its icon layout.
(() => {
 const auth=window.EventBoxAuth, user=auth?.current();
 if(user?.role!=='Customer'||!document.querySelector('.account-sidebar'))return;
 const ar=localStorage.getItem('eb-lang')==='ar';
 const rows=key=>{const value=auth.read(key,[]);return Array.isArray(value)?value:[]};
 const set=(route,count,label)=>{
  const link=document.querySelector('.account-sidebar a[href$="customer-'+route+'.html"],.account-sidebar a[href$="/customer-'+route+'"]');
  if(!link)return;
  let badge=link.querySelector('.account-nav-count');
  if(!badge){badge=document.createElement('span');badge.className='account-nav-count';badge.setAttribute('aria-hidden','true');link.append(badge)}
  badge.hidden=count===0;badge.textContent=count>99?'99+':String(count);
  const title=label+(count?' ('+count+' '+(ar?'جديد':'new')+')':'');link.title=title;link.setAttribute('aria-label',title);
 };
 const update=()=>{
  const notifications=auth.notifications(user.id).filter(n=>!n.read&&!n.isRead&&!n.dismissed&&(!n.recipientRole||n.recipientRole==='Customer'));
  const coordinator=rows('eb.coordinatorMessages').filter(m=>String(m.customerId)===String(user.id)&&String(m.senderId)!==String(user.id)&&!m.readByCustomer).length;
  const unreadThreads=key=>rows(key).reduce((n,t)=>n+Math.max(0,Number(t.unread)||0),0);
  set('coordinator-messages',coordinator+unreadThreads('customerShopMessages')+unreadThreads('supportMessages'),ar?'الرسائل':'Messages');
  set('bookings',notifications.filter(n=>/BOOKING/i.test(n.type||n.eventType||'')).length,ar?'تحديثات الحجوزات':'My Bookings');
  set('notifications',notifications.length,ar?'الإشعارات':'Notifications');
 };
 update();
 window.addEventListener('eventbox:data-changed',update);
 window.addEventListener('storage',update);
 window.addEventListener('focus',update);
 window.addEventListener('pageshow',update);
})();

// Labels stay outside the scrollable sidebar so they are never clipped.
(() => {
  const side = document.querySelector('.account-sidebar');
  if (!side) return;

  const preferenceKey = 'eb.ui.accountNavCollapsed';
  let collapsed = false;
  try { collapsed = localStorage.getItem(preferenceKey) === 'true'; } catch (_) {}
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'account-nav-collapse';
  button.setAttribute('aria-controls', side.id);
  const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 24 24');
  icon.setAttribute('aria-hidden','true');
  const caption = document.createElement('span');
  caption.className = 'account-nav-collapse-label';
  button.append(icon, caption);
  side.prepend(button);
  function updateNavigation() {
    document.body.classList.toggle('account-nav-collapsed', collapsed);
    let ar = false;
    try { ar = localStorage.getItem('eb-lang') === 'ar'; } catch (_) {}
    const label = collapsed ? (ar ? 'توسيع القائمة' : 'Expand sidebar') : (ar ? 'طي القائمة' : 'Collapse sidebar');
    caption.textContent = label;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-expanded', String(!collapsed));
    button.title = label;
    icon.innerHTML = '<path d="M4 6h16 M4 12h16 M4 18h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
  }
  updateNavigation();
  button.addEventListener('click', () => {
    // Animate only the customer's own click, never the first display of a page.
    document.body.classList.add('account-nav-animate');
    collapsed = !collapsed;
    updateNavigation();
    try { localStorage.setItem(preferenceKey, String(collapsed)); } catch (_) {}
  });
  // The menu keeps its own scroll position from one account page to the next.
  const scrollKey = 'eb.ui.accountNavScroll';
  try { side.scrollTop = Number(sessionStorage.getItem(scrollKey)) || 0; } catch (_) {}
  const active = side.querySelector('[aria-current=page]');
  if (active) {
    const row = active.getBoundingClientRect(), box = side.getBoundingClientRect();
    if (row.bottom > box.bottom - 12) side.scrollTop += row.bottom - box.bottom + 12;
    else if (row.top < box.top + 12) side.scrollTop -= box.top + 12 - row.top;
  }
  window.addEventListener('pagehide', () => { try { sessionStorage.setItem(scrollKey, String(side.scrollTop)); } catch (_) {} });
  const tip = document.createElement('div');
  tip.className = 'account-nav-tooltip';
  tip.id = 'accountNavTooltip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.append(tip);
  let current = null, touchItem = null;
  const compact = () => matchMedia('(min-width: 1001px)').matches && collapsed;
  const arabic = () => localStorage.getItem('eb-lang') === 'ar';
  const names = {
    account:'نظرة عامة', 'ai-studio':'استوديو الذكاء الاصطناعي', profile:'ملفي الشخصي', orders:'طلباتي', bookings:'حجوزاتي',
    reviews:'التقييمات', wishlist:'المفضلة', 'coordinator-messages':'الرسائل', notifications:'الإشعارات',
    reminders:'تذكيراتي', recipients:'المستلمون', subscription:'الاشتراكات',
    'payment-methods':'طرق الدفع', settings:'الإعدادات'
  };
  function label(item) {
    const route = item.getAttribute('href')?.replace(/^customer-/, '').replace(/\.html$/, '');
    if (arabic()) return names[route] || (item.matches('.account-signout') ? 'تسجيل الخروج' : item.title);
    return item.title || item.querySelector('.account-nav-label')?.textContent || item.textContent.trim();
  }
  function hide() {
    if (current) current.removeAttribute('aria-describedby');
    current = null; tip.hidden = true;
  }
  function show(item) {
    if (!compact()) return;
    hide(); current = item;
    tip.textContent = label(item); tip.dir = arabic() ? 'rtl' : 'ltr';
    tip.hidden = false; item.setAttribute('aria-describedby', tip.id);
    const r = item.getBoundingClientRect(), t = tip.getBoundingClientRect();
    const rtl = getComputedStyle(side).direction === 'rtl';
    const x = rtl ? r.left - t.width - 10 : r.right + 10;
    tip.style.left = Math.max(8, Math.min(x, innerWidth - t.width - 8)) + 'px';
    tip.style.top = Math.max(8, Math.min(r.top + (r.height - t.height)/2, innerHeight - t.height - 8)) + 'px';
  }
  side.querySelectorAll('nav a, .account-signout').forEach(item => {
    if (arabic()) item.setAttribute('aria-label', label(item));
    item.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') show(item); });
    item.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && document.activeElement !== item) hide(); });
    item.addEventListener('focus', () => show(item));
    item.addEventListener('blur', () => { if (current === item) hide(); });
    item.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && compact()) {
        touchItem = touchItem === item ? null : item;
        if (touchItem) show(item);
      }
    });
    item.addEventListener('click', e => {
      if (touchItem === item && compact()) { e.preventDefault(); show(item); }
    });
  });
  document.addEventListener('pointerdown', e => {
    if (!side.contains(e.target)) { touchItem = null; hide(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { touchItem = null; hide(); } });
  window.addEventListener('resize', hide);
  window.addEventListener('scroll', hide, true);
})();
