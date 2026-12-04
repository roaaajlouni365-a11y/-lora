/* Applies the approved identity without replacing navigation or account controls. */
(function(){
 'use strict';
 const script=document.currentScript;
 const iconAsset=new URL('../Share/lamma-logo.png',script.src).href;
 if(!document.querySelector('link[rel="icon"]')){const icon=document.createElement('link');icon.rel='icon';icon.type='image/png';icon.href=iconAsset;document.head.appendChild(icon);}
 function ready(){
  const current=location.pathname.split('/').pop();
  const parent=/add-product|product-details/.test(current)?'shopowner-products.html':/add-service|service-details/.test(current)?'shopowner-services.html':current;
  if(location.pathname.includes('/shopOwner/'))document.querySelectorAll('.sidebar nav a[href]').forEach(link=>{const label=link.textContent.trim();link.title=label;link.setAttribute('aria-label',label);const active=link.getAttribute('href')===parent;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  document.querySelectorAll('.sidebar .logout-btn').forEach(button=>button.setAttribute('aria-label','Log out'));
  function applyLogo(node){
   if(node.classList.contains('eb-brand'))return;
   const logo=document.createElement('img');logo.className='eb-brand-image';logo.src=iconAsset;logo.alt='Lamma';
   const heading=node.querySelector('h2');
   if(heading)heading.replaceChildren(logo);else node.replaceChildren(logo);
   node.classList.add('eb-brand');
   if(node.tagName==='A')node.setAttribute('aria-label','Lamma home');
  }
  const logoSelector='.logo, .brand, .sidebar > .sidebar-logo, .image-content > .brand';
  document.querySelectorAll(logoSelector).forEach(applyLogo);
  // Some dashboards render their shell after the initial document markup.
  new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(added=>{
   if(added.nodeType!==1)return;
   if(added.matches?.(logoSelector))applyLogo(added);
   added.querySelectorAll?.(logoSelector).forEach(applyLogo);
  }))).observe(document.body,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();

/* Compact customer actions: retain the same nodes, ids, handlers and counters. */
(function(){
 'use strict';
 function compact(){
  if(!/\/Customer\//i.test(location.pathname))return;
  const header=document.querySelector('header.navbar');
  const dropdown=document.getElementById('accountDropdown');
  const trigger=document.getElementById('accountMenuBtn');
  if(!header||!dropdown||!trigger||header.dataset.compactActions)return;
  header.dataset.compactActions='1';header.classList.add('el-nav-clean');
  const identity=document.createElement('div');identity.className='el-account-identity';
  const caption=document.createElement('small');caption.textContent='YOUR ACCOUNT';identity.appendChild(caption);
  const name=document.getElementById('customerName');if(name)identity.appendChild(name);
  dropdown.prepend(identity);
  trigger.setAttribute('aria-label','Account menu');trigger.setAttribute('title','Your account');
  const group=document.createElement('div');group.className='el-account-shortcuts';identity.after(group);
  for(const [id,label] of [['wishlistBtn','Wishlist'],['customerNotificationsLink','Notifications']]){
   const node=document.getElementById(id);if(!node)continue;
   node.classList.add('el-account-shortcut');
   const text=document.createElement('span');text.className='el-account-shortcut-label';text.textContent=label;
   const icon=node.querySelector('i');if(icon)icon.after(text);else node.prepend(text);
   group.appendChild(node);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',compact);else compact();
})();
