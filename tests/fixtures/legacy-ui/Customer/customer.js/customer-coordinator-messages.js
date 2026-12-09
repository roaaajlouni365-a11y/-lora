document.addEventListener('DOMContentLoaded', () => {
  if (!EventBoxAuth.requireCustomer(location.pathname.split('/').pop() + location.search)) return;
  const user = EventBoxAuth.current();
  const host = document.getElementById('customerConversations');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const users = EventBoxAuth.users();
  const safeImage = value => typeof value === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/i.test(value) ? value : '';
  const imageOrInitial = (account, name, extraClass = '') => safeImage(account?.profileImage)
    ? `<img class="${extraClass}" src="${esc(safeImage(account.profileImage))}" alt="${esc(name)}" loading="lazy">`
    : esc(initials(name));
  const attachmentMarkup = attachment => {
    if (!attachment || typeof attachment !== 'object' || typeof attachment.dataUrl !== 'string' || !/^data:(image\/(png|jpeg|webp|gif)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation)|vnd\.ms-(excel|powerpoint))|text\/(plain|csv));base64,/i.test(attachment.dataUrl)) return '';
    const fileName = esc(attachment.name || 'Attachment');
    const image = String(attachment.type || '').startsWith('image/');
    return `<a class="message-attachment" href="${esc(attachment.dataUrl)}" download="${fileName}">${image ? `<img src="${esc(attachment.dataUrl)}" alt="${fileName}" loading="lazy">` : `<i class="fa-regular fa-file-lines" aria-hidden="true"></i>`}<span>${fileName}</span><i class="fa-solid fa-download" aria-hidden="true"></i></a>`;
  };
  const zoomUrl = value => {
    try {
      const url = new URL(String(value || '').trim());
      return url.protocol === 'https:' && (url.hostname === 'zoom.us' || url.hostname.endsWith('.zoom.us')) ? url.href : '';
    } catch { return ''; }
  };
  const zoomMarkup = meeting => {
    const url = zoomUrl(meeting?.url);
    return url ? `<div class="zoom-meeting-card"><span class="zoom-meeting-icon"><i class="fa-solid fa-video" aria-hidden="true"></i></span><div><strong>Zoom meeting</strong><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Join Zoom meeting <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></div></div>` : '';
  };
  let all = EventBoxAuth.read('eb.coordinatorMessages', []);
  if (!Array.isArray(all)) all = [];
  let changed = false;
  all.forEach(message => { if (String(message.customerId) === String(user.id) && !message.readByCustomer) { message.readByCustomer = true; changed = true; } });
  if (changed) EventBoxAuth.write('eb.coordinatorMessages', all);
  const rows = all.filter(message => String(message.customerId) === String(user.id)).sort((a,b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const groups = new Map();
  rows.forEach(message => { const key = String(message.coordinatorId); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(message); });
  const requested = new URLSearchParams(location.search).get('coordinator');
  const selected = requested && groups.has(String(requested)) ? String(requested) : groups.keys().next().value;
  const time = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}); };
  const initials = name => String(name || 'C').trim().split(/\s+/).slice(0,2).map(part => part[0]).join('').toUpperCase();
  if (!selected) {
    host.innerHTML = '<div class="messages-empty"><span class="empty-icon"><i class="fa-regular fa-comments"></i></span><h2>No conversations yet</h2><p>Start a conversation with an approved coordinator to discuss your event.</p><a class="btn" href="customer-coordinators.html">Browse coordinators</a></div>';
    return;
  }
  const coordinator = users.find(account => String(account.id) === selected && account.role === 'EventCoordinator');
  if (!coordinator) { host.innerHTML = '<div class="empty">This coordinator account is no longer available.</div>'; return; }
  const display = account => account?.businessName || account?.name || 'Coordinator';
  const list = [...groups.entries()].map(([id,messages]) => {
    const account = users.find(item => String(item.id) === id && item.role === 'EventCoordinator');
    const name = display(account), last = messages.at(-1);
    const city = account?.city || 'Event coordinator';
    return `<a class="chat-person ${id === selected ? 'active' : ''}" href="customer-coordinator-messages.html?coordinator=${encodeURIComponent(id)}" data-conversation-search="${esc(`${name} ${city} ${last?.body || last?.attachment?.name || ''}`.toLowerCase())}"><span class="chat-avatar">${imageOrInitial(account, name)}</span><span class="chat-person-copy"><strong>${esc(name)}</strong><span class="chat-person-meta"><i class="fa-solid fa-location-dot" aria-hidden="true"></i>${esc(city)}</span><small>${esc(last?.body || last?.attachment?.name || '')}</small></span><time>${esc(time(last?.createdAt))}</time></a>`;
  }).join('');
  const name = display(coordinator);
  const messages = (groups.get(selected) || []).map(message => {
    const mine = String(message.senderId) === String(user.id);
    return `<div class="message-row ${mine ? 'mine' : 'theirs'}">${mine ? '' : `<span class="chat-avatar message-avatar">${imageOrInitial(coordinator, name)}</span>`}<div class="bubble ${mine ? 'mine' : ''}" dir="auto">${message.body ? `<div>${esc(message.body)}</div>` : ''}${zoomMarkup(message.zoomMeeting)}${attachmentMarkup(message.attachment)}<small>${esc(time(message.createdAt))}</small></div></div>`;
  }).join('');
  host.innerHTML = `<div class="chat-layout"><aside class="chat-list" aria-label="Conversation list"><div class="chat-list-head"><div class="chat-list-title"><strong>Messages</strong><span>${groups.size}</span></div><label class="chat-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input id="conversationSearch" type="search" placeholder="Search conversations" aria-label="Search conversations"></label></div><div class="chat-people">${list}<p class="chat-no-results" hidden>No matching conversations.</p></div></aside><section class="chat-window" aria-label="Conversation with ${esc(name)}"><div class="chat-thread-head"><span class="chat-avatar">${imageOrInitial(coordinator, name)}</span><div class="chat-contact"><h2>${esc(name)}</h2><span class="muted"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(coordinator.city || 'Event coordinator')} <span class="chat-contact-separator">·</span> Event Coordinator</span></div><div class="chat-header-tools"><button type="button" class="chat-zoom-trigger" id="zoomMeetingTrigger" aria-label="Share a Zoom meeting" title="Start a Zoom meeting"><i class="fa-solid fa-video" aria-hidden="true"></i></button><div class="chat-more"><button type="button" class="chat-more-trigger" id="chatMoreTrigger" aria-label="More conversation options" aria-expanded="false" aria-controls="chatMoreMenu"><i class="fa-solid fa-ellipsis-vertical" aria-hidden="true"></i></button><div class="chat-more-menu" id="chatMoreMenu" hidden><a href="customer-contact.html"><i class="fa-regular fa-circle-question" aria-hidden="true"></i> Help &amp; support</a><a href="customer-coordinators.html"><i class="fa-solid fa-users" aria-hidden="true"></i> Browse coordinators</a></div></div></div></div><div class="chat-messages" aria-live="polite">${messages}</div><form class="chat-compose" id="replyForm"><label class="chat-attach" for="messageAttachment" title="Attach a photo or file" aria-label="Attach a photo or file"><i class="fa-solid fa-paperclip" aria-hidden="true"></i></label><input id="messageAttachment" name="attachment" type="file" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"><input name="body" maxlength="2000" autocomplete="off" aria-label="Write a message" placeholder="Write a message…"><span class="chat-file-name" id="chatFileName" aria-live="polite"></span><button class="btn" type="submit" aria-label="Send message"><i class="fa-regular fa-paper-plane" aria-hidden="true"></i><span>Send</span></button></form><dialog class="zoom-meeting-dialog" id="zoomMeetingDialog" aria-labelledby="zoomMeetingTitle"><form id="zoomMeetingForm"><button class="zoom-dialog-close" type="button" id="closeZoomDialog" aria-label="Close">×</button><span class="zoom-dialog-icon"><i class="fa-solid fa-video" aria-hidden="true"></i></span><h2 id="zoomMeetingTitle">Share a Zoom meeting</h2><p>Paste the Zoom invitation link so your coordinator can join.</p><label for="zoomMeetingUrl">Zoom meeting link</label><input id="zoomMeetingUrl" name="zoomUrl" type="url" placeholder="https://zoom.us/j/..." required autocomplete="url"><p class="zoom-dialog-error" id="zoomMeetingError" role="alert"></p><div class="zoom-dialog-actions"><button class="btn secondary" type="button" id="cancelZoomDialog">Cancel</button><button class="btn" type="submit">Send invite</button></div></form></dialog></section></div>`;
  const search = document.getElementById('conversationSearch');
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    const people = [...host.querySelectorAll('.chat-person')];
    let visible = 0;
    people.forEach(person => {
      const match = person.dataset.conversationSearch.includes(query);
      person.hidden = !match;
      if (match) visible += 1;
    });
    host.querySelector('.chat-no-results').hidden = visible > 0;
  });
  const messagesHost = host.querySelector('.chat-messages');
  messagesHost.scrollTop = messagesHost.scrollHeight;
  const attachInput = document.getElementById('messageAttachment');
  attachInput.addEventListener('change', () => { document.getElementById('chatFileName').textContent = attachInput.files[0]?.name || ''; });
  const zoomDialog = document.getElementById('zoomMeetingDialog'), zoomForm = document.getElementById('zoomMeetingForm');
  document.getElementById('zoomMeetingTrigger').addEventListener('click', () => { document.getElementById('chatMoreMenu').hidden = true; document.getElementById('chatMoreTrigger').setAttribute('aria-expanded', 'false'); document.getElementById('zoomMeetingError').textContent = ''; zoomDialog.showModal(); document.getElementById('zoomMeetingUrl').focus(); });
  const closeZoomDialog = () => zoomDialog.close();
  document.getElementById('closeZoomDialog').addEventListener('click', closeZoomDialog);
  document.getElementById('cancelZoomDialog').addEventListener('click', closeZoomDialog);
  zoomDialog.addEventListener('click', event => { if (event.target === zoomDialog) closeZoomDialog(); });
  zoomForm.addEventListener('submit', event => {
    event.preventDefault();
    const url = zoomUrl(new FormData(zoomForm).get('zoomUrl'));
    if (!url) { document.getElementById('zoomMeetingError').textContent = 'Enter a valid HTTPS Zoom meeting link.'; return; }
    const message = {id:EventBoxAuth.id('msg'),coordinatorId:coordinator.id,customerId:user.id,customerName:user.name,senderId:user.id,body:'Zoom meeting invitation',zoomMeeting:{url},createdAt:EventBoxAuth.now(),readByCoordinator:false,readByCustomer:true};
    all.push(message);
    if (EventBoxAuth.write('eb.coordinatorMessages', all)) { EventBoxAuth.broadcast?.('eb.coordinatorMessages'); EventBoxAuth.notify(coordinator.id,'EventCoordinator','NEW_MESSAGE','Zoom meeting invitation',user.name+' shared a Zoom meeting link.',message.id); location.reload(); }
    else document.getElementById('zoomMeetingError').textContent = 'The invitation could not be saved. Browser storage may be full.';
  });
  const moreButton = document.getElementById('chatMoreTrigger'), moreMenu = document.getElementById('chatMoreMenu');
  moreButton.addEventListener('click', () => { const open = moreButton.getAttribute('aria-expanded') === 'true'; moreButton.setAttribute('aria-expanded', String(!open)); moreMenu.hidden = open; });
  document.addEventListener('click', event => { if (!event.target.closest('.chat-more')) { moreMenu.hidden = true; moreButton.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { moreMenu.hidden = true; moreButton.setAttribute('aria-expanded', 'false'); } });
  document.getElementById('replyForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget, body = new FormData(form).get('body').trim(), file = attachInput.files[0];
    if (!body && !file) return;
    const allowedTypes = ['image/png','image/jpeg','image/webp','image/gif','application/pdf','text/plain','text/csv','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation'];
    if (file && (!allowedTypes.includes(file.type) || file.size > 1024 * 1024)) { alert('Choose an image, PDF, Word, Excel, PowerPoint or text file under 1 MB.'); return; }
    let attachment;
    if (file) attachment = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({name:file.name,type:file.type,size:file.size,dataUrl:reader.result}); reader.onerror = () => reject(new Error('The selected file could not be read.')); reader.readAsDataURL(file); }).catch(error => { alert(error.message); return null; });
    if (file && !attachment) return;
    const message = {id:EventBoxAuth.id('msg'),coordinatorId:coordinator.id,customerId:user.id,customerName:user.name,senderId:user.id,body,attachment,createdAt:EventBoxAuth.now(),readByCoordinator:false,readByCustomer:true};
    all.push(message);
    if (EventBoxAuth.write('eb.coordinatorMessages', all)) { EventBoxAuth.broadcast?.('eb.coordinatorMessages'); EventBoxAuth.notify(coordinator.id,'EventCoordinator','NEW_MESSAGE','Customer replied',user.name+' replied to your conversation.',message.id); location.reload(); } else alert('Message could not be saved. The local browser storage may be full.');
  });
  window.addEventListener('eventbox:data-changed', event => { if (event.detail === 'eb.coordinatorMessages') location.reload(); });
  window.addEventListener('storage', event => { if (event.key === 'eb.coordinatorMessages') location.reload(); });
});
