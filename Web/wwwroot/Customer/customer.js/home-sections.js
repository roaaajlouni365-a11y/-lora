/* Homepage sections: live products and published reviews from the marketplace state. No sample data. */
(function(){
'use strict';
const root=document.getElementById('homeSections');if(!root)return;
const M=window.EventBoxMarketplace,A=window.EventBoxAuth;
const $=id=>document.getElementById(id);
const ar=localStorage.getItem('eb-lang')==='ar';
const t=(en,arabic)=>ar?arabic:en;
const still=matchMedia('(prefers-reduced-motion: reduce)');

// Fixed copy has its own Arabic, so the page does not depend on the translation service.
if(ar){
 root.dir='rtl';document.querySelector('footer.footer')?.setAttribute('dir','rtl');
 document.querySelectorAll('#homeSections [data-ar],footer.footer [data-ar]').forEach(node=>{node.textContent=node.dataset.ar;node.lang='ar';node.classList.add('notranslate');node.setAttribute('translate','no');});
 root.querySelectorAll('[data-ar-label]').forEach(node=>node.setAttribute('aria-label',node.dataset.arLabel));
}

function el(tag,attributes,...children){
 const node=document.createElement(tag);
 for(const [key,value] of Object.entries(attributes||{}))if(value!=null&&value!==false)node.setAttribute(key,value===true?'':value);
 node.append(...children.filter(child=>child!=null));
 return node;
}
const icon=(path,name)=>{const box=document.createElement('template');box.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"'+(name?' class="'+name+'"':'')+'><path d="'+path+'"/></svg>';return box.content.firstChild;};
const HEART='M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.500 15.400 12 20 12 20Z';
const BAG='M5.500 8h13l1 12h-15ZM9 10V7a3 3 0 0 1 6 0v3';
const QUOTE='M4 18V11.500C4 8 6 5.800 9.500 5v2.400C7.900 8 7.200 9 7.200 10.500H10V18Zm10 0V11.500C14 8 16 5.800 19.500 5v2.400c-1.600.6-2.300 1.600-2.300 3.100H20V18Z';
// A few records hold their name typed twice in a row; show it once.
function cleanName(value){const name=String(value||'').trim(),half=name.length/2;return half>3&&Number.isInteger(half)&&name.slice(0,half)===name.slice(half)?name.slice(0,half):name;}
function safeUrl(raw){if(!raw)return '';try{const url=new URL(raw,location.href);return ['http:','https:'].includes(url.protocol)||/^data:image\/(png|jpeg|webp);base64,/i.test(raw)?url.href:'';}catch(_){return '';}}
const sample=record=>record.isDemo||/^demo_/.test(String(record.id));

// ---------- 02: the activity circle shows an activity customers can really open ----------
function renderActivity(){
 const image=$('ehActivityPhoto');
 const activity=M.services(true).find(s=>!sample(s)&&M.catalogueVisible(s)&&/activit|workshop|painting|craft/i.test((s.category||'')+' '+(s.name||''))&&safeUrl(s.image||s.imageUrl||''));
 if(!activity)return;
 const src=safeUrl(activity.image||activity.imageUrl);if(image.src!==src)image.src=src;
}

// ---------- 03: products ----------
const track=$('ehProducts'),prev=$('ehPrev'),next=$('ehNext');
let products=[];
const picture=p=>safeUrl(p.image||p.imageUrl||(Array.isArray(p.images)?p.images[0]?.url||p.images[0]:'')||'');
function pickProducts(){
 const shops=new Set(M.shops(true).map(shop=>String(shop.id)));
 const live=M.products().filter(p=>p.id&&!sample(p)&&M.productCategoryNames().includes(p.category)&&M.catalogueVisible(p)&&shops.has(String(M.ownerFor(p)?.id))&&p.availability!==false&&Number(p.stockQuantity??p.stock)>0&&Number(p.price)>0&&picture(p));
 // One from each category in turn keeps the collection mixed.
 const groups=['Flowers','Cakes','Gifts','Chocolate'].map(category=>live.filter(p=>p.category===category));
 const mix=[];for(let i=0;mix.length<8&&groups.some(group=>group[i]);i++)for(const group of groups)if(group[i]&&mix.length<8)mix.push(group[i]);
 return mix;
}
const saved=p=>{const user=A.current();return !!(user&&A.customerLoggedIn()&&A.getWishlist(user.id).some(x=>String(x.id)===String(p.id)));};
const line=p=>({id:p.id,productSourceKey:p.__source,name:p.name,category:p.category,price:Number(p.price),image:picture(p),quantity:1,providerName:p.providerName,variantId:null,options:{}});
function syncHearts(){
 track.querySelectorAll('.eh-heart').forEach(button=>{
  const p=products.find(x=>String(x.id)===button.dataset.id);if(!p)return;const on=saved(p),name=cleanName(p.name);
  button.setAttribute('aria-pressed',String(on));
  button.setAttribute('aria-label',on?t('Remove '+name+' from wishlist','إزالة '+name+' من المفضلة'):t('Save '+name+' to wishlist','حفظ '+name+' في المفضلة'));
 });
}
function wish(p){
 if(!A.customerLoggedIn()){A.write('eb.pendingShopping',{kind:'wishlist',item:line(p),returnUrl:'/Customer/customer-home'});location.assign('/Customer/customer-login');return;}
 const user=A.current(),rows=A.getWishlist(user.id);
 if(A.saveWishlist(user.id,saved(p)?rows.filter(x=>String(x.id)!==String(p.id)):[...rows,line(p)])===false)window.EloraCommerce.announce(t('Wishlist could not be saved.','تعذر حفظ المفضلة.'));
 syncHearts();
}
async function add(p,button){
 button.disabled=true;
 try{await window.EloraCommerce.add(line(p),{opener:button});}
 catch(error){window.EloraCommerce.announce(error.message);}
 finally{button.disabled=false;}
}
function productCard(p){
 const name=cleanName(p.name),url='/Customer/customer-product-details?id='+encodeURIComponent(p.id);
 const image=el('img',{src:picture(p),alt:name,loading:'lazy',decoding:'async',width:600,height:600});
 const heart=el('button',{type:'button',class:'eh-heart','data-id':p.id},icon(HEART));heart.onclick=()=>wish(p);
 let action;
 if(!p.variants?.length){action=el('button',{type:'button',class:'eh-add','aria-label':t('Add '+name+' to cart','إضافة '+name+' إلى السلة')},icon(BAG));action.onclick=()=>add(p,action);}
 return el('li',{class:'eh-item'},
  el('a',{class:'eh-photo',href:url,tabindex:-1,'aria-hidden':'true'},image),heart,
  el('div',{class:'eh-item-row'},el('div',{},el('h3',{class:'notranslate',translate:'no'},el('a',{href:url},name)),el('p',{class:'eh-price notranslate',translate:'no',dir:'ltr'},Number(p.price).toFixed(2)+' JOD')),action));
}
function syncArrows(){
 const max=track.scrollWidth-track.clientWidth,at=Math.abs(track.scrollLeft);
 prev.hidden=next.hidden=max<2;prev.disabled=at<2;next.disabled=at>max-2;
}
function move(direction){track.scrollBy({left:direction*(ar?-1:1)*track.clientWidth,behavior:still.matches?'instant':'smooth'});}
prev.onclick=()=>move(-1);next.onclick=()=>move(1);
track.addEventListener('scroll',syncArrows,{passive:true});new ResizeObserver(syncArrows).observe(track);
let productKey='';
function renderProducts(){
 const chosen=pickProducts(),key=JSON.stringify(chosen.map(p=>[p.id,p.name,p.price,p.image]));
 products=chosen;
 if(key!==productKey||!key){productKey=key;track.replaceChildren(...chosen.map(productCard));}
 track.classList.toggle('is-few',chosen.length<4);
 $('ehProductsEmpty').hidden=chosen.length>0;syncHearts();syncArrows();
}

// ---------- 06: published reviews only ----------
const host=$('ehReviews'),more=$('ehReviewsMore');let limit=6;
function publicReviews(){
 let rows=[];try{rows=JSON.parse(localStorage.getItem('reviews')||'[]');}catch(_){}
 return (Array.isArray(rows)?rows:[]).filter(r=>r&&!sample(r)&&['Published','Approved'].includes(String(r.status))&&String(r.comment||'').trim())
  .sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0));
}
function reviewCard(r){
 const name=String(r.customerName||'').trim()||t('ÉLORA customer','أحد عملاء إيلورا'),stars=Math.min(5,Math.max(0,Math.round(Number(r.rating)||0)));
 const about=cleanName(r.targetName);
 const rating=stars?el('span',{class:'eh-stars',role:'img','aria-label':t(stars+' out of 5','التقييم '+stars+' من 5')},'★'.repeat(stars)):null;
 if(rating&&stars<5)rating.append(el('i',{},'★'.repeat(5-stars)));
 return el('article',{class:'eh-review'},
  el('header',{},el('span',{class:'eh-avatar','aria-hidden':'true'},[...name][0].toLocaleUpperCase()),
   el('div',{},el('strong',{class:'eh-who notranslate',translate:'no',dir:'auto'},name),about?el('span',{class:'eh-what notranslate',translate:'no',dir:'auto'},about):null),icon(QUOTE,'eh-quote')),
  el('blockquote',{class:'notranslate',translate:'no',dir:'auto'},String(r.comment).trim()),rating);
}
function renderReviews(){
 const all=publicReviews(),shown=all.slice(0,limit);
 const columns=Math.min(shown.length,matchMedia('(max-width:760px)').matches?1:matchMedia('(max-width:960px)').matches?2:3);
 const lanes=Array.from({length:columns},()=>el('div',{class:'eh-col'}));
 shown.forEach((review,i)=>lanes[i%columns].append(reviewCard(review)));
 host.replaceChildren(...lanes);host.hidden=!shown.length;
 $('ehReviewsEmpty').hidden=shown.length>0;more.hidden=all.length<=limit;
}
more.onclick=()=>{limit+=6;renderReviews();};
for(const width of ['(max-width:760px)','(max-width:960px)'])matchMedia(width).addEventListener('change',renderReviews);

function render(){for(const draw of [renderActivity,renderProducts,renderReviews])try{draw();}catch(error){console.error('Homepage section:',error);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render,{once:true});else render();
window.addEventListener('eventbox:data-changed',render);window.addEventListener('storage',render);

if('IntersectionObserver' in window&&!still.matches){
 root.classList.add('is-live');
 const seen=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-in');seen.unobserve(entry.target);}}),{rootMargin:'0px 0px -8% 0px'});
 root.querySelectorAll('[data-reveal]').forEach(node=>seen.observe(node));
}
})();
