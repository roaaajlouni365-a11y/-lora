/* Review moderation is available from every Admin page. */
document.addEventListener('DOMContentLoaded',()=>{
  const menu=document.querySelector('.sidebar-menu');if(!menu)return;
  const ar=localStorage.getItem('eb-lang')==='ar';
  let link=menu.querySelector('a[href="admin-reviews.html"]');
  if(!link){link=document.createElement('a');link.href='admin-reviews.html';link.className='nav-item';
    link.innerHTML='<i class="fa-regular fa-star" aria-hidden="true"></i><span></span><small class="support-unread" hidden></small>';
    const bookings=menu.querySelector('a[href="admin-bookings.html"]');if(bookings)bookings.after(link);else menu.append(link);}
  link.querySelector('span').textContent=ar?'التقييمات':'Reviews';
  link.classList.toggle('active',((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).endsWith('/admin-reviews.html'));
  let badge=link.querySelector('small');if(!badge){badge=document.createElement('small');badge.className='support-unread';link.append(badge);}
  const refresh=()=>{const rows=window.EventBoxAuth?.read('reviews',[]);const n=Array.isArray(rows)?rows.filter(r=>!r.isDemo&&r.status==='Pending').length:0;
    badge.hidden=!n;badge.textContent=n||'';badge.setAttribute('aria-label',ar?'تقييمات بانتظار الموافقة':'Pending reviews');};
  refresh();window.addEventListener('eventbox:data-changed',refresh);window.addEventListener('focus',refresh);
});
/* Categories and Feedback are reachable from every Admin page. */
document.addEventListener('DOMContentLoaded',()=>{
  const menu=document.querySelector('.sidebar-menu');if(!menu)return;
  const ar=localStorage.getItem('eb-lang')==='ar',path=(window.EloraPagePath && window.EloraPagePath()) || window.location.pathname;
  for(const [page,after,icon,label] of [['admin-categories','admin-products','fa-solid fa-tags',ar?'التصنيفات':'Categories'],['admin-feedback','admin-reviews','fa-regular fa-comment-dots',ar?'الملاحظات':'Feedback']]){
    if(menu.querySelector('a[href*="'+page+'"]'))continue;
    const link=document.createElement('a');link.href=page+'.html';link.className='nav-item';link.innerHTML='<i class="'+icon+'" aria-hidden="true"></i><span></span>';
    link.querySelector('span').textContent=label;link.classList.toggle('active',path.endsWith('/'+page+'.html')||path.endsWith('/'+page));
    const place=menu.querySelector('a[href*="'+after+'"]');if(place)place.after(link);else menu.append(link);
  }
});
/* Common Admin identity, notification controls and responsive navigation. */
try{if(window.top!==window)document.documentElement.classList.add("eb-in-popup");}catch(_){document.documentElement.classList.add("eb-in-popup");}
document.addEventListener('DOMContentLoaded',function(){
 const header=document.querySelector('main header'),sidebar=document.querySelector('.sidebar');if(!header||!sidebar)return;
 const menu=sidebar.querySelector('.sidebar-menu');if(menu&&!menu.querySelector('a[href*="admin-coordinators"]')){const item=document.createElement('a'),icon=document.createElement('i'),label=document.createElement('span'),shops=menu.querySelector('a[href^="admin-providers.html"]');item.className='nav-item';item.href='admin-coordinators.html';icon.className='fa-solid fa-calendar-check';label.textContent='Event Coordinators';item.append(icon,label);if(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).toLowerCase().endsWith('/admin-coordinators.html'))item.classList.add('active');if(shops)shops.insertAdjacentElement('afterend',item);else menu.appendChild(item);}
 const previous=header.querySelector('.header-admin, .admin-profile, .admin-info');
 const profile=document.createElement('div');profile.className='header-admin';
 const link=document.createElement('a'),icon=document.createElement('i'),badge=document.createElement('span');badge.hidden=true;link.className='notification';link.href='admin-notifications.html';link.setAttribute('aria-label','Notifications');icon.className='fa-regular fa-bell';link.append(icon,badge);
 const avatar=document.createElement('div');avatar.className='admin-avatar-small';const info=document.createElement('div'),name=document.createElement('h4'),role=document.createElement('p');name.id='headerAdminName';role.textContent='Administrator';info.append(name,role);profile.append(link,avatar,info);
 if(previous)previous.replaceWith(profile);else(header.querySelector('.header-actions')||header).appendChild(profile);
 function refresh(){const user=window.EventBoxAuth?.current?.();if(user?.role!=='Admin')return;name.textContent=user.name||'Administrator';avatar.textContent=Array.from(user.name||'Administrator')[0].toUpperCase();let notifications=[];try{notifications=window.EventBoxMarketplace?.notifications?.()||[];}catch(error){console.error('Admin notification badge could not read notifications.',error);}const unread=notifications.filter(n=>n&&!n.dismissed&&n.read!==true&&n.isRead!==true).length;badge.hidden=unread===0;badge.textContent=unread?String(unread):'';badge.setAttribute('aria-label',unread?`${unread} unread notifications`:'No unread notifications');link.title=unread?`${unread} unread notifications`:'Notifications';}
 const toggle=document.createElement('button');toggle.type='button';toggle.className='admin-menu-toggle';toggle.textContent='☰ Menu';toggle.setAttribute('aria-expanded','false');header.prepend(toggle);
 function close(){document.body.classList.remove('admin-nav-open');toggle.setAttribute('aria-expanded','false');}
 toggle.addEventListener('click',()=>{const open=document.body.classList.toggle('admin-nav-open');toggle.setAttribute('aria-expanded',String(open));});
 sidebar.addEventListener('click',e=>{if(e.target.closest('a'))close();});document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});document.addEventListener('click',e=>{if(!sidebar.contains(e.target)&&!toggle.contains(e.target))close();});
 window.addEventListener('storage',refresh);window.addEventListener('eventbox:data-changed',refresh);window.addEventListener('eventbox:session-changed',refresh);window.addEventListener('focus',refresh);window.addEventListener('pageshow',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});refresh();
});

/* Support navigation uses the authorized team inbox, not private marketplace chats. */
document.addEventListener('DOMContentLoaded',()=>{const menu=document.querySelector('.sidebar-menu');if(!menu)return;const ar=localStorage.getItem('eb-lang')==='ar';let link=menu.querySelector('a[href="admin-messages.html"]');if(!link){link=document.createElement('a');link.href='admin-messages.html';link.className='nav-item';link.innerHTML='<i class="fa-regular fa-comments" aria-hidden="true"></i><span></span><small class="support-unread" hidden></small>';menu.querySelector('a[href="admin-profile.html"]')?.before(link);if(!link.isConnected)menu.append(link)}link.querySelector('span').textContent=ar?'الرسائل والدعم':'Messages';link.classList.toggle('active',((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).endsWith('/admin-messages.html'));let badge=link.querySelector('.support-unread');if(!badge){badge=document.createElement('small');badge.className='support-unread';link.append(badge)}function paint(count){badge.hidden=!count;badge.textContent=count||'';badge.setAttribute('aria-label',ar?'رسائل غير مقروءة':'Unread support messages')}async function refreshSupport(){try{const response=await fetch('/Admin/api/support/unread',{credentials:'same-origin',cache:'no-store'});if(!response.ok)return;const result=await response.json();paint(result.unread)}catch{}}window.addEventListener('elora:support-unread',e=>paint(e.detail));window.addEventListener('focus',refreshSupport);if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).endsWith('/admin-messages.html')){refreshSupport();setInterval(()=>{if(!document.hidden)refreshSupport()},30000)}});

/* Refresh authorized SQL notifications independently of other role tabs. */
// The menu marks the page that is open, whichever address style its links use.
document.addEventListener('DOMContentLoaded',()=>{
 const menu=document.querySelector('aside.sidebar nav');if(!menu)return;
 const name=path=>path.split('/').pop().replace(/\.html$/,'').toLowerCase(),here=name(location.pathname);
 const mark=()=>menu.querySelectorAll('a[href]').forEach(link=>{
  if(name(new URL(link.href,location.href).pathname)===here)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
 });
 mark();new MutationObserver(mark).observe(menu,{childList:true});
});

document.addEventListener('DOMContentLoaded',()=>{if(window.EventBoxAuth?.current?.()?.role!=='Admin')return;let pending=false,timer,initialized=false;const seen=new Set();async function pull(){if(pending||document.hidden)return;pending=true;try{const response=await fetch('/Admin/api/state/refresh?keys=eb.notifications.v1',{credentials:'same-origin',cache:'no-store'});if(!response.ok)return;const data=await response.json();if(!data.authenticated)return;const rows=data.keys?.['eb.notifications.v1']||[];window.EloraServerState?.accept(data.keys);const applications=rows.filter(n=>/^(PROVIDER|COORDINATOR)_APPLICATION$/.test(n.type)&&!n.read&&!n.isRead&&!n.dismissed);const fresh=applications.filter(n=>!seen.has(n.id)).sort((a,b)=>String(b.timestamp||'').localeCompare(String(a.timestamp||'')));rows.forEach(n=>seen.add(n.id));if(!initialized){initialized=true;return;}const item=fresh[0];if(item){let notice=document.getElementById('adminApplicationNotice');if(!notice){notice=document.createElement('aside');notice.id='adminApplicationNotice';notice.className='admin-application-notice';notice.setAttribute('role','status');const main=document.querySelector('main');const header=main?.querySelector('header');if(header)header.after(notice);else if(main)main.prepend(notice);else document.body.prepend(notice);}notice.replaceChildren();const title=document.createElement('strong'),description=document.createElement('span'),link=document.createElement('a'),close=document.createElement('button');title.textContent=item.title;description.textContent=item.message;link.textContent='View requests';link.href=item.type==='COORDINATOR_APPLICATION'?'admin-coordinators.html?status=Pending':'admin-providers.html?view=shop-owners';close.type='button';close.textContent='×';close.setAttribute('aria-label','Close notification');close.onclick=()=>notice.hidden=true;notice.append(title,description,link,close);notice.hidden=false;clearTimeout(timer);timer=setTimeout(()=>notice.hidden=true,4000);}}catch(error){console.error('Admin notifications could not refresh.',error);}finally{pending=false;}}pull();setInterval(pull,15000);window.addEventListener('focus',pull);document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull();});});
