(()=>{
'use strict';
const root=document.querySelector('.studio');if(!root)return;
const shop=root.dataset.role==='ShopOwner', prefix=shop?'/shopOwner':'/Customer', api=prefix+'/api/ai/studio';
const $=id=>document.getElementById(id);
let lang='en', settings={dna:[],recipients:[]};
// Customer pages share the site language button; the shop owner page keeps its own.
const ownControls=!!document.getElementById('studio-lang');
try{lang=localStorage.getItem(ownControls?'eb.studio.language':'eb-lang')||'en'}catch(_){}
const tr=(en,ar)=>lang==='ar'?ar:en;
const occasionAr={'Birthday':'عيد ميلاد','Graduation':'تخرج','Wedding':'زفاف','Anniversary':'ذكرى سنوية','Engagement':'خطوبة',"Mother's Day":'عيد الأم','Congratulations':'تهنئة','Thank You':'شكر','Just Because':'بدون مناسبة'};
function translate(){document.documentElement.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';root.querySelectorAll('[data-en][data-ar]').forEach(e=>e.textContent=e.dataset[lang]);if(ownControls)$('studio-lang').textContent=lang==='ar'?'English':'العربية';
root.querySelectorAll('#dna-occasion option').forEach(o=>o.textContent=lang==='ar'?(occasionAr[o.value]||o.value):o.value)}
if(ownControls)$('studio-lang').onclick=()=>{lang=lang==='ar'?'en':'ar';try{localStorage.setItem('eb.studio.language',lang)}catch(_){}translate()};
if(ownControls)$('studio-theme').onclick=()=>window.EloraTheme?.toggle();translate();
function token(){const key='XSRF-TOKEN-'+root.dataset.role+'=';return decodeURIComponent(document.cookie.split('; ').find(c=>c.startsWith(key))?.slice(key.length)||'')}
function status(s){$('studio-status').textContent=s||''}
async function call(path,data){const res=await fetch(api+'/'+path,{method:data?'POST':'GET',credentials:'same-origin',headers:data?{'Content-Type':'application/json','X-XSRF-TOKEN':token()}:{} ,body:data?JSON.stringify(data):undefined});
if(!res.ok){let m;try{m=(await res.json()).message}catch(_){}throw Error(m||tr('Request failed. Please sign in and try again.','تعذر الطلب. سجل الدخول وحاول مجددًا.'))}return res.json()}
async function run(button,work){if(button)button.disabled=true;const busy=tr('Working…','جارٍ العمل…');status(busy);try{await work();if($('studio-status').textContent===busy)status('')}catch(e){status(e.message)}finally{if(button)button.disabled=false}}
function node(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e}
function card(parent,title,detail){const c=node('article',null,'studio-card');c.append(node('strong',title));if(detail)c.append(node('p',detail));parent.append(c);return c}
function link(c,text,url){const a=node('a',text);a.href=url;c.append(a)}
const productUrl=id=>'/Customer/customer-product-details?id='+encodeURIComponent(id);
// What the customer sees here is kept for this browser tab, so opening a product and coming back does not lose it. It belongs to one
// account: another customer (or nobody) signed in starts empty.
const KEEP='elora-studio-view',me=()=>{const u=!shop&&window.EventBoxAuth?.current?.();return u?String(u.id):''};
let view={};try{const v=JSON.parse(sessionStorage.getItem(KEEP)||'null');if(v&&me()&&v.owner===me())view=v;else sessionStorage.removeItem(KEEP)}catch(_){}
function keep(more){if(!me())return;view={...view,...more,owner:me()};try{sessionStorage.setItem(KEEP,JSON.stringify(view))}catch(_){}}
if(!shop){
function fillDna(){const d=settings.dna.find(x=>x.recipientId===$('dna-recipient').value);$('dna-interests').value=d?.interests||'';$('dna-avoid').value=d?.avoid||'';$('dna-occasion').value=d?.occasion||'Just Because';$('dna-consent').checked=!!d}
async function loadSettings(){settings=await call('settings');const sel=$('dna-recipient'),prev=sel.value;sel.replaceChildren();for(const r of settings.recipients){const o=node('option',r.name);o.value=r.id;sel.append(o)}const nobody=!settings.recipients.length;if($('dna-empty')){$('dna-empty').hidden=!nobody;$('dna-form').hidden=nobody}if([...sel.options].some(o=>o.value===prev))sel.value=prev;fillDna();}
$('dna-recipient').onchange=fillDna;
$('save-dna').onclick=()=>run($('save-dna'),async()=>{if(!$('dna-consent').checked)throw Error(tr('Consent is required.','الموافقة مطلوبة.'));await call('dna',{recipientId:$('dna-recipient').value,interests:$('dna-interests').value,avoid:$('dna-avoid').value,occasion:$('dna-occasion').value,consent:true});await loadSettings()});
$('remove-dna').onclick=()=>run($('remove-dna'),async()=>{await call('dna',{recipientId:$('dna-recipient').value,consent:false});await loadSettings()});
$('gift-find').onclick=()=>run($('gift-find'),async()=>{const recipient=$('dna-recipient').value,budget=$('gift-budget').value,gifts=await call('gifts',{recipientId:recipient,budget:Number(budget),language:lang});showGifts(gifts);keep({gifts,recipient,budget})});
function showGifts(r){const out=$('gift-result');out.replaceChildren(node('p',r.summary));const grid=node('div',null,'studio-cards');out.append(grid);for(const p of r.recommendations||[]){const c=card(grid,p.name,p.price+' JOD · '+p.reason);link(c,tr('View product','عرض المنتج'),productUrl(p.productId))}}
addEventListener('pagehide',()=>{if(view.owner)keep({top:scrollY})});
run(null,async()=>{await loadSettings();
if(view.gifts&&[...$('dna-recipient').options].some(o=>o.value===view.recipient)){$('dna-recipient').value=view.recipient;fillDna();$('gift-budget').value=view.budget;showGifts(view.gifts)}
const top=view.top;if(top)requestAnimationFrame(()=>scrollTo(0,top))});
}else{
// Store Copilot. A draft belongs to the product it was written for, so changing the product never mixes them up.
const repo=()=>window.EventBoxShopProducts,LIMIT=1000,drafts=new Map(),undo=new Map();let data={products:[],sales:[],trends:[]};
const chosen=()=>$('shop-product').value,record=id=>{try{return repo().get(id)}catch(_){return null}};
function photo(p){const raw=String(p?.image||p?.imageUrl||''),old=raw.match(/<img\b[^>]*src\s*=\s*["']([^"']+)["']/i),src=old?old[1]:raw;return /^(https?:|\/|\.\.?\/|data:image\/)/i.test(src)?src:''}
function buttons(){const id=chosen(),text=$('copy-result').value.trim(),now=(record(id)?.description||'').trim();
$('copy-count').textContent=text.length+' / '+LIMIT;$('copy-count').classList.toggle('is-over',text.length>LIMIT);
$('use-copy').disabled=!text||text.length>LIMIT||text===now||!record(id);$('copy-text').disabled=!text;$('copy-promotion').disabled=!$('promotion-result').value.trim();$('undo-copy').hidden=!undo.has(id)}
function show(){const id=chosen(),p=data.products.find(x=>x.id===id),r=record(id),sold=data.sales.find(x=>x.productId===id),trend=data.trends.find(x=>x.productId===id),d=drafts.get(id);
$('shop-item').hidden=$('shop-stats').hidden=!p;$('shop-empty').hidden=!!p;$('make-copy').disabled=!p;$('shop-product').disabled=!p;
if(p){$('shop-name').textContent=p.name;$('shop-meta').textContent=[r?.category,Number(p.price).toFixed(2)+' JOD'].filter(Boolean).join(' · ');
const box=$('shop-photo'),src=photo(r);box.replaceChildren();if(src){const img=node('img');img.src=src;img.alt='';img.onerror=()=>img.remove();box.append(img)}
$('stat-stock').textContent=p.stock+(p.stock<=5?' · '+tr('Low','منخفض'):'');$('stat-stock').classList.toggle('is-low',p.stock<=5);$('stat-units').textContent=sold?.quantity||0;$('stat-value').textContent=(sold?.orderedValue||0).toFixed(2)+' JOD';
$('stat-recent').textContent=trend?.recentUnits||0;$('stat-previous').textContent=tr('Previous 30 days: ','الـ30 يومًا السابقة: ')+(trend?.previousUnits||0)}
$('current-description').textContent=r?.description?.trim()||tr('No description yet.','لا يوجد وصف بعد.');
$('copy-result').value=d?.description||'';$('promotion-result').value=d?.promotion||'';$('copy-result').disabled=$('promotion-result').disabled=!p;$('copy-saved').textContent='';buttons()}
function remember(){drafts.set(chosen(),{description:$('copy-result').value,promotion:$('promotion-result').value});$('copy-saved').textContent='';buttons()}
$('copy-result').oninput=$('promotion-result').oninput=remember;$('shop-product').onchange=show;
function write(id,text){repo().update(id,{description:text},{},window.EventBoxAuth.current().id)}
$('make-copy').onclick=()=>run($('make-copy'),async()=>{const id=chosen();status(tr('Writing… this can take up to a minute.','جارٍ الكتابة… قد تستغرق دقيقة.'));
const r=await call('copy',{productId:id,language:lang});if(!r.draft)throw Error(tr('AI unavailable. Please try again.','المودل غير متاح. حاول مجددًا.'));
drafts.set(id,{description:r.draft,promotion:r.promotion||''});if(chosen()===id)show();status(tr('Draft ready. Review it before using it.','المسودة جاهزة. راجعها قبل استخدامها.'))});
function save(text,done,after){const id=chosen();try{write(id,text);after(id);$('current-description').textContent=text||tr('No description yet.','لا يوجد وصف بعد.');buttons();$('copy-saved').classList.remove('is-error');$('copy-saved').textContent=done}
catch(e){$('copy-saved').classList.add('is-error');$('copy-saved').textContent=e.message}}
$('use-copy').onclick=()=>{const before=record(chosen())?.description||'';save($('copy-result').value.trim(),tr('Saved to the product.','تم الحفظ على المنتج.'),id=>undo.set(id,before))};
$('undo-copy').onclick=()=>save(undo.get(chosen())||'',tr('The earlier description is back.','رجع الوصف السابق.'),id=>undo.delete(id));
async function copy(text){try{await navigator.clipboard.writeText(text);status(tr('Copied.','تم النسخ.'))}catch(_){status(tr('Could not copy. Select the text and copy it.','تعذر النسخ. حدد النص وانسخه.'))}}
$('copy-text').onclick=()=>copy($('copy-result').value.trim());$('copy-promotion').onclick=()=>copy($('promotion-result').value.trim());
show();$('shop-empty').hidden=true;
run(null,async()=>{data=await call('shop');for(const p of data.products){const o=node('option',p.name);o.value=p.id;$('shop-product').append(o)}show()});
}
})();
