/* Pending review counts are independent of whether the notification was read. */
document.addEventListener('DOMContentLoaded',()=>{
 const A=window.EventBoxAuth;if(A?.current()?.role!=='Admin')return;
 function count(role){return A.users().filter(u=>u.role===role&&!u.deletedAt&&u.accountAccessStatus==='Active'&&u.accountApprovalStatus==='Pending'&&u.applicationStage!=='BusinessOnboarding').length;}
 function paint(){for(const [href,role] of [['admin-providers.html','ShopOwner'],['admin-coordinators.html','EventCoordinator']]){const link=document.querySelector('.sidebar a[href^="'+href+'"]');if(!link)continue;let badge=link.querySelector('.admin-pending-count');if(!badge){badge=document.createElement('small');badge.className='admin-pending-count';link.append(badge);}const n=count(role);badge.hidden=!n;badge.textContent=n?String(n):'';badge.setAttribute('aria-label',n+' pending applications');}}
 let busy=false;async function refresh(){if(busy||document.hidden)return;busy=true;try{const r=await fetch('/Admin/api/state/refresh?keys=eb.users.v1,providers',{credentials:'same-origin',cache:'no-store'});if(r.ok){const data=await r.json();if(data.authenticated)window.EloraServerState?.accept(data.keys);}paint();}catch{paint();}finally{busy=false;}}
 window.addEventListener('eventbox:data-changed',paint);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});paint();refresh();setInterval(refresh,15000);
});
