
window.EloraAttachmentMarkup=function(a){if(!a||!/^data:(image\/(png|jpeg|webp|gif)|application\/pdf|text\/(plain|csv));base64,/i.test(a.dataUrl||''))return '';const esc=v=>String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));return '<a download="'+esc(a.name||'Attachment')+'" href="'+esc(a.dataUrl)+'">'+(String(a.type).startsWith('image/')?'<img style="max-width:140px;max-height:120px" alt="Attachment" src="'+esc(a.dataUrl)+'">':'')+esc(a.name||'Download attachment')+'</a>'};
/* Product references are generated and ownership-validated by MessagingSync. */
(function(){const files=window.EloraAttachmentMarkup;window.EloraAttachmentMarkup=function(a){if(a?.type!=='product')return files(a);const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const url='/Customer/customer.html/customer-product-details.html?id='+encodeURIComponent(a.id);let image='';try{const u=new URL(a.image,location.href);if(['http:','https:'].includes(u.protocol))image='<img style="width:56px;height:56px;object-fit:cover;border-radius:8px" alt="" src="'+esc(u.href)+'">';}catch(_){}return '<a class="shop-product-reference" href="'+esc(url)+'">'+image+'<span>'+esc(a.name)+' · '+Number(a.price).toFixed(2)+' JOD</span></a>';};})();
/* Applies the approved identity without replacing navigation or account controls. */
(function(){
 'use strict';
 const script=document.currentScript;
 const sidebarScript=document.createElement('script');
 sidebarScript.src=new URL('eventbox-sidebar-labels.js?v=1',script.src).href;
 sidebarScript.defer=true;
 document.head.appendChild(sidebarScript);
 const iconAsset=new URL('../favicon.ico',script.src).href;
 if(!document.querySelector('link[rel="icon"]')){const icon=document.createElement('link');icon.rel='icon';icon.type='image/x-icon';icon.href=iconAsset;document.head.appendChild(icon);}
 function ready(){
  const current=((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split('/').pop();
  const parent=/add-product|product-details/.test(current)?'shopowner-products.html':/add-service|service-details/.test(current)?'shopowner-services.html':current;
  if(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).includes('/shopOwner/'))document.querySelectorAll('.sidebar nav a[href]').forEach(link=>{const label=link.textContent.trim();link.title=label;link.setAttribute('aria-label',label);const active=link.getAttribute('href')===parent;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
  document.querySelectorAll('.sidebar .logout-btn').forEach(button=>button.setAttribute('aria-label','Log out'));
  function applyLogo(node){
   if(node.classList.contains('eb-brand'))return;
   // Text wordmark in Edwardian Script ITC (falls back to Great Vibes where that font is not installed).
   const logo=document.createElement('span');logo.className='eb-wordmark notranslate';logo.setAttribute('translate','no');logo.textContent='Élora';logo.setAttribute('lang','fr');
   const heading=node.querySelector('h2');
   if(heading)heading.replaceChildren(logo);else node.replaceChildren(logo);
   node.classList.add('eb-brand');
   if(node.tagName==='A')node.setAttribute('aria-label','Élora home');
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
 // Tab titles: one brand name everywhere (older pages still say Event Box / Lamma).
 const brandTitle=()=>{const t=document.title.replace(/Event ?Box|Lamma/gi,'Élora');if(t!==document.title)document.title=t;};
 brandTitle();document.addEventListener('DOMContentLoaded',brandTitle);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();

/* Customer pages: one shared Élora navbar (announcement bar, link order, active state, icon order,
   live cart/wishlist counts, mobile menu) and the Élora footer. Works on the existing markup, so every
   page keeps its own content and the existing account/search/cart scripts keep their element ids. */
(function(){
 'use strict';
 if(!/\/Customer\//i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)))return;
 const BRAND='Élora';
 function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
 function enhance(){
  const header=document.querySelector('header.navbar');
  if(!header||header.dataset.elora)return;
  header.dataset.elora='1';
  document.body.classList.add('el-customer');


  // 2. Links: order, labels, Categories dropdown, active page
  const nav=header.querySelector('.nav-links');
  const page=(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).split('/').pop()||'').toLowerCase();
  if(nav){
   const want=[['customer-home.html','Home'],['customer-categories.html','Shop'],['customer-services.html','Services & Experiences'],['customer-how-it-works.html','How It Works'],['customer-about.html','About Us']];
   const links=[...nav.querySelectorAll(':scope > a')];
   const byHref=h=>links.find(a=>(a.getAttribute('href')||'').toLowerCase()===h);
   nav.replaceChildren();
   const catPages=/customer-categor|customer-category-products|customer-product-details|customer-ready-packages/;
   for(const [href,label] of want){
    const a=byHref(href)||el('a');a.setAttribute('href',href);a.classList.remove('active');a.removeAttribute('aria-current');
    a.textContent=label;
    const active=href==='customer-categories.html'?catPages.test(page):href==='customer-services.html'?/customer-services|customer-coordinator/.test(page):page===href;
    if(active){a.classList.add('active');a.setAttribute('aria-current','page');}
    if(href==='customer-categories.html'||href==='customer-services.html'){
     const wrap=el('div','el-nav-drop');
     a.insertAdjacentHTML('beforeend',' <i class="fa-solid fa-chevron-down el-caret" aria-hidden="true"></i>');
     const menu=el('div','el-drop-menu');
     const menuCategories=href==='customer-services.html'?['Events','Photography','Venues','Activities']:window.EventBoxMarketplace.productCategoryNames();
     menu.innerHTML=menuCategories.map(c=>'<a '+(c==='Chocolate'?'class="notranslate" translate="no" ':'')+'href="'+href+'?category='+c+'">'+(c==='Chocolate'&&localStorage.getItem('eb-lang')==='ar'?'الشوكولاتة':c)+'</a>').join('')+(href==='customer-categories.html'?'<a href="customer-ready-packages.html">Build Your Package</a>':'');
     wrap.append(a,menu);nav.appendChild(wrap);
    } else nav.appendChild(a);
   }
  }

  // 3. Icons: Search, Wishlist, Cart, Notifications, then login / account
  const actions=header.querySelector('.nav-actions');
  if(actions){
   const order=['navSearchBtn','wishlistBtn','cartBtn','customerNotificationsLink','loginBtn','customerArea'];
   order.map(id=>document.getElementById(id)).filter(Boolean).forEach(n=>actions.appendChild(n));
   const sep=el('span','el-sep');sep.setAttribute('aria-hidden','true');actions.insertBefore(sep,actions.firstChild);
   for(const id of ['wishlistBtn','cartBtn']){const b=document.getElementById(id);if(b&&!b.querySelector('.el-badge')){const s=el('span','el-badge');s.hidden=true;b.appendChild(s);}}
  }

  // 4. Mobile menu toggle
  const toggle=el('button','el-menu-btn','<i class="fa-solid fa-bars" aria-hidden="true"></i>');
  toggle.type='button';toggle.setAttribute('aria-label','Open menu');toggle.setAttribute('aria-expanded','false');
  toggle.addEventListener('click',()=>{const open=header.classList.toggle('el-nav-open');toggle.setAttribute('aria-expanded',String(open));toggle.innerHTML=open?'<i class="fa-solid fa-xmark" aria-hidden="true"></i>':'<i class="fa-solid fa-bars" aria-hidden="true"></i>';});
  (actions||header).appendChild(toggle);

  // 5. Live counts (real cart / wishlist of the signed-in customer; nothing shown for guests or zero)
  function counts(){
   const A=window.EventBoxAuth;let cart=0,wish=0;
   try{if(A&&A.customerLoggedIn&&A.customerLoggedIn()){const u=A.current();cart=(A.getCart(u.id)||[]).reduce((n,i)=>n+(Math.max(1,Math.floor(Number(i.quantity)||1))),0);wish=(A.getWishlist(u.id)||[]).length;}}catch(_){}
   cart=window.EloraCommerce?.snapshot?.count??cart;
   const set=(id,n,label)=>{const b=document.getElementById(id),s=b&&b.querySelector('.el-badge');if(!s)return;s.hidden=!n;s.textContent=n>99?'99+':String(n);b.setAttribute('aria-label',label+(n?' ('+n+')':''));};
   set('cartBtn',cart,'Cart');set('wishlistBtn',wish,'Wishlist');
  }
  counts();
  window.addEventListener('storage',counts);
  window.addEventListener('elora:cart-changed',counts);
  window.addEventListener('eventbox:data-changed',counts);
  window.addEventListener('eventbox:session-changed',counts);
  document.addEventListener('click',()=>setTimeout(counts,300));
  setInterval(counts,4000);

  // 6. Footer
  const footer=document.querySelector('footer.footer');
  if(footer){
   footer.classList.add('el-footer');
   const brand=footer.querySelector('.footer-brand h2');
   if(brand)brand.innerHTML='<span class="eb-wordmark el-footer-logo notranslate" translate="no" lang="fr">'+BRAND+'</span>';
   const desc=footer.querySelector('.footer-brand p');
   if(desc)desc.textContent='Gifts, flowers, cakes and celebrations from trusted local shops and event coordinators, all in one place.';
   const copy=footer.querySelector('.footer-bottom p');
   if(copy)copy.innerHTML='&copy; '+new Date().getFullYear()+' '+BRAND+'. All rights reserved.';
  }
  if(/Event Box|Lamma/.test(document.title))document.title=document.title.replace(/Event Box|Lamma/g,BRAND);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
})();

/* The shared token theme is loaded in the head; keep the familiar toggle placement. */
(function(){
 let button;
 function mount(){if(window.top!==window.self)return;if(document.querySelector('.eb-theme-toggle'))return;
 button=document.createElement('button');button.type='button';button.className='eb-theme-toggle';
 button.addEventListener('click',()=>window.EloraTheme?.toggle());document.body.append(button);
 const sync=()=>{const dark=window.EloraTheme?.get()==='dark';button.textContent=dark?'☀':'☾';button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');button.title=button.getAttribute('aria-label');button.setAttribute('aria-pressed',String(dark))};
 sync();window.addEventListener('elora:theme-changed',sync);
 }
 const style=document.createElement('style');style.textContent='.eb-theme-toggle{position:fixed;left:18px;bottom:18px;z-index:2147483000;width:46px;height:46px;border-radius:50%;border:1px solid rgba(0,0,0,.12);background:#fff;color:#6b1e2e;box-shadow:0 6px 18px rgba(0,0,0,.18);cursor:pointer;display:grid;place-items:center;font-size:20px;line-height:1;transition:transform .2s}.eb-theme-toggle:hover{transform:scale(1.08)}';document.head.append(style);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();

/* Arabic / English: a floating toggle that translates the page with Google Translate; the choice is remembered per browser. */
(function(){
 'use strict';
 const KEY='eb-lang',root=document.documentElement;
 let lang='en';try{lang=localStorage.getItem(KEY)==='ar'?'ar':'en';}catch(e){}
 function setCookie(v){const host=location.hostname;document.cookie='googtrans='+v+';path=/';document.cookie='googtrans='+v+';path=/;domain='+host;}
 function clearCookie(){const past=';expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';document.cookie='googtrans='+past;document.cookie='googtrans='+past+';domain='+location.hostname;}
 const style=document.createElement('style');
 style.textContent='.eb-lang-toggle{position:fixed;left:18px;bottom:74px;z-index:2147483000;width:46px;height:46px;border-radius:50%;border:1px solid rgba(0,0,0,.12);background:#fff;color:#6b1e2e;box-shadow:0 6px 18px rgba(0,0,0,.18);cursor:pointer;display:grid;place-items:center;font:600 15px/1 Tahoma,Arial,sans-serif;transition:transform .2s}'+
  '.eb-lang-toggle:hover{transform:scale(1.08)}'+
  'body{top:0!important}.skiptranslate iframe,.goog-te-banner-frame,#goog-gt-tt,.goog-te-balloon-frame,#google_translate_element{display:none!important}'+
  '.goog-text-highlight{background:none!important;box-shadow:none!important}';
 document.head.appendChild(style);
 if(lang==='ar'){
  setCookie('/en/ar');
  window.ebGoogleTranslateInit=function(){new google.translate.TranslateElement({pageLanguage:'en',includedLanguages:'ar',autoDisplay:false},'google_translate_element');};
  const s=document.createElement('script');s.src='https://translate.google.com/translate_a/element.js?cb=ebGoogleTranslateInit';s.async=true;document.head.appendChild(s);
 }
 function mount(){
  if(window.top!==window.self)return; // embedded pages (account sections) use the parent page's buttons
  if(lang==='ar'){const holder=document.createElement('div');holder.id='google_translate_element';document.body.appendChild(holder);}
  const btn=document.createElement('button');btn.type='button';btn.className='eb-lang-toggle notranslate';btn.setAttribute('translate','no');
  btn.textContent=lang==='ar'?'EN':'ع';
  btn.setAttribute('aria-label',lang==='ar'?'Switch to English':'التبديل إلى العربية');btn.title=btn.getAttribute('aria-label');
  btn.addEventListener('click',()=>{const next=lang==='ar'?'en':'ar';try{localStorage.setItem(KEY,next);}catch(e){}if(next==='en')clearCookie();else setCookie('/en/ar');location.reload();});
  document.body.appendChild(btn);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();

/* Arabic text that the site wrote itself. Google Translate reads the page as English, so it "translated" our own Arabic
   again and produced wrong words. Elements whose text is already Arabic are kept out of it, and the known English
   menu labels and page headings get a fixed Arabic text here. */
(function(){
 let lang='en';try{lang=localStorage.getItem('eb-lang');}catch(e){}
 if(lang!=='ar')return;
 const labels={'Dashboard':'لوحة التحكم','Shop Dashboard':'لوحة تحكم المتجر','Overview':'نظرة عامة','Customers':'العملاء','Shop Owners':'أصحاب المتاجر','Event Coordinators':'منسقو الفعاليات','Coordinator applications':'طلبات منسقي الفعاليات','Shop Owner Verification':'التحقق من أصحاب المتاجر','Products':'المنتجات','Add New Product':'إضافة منتج جديد','Services':'الخدمات','Shop Services':'خدمات المتجر','Orders':'الطلبات','Order Tracking':'تتبع الطلب','Order Details':'تفاصيل الطلب','Bookings':'الحجوزات','Booking Requests':'طلبات الحجز','Booking Details':'تفاصيل الحجز','Booking Calendar':'تقويم الحجوزات','Create Booking':'إنشاء حجز','Payments':'المدفوعات','Payment Methods':'طرق الدفع','Payment History':'سجل المدفوعات','Payouts':'المستحقات','Analytics':'التحليلات','Reports':'التقارير','Finances':'المالية','Earnings':'الأرباح','Subscriptions':'الاشتراكات','Subscription':'الاشتراك','Profile':'الملف الشخصي','My Profile':'ملفي الشخصي','Business Profile':'ملف النشاط التجاري','Settings':'الإعدادات','Inventory':'المخزون','Categories':'التصنيفات','Coupons':'القسائم','Promotions':'العروض','Reviews':'التقييمات','Review Moderation':'مراجعة التقييمات','My Reviews':'تقييماتي','Feedback':'الملاحظات','Complaints':'الشكاوى','Contact Messages':'رسائل التواصل','Content Management':'إدارة المحتوى','Messages':'الرسائل','Messages & Support':'الرسائل والدعم','Conversations':'المحادثات','Notifications':'الإشعارات','Reminders':'التذكيرات','My Reminders':'تذكيراتي','Recipients':'المستلمون','My Recipients':'المستلمون','Returns & Refunds':'المرتجعات والمبالغ المستردة','Roles & Permissions':'الأدوار والصلاحيات','Help Center':'مركز المساعدة','Support Center':'مركز الدعم','Contact Support':'التواصل مع الدعم','Calendar & Availability':'التقويم والتوفر','Availability':'التوفر','AI Studio':'استوديو الذكاء الاصطناعي','My Account':'حسابي','My Orders':'طلباتي','My Bookings':'حجوزاتي','Favorites':'المفضلة','My Favorites':'المفضلة','My Wishlist':'المفضلة','Your Cart':'سلتك','Checkout':'إتمام الطلب','Collapse sidebar':'طي القائمة','Expand sidebar':'توسيع القائمة','Logout':'تسجيل الخروج','Log out':'تسجيل الخروج','Sign out':'تسجيل الخروج','Account':'الحساب','Shopping':'التسوق','My Occasions':'مناسباتي','Preferences':'التفضيلات','Admin Panel':'لوحة الإدارة','Shop Owner':'صاحب المتجر'};
 const places='nav,aside,.sidebar,h1',arabic=/[\u0621-\u064A]/g,latin=/[A-Za-z]/g,count=(s,r)=>(s.match(r)||[]).length;
 function keep(el){el.classList.add('notranslate');el.setAttribute('translate','no');el.dataset.ebArabic='1';}
 function check(node){
  const el=node.parentElement;
  // <font> is text Google already translated; scripts, styles and typed text are not page wording.
  if(!el||el.closest('font,script,style,textarea,[contenteditable="true"]'))return;
  const value=node.nodeValue.trim();
  if(labels[value]&&el.closest(places)){node.nodeValue=node.nodeValue.replace(value,labels[value]);keep(el);return;}
  if(count(value,arabic)){const all=el.textContent;if(!el.classList.contains('notranslate')&&count(all,arabic)>=count(all,latin))keep(el);}
  else if(el.dataset.ebArabic&&count(value,latin)&&!count(el.textContent,arabic)){el.classList.remove('notranslate');el.removeAttribute('translate');delete el.dataset.ebArabic;}
 }
 // Google rewrites the hint inside a field too.
 function field(el){if(count(el.placeholder||'',arabic))keep(el);}
 function scan(node){
  if(node.nodeType===3){check(node);return;}
  if(node.nodeType!==1)return;
  if(node.matches('[placeholder]'))field(node);node.querySelectorAll('[placeholder]').forEach(field);
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),found=[];while(walker.nextNode())found.push(walker.currentNode);found.forEach(check);
 }
 new MutationObserver(changes=>{for(const c of changes)c.type==='characterData'?scan(c.target):c.type==='attributes'?field(c.target):c.addedNodes.forEach(scan);}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder']});
 scan(document.documentElement);
})();

/* Chat panel. EventBoxShopChat.open({ shopId, shopName }) = customer <-> shop (customerShopMessages);
   EventBoxShopChat.support() = any customer or provider <-> the Elora team (supportMessages).
   Both are saved in the MessageThreads table on the server. */
(function(){
 'use strict';
 if(/\/Admin\//i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)))return;
 const isCustomer=/\/Customer\//i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname));
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const css='.eb-chat{position:fixed;right:18px;bottom:18px;z-index:2147483001;width:min(360px,calc(100vw - 32px));height:min(480px,calc(100vh - 40px));background:#fff;border-radius:16px;box-shadow:0 18px 48px rgba(60,10,20,.28);display:flex;flex-direction:column;overflow:hidden;font-family:inherit}'+
  '.eb-chat header{background:#700B12;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px}.eb-chat header b{font-size:15px}.eb-chat header button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}'+
  '.eb-chat-list{flex:1;overflow:auto;padding:12px;background:#FAF6F0;display:flex;flex-direction:column;gap:8px}.eb-chat-msg{max-width:80%;padding:8px 11px;border-radius:12px;font-size:14px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word}'+
  '.eb-chat-msg.me{align-self:flex-end;background:#700B12;color:#fff;border-bottom-right-radius:4px}.eb-chat-msg.them{align-self:flex-start;background:#fff;color:#2b1a1a;border:1px solid #eadad6;border-bottom-left-radius:4px}.eb-chat-msg small{display:block;opacity:.7;font-size:11px;margin-top:3px}'+
  '.eb-chat-empty{margin:auto;color:#7a6060;font-size:13px;text-align:center}.eb-chat form{display:flex;gap:8px;padding:10px;border-top:1px solid #eadad6}.eb-chat textarea{flex:1;resize:none;height:42px;border:1px solid #dcc7c2;border-radius:10px;padding:9px;font:inherit;font-size:14px}'+
  '.eb-chat form button{background:#700B12;color:#fff;border:0;border-radius:10px;padding:0 14px;font-weight:600;cursor:pointer}.eb-chat-error{color:#9b1c1c;font-size:12px;padding:0 12px 8px}';
 let panel=null,state=null;
 function list(){try{const l=EventBoxAuth.read(state?.key||'customerShopMessages',[]);return Array.isArray(l)?l:[];}catch(_){return [];}}
 function save(l){return EventBoxAuth.write(state.key,l);}
 function find(l){if(state.key==='supportMessages'&&!state.threadId)return l[0];return l.find(t=>String(t.id)===String(state.threadId)||(state.shopId&&(String(t.shopOwnerId)===String(state.shopId)||String(t.providerId)===String(state.shopId))));}
 function render(){
  const t=find(list());
  if(t)state.threadId=t.id;
  if(state.key==='supportMessages'){
   const ar=localStorage.getItem('eb-lang')==='ar',threads=list();
   let picker=panel.querySelector('.eb-support-threads');
   if(!picker){const area=document.createElement('div');area.className='eb-support-topic';const label=document.createElement('label');label.htmlFor='eloraSupportTopic';picker=document.createElement('select');picker.id='eloraSupportTopic';picker.className='eb-support-threads';const help=document.createElement('small');area.append(label,picker,help);panel.querySelector('header').after(area);picker.onchange=()=>{if(list().length)state.threadId=picker.value;else state.subject=picker.value;render()};}
   picker.previousElementSibling.textContent=ar?(threads.length?'محادثات الدعم':'موضوع المحادثة'):(threads.length?'Support conversations':'Conversation topic');
   picker.nextElementSibling.textContent=ar?'اختر المحادثة أو موضوع الرسالة.':'Choose a conversation or a topic for your message.';
   picker.replaceChildren(...(threads.length?threads.map(thread=>{const option=document.createElement('option');option.value=thread.id;option.textContent=(thread.subject||(ar?'استفسار عام':'General inquiry'))+(thread.unread?' ('+thread.unread+')':'');option.selected=String(thread.id)===String(state.threadId);return option}):['General inquiry','Orders','Products','Subscription'].map((value,index)=>{const option=document.createElement('option');option.value=value;option.textContent=ar?['استفسار عام','الطلبات','المنتجات','الاشتراك'][index]:value;option.selected=(state.subject||'General inquiry')===value;return option})));
  }
  const box=panel.querySelector('.eb-chat-list');
  const nearBottom=box.scrollHeight-box.scrollTop-box.clientHeight<80,oldTop=box.scrollTop;
  const msgs=t?.messages||[];
  box.innerHTML=msgs.length?msgs.map(m=>`<div class="eb-chat-msg ${m.sender==='customer'?'me':'them'}">${esc(m.text)}${window.EloraAttachmentMarkup(m.attachment)}<small>${esc(m.date?new Date(m.date).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'')}</small></div>`).join(''):'<p class="eb-chat-empty">'+(state.key==='supportMessages'?'Tell us how we can help. The Élora team will reply here.':'Ask the shop about a product, custom order or delivery. They will reply here.')+'</p>';
  if(state.key==='supportMessages'&&!msgs.length){
   const ar=localStorage.getItem('eb-lang')==='ar';
   box.innerHTML='<div class="eb-support-empty"><span class="eb-support-empty-icon"><i class="fa-regular fa-comments" aria-hidden="true"></i></span><h3>'+(ar?'كيف نقدر نساعدك؟':'How can we help?')+'</h3><p>'+(ar?'أرسل رسالتك، وفريق إيلورا سيرد عليك هنا.':'Send us a message. Our team will reply here.')+'</p><div class="eb-support-suggestions"></div></div>';
   if(!t)['Orders','Products','Subscription'].forEach((topic,index)=>{const button=document.createElement('button');button.type='button';button.textContent=ar?['الطلبات','المنتجات','الاشتراك'][index]:topic;button.onclick=()=>{state.subject=topic;render();panel.querySelector('textarea').focus()};box.querySelector('.eb-support-suggestions').append(button)});
  }
  box.scrollTop=nearBottom?box.scrollHeight:oldTop;
  if(t&&Number(t.unread)>0){const l=list();const x=find(l);if(x){x.unread=0;save(l);}}
 }
 function open(opts){
  const signedIn=window.EventBoxAuth&&(isCustomer?EventBoxAuth.customerLoggedIn?.():EventBoxAuth.current?.());
  if(!signedIn){location.href=isCustomer?'customer-login.html':'../../Customer/customer.html/customer-login.html';return;}
  state={key:opts.key||'customerShopMessages',shopId:opts.shopId||null,threadId:opts.threadId||null,shopName:opts.shopName||'Shop',subject:opts.subject||'',product:opts.product||null,onClose:opts.onClose||null};
  if(!document.getElementById('eb-chat-css')){const s=document.createElement('style');s.id='eb-chat-css';s.textContent=css;document.head.appendChild(s);}
  panel?.remove();
  panel=document.createElement('section');panel.className='eb-chat';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Messages with '+state.shopName);
  panel.innerHTML=`<header><b>${esc(state.shopName)}</b><button type="button" aria-label="Close chat">×</button></header><div class="eb-chat-list" aria-live="polite"></div><p class="eb-chat-error" hidden></p><form><label class="shop-chat-attach" aria-label="Attach image or document" title="Attach image or document"><i class="fa-solid fa-paperclip" aria-hidden="true"></i><input type="file" class="shop-chat-file" aria-label="Attach image or document" accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,text/plain,text/csv"></label><span class="shop-chat-preview"></span><textarea maxlength="2000" placeholder="Write a message…" aria-label="Message"></textarea><button type="submit">Send</button></form>`;
  document.body.appendChild(panel);panel.setAttribute('translate','no');if(localStorage.getItem('eb-lang')==='ar'){panel.dir='rtl';panel.querySelector('header b').textContent=state.key==='supportMessages'?'فريق إيلورا':state.shopName;panel.querySelector('header button').setAttribute('aria-label','إغلاق');panel.querySelector('textarea').placeholder='اكتب رسالة…';panel.querySelector('textarea').setAttribute('aria-label','الرسالة');panel.querySelector('[type=submit]').textContent='إرسال'}
  if(state.key==='supportMessages'){
   panel.classList.add('eb-support-chat');
   if(!document.getElementById('elora-support-design')){const link=document.createElement('link');link.id='elora-support-design';link.rel='stylesheet';link.href='/Share/elora-support-chat.css?v=1';document.head.append(link)}
   const ar=localStorage.getItem('eb-lang')==='ar',header=panel.querySelector('header'),title=header.querySelector('b');
   title.textContent=ar?'دعم إيلورا':'Élora Support';
   const identity=document.createElement('div');identity.className='eb-support-identity';
   const icon=document.createElement('span');icon.className='eb-support-icon';icon.innerHTML='<i class="fa-solid fa-headset" aria-hidden="true"></i>';
   const copy=document.createElement('div');const subtitle=document.createElement('p');subtitle.textContent=ar?'نحن هنا لمساعدتك':'We’re here to help';const status=document.createElement('small');status.textContent=ar?'فريق الدعم':'Team support';copy.append(title,subtitle,status);identity.append(icon,copy);header.prepend(identity);
   const send=panel.querySelector('[type=submit]');send.innerHTML='<i class="fa-regular fa-paper-plane" aria-hidden="true"></i><span>'+(ar?'إرسال':'Send')+'</span>';
   const footer=document.createElement('p');footer.className='eb-support-footnote';footer.textContent=ar?'يمكنك الرجوع لهذه المحادثة في أي وقت.':'You can return to this conversation anytime.';panel.append(footer);
   panel.querySelector('.shop-chat-attach').setAttribute('aria-label',ar?'إرفاق صورة أو ملف':'Attach image or document');
  }
  const finish=()=>{const callback=state?.onClose;panel?.remove();panel=null;callback?.();};
  panel.querySelector('header button').onclick=finish;
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish();}if(e.key==='Tab'){e.stopPropagation();const nodes=[...panel.querySelectorAll('button,input,select,textarea,a')].filter(n=>!n.disabled&&n.getClientRects().length),first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}});
  if(state.product){const context=document.createElement('div');context.className='eb-chat-product';const picture=document.createElement('img');picture.alt='';picture.style.cssText='width:48px;height:48px;object-fit:cover;border-radius:8px';try{const u=new URL(state.product.image,location.href);if(['http:','https:'].includes(u.protocol))picture.src=u.href;}catch(_){}const caption=document.createElement('a');caption.href='/Customer/customer.html/customer-product-details.html?id='+encodeURIComponent(state.product.id);caption.target='_blank';caption.rel='noopener';caption.textContent=state.product.name+' · '+Number(state.product.price).toFixed(2)+' JOD';const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove product attachment');remove.onclick=()=>{state.product=null;context.remove();};context.style.cssText='display:flex;gap:10px;align-items:center;padding:10px;border-bottom:1px solid var(--eb-soft-gray)';context.append(picture,caption,remove);panel.querySelector('form').before(context);}
  const err=panel.querySelector('.eb-chat-error'),input=panel.querySelector('textarea');
  if(opts.draftText)input.value=String(opts.draftText).slice(0,2000); // Editable draft only; Send remains a customer action.
  const fileInput=panel.querySelector('.shop-chat-file'),preview=panel.querySelector('.shop-chat-preview');fileInput.onchange=()=>{preview.replaceChildren();if(!fileInput.files[0])return;const name=document.createElement('span');name.textContent=fileInput.files[0].name;const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.onclick=()=>{fileInput.value='';preview.replaceChildren()};preview.append(name,remove)};
  let sending=false;panel.querySelector('form').onsubmit=async e=>{
   e.preventDefault();err.hidden=true;
   const draft=input.value.trim(),file=fileInput.files[0];if(sending||(!draft&&!file&&!state.product))return;const context=state.product;const text=[draft,context?'Product: '+context.name+' | '+Number(context.price).toFixed(2)+' JOD\n'+new URL('/Customer/customer.html/customer-product-details.html?id='+encodeURIComponent(context.id),location.origin).href:''].filter(Boolean).join('\n\n');if(text.length>2000){err.textContent='Please shorten your message.';err.hidden=false;return;}const send=panel.querySelector('[type=submit]');sending=true;if(send)send.disabled=true;let attachment;try{if(file){if(file.size>1024*1024||!['image/png','image/jpeg','image/webp','image/gif','application/pdf','text/plain','text/csv'].includes(file.type))throw Error('Choose an image, PDF, text or CSV under 1 MB.');attachment=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({name:file.name,type:file.type,size:file.size,dataUrl:reader.result});reader.onerror=()=>reject(Error('Could not read attachment'));reader.readAsDataURL(file)})}}catch(error){err.textContent=error.message;err.hidden=false;sending=false;if(send)send.disabled=false;return;}
   const l=list();let t=find(l);
   const msg={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),sender:'customer',text,attachment,productId:context?.id,date:new Date().toISOString()};
   if(!t){t={id:'chat_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),shopOwnerId:state.shopId,shopName:state.shopName,subject:state.subject||(state.key==='supportMessages'?'General inquiry':''),unread:0,messages:[]};l.unshift(t);}
   t.messages=(t.messages||[]).concat(msg);
   try{if(!save(l))throw Error('Your message could not be sent.');}catch(error){err.textContent=error.message;err.hidden=false;sending=false;if(send)send.disabled=false;return;}
   state.threadId=t.id;state.product=null;panel.querySelector('.eb-chat-product')?.remove();input.value='';fileInput.value='';preview.replaceChildren();sending=false;if(send)send.disabled=false;render();
  };
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();panel.querySelector('form').requestSubmit();}});
  render();input.focus();
 }
 window.EventBoxShopChat={open,support:(subject,threadId)=>open({key:'supportMessages',shopName:'Élora team',subject:subject||'Support',threadId}),threads:list};
 window.addEventListener('eventbox:data-changed',()=>{if(panel&&!document.hidden)render()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel){panel.remove();panel=null}});
 // Any element with data-support-chat opens the support chat (help / contact pages).
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-support-chat]');if(b){e.preventDefault();window.EventBoxShopChat.support(b.dataset.supportChat||'Support');}});
 const supportDeep=new URLSearchParams(location.search).get('supportChat');if(supportDeep)window.addEventListener('load',()=>window.EventBoxShopChat.support('Support',supportDeep));
 // Deep link from a notification: ...?shopChat=<conversation id>
 const deep=new URLSearchParams(location.search).get('shopChat');
 if(deep)window.addEventListener('load',()=>{const t=list().find(x=>String(x.id)===deep);if(t)open({threadId:t.id,shopId:t.shopOwnerId,shopName:t.shopName});});
})();

/* Compact customer actions: retain the same nodes, ids, handlers and counters. */
(function(){
 'use strict';
 function compact(){
  if(!/\/Customer\//i.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)))return;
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

/* Shared customer AI entry point: the single Élora AI Assistant launcher (shopping + support). The panel script and styles load on first use. */
(()=>{if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).startsWith('/Customer/')||window.top!==window.self)return;function mount(){if(document.querySelector('.el-ai-toggle'))return;const arabic=localStorage.getItem('eb-lang')==='ar';const a=document.createElement('button');a.type='button';a.className='el-ai-toggle notranslate';a.title=arabic?'مساعد إيلورا الذكي':'Élora AI Assistant';a.setAttribute('aria-label',a.title);a.setAttribute('aria-haspopup','dialog');a.setAttribute('aria-controls','eloraAssistant');a.setAttribute('aria-expanded','false');let loading=null;const load=()=>loading||(loading=new Promise((ok,fail)=>{const css=document.createElement('link');css.rel='stylesheet';css.href='/Customer/customer.css/elora-ai.css?v=ai-8';document.head.append(css);const js=document.createElement('script');js.src='/Customer/customer.js/elora-assistant.js?v=ai-6';js.onload=ok;js.onerror=()=>{loading=null;fail()};document.body.append(js)}));a.addEventListener('click',async()=>{try{await load();window.EloraAssistant.attach(a);window.EloraAssistant.toggle()}catch(_){location.href='customer-ai-recommendation.html'}});a.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/><path d="M20 2v5m-2.5-2.5h5"/></svg>';document.body.append(a);const back=()=>{try{return JSON.parse(sessionStorage.getItem('elora-ai-return')||'null')?.page===location.pathname+location.search}catch(_){return false}};if(back())load().then(()=>{window.EloraAssistant.attach(a);window.EloraAssistant.comeBack()}).catch(()=>{});window.addEventListener('pageshow',e=>{if(e.persisted&&back())sessionStorage.removeItem('elora-ai-return')});const style=document.createElement('style');style.textContent='.el-ai-toggle{position:fixed;left:18px;bottom:calc(130px + env(safe-area-inset-bottom,0px));z-index:2147482999;width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:var(--eb-primary-pink);color:var(--eb-card-bg);border:1px solid var(--eb-soft-gray);box-shadow:var(--shadow);text-decoration:none;transition:background-color 200ms}.el-ai-toggle:hover,.el-ai-toggle:active{background:color-mix(in srgb,var(--eb-primary-pink) 88%,var(--eb-card-bg));color:var(--eb-card-bg)}.el-ai-toggle:focus-visible{outline:2px solid var(--eb-primary-pink);outline-offset:4px}body:has(dialog[open]) .el-ai-toggle,body.fl-drawer-open .el-ai-toggle,.el-ai-toggle[aria-expanded=true]{visibility:hidden}.el-ai-toggle{cursor:pointer;padding:0;font:inherit}';document.head.append(style)}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount()})();

/* Local translations for targeted interface controls. User-generated names/content are excluded. */
(()=>{if(!/^\/Customer\/.*customer-(coordinator-details|wishlist|ai-recommendation|budget-preferences|ai-suggestions)\.html$/.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)))return;function mount(){if(localStorage.getItem('eb-lang')!=='ar')return;document.documentElement.dir='rtl';const translations={'My Favorites':'مفضلتي','Keep everything you love in one place.':'احتفظ بكل ما تحبه في مكان واحد.','Saved Items':'العناصر المحفوظة','Services & Packages':'الخدمات والباقات','Portfolio':'معرض الأعمال','About':'نبذة','Message Coordinator':'مراسلة المنسق','Check Availability':'عرض المواعيد المتاحة','Request this service':'طلب الخدمة','All':'الكل','Photos':'الصور','Videos':'الفيديو','No portfolio media has been shared yet.':'لم تُضف أعمال إلى المعرض بعد.','View Details':'عرض التفاصيل','Add to Cart':'إضافة إلى السلة','Book Now':'احجز الآن','Close':'إغلاق','Message Shop':'مراسلة المتجر','Remove from favorites':'إزالة من المفضلة','Your favorites are waiting.':'مفضلتك بانتظارك.','Save the products and services you love to find them easily later.':'احفظ المنتجات والخدمات التي تحبها لتجدها بسهولة لاحقًا.','Explore Categories':'تصفح الفئات','Start Recommendation':'ابدأ التوصيات','Tell Us About the Occasion':'أخبرنا عن المناسبة','Choose Occasion':'اختر المناسبة','Set Budget':'حدد الميزانية','Add Preferences':'أضف التفضيلات','Get Suggestions':'احصل على اقتراحات','Occasion':'المناسبة','Budget':'الميزانية','Age':'العمر','Relationship':'صلة القرابة','Interests':'الاهتمامات','Additional notes':'ملاحظات إضافية','All Categories':'كل الفئات','Sort by':'ترتيب حسب','Price: Low to High':'السعر: من الأقل للأعلى','Price: High to Low':'السعر: من الأعلى للأقل','Name':'الاسم','Search favorites…':'ابحث في المفضلة…','Request a Date':'طلب موعد','Location or venue':'الموقع أو القاعة','Event details':'تفاصيل المناسبة','Send booking request':'إرسال طلب الحجز','Available':'متاح','Few spots':'أماكن محدودة','Booked':'محجوز','Closed':'غير متاح'};function translate(){const roots=[document.querySelector('main'),...document.querySelectorAll('dialog')].filter(Boolean);for(const root of roots){const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode()){const node=walker.currentNode;if(node.parentElement.closest('.public-service h3,.public-service p,.coordinator-hero-copy h1,.coordinator-hero-copy p,.coordinator-about p,.favorite-card h3,.favorite-reviews article,textarea,input,script,style'))continue;const text=node.nodeValue.trim();if(translations[text])nodes.push([node,node.nodeValue.replace(text,translations[text])])}nodes.forEach(([node,value])=>node.nodeValue=value);root.querySelectorAll('[placeholder],[aria-label]').forEach(el=>{for(const attr of ['placeholder','aria-label']){const value=el.getAttribute(attr);if(translations[value])el.setAttribute(attr,translations[value])}})}}translate();new MutationObserver(translate).observe(document.body,{childList:true,subtree:true})}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount()})();

/* A small entry point on existing role message pages; the same support channel is reused. */
document.addEventListener('DOMContentLoaded',()=>{if(!/\/(Customer|shopOwner|EventCoordinator)\//.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))||!/(messages|inbox)\.html$/.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))||!window.EventBoxShopChat)return;const host=document.querySelector('main header,main .page-header,main');if(!host||document.getElementById('eloraTeamMessages'))return;const button=document.createElement('button');button.type='button';button.id='eloraTeamMessages';button.className='btn btn-outline';button.textContent=localStorage.getItem('eb-lang')==='ar'?'رسائل فريق إيلورا':'Élora team messages';button.onclick=()=>window.EventBoxShopChat.support();host.append(button)});

/* Arabic labels for the shared customer navbar. The Google widget above stays the page-wide translator, but it is an external
   service that may translate nothing (observed after reloads), so the navbar's own fixed labels are set here and marked
   notranslate. Only exact, known labels are replaced; names, e-mails and counts are left untouched. */
(()=>{if(!/^\/Customer\//.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname))||window.top!==window.self)return;
 const ar={'Home':'الرئيسية','Shop':'تسوّق الهدايا','Services & Experiences':'الخدمات والتجارب','Activities':'الورش والأنشطة','Categories':'التصنيفات','Gifts':'هدايا','Cakes':'كعكات','Chocolate':'الشوكولاتة','Flowers':'زهور','Venues':'أماكن','Photography':'التصوير الفوتوغرافي','Events':'الأحداث','Ready Packages':'حزم جاهزة','Build Your Package':'صمّم باكجك','How It Works':'كيف يعمل','About Us':'نبذة عنا','Contact Us':'اتصل بنا','Login':'تسجيل الدخول','YOUR ACCOUNT':'حسابك','Your account':'حسابك','Wishlist':'المفضلة','Notifications':'الإشعارات','My Account':'حسابي','Logout':'تسجيل الخروج','Search':'بحث','Cart':'السلة','Account menu':'قائمة الحساب','Open menu':'فتح القائمة','Élora home':'الصفحة الرئيسية لإيلورا'};
 function apply(nav){const w=document.createTreeWalker(nav,NodeFilter.SHOW_TEXT);const todo=[];while(w.nextNode()){const n=w.currentNode,v=n.nodeValue.trim();if(ar[v])todo.push([n,v]);}
  todo.forEach(([n,v])=>{n.nodeValue=n.nodeValue.replace(v,ar[v]);const el=n.parentElement;if(el&&!el.classList.contains('notranslate')){el.classList.add('notranslate');el.setAttribute('translate','no');}});
  nav.querySelectorAll('[aria-label],[title],[placeholder]').forEach(el=>{for(const a of ['aria-label','title','placeholder']){const v=el.getAttribute(a);if(!v)continue;const m=v.match(/^Cart \((\d+)\)$/),n=v.match(/^(\d+) cart items?$/);if(m)el.setAttribute(a,'السلة ('+m[1]+')');else if(n)el.setAttribute(a,n[1]+' عنصر في السلة');else if(ar[v])el.setAttribute(a,ar[v]);}});}
 // Messages written by the registration and password recovery scripts after the page was translated.
 const formPage=/customer-(register|forgot-password)(\.html)?$/.test(((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname));
 if(formPage)Object.assign(ar,{"Back":"رجوع","Please enter your first name.":"أدخل الاسم الأول.","Please enter your last name.":"أدخل اسم العائلة.","Please enter your email.":"أدخل البريد الإلكتروني.","Please enter a valid email.":"أدخل بريدًا إلكترونيًا صحيحًا.","Please enter a valid email address.":"أدخل بريدًا إلكترونيًا صحيحًا.","Please enter your phone number.":"أدخل رقم الهاتف.","Please enter a password.":"أدخل كلمة المرور.","Please confirm your password.":"أكّد كلمة المرور.","Passwords do not match.":"كلمتا المرور غير متطابقتين.","You must accept the account terms.":"يجب الموافقة على شروط الحساب.","Password must be at least 8 characters and include an uppercase letter and a number.":"كلمة المرور يجب أن تكون 8 أحرف على الأقل، وفيها حرف كبير ورقم.","An active account already uses this email.":"يوجد حساب بهذا البريد الإلكتروني.","Account created successfully. Redirecting...":"تم إنشاء الحساب. جارٍ تحويلك…","Too many attempts. Please wait a minute and try again.":"محاولات كثيرة. انتظر دقيقة ثم حاول مجددًا.","We couldn't reach the server. Check your connection and try again.":"تعذر الوصول إلى الخادم. تحقق من الاتصال وحاول مجددًا.","If an account exists for this email, we've sent a link to reset the password. The link works for 1 hour.":"إذا كان هناك حساب بهذا البريد، فقد أرسلنا رابطًا لإعادة تعيين كلمة المرور. الرابط صالح لمدة ساعة.","This reset link is not valid. Please request a new one.":"رابط إعادة التعيين غير صالح. اطلب رابطًا جديدًا.","This reset link has expired or was already used. Please request a new one.":"انتهت صلاحية الرابط أو تم استخدامه. اطلب رابطًا جديدًا."});
 function mount(){if(localStorage.getItem('eb-lang')!=='ar')return;const nav=formPage?document.body:document.querySelector('.navbar');if(!nav)return;let busy=false;const run=()=>{if(busy)return;busy=true;try{apply(nav);}finally{busy=false;}};run();new MutationObserver(run).observe(nav,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','title']});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();})();

/* Account menu actions are handled before page-specific close/toggle listeners. */
(function(){
 if(!((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname).startsWith('/Customer/'))return;
 window.addEventListener('click',function(event){
  const panel=document.getElementById('accountDropdown');
  const action=event.target.closest?.('#accountDropdown a,#accountDropdown button');
  if(!panel||!action)return;
  const auth=window.EventBoxAuth;if(!auth)return;
  const id=action.id;
  if(id==='logoutBtn'||action.classList.contains('dropdown-logout')){
   event.preventDefault();event.stopImmediatePropagation();window.EventBoxCustomerSignOut();return;
  }
  const destination=id==='wishlistBtn'?'customer-wishlist.html':id==='customerNotificationsLink'?'customer-notifications.html':action.getAttribute('href');
  if(!destination)return;
  const url=new URL(destination,location.href);if(url.origin!==location.origin)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(!auth.requireCustomer(url.pathname+url.search+url.hash))return;
  if(url.pathname===((window.EloraPagePath && window.EloraPagePath()) || window.location.pathname)&&url.hash==='#profile')document.querySelector('[data-account-section="profile"]')?.click();
  else location.assign(url.href);
 },true);
})();
