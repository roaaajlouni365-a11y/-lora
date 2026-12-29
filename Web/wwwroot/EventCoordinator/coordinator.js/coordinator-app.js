(function () {
  'use strict';
  if (document.body?.dataset.page === 'reviews' && !document.querySelector('link[href*="coordinator-reviews-design.css"]')) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/EventCoordinator/coordinator.css/coordinator-reviews-design.css?v=1';
    document.head.append(css);
  }
  if (/coordinator-bookings\.html$/i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)) && document.currentScript) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('../coordinator.css/coordinator-request-history.css?v=1', document.currentScript.src).href;
    document.head.append(style);
  }
  const A = () => window.EventBoxAuth;
  const M = () => window.EventBoxMarketplace;
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const safeImage = value => { if (!value) return '../../Share/events.png'; try { const url = new URL(value, location.href); return ['http:', 'https:', 'data:'].includes(url.protocol) && (!url.protocol.startsWith('data:') || /^data:image\/(png|jpeg|webp|gif);base64,/i.test(value)) ? url.href : '../../Share/events.png'; } catch (_) { return '../../Share/events.png'; } };
  const fmtDate = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); };
  const fmtDateTime = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-US', { day: '2-digit', month: 'short', year: 'numeric', hour12: false, hour: '2-digit', minute: '2-digit' }); };
  const cash = value => Number(value) > 0 ? Number(value).toFixed(2) + ' JOD' : 'Price on request';
  const nav = {
    dashboard: ['Dashboard', 'M3 10l9-7 9 7v11h-6v-7H9v7H3z'], profile: ['Profile', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 22v-3a8 8 0 0 1 16 0v3'],
    subscription: ['Subscription', 'M3 5h18v14H3z M3 10h18 M6 15h5'],
    services: ['Services', 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z'], bookings: ['Bookings', 'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16 M8 15l3 3 5-5'],
    calendar: ['Calendar & Availability', 'M4 5h16v16H4z M8 2v6 M16 2v6 M4 10h16 M12 13v4h3'],
    messages: ['Messages', 'M3 3h18v14H8l-5 4V3z M7 8h10 M7 12h7'], reviews: ['Reviews', 'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z'],
    notifications: ['Notifications', 'M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3z M10 21h4']
  };
  // The side menu follows the customer account menu: the same line icons, grouped under small headings.
  const navGroups = [['ACCOUNT', 'الحساب', ['dashboard', 'profile', 'subscription']], ['MY WORK', 'عملي', ['services', 'bookings', 'calendar']], ['CUSTOMERS', 'العملاء', ['messages', 'reviews', 'notifications']]];
  const lineIcon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const current = () => A().current();
  // Registration and profile editing share these persisted business fields.
  const profileComplete = user => ['name','businessName','phone','city'].every(key => String(user?.[key] || '').trim()) && String(user?.description || '').trim().length >= 30;
  const ownServices = () => M().services().filter(item => String(M().ownerFor(item)?.id || item.coordinatorId) === String(current().id));
  const ownBookings = () => M().bookings().filter(item => String(M().ownerFor(item)?.id || item.coordinatorId) === String(current().id));
  const messageRows = () => { const rows = A().read('eb.coordinatorMessages', []); return Array.isArray(rows) ? rows : []; };
  const ownNotifications = () => A().notifications(current().id).filter(item => !item.recipientRole || item.recipientRole === 'EventCoordinator');
  const badge = status => `<span class="badge ${esc(String(status || 'Pending').toLowerCase())}">${esc(status || 'Pending')}</span>`;
  const empty = message => `<div class="empty"><i class="fa-regular fa-calendar"></i><p>${esc(message)}</p></div>`;
  const reviewText = (en,ar) => localStorage.getItem("eb-lang")==="ar" ? ar : en;
  // The coordinator app also runs with older compiled Razor views, which may not
  // include the public-profile helper. Keep this private dashboard query local.
  const reviewRows = () => {
    const me = current(), bookings = ownBookings(), seen = new Set();
    const ids = new Set([me?.id, me?.providerId].filter(Boolean).map(String));
    const completed = new Map(bookings.filter(b => b.status === 'Completed')
      .map(b => [String(b.id), b]));
    const rows = A().read('reviews', []);
    return (Array.isArray(rows) ? rows : []).filter(r => {
      if (!r || r.isDemo || !r.id || !Number.isInteger(Number(r.rating)) ||
          Number(r.rating) < 1 || Number(r.rating) > 5 ||
          !['Pending','Approved','Published','Hidden','Rejected'].includes(r.status) || seen.has(String(r.id))) return false;
      const b = completed.get(String(r.bookingId || ''));
      if (!b || ![b.providerId,b.coordinatorId,b.ownerId].some(id => id && ids.has(String(id)))) return false;
      if (r.providerId && ![...ids,b.providerId,b.coordinatorId,b.ownerId].filter(Boolean).map(String).includes(String(r.providerId))) return false;
      if (r.serviceId && b.serviceId && String(r.serviceId) !== String(b.serviceId)) return false;
      seen.add(String(r.id)); return true;
    });
  };
  const seenReviewsKey = () => 'eb.ui.seenReviews.' + current().id;
  function updateReviewBadge() {
    const link = document.querySelector('.side nav a[href="coordinator-reviews.html"]');
    if (!link) return;
    const seen = new Set(A().read(seenReviewsKey(), []) || []);
    const ids = reviewRows().map(review => String(review.id));
    if (document.visibilityState === 'visible') {
      const displayed = [...document.querySelectorAll('#reviewList [data-review-id]')]
        .filter(card => !card.hidden && !seen.has(card.dataset.reviewId));
      if (displayed.length) {
        const next = new Set([...seen, ...displayed.map(card => card.dataset.reviewId)]);
        if (A().write(seenReviewsKey(), [...next])) displayed.forEach(card => seen.add(card.dataset.reviewId));
      }
    }
    const count = ids.filter(id => !seen.has(id)).length;
    let badge = link.querySelector('.nav-count');
    if (!count) { badge?.remove(); return; }
    if (!badge) { badge = document.createElement('span'); badge.className = 'nav-count'; link.append(badge); }
    badge.textContent = String(count);
    badge.setAttribute('aria-label', count + ' ' + reviewText('unread reviews','تقييمات جديدة'));
  }
  window.addEventListener('eventbox:data-changed', event => {
    if (event.detail !== 'reviews') return;
    if (document.querySelector('#reviewList')) {
      const query = $('#reviewSearch').value, rating = $('#reviewFilter').value;
      $('#pageContent').innerHTML = reviewsPage();
      bindReviews();
      $('#reviewSearch').value = query;
      $('#reviewFilter').value = rating;
      $('#reviewFilter').dispatchEvent(new Event('change'));
    } else updateReviewBadge();
  });
  document.addEventListener('visibilitychange', updateReviewBadge);
  function bookingNoticeId(note) {
    return /BOOK|CANCEL/i.test(note.type || '') ? String(note.relatedEntityId || note.referenceId || '') : '';
  }
  function unreadBookingCount() {
    const ids = new Set(ownNotifications().filter(note => !note.read).map(bookingNoticeId));
    return ownBookings().filter(booking => ids.has(String(booking.id))).length;
  }
  function readBookingUpdates(bookingId) {
    const updates = ownNotifications().filter(note => !note.read && bookingNoticeId(note) === String(bookingId));
    if (!updates.length) return;
    updates.forEach(note => A().markNotificationRead(note.id));
    const unread = ownNotifications().filter(note => !note.read).length;
    const counts = [
      ['.side nav a[href="coordinator-bookings.html"] .nav-count', unreadBookingCount()],
      ['.side nav a[href="coordinator-notifications.html"] .nav-count', unread],
      ['.topbar .notification-dot', unread]
    ];
    for (const [selector, count] of counts) {
      const badge = document.querySelector(selector);
      if (!badge) continue;
      if (!count) badge.remove();
      else { badge.textContent = String(count); badge.removeAttribute('aria-label'); }
    }
  }
  function bindSidebar() {
    const shell = document.querySelector('.coordinator-shell'), side = shell?.querySelector('aside.side');
    if (!side) return;
    if (!document.getElementById('provider-sidebar-style')) {
      const style = document.createElement('link');
      style.id = 'provider-sidebar-style'; style.rel = 'stylesheet';
      style.href = '/EventCoordinator/coordinator.css/coordinator-sidebar.css?v=1';
      document.head.append(style);
    }
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'provider-sidebar-toggle';
    button.setAttribute('aria-controls', 'provider-navigation');
    button.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    side.querySelector('nav').id = 'provider-navigation'; side.prepend(button);
    window.EloraProviderNav?.layout(side, button, side.querySelector('.brand'));
    let collapsed = false;
    try { collapsed = localStorage.getItem('eb.ui.providerSidebarCollapsed') === 'true'; } catch (_) {}
    const apply = animate => {
      window.EloraProviderNav?.set(collapsed, animate);
      shell.classList.toggle('provider-sidebar-collapsed', collapsed);
      const ar = document.documentElement.lang.startsWith('ar');
      button.setAttribute('aria-expanded', String(!collapsed));
      const label = ar ? (collapsed ? 'فتح القائمة الجانبية' : 'طي القائمة الجانبية') : (collapsed ? 'Expand sidebar' : 'Collapse sidebar');
      button.setAttribute('aria-label', label); button.title = label;
      side.querySelectorAll('nav a, .logout').forEach(link => {
        const text = link.querySelector('span:not(.nav-count)')?.textContent.trim();
        if (text) { link.setAttribute('aria-label', text); link.title = collapsed ? text : ''; }
      });
    };
    button.addEventListener('click', () => {
      collapsed = !collapsed; apply(true);
      try { localStorage.setItem('eb.ui.providerSidebarCollapsed', String(collapsed)); } catch (_) {}
    });
    apply();
  }
  function shell(page, user) {
    const unread = ownNotifications().filter(item => !item.read).length;
    const pendingBookings = unreadBookingCount();
    const dashboardHeader = page === 'dashboard';
    return `<div class="coordinator-shell"><aside class="side"><a class="brand" href="coordinator-dashboard.html">Event <strong>Box</strong></a><div class="side-label">Coordinator workspace</div><div class="side-identity notranslate" translate="no"><span class="side-initials" aria-hidden="true">${esc(String(user.businessName || user.name || 'C').trim().split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase())}</span><strong>${esc(user.businessName || user.name)}</strong><small>${serviceText('My Account', 'حسابي')}</small></div><nav>${navGroups.map(([group, groupAr, keys]) => `<p class="side-group notranslate" translate="no">${serviceText(group, groupAr)}</p>` + keys.map(key => [key, nav[key]]).map(([key, value]) => `<a href="coordinator-${key}.html" class="${page === key ? 'active' : ''}" ${page === key ? 'aria-current="page"' : ''}>${lineIcon(value[1])}<span>${value[0]}</span>${key === 'bookings' && pendingBookings ? `<span class="nav-count" aria-label="${pendingBookings} ${localStorage.getItem('eb-lang') === 'ar' ? 'حجوزات فيها تحديث جديد' : 'bookings with unread updates'}">${pendingBookings}</span>` : ''}${key === 'messages' && unreadMessages() ? `<span class="nav-count">${unreadMessages()}</span>` : ''}${key === 'notifications' && unread ? `<span class="nav-count">${unread}</span>` : ''}</a>`).join('')).join('')}</nav><button id="logoutBtn" class="btn secondary logout">${lineIcon('M9 3H3v18h6 M9 12h12 M16 7l5 5-5 5')}<span>Sign out</span></button></aside><main class="main"><header class="topbar ${dashboardHeader ? 'dashboard-topbar' : ''}"><div><h1>${dashboardHeader ? 'Dashboard' : page === 'profile' ? 'Public Business Profile & Portfolio' : nav[page]?.[0] || 'Coordinator'}</h1></div><div class="header-actions">${dashboardHeader ? `<a class="btn topbar-primary" href="coordinator-services.html#serviceForm"><i class="fa-solid fa-plus" aria-hidden="true"></i> Add Service</a>` : ''}<a class="icon-link" href="coordinator-notifications.html" aria-label="Notifications"><i class="fa-regular fa-bell"></i>${unread ? `<span class="notification-dot">${unread}</span>` : ''}</a><a class="welcome profile-link" href="coordinator-profile.html"><span class="avatar">${user.profileImage ? `<img src="${safeImage(user.profileImage)}" alt="">` : esc((user.name || 'C').slice(0, 1).toUpperCase())}</span><span><strong>${esc(user.businessName || user.name)}</strong><small>${user.providerSubtype === 'Photographer' ? serviceText('Photographer','مصوّر') : user.providerSubtype === 'ActivityProvider' ? serviceText('Activity / Workshop Provider','مقدّم أنشطة أو ورش') : serviceText('Event Coordinator','منسّق مناسبات')}</small></span></a></div></header><div id="pageContent"></div></main></div>`;
  }
  function unreadMessages() { return messageRows().filter(message => String(message.coordinatorId) === String(current().id) && String(message.senderId) !== String(current().id) && !message.readByCoordinator).length; }
  // These pages open without the conversations, so the unread count arrives just after the page.
  async function loadMessageBadge() {
    try {
      const response = await fetch('/EventCoordinator/api/state/refresh?keys=eb.coordinatorMessages', { credentials: 'same-origin', cache: 'no-store' });
      const rows = (await response.json()).keys?.['eb.coordinatorMessages'], id = String(current().id);
      const count = (Array.isArray(rows) ? rows : []).filter(row => String(row.coordinatorId) === id && String(row.senderId) !== id && !row.readByCoordinator).length;
      const link = document.querySelector('.side nav a[href="coordinator-messages.html"]');
      if (!count || !link || link.querySelector('.nav-count')) return;
      const badge = document.createElement('span'); badge.className = 'nav-count'; badge.textContent = String(count); link.append(badge);
    } catch (_) { /* The badge is only a hint; the page works without it. */ }
  }
  function authPage(app, register) {
    if(register){
      const applicant=current();
      if(applicant?.role==='EventCoordinator' && applicant.accountApprovalStatus==='Pending'){ location.replace('coordinator-pending-approval.html'); return; }
      return window.EloraCoordinatorRegistration(app);
    }
    // The sign-in page now uses the shared Event Box login layout (same as Admin); its form is in the page itself.
    const staticForm = !register && !app && document.getElementById('authForm');
    if (staticForm) { const toggle = document.getElementById('togglePassword'), pass = document.getElementById('password'); if (toggle && pass) toggle.addEventListener('click', () => { pass.type = pass.type === 'password' ? 'text' : 'password'; toggle.textContent = pass.type === 'password' ? 'Show' : 'Hide'; }); }
    else app.innerHTML = `<div class="auth-page"><aside class="auth-aside"><a class="brand" href="../../Customer/customer.html/customer-home.html">Event <strong>Box</strong></a><div><span class="eyebrow">EVENT BOX · COORDINATOR PORTAL</span><h1>${register ? 'Show clients how you make moments memorable.' : 'Welcome back.'}</h1><p>${register ? 'Apply to list your event-planning business. An administrator reviews your profile before customers can discover your services.' : 'Manage your approved services, booking requests and customer conversations.'}</p></div><span>Thoughtfully chosen. Beautifully celebrated.</span></aside><main class="auth-main"><section class="auth-card"><span class="eyebrow">${register ? 'COORDINATOR APPLICATION' : 'COORDINATOR SIGN IN'}</span><h2>${register ? 'Apply to join Event Box' : 'Sign in'}</h2><p class="muted">${register ? 'Complete your business profile. Required fields are marked.' : 'Access your coordinator workspace.'}</p><form id="authForm">${register ? `<div class="form-grid"><div class="field"><label>Your name *</label><input name="name" autocomplete="name" maxlength="100" required></div><div class="field"><label>Business name *</label><input name="businessName" autocomplete="organization" maxlength="120" required></div><div class="field"><label>Phone *</label><input name="phone" type="tel" maxlength="25" required></div><div class="field"><label>City *</label><input name="city" maxlength="80" placeholder="Amman" required></div></div><div class="field"><label>What services do you provide? *</label><textarea name="description" minlength="30" maxlength="500" required></textarea></div>` : ''}<div class="field"><label>Email *</label><input name="email" type="email" autocomplete="email" maxlength="254" required></div><div class="field"><label>Password *</label><input name="password" type="password" minlength="8" autocomplete="${register ? 'new-password' : 'current-password'}" required></div><p id="authError" class="form-error" role="alert"></p><button class="btn" type="submit">${register ? 'Submit application' : 'Sign in'} <i class="fa-solid fa-arrow-right"></i></button></form><p class="auth-foot">${register ? 'Already applied?' : 'New coordinator?'} <a href="coordinator-${register ? 'login' : 'register'}.html">${register ? 'Sign in' : 'Apply to join'}</a></p><p class="auth-foot"><a href="../../Customer/customer.html/customer-home.html">Return to Event Box</a></p></section></main></div>`;
    $('#authForm').addEventListener('submit', event => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); let result; if (register) { result = A().registerEventCoordinator(data); if (result.ok) { const login = A().login(data.email, data.password, 'EventCoordinator'); if (!login.ok) { $('#authError').textContent = login.message; return; } location.href = 'coordinator-pending-approval.html'; return; } } else { result = A().login(data.email, data.password, 'EventCoordinator'); if (result.ok) { location.href = result.user.accountApprovalStatus === 'Approved' ? 'coordinator-dashboard.html' : 'coordinator-pending-approval.html'; return; } } $('#authError').textContent = result.message || 'Please check your details and try again.'; });
  }
  function renderPending() {
    const user = A().requireRole('EventCoordinator');
    if (!user) return;
    if (user.accountApprovalStatus === 'Approved') { location.replace('coordinator-dashboard.html'); return; }
    const rejected = user.accountApprovalStatus === 'Rejected';
    const status = rejected ? 'Rejected' : 'Pending';
    const title = rejected ? 'Your application needs attention' : 'Your application is under review';
    const description = rejected
      ? 'The Élora team did not approve this application. Read the decision reason below or contact support.'
      : 'Your application was submitted successfully and is awaiting admin approval. Sign in anytime to follow its status. Your services remain hidden until approval.';
    const submitted=user.applicationSubmittedAt||user.createdAt;
    const submittedLabel=submitted&&Number.isFinite(Date.parse(submitted))?new Intl.DateTimeFormat(document.documentElement.lang==='ar'?'ar-JO':'en-GB',{day:'numeric',month:'short',year:'numeric'}).format(new Date(submitted)):'Not recorded';
    $('#coordinatorApp').innerHTML = `<main class="status-page">
      <header class="status-header"><div class="status-brand-group"><a class="elora-back-button" href="../../Customer/customer.html/customer-home.html"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i><span>Back</span></a><a class="brand" href="../../Customer/customer.html/customer-home.html">Élora</a></div><div class="status-header-actions"><div class="status-account"><span class="avatar">${user.profileImage ? `<img src="${safeImage(user.profileImage)}" alt="">` : '<i class="fa-regular fa-user" aria-hidden="true"></i>'}</span><span><strong>${esc(user.name||user.businessName)}</strong><small>${user.providerSubtype === 'Photographer' ? serviceText('Photographer','مصوّر') : user.providerSubtype === 'ActivityProvider' ? serviceText('Activity / Workshop Provider','مقدّم أنشطة أو ورش') : serviceText('Event Coordinator','منسّق مناسبات')}</small></span></div><button id="logoutBtn" class="btn elora-auth-button"><i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i> Sign Out</button></div></header>
      <section class="status-card ${rejected?'status-rejected':''}" aria-labelledby="applicationStatusTitle">
        <div class="status-icon" aria-hidden="true"><svg viewBox="0 0 150 125" fill="none"><ellipse cx="69" cy="68" rx="59" ry="49" fill="currentColor" opacity=".09"/><g stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"><path d="M54 18H40a7 7 0 0 0-7 7v78a7 7 0 0 0 7 7h66a7 7 0 0 0 7-7V25a7 7 0 0 0-7-7H91"/><path d="M55 12h10a9 9 0 0 1 18 0h9v14H55z" fill="var(--status-surface)"/><path d="M47 40h12v12H47zM48 44l4 4 8-10M47 61h12v12H47zM48 65l4 4 8-10M47 82h12v12H47zM48 86l4 4 8-10M67 43h31M67 49h21M67 65h25M67 71h15M67 86h13" stroke-width="2"/><circle cx="105" cy="83" r="21" fill="var(--status-surface)"/><path d="m121 99 16 16" stroke-width="8"/><path d="m132 20 8-6M126 8l2-6M138 32l8 1" opacity=".35"/></g></svg></div>
        <span class="eyebrow">APPLICATION STATUS</span><h1 id="applicationStatusTitle">${title}</h1><p class="status-description">${description}</p>
        <span class="status-pill ${status.toLowerCase()}"><i class="fa-regular ${rejected?'fa-circle-xmark':'fa-clock'}" aria-hidden="true"></i>${status}</span>
        ${rejected && user.rejectionReason ? `<div class="rejection-note"><strong><i class="fa-regular fa-file-lines" aria-hidden="true"></i> Admin Note</strong><p dir="auto">${esc(user.rejectionReason)}</p></div>` : ''}
        <div class="status-summary"><p class="status-applicant"><i class="fa-regular fa-user" aria-hidden="true"></i><strong>${esc(user.name||user.businessName)}</strong></p><p><i class="fa-regular fa-envelope" aria-hidden="true"></i><span><bdi>${esc(user.email||'')}</bdi>${user.city?' – '+esc(user.city):''}</span></p><p><i class="fa-regular fa-calendar-days" aria-hidden="true"></i><span>Submitted: <bdi>${esc(submittedLabel)}</bdi></span></p></div>
        <footer class="status-actions"><button type="button" class="btn" id="checkApplicationStatus"><i class="fa-solid fa-arrows-rotate" aria-hidden="true"></i> Check Status</button><a class="btn secondary" href="../../Customer/customer.html/customer-contact.html"><i class="fa-solid fa-headset" aria-hidden="true"></i> Contact Support</a></footer>
      </section>
    </main>`;
    $('#logoutBtn').addEventListener('click', () => { A().logout(); location.href = 'coordinator-login.html'; });
    $('#checkApplicationStatus').addEventListener('click',()=>location.reload());
  }
  // Only the 'pending approval' page waits for the approval decision. Registered on every coordinator page, this
  // sent an approved coordinator back to the dashboard whenever the users list changed (another tab, live updates),
  // so Profile/Services/etc. kept bouncing to the dashboard.
  window.addEventListener('storage', event => { if (document.body?.dataset.page === 'pending' && (!event.key || event.key === 'eb.users.v1')) renderPending(); });
  window.addEventListener('pageshow', () => { if (document.body.dataset.page === 'pending') renderPending(); });
  function dashboard() {
    const all = ownBookings();
    const services = ownServices().filter(item => !['Archived', 'Deleted'].includes(item.status));
    const activeServices = services.filter(item => item.status === 'Active');
    const pending = all.filter(item => item.status === 'Pending' && item.quote?.status !== 'Offered');
    const confirmed = all.filter(item => item.status === 'Confirmed');
    const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
    const bookingDate = item => new Date(item.startAt || `${item.bookingDate || ''}T${item.bookingTime || '00:00'}`);
    const upcomingAll = confirmed.filter(item => { const date = bookingDate(item); return !Number.isNaN(date.getTime()) && date >= startOfToday; }).sort((a, b) => bookingDate(a) - bookingDate(b)), upcoming = upcomingAll.slice(0, 4);
    const inProgress = all.filter(item => item.status === 'In Progress').length, completed = all.filter(item => item.status === 'Completed').length;
    const availability = M().read('eventCoordinatorAvailability').find(row => ownsAvailability(row, current().id));
    const todayKey = `${startOfToday.getFullYear()}-${String(startOfToday.getMonth() + 1).padStart(2, '0')}-${String(startOfToday.getDate()).padStart(2, '0')}`;
    const manualSchedule = [...(availability?.blockedDates || []).map(item => ({ date: String(item.date || item), title: 'Day off', detail: 'Unavailable all day' })), ...(availability?.blockedSlots || []).map(item => ({ date: item.date, title: 'Busy hours', detail: `${item.start}–${item.end}` }))].filter(item => item.date >= todayKey).sort((a,b) => a.date.localeCompare(b.date)).slice(0, 4);
    const requests = pending.slice().sort((a, b) => Date.parse(b.createdAt || b.startAt || b.bookingDate) - Date.parse(a.createdAt || a.startAt || a.bookingDate)).slice(0, 4);
    const customers = A().users().filter(user => user.role === 'Customer');
    const messages = messageRows().filter(item => String(item.coordinatorId) === String(current().id) && customers.some(user => String(user.id) === String(item.customerId))).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3);
    const reviews = reviewRows().slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3);
    const allReviews = reviewRows();
    const publishedReviews = allReviews.filter(r => ['Approved','Published'].includes(r.status));
    const average = publishedReviews.length ? (publishedReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / publishedReviews.length).toFixed(1) : '—';
    const stat = (label, value, icon, href, detail) => `<a class="dashboard-stat" href="${href}"><span class="dashboard-stat-icon"><i class="fa-solid ${icon}" aria-hidden="true"></i></span><span class="dashboard-stat-copy"><small>${label}</small><strong>${value}</strong><em>${detail}</em></span><i class="fa-solid fa-arrow-up-right-from-square dashboard-stat-arrow" aria-hidden="true"></i></a>`;
    return `<div class="dashboard-page">
      <section class="dashboard-stats" aria-label="Your business at a glance">
        ${stat('Pending requests', pending.length, 'fa-inbox', 'coordinator-bookings.html?status=Pending', pending.length ? 'Need your response' : 'No requests waiting')}
        ${stat('Upcoming bookings', upcomingAll.length, 'fa-calendar-check', 'coordinator-calendar.html', 'Confirmed events ahead')}
        ${stat(serviceText('In progress', 'قيد التنفيذ'), inProgress, 'fa-spinner', 'coordinator-bookings.html?status=In%20Progress', serviceText('Services you started', 'خدمات بدأ تنفيذها'))}
        ${stat(serviceText('Completed', 'المكتملة'), completed, 'fa-circle-check', 'coordinator-bookings.html?status=Completed', serviceText('Finished services', 'خدمات منتهية'))}
        ${stat('Active services', activeServices.length, 'fa-wand-magic-sparkles', 'coordinator-services.html', `${services.length} listed service${services.length === 1 ? '' : 's'}`)}
        ${stat(reviewText('Average published rating','متوسط التقييمات المنشورة'), `${average}${publishedReviews.length ? '<small class="dashboard-rating-scale"> / 5</small>' : ''}`, 'fa-star', 'coordinator-reviews.html', reviewText(`${allReviews.length} received · ${publishedReviews.length} published`, `${allReviews.length} مستلم · ${publishedReviews.length} منشور`))}
      </section>
      <section class="dashboard-primary-grid" aria-label="Bookings overview">
        <article class="panel dashboard-panel request-panel"><div class="dashboard-panel-head"><div><span class="dashboard-kicker">ACTION NEEDED</span><h2>Booking requests</h2><p>Review requests and keep customers updated.</p></div><a class="text-link" href="coordinator-bookings.html?status=Pending">View all <i class="fa-solid fa-arrow-right"></i></a></div>
          ${requests.length ? `<div class="dashboard-list">${requests.map(item => `<a class="dashboard-booking-row" href="coordinator-bookings.html?status=Pending&booking=${encodeURIComponent(item.id)}"><span class="dashboard-row-icon"><i class="fa-regular fa-calendar"></i></span><span class="dashboard-row-main"><strong>${esc(item.serviceName || 'Event service')}</strong><small>${esc(item.customerName || 'Customer')} · ${fmtDate(item.startAt || item.bookingDate)}</small></span>${badge(item.status)}<i class="fa-solid fa-chevron-right dashboard-chevron" aria-hidden="true"></i></a>`).join('')}</div>` : `<div class="dashboard-empty"><span><i class="fa-regular fa-circle-check"></i></span><strong>All caught up</strong><p>New booking requests will appear here.</p></div>`}
        </article>
        <article class="panel dashboard-panel schedule-panel"><div class="dashboard-panel-head"><div><span class="dashboard-kicker">YOUR CALENDAR</span><h2>Upcoming schedule</h2><p>Your next confirmed events.</p></div><a class="dashboard-icon-link" href="coordinator-calendar.html" aria-label="Open calendar"><i class="fa-solid fa-arrow-up-right-from-square"></i></a></div>
          ${upcoming.length || manualSchedule.length ? `<div class="dashboard-schedule-list">${upcoming.map(item => { const date = bookingDate(item); return `<a class="dashboard-schedule-item" href="coordinator-bookings.html?booking=${encodeURIComponent(item.id)}"><span class="schedule-date"><strong>${date.toLocaleDateString(undefined, { day: '2-digit' })}</strong><small>${date.toLocaleDateString(undefined, { month: 'short' })}</small></span><span class="dashboard-row-main"><strong>${esc(item.serviceName || 'Event service')}</strong><small>${esc(item.customerName || 'Customer')} · ${date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</small></span></a>`; }).join('')}${manualSchedule.map(item => { const date = new Date(item.date + 'T12:00:00'); return `<a class="dashboard-schedule-item" href="coordinator-calendar.html?month=${encodeURIComponent(item.date.slice(0, 7))}&day=${encodeURIComponent(item.date)}"><span class="schedule-date"><strong>${date.getDate()}</strong><small>${date.toLocaleDateString(undefined, { month: 'short' })}</small></span><span class="dashboard-row-main"><strong>${esc(item.title)}</strong><small>${esc(item.detail)}</small></span></a>`; }).join('')}</div>` : `<div class="dashboard-empty"><span><i class="fa-regular fa-calendar"></i></span><strong>No upcoming dates</strong><p>Bookings and busy days will appear here.</p></div>`}
          <a class="dashboard-manage-link" href="coordinator-services.html#availability"><i class="fa-regular fa-clock"></i> Manage availability</a>
        </article>
      </section>
      <section class="dashboard-secondary-grid" aria-label="Recent customer activity">
        <article class="panel dashboard-panel activity-panel"><div class="dashboard-panel-head"><div><span class="dashboard-kicker">CUSTOMER ACTIVITY</span><h2>Recent messages</h2></div><a class="text-link" href="coordinator-messages.html">Open inbox <i class="fa-solid fa-arrow-right"></i></a></div>
          ${messages.length ? `<div class="dashboard-activity-list">${messages.map(item => `<a class="dashboard-activity-row" href="coordinator-messages.html?customer=${encodeURIComponent(item.customerId)}"><span class="activity-avatar">${esc((item.customerName || 'C').slice(0, 1).toUpperCase())}</span><span class="dashboard-row-main"><strong>${esc(item.customerName || 'Customer')}</strong><small dir="auto">${esc(item.body || (item.attachment ? 'Shared an attachment' : 'Zoom meeting invitation'))}</small></span><time>${fmtDateTime(item.createdAt)}</time></a>`).join('')}</div>` : `<p class="dashboard-muted-empty">Customer conversations will appear here.</p>`}
        </article>
        <article class="panel dashboard-panel activity-panel"><div class="dashboard-panel-head"><div><span class="dashboard-kicker">CLIENT FEEDBACK</span><h2>Latest reviews</h2></div><a class="text-link" href="coordinator-reviews.html">View reviews <i class="fa-solid fa-arrow-right"></i></a></div>
          ${reviews.length ? `<div class="dashboard-review-list">${reviews.map(item => `<article class="dashboard-review-row"><div class="dashboard-review-heading"><strong>${esc(item.customerName || 'Customer')}</strong><span class="dashboard-review-rating" aria-label="${Number(item.rating) || 0} out of 5">${'★'.repeat(Math.max(0, Math.min(5, Number(item.rating) || 0)))}${'☆'.repeat(5 - Math.max(0, Math.min(5, Number(item.rating) || 0)))}</span></div><p dir="auto">${esc(item.comment || 'Shared a rating.')}</p><small>${fmtDate(item.createdAt)}</small></article>`).join('')}</div>` : `<p class="dashboard-muted-empty">Reviews from completed bookings will appear here.</p>`}
        </article>
      </section>
    </div>`;
  }
  const serviceArabic = () => localStorage.getItem('eb-lang') === 'ar';
  const serviceText = (en, ar) => serviceArabic() ? ar : en;
  const eventCategories = ['Wedding Planning','Engagement Planning','Birthday Planning','Graduation Planning','Baby Shower Planning','Anniversary Planning','Corporate Events','Private Events','Other Events'];
  const eventCategoryArabic = ['تنظيم حفلات الزفاف','تنظيم حفلات الخطوبة','تنظيم أعياد الميلاد','تنظيم حفلات التخرج','تنظيم حفلات استقبال المولود','تنظيم الذكرى السنوية','فعاليات الشركات','المناسبات الخاصة','مناسبات أخرى'];
  const includedOptions = ['Event Planning & Coordination','Venue Coordination','Floral Arrangements','Decoration & Styling','Photography Coordination','Catering Coordination','Lighting & Sound Coordination','On-site Supervision'];
  const includedArabic = ['تخطيط وتنسيق المناسبة','تنسيق المكان','تنسيق الزهور','الديكور والتصميم','تنسيق التصوير','تنسيق الطعام والضيافة','تنسيق الإضاءة والصوت','الإشراف في الموقع'];
  function serviceChoices() {
    switch (current()?.providerSubtype) {
      case 'Photographer':
        return {categories:['Photography Session','Event Photography'], categoriesAr:['جلسة تصوير','تصوير مناسبات'], options:['Photography Coverage','Photo Editing','Digital Gallery'], optionsAr:['تغطية تصوير','تعديل الصور','معرض رقمي']};
      case 'ActivityProvider':
        return {categories:['Activity','Workshop'], categoriesAr:['نشاط','ورشة'], options:['Materials','Instructor','Equipment'], optionsAr:['المواد','المدرّب','المعدات']};
      default:
        return {categories:eventCategories, categoriesAr:eventCategoryArabic, options:includedOptions, optionsAr:includedArabic};
    }
  }
  function servicesPage() {
    const choices = serviceChoices();
    const rows = ownServices().filter(item => !['Archived', 'Deleted'].includes(item.status));
    return `<section class="panel services-panel">
      <div class="services-heading">
        <div><h2>My Services <span class="services-count">${rows.length}</span></h2><p class="muted">Keep your event services and availability up to date.</p></div>
        <button class="btn services-add" id="openServiceDialog" type="button"><i class="fa-solid fa-plus" aria-hidden="true"></i> Add Service</button>
      </div>
      <div class="services-toolbar"><label class="services-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input id="serviceSearch" type="search" placeholder="Search your services…" aria-label="Search services"></label><label class="services-filter"><span class="sr-only">Filter services</span><select id="serviceFilter" aria-label="Filter services"><option value="All">All services</option><option value="Active">Active</option><option value="Inactive">Inactive</option></select></label></div>
      <div class="service-list" id="serviceList">${rows.length ? rows.map(item => `<article class="service-row service-card" data-name="${esc((item.name + ' ' + item.category).toLowerCase())}" data-status="${item.status === 'Inactive' ? 'Inactive' : 'Active'}">
        <img src="${safeImage(item.image)}" alt="${esc(item.name)}">
        <div class="service-card-content"><div class="service-card-top"><span class="service-category">${esc(item.category || 'Event planning')}</span>${badge(item.status || 'Active')}</div><h3>${esc(item.name)}</h3>${item.adminHold ? `<p class="service-description"><strong>${serviceText('Stopped by the Élora team. Contact support to activate it again.', 'أوقف فريق إلورا هذه الخدمة. يرجى التواصل مع الدعم لإعادة تفعيلها.')}</strong></p>` : ''}<p class="service-description">${esc(item.description || 'Add a description so customers know what is included.')}</p><div class="service-facts">${(hours => hours > 0 ? `<span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${hours} ${hours === 1 ? 'hour' : 'hours'}</span>` : '')(item.durationMinutes > 0 ? item.durationMinutes / 60 : Number(item.duration))}<span><i class="fa-solid fa-tag" aria-hidden="true"></i> ${item.startingPrice!=null?'From '+Number(item.startingPrice).toFixed(2)+' JOD':'Price agreed with customer'}</span></div><div class="row-actions"><button class="btn small secondary" data-edit="${esc(item.id)}"><i class="fa-solid fa-pen" aria-hidden="true"></i> Edit</button><button class="btn small secondary" data-toggle="${esc(item.id)}" data-next="${item.status === 'Inactive' ? 'Active' : 'Inactive'}"${item.adminHold ? ' disabled' : ''}><i class="fa-regular ${item.status === 'Inactive' ? 'fa-circle-play' : 'fa-circle-pause'}" aria-hidden="true"></i> ${item.status === 'Inactive' ? 'Activate' : 'Deactivate'}</button><button class="btn small danger" data-archive="${esc(item.id)}"><i class="fa-regular fa-trash-can" aria-hidden="true"></i> Delete</button></div></div>
      </article>`).join('') : empty('You have not added a service yet.')}</div>
      <p id="serviceEmpty" class="muted hidden">No services match this search or filter.</p>
      <dialog class="service-dialog" id="serviceDialog" aria-labelledby="serviceDialogTitle">
        <div class="service-dialog-head"><div><span class="eyebrow">SERVICE DETAILS</span><h2 id="serviceDialogTitle">Add a service</h2></div><button class="service-dialog-close" id="closeServiceDialog" type="button" aria-label="Close">×</button></div>
        <form id="serviceForm" dir="${serviceArabic() ? 'rtl' : 'ltr'}"><input type="hidden" name="id"><div class="form-grid">
          <div class="field"><label for="svcName">${serviceText('Service Name *','اسم الخدمة *')}</label><input id="svcName" name="name" maxlength="180" required></div>
          <div class="field"><label for="svcCategory">${serviceText('Service category *','تصنيف الخدمة *')}</label><select id="svcCategory" name="category" required><option value="">${serviceText('Choose category','اختاري التصنيف')}</option>${choices.categories.map((c,i)=>`<option value="${esc(c)}">${esc(serviceText(c,choices.categoriesAr[i]))}</option>`).join('')}</select></div>
          <div class="field"><label for="svcPrice">${serviceText('Starting Price (JOD) *','السعر يبدأ من (دينار) *')}</label><input id="svcPrice" name="startingPrice" type="number" min="0" max="999999999" step="0.01" required><small class="muted">${serviceText('Indicative starting price; final quote is agreed separately.','سعر مبدئي؛ يتم الاتفاق على السعر النهائي بشكل منفصل.')}</small></div>
          <div class="field"><label for="svcDuration">${serviceText('Duration (hours)','المدة (ساعات)')}</label><input id="svcDuration" name="duration" type="number" min="0.25" max="24" step="0.25"></div>
          <div class="field"><label for="svcGuests">${(current()?.providerSubtype === 'ActivityProvider' ? serviceText('Maximum participants','الحد الأقصى للمشاركين') : serviceText('Maximum Guest Capacity','الحد الأقصى للضيوف'))}</label><input id="svcGuests" name="maxGuestCapacity" type="number" min="1" max="100000" step="1"></div>
          <div class="field"><label for="svcCity">${serviceText('City','المدينة')}</label><input id="svcCity" name="city" maxlength="80"></div>
          <div class="field span-2"><label for="svcDescription">${serviceText('Description *','الوصف *')}</label><textarea id="svcDescription" name="description" maxlength="4000" required rows="3"></textarea></div>
          <fieldset class="span-2 service-inclusions"><legend>${serviceText('Included Services','الخدمات المشمولة')}</legend><div class="service-inclusions-grid">${choices.options.map((c,i)=>`<label><input type="checkbox" name="includedServices" value="${esc(c)}"><span>${esc(serviceText(c,choices.optionsAr[i]))}</span></label>`).join('')}</div></fieldset>
          <div class="field span-2 service-gallery-editor"><label for="svcGalleryFiles">${serviceText('Service photo gallery','معرض صور الخدمة')}</label><input id="svcGalleryFiles" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif"><small class="muted">${serviceText('Up to 8 photos, 1 MB each. Choose a cover or reorder below.','حتى 8 صور، بحد أقصى 1 ميغابايت للصورة. اختاري الغلاف ورتبي الصور أدناه.')}</small><div id="svcGalleryPreview" class="service-gallery-preview"></div><label for="svcImage">${serviceText('Or add an image URL','أو أضيفي رابط صورة')}</label><div class="service-gallery-url"><input id="svcImage" type="url" placeholder="https://..."><button type="button" id="addGalleryUrl" class="btn small secondary">${serviceText('Add','إضافة')}</button></div></div>
          <div class="field"><label for="svcStatus">${serviceText('Status','الحالة')}</label><select id="svcStatus" name="status"><option value="Draft">${serviceText("Draft","مسودة")}</option><option value="Active">${serviceText('Active','فعّالة')}</option><option value="Inactive">${serviceText('Inactive','غير فعّالة')}</option></select></div>
        </div><p id="serviceError" class="form-error" role="alert"></p><p id="serviceFeedback" class="feedback hidden" role="status"></p><div class="service-form-actions"><button class="btn" type="submit">${serviceText('Save service','حفظ الخدمة')}</button><button id="cancelEdit" class="btn secondary" type="button">${serviceText('Cancel','إلغاء')}</button></div></form>
      </dialog>
    </section>
    <section class="panel av-panel" id="availability"><div class="panel-head av-head"><span class="av-icon" aria-hidden="true"><i class="fa-regular fa-calendar"></i></span><div><h2>Availability</h2><p class="muted">Set your working hours, days off, and busy times.</p></div></div><a class="btn" href="coordinator-calendar.html#availability">Manage Calendar & Availability →</a></section>`;
  }
  function ownsAvailability(row, id) {
    const directId = row.coordinatorId ?? row.eventCoordinatorId;
    return directId != null && String(directId).trim() !== ''
      ? String(directId) === String(id)
      : String(M().ownerFor(row)?.id) === String(id);
  }
  function availabilityForm() {
    const id = current().id, records = M().read('eventCoordinatorAvailability'), matches = records.filter(row => ownsAvailability(row, id));
    if (matches.length > 1) return `<p class="form-error">More than one schedule is connected to this account. Contact support before editing.</p>`;
    const settings = matches[0] || {}, days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], saved = Object.fromEntries((settings.weeklySchedule || []).map(day => [String(day.day).toLowerCase(), day]));
    return `<form id="availabilityForm"><div class="av-week"><div class="av-card-head"><span class="av-icon" aria-hidden="true"><i class="fa-regular fa-clock"></i></span><div><h3>Weekly Working Hours</h3><p class="muted">Set the days and hours you're available for bookings.</p></div></div><div class="week-head" aria-hidden="true"><span>Day</span><span>Working Day</span><span>From</span><span>To</span></div><div class="week-grid">${days.map(day => { const item = saved[day.toLowerCase()] || {}; return `<div class="day-row"><input type="checkbox" name="enabled_${day.toLowerCase()}" ${item.enabled ? 'checked' : ''}><strong>${day}</strong><span class="day-time-label">From</span><input aria-label="${day} start time" type="time" name="start_${day.toLowerCase()}" value="${esc(item.start || '09:00')}"><span class="day-time-label">To</span><input aria-label="${day} end time" type="time" name="end_${day.toLowerCase()}" value="${esc(item.end || '17:00')}"><span class="day-closed">Closed</span><span class="day-closed">Closed</span></div>`; }).join('')}</div></div><div class="availability-exceptions"><div class="av-off"><div class="av-card-head"><span class="av-icon av-icon-off" aria-hidden="true"><i class="fa-regular fa-calendar-xmark"></i></span><div><h3>Days Off</h3><p class="muted">Customers cannot request bookings on these dates.</p></div></div><div class="availability-add-row"><input id="dayOffDate" type="date" aria-label="Choose a day off"><button type="button" class="btn" id="addDayOff">Add Day Off</button></div><input type="hidden" name="blockedDates" value="${esc((settings.blockedDates || []).map(date => date.date || date).join(', '))}"><div class="availability-chips" id="dayOffList"></div></div><div class="av-busy"><div class="av-card-head"><span class="av-icon" aria-hidden="true"><i class="fa-regular fa-clock"></i></span><div><h3>Busy Hours</h3><p class="muted">Block specific time ranges when you're not available.</p></div></div><div class="availability-add-row"><input id="busyDate" type="date" aria-label="Busy date"><input id="busyStart" type="time" aria-label="Busy from"><input id="busyEnd" type="time" aria-label="Busy until"><button type="button" class="btn" id="addBusyTime">Block Time</button></div><input type="hidden" name="blockedSlots" value="${esc(JSON.stringify(settings.blockedSlots || []))}"><div class="availability-chips" id="busyTimeList"></div></div></div><label class="check-label"><input type="checkbox" name="acceptBookings" ${settings.acceptBookings === false ? '' : 'checked'}> Accept new booking requests</label><p id="availabilityFeedback" class="form-error" role="status"></p><div class="av-actions"><button class="btn" type="submit"><i class="fa-solid fa-check" aria-hidden="true"></i> Save Availability</button></div></form>`;
  }
  // English (en-US, LTR) picker UI over the existing inputs. Stored values stay YYYY-MM-DD / HH:MM.
  function initArabicPickers(form, todayKey) {
    const fp = window.flatpickr;
    if (!fp || !form) return;
    const base = fp.l10ns && fp.l10ns.default ? fp.l10ns.default : {};
    const locale = Object.assign({}, base, { firstDayOfWeek: 0 });
    const ready = (label) => (_, __, instance) => {
      instance.calendarContainer.setAttribute('dir', 'ltr');
      instance.calendarContainer.setAttribute('lang', 'en-US');
      instance.calendarContainer.classList.add('eb-ar-picker');
      const alt = instance.altInput;
      if (alt) { alt.setAttribute('dir', 'ltr'); alt.setAttribute('lang', 'en-US'); alt.classList.add('eb-ar-field'); if (label) alt.setAttribute('aria-label', label); if (!alt.placeholder) alt.placeholder = instance.config.noCalendar ? 'Select time' : 'Select date'; }
    };
    const pickers = [];
    form.querySelectorAll('input[type="date"]').forEach(input => {
      pickers.push(fp(input, { locale, dateFormat: 'Y-m-d', altInput: true, altFormat: 'M j, Y', minDate: input.min || todayKey, disableMobile: true, onReady: ready(input.getAttribute('aria-label')) }));
    });
    form.querySelectorAll('input[type="time"]').forEach(input => {
      pickers.push(fp(input, { locale, enableTime: true, noCalendar: true, dateFormat: 'H:i', altInput: true, altFormat: 'h:i K', time_24hr: false, minuteIncrement: 5, defaultDate: input.value || null, disableMobile: true, onReady: ready(input.getAttribute('aria-label')) }));
    });
    // The editor clears fields after "Add"; keep the Arabic display in step with the real value.
    form.addEventListener('click', event => {
      if (!event.target.closest('#addDayOff, #addBusyTime')) return;
      window.setTimeout(() => pickers.forEach(picker => { if (!picker.input.value && picker.selectedDates.length) picker.clear(false); }), 0);
    });
  }
  function bindAvailabilityEditor(form) {
    if (!form) return;
    const dateField = form.elements.namedItem('blockedDates');
    const slotField = form.elements.namedItem('blockedSlots');
    const readDates = () => String(dateField.value || '').split(',').map(value => value.trim()).filter(Boolean);
    const readSlots = () => { try { const slots = JSON.parse(slotField.value || '[]'); return Array.isArray(slots) ? slots : []; } catch (_) { return []; } };
    const today = new Date(), todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    $('#dayOffDate').min = $('#busyDate').min = todayKey;
    const render = () => {
      $('#dayOffList').innerHTML = readDates().sort().map(date => `<span class="availability-chip">${esc(fmtDate(date))}<button type="button" data-remove-date="${esc(date)}" aria-label="Remove day off ${esc(date)}">×</button></span>`).join('') || '<small class="muted">No days off added.</small>';
      $('#busyTimeList').innerHTML = readSlots().sort((a,b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`)).map((slot, index) => `<span class="availability-chip">${esc(fmtDate(slot.date))} · ${esc(slot.start)}–${esc(slot.end)}<button type="button" data-remove-slot="${index}" aria-label="Remove busy time">×</button></span>`).join('') || '<small class="muted">No busy times added.</small>';
    };
    const message = text => { $('#availabilityFeedback').textContent = text; $('#availabilityFeedback').className = 'form-error'; };
    $('#addDayOff').addEventListener('click', () => { const date = $('#dayOffDate').value; if (!date || date < todayKey) { message('Choose a future date.'); return; } const dates = readDates(); if (!dates.includes(date)) dates.push(date); dateField.value = dates.join(','); slotField.value = JSON.stringify(readSlots().filter(slot => slot.date !== date)); $('#dayOffDate').value = ''; message(''); render(); });
    $('#addBusyTime').addEventListener('click', () => { const date = $('#busyDate').value, start = $('#busyStart').value, end = $('#busyEnd').value; if (!date || date < todayKey || !start || !end || start >= end) { message('Choose a future date and a valid start and end time.'); return; } if (readDates().includes(date)) { message('This is already a full day off. Remove it first to block specific hours.'); return; } const slots = readSlots(); if (slots.some(slot => slot.date === date && start < slot.end && end > slot.start)) { message('This busy time overlaps another block.'); return; } slots.push({ date, start, end }); slotField.value = JSON.stringify(slots); $('#busyStart').value = $('#busyEnd').value = ''; message(''); render(); });
    $('#dayOffList').addEventListener('click', event => { const button = event.target.closest('[data-remove-date]'); if (!button) return; dateField.value = readDates().filter(date => date !== button.dataset.removeDate).join(','); render(); });
    $('#busyTimeList').addEventListener('click', event => { const button = event.target.closest('[data-remove-slot]'); if (!button) return; const sorted = readSlots().sort((a,b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`)); sorted.splice(Number(button.dataset.removeSlot), 1); slotField.value = JSON.stringify(sorted); render(); });
    render();
    initArabicPickers(form, todayKey);
  }
  // The server also refuses to complete a booking before its start time.
  function notStarted(item) {
    return Date.parse(item.startAt) > Date.now() ? ` disabled title="${localStorage.getItem('eb-lang') === 'ar' ? 'يمكن إنهاء الحجز بعد موعد بدايته.' : 'Available after the booking start time.'}"` : '';
  }
  // The server also refuses to start a service before the day of the booking (Jordan time).
  function beforeDay(item) {
    const day = value => new Date(value).toLocaleDateString('en-CA', { timeZone: 'Asia/Amman' });
    return Date.parse(item.startAt) > Date.now() && day(item.startAt) > day(Date.now()) ? ` disabled title="${serviceText('Available from the day of the booking.', 'متاح من يوم الحجز.')}"` : '';
  }
  function bookingsPage() {
    const rows = ownBookings().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return `<section class="panel"><div class="panel-head"><div><h2>Customer bookings</h2><p class="muted">Review the request and agree on event scope, time, and price with the customer.</p></div><div class="toolbar compact"><input type="search" id="bookingSearch" placeholder="Search bookings…" aria-label="Search bookings"><select id="bookingFilter"><option value="All">All statuses</option>${['Pending', 'Confirmed', 'In Progress', 'Completed', 'Rejected', 'Cancelled'].map(status => `<option>${status}</option>`).join('')}</select></div></div><div class="table-wrap"><table><thead><tr><th>Service & event date</th><th>Customer</th><th>Details</th><th>Status</th><th>Actions</th></tr></thead><tbody id="bookingRows">${rows.map(item => `<tr data-status="${esc(item.status)}" data-search="${esc((item.bookingNumber + ' ' + item.serviceName + ' ' + item.customerName + ' ' + item.customerEmail).toLowerCase())}"><td><strong>${esc(item.serviceName)}</strong><br>${fmtDate(item.startAt || item.bookingDate)} ${esc(item.bookingTime || '')}<br><small>${esc(item.bookingNumber || item.id)}</small></td><td>${esc(item.customerName)}<br><small>${esc(item.customerEmail || '')}</small><br><small>${esc(item.customerPhone || '')}</small></td><td>${esc(item.location || 'Location not set')}<br>${esc(item.notes || 'No notes')}</td><td>${badge(item.status)}${item.quote?.status==='Offered'?'<small style="display:block;margin-top:6px">'+(localStorage.getItem('eb-lang')==='ar'?'بانتظار موافقة الكاستمر':'Awaiting customer acceptance')+'</small>':''}</td><td><div class="row-actions">${item.status === 'Pending' ? `<button class="btn small" data-details="${esc(item.id)}">${localStorage.getItem("eb-lang")==="ar"?"إرسال عرض سعر":"Send price offer"}</button><button class="btn small danger" data-action="Rejected" data-id="${esc(item.id)}">Decline</button>${current().providerSubtype === 'Photographer' ? `<a class="btn small secondary" href="coordinator-messages.html?customer=${encodeURIComponent(item.customerId)}&booking=${encodeURIComponent(item.id)}&suggest=1">${serviceText('Suggest another time','اقتراح وقت آخر')}</a>` : ''}` : item.status === 'Confirmed' ? `<button class="btn small" data-action="In Progress" data-id="${esc(item.id)}"${beforeDay(item)}>Start service</button><button class="btn small secondary" data-action="Completed" data-id="${esc(item.id)}"${notStarted(item)}>Mark complete</button><button class="btn small danger" data-action="Cancelled" data-id="${esc(item.id)}">${serviceText('Cancel booking','إلغاء الحجز')}</button>` : item.status === 'In Progress' ? `<button class="btn small secondary" data-action="Completed" data-id="${esc(item.id)}"${notStarted(item)}>Mark complete</button>` : ''}<a class="btn small secondary" href="coordinator-messages.html?customer=${encodeURIComponent(item.customerId)}&booking=${encodeURIComponent(item.id)}">Message</a><button class="btn small secondary" data-details="${esc(item.id)}">Details</button></div></td></tr>`).join('')}</tbody></table></div>${rows.length ? `<p id="bookingEmpty" class="muted hidden">No bookings match this search or status.</p>` : empty('No customer bookings yet.')}</section><dialog class="booking-details-dialog" id="bookingDetails" aria-labelledby="bookingDetailsTitle"></dialog>`;
  }
  function calendarPage() {
    const params = new URLSearchParams(location.search);
    const requestedMonth = params.get('month');
    const now = new Date();
    const month = /^\d{4}-\d{2}$/.test(requestedMonth || '') && Number(requestedMonth.slice(5)) >= 1 && Number(requestedMonth.slice(5)) <= 12
      ? new Date(Number(requestedMonth.slice(0, 4)), Number(requestedMonth.slice(5)) - 1, 1)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    const year = month.getFullYear(), monthIndex = month.getMonth();
    const monthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const selected = /^\d{4}-\d{2}-\d{2}$/.test(params.get('day') || '') && params.get('day').startsWith(monthKey) && Number(params.get('day').slice(8)) >= 1 && Number(params.get('day').slice(8)) <= new Date(year, monthIndex + 1, 0).getDate()
      ? params.get('day') : `${monthKey}-${String(now.getFullYear() === year && now.getMonth() === monthIndex ? now.getDate() : 1).padStart(2, '0')}`;
    const bookingDate = item => {
      const raw = item.startAt || item.bookingDate || '';
      if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw; // startAt is a UTC moment, so its day is read in local time below
      const parsed = new Date(raw);
      return Number.isNaN(parsed.getTime()) ? '' : `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    };
    const bookings = ownBookings().filter(item => !['Rejected', 'Cancelled'].includes(item.status));
    const dayBookings = bookings.filter(item => bookingDate(item) === selected).sort((a, b) => String(a.bookingTime || '').localeCompare(String(b.bookingTime || '')));
    const settings = M().read('eventCoordinatorAvailability').find(row => ownsAvailability(row, current().id));
    const dayOff = (settings?.blockedDates || []).some(item => String(item.date || item) === selected);
    const busyTimes = (settings?.blockedSlots || []).filter(item => item.date === selected).sort((a,b) => a.start.localeCompare(b.start));
    const first = new Date(year, monthIndex, 1).getDay();
    const cells = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(year, monthIndex, index - first + 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const count = bookings.filter(item => bookingDate(item) === key).length;
      const blocked = (settings?.blockedDates || []).some(item => String(item.date || item) === key), busy = (settings?.blockedSlots || []).some(item => item.date === key);
      return `<div class="${date.getMonth() !== monthIndex ? 'outside-month' : ''} ${key === selected ? 'selected-day' : ''} ${count ? 'has-booking' : ''} ${blocked ? 'is-day-off' : busy ? 'has-busy-time' : ''} ${!blocked && (count || busy) ? 'is-busy' : ''}"><a href="coordinator-calendar.html?month=${encodeURIComponent(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)}&day=${encodeURIComponent(key)}" aria-label="${esc(fmtDate(key))}${count ? `, ${count} bookings` : ''}${blocked ? ', day off' : busy ? ', busy hours' : ''}"><span class="cal-num">${date.getDate()}</span>${blocked ? '<span class="cal-tag cal-tag-off"><i class="fa-solid fa-umbrella-beach" aria-hidden="true"></i> Day off</span>' : (count || busy) ? `<span class="cal-tag cal-tag-busy"><i class="fa-solid fa-clock" aria-hidden="true"></i> Busy</span>${count ? `<span class="cal-sub">${count} booking${count === 1 ? '' : 's'}</span>` : '<span class="cal-sub">Busy hours</span>'}` : ''}</a></div>`;
    }).join('');
    const adjacent = offset => { const date = new Date(year, monthIndex + offset, 1); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; };
    return `<section class="panel av-panel" id="availability"><div class="panel-head"><div><h2>${serviceText('Calendar & Availability','التقويم والتوفر')}</h2><p class="muted">${serviceText('Set your regular service hours once, then add days off or busy hours below. These hours are for delivering services, not replying to messages.','حددي ساعات تنفيذ خدماتك المعتادة، ثم أضيفي الإجازات والفترات المشغولة. هذه ليست ساعات الرد على الرسائل.')}</p></div></div>${availabilityForm()}</section><div class="calendar-layout" dir="ltr" lang="en"><section class="panel"><div class="calendar-controls"><a href="coordinator-calendar.html?month=${adjacent(-1)}" aria-label="Previous month">←</a><h2>${esc(month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))}</h2><a href="coordinator-calendar.html?month=${adjacent(1)}" aria-label="Next month">→</a></div><div class="calendar-key"><span class="key-busy">Busy</span><span class="key-off">Day off</span><span class="key-free">Available</span><span class="key-selected">Selected</span></div><div class="calendar-grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => `<div class="calendar-weekday">${day}</div>`).join('')}${cells}</div></section><section class="panel"><div class="panel-head"><div><h2>${esc((d => Number.isNaN(d.getTime()) ? fmtDate(selected) : d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }))(new Date(`${selected}T00:00:00`)))}</h2><p class="muted">${dayBookings.length} booking${dayBookings.length === 1 ? '' : 's'} · ${dayOff ? 'Day off' : busyTimes.length ? `${busyTimes.length} busy time${busyTimes.length === 1 ? '' : 's'}` : 'No manual blocks'}</p></div></div><div class="calendar-agenda">${dayOff ? '<article class="calendar-agenda-item calendar-block"><strong>Day off</strong><small>Unavailable for customer requests all day.</small></article>' : ''}${busyTimes.map(slot => `<article class="calendar-agenda-item calendar-block"><strong>Busy · ${esc(slot.start)}–${esc(slot.end)}</strong><small>Customers cannot request this time.</small></article>`).join('')}${dayBookings.length ? dayBookings.map(item => `<article class="calendar-agenda-item"><strong>${esc(item.serviceName || 'Event booking')}</strong><small>${esc(item.bookingTime || '')} · ${esc(item.customerName || 'Customer')}</small><small>${badge(item.status)} · ${esc(item.location || 'Location not set')}</small><a class="text-link" href="coordinator-bookings.html">View booking →</a></article>`).join('') : !dayOff && !busyTimes.length ? empty('No bookings or blocked times for this date.') : ''}</div><div class="calendar-quick-actions"><button type="button" class="btn secondary" id="toggleDayOff" data-day="${selected}" data-blocked="${dayOff}">${dayOff ? 'Remove day off' : 'Mark this day off'}</button><a class="btn secondary" href="coordinator-services.html#availability">Set busy hours</a></div><p id="calendarFeedback" class="form-error" role="status"></p></section></div>`;
  }
  function bindCalendar() {
    bindAvailabilityForm();
    const busyLink=document.querySelector('.calendar-quick-actions a');if(busyLink){busyLink.href='#availability';busyLink.addEventListener('click',()=>{const day=new URLSearchParams(location.search).get('day')||$('#toggleDayOff')?.dataset.day;if(day)$('#busyDate').value=day;$('#busyStart')?.focus();});}

    $('#toggleDayOff')?.addEventListener('click', event => {
      const date = event.currentTarget.dataset.day, today = new Date(), todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      if (date < todayKey) { $('#calendarFeedback').textContent = 'Past dates cannot be changed.'; return; }
      const records = M().read('eventCoordinatorAvailability'), matches = records.filter(row => ownsAvailability(row, current().id));
      if (matches.length > 1) { $('#calendarFeedback').textContent = 'This availability record needs review.'; return; }
      const record = matches[0] || { id: A().id('availability'), providerId: current().providerId || current().id, coordinatorId: current().id, weeklySchedule: [], blockedDates: [], blockedSlots: [], acceptBookings: false };
      const dates = (record.blockedDates || []).map(item => String(item.date || item));
      record.blockedDates = (dates.includes(date) ? dates.filter(item => item !== date) : [...dates, date]).map(item => ({ date: item }));
      if (record.blockedDates.some(item => item.date === date)) record.blockedSlots = (record.blockedSlots || []).filter(item => item.date !== date);
      record.updatedAt = A().now();
      if (matches.length) records[records.indexOf(matches[0])] = record; else records.push(record);
      if (A().write('eventCoordinatorAvailability', records)) { A().broadcast?.('eventCoordinatorAvailability'); location.reload(); }
      else $('#calendarFeedback').textContent = 'Could not save this day. Please try again.';
    });
  }
  function messagesPage() {
    const ownerId = current().id, all = messageRows(), visible = all.filter(item => String(item.coordinatorId) === String(ownerId) && A().users().some(user => String(user.id) === String(item.customerId) && user.role === 'Customer'));
    const groups = new Map(); visible.forEach(item => { const key = String(item.customerId); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(item); });
    const params = new URLSearchParams(location.search), requested = params.get('customer'), booking = ownBookings().find(item => String(item.id) === String(params.get('booking')) && String(item.customerId) === String(requested));
    const selected = requested && (groups.has(String(requested)) || booking) ? String(requested) : groups.keys().next().value;
    if (selected && groups.has(selected)) { let changed = false; groups.get(selected).forEach(message => { if (String(message.senderId) !== String(ownerId) && !message.readByCoordinator) { message.readByCoordinator = true; changed = true; } }); if (changed) { A().write('eb.coordinatorMessages', all); A().broadcast?.('eb.coordinatorMessages'); } }
    const customer = A().users().find(user => String(user.id) === String(selected) && user.role === 'Customer'), thread = (groups.get(selected) || []).slice().sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    const avatarFor = person => person?.profileImage ? `<img src="${safeImage(person.profileImage)}" alt="" loading="lazy">` : esc((person?.name || 'C').trim().slice(0, 1).toUpperCase());
    const preview = message => message?.body || message?.attachment?.name || (message?.zoomMeeting ? 'Zoom meeting invitation' : '');
    const timeLabel = value => { const date = new Date(value); if (Number.isNaN(date.getTime())) return ''; const today = new Date(); return date.toDateString() === today.toDateString() ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : date.toLocaleDateString([], { month: 'short', day: 'numeric' }); };
    const unreadCount = list => list.filter(message => String(message.senderId) !== String(ownerId) && !message.readByCoordinator).length;
    const attachmentMarkup = attachment => {
      if (!attachment || typeof attachment !== 'object' || typeof attachment.dataUrl !== 'string' || !/^data:(image\/(png|jpeg|webp|gif)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation)|vnd\.ms-(excel|powerpoint))|text\/(plain|csv));base64,/i.test(attachment.dataUrl)) return '';
      const filename = esc(attachment.name || 'Attachment'), isImage = String(attachment.type || '').startsWith('image/');
      return `<a class="message-attachment" href="${esc(attachment.dataUrl)}" download="${filename}">${isImage ? `<img src="${esc(attachment.dataUrl)}" alt="${filename}" loading="lazy">` : '<i class="fa-regular fa-file-lines" aria-hidden="true"></i>'}<span>${filename}</span><i class="fa-solid fa-download" aria-hidden="true"></i></a>`;
    };
    const zoomUrl = value => { try { const url = new URL(String(value || '').trim()); return url.protocol === 'https:' && (url.hostname === 'zoom.us' || url.hostname.endsWith('.zoom.us')) ? url.href : ''; } catch { return ''; } };
    const zoomMarkup = meeting => { const url = zoomUrl(meeting?.url); return url ? '<div class="zoom-meeting-card"><span class="zoom-meeting-icon"><i class="fa-solid fa-video" aria-hidden="true"></i></span><div><strong>Zoom meeting</strong><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Join Zoom meeting <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div></div>' : ''; };
    const conversations = [...groups.entries()].map(([id, list]) => {
      const person = A().users().find(user => String(user.id) === id && user.role === 'Customer'); if (!person) return '';
      const latest = list.slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0], unread = unreadCount(list), hasBooking = ownBookings().some(item => String(item.customerId) === id);
      return `<a class="conversation-row ${id === selected ? 'active' : ''}" data-search="${esc((person.name + ' ' + preview(latest)).toLowerCase())}" data-unread="${unread > 0}" data-booking="${hasBooking}" href="coordinator-messages.html?customer=${encodeURIComponent(id)}"><span class="chat-avatar conversation-avatar">${avatarFor(person)}</span><span class="conversation-copy"><span class="conversation-topline"><strong>${esc(person.name || 'Customer')}</strong><time>${timeLabel(latest?.createdAt)}</time></span><span class="conversation-preview">${esc(preview(latest) || 'Start a conversation')}</span></span>${unread ? `<span class="conversation-unread" aria-label="${unread} unread messages">${unread}</span>` : ''}</a>`;
    }).join('');
    let dayKey = '';
    const messages = thread.map(message => {
      const incoming = String(message.senderId) !== String(ownerId), date = new Date(message.createdAt), key = Number.isNaN(date.getTime()) ? '' : date.toDateString();
      const day = key && key !== dayKey ? `<div class="chat-date"><span><i class="fa-regular fa-calendar" aria-hidden="true"></i>${fmtDate(message.createdAt)}</span></div>` : ''; if (key) dayKey = key;
      return `${day}<div class="message-row ${incoming ? 'theirs' : 'mine'}">${incoming ? `<span class="chat-avatar message-avatar">${avatarFor(customer)}</span>` : ''}<div class="bubble ${incoming ? '' : 'mine'}" dir="auto">${message.body ? esc(message.body) : ''}${attachmentMarkup(message.attachment)}${zoomMarkup(message.zoomMeeting)}<small>${timeLabel(message.createdAt)}${incoming ? '' : ' <i class="fa-solid fa-check-double" aria-label="Sent"></i>'}</small></div></div>`;
    }).join('');
    const hasBooking = selected && ownBookings().some(item => String(item.customerId) === String(selected));
    return `<section class="messages-workspace"><aside class="conversation-panel"><div class="conversation-panel-head"><div><h2>Conversations</h2><span class="conversation-total">${groups.size}</span></div><a class="conversation-compose" href="coordinator-bookings.html" title="Start from a booking" aria-label="Find a customer booking to start a conversation"><i class="fa-solid fa-pen-to-square" aria-hidden="true"></i></a></div><div class="conversation-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input id="conversationSearch" type="search" placeholder="Search conversations…" aria-label="Search conversations"><label class="conversation-filter" title="Filter conversations"><i class="fa-solid fa-filter" aria-hidden="true"></i><select id="conversationFilter" aria-label="Filter conversations"><option value="all">All</option><option value="unread">Unread</option><option value="bookings">Bookings</option></select></label></div><div class="conversation-list" id="conversationList" aria-label="Conversation list">${conversations || '<div class="conversation-list-empty">No conversations yet. New customer messages will appear here.</div>'}</div></aside>${selected && customer ? `<section class="chat-window"><header class="chat-thread-head"><span class="chat-avatar thread-avatar">${avatarFor(customer)}</span><div class="thread-person"><strong>${esc(customer.name || 'Customer')}</strong><small><span class="thread-status-dot"></span>Customer${booking ? ` <span class="thread-divider">|</span> ${esc(booking.bookingNumber || 'Booking request')}` : ''}</small></div><div class="chat-thread-actions"><button class="chat-action-button" type="button" id="zoomMeetingTrigger" aria-label="Share a Zoom meeting" title="Share a Zoom meeting"><i class="fa-solid fa-video" aria-hidden="true"></i></button>${customer.phone ? `<a class="chat-action-button" href="tel:${esc(customer.phone)}" aria-label="Call ${esc(customer.name || 'customer')}" title="Call customer"><i class="fa-solid fa-phone" aria-hidden="true"></i></a>` : '<button class="chat-action-button" type="button" disabled aria-label="No phone number available" title="No phone number available"><i class="fa-solid fa-phone" aria-hidden="true"></i></button>'}<div class="chat-more-wrap"><button class="chat-action-button chat-more-trigger" type="button" id="chatMoreTrigger" aria-label="More conversation options" title="More options" aria-haspopup="true" aria-expanded="false" aria-controls="chatMoreMenu"><i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i></button><div class="chat-more-menu hidden" id="chatMoreMenu"><a href="coordinator-bookings.html"><i class="fa-regular fa-calendar-check" aria-hidden="true"></i>Bookings</a>${hasBooking ? '<a href="coordinator-bookings.html"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>View booking</a>' : ''}</div></div></div></header><div class="chat-messages" aria-live="polite">${messages || `<div class="conversation-thread-empty">${empty(`Start the conversation${booking ? ` about ${esc(booking.bookingNumber || 'this booking')}` : ''}.`)}</div>`}</div><form class="chat-compose" id="replyForm" data-customer-id="${esc(selected)}"><label class="chat-attach" for="messageAttachment" title="Attach a photo or file" aria-label="Attach a photo or file"><i class="fa-solid fa-paperclip" aria-hidden="true"></i></label><input id="messageAttachment" name="attachment" type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"><input name="body" maxlength="2000" autocomplete="off" placeholder="Write a message…" aria-label="Write a message"><button class="chat-emoji" type="button" id="chatEmoji" aria-label="Insert a smile">☺</button><span class="chat-file-name" id="chatFileName" aria-live="polite"></span><button class="chat-send" type="submit"><i class="fa-regular fa-paper-plane" aria-hidden="true"></i><span>Send</span></button></form><dialog class="zoom-meeting-dialog" id="zoomMeetingDialog" aria-labelledby="zoomMeetingTitle"><form id="zoomMeetingForm"><button class="zoom-dialog-close" type="button" id="closeZoomDialog" aria-label="Close">×</button><span class="zoom-dialog-icon"><i class="fa-solid fa-video" aria-hidden="true"></i></span><h2 id="zoomMeetingTitle">Share a Zoom meeting</h2><p>Paste the Zoom invitation link so your customer can join.</p><label for="zoomMeetingUrl">Zoom meeting link</label><input id="zoomMeetingUrl" name="zoomUrl" type="url" placeholder="https://zoom.us/j/..." required autocomplete="url"><p class="zoom-dialog-error" id="zoomMeetingError" role="alert"></p><div class="zoom-dialog-actions"><button class="btn secondary" type="button" id="cancelZoomDialog">Cancel</button><button class="btn" type="submit">Send invite</button></div></form></dialog></section>` : `<section class="chat-window chat-window-empty"><div><i class="fa-regular fa-comments" aria-hidden="true"></i><h2>${groups.size ? 'Choose a conversation' : 'Your inbox is ready'}</h2><p>${groups.size ? 'Select a customer on the left to view your messages.' : 'Customer messages and booking conversations will appear here.'}</p><a class="btn" href="coordinator-bookings.html">View booking requests</a></div></section>`}</section>`;
  }
  function reviewsPage() {
    const rows=reviewRows(), total=rows.length;
    const average=total?(rows.reduce((n,r)=>n+Number(r.rating),0)/total).toFixed(1):'—';
    const stars=n=>`<span class="cr-stars" aria-label="${Number(n)} / 5">${[1,2,3,4,5].map(i=>`<span aria-hidden="true" class="${i<=Math.round(n)?'':'off'}">★</span>`).join('')}</span>`;
    const status=s=>({Pending:reviewText('Pending approval','بانتظار الموافقة'),Published:reviewText('Published','منشور'),Approved:reviewText('Approved','معتمد'),Hidden:reviewText('Hidden','مخفي')})[s]||s;
    const bookings=new Map(ownBookings().map(b=>[String(b.id),b]));
    return `<section class="coordinator-reviews-content">
      <div class="cr-summary"><div class="cr-average"><strong>${average}</strong>${stars(total?Number(average):0)}<span class="cr-caption">${reviewText('Average rating','متوسط التقييم')}</span></div>
      <div class="cr-distribution">${[5,4,3,2,1].map(n=>{const count=rows.filter(r=>Number(r.rating)===n).length,pct=total?Math.round(count*100/total):0;return `<div><span>${n} <b>★</b></span><span class="cr-track" aria-hidden="true"><span style="width:${pct}%"></span></span><small>${count} (${pct}%)</small></div>`}).join('')}</div>
      <div class="cr-total"><strong>${total}</strong><span class="cr-caption">${reviewText('Reviews','تقييمات')}</span></div></div>
      <div class="cr-filters"><input id="reviewSearch" type="search" aria-label="${reviewText('Search feedback or service','البحث في التقييمات أو الخدمات')}" placeholder="${reviewText('Search feedback or service…','ابحث في التقييمات أو الخدمات…')}">
      <select id="reviewFilter" aria-label="${reviewText('Filter by rating','تصفية حسب التقييم')}"><option value="All">${reviewText('All ratings','كل التقييمات')}</option>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} ★</option>`).join('')}</select></div>
      <div id="reviewList" class="cr-list">${rows.map(r=>{const b=bookings.get(String(r.bookingId)),name=r.customerName||reviewText('Customer','العميل'),initials=String(name).trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
        return `<article class="cr-card review-card" data-review-id="${esc(r.id)}" data-rating="${Number(r.rating)}" data-search="${esc([name,r.targetName,b?.serviceName,r.comment].filter(Boolean).join(' ').toLowerCase())}">
        <div class="cr-card-head"><span class="cr-avatar" aria-hidden="true">${esc(initials)}</span><div><h3>${esc(name)}</h3><time>${fmtDate(r.createdAt)}</time></div><span class="cr-status">${esc(status(r.status))}</span></div>
        ${stars(Number(r.rating))}<p dir="auto">${esc(r.comment||'')}</p>
        <div class="cr-meta"><span><b>${reviewText('Service','الخدمة')}:</b> ${esc(b?.serviceName||r.targetName||'—')}</span><span><b>${reviewText('Booking reference','مرجع الحجز')}:</b> ${esc(b?.bookingNumber||b?.id||'—')}</span></div>
        <p class="cr-note">ⓘ ${r.status==='Pending'?reviewText('Visible publicly after admin approval.','يظهر للعامة بعد موافقة الأدمن.'):['Published','Approved'].includes(r.status)?reviewText('Published on your public profile.','منشور على ملفك العام.'):reviewText('Not visible on your public profile.','غير ظاهر على ملفك العام.')}</p></article>`}).join('') || empty(reviewText('No reviews for completed bookings yet.','لا توجد تقييمات للحجوزات المكتملة بعد.'))}</div>
      <p id="reviewEmpty" class="muted hidden">${reviewText('No reviews match this filter.','لا توجد تقييمات مطابقة.')}</p></section>`;
  }
  function notificationHref(item) {
    const type = String(item.type || '').toUpperCase(), id = item.relatedEntityId || item.referenceId || '';
    if (type.startsWith('SUPPORT_')) return 'coordinator-messages.html?supportChat='+encodeURIComponent(id);
    if (type.includes('BOOK') || type.includes('CANCEL')) return 'coordinator-bookings.html' + (id ? '?booking=' + encodeURIComponent(id) : '');
    if (type.includes('MESSAGE')) { const message = messageRows().find(row => String(row.id) === String(id) && String(row.coordinatorId) === String(current().id)); return 'coordinator-messages.html' + (message ? '?customer=' + encodeURIComponent(message.customerId) : ''); }
    if (type.includes('REVIEW')) return 'coordinator-reviews.html';
    if (type.includes('SUBSCRIPTION')) return 'coordinator-subscription.html';
    return 'coordinator-dashboard.html';
  }
  function notificationsPage() {
    const rows = ownNotifications().slice().sort((a, b) => Date.parse(b.timestamp || b.createdAt) - Date.parse(a.timestamp || a.createdAt));
    const unread = rows.filter(item => !item.read).length;
    return `<section class="panel nt-panel"><div class="nt-toolbar"><span class="nt-count"><i class="fa-solid fa-bell" aria-hidden="true"></i> ${unread ? `${unread} new notification${unread === 1 ? '' : 's'}` : 'All caught up'}</span><button id="markAllRead" class="btn secondary nt-markall" ${unread ? '' : 'disabled'}><i class="fa-solid fa-check" aria-hidden="true"></i> Mark all as read</button></div><div class="notification-list">${rows.map(item => `<article class="notification-item ${item.read ? '' : 'unread'}"><span class="nt-icon" aria-hidden="true"><i class="fa-solid ${(item => { const t = `${item.type || ''} ${item.title || ''}`.toLowerCase(); return /approv|account|provider|verif/.test(t) ? 'fa-user-check' : /book/.test(t) ? 'fa-calendar-check' : /review|rating/.test(t) ? 'fa-star' : /message|chat/.test(t) ? 'fa-comment-dots' : /order/.test(t) ? 'fa-bag-shopping' : /pay|subscri/.test(t) ? 'fa-credit-card' : 'fa-bell'; })(item)}"></i></span><div class="nt-body"><strong>${esc(item.title || item.type || 'Update')}</strong><p dir="auto">${esc(item.message || '')}</p><small><i class="fa-regular fa-clock" aria-hidden="true"></i> ${fmtDateTime(item.timestamp || item.createdAt)}</small></div><div class="row-actions"><a class="btn small secondary" data-notification-link="${esc(item.id)}" href="${notificationHref(item)}">View</a>${item.read ? '' : `<button class="btn small" data-read="${esc(item.id)}">Mark read</button>`}</div>${item.read ? '' : '<span class="nt-dot" aria-label="Unread"></span>'}</article>`).join('') || empty('No notifications yet.')}</div></section>`;
  }
  function subscriptionPage() {
    const history = M().subscriptions().filter(item => String(item.ownerId || item.shopOwnerId || item.customerId) === String(current().id)).sort((a, b) => Date.parse(b.startDate || b.createdAt) - Date.parse(a.startDate || a.createdAt));
    let allPlans = []; try { allPlans = A().plans().filter(plan => ['Provider', 'EventCoordinator', 'Coordinator'].includes(String(plan.audience || 'Provider')) && plan.status === 'Active' && Number.isFinite(Number(plan.price)) && Number(plan.price) >= 0 && (Number(plan.durationDays) > 0 || Number(plan.durationMonths) > 0)); } catch (_) {}
    const currentPlan = history.find(item => item.status === 'Active') || history[0];
    return `<section class="panel coordinator-subscription-status"><div><span class="subscription-kicker">CURRENT PLAN</span><h2>${esc(currentPlan?.planName || 'No active subscription')}</h2><p class="muted">${currentPlan ? `Valid through ${fmtDate(currentPlan.endDate || currentPlan.renewalDate)}` : 'Choose a plan to activate coordinator subscription access.'}</p></div><div class="subscription-status-side">${currentPlan ? badge(currentPlan.status) : '<span class="badge">Not subscribed</span>'}<small>${serviceText("Manual renewal · no automatic charges","تجديد يدوي · دون خصم تلقائي")}</small></div></section>
      <section class="panel"><div class="panel-head"><div><h2>Plans for your business</h2><p class="muted">${serviceText("Choose a plan and continue to secure card payment.","اختاري خطة وتابعي للدفع الآمن.")}</p></div></div>${allPlans.length ? `<div class="coordinator-plan-grid">${allPlans.map(plan => { const benefits = ['EventCoordinator', 'Coordinator'].includes(String(plan.audience)) ? plan.benefits : ['Public event-planning service listings', 'Booking request management', 'Customer messaging and profile tools']; return `<article class="coordinator-plan-card"><span class="subscription-plan-icon"><i class="fa-solid fa-sparkles" aria-hidden="true"></i></span><h3>${esc(plan.name || 'Provider plan')}</h3><div class="subscription-price">${Number(plan.price).toFixed(2)} <small>${esc(plan.currency || 'JOD')}</small></div><p class="subscription-duration">${Number(plan.durationMonths) > 0 ? `${Number(plan.durationMonths)} calendar month${Number(plan.durationMonths) === 1 ? '' : 's'}` : `${Number(plan.durationDays)} days`}</p><ul>${(Array.isArray(benefits) ? benefits : []).map(item => `<li><i class="fa-solid fa-check" aria-hidden="true"></i>${esc(item)}</li>`).join('') || '<li>Coordinator account subscription</li>'}</ul><button type="button" class="btn" data-coordinator-plan="${esc(plan.id)}">Choose plan</button></article>`; }).join('')}</div>` : `<div class="subscription-empty"><i class="fa-regular fa-circle-question" aria-hidden="true"></i><h3>No active provider plans</h3><p>An administrator needs to publish an active provider plan before coordinators can subscribe.</p></div>`}</section>
      <section class="panel coordinator-payment-panel" id="coordinatorPaymentPanel" hidden><div class="panel-head"><div><h2>${serviceText("Confirm subscription payment","تأكيد دفع الاشتراك")}</h2><p class="muted" id="coordinatorSelectedPlan">Choose a plan above.</p></div></div><form id="coordinatorPaymentForm" class="coordinator-payment-form"><p id="coordinatorPaymentFeedback" role="status" aria-live="polite"></p><button class="btn" type="submit" id="coordinatorPayButton"><i class="fa-regular fa-credit-card" aria-hidden="true"></i> Pay by card</button></form><p class="subscription-note"><i class="fa-solid fa-lock" aria-hidden="true"></i> You pay on Stripe's secure page. Your plan is activated only after the payment is confirmed.</p></section>
      <section class="panel"><div class="panel-head"><div><h2>Subscription history</h2><p class="muted">Your coordinator subscription records and renewals.</p></div></div>${history.length ? `<div class="table-wrap"><table><thead><tr><th>Plan</th><th>Status</th><th>Start date</th><th>Renewal / expiry</th><th>Amount</th></tr></thead><tbody>${history.map(item => `<tr><td>${esc(item.planName || item.plan || item.planId || 'Not specified')}</td><td>${badge(item.status)}</td><td>${fmtDate(item.startDate)}</td><td>${fmtDate(item.renewalDate || item.endDate)}</td><td>${item.amount == null ? '—' : cash(item.amount)}</td></tr>`).join('')}</tbody></table></div>` : empty('No subscription history is available.')}</section>`;
  }
  function bindSubscription() {
    fetch('/EventCoordinator/api/payments/subscription-config',{credentials:'same-origin',cache:'no-store'}).then(r=>r.json()).then(config=>{const note=document.querySelector('.coordinator-payment-panel .subscription-note');if(note)note.textContent=localStorage.getItem('eb-lang')==='ar'?(config.testMode?'الدفع في وضع Stripe التجريبي. لا تُستخدم بطاقات حقيقية.':'الدفع آمن عبر Stripe. يتفعّل الاشتراك بعد تأكيد الدفع.'):(config.testMode?'Stripe test mode. Use test payment details.':'Secure payment through Stripe. Activation follows verified payment.');}).catch(()=>{});
    let selected = null;
    const accountId = current().id;
    const panel = $('#coordinatorPaymentPanel'), feedback = $('#coordinatorPaymentFeedback'), form = $('#coordinatorPaymentForm');
    $('#pageContent').onclick = event => {
      const button = event.target.closest('[data-coordinator-plan]'); if (!button) return;
      let plan; try { plan = A().plans().find(item => String(item.id) === String(button.dataset.coordinatorPlan)); } catch (_) {}
      if (!plan) return;
      selected = plan; $('#coordinatorSelectedPlan').textContent = `${plan.name} · ${Number(plan.price).toFixed(2)} ${plan.currency || 'JOD'} · ${Number(plan.durationMonths) > 0 ? `${plan.durationMonths} months` : `${plan.durationDays} days`}`;
      $('#pageContent').querySelectorAll('[data-coordinator-plan]').forEach(item => item.classList.toggle('selected', item === button)); panel.hidden = false; panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    form?.addEventListener('submit', event => {
      event.preventDefault(); if (!selected || String(A().current()?.id) !== String(accountId)) return;
      const button = $('#coordinatorPayButton'); button.disabled = true; feedback.textContent = 'Opening the secure payment page...';
      window.EventBoxPayments.startSubscriptionCheckout(selected.id).then(res => {
        if (res.ok && res.url) { location.href = res.url; return; }
        feedback.textContent = res.message || 'The payment page could not be opened. Please try again.'; button.disabled = false;
      });
    });
  }
  function profilePage() {
    const user = current();
    const media = Array.isArray(user.portfolio) ? user.portfolio : [];
    const field = (label, name, icon, attrs = '', required = false) => `<div class="field"><label for="pf_${name}">${label}${required ? ' <span class="pf-req">*</span>' : ''}</label><span class="pf-input"><i class="${icon}" aria-hidden="true"></i><input id="pf_${name}" name="${name}" ${attrs}></span></div>`;
    const head = (icon, title, text) => `<div class="pf-head"><span class="pf-icon" aria-hidden="true"><i class="${icon}"></i></span><div><h2>${title}</h2><p class="muted">${text}</p></div></div>`;
    const cover = user.coverImage ? safeImage(user.coverImage) : '';
    const avatar = user.profileImage ? safeImage(user.profileImage) : '';
    return `<form id="profileForm" class="pf-form">
      <section class="panel pf-card">${head('fa-regular fa-user', 'Basic Information', 'Your main business and contact details.')}<div class="pf-grid">
        ${field('Your Name', 'name', 'fa-regular fa-user', `value="${esc(user.name)}" required maxlength="100"`, true)}
        ${field('Business Name', 'businessName', 'fa-solid fa-store', `value="${esc(user.businessName)}" required maxlength="120"`, true)}
        ${field('Phone', 'phone', 'fa-solid fa-phone', `value="${esc(user.phone)}" required maxlength="25"`, true)}
        ${field('City', 'city', 'fa-solid fa-location-dot', `value="${esc(user.city)}" required maxlength="80"`, true)}
        ${field('Specialization', 'specialization', 'fa-solid fa-tag', `value="${esc(user.specialization || '')}" maxlength="80" placeholder="Photography, event planning, handmade activities"`)}
        ${field('Experience', 'experience', 'fa-solid fa-award', `value="${esc(user.experience || '')}" maxlength="120" placeholder="Describe your experience"`)}
      </div></section>
      <section class="panel pf-card">${head('fa-regular fa-image', 'Profile Content', 'Add your public profile and media.')}
        <div class="pf-content">
          <div class="field"><label for="pf_description">Profile Bio <span class="pf-req">*</span></label><span class="pf-input pf-textarea"><i class="fa-regular fa-file-lines" aria-hidden="true"></i><textarea id="pf_description" name="description" required minlength="30" maxlength="500">${esc(user.description || '')}</textarea><small class="pf-count" id="pfBioCount">${String(user.description || '').length} / 500</small></span></div>
          <div class="field"><label>Cover Photo</label><label class="pf-cover" title="Change cover photo">${cover ? `<img id="pfCoverPreview" src="${cover}" alt="Cover photo">` : '<img id="pfCoverPreview" alt="" hidden><span class="pf-cover-empty"><i class="fa-regular fa-image" aria-hidden="true"></i> Add a cover photo</span>'}<span class="pf-camera"><i class="fa-solid fa-camera" aria-hidden="true"></i></span><input name="coverImageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="pf-hidden-file" aria-label="Change cover photo"></label><input name="coverImage" type="hidden" value="${esc(user.coverImage || '')}"></div>
        </div>
        <div class="pf-photo-row"><span class="pf-avatar">${avatar ? `<img id="pfAvatarPreview" src="${avatar}" alt="Profile photo">` : `<img id="pfAvatarPreview" alt="" hidden><span>${esc(Array.from(user.name || 'C')[0].toUpperCase())}</span>`}</span><div><strong>Profile Photo</strong><small class="muted">JPG, PNG, WebP or GIF under 1 MB.</small></div><label class="btn secondary pf-btn">Change photo<input name="profileImageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="pf-hidden-file"></label><input name="profileImage" type="hidden" value="${esc(user.profileImage || '')}"></div>
        <div class="pf-portfolio" id="pfPortfolio"><div class="pf-portfolio-head"><h3><i class="fa-regular fa-images" aria-hidden="true"></i> Portfolio Photos <span class="pf-count" id="pfPhotoCount">${media.length}</span></h3><label class="btn secondary pf-btn" for="pfPortfolioInput"><i class="fa-solid fa-plus" aria-hidden="true"></i> Add Photos</label></div><input id="pfPortfolioInput" name="portfolioFiles" type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" multiple class="pf-hidden-file"><p class="pf-upload-error" id="pfUploadError" role="alert"></p><div class="pf-gallery" id="pfGallery"></div><div class="pf-removals" id="pfRemovals" hidden></div><small class="muted pf-note"><i class="fa-solid fa-circle-info" aria-hidden="true"></i> JPG, PNG or WebP (large photos are resized automatically) · MP4/WebM videos up to 8 MB · up to 30 items. New photos are saved when you press Save Changes.</small></div>
      </section>
      <section class="panel pf-card">${head('fa-solid fa-link', 'Additional Details', 'More information about your services and business.')}<div class="pf-grid">
        ${field('Website', 'website', 'fa-solid fa-link', `type="url" value="${esc(user.website || '')}" placeholder="https://your-website.com"`)}
        ${field('Service Areas', 'serviceAreas', 'fa-solid fa-location-dot', `value="${esc(user.serviceAreas || '')}" placeholder="e.g., Amman, Zarqa"`)}
        <div class="pf-span">${field('Event Types', 'eventTypes', 'fa-solid fa-layer-group', `value="${esc(user.eventTypes || '')}" placeholder="e.g., Weddings, Birthdays, Corporate Events"`)}</div>
      </div></section>
      <div class="pf-savebar"><div class="pf-savebar-status"><span class="pf-dirty" id="pfDirty" hidden><i class="fa-solid fa-circle" aria-hidden="true"></i> Unsaved changes</span><p id="profileError" class="form-error" role="alert"></p><p id="profileFeedback" class="feedback hidden" role="status">Profile saved.</p></div><button class="btn pf-save" id="pfSaveBtn" type="submit"><i class="fa-regular fa-floppy-disk" aria-hidden="true"></i> <span>Save Changes</span></button></div>
    </form>
    <section class="panel pf-card pf-approval">${head('fa-solid fa-shield-halved', 'Listing Approval', 'Your public profile is visible to customers while your account is approved and active.')}${badge(user.accountApprovalStatus)}</section>
    ${passwordCard(head)}`;
  }
  function passwordCard(head) {
    const ar = localStorage.getItem('eb-lang') === 'ar', t = (en, a) => ar ? a : en;
    const input = (id, label, auto) => `<div class="field"><label for="${id}">${label}</label><span class="pf-input"><i class="fa-solid fa-lock" aria-hidden="true"></i><input type="password" id="${id}" autocomplete="${auto}"></span></div>`;
    return `<section class="panel pf-card notranslate" translate="no" data-change-password="EventCoordinator" dir="${ar ? 'rtl' : 'ltr'}">${head('fa-solid fa-lock', t('Change Password', 'تغيير كلمة المرور'), t('Use at least 8 characters with an uppercase letter and a number.', 'استخدمي 8 أحرف على الأقل مع حرف كبير ورقم.'))}<div class="pf-grid">${input('currentPassword', t('Current Password', 'كلمة المرور الحالية'), 'current-password')}${input('newPassword', t('New Password', 'كلمة المرور الجديدة'), 'new-password')}${input('confirmPassword', t('Confirm New Password', 'تأكيد كلمة المرور الجديدة'), 'new-password')}</div><p data-password-message role="status"></p><button type="button" class="btn" data-password-submit style="margin-top:14px">${t('Change Password', 'تغيير كلمة المرور')}</button></section>`;
  }
  function arrangeProfile() {
    const form=$('#profileForm'),user=current();if(!form)return;
    const ar=localStorage.getItem('eb-lang')==='ar',t=(en,a)=>ar?a:en;
    form.classList.add('pf-review-layout'); form.setAttribute('dir',ar?'rtl':'ltr');
    const cards=[...form.querySelectorAll(':scope > section')],basic=cards[0],media=cards[1],extra=cards[2];
    const intro=document.createElement('header');intro.className='pf-review-intro';
    intro.innerHTML=`<h2>${esc(t('Welcome, ','أهلاً، ')+(user.name||''))}</h2><p>${esc(t('Review your saved business details and introduce your work.','راجعي بيانات نشاطك المحفوظة وأضيفي أعمالك.'))}</p><ol><li>${t('1 · Review profile','١ · مراجعة البروفايل')}</li><li>${t('2 · Add your first service','٢ · إضافة أول خدمة')}</li><li>${t('3 · Set availability','٣ · تحديد التوفر')}</li></ol>`;
    form.prepend(intro);
    const identity=document.createElement('div');identity.className='pf-review-identity';
    identity.innerHTML=`<h3>${esc(user.businessName||user.name||'')}</h3><p>${esc(user.specialization||'')}</p><p>${esc(user.city||'')}</p><small>${esc(user.email||'')}</small><p>${esc(t('Your registration details are saved.','بيانات التسجيل محفوظة.'))}</p>`;
    basic.querySelector('.pf-head h2').textContent=t('Your business profile','ملف نشاطك');
    const edit=document.createElement('details');edit.className='pf-review-edit';const title=document.createElement('summary');title.textContent=t('Edit saved details','تعديل البيانات المحفوظة');edit.append(title,basic.querySelector('.pf-grid'));basic.append(identity,edit);
    const bio=$('#pf_description').closest('.field');basic.append(bio);
    media.querySelector('.pf-head h2').textContent=t('Show your work','اعرضي أعمالك');
    const hint=document.createElement('p');hint.className='muted';hint.textContent=t('Photos and videos are optional. You can add them later.','الصور والفيديوهات اختيارية، ويمكن إضافتها لاحقاً.');media.append(hint);
    const more=document.createElement('details');more.className='pf-review-extra';const moreTitle=document.createElement('summary');moreTitle.textContent=t('Additional details (optional)','تفاصيل إضافية (اختياري)');extra.before(more);more.append(moreTitle,extra);
    document.body.classList.add('co-profile-review');
    const top=$('.topbar');if(top){top.querySelector('h1').textContent=t('Welcome, ','أهلاً، ')+(user.name||user.businessName||'')+' 👋';}
    const photoRow=media.querySelector('.pf-photo-row');identity.prepend(photoRow);
    const phone=document.createElement('p');phone.className='pf-review-phone';phone.textContent=user.phone||'';identity.append(phone); const contacts=document.createElement('div');contacts.className='pf-review-contacts';const email=identity.querySelector(':scope > small');contacts.append(email,phone);identity.append(contacts);const saved=identity.querySelector('p:last-of-type');if(saved){saved.className='pf-review-saved';basic.insertBefore(saved,edit);} edit.className+=' pf-edit-details';identity.append(edit); bio.classList.add('pf-review-about');
    const bioLabel=bio.querySelector('label');bioLabel.textContent=t('About your business','عن نشاطك');
    const info=document.createElement('div');info.className='pf-business-info';
    [...identity.children].filter(el=>el.matches('h3,p')).forEach(el=>info.append(el));identity.insertBefore(info,contacts);
    const editButton=document.createElement('button');editButton.type='button';editButton.className='btn secondary pf-edit-trigger';editButton.textContent=t('Edit Profile','تعديل البروفايل');editButton.setAttribute('aria-expanded','false');
    editButton.onclick=()=>{edit.open=!edit.open;editButton.setAttribute('aria-expanded',String(edit.open));};edit.addEventListener('toggle',()=>editButton.setAttribute('aria-expanded',String(edit.open)));basic.querySelector('.pf-head').append(editButton);
    const basicHint=document.createElement('p');basicHint.className='muted pf-card-caption';basicHint.textContent=t('Manage how customers see your business.','تحكّمي بكيف يظهر نشاطك للعملاء.');basic.querySelector('.pf-head').after(basicHint);
    const mediaHint=document.createElement('p');mediaHint.className='muted pf-card-caption';mediaHint.textContent=t('Add photos of your previous work or events.','أضيفي صور أعمالك أو مناسباتك السابقة.');media.querySelector('.pf-head').after(mediaHint);
    const headerUpload=document.createElement('button');headerUpload.type='button';headerUpload.className='btn secondary pf-header-upload';headerUpload.onclick=()=>$('#pfPortfolioInput').click();headerUpload.textContent=t('+ Add Photos','+ إضافة صور');media.querySelector('.pf-head').append(headerUpload);
    const steps=intro.querySelectorAll('li');steps.forEach((step,i)=>{step.textContent=step.textContent.replace(/^[123١٢٣]\s*·\s*/,'');const n=document.createElement('span');n.className='pf-step-number';n.textContent=i+1;step.prepend(n);});
    const skip=document.createElement('button');skip.type='button';skip.className='btn secondary pf-skip-photos';skip.textContent=t('Skip photos for now','تجاوز الصور حالياً');skip.onclick=()=>{const pending=form.querySelector('[name=portfolioFiles]');if(pending?.files.length){$('#profileError').textContent=t('Save your selected photos or remove them before continuing.','احفظي الصور المختارة أو أزيليها قبل المتابعة.');return;}form.requestSubmit();};$('#pfSaveBtn').before(skip);
    document.body.classList.add('co-welcome-profile');
    // The welcome is the page title, in the same row as the notifications and the account.
    intro.querySelector('h2').remove();
    intro.querySelector('p').textContent=t('Manage your services, bookings and grow your business with Elora.','أديري خدماتك وحجوزاتك وطوّري نشاطك مع إيلورا.');
    intro.querySelector('ol').remove();
    const bookings=ownBookings(),reviews=reviewRows();
    const upcoming=bookings.filter(b=>['Confirmed','In Progress'].includes(b.status)&&Date.parse(b.endAt||b.startAt)>=Date.now()).length;
    const customers=new Set(bookings.filter(b=>!['Rejected','Cancelled'].includes(b.status)&&b.customerId).map(b=>String(b.customerId))).size;
    const stats=document.createElement('section');stats.className='pf-welcome-stats';
    stats.innerHTML=[[t('Upcoming Bookings','الحجوزات القادمة'),upcoming,'fa-calendar-days','coordinator-bookings.html'],[t('Total Customers','إجمالي العملاء'),customers,'fa-user','coordinator-bookings.html'],[t('Average Rating','متوسط التقييم'),reviews.length?(reviews.reduce((n,r)=>n+Number(r.rating||0),0)/reviews.length).toFixed(1):t('No reviews yet','لا توجد تقييمات بعد'),'fa-star','coordinator-reviews.html']].map(([label,value,icon,url])=>`<a class="panel" href="${url}"><i class="fa-solid ${icon}" aria-hidden="true"></i><span><strong>${esc(value)}</strong><small>${esc(label)}</small></span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a>`).join('');intro.after(stats);
    basic.querySelector('.pf-head h2').textContent=t('Your Profile','ملفك الشخصي');
    media.querySelector('.pf-head h2').textContent=t('Add Your Work Photos','أضيفي صور أعمالك');
    mediaHint.textContent=t('Showcase your work and attract more clients.','اعرضي أعمالك واجذبي المزيد من العملاء.');
    headerUpload.textContent=t('Upload Photos','رفع صور');
    const completion=document.createElement('p');completion.className='pf-completion';completion.textContent=profileComplete(user)?t('✓ Your profile is complete','✓ ملفك الشخصي مكتمل'):t('Complete your business details to get started.','أكملي بيانات نشاطك للبدء.');basic.querySelector('.pf-review-saved').replaceWith(completion);
    const bioDetails=document.createElement('details');bioDetails.className='pf-bio-details';const bioSummary=document.createElement('summary');bioSummary.textContent=t('About your business','عن نشاطك');bio.before(bioDetails);bioDetails.append(bioSummary,bio);if(!profileComplete(user))bioDetails.open=true;
    headerUpload.hidden=true;
    const footer=document.createElement('section');footer.className='pf-welcome-cta';footer.innerHTML=`<div><h2>${esc(t('Ready to start?','جاهزة للبدء؟'))}</h2><p>${esc(t('Add your first service and start receiving bookings.','أضيفي خدمتك وابدئي باستقبال طلبات الحجز.'))}</p></div><button type="button" class="btn">${esc(t(ownServices().length?'Add Service':'Add First Service','إضافة خدمة'))} ＋</button>`;
    footer.querySelector('button').onclick=()=>{form.dataset.nextService='true';form.requestSubmit();};form.append(footer);skip.hidden=true;
    const setup=!user.profileSetupCompletedAt||new URLSearchParams(location.search).get('setup')==='1';
    if(setup){$('#pfSaveBtn span').textContent=t('Save & add your first service','حفظ وإضافة أول خدمة');}
  }
  function bindServices() {
    const form = $('#serviceForm'), cancel = $('#cancelEdit'), dialog = $('#serviceDialog');
    const dialogTitle = $('#serviceDialogTitle'), submitButton = form.querySelector('button[type="submit"]');
    const galleryFiles=$('#svcGalleryFiles'), galleryPreview=$('#svcGalleryPreview'), imageUrlInput=$('#svcImage');
    let gallery=[], reading=false;
    const galleryError=message=>{$('#serviceError').textContent=message;};
    const renderGallery=()=>{
      galleryPreview.innerHTML=gallery.map((src,i)=>`<div class="service-gallery-tile"><img src="${esc(safeImage(src))}" alt=""><strong>${i===0?serviceText('Cover','الغلاف'):i+1}</strong><div><button type="button" data-gallery-action="cover" data-index="${i}" ${i===0?'disabled':''}>${serviceText('Cover','غلاف')}</button><button type="button" data-gallery-action="up" data-index="${i}" ${i===0?'disabled':''} aria-label="${serviceText('Move earlier','تقديم')}">↑</button><button type="button" data-gallery-action="down" data-index="${i}" ${i===gallery.length-1?'disabled':''} aria-label="${serviceText('Move later','تأخير')}">↓</button><button type="button" data-gallery-action="remove" data-index="${i}">${serviceText('Remove','حذف')}</button></div></div>`).join('') || `<small class="muted">${serviceText('No photos added yet.','لم تضف صور بعد.')}</small>`;
    };
    const setGallery=item=>{
      gallery=[item?.image,...(Array.isArray(item?.images)?item.images.map(x=>typeof x==='string'?x:x?.src||x?.url||x?.image):[])].filter(Boolean);
      renderGallery();
    };
    galleryPreview.addEventListener('click',event=>{
      const button=event.target.closest('[data-gallery-action]');if(!button)return;
      const i=Number(button.dataset.index),action=button.dataset.galleryAction;
      if(i<0||i>=gallery.length)return;
      if(action==='remove')gallery.splice(i,1);
      else if(action==='cover')gallery.unshift(...gallery.splice(i,1));
      else {const j=i+(action==='up'?-1:1);if(j>=0&&j<gallery.length)[gallery[i],gallery[j]]=[gallery[j],gallery[i]];}
      renderGallery();
    });
    $('#addGalleryUrl').addEventListener('click',()=>{
      try{const url=new URL(imageUrlInput.value);if(url.protocol!=='https:'||gallery.length>=8)throw Error();
        if(!gallery.includes(url.href))gallery.push(url.href);imageUrlInput.value='';galleryError('');renderGallery();
      }catch{galleryError(serviceText('Enter an HTTPS URL. Maximum 8 photos.','أدخلي رابط HTTPS. الحد الأقصى 8 صور.'));}
    });
    galleryFiles.addEventListener('change',async()=>{
      const files=Array.from(galleryFiles.files);galleryFiles.value='';
      if(reading)return;
      if(gallery.length+files.length>8||files.some(f=>!['image/png','image/jpeg','image/webp','image/gif'].includes(f.type)||f.size>1048576)){
        galleryError(serviceText('Choose up to 8 JPG, PNG, WebP or GIF photos under 1 MB each.','اختاري حتى 8 صور JPG أو PNG أو WebP أو GIF، كل صورة حتى 1 ميغابايت.'));return;
      }
      reading=true;submitButton.disabled=true;
      try{
        const data=await Promise.all(files.map(file=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);})));
        gallery.push(...data);galleryError('');renderGallery();
      }catch{galleryError(serviceText('The image could not be read.','تعذرت قراءة الصورة.'));}
      finally{reading=false;submitButton.disabled=false;}
    });
    const resetServiceForm = () => {
      form.reset(); setGallery(null); form.querySelectorAll('[data-legacy-category]').forEach(o=>o.remove()); form.dataset.currentImage = ''; form.elements.id.value = ''; form.elements.city.value = current().city || ''; form.elements.status.value=current().canReceiveBookings===true?'Active':'Draft'; delete form.dataset.priceType;
      dialogTitle.textContent = serviceText('Add a service','إضافة خدمة'); submitButton.textContent = serviceText('Save service','حفظ الخدمة');
      cancel.classList.add('hidden'); $('#serviceError').textContent = ''; $('#serviceFeedback').classList.add('hidden');
    };
    $('#openServiceDialog').addEventListener('click', () => { resetServiceForm(); dialog.showModal(); form.elements.name.focus(); });
    // The dashboard's Add Service button links here with #serviceForm: open the form straight away.
    // The hash stays until the form is closed, so a page refresh reopens it instead of losing it.
    const openFromHash = () => { if (location.hash === '#serviceForm' && !dialog.open) $('#openServiceDialog').click(); };
    dialog.addEventListener('close', () => { if (location.hash === '#serviceForm') history.replaceState(null, '', ((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname) + location.search); });
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
    $('#closeServiceDialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', resetServiceForm);
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    form.addEventListener('submit', async event => { event.preventDefault(); if(form.dataset.saving==='true'||!form.reportValidity())return; const data=new FormData(form); const values = Object.fromEntries(data); values.includedServices=data.getAll('includedServices'); values.startingPrice=Number(values.startingPrice); values.maxGuestCapacity=values.maxGuestCapacity?Number(values.maxGuestCapacity):null; const id = values.id; delete values.id; if(reading)return; values.priceType = form.dataset.priceType || 'Custom'; if(!id) values.maxBookings=1; values.duration = values.duration ? Number(values.duration) : null; values.durationUnit = 'hours'; values.durationMinutes = values.duration == null ? null : Math.round(values.duration*60);
      values.image=gallery[0]||''; values.images=gallery.slice(1);
      try { form.dataset.saving='true'; submitButton.disabled=true; M().saveService(id || null, values, 'eventCoordinatorServices'); dialog.close(); setTimeout(() => location.reload(), 150); } catch (error) { $('#serviceError').textContent = error.message; } finally { delete form.dataset.saving; submitButton.disabled=false; }
    });
    $('#pageContent').addEventListener('click', event => { const edit = event.target.closest('[data-edit]'), archive = event.target.closest('[data-archive]'), toggle = event.target.closest('[data-toggle]');
      if (edit) { const item = ownServices().find(row => String(row.id) === String(edit.dataset.edit)); if (!item) return; resetServiceForm(); if(item.category && !serviceChoices().categories.includes(item.category)){const option=document.createElement('option');option.value=item.category;option.textContent=item.category+' ('+serviceText('existing category','تصنيف سابق')+')';option.dataset.legacyCategory='true';form.elements.category.append(option);} form.dataset.priceType=item.priceType||'Custom'; for (const [key, value] of Object.entries(item)) { const field = form.elements.namedItem(key); if (field && ['string', 'number'].includes(typeof value)) field.value = key === 'image' && String(value).startsWith('data:') ? '' : value; } form.querySelectorAll('[name=includedServices]').forEach(c=>c.checked=(item.includedServices||[]).includes(c.value)); form.elements.startingPrice.value=item.startingPrice ?? item.price ?? ''; form.elements.duration.value=item.durationMinutes>0?item.durationMinutes/60:(item.duration||''); setGallery(item); form.dataset.currentImage = item.image || ''; form.elements.namedItem('id').value = item.id; dialogTitle.textContent = serviceText('Edit service','تعديل الخدمة'); submitButton.textContent = serviceText('Save changes','حفظ التعديلات'); cancel.classList.remove('hidden'); dialog.showModal(); form.elements.name.focus(); }
      if (toggle) { try { M().saveService(toggle.dataset.toggle, { status: toggle.dataset.next }, 'eventCoordinatorServices'); location.reload(); } catch (error) { alert(error.message); } }
      if (archive && confirm('Delete this service from your active listings? Existing booking records will be preserved.')) { try { M().saveService(archive.dataset.archive, { status: 'Archived' }, 'eventCoordinatorServices'); location.reload(); } catch (error) { alert(error.message); } }
    });
    cancel.addEventListener('click', () => dialog.close());
    const filterServices = () => { const query = $('#serviceSearch').value.trim().toLowerCase(), status = $('#serviceFilter').value; let shown = 0; document.querySelectorAll('.service-row').forEach(row => { const visible = row.dataset.name.includes(query) && (status === 'All' || row.dataset.status === status); row.hidden = !visible; if (visible) shown++; }); $('#serviceEmpty').classList.toggle('hidden', shown !== 0 || !rowsHaveServices()); };
    const rowsHaveServices = () => document.querySelectorAll('.service-row').length > 0;
    $('#serviceSearch').addEventListener('input', filterServices); $('#serviceFilter').addEventListener('change', filterServices);
    bindAvailabilityForm();
  }
  function bindAvailabilityForm() {
    const scheduleForm=$('#availabilityForm');
    if(scheduleForm){const accepts=scheduleForm.elements.acceptBookings;const status=document.createElement('p');status.className='availability-accept-status';status.setAttribute('role','status');scheduleForm.querySelector('.av-actions').prepend(status);const refresh=()=>{status.textContent=accepts.checked?serviceText('New booking requests: enabled — save to publish.','استقبال الحجوزات مفعّل — احفظي لنشر التغيير.'):serviceText('New booking requests are paused. Enable the checkbox above and save to show times to customers.','استقبال الحجوزات متوقف. فعّلي الخيار أعلاه واحفظي لإظهار المواعيد للعملاء.');};accepts.addEventListener('change',refresh);refresh();}

    const availability = $('#availabilityForm'); bindAvailabilityEditor(availability); availability?.addEventListener('submit', event => { event.preventDefault(); const data = new FormData(availability), id = current().id, records = M().read('eventCoordinatorAvailability'), matches = records.filter(row => ownsAvailability(row, id)); if (matches.length > 1) { $('#availabilityFeedback').textContent = 'Multiple schedules are linked to this account. Please contact support.'; return; }
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], weeklySchedule = days.map(day => ({ day, enabled: data.has('enabled_' + day), start: data.get('start_' + day), end: data.get('end_' + day) }));
      if (weeklySchedule.every(day => !day.enabled)) { $('#availabilityFeedback').textContent = 'Enable at least one day to accept booking requests.'; return; }
      if (weeklySchedule.some(day => day.enabled && (!day.start || !day.end || day.start >= day.end))) { $('#availabilityFeedback').textContent = 'Each enabled day needs a valid start time before its end time.'; return; }
      const blockedDates = String(data.get('blockedDates') || '').split(',').map(value => value.trim()).filter(Boolean), validDate = value => { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const date = new Date(value + 'T00:00:00Z'); return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value; };
      if (blockedDates.some(value => !validDate(value)) || new Set(blockedDates).size !== blockedDates.length) { $('#availabilityFeedback').textContent = 'Enter unique valid dates as YYYY-MM-DD.'; return; }
      let blockedSlots; try { blockedSlots = JSON.parse(String(data.get('blockedSlots') || '[]')); } catch (_) { blockedSlots = null; }
      if (!Array.isArray(blockedSlots) || blockedSlots.some(slot => !validDate(slot.date) || !/^\d{2}:\d{2}$/.test(slot.start) || !/^\d{2}:\d{2}$/.test(slot.end) || slot.start >= slot.end || blockedDates.includes(slot.date))) { $('#availabilityFeedback').textContent = 'Review busy hours and days off before saving.'; return; }
      const item = { ...(matches[0] || {}), id: matches[0]?.id || A().id('availability'), providerId: current().providerId || id, coordinatorId: id, weeklySchedule, blockedDates: blockedDates.map(date => ({ date })), blockedSlots, acceptBookings: data.has('acceptBookings'), updatedAt: A().now() }; if (matches.length) records[records.indexOf(matches[0])] = item; else records.push(item); if (A().write('eventCoordinatorAvailability', records)) { A().broadcast?.('eventCoordinatorAvailability'); $('#availabilityFeedback').textContent = 'Availability saved. Customers will see blocked times as unavailable.'; $('#availabilityFeedback').className = 'feedback'; } else $('#availabilityFeedback').textContent = 'Availability could not be saved.';
    });
  }
  function bookingDetailsMarkup(item) {
    const ar=localStorage.getItem('eb-lang')==='ar',t=(en,arabic)=>ar?arabic:en;
    const service=ownServices().find(s=>String(s.id)===String(item.serviceId));
    const start=new Date(item.startAt),end=item.endAt?new Date(item.endAt):null;
    const minutes=end&&Number.isFinite(start.getTime())?Math.round((end-start)/60000):Number(service?.durationMinutes)||null;
    const quote=item.quote;
    // A rescheduled request keeps the previous offer in history. Reuse it only
    // when its recorded duration matches this booking; the service is fixed per booking.
    const previousOffer=quote || [...(Array.isArray(item.quoteHistory)?item.quoteHistory:[])].reverse().find(h=>h.action==='SendQuote'&&h.quote)?.quote;
    const durationOf=value=>{const start=Date.parse(value?.startAt),end=Date.parse(value?.endAt);return Number.isFinite(start)&&Number.isFinite(end)&&end>start?end-start:null;};
    const draft=previousOffer&&durationOf(previousOffer)!==null&&durationOf(previousOffer)===durationOf(item)&&Number(previousOffer.price)>0?previousOffer:null;
    const quoteEvents=(Array.isArray(item.quoteHistory)?item.quoteHistory:[]).filter(h=>h.timestamp && ['SendQuote','RescheduleRequest','AcceptQuote','DeclineQuote'].includes(h.action));
    const states=(Array.isArray(item.statusHistory)?item.statusHistory:[]).filter(h=>!quoteEvents.some(q=>h.status==='Pending' && Math.abs(Date.parse(q.timestamp)-Date.parse(h.timestamp))<2000));
    const events=[
      ...states.map((h,i)=>({...h,title:i===0&&h.status==='Pending'?t('Booking request created','تم إنشاء طلب الحجز'):h.status,icon:'fa-calendar-check'})),
      ...quoteEvents.map((h,i)=>({...h,title:h.action==='SendQuote'?(quoteEvents.slice(0,i).some(q=>q.action==='SendQuote')?t('New price offer sent','تم إرسال عرض سعر جديد'):t('Price offer sent','تم إرسال عرض السعر')):h.action==='RescheduleRequest'?t('Booking rescheduled','تمت إعادة جدولة الحجز'):h.action==='AcceptQuote'?t('Offer accepted','تم قبول العرض'):t('Offer declined','تم رفض العرض'),icon:h.action==='SendQuote'?'fa-envelope':h.action==='RescheduleRequest'?'fa-calendar-days':'fa-check'}))
    ].sort((a,b)=>Date.parse(a.timestamp)-Date.parse(b.timestamp));
    const historyMarkup=events.length?'<section class="coord-request-history"><h3>'+t('Request history','سجل الطلب')+'</h3><p class="coord-history-intro">'+t('Track updates to this booking.','تابع تحديثات هذا الحجز.')+'</p><ol>'+events.map((h,i)=>
      '<li><span class="coord-history-icon"><i class="fa-solid '+h.icon+'" aria-hidden="true"></i></span><div class="coord-history-entry"><div class="coord-history-heading"><h4>'+esc(h.title)+'</h4>'+(i===events.length-1?'<span class="coord-history-status">'+esc(item.status)+'</span>':'')+'</div><time>'+esc(fmtDateTime(h.timestamp))+'</time>'+
      (h.action==='SendQuote'&&h.quote?.price!=null?'<div class="coord-history-offer"><strong>'+esc(Number(h.quote.price).toFixed(2))+' JOD</strong><span dir="auto">'+esc(h.quote.terms||'')+'</span></div>':h.reason&&h.reason!=='Booking details updated'?'<p dir="auto">'+esc(h.reason)+'</p>':'')+'</div></li>').join('')+'</ol></section>':'';
    const field=(label,value)=>'<div><small>'+label+'</small><strong dir="auto">'+esc(value)+'</strong></div>';
    return '<div class="panel-head"><h2 id="bookingDetailsTitle">'+t('Booking details','تفاصيل الحجز')+'</h2><button class="btn small secondary" data-close-details>'+t('Close','إغلاق')+'</button></div><h3>'+esc(item.serviceName)+'</h3>'+badge(item.status)+
      '<div class="booking-detail-facts">'+field(t('Customer','الكاستمر'),[item.customerName,item.customerEmail,item.customerPhone].filter(Boolean).join(' · '))+field(t('Start','البداية'),fmtDateTime(item.startAt))+field(t('End','النهاية'),end?fmtDateTime(item.endAt):t('Not recorded','غير مسجل'))+field(t('Duration','المدة'),minutes?minutes/60+' '+t('hours','ساعات'):t('Not recorded','غير مسجلة'))+field(current()?.providerSubtype==='ActivityProvider'?t('Participants','عدد المشاركين'):t('Guests','عدد الضيوف'),item.guestCount||t('Not recorded','غير مسجل'))+field(t('Location / venue','الموقع / القاعة'),item.location||t('Not provided','غير محدد'))+field(t('Starting price (estimate)','السعر الابتدائي التقديري'),service?.startingPrice!=null?Number(service.startingPrice).toFixed(2)+' JOD':t('Not specified','غير محدد'))+field(t('Agreed final price','السعر النهائي المتفق عليه'),item.price!=null?Number(item.price).toFixed(2)+' JOD':t('Not agreed yet','لم يتم الاتفاق بعد'))+'</div><p dir="auto">'+esc(item.notes||t('No additional requirements','لا توجد متطلبات إضافية'))+'</p><small>'+esc(item.bookingNumber||item.id)+'</small>'+
      (quote?'<section class="booking-quote-summary"><h3>'+t('Latest price offer','آخر عرض سعر')+'</h3><p>'+esc(quote.status)+' · '+Number(quote.price).toFixed(2)+' JOD</p><p dir="auto">'+esc(quote.terms)+'</p>'+(quote.responseReason?'<p dir="auto">'+esc(quote.responseReason)+'</p>':'')+'</section>':'')+
      (item.status==='Pending'&&!item.subscriptionPaused?'<form id="bookingQuoteForm" class="booking-quote-summary" data-booking="'+esc(item.id)+'"><h3>'+t('Send final price offer','إرسال عرض بالسعر النهائي')+'</h3><label>'+t('Final price (JOD)','السعر النهائي (دينار)')+'<input name="quotePrice" type="number" min="0.01" max="1000000" step="0.01" value="'+esc(draft?.price ?? '')+'" required></label><label>'+t('Included scope and terms','تفاصيل العرض والشروط')+'<textarea name="quoteTerms" maxlength="2000" rows="3" required>'+esc(draft?.terms ?? '')+'</textarea></label><p class="feedback" role="status"></p><button class="btn" type="submit">'+t('Send offer to customer','إرسال العرض للكاستمر')+'</button><p class="muted">'+t('The booking is confirmed only after the customer accepts this offer and availability is checked again.','يتثبت الحجز بعد موافقة الكاستمر على العرض وإعادة التحقق من توفر الموعد.')+'</p></form>':'')+
      (item.subscriptionPaused?'<p role="status">'+t('Pending request paused until subscription renewal. You can still decline or message the customer.','الطلب المنتظر متوقف حتى تجديد الاشتراك. يمكنك رفضه أو مراسلة العميل.')+'</p>':'')+historyMarkup;
  }
  function bindBookings() {
    const body = $('#bookingRows'), filterRows = () => { const status = $('#bookingFilter').value, query = $('#bookingSearch').value.trim().toLowerCase(); let shown = 0; body.querySelectorAll('tr').forEach(row => { const visible = (status === 'All' || row.dataset.status === status) && row.dataset.search.includes(query); row.hidden = !visible; if (visible) shown++; }); $('#bookingEmpty')?.classList.toggle('hidden', shown !== 0 || body.querySelectorAll('tr').length === 0); };
    $('#pageContent').addEventListener('submit',async event=>{const form=event.target.closest('#bookingQuoteForm');if(!form)return;event.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('[type=submit]');if(button.disabled)return;button.disabled=true;const feedback=form.querySelector('.feedback');feedback.textContent='';try{const data=Object.fromEntries(new FormData(form));const booking=ownBookings().find(row=>String(row.id)===String(form.dataset.booking));if(!booking)throw new Error('Booking not found. Refresh the page.');const result=await window.EloraServerState.saveBookingOffer({...booking,quotePrice:Number(data.quotePrice),quoteTerms:data.quoteTerms,bookingAction:'SendQuote'});if(result.ok){location.reload();return;}feedback.textContent=result.message;}catch(error){feedback.textContent=error.message||'The offer could not be saved.';}button.disabled=false;});
    $('#bookingFilter').addEventListener('change', filterRows); $('#bookingSearch').addEventListener('input', filterRows);
    body.addEventListener('click', event => { const button = event.target.closest('[data-action], [data-details]'); if (!button) return; if (button.dataset.details) { const item = ownBookings().find(row => String(row.id) === String(button.dataset.details)); if (!item) return; const box = $('#bookingDetails'); box.innerHTML = bookingDetailsMarkup(item); const heading=box.querySelector('.panel-head'),form=box.querySelector('#bookingQuoteForm'),content=document.createElement('div'),summary=document.createElement('div');content.className='booking-popup-body';summary.className='booking-popup-summary';[...box.children].filter(child=>child!==heading&&child!==form).forEach(child=>summary.append(child));content.append(summary);if(form)content.append(form);else content.classList.add('details-only');box.append(content);if(!box.open)box.showModal(); readBookingUpdates(item.id); return; }
      const status = button.dataset.action; let reason = ''; if (!confirm(status === 'Confirmed' ? 'Confirm this booking request?' : status === 'Rejected' ? 'Decline this booking request?' : status === 'Cancelled' ? serviceText('Cancel this confirmed booking? The customer will be told.','إلغاء هذا الحجز المؤكد؟ سيتم إبلاغ العميل.') : status === 'In Progress' ? 'Mark this booking as in progress?' : 'Mark this booking complete?')) return; if (status === 'Rejected') { reason = prompt('Reason for declining this request:') || ''; if (!reason.trim()) { alert('A reason is required to decline a request.'); return; } } if (status === 'Cancelled') { reason = prompt(serviceText('Reason for cancelling this booking:','سبب إلغاء هذا الحجز:')) || ''; if (!reason.trim()) { alert(serviceText('A reason is required to cancel a booking.','يجب كتابة سبب لإلغاء الحجز.')); return; } } const result = window.EventBoxTransactions.updateBooking(button.dataset.id, status, reason); if (!result.ok) { alert(result.message); return; } location.reload();
    });
    $('#pageContent').addEventListener('click', event => { if (event.target.closest('[data-close-details]')) $('#bookingDetails').close(); });
    $('#bookingDetails').addEventListener('click',event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.currentTarget.close();}});
    const requestedStatus = new URLSearchParams(location.search).get('status'); if (['Pending', 'Confirmed', 'In Progress', 'Rejected', 'Completed', 'Cancelled'].includes(requestedStatus)) { $('#bookingFilter').value = requestedStatus; filterRows(); }
    const requestedBooking = new URLSearchParams(location.search).get('booking');
    const detailsButton = [...body.querySelectorAll('[data-details]')].find(button => String(button.dataset.details) === String(requestedBooking));
    detailsButton?.click();
  }
  function bindMessages() {
    const workspace=$('.messages-workspace'), panel=$('.conversation-panel');
    if(workspace&&panel){
      workspace.classList.toggle('inbox-compact',!$('.chat-window-empty'));
      const arabic=localStorage.getItem('eb-lang')==='ar';
      const tools=document.createElement('div');tools.className='provider-inbox-tools';
      const toggle=document.createElement('button');toggle.type='button';toggle.innerHTML='<i class="fa-solid fa-list" aria-hidden="true"></i>';
      toggle.setAttribute('aria-label',arabic?'عرض قائمة المحادثات':'Toggle conversation list');
      toggle.setAttribute('aria-expanded',String(!workspace.classList.contains('inbox-compact')));
      toggle.onclick=()=>{workspace.classList.toggle('inbox-compact');toggle.setAttribute('aria-expanded',String(!workspace.classList.contains('inbox-compact')));};
      const search=document.createElement('button');search.type='button';search.innerHTML='<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>';search.setAttribute('aria-label',arabic?'البحث في المحادثات':'Search conversations');
      search.onclick=()=>{workspace.classList.remove('inbox-compact');toggle.setAttribute('aria-expanded','true');$('#conversationSearch')?.focus();};
      tools.append(toggle,search);panel.prepend(tools);
      panel.querySelectorAll('.conversation-row').forEach(row=>{const name=row.querySelector('strong')?.textContent||'';row.title=name;row.setAttribute('aria-label',name);});
    }

    const zoomUrl = value => { try { const url = new URL(String(value || '').trim()); return url.protocol === 'https:' && (url.hostname === 'zoom.us' || url.hostname.endsWith('.zoom.us')) ? url.href : ''; } catch (_) { return ''; } };
    const search = $('#conversationSearch'), filter = $('#conversationFilter');
    const filterConversations = () => {
      const query = (search?.value || '').trim().toLowerCase(), mode = filter?.value || 'all';
      document.querySelectorAll('#conversationList .conversation-row').forEach(row => {
        const matchesSearch = (row.dataset.search || '').includes(query);
        const matchesMode = mode === 'unread' ? row.dataset.unread === 'true' : mode === 'bookings' ? row.dataset.booking === 'true' : true;
        row.hidden = !(matchesSearch && matchesMode);
      });
    };
    search?.addEventListener('input', filterConversations);
    filter?.addEventListener('change', filterConversations);
    const moreButton = $('#chatMoreTrigger'), moreMenu = $('#chatMoreMenu');
    const closeMoreMenu = () => { moreMenu?.classList.add('hidden'); moreButton?.setAttribute('aria-expanded', 'false'); };
    moreButton?.addEventListener('click', () => {
      const isOpen = moreMenu?.classList.toggle('hidden') === false;
      moreButton.setAttribute('aria-expanded', String(isOpen));
    });
    document.addEventListener('click', event => { if (!event.target.closest('.chat-more-wrap')) closeMoreMenu(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMoreMenu(); });
    const form = $('#replyForm');
    if (!form) return;
    const chatParams = new URLSearchParams(location.search), suggested = chatParams.get('suggest') === '1' && ownBookings().find(item => String(item.id) === chatParams.get('booking') && String(item.customerId) === String(form.dataset.customerId) && item.status === 'Pending');
    if (suggested) { const when = `${fmtDate(suggested.startAt || suggested.bookingDate)} ${suggested.bookingTime || ''}`.trim(), input = form.elements.body; input.value = serviceText(`I am not available on ${when}. If another time suits you, open your booking and choose another date. I am free on: `, `الموعد ${when} غير متاح عندي. إذا بناسبك وقت آخر، افتحي الحجز واختاري موعداً آخر. أنا متاح: `); input.focus(); input.setSelectionRange(input.value.length, input.value.length); chatParams.delete('suggest'); history.replaceState(null, '', location.pathname + '?' + chatParams); }
    const fileInput = form.elements.attachment;
    fileInput.addEventListener('change', () => { $('#chatFileName').textContent = fileInput.files[0]?.name || ''; });
    $('#chatEmoji')?.addEventListener('click', () => { const input = form.elements.body, start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? input.value.length; input.setRangeText('😊', start, end, 'end'); input.focus(); });
    const zoomDialog = $('#zoomMeetingDialog'), zoomForm = $('#zoomMeetingForm');
    $('#zoomMeetingTrigger')?.addEventListener('click', () => { $('#zoomMeetingError').textContent = ''; zoomDialog.showModal(); $('#zoomMeetingUrl').focus(); });
    const closeZoomDialog = () => zoomDialog.close();
    $('#closeZoomDialog')?.addEventListener('click', closeZoomDialog);
    $('#cancelZoomDialog')?.addEventListener('click', closeZoomDialog);
    zoomDialog?.addEventListener('click', event => { if (event.target === zoomDialog) closeZoomDialog(); });
    zoomForm?.addEventListener('submit', event => {
      event.preventDefault();
      const url = zoomUrl(new FormData(zoomForm).get('zoomUrl'));
      if (!url) { $('#zoomMeetingError').textContent = 'Enter a valid HTTPS Zoom meeting link.'; return; }
      const customerId = form.dataset.customerId, owner = current();
      const customer = A().users().find(user => String(user.id) === String(customerId) && user.role === 'Customer');
      const allowed = ownBookings().some(item => String(item.customerId) === String(customerId)) || messageRows().some(item => String(item.coordinatorId) === String(owner.id) && String(item.customerId) === String(customerId));
      if (!customer || !allowed) { $('#zoomMeetingError').textContent = 'This customer conversation could not be verified.'; return; }
      const rows = messageRows(), message = { id: A().id('msg'), coordinatorId: owner.id, customerId, senderId: owner.id, customerName: customer.name || 'Customer', body: 'Zoom meeting invitation', zoomMeeting: { url }, createdAt: A().now(), readByCoordinator: true, readByCustomer: false };
      rows.push(message);
      if (A().write('eb.coordinatorMessages', rows)) { A().broadcast?.('eb.coordinatorMessages'); A().notify(customerId, 'Customer', 'COORDINATOR_MESSAGE', 'Zoom meeting invitation', (owner.businessName || owner.name || 'Your coordinator') + ' shared a Zoom meeting link.', message.id); location.reload(); }
      else $('#zoomMeetingError').textContent = 'The invitation could not be saved. Browser storage may be full.';
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const body = new FormData(form).get('body').trim(), file = fileInput.files[0], customerId = form.dataset.customerId, owner = current();
      const customer = A().users().find(user => String(user.id) === String(customerId) && user.role === 'Customer');
      const allowed = ownBookings().some(item => String(item.customerId) === String(customerId)) || messageRows().some(item => String(item.coordinatorId) === String(owner.id) && String(item.customerId) === String(customerId));
      if ((!body && !file) || !customer || !allowed) { alert('This customer conversation could not be verified.'); return; }
      const allowedTypes = ['image/png','image/jpeg','image/webp','image/gif','application/pdf','text/plain','text/csv','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation'];
      if (file && (!allowedTypes.includes(file.type) || file.size > 1024 * 1024)) { alert('Choose an image, PDF, Word, Excel, PowerPoint or text file under 1 MB.'); return; }
      let attachment;
      if (file) attachment = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({name:file.name,type:file.type,size:file.size,dataUrl:reader.result}); reader.onerror = () => reject(new Error('The selected file could not be read.')); reader.readAsDataURL(file); }).catch(error => { alert(error.message); return null; });
      if (file && !attachment) return;
      const rows = messageRows(), message = { id: A().id('msg'), coordinatorId: owner.id, customerId, senderId: owner.id, customerName: customer.name || 'Customer', body, attachment, createdAt: A().now(), readByCoordinator: true, readByCustomer: false };
      rows.push(message);
      if (A().write('eb.coordinatorMessages', rows)) { A().broadcast?.('eb.coordinatorMessages'); A().notify(customerId, 'Customer', 'COORDINATOR_MESSAGE', 'Coordinator replied', owner.businessName || owner.name, message.id); location.reload(); }
      else alert('Message could not be saved. The local browser storage may be full.');
    });
  }
  function bindReviews() { const filter = () => { const query = $('#reviewSearch').value.trim().toLowerCase(), rating = $('#reviewFilter').value; let shown = 0; document.querySelectorAll('.review-card').forEach(row => { const visible = row.dataset.search.includes(query) && (rating === 'All' || row.dataset.rating === rating); row.hidden = !visible; if (visible) shown++; }); $('#reviewEmpty').classList.toggle('hidden', shown !== 0 || !document.querySelector('.review-card')); }; $('#reviewSearch').addEventListener('input', filter); $('#reviewFilter').addEventListener('change', filter); }
  function bindNotifications() { $('#markAllRead').addEventListener('click', () => { ownNotifications().filter(item => !item.read).forEach(item => A().markNotificationRead(item.id)); A().broadcast?.(A().KEYS.notifications); location.reload(); }); $('#pageContent').addEventListener('click', event => { const mark = event.target.closest('[data-read]'), link = event.target.closest('[data-notification-link]'); if (mark) { A().markNotificationRead(mark.dataset.read); A().broadcast?.(A().KEYS.notifications); location.reload(); } else if (link) { const item = ownNotifications().find(row => String(row.id) === String(link.dataset.notificationLink)); if (item && !item.read && !bookingNoticeId(item)) A().markNotificationRead(item.id); } else { const view = event.target.closest('.notification-item')?.querySelector('[data-notification-link]'); if (view && !window.getSelection()?.toString()) view.click(); } }); }
  function bindProfile() {
    const form = $('#profileForm'), fileInput = form.elements.profileImageFile;
    const coverInput=form.elements.coverImageFile,coverPicker=form.querySelector('.pf-cover');
    if(coverPicker){coverPicker.setAttribute('role','button');coverPicker.tabIndex=0;coverPicker.addEventListener('click',event=>{if(event.target===coverInput)return;event.preventDefault();coverInput.click();});coverPicker.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();coverInput.click();}});}
    const preview = (input, img) => input?.addEventListener('change', () => { const f = input.files[0]; if (!f || !img || !f.type.startsWith('image/')) return; img.src = URL.createObjectURL(f); img.hidden = false; img.nextElementSibling?.classList?.contains('pf-cover-empty') && (img.nextElementSibling.hidden = true); if (img.id === 'pfAvatarPreview' && img.nextElementSibling) img.nextElementSibling.hidden = true; });
    // Phone photos are usually 2–5 MB; shrink JPEG/PNG/WebP to fit the existing 1 MB limit (GIFs and videos are left as they are).
    const shrink = (file, maxSide) => new Promise(resolve => {
      if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type) || (file.size <= 900 * 1024)) { resolve(file); return; }
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = async () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas'); canvas.width = Math.round(img.naturalWidth * scale); canvas.height = Math.round(img.naturalHeight * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        let out = null;
        for (const q of [0.85, 0.75, 0.65, 0.55]) { out = await new Promise(r => canvas.toBlob(r, 'image/jpeg', q)); if (out && out.size <= 900 * 1024) break; }
        resolve(out ? new File([out], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' }) : file);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
    const prepare = (input, maxSide) => input?.addEventListener('change', async () => {
      if (input.dataset.prepared === '1') { input.dataset.prepared = ''; return; }
      const files = [...input.files]; if (!files.length) return;
      const ready = await Promise.all(files.map(f => shrink(f, maxSide)));
      if (ready.every((f, i) => f === files[i])) return;
      const dt = new DataTransfer(); ready.forEach(f => dt.items.add(f));
      input.dataset.prepared = '1'; input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    prepare(fileInput, 800); prepare(form.elements.coverImageFile, 1800);
    preview(form.elements.coverImageFile, $('#pfCoverPreview')); preview(fileInput, $('#pfAvatarPreview'));
    // ---- Portfolio gallery: saved items, pending uploads (kept across several picks) and items marked for deletion.
    // Persistence is unchanged: on Save the pending files go through portfolioFiles and the marked indexes through
    // removeMedia, exactly as the existing save code reads them (M().saveCoordinatorProfile -> server UsersSync).
    const pfInput = form.elements.portfolioFiles, pfGallery = $('#pfGallery'), pfRemovals = $('#pfRemovals'), pfError = $('#pfUploadError');
    const MAX_ITEMS = 30, IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'], VIDEO_TYPES = ['video/mp4', 'video/webm'];
    let pending = [];               // { key, file, url }
    const marked = new Set();       // indexes of saved items to delete on save
    const saved = () => Array.isArray(current().portfolio) ? current().portfolio : [];
    const keyOf = f => [f.name, f.size, f.lastModified].join('|');
    const pfFail = text => { pfError.textContent = text || ''; };
    function renderGallery() {
      const items = saved();
      const tiles = items.map((item, i) => { const src = safeImage(item.src || item.url || ''); const off = marked.has(i); return `<figure class="pf-tile${off ? ' is-marked' : ''}" data-saved="${i}"><button type="button" class="pf-open" data-open="saved:${i}" aria-label="View item ${i + 1}">${item.kind === 'video' ? `<video src="${src}" muted preload="metadata"></video><span class="pf-play"><i class="fa-solid fa-play" aria-hidden="true"></i></span>` : `<img src="${src}" alt="Portfolio ${i + 1}" loading="lazy">`}</button>${off ? `<div class="pf-marked"><span>Will be deleted on save</span><button type="button" class="pf-undo" data-undo="${i}">Undo</button></div>` : `<button type="button" class="pf-del" data-del="${i}" aria-label="Delete item ${i + 1}"><i class="fa-regular fa-trash-can" aria-hidden="true"></i></button>`}</figure>`; });
      const news = pending.map((p, i) => `<figure class="pf-tile is-pending"><button type="button" class="pf-open" data-open="pending:${i}" aria-label="View new item ${i + 1}">${p.file.type.startsWith('video/') ? `<video src="${p.url}" muted preload="metadata"></video>` : `<img src="${p.url}" alt="New photo ${i + 1}">`}</button><span class="pf-badge">New · not saved yet</span><button type="button" class="pf-del" data-drop="${i}" aria-label="Remove new item ${i + 1}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></figure>`);
      const total = items.length - marked.size + pending.length;
      if (!items.length && !pending.length) {
        pfGallery.innerHTML = `<div class="pf-empty"><span class="pf-empty-icon" aria-hidden="true"><i class="fa-regular fa-image"></i></span><strong>No portfolio photos yet</strong><p>Show customers your previous events, setups and decorations.</p><label class="btn pf-btn pf-empty-add" for="pfPortfolioInput"><i class="fa-solid fa-plus" aria-hidden="true"></i> Add Photos</label></div>`;
        pfRemovals.innerHTML = ''; $('#pfPhotoCount').textContent = '0';
        return;
      }
      pfGallery.innerHTML = tiles.join('') + news.join('') + (total < MAX_ITEMS ? `<label class="pf-add" for="pfPortfolioInput"><i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i><strong>${items.length || pending.length ? 'Add More Photos' : 'Add Photos'}</strong><small>JPG, PNG, WebP</small></label>` : '');
      pfRemovals.innerHTML = [...marked].map(i => `<input type="checkbox" name="removeMedia" value="${i}" checked>`).join('');
      $('#pfPhotoCount').textContent = pending.length ? `${items.length - marked.size} saved · ${pending.length} new` : String(items.length - marked.size);
    }
    pfInput.addEventListener('change', async () => {
      const picked = [...pfInput.files]; pfInput.value = ''; pfFail('');
      if (!picked.length) return;
      const problems = [];
      for (const file of picked) {
        const image = IMAGE_TYPES.includes(file.type), video = VIDEO_TYPES.includes(file.type);
        if (!image && !video) { problems.push(`${file.name}: use JPG, PNG or WebP (or MP4/WebM video).`); continue; }
        if (video && file.size > 8 * 1024 * 1024) { problems.push(`${file.name}: videos must be under 8 MB.`); continue; }
        const key = keyOf(file);
        if (pending.some(p => p.key === key)) { problems.push(`${file.name} is already added.`); continue; }
        if (saved().length - marked.size + pending.length >= MAX_ITEMS) { problems.push(`A portfolio can hold up to ${MAX_ITEMS} items.`); break; }
        const ready = image ? await shrink(file, 1600) : file;
        if (image && ready.size > 1024 * 1024) { problems.push(`${file.name} is too large even after resizing.`); continue; }
        pending.push({ key, file: ready, url: URL.createObjectURL(ready) });
      }
      pfFail(problems.join(' '));
      setDirty(true); renderGallery();
    });
    pfGallery.addEventListener('click', event => {
      const del = event.target.closest('[data-del]'), undo = event.target.closest('[data-undo]'), drop = event.target.closest('[data-drop]'), open = event.target.closest('[data-open]');
      if (del) { marked.add(Number(del.dataset.del)); setDirty(true); renderGallery(); return; }
      if (undo) { marked.delete(Number(undo.dataset.undo)); renderGallery(); return; }
      if (drop) { const [p] = pending.splice(Number(drop.dataset.drop), 1); if (p) URL.revokeObjectURL(p.url); setDirty(true); renderGallery(); return; }
      if (open) { const list = [...saved().map(item => ({ src: safeImage(item.src || item.url || ''), video: item.kind === 'video' })), ...pending.map(p => ({ src: p.url, video: p.file.type.startsWith('video/') }))]; const [kind, n] = open.dataset.open.split(':'); openLightbox(list, kind === 'saved' ? Number(n) : saved().length + Number(n)); }
    });
    function openLightbox(list, index) {
      const box = document.createElement('dialog'); box.className = 'pf-lightbox';
      const show = () => { const item = list[index]; box.querySelector('.pf-lb-media').innerHTML = item.video ? `<video src="${item.src}" controls autoplay></video>` : `<img src="${item.src}" alt="Portfolio item ${index + 1}">`; box.querySelector('.pf-lb-count').textContent = `${index + 1} / ${list.length}`; };
      box.innerHTML = '<button type="button" class="pf-lb-close" aria-label="Close">&times;</button><button type="button" class="pf-lb-prev" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><div class="pf-lb-media"></div><button type="button" class="pf-lb-next" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button><span class="pf-lb-count"></span>';
      const step = d => { index = (index + d + list.length) % list.length; show(); };
      box.querySelector('.pf-lb-close').onclick = () => box.close(); box.querySelector('.pf-lb-prev').onclick = () => step(-1); box.querySelector('.pf-lb-next').onclick = () => step(1);
      box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
      box.addEventListener('click', e => { if (e.target === box) box.close(); }); box.addEventListener('close', () => box.remove());
      document.body.append(box); show(); box.showModal(); if (list.length < 2) box.querySelectorAll('.pf-lb-prev,.pf-lb-next').forEach(b => b.hidden = true);
    }
    // Confirm permanent deletions, hand pending files to the existing save code, and refresh the gallery after saving.
    form.addEventListener('submit', event => {
      if (marked.size && !window.confirm(`Delete ${marked.size} portfolio item${marked.size === 1 ? '' : 's'} permanently? This cannot be undone.`)) { event.preventDefault(); event.stopImmediatePropagation(); return; }
      const dt = new DataTransfer(); pending.forEach(p => dt.items.add(p.file)); pfInput.files = dt.files;
    }, true);
    window.addEventListener('eventbox:profile-saved', () => { pending.forEach(p => URL.revokeObjectURL(p.url)); pending = []; marked.clear(); pfInput.value = ''; renderGallery(); });

    form.elements.description?.addEventListener('input', () => { $('#pfBioCount').textContent = `${form.elements.description.value.length} / 500`; });
    const readFile = f => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('A selected file could not be read.')); reader.readAsDataURL(f); });
    // Saving state, unsaved-changes indicator and leave warning (persistence itself is unchanged:
    // M().saveCoordinatorProfile -> users sync -> server UsersSync).
    const saveBtn = $('#pfSaveBtn'), dirtyBadge = $('#pfDirty');
    const setDirty = on => { window.__ebProfileUnsaved = !!on; if (dirtyBadge) dirtyBadge.hidden = !on; };
    form.addEventListener('input', () => setDirty(true));
    renderGallery();
    form.addEventListener('change', () => setDirty(true));
    window.addEventListener('beforeunload', event => { if (!window.__ebProfileUnsaved) return; event.preventDefault(); event.returnValue = ''; });
    const toast = (text, kind) => { let el = document.getElementById('pfToast'); if (!el) { el = document.createElement('div'); el.id = 'pfToast'; el.className = 'pf-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.append(el); } el.textContent = text; el.dataset.kind = kind; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 4000); };
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      saveBtn.disabled = true; saveBtn.classList.add('is-saving'); saveBtn.querySelector('span').textContent = pfInput.files.length ? `Uploading ${pfInput.files.length} file${pfInput.files.length === 1 ? '' : 's'}…` : 'Saving…';
      $('#profileError').textContent = ''; $('#profileFeedback').classList.add('hidden');
      try { await saveProfile(); } catch (error) { $('#profileError').textContent = error?.message || 'Your profile could not be saved.'; }
      finally { saveBtn.disabled = false; saveBtn.classList.remove('is-saving'); saveBtn.querySelector('span').textContent = 'Save Changes'; }
      if ($('#profileError').textContent) toast($('#profileError').textContent, 'error');
      else if (!$('#profileFeedback').classList.contains('hidden')) { setDirty(false); window.dispatchEvent(new Event('eventbox:profile-saved')); toast('Profile saved.', 'success'); if((form.dataset.nextService==='true'||new URLSearchParams(location.search).get('setup')==='1') && current().profileSetupCompletedAt){location.assign('coordinator-services.html#serviceForm');} }
    });
    async function saveProfile() {
      const values = Object.fromEntries(new FormData(form));
      const file = fileInput.files[0];
      const coverFile = form.elements.coverImageFile.files[0];
      const mediaFiles = [...form.elements.portfolioFiles.files];
      const removals = new Set([...form.querySelectorAll('[name="removeMedia"]:checked')].map(input => Number(input.value)));
      const readFile = f => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('A selected file could not be read.')); reader.readAsDataURL(f); });
      delete values.profileImageFile; delete values.coverImageFile; delete values.portfolioFiles; delete values.removeMedia;
      if (file) {
        if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 1024 * 1024) {
          $('#profileError').textContent = 'Choose a JPG, PNG, WebP or GIF image under 1 MB.';
          return;
        }
        values.profileImage = await readFile(file).catch(error => { $('#profileError').textContent = error.message; return null; });
        if (!values.profileImage) return;
      }
      if (coverFile) { if (!['image/jpeg','image/png','image/webp','image/gif'].includes(coverFile.type) || coverFile.size > 2*1024*1024) { $('#profileError').textContent='Cover image must be JPG, PNG, WebP or GIF under 2 MB.'; return; } values.coverImage=await readFile(coverFile); }
      const existing=Array.isArray(current().portfolio)?current().portfolio:[];
      if (mediaFiles.some(f => !(f.type.startsWith('image/') && ['image/jpeg','image/png','image/webp','image/gif'].includes(f.type) && f.size<=1024*1024) && !(['video/mp4','video/webm'].includes(f.type)&&f.size<=8*1024*1024))) { $('#profileError').textContent='Choose JPG/PNG/WebP/GIF images under 1 MB or MP4/WebM videos under 8 MB.'; return; }
      values.portfolio=[...existing.filter((_,i)=>!removals.has(i)),...await Promise.all(mediaFiles.map(async f=>({kind:f.type.startsWith('video/')?'video':'photo',name:f.name,type:f.type,src:await readFile(f),createdAt:A().now()})))];
      try {
        const completingSetup = !current().profileSetupCompletedAt || new URLSearchParams(location.search).get('setup') === '1'; if (profileComplete({ ...current(), ...values })) values.profileSetupCompletedAt = current().profileSetupCompletedAt || A().now(); M().saveCoordinatorProfile(values);
        const updated=current();
        $('#profileError').textContent = '';
        $('#profileFeedback').textContent = 'Profile and portfolio saved to your account.';
        $('#profileFeedback').classList.remove('hidden');
      } catch (error) { $('#profileError').textContent = error.message; }
    }
  }
  const pages = { dashboard, services: servicesPage, bookings: bookingsPage, calendar: calendarPage, messages: messagesPage, reviews: reviewsPage, notifications: notificationsPage, subscription: subscriptionPage, profile: profilePage };
  function render(page) { const user = A().requireRole('EventCoordinator'); if (!user) return; if (user.accountApprovalStatus !== 'Approved') { location.replace('coordinator-pending-approval.html'); return; } if (user.accountApprovalStatus !== 'Approved') { location.replace('coordinator-pending-approval.html'); return; } if (!user.profileSetupCompletedAt && page !== 'profile') { location.replace('coordinator-profile.html?setup=1'); return; } if (!pages[page]) page = 'dashboard'; if (page === 'dashboard' && !profileComplete(user)) { location.replace('coordinator-profile.html?setup=1'); return; } $('#coordinatorApp').innerHTML = shell(page, user); bindSidebar(); if (!['dashboard', 'messages', 'notifications'].includes(page)) loadMessageBadge(); $('#pageContent').innerHTML = pages[page]();
    if(['dashboard','services','bookings','subscription'].includes(page)){
      const active=user.canReceiveBookings===true&&Date.parse(user.subscriptionExpiresAt)>Date.now(),ar=localStorage.getItem('eb-lang')==='ar';
      const notice=document.createElement('section');notice.className='panel subscription-access-notice';notice.setAttribute('role','status');
      const end=user.subscriptionExpiresAt?new Date(user.subscriptionExpiresAt).toLocaleDateString(ar?'ar-JO':'en-GB'):'—';
      notice.innerHTML='<strong>'+ (ar?(active?'الاشتراك فعّال':'يلزم اشتراك فعّال للنشر والحجز'):(active?'Subscription active':'An active subscription is required to publish and receive bookings'))+'</strong><p>'+ (ar?'انتهاء الاشتراك '+esc(end):'Subscription expiry '+esc(end))+'</p>'+(!active?'<p>'+(ar?'الخدمات المنشورة محفوظة ومخفية عن الحجوزات الجديدة. يمكنك تعديل المسودات وإدارة الحجوزات المؤكدة والرسائل. الطلبات المنتظرة تبقى متوقفة حتى التجديد.':'Published services are preserved and paused for new bookings. You can edit drafts, manage confirmed bookings and messages. Pending requests resume after renewal.')+'</p>':'')+'<a class="btn secondary" href="coordinator-subscription.html">'+(ar?'إدارة الاشتراك والتجديد':'Manage subscription and renew')+'</a>';
      $('#pageContent').prepend(notice);
    }
 if (page === 'services') bindServices(); if (page === 'bookings') bindBookings(); if (page === 'calendar') bindCalendar(); if (page === 'messages') bindMessages(); if (page === 'reviews') bindReviews(); if (page === 'notifications') bindNotifications(); if (page === 'subscription') bindSubscription(); if (page === 'profile') { arrangeProfile(); bindProfile(); if (!user.profileSetupCompletedAt || !profileComplete(user)) { const note = document.createElement('p'); note.className='profile-setup-note'; note.setAttribute('role','status'); note.textContent=localStorage.getItem('eb-lang')==='ar'?'كمّلي البيانات الناقصة في ملف نشاطك. معلومات التسجيل محفوظة، وصور الأعمال اختيارية.':'Complete the missing business profile fields. Your registration information is saved; portfolio photos are optional.'; $('#pageContent').prepend(note); } } $('#logoutBtn').addEventListener('click', () => { A().logout(); location.href = 'coordinator-login.html'; }); if(page==='services'&&location.hash==='#availability')location.replace('coordinator-calendar.html#availability'); }
  // Refresh the page only when THIS coordinator's own data really changed. Before, any change to these
  // keys from any tab (a customer's cart, another role's notifications, the live-update check) reloaded
  // the whole page, so the coordinator area kept reloading and clicks were lost. Never reload while the
  // coordinator is typing, has a dialog open or has unsaved profile edits; check again a moment later.
  const LIVE_KEYS = ['eb.coordinatorMessages', 'eb.bookings', 'eventCoordinatorServices', 'eventCoordinatorAvailability', 'coordinatorSubscriptions', 'reviews', A().KEYS.notifications];
  const ownSnapshot = () => { try { const me = current(); if (!me) return ''; return JSON.stringify([ownBookings(), messageRows().filter(row => String(row.coordinatorId) === String(me.id)), ownNotifications().map(n => [n.id, n.read]), ownServices(), M().read('eventCoordinatorAvailability').filter(row => ownsAvailability(row, me.id)), M().subscriptions().filter(s => String(s.ownerId || s.shopOwnerId) === String(me.id))]); } catch (_) { return ''; } };
  let lastSnapshot = null, refreshTimer = 0;
  const busy = () => { const el = document.activeElement; return !!window.__ebProfileUnsaved || !!document.querySelector('dialog[open]') || (!!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && String(el.value || '').trim() !== ''); };
  const refreshIfMine = () => {
    if (document.body.dataset.page === 'register') return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      if (busy()) { refreshIfMine(); return; }
      const now = ownSnapshot();
      if (lastSnapshot !== null && now && now !== lastSnapshot) location.reload();
      else lastSnapshot = now;
    }, 400);
  };
  window.addEventListener('storage', event => { if (LIVE_KEYS.includes(event.key)) refreshIfMine(); });
  window.addEventListener('eventbox:data-changed', event => { if (LIVE_KEYS.includes(event.detail)) refreshIfMine(); });
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => { lastSnapshot = ownSnapshot(); }, 0));
  document.addEventListener('DOMContentLoaded', () => { const page = document.body.dataset.page, app = $('#coordinatorApp'); if (page === 'register' || page === 'login') return authPage(app, page === 'register'); if (page === 'pending') return renderPending(); render(page); updateReviewBadge(); });
})();
