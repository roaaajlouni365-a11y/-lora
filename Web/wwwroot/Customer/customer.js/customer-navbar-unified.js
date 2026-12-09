/* Navigation routes, identity, and counts remain with eventbox-core/brand. */
(function(){
'use strict';
const header=document.querySelector('header.el-nav-unified');if(!header)return;
function closeAccount(){const panel=header.querySelector('#accountDropdown'),trigger=header.querySelector('#accountMenuBtn');if(panel)panel.hidden=true;trigger?.setAttribute('aria-expanded','false');}
document.addEventListener('click',event=>{if(!event.target.closest('.account-menu'))closeAccount();if(!header.contains(event.target)&&header.classList.contains('el-nav-open'))closeMobile();},true);
function closeMobile(){header.classList.remove('el-nav-open');const toggle=header.querySelector('.el-menu-btn');if(toggle){toggle.setAttribute('aria-expanded','false');const icon=toggle.querySelector('i');if(icon)icon.className='fa-solid fa-bars';}}
document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeAccount();closeMobile();}});
})();

/* One shared shell for existing customer account routes; no embedded pages. */
(()=>{const pages=['notifications','account','profile','orders','bookings','wishlist','coordinator-messages','reminders','recipients','subscription','payment-methods','settings','order-details','order-tracking','booking-details','recipient-details'];const key=location.pathname.split('/').pop().replace(/^customer-/,'').replace(/\.html$/,'');if(!pages.includes(key))return;const link=document.createElement('link');link.rel='stylesheet';link.href='../customer.css/customer-account-shell.css?v=natural-scroll-4';document.head.append(link);function boot(){const script=document.createElement('script');script.src='../customer.js/customer-account-shell.js?v=paged-orders-4';document.body.append(script)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()})();
