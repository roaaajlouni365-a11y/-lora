/* Pending review counts are independent of whether the notification was read. */
document.addEventListener('DOMContentLoaded',()=>{
 const A=window.EventBoxAuth;if(A?.current()?.role!=='Admin')return;
 function count(role){return A.users().filter(u=>u.role===role&&!u.deletedAt&&u.accountAccessStatus==='Active'&&u.accountApprovalStatus==='Pending'&&u.applicationStage!=='BusinessOnboarding').length;}
 // "nav": the menu also holds a hidden copy of its links for the hover labels, and the count belongs on the visible one.
 function paint(){for(const [href,role] of [['admin-providers','ShopOwner'],['admin-coordinators','EventCoordinator']]){const link=document.querySelector('.sidebar nav a[href*="'+href+'"]');if(!link)continue;let badge=link.querySelector('.admin-pending-count');if(!badge){badge=document.createElement('small');badge.className='admin-pending-count';link.append(badge);}const n=count(role);badge.hidden=!n;badge.textContent=n?String(n):'';badge.setAttribute('aria-label',n+' pending applications');}}
 let busy=false;async function refresh(){if(busy||document.hidden)return;busy=true;try{const r=await fetch('/Admin/api/state/refresh?keys=eb.users.v1,providers',{credentials:'same-origin',cache:'no-store'});if(r.ok){const data=await r.json();if(data.authenticated){const before=JSON.stringify(A.users());window.EloraServerState?.accept(data.keys);
  // The page is drawn before the other accounts arrive; tell it to show their names and counts.
  if(JSON.stringify(A.users())!==before)window.dispatchEvent(new CustomEvent('eventbox:data-changed',{detail:'eb.users.v1'}));}}paint();}catch{paint();}finally{busy=false;}}
 window.addEventListener('eventbox:data-changed',paint);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});paint();refresh();setInterval(refresh,15000);
});
