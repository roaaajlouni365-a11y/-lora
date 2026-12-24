/* Read-only homepage merchandising from the existing marketplace. */
(function(){
'use strict';
const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function picture(product){
 const raw=product.image||product.imageUrl||(Array.isArray(product.images)?product.images[0]:'');
 const fallback='../../Share/categories/'+({Gifts:'gifts',Flowers:'flowers',Cakes:'cakes'}[product.category]||'gifts')+'.jpg';
 if(typeof raw!=='string'||!raw.trim())return fallback;
 try{const u=new URL(raw,location.href);if(['http:','https:'].includes(u.protocol)||/^data:image\/(png|jpeg|webp);base64,/i.test(raw))return u.href;}catch(_){}
 return fallback;
}
function card(p){
 return '<a class="home-picked-card" href="customer-product-details.html?id='+encodeURIComponent(p.id)+'"><div class="home-picked-image"><img src="'+escape(picture(p))+'" alt="'+escape(p.name)+'" loading="lazy"></div><span class="home-picked-category">'+escape(p.category)+'</span><h3>'+escape(p.name)+'</h3><div class="home-picked-bottom"><span>'+Number(p.price).toFixed(2)+' JOD</span><span aria-hidden="true">↗</span></div></a>';
}
function render(){
 const section=document.getElementById('homePickedSection'),grid=document.getElementById('homePickedGrid'),market=window.EventBoxMarketplace;
 if(!section||!grid||!market)return;
 try{
  const shops=new Set(market.shops(true).map(s=>String(s.id)));
  const products=market.products().filter(p=>p.id&&!p.isDemo&&market.productCategoryNames().includes(p.category)&&market.catalogueVisible(p)&&shops.has(String(market.ownerFor(p)?.id))&&Number(p.stockQuantity??p.stock)>0&&Number.isFinite(Number(p.price))&&Number(p.price)>=0);
  const first=products.slice(0,4);
  section.hidden=!products.length;
  grid.style.setProperty('--picked-count',String(first.length||1));
  grid.innerHTML=first.map(card).join('');
  let rows=section.querySelector('.home-picked-rows');
  if(!rows){rows=document.createElement('div');rows.className='home-picked-rows';section.append(rows);}
  const ar=localStorage.getItem('eb-lang')==='ar';
  rows.innerHTML=[['Flowers',ar?'الورود':'Flowers'],['Cakes',ar?'الكيك':'Cakes']].map(([category,title])=>{
   const items=products.filter(p=>p.category===category).slice(0,4);
   if(!items.length)return '';
   return '<section class="home-picked-row" aria-label="'+escape(title)+'"><div class="home-clean-heading"><h2>'+escape(title)+'</h2><a href="customer-category-products.html?category='+category+'">'+(ar?'عرض الكل':'Explore all')+' ↗</a></div><div class="home-picked-grid">'+items.map(card).join('')+'</div></section>';
  }).join('');
  section.querySelectorAll('.home-picked-image img').forEach(image=>image.addEventListener('error',function(){this.src='../../Share/categories/gifts.jpg';},{once:true}));
 }catch(error){console.error('Homepage product rows:',error);section.hidden=true;}
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
window.addEventListener('eventbox:data-changed',render);window.addEventListener('storage',render);
})();

// Match chapter height to the actual navigation and flash each divider once on entry.
(function(){
 const header=document.querySelector('header.navbar');
 const sections=[...document.querySelectorAll('main>section:not(.el-story)')];
 if(!header||!sections.length)return;
 function fit(){document.documentElement.style.setProperty('--el-home-nav-height',Math.ceil(header.getBoundingClientRect().height)+'px');}
 fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(header);
 window.addEventListener('resize',fit,{passive:true});
 if(window.IntersectionObserver){
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('home-section-seen');observer.unobserve(entry.target);}});},{threshold:.12});
  sections.forEach(section=>observer.observe(section));
 }
})();
