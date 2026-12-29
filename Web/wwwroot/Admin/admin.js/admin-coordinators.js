document.addEventListener('DOMContentLoaded', () => {
  const admin = window.EventBoxAuth?.requireRole('Admin');
  if (!admin) return;

  const $ = id => document.getElementById(id);
  const host = $('coordinatorRows'), search = $('coordinatorSearch'), filter = $('statusFilter');
  const feedback = $('coordinatorFeedback'), modal = $('applicationModal');
  const dialog = modal.querySelector('.application-dialog'), modalBody = $('applicationModalBody');
  const pageSize = 5;
  let page = 1, activeApplicationId = null, returnFocus = null;
  // Each number at the top opens the applications it counts.
  const statCards = ['All', 'Pending', 'Approved', 'Rejected'].map((status, index) => [document.querySelectorAll('.coordinator-stat')[index], status]).filter(([stat]) => stat);
  statCards.forEach(([stat, status]) => {
    const show = () => { search.value = ''; filter.value = status; page = 1; render(); document.querySelector('.coordinator-panel')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
    stat.setAttribute('role', 'button'); stat.tabIndex = 0;
    stat.addEventListener('click', show);
    stat.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(); } });
  });
  // The whole application card opens its details; its button stays the keyboard way in.
  host.addEventListener('click', event => {
    if (event.target.closest('a,button') || String(window.getSelection?.() || '')) return;
    event.target.closest('.application-card')?.querySelector('[data-view-details]')?.click();
  });
  const requestedStatus = new URLSearchParams(location.search).get('status');
  if (['Pending', 'Approved', 'Rejected'].includes(requestedStatus)) filter.value = requestedStatus;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const statusOf = user => ['Pending', 'Approved', 'Rejected'].includes(user.accountApprovalStatus) ? user.accountApprovalStatus : 'Pending';
  const submittedAt = user => user.applicationSubmittedAt || user.createdAt || user.applicationHistory?.find(item => item.type === 'Submitted')?.timestamp || '';
  const formatDate = (value, includeTime = false) => {
    const date = new Date(value);
    if (!value || !Number.isFinite(date.getTime())) return 'Date not provided';
    return new Intl.DateTimeFormat('en-US', includeTime
      ? { month: 'short', day: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { month: 'short', day: '2-digit', year: 'numeric' }).format(date);
  };
  const statusBadge = status => `<span class="status-badge ${esc(String(status).toLowerCase())}"><i class="fa-solid ${status === 'Approved' ? 'fa-check' : status === 'Rejected' ? 'fa-xmark' : 'fa-clock'}" aria-hidden="true"></i>${esc(status)}</span>`;
  const directoryBadge = user => user.listingStatus === 'Hidden' ? '<span class="listing-badge unlisted"><i class="fa-regular fa-eye-slash" aria-hidden="true"></i> Unlisted</span>' : '';
  const applications = () => EventBoxAuth.users()
    .filter(user => user?.role === 'EventCoordinator' && !user.deletedAt && user.accountAccessStatus !== 'Deleted')
    .sort((a, b) => (Date.parse(submittedAt(b)) || 0) - (Date.parse(submittedAt(a)) || 0));

  function safeImage(value) {
    const source = String(value || '').trim();
    if (!source) return '';
    if (/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(source)) return source;
    try { const url = new URL(source, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
    catch (_) { return ''; }
  }

  function filteredApplications(all = applications()) {
    const term = search.value.trim().toLocaleLowerCase();
    return all.filter(user => filter.value === 'All' || statusOf(user) === filter.value)
      .filter(user => [user.businessName, user.name, user.city, user.location, user.email]
        .some(value => String(value || '').toLocaleLowerCase().includes(term)));
  }

  function showMessage(message, kind = 'success') {
    feedback.textContent = message;
    feedback.dataset.kind = kind;
    feedback.hidden = false;
  }

  function card(user) {
    const status = statusOf(user), image = safeImage(user.businessImage || user.shopImage || user.profileImage);
    return `<article class="application-card" dir="auto">
      <div class="application-image">${image ? `<img src="${esc(image)}" alt="${esc(user.businessName || user.name || 'Coordinator business')}" loading="lazy">` : '<span class="image-placeholder" aria-hidden="true"><i class="fa-regular fa-image"></i></span>'}</div>
      <div class="application-main"><div class="application-title-row"><div><h3>${esc(user.businessName || user.name || 'Coordinator application')}</h3><p class="coordinator-name"><i class="fa-regular fa-user" aria-hidden="true"></i>${esc(user.name || 'Name not provided')}</p></div></div>
        <div class="application-meta"><span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>${esc(user.city || user.location || 'Location not provided')}</span><span><i class="fa-regular fa-calendar" aria-hidden="true"></i>Submitted ${esc(formatDate(submittedAt(user)))}</span></div></div>
      <div class="application-card-actions"><div class="application-card-status">${statusBadge(status)}${directoryBadge(user)}</div><button class="view-details-button" type="button" data-view-details="${esc(user.id)}"><i class="fa-regular fa-eye" aria-hidden="true"></i>View Details</button></div>
    </article>`;
  }

  function render() {
    const all = applications(), filtered = filteredApplications(all), totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, totalPages);
    $('totalApplications').textContent = String(all.length);
    $('pendingApplications').textContent = String(all.filter(user => statusOf(user) === 'Pending').length);
    $('approvedApplications').textContent = String(all.filter(user => statusOf(user) === 'Approved').length);
    $('rejectedApplications').textContent = String(all.filter(user => statusOf(user) === 'Rejected').length);
    const start = 0;
    const pageRows = filtered.slice(0, page * pageSize);
    $('applicationCount').textContent = filtered.length
      ? `Showing ${start + 1}–${start + pageRows.length} of ${filtered.length} applications`
      : `Showing 0 of ${filtered.length} applications`;
    host.innerHTML = pageRows.length ? pageRows.map(card).join('')
      : `<div class="coordinator-empty"><i class="fa-regular fa-folder-open" aria-hidden="true"></i><p>${all.length ? 'No coordinator applications match this search or status.' : 'No coordinator applications have been submitted yet.'}</p></div>`;
    host.querySelectorAll('.application-image img').forEach(image => image.addEventListener('error', () => {
      const placeholder = document.createElement('span');
      placeholder.className = 'image-placeholder';
      placeholder.setAttribute('aria-hidden', 'true');
      placeholder.innerHTML = '<i class="fa-regular fa-image"></i>';
      image.replaceWith(placeholder);
    }, { once: true }));
    renderPagination(filtered.length);
  }

  function socialLink(label, value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
      if (!['http:', 'https:'].includes(url.protocol)) return '';
      return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(raw)}</a>`;
    } catch (_) { return ''; }
  }

  function submittedDocuments() {
    return '<div id="coordinatorDocuments" class="document-list" role="status">Loading supporting documents…</div>';
  }
  async function loadDocuments(user) {
    const list=$('coordinatorDocuments');if(!list)return;
    try {
      const response=await fetch('/Admin/api/provider-documents?ownerId='+encodeURIComponent(user.id),{credentials:'same-origin',cache:'no-store'});
      if(!response.ok)throw Error('Supporting documents could not be loaded.');
      const data=await response.json();
      if($('coordinatorDocuments')!==list)return;
      list.replaceChildren();
      if(!data.documents.length){list.textContent='No supporting documents were submitted.';return;}
      for(const item of data.documents){const row=document.createElement('div'),name=document.createElement('strong'),link=document.createElement('a');row.className='document-item';name.textContent=item.name;link.textContent='Download document';link.href='/Admin/api/provider-documents/'+encodeURIComponent(item.id);link.target='_blank';link.rel='noopener noreferrer';row.append(name,link);list.append(row);}
    }catch(error){if($('coordinatorDocuments')!==list)return;list.textContent=error.message+' ';const retry=document.createElement('button');retry.type='button';retry.textContent='Retry';retry.onclick=()=>loadDocuments(user);list.append(retry);}
  }

  function fixHeroImage(user) {
    const img = modalBody.querySelector('.hero-image img');
    if (!img) return;
    img.addEventListener('error', () => { const box = document.createElement('span'); box.className = 'image-placeholder'; const name = document.createElement('span'); name.dir = 'auto'; name.textContent = user.businessName || user.name || ''; const leaf = document.createElement('i'); leaf.className = 'fa-solid fa-leaf'; leaf.setAttribute('aria-hidden', 'true'); box.append(name, leaf); img.replaceWith(box); }, { once: true });
  }

  function detailMarkup(user) {
    const status = statusOf(user), image = safeImage(user.businessImage || user.shopImage || user.profileImage);
    const history = Array.isArray(user.applicationHistory) ? user.applicationHistory : [];
    const socials = [socialLink('Website', user.website), socialLink('Instagram', user.instagram)].filter(Boolean);
    const listingAction = status === 'Approved'
      ? user.listingStatus === 'Hidden'
        ? '<button class="modal-action approve-button" type="button" data-action="list"><i class="fa-solid fa-eye"></i>List Coordinator</button>'
        : '<button class="modal-action danger-button" type="button" data-action="unlist"><i class="fa-regular fa-eye-slash"></i>Unlist Coordinator</button>'
      : status === 'Pending'
        ? '<button class="modal-action approve-button" type="button" data-action="approve"><i class="fa-solid fa-check"></i>Approve &amp; List</button><button class="modal-action danger-button" type="button" data-action="reject"><i class="fa-solid fa-xmark"></i>Reject</button>'
        : '';
    return `<p id="modalDescription" class="sr-only">Coordinator application information and review actions.</p><div class="application-summary" dir="auto"><div><span>Application For</span><strong>Event Coordinator</strong></div><div><span>Business Name</span><strong>${esc(user.businessName||'Not provided')}</strong></div><div><span>Coordinator</span><b><i class="fa-regular fa-user" aria-hidden="true"></i> ${esc(user.name||'Not provided')}</b></div><div><span>Status</span>${statusBadge(status)}</div><div><span>Submitted</span><b><i class="fa-regular fa-calendar" aria-hidden="true"></i> <bdi>${esc(formatDate(submittedAt(user),true))}</bdi></b></div></div>
      <div class="detail-grid coordinator-review-grid"><div class="review-column">
      <section class="detail-section"><h3><i class="fa-solid fa-store" aria-hidden="true"></i> Business Information</h3><dl><div><dt><i class="fa-regular fa-folder" aria-hidden="true"></i> Business Name</dt><dd dir="auto">${esc(user.businessName||'Not provided')}</dd></div><div><dt><i class="fa-solid fa-location-dot" aria-hidden="true"></i> City / Location</dt><dd dir="auto">${esc(user.city||user.location||'Not provided')}</dd></div><div class="detail-wide"><dt><i class="fa-regular fa-file-lines" aria-hidden="true"></i> Business Description</dt><dd class="description-box" dir="auto">${esc(user.description||'No business description was supplied.')}</dd></div>${socials.length?`<div class="detail-wide"><dt>Links</dt><dd class="social-links">${socials.join('')}</dd></div>`:''}</dl></section>
      <section class="detail-section application-info"><h3><i class="fa-regular fa-clipboard" aria-hidden="true"></i> Application Information</h3><dl><div><dt><i class="fa-regular fa-calendar" aria-hidden="true"></i> Application ID</dt><dd><bdi>${esc(user.providerApplicationId||user.id||'Not available')}</bdi></dd></div><div><dt><i class="fa-regular fa-pen-to-square" aria-hidden="true"></i> Directory Status</dt><dd>${user.listingStatus==='Hidden'?'Not Listed':status==='Approved'?'Listed':'Not Listed'}</dd></div>${status==='Rejected'&&user.rejectionReason?`<div class="detail-wide"><dt>Rejection reason</dt><dd class="description-box" dir="auto">${esc(user.rejectionReason)}</dd></div>`:''}</dl>${history.length?`<details class="history-details"><summary>Decision History (${history.length})</summary><ol>${history.slice().reverse().map(entry=>`<li><strong dir="auto">${esc(entry.type||entry.decision||'Update')}</strong><span>${esc(formatDate(entry.timestamp,true))}</span>${entry.reason?`<p dir="auto">${esc(entry.reason)}</p>`:''}</li>`).join('')}</ol></details>`:''}</section></div>
      <div class="review-column"><section class="detail-section"><h3><i class="fa-regular fa-user" aria-hidden="true"></i> Coordinator Information</h3><dl><div><dt><i class="fa-regular fa-user" aria-hidden="true"></i> Full Name</dt><dd dir="auto">${esc(user.name||'Not provided')}</dd></div><div><dt><i class="fa-regular fa-envelope" aria-hidden="true"></i> Email</dt><dd><bdi>${user.email?`<a href="mailto:${esc(user.email)}">${esc(user.email)}</a>`:'Not provided'}</bdi></dd></div><div><dt><i class="fa-solid fa-phone" aria-hidden="true"></i> Phone</dt><dd><bdi>${user.phone?`<a href="tel:${esc(user.phone)}">${esc(user.phone)}</a>`:'Not provided'}</bdi></dd></div></dl></section>
      <section class="detail-section portfolio-section"><h3><i class="fa-regular fa-star" aria-hidden="true"></i> Public Profile &amp; Portfolio</h3><dl><div><dt><i class="fa-regular fa-star" aria-hidden="true"></i> Specialization</dt><dd>${esc(user.specialization||'Not provided')}</dd></div><div><dt><i class="fa-solid fa-award" aria-hidden="true"></i> Experience</dt><dd>${esc(user.experience||'Not provided')}</dd></div><div><dt><i class="fa-regular fa-image" aria-hidden="true"></i> Portfolio</dt><dd class="coordinator-admin-portfolio">${(Array.isArray(user.portfolio)?user.portfolio:[]).map((item,index)=>item.kind==='video'?`<video controls preload="metadata" src="${safeImage(item.src)}" aria-label="Portfolio video ${index+1}"></video>`:`<img loading="lazy" src="${safeImage(item.src)}" alt="${esc(item.name||'Coordinator portfolio photo')}">`).join('')||'No portfolio media submitted.'}</dd></div></dl></section>
      <section class="detail-section"><h3><i class="fa-solid fa-paperclip" aria-hidden="true"></i> Submitted Documents</h3>${submittedDocuments(user)}</section></div></div>
      <section class="coordinator-rejection-editor" id="coordinatorRejectionEditor" aria-labelledby="coordinatorRejectionTitle" hidden><h3 id="coordinatorRejectionTitle">Reject application</h3><label for="coordinatorRejectionReason">Rejection reason <span aria-hidden="true">*</span></label><p id="coordinatorRejectionHelp">Explain the reason clearly. It will be shown to the coordinator.</p><textarea id="coordinatorRejectionReason" rows="3" maxlength="1000" required aria-describedby="coordinatorRejectionHelp coordinatorRejectionError"></textarea><p id="coordinatorRejectionError" class="rejection-field-error" role="alert" hidden></p><div class="rejection-editor-actions"><button class="modal-action danger-button" type="button" data-action="confirm-reject">Confirm rejection</button><button class="modal-action secondary-action" type="button" data-action="cancel-reject">Cancel</button></div></section><div class="modal-feedback" id="modalFeedback" role="status" aria-live="polite" hidden></div><footer class="application-dialog-actions"><button class="modal-action secondary-action" type="button" data-close-modal>Close</button>${listingAction}</footer>`;
  }

  function openDetails(id, trigger) {
    const matches = applications().filter(user => String(user.id) === String(id));
    if (matches.length !== 1) { showMessage('This coordinator application could not be verified. Refresh the page and try again.', 'error'); return; }
    activeApplicationId = matches[0].id;
    if (trigger?.isConnected) returnFocus = trigger;
    else if (!returnFocus?.isConnected) returnFocus = search;
    dialog.querySelector(':scope > .application-dialog-actions')?.remove();
    modalBody.innerHTML = detailMarkup(matches[0]);
    dialog.append(modalBody.querySelector('.application-dialog-actions'));
    fixHeroImage(matches[0]); loadDocuments(matches[0]);
    modal.hidden = false;
    document.body.classList.add('application-modal-open');
    $('closeApplicationModal').focus();
  }

  function closeDetails() {
    modal.hidden = true;
    document.body.classList.remove('application-modal-open');
    activeApplicationId = null;
    if (returnFocus?.isConnected) returnFocus.focus(); else search.focus();
  }

  function modalMessage(message, kind = 'success') {
    const target = $('modalFeedback');
    if (!target) return;
    target.textContent = message;
    target.dataset.kind = kind;
    target.hidden = false;
  }

  function toggleRejectionEditor(open) {
    const editor=$('coordinatorRejectionEditor');if(!editor)return;
    editor.hidden=!open;dialog.querySelector('.application-dialog-actions')?.classList.toggle('rejection-editing',open);
    $('coordinatorRejectionError').hidden=true;$('coordinatorRejectionReason').removeAttribute('aria-invalid');
    if(open){$('modalFeedback').hidden=true;$('coordinatorRejectionReason').focus();}
    else dialog.querySelector('[data-action="reject"]')?.focus();
  }
  function performDecision(action, button, submittedReason = null) {
    const activeAdmin = EventBoxAuth.current();
    if (!activeAdmin || activeAdmin.role !== 'Admin' || activeAdmin.accountAccessStatus !== 'Active' || activeAdmin.deletedAt) {
      modalMessage('An active Admin account is required to change coordinator applications.', 'error');
      return;
    }
    const matches = EventBoxAuth.users().filter(user => String(user?.id) === String(activeApplicationId) && user.role === 'EventCoordinator' && !user.deletedAt && user.accountAccessStatus !== 'Deleted');
    if (matches.length !== 1) { modalMessage('The application identity could not be verified. No change was made.', 'error'); return; }
    const user = matches[0], status = statusOf(user);
    if ((action === 'approve' || action === 'reject') && status !== 'Pending' || action === 'unlist' && (status !== 'Approved' || user.listingStatus === 'Hidden') || action === 'list' && (status !== 'Approved' || user.listingStatus !== 'Hidden')) {
      modalMessage('This application has changed since it was opened. The latest details are shown.', 'info');
      render(); openDetails(user.id, returnFocus); return;
    }

    const names = user.businessName || user.name || 'this coordinator';
    let reason = '';
    if (action === 'approve' && !window.confirm(`Approve ${names} and list this coordinator in the Customer directory?`)) return;
    if (action === 'reject') {
      if(submittedReason===null){toggleRejectionEditor(true);return;}
      reason=String(submittedReason).trim();
      if(!reason||reason.length>1000){const field=$('coordinatorRejectionReason'),error=$('coordinatorRejectionError');error.textContent=!reason?'A rejection reason is required.':'Use no more than 1,000 characters.';error.hidden=false;field.setAttribute('aria-invalid','true');field.focus();return;}
    }
    if (action === 'unlist' && !window.confirm(`Remove ${names} from the Customer directory? The approval will be preserved.`)) return;
    if (action === 'list' && !window.confirm(`List ${names} in the Customer directory again?`)) return;

    button.disabled = true;
    const users = EventBoxAuth.users(), index = users.findIndex(item => String(item.id) === String(user.id) && item.role === 'EventCoordinator');
    if (index < 0) { modalMessage('The application could not be found. No change was made.', 'error'); button.disabled = false; return; }
    const timestamp = EventBoxAuth.now(), prior = users[index];
    if (prior.applicationHistory != null && !Array.isArray(prior.applicationHistory)) { modalMessage('Application history needs review. No change was made.', 'error'); button.disabled = false; return; }
    const history = [...(prior.applicationHistory || [])];
    const eventType = action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : action === 'unlist' ? 'Unlisted' : 'Listed';
    history.push({ type: eventType, timestamp, actorId: activeAdmin.id, reason: reason || null });
    const patch = {
      ...(action === 'approve' ? { accountApprovalStatus: 'Approved', listingStatus: 'Listed', rejectionReason: null, reviewedAt: timestamp, reviewedBy: activeAdmin.id } : {}),
      ...(action === 'reject' ? { accountApprovalStatus: 'Rejected', listingStatus: 'Hidden', rejectionReason: reason, reviewedAt: timestamp, reviewedBy: activeAdmin.id } : {}),
      ...(action === 'unlist' ? { listingStatus: 'Hidden', unlistedAt: timestamp, unlistedBy: activeAdmin.id } : {}),
      ...(action === 'list' ? { listingStatus: 'Listed', listedAt: timestamp, listedBy: activeAdmin.id } : {}),
      applicationHistory: history
    };
    try {
      if (!EventBoxAuth.updateUser(prior.id, patch)) throw new Error('The decision could not be saved. Existing application data was preserved.');
      let notificationSaved = true;
      const notice = action === 'approve'
        ? ['COORDINATOR_APPROVED', 'Coordinator application approved', 'Your profile was approved and is eligible to appear in the Event Box coordinator directory.']
        : action === 'reject'
          ? ['COORDINATOR_REJECTED', 'Coordinator application decision', reason]
          : action === 'unlist'
            ? ['COORDINATOR_UNLISTED', 'Coordinator listing updated', 'Your approved profile was removed from the customer directory.']
            : ['COORDINATOR_LISTED', 'Coordinator listing restored', 'Your approved profile is listed in the customer directory again.'];
      try { notificationSaved = EventBoxAuth.notify(prior.id, 'EventCoordinator', notice[0], notice[1], notice[2], prior.id) !== false; } catch (_) { notificationSaved = false; }
      EventBoxAuth.broadcast?.(EventBoxAuth.KEYS.users);
      window.dispatchEvent(new CustomEvent('eventbox:data-changed', { detail: EventBoxAuth.KEYS.users }));
      const success = action === 'approve' ? 'Application approved and listed.' : action === 'reject' ? 'Application rejected. The reason and decision were saved.' : action === 'unlist' ? 'Coordinator unlisted. Approval and application history were preserved.' : 'Coordinator listed again.';
      render(); openDetails(prior.id, returnFocus);
      modalMessage(notificationSaved ? success : `${success} The coordinator notification could not be saved.`, notificationSaved ? 'success' : 'info');
    } catch (error) {
      modalMessage(error.message || 'The decision could not be saved. Please try again.', 'error');
      button.disabled = false;
    }
  }

  function render() {
    const records = filteredApplications();
    const pages = Math.max(1, Math.ceil(records.length / pageSize));
    page = Math.max(1, Math.min(page, pages));
    const start = 0;
    const visible = records.slice(0, page * pageSize);
    $('totalApplications').textContent = String(applications().length);
    $('pendingApplications').textContent = String(applications().filter(user => statusOf(user) === 'Pending').length);
    $('approvedApplications').textContent = String(applications().filter(user => statusOf(user) === 'Approved').length);
    $('rejectedApplications').textContent = String(applications().filter(user => statusOf(user) === 'Rejected').length);
    $('applicationCount').textContent = records.length ? `Showing ${start + 1}–${start + visible.length} of ${records.length} applications` : 'Showing 0 of 0 applications';
    host.innerHTML = visible.length ? visible.map(card).join('') : `<div class="coordinator-empty"><i class="fa-regular fa-folder-open" aria-hidden="true"></i><p>${applications().length ? 'No coordinator applications match your search or filter.' : 'No coordinator applications have been submitted yet.'}</p></div>`;
    const pagination = $('coordinatorPagination');
    window.EloraShowMore.render(pagination, visible.length, records.length, () => { page++; render(); });
    statCards.forEach(([stat, status]) => stat.setAttribute('aria-pressed', String(filter.value === status)));

    if (activeApplicationId) {
      const active = applications().find(user => String(user.id) === String(activeApplicationId));
      if (active) { modalBody.innerHTML = detailMarkup(active); fixHeroImage(active); }
      else closeDetails();
    }
  }

  search.addEventListener('input', () => { page = 1; render(); });
  filter.addEventListener('change', () => { page = 1; render(); });
  host.addEventListener('click', event => {
    const view = event.target.closest('[data-view-details]');
    if (view) { openDetails(view.dataset.viewDetails, view); return; }
  });
  $('coordinatorPagination').addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (!button || button.disabled) return;
    const next = Number(button.dataset.page), max = Math.max(1, Math.ceil(filteredApplications().length / pageSize));
    if (Number.isInteger(next) && next >= 1 && next <= max) { page = next; render(); $('coordinatorRows').focus?.(); }
  });
  modal.addEventListener('click', event => {
    if (event.target.closest('[data-close-modal]')) { closeDetails(); return; }
    const action = event.target.closest('[data-action]');
    if (!action || action.disabled) return;
    if(action.dataset.action==='cancel-reject'){toggleRejectionEditor(false);return;}
    if(action.dataset.action==='confirm-reject'){performDecision('reject',action,$('coordinatorRejectionReason').value);return;}
    performDecision(action.dataset.action, action);
  });
  $('closeApplicationModal').addEventListener('click', closeDetails);
  document.addEventListener('keydown', event => {
    if (modal.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeDetails(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(item => item.offsetParent !== null);
    if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
    if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1).focus(); }
    else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus(); }
  });
  window.addEventListener('storage', event => { if (event.key === EventBoxAuth.KEYS.users) render(); });
  window.addEventListener('eventbox:data-changed', event => { if (event.detail === EventBoxAuth.KEYS.users) render(); });
  $('logoutBtn')?.addEventListener('click', () => { EventBoxAuth.logout(); location.href = 'admin-login.html'; });
  render();
});
