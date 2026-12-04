(function () {
  'use strict';
  const A = () => window.EventBoxAuth;
  const M = () => window.EventBoxMarketplace;
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const safeImage = value => { try { const url = new URL(value, location.href); return ['http:', 'https:', 'data:'].includes(url.protocol) && (!url.protocol.startsWith('data:') || /^data:image\/(png|jpeg|webp|gif);base64,/i.test(value)) ? url.href : '../../Share/events.png'; } catch (_) { return '../../Share/events.png'; } };
  const fmtDate = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); };
  const fmtDateTime = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  const cash = value => Number(value) > 0 ? Number(value).toFixed(2) + ' JOD' : 'Price on request';
  const nav = {
    dashboard: ['Dashboard', 'fa-house'], services: ['Services', 'fa-wand-magic-sparkles'],
    bookings: ['Bookings', 'fa-calendar-check'], calendar: ['Calendar', 'fa-calendar-days'], messages: ['Messages', 'fa-comments'],
    reviews: ['Reviews', 'fa-star'], notifications: ['Notifications', 'fa-bell'],
    subscription: ['Subscription', 'fa-arrows-rotate'], profile: ['Profile', 'fa-user']
  };
  const current = () => A().current();
  const ownServices = () => M().services().filter(item => String(M().ownerFor(item)?.id || item.coordinatorId) === String(current().id));
  const ownBookings = () => M().bookings().filter(item => String(M().ownerFor(item)?.id || item.coordinatorId) === String(current().id));
  const messageRows = () => { const rows = A().read('eb.coordinatorMessages', []); return Array.isArray(rows) ? rows : []; };
  const ownNotifications = () => A().notifications(current().id).filter(item => !item.recipientRole || item.recipientRole === 'EventCoordinator');
  const badge = status => `<span class="badge ${esc(String(status || 'Pending').toLowerCase())}">${esc(status || 'Pending')}</span>`;
  const empty = message => `<div class="empty"><i class="fa-regular fa-calendar"></i><p>${esc(message)}</p></div>`;
  const reviewRows = () => {
    const ids = new Set([String(current().id), String(current().providerId || current().id)]);
    const bookings = ownBookings();
    let rows = []; try { const saved = JSON.parse(localStorage.getItem('reviews') || '[]'); if (Array.isArray(saved)) rows = saved; } catch (_) {}
    return rows.filter(review => !review.isDemo && ['Published', 'Approved'].includes(String(review.status || 'Published')) && ids.has(String(review.providerId || '')) && bookings.some(booking => String(booking.id) === String(review.bookingId || '') && booking.status === 'Completed'));
  };
  function shell(page, user) {
    const unread = ownNotifications().filter(item => !item.read).length;
    const dashboardHeader = page === 'dashboard';
    return `<div class="coordinator-shell"><aside class="side"><a class="brand" href="coordinator-dashboard.html">Event <strong>Box</strong></a><div class="side-label">Coordinator workspace</div><nav>${Object.entries(nav).map(([key, value]) => `<a href="coordinator-${key}.html" class="${page === key ? 'active' : ''}" ${page === key ? 'aria-current="page"' : ''}><i class="fa-solid ${value[1]}"></i><span>${value[0]}</span>${key === 'messages' && unreadMessages() ? `<span class="nav-count">${unreadMessages()}</span>` : ''}${key === 'notifications' && unread ? `<span class="nav-count">${unread}</span>` : ''}</a>`).join('')}</nav><button id="logoutBtn" class="btn secondary logout"><i class="fa-solid fa-arrow-right-from-bracket"></i><span>Sign out</span></button></aside><main class="main"><header class="topbar ${dashboardHeader ? 'dashboard-topbar' : ''}"><div><h1>${dashboardHeader ? `Welcome back, ${esc(user.name || user.businessName || 'Coordinator')}` : nav[page]?.[0] || 'Coordinator'}</h1><p>${dashboardHeader ? 'Here’s what’s happening with your services and bookings.' : page === 'messages' ? '' : 'Make every celebration feel personal.'}</p></div><div class="header-actions">${dashboardHeader ? `<a class="btn secondary" href="../../Customer/customer.html/customer-coordinators.html" target="_blank" rel="noopener"><i class="fa-regular fa-eye"></i> Preview profile</a><a class="btn" href="coordinator-services.html#serviceForm"><i class="fa-solid fa-plus"></i> Add a service</a>` : ''}<a class="icon-link" href="coordinator-notifications.html" aria-label="Notifications"><i class="fa-regular fa-bell"></i>${unread ? `<span class="notification-dot">${unread}</span>` : ''}</a><a class="welcome profile-link" href="coordinator-profile.html"><span class="avatar">${user.profileImage ? `<img src="${safeImage(user.profileImage)}" alt="">` : esc((user.name || 'C').slice(0, 1).toUpperCase())}</span><span><strong>${esc(user.businessName || user.name)}</strong><small>Event Coordinator</small></span></a></div></header><div id="pageContent"></div></main></div>`;
  }
  function unreadMessages() { return messageRows().filter(message => String(message.coordinatorId) === String(current().id) && String(message.senderId) !== String(current().id) && !message.readByCoordinator).length; }
  function authPage(app, register) {
    app.innerHTML = `<div class="auth-page"><aside class="auth-aside"><a class="brand" href="../../Customer/customer.html/customer-home.html">Event <strong>Box</strong></a><div><span class="eyebrow">EVENT BOX · COORDINATOR PORTAL</span><h1>${register ? 'Show clients how you make moments memorable.' : 'Welcome back.'}</h1><p>${register ? 'Apply to list your event-planning business. An administrator reviews your profile before customers can discover your services.' : 'Manage your approved services, booking requests and customer conversations.'}</p></div><span>Thoughtfully chosen. Beautifully celebrated.</span></aside><main class="auth-main"><section class="auth-card"><span class="eyebrow">${register ? 'COORDINATOR APPLICATION' : 'COORDINATOR SIGN IN'}</span><h2>${register ? 'Apply to join Event Box' : 'Sign in'}</h2><p class="muted">${register ? 'Complete your business profile. Required fields are marked.' : 'Access your coordinator workspace.'}</p><form id="authForm">${register ? `<div class="form-grid"><div class="field"><label>Your name *</label><input name="name" autocomplete="name" maxlength="100" required></div><div class="field"><label>Business name *</label><input name="businessName" autocomplete="organization" maxlength="120" required></div><div class="field"><label>Phone *</label><input name="phone" type="tel" maxlength="25" required></div><div class="field"><label>City *</label><input name="city" maxlength="80" placeholder="Amman" required></div></div><div class="field"><label>What services do you provide? *</label><textarea name="description" minlength="30" maxlength="500" required></textarea></div>` : ''}<div class="field"><label>Email *</label><input name="email" type="email" autocomplete="email" maxlength="254" required></div><div class="field"><label>Password *</label><input name="password" type="password" minlength="8" autocomplete="${register ? 'new-password' : 'current-password'}" required></div><p id="authError" class="form-error" role="alert"></p><button class="btn" type="submit">${register ? 'Submit application' : 'Sign in'} <i class="fa-solid fa-arrow-right"></i></button></form><p class="auth-foot">${register ? 'Already applied?' : 'New coordinator?'} <a href="coordinator-${register ? 'login' : 'register'}.html">${register ? 'Sign in' : 'Apply to join'}</a></p><p class="auth-foot"><a href="../../Customer/customer.html/customer-home.html">Return to Event Box</a></p></section></main></div>`;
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
      ? 'The Event Box team could not approve your application yet. Review the note below or contact support for next steps.'
      : 'Thanks for applying. The Event Box admin team is reviewing your business details before your listing becomes visible to customers.';
    $('#coordinatorApp').innerHTML = `<main class="status-page">
      <header class="status-header"><a class="brand" href="../../Customer/customer.html/customer-home.html">Event <strong>Box</strong></a><div class="status-header-actions"><div class="status-account"><span class="avatar">${user.profileImage ? `<img src="${safeImage(user.profileImage)}" alt="">` : esc((user.name || 'C').slice(0, 1).toUpperCase())}</span><span><strong>${esc(user.businessName || user.name)}</strong><small>Event Coordinator</small></span></div><button id="logoutBtn" class="btn secondary">Sign out</button></div></header>
      <section class="status-card" aria-labelledby="applicationStatusTitle">
        <div class="status-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="11" y="8" width="26" height="34" rx="4"/><path d="M19 8V5h10v6H19zM17 20h13M17 26h8M17 32h5"/><circle cx="34" cy="33" r="8"/><path d="M34 29v4l3 2"/></svg></div>
        <span class="eyebrow">APPLICATION STATUS</span><h1 id="applicationStatusTitle">${title}</h1><p class="status-description">${description}</p>
        <span class="status-pill ${status.toLowerCase()}"><i aria-hidden="true"></i>${status}</span>
        ${rejected && user.rejectionReason ? `<div class="rejection-note"><strong>Admin note</strong><p dir="auto">${esc(user.rejectionReason)}</p></div>` : ''}
        <div class="review-steps" aria-label="Review process">
          <article><span class="step-icon" aria-hidden="true"><i class="fa-regular fa-file-lines"></i></span><div><strong>Review Process</strong><p>We are reviewing your application.</p></div></article>
          <article><span class="step-icon" aria-hidden="true"><i class="fa-regular fa-bell"></i></span><div><strong>Notification</strong><p>You will be notified once a decision is made.</p></div></article>
          <article><span class="step-icon" aria-hidden="true"><i class="fa-solid fa-store"></i></span><div><strong>Listing</strong><p>Approved listings become visible to customers.</p></div></article>
        </div>
        <footer class="status-actions"><a class="btn" href="../../Customer/customer.html/customer-home.html"><i class="fa-solid fa-house" aria-hidden="true"></i>Return to Event Box</a><a class="btn secondary" href="../../Customer/customer.html/customer-contact.html"><i class="fa-solid fa-headset" aria-hidden="true"></i>Contact Support</a></footer>
      </section>
    </main>`;
    $('#logoutBtn').addEventListener('click', () => { A().logout(); location.href = 'coordinator-login.html'; });
  }
  window.addEventListener('storage', event => { if (!event.key || event.key === 'eb.users.v1') renderPending(); });
  window.addEventListener('pageshow', () => { if (document.body.dataset.page === 'pending') renderPending(); });
  function dashboard() {
    const all = ownBookings();
    const services = ownServices().filter(item => !['Archived', 'Deleted'].includes(item.status));
    const activeServices = services.filter(item => item.status === 'Active');
    const pending = all.filter(item => item.status === 'Pending');
    const confirmed = all.filter(item => item.status === 'Confirmed');
    const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
    const bookingDate = item => new Date(item.startAt || `${item.bookingDate || ''}T${item.bookingTime || '00:00'}`);
    const upcoming = confirmed.filter(item => { const date = bookingDate(item); return !Number.isNaN(date.getTime()) && date >= startOfToday; }).sort((a, b) => bookingDate(a) - bookingDate(b)).slice(0, 4);
    const availability = latestAvailability(M().read('eventCoordinatorAvailability').filter(row => ownsAvailability(row, current().id)));
    const todayKey = `${startOfToday.getFullYear()}-${String(startOfToday.getMonth() + 1).padStart(2, '0')}-${String(startOfToday.getDate()).padStart(2, '0')}`;
    const manualSchedule = [...(availability?.blockedDates || []).map(item => ({ date: String(item.date || item), title: 'Day off', detail: 'Unavailable all day' })), ...(availability?.blockedSlots || []).map(item => ({ date: item.date, title: 'Busy hours', detail: `${item.start}–${item.end}` }))].filter(item => item.date >= todayKey).sort((a,b) => a.date.localeCompare(b.date)).slice(0, 4);
    const requests = pending.slice().sort((a, b) => Date.parse(b.createdAt || b.startAt || b.bookingDate) - Date.parse(a.createdAt || a.startAt || a.bookingDate)).slice(0, 4);
    const customers = A().users().filter(user => user.role === 'Customer');
    const messages = messageRows().filter(item => String(item.coordinatorId) === String(current().id) && customers.some(user => String(user.id) === String(item.customerId))).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3);
    const reviews = reviewRows().slice().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3);
    const allReviews = reviewRows();
    const average = allReviews.length ? (allReviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) / allReviews.length).toFixed(1) : '—';
    const stat = (label, value, icon, href, detail) => `<a class="dashboard-stat" href="${href}"><span class="dashboard-stat-icon"><i class="fa-solid ${icon}" aria-hidden="true"></i></span><span class="dashboard-stat-copy"><small>${label}</small><strong>${value}</strong><em>${detail}</em></span><i class="fa-solid fa-arrow-up-right-from-square dashboard-stat-arrow" aria-hidden="true"></i></a>`;
    return `<div class="dashboard-page">
      <section class="dashboard-stats" aria-label="Your business at a glance">
        ${stat('Pending requests', pending.length, 'fa-inbox', 'coordinator-bookings.html?status=Pending', pending.length ? 'Need your response' : 'No requests waiting')}
        ${stat('Upcoming bookings', upcoming.length, 'fa-calendar-check', 'coordinator-calendar.html', 'Confirmed events ahead')}
        ${stat('Active services', activeServices.length, 'fa-wand-magic-sparkles', 'coordinator-services.html', `${services.length} listed service${services.length === 1 ? '' : 's'}`)}
        ${stat('Average rating', `${average}${allReviews.length ? '<small class="dashboard-rating-scale"> / 5</small>' : ''}`, 'fa-star', 'coordinator-reviews.html', `${allReviews.length} approved review${allReviews.length === 1 ? '' : 's'}`)}
      </section>
      <section class="dashboard-primary-grid" aria-label="Bookings overview">
        <article class="panel dashboard-panel request-panel"><div class="dashboard-panel-head"><div><span class="dashboard-kicker">ACTION NEEDED</span><h2>Booking requests</h2><p>Review requests and keep customers updated.</p></div><a class="text-link" href="coordinator-bookings.html?status=Pending">View all <i class="fa-solid fa-arrow-right"></i></a></div>
          ${requests.length ? `<div class="dashboard-list">${requests.map(item => `<a class="dashboard-booking-row" href="coordinator-bookings.html?status=Pending"><span class="dashboard-row-icon"><i class="fa-regular fa-calendar"></i></span><span class="dashboard-row-main"><strong>${esc(item.serviceName || 'Event service')}</strong><small>${esc(item.customerName || 'Customer')} · ${fmtDate(item.startAt || item.bookingDate)}</small></span>${badge(item.status)}<i class="fa-solid fa-chevron-right dashboard-chevron" aria-hidden="true"></i></a>`).join('')}</div>` : `<div class="dashboard-empty"><span><i class="fa-regular fa-circle-check"></i></span><strong>All caught up</strong><p>New booking requests will appear here.</p></div>`}
        </article>
        <article class="panel dashboard-panel schedule-panel"><div class="dashboard-panel-head"><div><span class="dashboard-kicker">YOUR CALENDAR</span><h2>Upcoming schedule</h2><p>Your next confirmed events.</p></div><a class="dashboard-icon-link" href="coordinator-calendar.html" aria-label="Open calendar"><i class="fa-solid fa-arrow-up-right-from-square"></i></a></div>
          ${upcoming.length || manualSchedule.length ? `<div class="dashboard-schedule-list">${upcoming.map(item => { const date = bookingDate(item); return `<a class="dashboard-schedule-item" href="coordinator-bookings.html"><span class="schedule-date"><strong>${date.toLocaleDateString(undefined, { day: '2-digit' })}</strong><small>${date.toLocaleDateString(undefined, { month: 'short' })}</small></span><span class="dashboard-row-main"><strong>${esc(item.serviceName || 'Event service')}</strong><small>${esc(item.customerName || 'Customer')} · ${date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</small></span></a>`; }).join('')}${manualSchedule.map(item => { const date = new Date(item.date + 'T12:00:00'); return `<a class="dashboard-schedule-item" href="coordinator-calendar.html?month=${encodeURIComponent(item.date.slice(0, 7))}&day=${encodeURIComponent(item.date)}"><span class="schedule-date"><strong>${date.getDate()}</strong><small>${date.toLocaleDateString(undefined, { month: 'short' })}</small></span><span class="dashboard-row-main"><strong>${esc(item.title)}</strong><small>${esc(item.detail)}</small></span></a>`; }).join('')}</div>` : `<div class="dashboard-empty"><span><i class="fa-regular fa-calendar"></i></span><strong>No upcoming dates</strong><p>Bookings and busy days will appear here.</p></div>`}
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
  function servicesPage() {
    const rows = ownServices().filter(item => !['Archived', 'Deleted'].includes(item.status));
    return `<section class="panel services-panel">
      <div class="services-heading">
        <div><span class="eyebrow">YOUR OFFERINGS</span><h2>My services <span class="services-count">${rows.length}</span></h2><p class="muted">Keep your event services and availability up to date. Agree on details and payment directly with the customer.</p></div>
        <button class="btn services-add" id="openServiceDialog" type="button"><span aria-hidden="true">＋</span> Add service</button>
      </div>
      <div class="services-toolbar"><label class="services-search"><span aria-hidden="true">⌕</span><input id="serviceSearch" type="search" placeholder="Search your services…" aria-label="Search services"></label><label class="services-filter"><span class="sr-only">Filter services</span><select id="serviceFilter" aria-label="Filter services"><option value="All">All services</option><option value="Active">Active</option><option value="Inactive">Inactive</option></select></label></div>
      <div class="service-list" id="serviceList">${rows.length ? rows.map(item => `<article class="service-row service-card" data-name="${esc((item.name + ' ' + item.category).toLowerCase())}" data-status="${item.status === 'Inactive' ? 'Inactive' : 'Active'}">
        <img src="${safeImage(item.image)}" alt="${esc(item.name)}">
        <div class="service-card-content"><div class="service-card-top"><span class="service-category">${esc(item.category || 'Event planning')}</span>${badge(item.status || 'Active')}</div><h3>${esc(item.name)}</h3><p class="service-description">${esc(item.description || 'Add a description so customers know what is included.')}</p><div class="service-facts"><strong>Details agreed with customer</strong><span>${esc(item.duration || '—')} hours</span></div><div class="row-actions"><button class="btn small secondary" data-edit="${esc(item.id)}">Edit</button><button class="btn small secondary" data-toggle="${esc(item.id)}" data-next="${item.status === 'Inactive' ? 'Active' : 'Inactive'}">${item.status === 'Inactive' ? 'Activate' : 'Deactivate'}</button><button class="btn small danger" data-archive="${esc(item.id)}">Delete</button></div></div>
      </article>`).join('') : empty('You have not added a service yet.')}</div>
      <p id="serviceEmpty" class="muted hidden">No services match this search or filter.</p>
      <dialog class="service-dialog" id="serviceDialog" aria-labelledby="serviceDialogTitle">
        <div class="service-dialog-head"><div><span class="eyebrow">SERVICE DETAILS</span><h2 id="serviceDialogTitle">Add a service</h2></div><button class="service-dialog-close" id="closeServiceDialog" type="button" aria-label="Close">×</button></div>
        <form id="serviceForm"><input type="hidden" name="id"><div class="form-grid">
          <div class="field"><label>Service name *</label><input name="name" maxlength="100" required placeholder="Birthday party coordination"></div>
          <div class="field"><label>Category *</label><select name="category" required><option value="">Choose category</option><option>Birthday Planning</option><option>Wedding & Engagement</option><option>Graduation</option><option>Baby Shower</option><option>Venues</option><option>Decoration</option><option>Handcraft Activities</option><option>Photography</option><option>Other Event</option></select></div>
          <div class="field"><label>Duration (hours)</label><input name="duration" type="number" min="1" max="24" value="3"></div>
          <div class="field"><label>Maximum bookings per time slot</label><input name="maxBookings" type="number" min="1" max="100" value="1"></div>
          <div class="field span-2"><label>Image URL</label><input name="image" type="url" placeholder="https://..."><small class="muted">Or select an image file (up to 1 MB).</small><input name="imageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></div>
          <div class="field span-2"><label>Description *</label><textarea name="description" maxlength="500" required placeholder="What planning, coordination, and add-ons are included?"></textarea></div>
        </div><p id="serviceError" class="form-error" role="alert"></p><p id="serviceFeedback" class="feedback hidden" role="status"></p><div class="service-form-actions"><button class="btn" type="submit">Save service</button><button id="cancelEdit" class="btn secondary" type="button">Cancel</button></div></form>
      </dialog>
    </section>
    <section class="panel" id="availability"><div class="panel-head"><div><span class="eyebrow">BOOKING SETTINGS</span><h2>Availability</h2><p class="muted">Choose when customers can request your services.</p></div></div>${availabilityForm()}</section>`;
  }
  function ownsAvailability(row, id) {
    const directId = row.coordinatorId ?? row.eventCoordinatorId;
    return directId != null && String(directId).trim() !== ''
      ? String(directId) === String(id)
      : String(M().ownerFor(row)?.id) === String(id);
  }
  function latestAvailability(rows) { return [...rows].sort((a,b) => (Date.parse(b.updatedAt || b.createdAt) || 0) - (Date.parse(a.updatedAt || a.createdAt) || 0))[0]; }
  function availabilityForm() {
    const id = current().id, records = M().read('eventCoordinatorAvailability'), matches = records.filter(row => ownsAvailability(row, id));
    const settings = latestAvailability(matches) || {}, days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], saved = Object.fromEntries((settings.weeklySchedule || []).map(day => [String(day.day).toLowerCase(), day]));
    return `<form id="availabilityForm"><p class="muted">Set your usual weekly hours, then add any particular day or time when you are busy. Customer requests already placed also appear as booked.</p><div class="week-grid">${days.map(day => { const item = saved[day.toLowerCase()] || {}; return `<div class="day-row"><input type="checkbox" name="enabled_${day.toLowerCase()}" ${item.enabled ? 'checked' : ''}><strong>${day}</strong><span class="day-time-label">From</span><input aria-label="${day} start time" type="time" name="start_${day.toLowerCase()}" value="${esc(item.start || '09:00')}"><span class="day-time-label">To</span><input aria-label="${day} end time" type="time" name="end_${day.toLowerCase()}" value="${esc(item.end || '17:00')}"></div>`; }).join('')}</div><div class="availability-exceptions"><div><h3>Days off</h3><p class="muted">Customers cannot request any time on these dates.</p><div class="availability-add-row"><input id="dayOffDate" type="date" aria-label="Choose a day off"><button type="button" class="btn secondary" id="addDayOff">Add day off</button></div><input type="hidden" name="blockedDates" value="${esc((settings.blockedDates || []).map(date => date.date || date).join(', '))}"><div class="availability-chips" id="dayOffList"></div></div><div><h3>Busy hours</h3><p class="muted">Block only part of a day, such as another appointment.</p><div class="availability-add-row"><input id="busyDate" type="date" aria-label="Busy date"><input id="busyStart" type="time" aria-label="Busy from"><input id="busyEnd" type="time" aria-label="Busy until"><button type="button" class="btn secondary" id="addBusyTime">Block time</button></div><input type="hidden" name="blockedSlots" value="${esc(JSON.stringify(settings.blockedSlots || []))}"><div class="availability-chips" id="busyTimeList"></div></div></div><label class="check-label"><input type="checkbox" name="acceptBookings" ${settings.acceptBookings === false ? '' : 'checked'}> Accept new booking requests</label><p id="availabilityFeedback" class="form-error" role="status"></p><button class="btn" type="submit">Save availability</button></form>`;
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
  }
  function bookingsPage() {
    const rows = ownBookings().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return `<section class="panel"><div class="panel-head"><div><h2>Customer bookings</h2><p class="muted">Review the request and agree on event scope, time, and price with the customer.</p></div><div class="toolbar compact"><input type="search" id="bookingSearch" placeholder="Search bookings…" aria-label="Search bookings"><select id="bookingFilter"><option value="All">All statuses</option>${['Pending', 'Confirmed', 'Rejected', 'Completed', 'Cancelled'].map(status => `<option>${status}</option>`).join('')}</select></div></div><div class="table-wrap"><table><thead><tr><th>Service & event date</th><th>Customer</th><th>Details</th><th>Status</th><th>Actions</th></tr></thead><tbody id="bookingRows">${rows.map(item => `<tr data-status="${esc(item.status)}" data-search="${esc((item.bookingNumber + ' ' + item.serviceName + ' ' + item.customerName + ' ' + item.customerEmail).toLowerCase())}"><td><strong>${esc(item.serviceName)}</strong><br>${fmtDate(item.startAt || item.bookingDate)} ${esc(item.bookingTime || '')}<br><small>${esc(item.bookingNumber || item.id)}</small></td><td>${esc(item.customerName)}<br><small>${esc(item.customerEmail || '')}</small><br><small>${esc(item.customerPhone || '')}</small></td><td>${esc(item.location || 'Location not set')}<br>${esc(item.notes || 'No notes')}</td><td>${badge(item.status)}</td><td><div class="row-actions">${item.status === 'Pending' ? `<button class="btn small" data-action="Confirmed" data-id="${esc(item.id)}">Confirm</button><button class="btn small danger" data-action="Rejected" data-id="${esc(item.id)}">Decline</button>` : item.status === 'Confirmed' ? `<button class="btn small secondary" data-action="Completed" data-id="${esc(item.id)}">Mark complete</button>` : ''}<a class="btn small secondary" href="coordinator-messages.html?customer=${encodeURIComponent(item.customerId)}&booking=${encodeURIComponent(item.id)}">Message</a><button class="btn small secondary" data-details="${esc(item.id)}">Details</button></div></td></tr>`).join('')}</tbody></table></div>${rows.length ? `<p id="bookingEmpty" class="muted hidden">No bookings match this search or status.</p>` : empty('No customer bookings yet.')}</section><section class="panel hidden" id="bookingDetails"></section>`;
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
      if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
      const parsed = new Date(raw);
      return Number.isNaN(parsed.getTime()) ? '' : `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    };
    const bookings = ownBookings().filter(item => !['Rejected', 'Cancelled'].includes(item.status));
    const dayBookings = bookings.filter(item => bookingDate(item) === selected).sort((a, b) => String(a.bookingTime || '').localeCompare(String(b.bookingTime || '')));
    const settings = latestAvailability(M().read('eventCoordinatorAvailability').filter(row => ownsAvailability(row, current().id)));
    const dayOff = (settings?.blockedDates || []).some(item => String(item.date || item) === selected);
    const busyTimes = (settings?.blockedSlots || []).filter(item => item.date === selected).sort((a,b) => a.start.localeCompare(b.start));
    const first = new Date(year, monthIndex, 1).getDay();
    const cells = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(year, monthIndex, index - first + 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const count = bookings.filter(item => bookingDate(item) === key).length;
      const blocked = (settings?.blockedDates || []).some(item => String(item.date || item) === key), busy = (settings?.blockedSlots || []).some(item => item.date === key);
      return `<div class="${date.getMonth() !== monthIndex ? 'outside-month' : ''} ${key === selected ? 'selected-day' : ''} ${count ? 'has-booking' : ''} ${blocked ? 'is-day-off' : busy ? 'has-busy-time' : ''}"><a href="coordinator-calendar.html?month=${encodeURIComponent(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)}&day=${encodeURIComponent(key)}" aria-label="${esc(fmtDate(key))}${count ? `, ${count} bookings` : ''}${blocked ? ', day off' : busy ? ', busy hours' : ''}">${date.getDate()}</a></div>`;
    }).join('');
    const adjacent = offset => { const date = new Date(year, monthIndex + offset, 1); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; };
    return `<div class="calendar-layout"><section class="panel"><div class="calendar-controls"><a href="coordinator-calendar.html?month=${adjacent(-1)}" aria-label="Previous month">←</a><h2>${esc(month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }))}</h2><a href="coordinator-calendar.html?month=${adjacent(1)}" aria-label="Next month">→</a></div><div class="calendar-key"><span>● Booking</span><span>● Day off</span><span>● Busy hours</span></div><div class="calendar-grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => `<div class="calendar-weekday">${day}</div>`).join('')}${cells}</div></section><section class="panel"><div class="panel-head"><div><h2>${esc(fmtDate(selected))}</h2><p class="muted">${dayBookings.length} booking${dayBookings.length === 1 ? '' : 's'} · ${dayOff ? 'Day off' : busyTimes.length ? `${busyTimes.length} busy time${busyTimes.length === 1 ? '' : 's'}` : 'No manual blocks'}</p></div></div><div class="calendar-agenda">${dayOff ? '<article class="calendar-agenda-item calendar-block"><strong>Day off</strong><small>Unavailable for customer requests all day.</small></article>' : ''}${busyTimes.map(slot => `<article class="calendar-agenda-item calendar-block"><strong>Busy · ${esc(slot.start)}–${esc(slot.end)}</strong><small>Customers cannot request this time.</small></article>`).join('')}${dayBookings.length ? dayBookings.map(item => `<article class="calendar-agenda-item"><strong>${esc(item.serviceName || 'Event booking')}</strong><small>${esc(item.bookingTime || '')} · ${esc(item.customerName || 'Customer')}</small><small>${badge(item.status)} · ${esc(item.location || 'Location not set')}</small><a class="text-link" href="coordinator-bookings.html">View booking →</a></article>`).join('') : !dayOff && !busyTimes.length ? empty('No bookings or blocked times for this date.') : ''}</div><div class="calendar-quick-actions"><button type="button" class="btn secondary" id="toggleDayOff" data-day="${selected}" data-blocked="${dayOff}">${dayOff ? 'Remove day off' : 'Mark this day off'}</button><a class="btn secondary" href="coordinator-services.html#availability">Set busy hours</a></div><p id="calendarFeedback" class="form-error" role="status"></p></section></div>`;
  }
  function bindCalendar() {
    $('#toggleDayOff')?.addEventListener('click', event => {
      const date = event.currentTarget.dataset.day, today = new Date(), todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      if (date < todayKey) { $('#calendarFeedback').textContent = 'Past dates cannot be changed.'; return; }
      const records = M().read('eventCoordinatorAvailability'), matches = records.filter(row => ownsAvailability(row, current().id));
      
      const record = latestAvailability(matches) || { id: A().id('availability'), providerId: current().providerId || current().id, coordinatorId: current().id, weeklySchedule: [], blockedDates: [], blockedSlots: [], acceptBookings: false };
      const dates = (record.blockedDates || []).map(item => String(item.date || item));
      record.blockedDates = (dates.includes(date) ? dates.filter(item => item !== date) : [...dates, date]).map(item => ({ date: item }));
      if (record.blockedDates.some(item => item.date === date)) record.blockedSlots = (record.blockedSlots || []).filter(item => item.date !== date);
      record.updatedAt = A().now();
      if (matches.length) records[records.indexOf(latestAvailability(matches))] = record; else records.push(record);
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
    const customer = A().users().find(user => String(user.id) === String(selected) && user.role === 'Customer'), thread = groups.get(selected) || [];
    const attachmentMarkup = attachment => {
      if (!attachment || typeof attachment !== 'object' || typeof attachment.dataUrl !== 'string' || !/^data:(image\/(png|jpeg|webp|gif)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation)|vnd\.ms-(excel|powerpoint))|text\/(plain|csv));base64,/i.test(attachment.dataUrl)) return '';
      const filename = esc(attachment.name || 'Attachment'), isImage = String(attachment.type || '').startsWith('image/');
      return `<a class="message-attachment" href="${esc(attachment.dataUrl)}" download="${filename}">${isImage ? `<img src="${esc(attachment.dataUrl)}" alt="${filename}" loading="lazy">` : '<i class="fa-regular fa-file-lines" aria-hidden="true"></i>'}<span>${filename}</span><i class="fa-solid fa-download" aria-hidden="true"></i></a>`;
    };
    const zoomUrl = value => { try { const url = new URL(String(value || '').trim()); return url.protocol === 'https:' && (url.hostname === 'zoom.us' || url.hostname.endsWith('.zoom.us')) ? url.href : ''; } catch { return ''; } };
    const zoomMarkup = meeting => { const url = zoomUrl(meeting?.url); return url ? '<div class="zoom-meeting-card"><span class="zoom-meeting-icon"><i class="fa-solid fa-video" aria-hidden="true"></i></span><div><strong>Zoom meeting</strong><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Join Zoom meeting <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div></div>' : ''; };
    const customerAvatar = customer.profileImage ? `<img src="${safeImage(customer.profileImage)}" alt="${esc(customer.name || 'Customer')}" loading="lazy">` : esc((customer.name || 'C').trim().slice(0, 1).toUpperCase());
    const preview = message => message?.body || message?.attachment?.name || '';
    return `<section class="panel"><div class="panel-head chat-page-head"><h2>Customer conversations</h2><div class="conversation-tools"><input id="conversationSearch" class="toolbar-search" type="search" placeholder="Search conversations…" aria-label="Search conversations"><select id="conversationFilter" aria-label="Filter conversations"><option value="all">All conversations</option><option value="unread">Unread</option><option value="bookings">With bookings</option></select></div></div>${selected && customer ? `<div class="chat-layout"><aside class="chat-list" id="conversationList" aria-label="Conversation list">${[...groups.entries()].map(([id, list]) => { const person = A().users().find(user => String(user.id) === id && user.role === 'Customer'); if (!person) return ''; const avatar = person.profileImage ? `<img src="${safeImage(person.profileImage)}" alt="" loading="lazy">` : esc((person.name || 'C').trim().slice(0,1).toUpperCase()); const unread = list.some(message => String(message.senderId) !== String(ownerId) && !message.readByCoordinator); const hasBooking = ownBookings().some(item => String(item.customerId) === id); return `<a class="chat-person ${id === selected ? 'active' : ''}" data-search="${esc((person.name + ' ' + preview(list.at(-1))).toLowerCase())}" data-unread="${unread}" data-booking="${hasBooking}" href="coordinator-messages.html?customer=${encodeURIComponent(id)}"><span class="chat-avatar">${avatar}</span><span class="chat-person-copy"><strong>${esc(person.name || 'Customer')}</strong><small>${esc(preview(list.at(-1)))}</small><small>${fmtDateTime(list.at(-1)?.createdAt)}</small></span></a>`; }).join('')}</aside><div class="chat-window"><div class="chat-thread-head"><span class="chat-avatar">${customerAvatar}</span><div><strong>${esc(customer.name || 'Customer')}</strong><small class="muted">Customer conversation${booking ? ` · ${esc(booking.bookingNumber || 'Booking request')}` : ''}</small></div><div class="chat-thread-actions"><button class="chat-zoom-trigger" type="button" id="zoomMeetingTrigger" aria-label="Share a Zoom meeting" title="Share a Zoom meeting"><i class="fa-solid fa-video" aria-hidden="true"></i></button><div class="chat-more-wrap"><button class="chat-more-trigger" type="button" id="chatMoreTrigger" aria-label="More conversation options" title="More options" aria-haspopup="true" aria-expanded="false" aria-controls="chatMoreMenu"><i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i></button><div class="chat-more-menu hidden" id="chatMoreMenu"><a href="coordinator-bookings.html"><i class="fa-regular fa-calendar-check" aria-hidden="true"></i> Bookings</a></div></div></div></div><div class="chat-messages" aria-live="polite">${thread.map(message => `<div class="message-row ${String(message.senderId) === String(ownerId) ? 'mine' : 'theirs'}">${String(message.senderId) === String(ownerId) ? '' : `<span class="chat-avatar message-avatar">${customerAvatar}</span>`}<div class="bubble ${String(message.senderId) === String(ownerId) ? 'mine' : ''}" dir="auto">${message.body ? esc(message.body) : ''}${attachmentMarkup(message.attachment)}${zoomMarkup(message.zoomMeeting)}<small>${fmtDateTime(message.createdAt)}</small></div></div>`).join('') || `<p class="muted">Start the conversation about booking ${esc(booking?.bookingNumber || '')}.</p>`}</div><form class="chat-compose" id="replyForm" data-customer-id="${esc(selected)}"><label class="chat-attach" for="messageAttachment" title="Attach a photo or file" aria-label="Attach a photo or file"><i class="fa-solid fa-paperclip" aria-hidden="true"></i></label><input id="messageAttachment" name="attachment" type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"><input name="body" maxlength="2000" autocomplete="off" placeholder="Write a reply…" aria-label="Write a reply"><span class="chat-file-name" id="chatFileName" aria-live="polite"></span><button class="btn" type="submit">Send</button></form><dialog class="zoom-meeting-dialog" id="zoomMeetingDialog" aria-labelledby="zoomMeetingTitle"><form id="zoomMeetingForm"><button class="zoom-dialog-close" type="button" id="closeZoomDialog" aria-label="Close">×</button><span class="zoom-dialog-icon"><i class="fa-solid fa-video" aria-hidden="true"></i></span><h2 id="zoomMeetingTitle">Share a Zoom meeting</h2><p>Paste the Zoom invitation link so your customer can join.</p><label for="zoomMeetingUrl">Zoom meeting link</label><input id="zoomMeetingUrl" name="zoomUrl" type="url" placeholder="https://zoom.us/j/..." required autocomplete="url"><p class="zoom-dialog-error" id="zoomMeetingError" role="alert"></p><div class="zoom-dialog-actions"><button class="btn secondary" type="button" id="cancelZoomDialog">Cancel</button><button class="btn" type="submit">Send invite</button></div></form></dialog></div></div>` : groups.size ? `<div class="empty">${empty('Choose a conversation from the customer list.')}<div class="chat-list" id="conversationList">${[...groups.entries()].map(([id, list]) => { const person = A().users().find(user => String(user.id) === id && user.role === 'Customer'); if (!person) return ''; const unread = list.some(message => String(message.senderId) !== String(ownerId) && !message.readByCoordinator); const hasBooking = ownBookings().some(item => String(item.customerId) === id); return `<a class="chat-person" data-search="${esc((person.name + ' ' + preview(list.at(-1))).toLowerCase())}" data-unread="${unread}" data-booking="${hasBooking}" href="coordinator-messages.html?customer=${encodeURIComponent(id)}">${esc(person.name || 'Customer')}</a>`; }).join('')}</div></div>` : empty('No customer conversations yet. Open a customer conversation from a booking to get started.')}</section>`;
  }
  function reviewsPage() {
    const rows = reviewRows(), average = rows.length ? (rows.reduce((sum, item) => sum + Number(item.rating || 0), 0) / rows.length).toFixed(1) : '—';
    return `<section class="panel"><div class="panel-head"><div><h2>Customer reviews</h2><p class="muted">Only approved reviews tied to a completed booking for your account are shown. Ratings cannot be changed here.</p></div><div class="review-summary"><strong>${average}</strong><span> / 5 · ${rows.length} reviews</span></div></div><div class="toolbar"><input id="reviewSearch" type="search" placeholder="Search feedback or service…"><select id="reviewFilter"><option value="All">All ratings</option>${[5, 4, 3, 2, 1].map(star => `<option value="${star}">${star} stars</option>`).join('')}</select></div><div id="reviewList" class="review-list">${rows.map(review => { const booking = ownBookings().find(item => String(item.id) === String(review.bookingId)); return `<article class="review-card" data-rating="${Number(review.rating) || 0}" data-search="${esc((review.customerName + ' ' + review.targetName + ' ' + review.comment).toLowerCase())}"><div class="review-card-head"><div><strong>${esc(review.customerName || 'Customer')}</strong><small>${fmtDate(review.createdAt)}</small></div><span class="rating">${'★'.repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}${'☆'.repeat(5 - Math.max(0, Math.min(5, Number(review.rating) || 0)))}</span></div><p>${esc(review.comment || '')}</p><footer><span>Service: ${esc(review.targetName || booking?.serviceName || 'Service')}</span><span>Booking: ${esc(booking?.bookingNumber || booking?.id || '—')}</span></footer></article>`; }).join('') || empty('No approved reviews for completed bookings yet.')}</div><p id="reviewEmpty" class="muted hidden">No reviews match this filter.</p></section>`;
  }
  function notificationHref(item) {
    const type = String(item.type || '').toUpperCase(), id = item.relatedEntityId || item.referenceId || '';
    if (type.includes('BOOK') || type.includes('CANCEL')) return 'coordinator-bookings.html' + (id ? '?booking=' + encodeURIComponent(id) : '');
    if (type.includes('MESSAGE')) { const message = messageRows().find(row => String(row.id) === String(id) && String(row.coordinatorId) === String(current().id)); return 'coordinator-messages.html' + (message ? '?customer=' + encodeURIComponent(message.customerId) : ''); }
    if (type.includes('REVIEW')) return 'coordinator-reviews.html';
    if (type.includes('SUBSCRIPTION')) return 'coordinator-subscription.html';
    return 'coordinator-dashboard.html';
  }
  function notificationsPage() {
    const rows = ownNotifications().slice().sort((a, b) => Date.parse(b.timestamp || b.createdAt) - Date.parse(a.timestamp || a.createdAt));
    return `<section class="panel"><div class="panel-head"><div><h2>Notifications</h2><p class="muted">Booking and account updates sent to your coordinator account.</p></div><button id="markAllRead" class="btn secondary" ${rows.some(item => !item.read) ? '' : 'disabled'}>Mark all as read</button></div><div class="notification-list">${rows.map(item => `<article class="notification-item ${item.read ? '' : 'unread'}"><div><strong>${esc(item.title || item.type || 'Update')}</strong><p dir="auto">${esc(item.message || '')}</p><small>${fmtDateTime(item.timestamp || item.createdAt)}</small></div><div class="row-actions"><a class="btn small secondary" data-notification-link="${esc(item.id)}" href="${notificationHref(item)}">Open</a>${item.read ? '' : `<button class="btn small" data-read="${esc(item.id)}">Mark read</button>`}</div></article>`).join('') || empty('No notifications yet.')}</div></section>`;
  }
  function subscriptionPage() {
    const history = M().subscriptions().filter(item => String(item.ownerId || item.shopOwnerId || item.customerId) === String(current().id)).sort((a, b) => Date.parse(b.startDate || b.createdAt) - Date.parse(a.startDate || a.createdAt));
    let allPlans = []; try { allPlans = A().plans().filter(plan => plan.audience === 'EventCoordinator' && plan.status !== 'Inactive'); } catch (_) {}
    return `<section class="panel"><div class="panel-head"><div><h2>Subscription status</h2><p class="muted">Subscription details shown here come from the shared EventBox subscription records.</p></div></div>${history.length ? `<div class="table-wrap"><table><thead><tr><th>Plan</th><th>Status</th><th>Start date</th><th>Renewal / expiry</th><th>Amount</th></tr></thead><tbody>${history.map(item => `<tr><td>${esc(item.planName || item.plan || item.planId || 'Not specified')}</td><td>${badge(item.status)}</td><td>${fmtDate(item.startDate)}</td><td>${fmtDate(item.renewalDate || item.endDate)}</td><td>${item.amount == null ? '—' : cash(item.amount)}</td></tr>`).join('')}</tbody></table></div>` : empty('No coordinator subscription record exists for this account.')}</section><section class="panel"><h2>Available plans</h2>${allPlans.length ? `<div class="plan-list">${allPlans.map(plan => `<article class="plan-card"><h3>${esc(plan.name)}</h3><strong>${cash(plan.price)}</strong><p>${esc((plan.benefits || []).join(' · '))}</p></article>`).join('')}</div>` : `<p class="muted">Coordinator plans are not configured in the current subscription system. The existing plans and SQL schema support Customers and Shop Owners only; renewal and payment are unavailable for coordinators until backend and plan-audience support is added.</p>`}</section><section class="panel"><h2>Subscription history</h2>${history.length ? `<p class="muted">${history.length} subscription record(s) found for this account.</p>` : empty('No subscription history is available.')}</section>`;
  }
  function profilePage() {
    const user = current();
    const media = Array.isArray(user.portfolio) ? user.portfolio : [];
    return `<section class="panel"><div class="panel-head"><div><h2>Public business profile & portfolio</h2><p class="muted">Changes are saved to your existing coordinator account and shown on your customer profile.</p></div></div><form id="profileForm"><div class="form-grid"><div class="field"><label>Your name *</label><input name="name" value="${esc(user.name)}" required maxlength="100"></div><div class="field"><label>Business name *</label><input name="businessName" value="${esc(user.businessName)}" required maxlength="120"></div><div class="field"><label>Phone *</label><input name="phone" value="${esc(user.phone)}" required maxlength="25"></div><div class="field"><label>City *</label><input name="city" value="${esc(user.city)}" required maxlength="80"></div><div class="field"><label>Specialization</label><input name="specialization" value="${esc(user.specialization || '')}" maxlength="120" placeholder="Photography, event planning, handmade activities"></div><div class="field"><label>Experience</label><input name="experience" value="${esc(user.experience || '')}" maxlength="120" placeholder="Describe your experience"></div><div class="field span-2"><label>Profile photo</label><input name="profileImageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif"><input name="profileImage" type="hidden" value="${esc(user.profileImage || '')}"></div><div class="field span-2"><label>Cover photo</label><input name="coverImageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif"><input name="coverImage" type="hidden" value="${esc(user.coverImage || '')}"></div><div class="field span-2"><label>Portfolio photos</label><input name="portfolioFiles" type="file" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" multiple><small class="muted">Images up to 1 MB each; videos up to 8 MB each. Existing items are retained unless removed below.</small><div class="portfolio-manage">${media.map((item,i)=>`<label><input type="checkbox" name="removeMedia" value="${i}"> Remove ${item.kind === 'video' ? 'video' : 'photo'} ${i+1}</label>`).join('') || '<span>No portfolio items yet.</span>'}</div></div><div class="field"><label>Website</label><input name="website" type="url" value="${esc(user.website || '')}" placeholder="https://..."></div><div class="field"><label>Service areas</label><input name="serviceAreas" value="${esc(user.serviceAreas || '')}"></div><div class="field"><label>Event types</label><input name="eventTypes" value="${esc(user.eventTypes || '')}"></div><div class="field span-2"><label>Business description *</label><textarea name="description" required minlength="30" maxlength="500">${esc(user.description || '')}</textarea></div></div><p id="profileError" class="form-error" role="alert"></p><p id="profileFeedback" class="feedback hidden" role="status">Profile saved.</p><button class="btn" type="submit">Save profile</button></form></section><section class="panel"><h2>Listing approval</h2><p class="muted">Your public profile is visible to Customers while your account is approved and active.</p>${badge(user.accountApprovalStatus)}</section>`;
  }
  function bindServices() {
    const form = $('#serviceForm'), cancel = $('#cancelEdit'), dialog = $('#serviceDialog');
    const dialogTitle = $('#serviceDialogTitle'), submitButton = form.querySelector('button[type="submit"]');
    const resetServiceForm = () => {
      form.reset(); form.dataset.currentImage = ''; form.elements.id.value = '';
      dialogTitle.textContent = 'Add a service'; submitButton.textContent = 'Save service';
      cancel.classList.add('hidden'); $('#serviceError').textContent = ''; $('#serviceFeedback').classList.add('hidden');
    };
    $('#openServiceDialog').addEventListener('click', () => { resetServiceForm(); dialog.showModal(); form.elements.name.focus(); });
    $('#closeServiceDialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', resetServiceForm);
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    form.addEventListener('submit', async event => { event.preventDefault(); const values = Object.fromEntries(new FormData(form)); const id = values.id; delete values.id; const file = form.elements.imageFile.files[0]; delete values.imageFile; values.priceType = 'Custom'; if (!id) values.price = 0; values.duration = Number(values.duration) || 1; values.durationUnit = 'hours'; values.maxBookings = Math.max(1, Number(values.maxBookings) || 1); values.status = 'Active';
      if (file) { if (!file.type.startsWith('image/') || file.size > 1024 * 1024) { $('#serviceError').textContent = 'Choose an image under 1 MB.'; return; } values.image = await new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => resolve(''); reader.readAsDataURL(file); }); if (!values.image) { $('#serviceError').textContent = 'The image could not be read.'; return; } } else if (id && !values.image) values.image = form.dataset.currentImage || '';
      try { M().saveService(id || null, values, 'eventCoordinatorServices'); dialog.close(); setTimeout(() => location.reload(), 150); } catch (error) { $('#serviceError').textContent = error.message; }
    });
    $('#pageContent').addEventListener('click', event => { const edit = event.target.closest('[data-edit]'), archive = event.target.closest('[data-archive]'), toggle = event.target.closest('[data-toggle]');
      if (edit) { const item = ownServices().find(row => String(row.id) === String(edit.dataset.edit)); if (!item) return; resetServiceForm(); for (const [key, value] of Object.entries(item)) { const field = form.elements.namedItem(key); if (field && ['string', 'number'].includes(typeof value)) field.value = key === 'image' && String(value).startsWith('data:') ? '' : value; } form.dataset.currentImage = item.image || ''; form.elements.namedItem('id').value = item.id; dialogTitle.textContent = 'Edit service'; submitButton.textContent = 'Save changes'; cancel.classList.remove('hidden'); dialog.showModal(); form.elements.name.focus(); }
      if (toggle) { try { M().saveService(toggle.dataset.toggle, { status: toggle.dataset.next }, 'eventCoordinatorServices'); location.reload(); } catch (error) { alert(error.message); } }
      if (archive && confirm('Delete this service from your active listings? Existing booking records will be preserved.')) { try { M().saveService(archive.dataset.archive, { status: 'Archived' }, 'eventCoordinatorServices'); location.reload(); } catch (error) { alert(error.message); } }
    });
    cancel.addEventListener('click', () => dialog.close());
    const filterServices = () => { const query = $('#serviceSearch').value.trim().toLowerCase(), status = $('#serviceFilter').value; let shown = 0; document.querySelectorAll('.service-row').forEach(row => { const visible = row.dataset.name.includes(query) && (status === 'All' || row.dataset.status === status); row.hidden = !visible; if (visible) shown++; }); $('#serviceEmpty').classList.toggle('hidden', shown !== 0 || !rowsHaveServices()); };
    const rowsHaveServices = () => document.querySelectorAll('.service-row').length > 0;
    $('#serviceSearch').addEventListener('input', filterServices); $('#serviceFilter').addEventListener('change', filterServices);
    const availability = $('#availabilityForm'); bindAvailabilityEditor(availability); availability?.addEventListener('submit', event => { event.preventDefault(); const data = new FormData(availability), id = current().id, records = M().read('eventCoordinatorAvailability'), matches = records.filter(row => ownsAvailability(row, id)); 
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], weeklySchedule = days.map(day => ({ day, enabled: data.has('enabled_' + day), start: data.get('start_' + day), end: data.get('end_' + day) }));
      if (weeklySchedule.every(day => !day.enabled)) { $('#availabilityFeedback').textContent = 'Enable at least one day to accept booking requests.'; return; }
      if (weeklySchedule.some(day => day.enabled && (!day.start || !day.end || day.start >= day.end))) { $('#availabilityFeedback').textContent = 'Each enabled day needs a valid start time before its end time.'; return; }
      const blockedDates = String(data.get('blockedDates') || '').split(',').map(value => value.trim()).filter(Boolean), validDate = value => { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const date = new Date(value + 'T00:00:00Z'); return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value; };
      if (blockedDates.some(value => !validDate(value)) || new Set(blockedDates).size !== blockedDates.length) { $('#availabilityFeedback').textContent = 'Enter unique valid dates as YYYY-MM-DD.'; return; }
      let blockedSlots; try { blockedSlots = JSON.parse(String(data.get('blockedSlots') || '[]')); } catch (_) { blockedSlots = null; }
      if (!Array.isArray(blockedSlots) || blockedSlots.some(slot => !validDate(slot.date) || !/^\d{2}:\d{2}$/.test(slot.start) || !/^\d{2}:\d{2}$/.test(slot.end) || slot.start >= slot.end || blockedDates.includes(slot.date))) { $('#availabilityFeedback').textContent = 'Review busy hours and days off before saving.'; return; }
      const item = { ...(latestAvailability(matches) || {}), id: latestAvailability(matches)?.id || A().id('availability'), providerId: current().providerId || id, coordinatorId: id, weeklySchedule, blockedDates: blockedDates.map(date => ({ date })), blockedSlots, acceptBookings: data.has('acceptBookings'), updatedAt: A().now() }; if (matches.length) records[records.indexOf(latestAvailability(matches))] = item; else records.push(item); if (A().write('eventCoordinatorAvailability', records)) { A().broadcast?.('eventCoordinatorAvailability'); $('#availabilityFeedback').textContent = 'Availability saved. Customers will see blocked times as unavailable.'; $('#availabilityFeedback').className = 'feedback'; } else $('#availabilityFeedback').textContent = 'Availability could not be saved.';
    });
  }
  function bindBookings() {
    const body = $('#bookingRows'), filterRows = () => { const status = $('#bookingFilter').value, query = $('#bookingSearch').value.trim().toLowerCase(); let shown = 0; body.querySelectorAll('tr').forEach(row => { const visible = (status === 'All' || row.dataset.status === status) && row.dataset.search.includes(query); row.hidden = !visible; if (visible) shown++; }); $('#bookingEmpty')?.classList.toggle('hidden', shown !== 0 || body.querySelectorAll('tr').length === 0); };
    $('#bookingFilter').addEventListener('change', filterRows); $('#bookingSearch').addEventListener('input', filterRows);
    body.addEventListener('click', event => { const button = event.target.closest('[data-action], [data-details]'); if (!button) return; if (button.dataset.details) { const item = ownBookings().find(row => String(row.id) === String(button.dataset.details)); if (!item) return; const box = $('#bookingDetails'); box.innerHTML = `<div class="panel-head"><h2>Booking details</h2><button class="btn small secondary" data-close-details>Close</button></div><p><strong>${esc(item.serviceName)}</strong> · ${badge(item.status)}</p><p>Customer: ${esc(item.customerName)} · ${esc(item.customerEmail || '')} · ${esc(item.customerPhone || '')}</p><p>Date: ${fmtDateTime(item.startAt || item.bookingDate + 'T' + (item.bookingTime || '00:00'))}</p><p>Location: ${esc(item.location || 'Not provided')}</p><p>Customer notes: ${esc(item.notes || 'None')}</p><p>Booking reference: ${esc(item.bookingNumber || item.id)}</p>`; box.classList.remove('hidden'); box.scrollIntoView({ behavior: 'smooth' }); return; }
      const status = button.dataset.action; let reason = ''; if (!confirm(status === 'Confirmed' ? 'Confirm this booking request?' : status === 'Rejected' ? 'Decline this booking request?' : 'Mark this booking complete?')) return; if (status === 'Rejected') { reason = prompt('Reason for declining this request:') || ''; if (!reason.trim()) { alert('A reason is required to decline a request.'); return; } } const result = A().updateBooking(button.dataset.id, status, reason); if (!result.ok) { alert(result.message); return; } location.reload();
    });
    $('#pageContent').addEventListener('click', event => { if (event.target.closest('[data-close-details]')) $('#bookingDetails').classList.add('hidden'); });
    const requestedStatus = new URLSearchParams(location.search).get('status'); if (['Pending', 'Confirmed', 'Rejected', 'Completed', 'Cancelled'].includes(requestedStatus)) { $('#bookingFilter').value = requestedStatus; filterRows(); }
    const requestedBooking = new URLSearchParams(location.search).get('booking');
    const detailsButton = [...body.querySelectorAll('[data-details]')].find(button => String(button.dataset.details) === String(requestedBooking));
    detailsButton?.click();
  }
  function bindMessages() {
    const search = $('#conversationSearch'), filter = $('#conversationFilter');
    const filterConversations = () => {
      const query = (search?.value || '').trim().toLowerCase(), mode = filter?.value || 'all';
      document.querySelectorAll('#conversationList .chat-person').forEach(row => {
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
    const fileInput = form.elements.attachment;
    fileInput.addEventListener('change', () => { $('#chatFileName').textContent = fileInput.files[0]?.name || ''; });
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
  function bindNotifications() { $('#markAllRead').addEventListener('click', () => { ownNotifications().filter(item => !item.read).forEach(item => A().markNotificationRead(item.id)); A().broadcast?.(A().KEYS.notifications); location.reload(); }); $('#pageContent').addEventListener('click', event => { const mark = event.target.closest('[data-read]'), link = event.target.closest('[data-notification-link]'); if (mark) { A().markNotificationRead(mark.dataset.read); A().broadcast?.(A().KEYS.notifications); location.reload(); } else if (link) { const item = ownNotifications().find(row => String(row.id) === String(link.dataset.notificationLink)); if (item && !item.read) A().markNotificationRead(item.id); } }); }
  function bindProfile() {
    const form = $('#profileForm'), fileInput = form.elements.profileImageFile;
    const readFile = f => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('A selected file could not be read.')); reader.readAsDataURL(f); });
    form.addEventListener('submit', async event => {
      event.preventDefault();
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
        M().saveCoordinatorProfile(values);
        const updated=current();
        $('#profileError').textContent = '';
        $('#profileFeedback').textContent = 'Profile and portfolio saved to your account.';
        $('#profileFeedback').classList.remove('hidden');
      } catch (error) { $('#profileError').textContent = error.message; }
    });
  }
  const pages = { dashboard, services: servicesPage, bookings: bookingsPage, calendar: calendarPage, messages: messagesPage, reviews: reviewsPage, notifications: notificationsPage, subscription: subscriptionPage, profile: profilePage };
  function render(page) { const user = A().requireRole('EventCoordinator'); if (!user) return; if (!pages[page]) page = 'dashboard'; $('#coordinatorApp').innerHTML = shell(page, user); $('#pageContent').innerHTML = pages[page](); if (page === 'services') bindServices(); if (page === 'bookings') bindBookings(); if (page === 'calendar') bindCalendar(); if (page === 'messages') bindMessages(); if (page === 'reviews') bindReviews(); if (page === 'notifications') bindNotifications(); if (page === 'profile') bindProfile(); $('#logoutBtn').addEventListener('click', () => { A().logout(); location.href = 'coordinator-login.html'; }); if (page === 'services' && location.hash === '#availability') setTimeout(() => $('#availability')?.scrollIntoView(), 0); }
  window.addEventListener('storage', event => { if (['eb.coordinatorMessages', 'eb.bookings', 'eventCoordinatorServices', 'eventCoordinatorAvailability', 'reviews', A().KEYS.notifications].includes(event.key)) location.reload(); });
  window.addEventListener('eventbox:data-changed', event => { if (['eb.coordinatorMessages', 'eb.bookings', 'eventCoordinatorServices', 'reviews', A().KEYS.notifications].includes(event.detail)) location.reload(); });
  document.addEventListener('DOMContentLoaded', () => { const page = document.body.dataset.page, app = $('#coordinatorApp'); if (page === 'register' || page === 'login') return authPage(app, page === 'register'); if (page === 'pending') return renderPending(); render(page); });
})();
