/* Additive homepage merchandising; reads the existing SQL-backed catalogue bridge only. */
(()=>{'use strict';const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function picture(p){const value=p.image||p.imageUrl;try{const url=new URL(value,location.href);if(value&&(['http:','https:'].includes(url.protocol)||/^data:image\/(png|jpeg|webp|gif);base64,/i.test(value)))return url.href;}catch{}return '../../Share/home-categories/gifts.png';}
function mount(){const root=document.getElementById('elHomeInspiration');if(root)root.dir=localStorage.getItem('eb-lang')==='ar'?'rtl':'ltr';
// These sections carry their own Arabic copy, so they never depend on the online page translator.
if(root&&localStorage.getItem('eb-lang')==='ar')root.querySelectorAll('.el-cat-band [data-ar],#elInspireArrivals [data-ar]').forEach(node=>{node.textContent=node.dataset.ar;node.lang='ar';node.classList.add('notranslate');node.setAttribute('translate','no');});
const section=document.getElementById('elInspireArrivals'),track=document.getElementById('elLatestProducts'),M=window.EventBoxMarketplace;if(!section||!track||!M)return;
let signature='';function render(){try{const seen=new Set();const available=M.products().filter(p=>{if(!p.id||p.isDemo||seen.has(String(p.id))||!M.productCategoryNames().includes(p.category)||!M.catalogueVisible(p)||p.availability===false||Number(p.stockQuantity??p.stock)<=0||!Number.isFinite(Number(p.price)))return false;seen.add(String(p.id));return true;}).sort((a,b)=>(Date.parse(b.createdAt||b.created||'')||0)-(Date.parse(a.createdAt||a.created||'')||0));const cake=available.find(p=>p.id==='prd_4f4cf887-68cd-4bcd-9fd3-454251b24987'&&p.category==='Cakes')||available.find(p=>p.category==='Cakes');const products=[cake,(available.find(p=>p.id==='prd_eb841d9f-7fb7-495a-9ccc-f6c796781cfa'&&p.category==='Gifts')||available.find(p=>p.category==='Gifts')),(available.find(p=>p.id==='prd_a8999417-f4a5-478d-828a-4f3841ba06de'&&p.category==='Flowers')||available.find(p=>p.category==='Flowers'))].filter(Boolean);section.hidden=!products.length;
// Unchanged data: keep the cards so focus, hover and a running cart request are not interrupted.
const next=JSON.stringify(products.map(p=>[p.id,p.name,p.price,p.image||p.imageUrl,p.variants?.length]));if(next===signature)return;signature=next;
track.replaceChildren(...products.map(card));}catch{section.hidden=true;}}
const ar=localStorage.getItem('eb-lang')==='ar',bag='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12H4L5 8Zm4 2V7a3 3 0 0 1 6 0v3"/></svg>';
// Some stored names contain the whole name twice in a row; show it once. The record itself is not changed.
function displayName(p){const name=String(p.name??'').trim(),twice=/^(.{10,}?)\s*\1$/.exec(name);return twice?twice[1].trim():name;}
function card(p){const item=document.createElement('li'),name=displayName(p),href='customer-product-details.html?id='+encodeURIComponent(p.id),options=!!p.variants?.length;item.className='el-new-item';
const label=(options?(ar?'اختر خيارات ':'Choose options for '):(ar?'أضف إلى السلة: ':'Add to cart: '))+name;
const detailsId='el-new-details-'+encodeURIComponent(p.id);
item.innerHTML='<button type="button" class="el-new-photo" aria-expanded="false" aria-controls="'+esc(detailsId)+'" aria-label="'+esc((ar?'عرض تفاصيل ':'Show details for ')+name)+'"><img src="'+esc(picture(p))+'" alt="" loading="lazy"></button><div class="el-new-foot" id="'+esc(detailsId)+'" hidden><div class="el-new-info"><h3><a href="'+esc(href)+'">'+esc(name)+'</a></h3><strong class="notranslate" translate="no" dir="ltr">'+Number(p.price).toFixed(2)+' JOD</strong></div>'
+(options?'<a class="el-new-bag notranslate" translate="no" href="'+esc(href)+'" aria-label="'+esc(label)+'">'+bag+'</a>':'<button type="button" class="el-new-bag notranslate" translate="no" data-new-cart="'+esc(p.id)+'" aria-label="'+esc(label)+'">'+bag+'</button>')+'</div>';
item.querySelector('img').addEventListener('error',e=>{e.target.src='../../Share/home-categories/gifts.png';},{once:true});
const photo=item.querySelector('.el-new-photo');photo.onclick=()=>{const open=photo.getAttribute('aria-expanded')!=='true';photo.setAttribute('aria-expanded',String(open));photo.setAttribute('aria-label',(ar?(open?'إخفاء تفاصيل ':'عرض تفاصيل '):(open?'Hide details for ':'Show details for '))+name);item.querySelector('.el-new-foot').hidden=!open;};
const button=item.querySelector('[data-new-cart]');if(button)button.onclick=async()=>{if(button.getAttribute('aria-busy')==='true')return;const commerce=window.EloraCommerce;if(!commerce){location.href=href;return;}button.setAttribute('aria-busy','true');
try{await commerce.add({...p,quantity:1,options:{}},{opener:button,focusSelector:'[data-new-cart="'+CSS.escape(String(p.id))+'"]'});}catch(error){commerce.announce(error.message);}finally{button.removeAttribute('aria-busy');}};
return item;}
window.addEventListener('eventbox:data-changed',render);render();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();})();
