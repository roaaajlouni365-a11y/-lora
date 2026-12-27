(()=>{
'use strict';
const root=document.querySelector('.studio');if(!root)return;
const shop=root.dataset.role==='ShopOwner', prefix=shop?'/shopOwner':'/Customer', api=prefix+'/api/ai/studio';
const $=id=>document.getElementById(id);
let lang='en', settings={dna:[],recipients:[],calendar:false};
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
function moodIllustration(colors){
const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
svg.setAttribute('viewBox','0 0 720 245');svg.setAttribute('class','studio-illustration');svg.setAttribute('role','img');svg.setAttribute('aria-label',tr('Celebration color illustration','تصور ألوان المناسبة'));
function shape(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));svg.append(e);return e}
const [a,b,c,d]=colors;
shape('rect',{width:720,height:245,rx:16,fill:d});
shape('path',{d:'M32 213V95a79 79 0 0 1 158 0v118Z',fill:c});
shape('path',{d:'M54 213V101a57 57 0 0 1 114 0v112Z',fill:b});
shape('path',{d:'M208 213V118a62 62 0 0 1 124 0v95Z',fill:a,opacity:'.8'});
shape('ellipse',{cx:365,cy:216,rx:322,ry:12,fill:a,opacity:'.22'});
for(const [x,y] of [[385,120],[470,87],[553,135],[622,102]]){
shape('path',{d:'M'+x+' 210 V'+y,stroke:a,'stroke-width':3,fill:'none'});
shape('path',{d:'M'+x+' 174 q-24 -24 -30 -16 q8 20 30 24 M'+x+' 160 q20 -26 28 -22 q-4 17 -28 29',fill:b});
for(let i=0;i<6;i++){const angle=i*Math.PI/3;shape('ellipse',{cx:x+13*Math.cos(angle),cy:y+13*Math.sin(angle),rx:11,ry:8,fill:i%2?b:c,transform:'rotate('+(i*60)+' '+(x+13*Math.cos(angle))+' '+(y+13*Math.sin(angle))+')'})}
shape('circle',{cx:x,cy:y,r:6,fill:a});
shape('path',{d:'M'+(x-14)+' 197 q-5 10 3 18 h22 q8 -8 3 -18Z',fill:c});
}
return svg;
}
function showPlan(r){const out=$('plan-result');out.replaceChildren();
out.append(node('h2',tr('Your celebration','مناسبتك'),'studio-result-title'));
if(r.concept)out.append(node('p',r.concept));else out.append(node('p',tr('Creative palette based on your selected style.','لوحة ألوان حسب الطابع المختار.')));
if(r.palette?.length===4){
const colors=[...r.palette],preview=node('div');preview.append(moodIllustration(colors));out.append(preview);
const palette=node('div',null,'studio-palette');
colors.forEach((color,i)=>{const label=node('label',null,'studio-color'),sw=node('input'),hex=node('span',color);sw.type='color';sw.value=color;
sw.setAttribute('aria-label',tr('Edit color','تعديل اللون')+' '+(i+1));sw.oninput=()=>{colors[i]=sw.value;hex.textContent=sw.value;preview.replaceChildren(moodIllustration(colors))};label.append(sw,hex);palette.append(label)});
out.append(palette)}
const total=node('p');out.append(total);
const cards=node('div',null,'studio-cards');out.append(cards);
const selected=new Map();function update(){const sum=[...selected.values()].reduce((a,b)=>a+b,0);total.textContent=tr('Selected total','المجموع المختار')+' '+sum.toFixed(2)+' JOD · '+tr('Remaining','المتبقي')+' '+(r.budget-sum).toFixed(2)+' JOD'}
for(const line of r.plan.lines||[]){if(!line.item){card(cards,line.category,line.note||tr('No suitable product found.','لم نجد منتجًا مناسبًا.'));continue}
let p=line.item;const c=node('article',null,'studio-card');cards.append(c);
const key='line:'+line.category;const label=node('label',null,'studio-check'),check=node('input');check.type='checkbox';check.checked=true;selected.set(key,p.lineTotal);label.append(check,node('span',tr('Include','ضمّن')));
const content=node('div');function render(){content.replaceChildren();if(p.imageUrl && (/^\/[^/]/.test(p.imageUrl)||/^https?:\/\//.test(p.imageUrl))){const img=node('img');img.src=p.imageUrl;img.alt='';img.loading='lazy';content.append(img)}
content.append(node('strong',p.name),node('p',line.category+' · '+p.lineTotal+' JOD'));link(content,tr('View product','عرض المنتج'),productUrl(p.productId))}
render();c.append(content,label);if(p.quantity>1)c.append(node('p',tr('Quantity','الكمية')+': '+p.quantity));if(line.note)c.append(node('p',line.note));
check.onchange=()=>{if(check.checked){const sum=[...selected.values()].reduce((a,b)=>a+b,0);if(sum+p.lineTotal>r.budget){check.checked=false;status(tr('Over budget','تجاوز الميزانية'));return}selected.set(key,p.lineTotal)}else selected.delete(key);update()};
if(line.lowerCost?.length){const options=node('select');options.setAttribute('aria-label',tr('Choose an alternative','اختر بديلًا')+' '+line.category);
const choices=[line.item,...line.lowerCost];choices.forEach((x,i)=>{const o=node('option',x.name+' · '+x.lineTotal+' JOD');o.value=String(i);options.append(o)});
options.onchange=()=>{const next=choices[Number(options.value)],sum=[...selected.values()].reduce((a,b)=>a+b,0)-(selected.get(key)||0);
if(check.checked&&sum+next.lineTotal>r.budget){options.value=String(choices.indexOf(p));status(tr('Over budget','تجاوز الميزانية'));return}
p=next;if(check.checked)selected.set(key,p.lineTotal);render();update()};c.append(options)}
}update();
out.append(node('p',r.plan.note));
out.append(node('h2',tr('Coordinator matches','منسقون مقترحون'),'studio-result-title'));
if(!r.matches?.length)out.append(node('p',tr('No matching coordinators found.','لا يوجد منسق مطابق.')));
const m=node('div',null,'studio-cards');out.append(m);
for(const s of r.matches||[]){const c=card(m,s.name,s.provider+' · '+(s.price==null?tr('Quote required','يتطلب عرض سعر'):s.price+' JOD')+' · ★ '+s.rating.toFixed(1));
if(s.times?.length)c.append(node('p',tr('Possible times (Amman)','أوقات محتملة بتوقيت عمّان')+': '+s.times.join(' · ')+' · '+s.durationMinutes+' min'));
link(c,tr('View service','عرض الخدمة'),'/Customer/customer-coordinator-details?id='+encodeURIComponent(s.id));
if(s.price!=null){const label=node('label',null,'studio-check'),check=node('input');check.type='checkbox';label.append(check,node('span',tr('Include coordinator estimate','ضم تقدير المنسق')));c.append(label);check.onchange=()=>{if(check.checked){const sum=[...selected.values()].reduce((a,b)=>a+b,0);if(sum+s.price>r.budget){check.checked=false;status(tr('Over budget','تجاوز الميزانية'));return}m.querySelectorAll('input').forEach(x=>{if(x!==check)x.checked=false});selected.set('coordinator',s.price)}else selected.delete('coordinator');update()}}}
out.append(node('p',tr('Confirm the exact time and final price on the service page. Delivery is calculated at checkout.','أكد الوقت والسعر النهائي في صفحة الخدمة. تُحسب تكلفة التوصيل عند الدفع.')))}
if(!shop){
root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{root.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));['planner','dna','calendar'].forEach(id=>$(id).hidden=id!==b.dataset.tab);status('');keep({tab:b.dataset.tab});if(b.dataset.tab==='calendar')run(null,loadCalendar)});
let categoriesLoaded=false,categoryPromise;
async function loadCategories(){if(categoriesLoaded)return;if(categoryPromise)return categoryPromise;
categoryPromise=(async()=>{const names=await call('categories');const box=$('category-options');box.replaceChildren();for(const name of names){const group=node('div',null,'studio-category'),label=node('label',null,'studio-check'),include=node('input'),priority=node('input');include.type=priority.type='checkbox';include.dataset.category=name;priority.dataset.priority=name;priority.disabled=true;
const qlabel=node('label',null,'studio-check'),qty=node('input');qty.type='number';qty.min='1';qty.max='99';qty.value='1';qty.disabled=true;qty.dataset.quantity=name;qlabel.append(node('span',tr('Quantity','الكمية')),qty);
include.onchange=()=>{priority.disabled=qty.disabled=!include.checked;if(!include.checked)priority.checked=false};label.append(include,node('span',name),priority,node('span',tr('Priority','أولوية')));group.append(label,qlabel);box.append(group)}categoriesLoaded=true})();
try{await categoryPromise}finally{categoryPromise=null}}
document.querySelector('#plan-form details').ontoggle=e=>{if(e.target.open&&!categoriesLoaded)run(null,loadCategories)};
function planInput(){const f=new FormData($('plan-form'));const categories=[...root.querySelectorAll('[data-category]:checked')].map(x=>x.dataset.category),priorities=[...root.querySelectorAll('[data-priority]:checked')].map(x=>x.dataset.priority);
const quantities=Object.fromEntries([...root.querySelectorAll('[data-quantity]:not(:disabled)')].map(x=>[x.dataset.quantity,Number(x.value)||1]));return {occasion:f.get('occasion'),city:f.get('city'),budget:Number(f.get('budget')),reserve:Number(f.get('reserve')),date:f.get('date'),time:f.get('time'),style:f.get('style'),categories,priorities,quantities,language:lang}}
$('plan-form').onsubmit=e=>{e.preventDefault();run(e.submitter,async()=>{const input=planInput(),plan=await call('plan',input);showPlan(plan);keep({plan,planForm:input})})};
$('save-plan').onclick=()=>run($('save-plan'),async()=>{if(!$('plan-form').reportValidity())return;await call('saved-plan',planInput());await loadSettings();status(tr('Settings saved.','تم حفظ الإعدادات.'));setTimeout(()=>status(''),2500)});
$('load-plan').onclick=()=>run($('load-plan'),async()=>{const p=settings.savedPlan;if(!p)return;const f=$('plan-form');for(const k of ['occasion','city','budget','reserve','date','time','style'])f.elements[k].value=p[k]??'';await loadCategories();
root.querySelectorAll('[data-category]').forEach(x=>{x.checked=(p.categories||[]).includes(x.dataset.category);x.dispatchEvent(new Event('change'))});
root.querySelectorAll('[data-priority]').forEach(x=>x.checked=!x.disabled&&(p.priorities||[]).includes(x.dataset.priority));
root.querySelectorAll('[data-quantity]').forEach(x=>x.value=p.quantities?.[x.dataset.quantity]||1);$('plan-result').replaceChildren()});
$('remove-plan').onclick=()=>run($('remove-plan'),async()=>{await call('remove-saved-plan',{});await loadSettings()}).then(()=>{$('remove-plan').disabled=!settings.savedPlan});
function fillDna(){const d=settings.dna.find(x=>x.recipientId===$('dna-recipient').value);$('dna-interests').value=d?.interests||'';$('dna-avoid').value=d?.avoid||'';$('dna-occasion').value=d?.occasion||'Just Because';$('dna-consent').checked=!!d}
async function loadSettings(){settings=await call('settings');const sel=$('dna-recipient'),prev=sel.value;sel.replaceChildren();for(const r of settings.recipients){const o=node('option',r.name);o.value=r.id;sel.append(o)}if([...sel.options].some(o=>o.value===prev))sel.value=prev;fillDna();$('calendar-consent').checked=settings.calendar;$('load-plan').disabled=$('remove-plan').disabled=!settings.savedPlan}
$('dna-recipient').onchange=fillDna;
$('save-dna').onclick=()=>run($('save-dna'),async()=>{if(!$('dna-consent').checked)throw Error(tr('Consent is required.','الموافقة مطلوبة.'));await call('dna',{recipientId:$('dna-recipient').value,interests:$('dna-interests').value,avoid:$('dna-avoid').value,occasion:$('dna-occasion').value,consent:true});await loadSettings()});
$('remove-dna').onclick=()=>run($('remove-dna'),async()=>{await call('dna',{recipientId:$('dna-recipient').value,consent:false});await loadSettings()});
$('gift-find').onclick=()=>run($('gift-find'),async()=>{const recipient=$('dna-recipient').value,budget=$('gift-budget').value,gifts=await call('gifts',{recipientId:recipient,budget:Number(budget),language:lang});showGifts(gifts);keep({gifts,recipient,budget})});
function showGifts(r){const out=$('gift-result');out.replaceChildren(node('p',r.summary));const grid=node('div',null,'studio-cards');out.append(grid);for(const p of r.recommendations||[]){const c=card(grid,p.name,p.price+' JOD · '+p.reason);link(c,tr('View product','عرض المنتج'),productUrl(p.productId))}}
async function loadCalendar(){const r=await call('calendar');const out=$('calendar-result');out.replaceChildren();if(r.enabled&&!r.occasions.length)out.append(node('p',tr('No occasions in the next 90 days.','لا توجد مناسبات خلال 90 يومًا.')));
for(const item of r.occasions){const c=card(out,item.occasion,item.date+' · '+item.days+' '+tr('days left','يوم متبقٍ'));
const advice={prepare:tr('Start planning and check coordinator availability.','ابدأ التخطيط وتحقق من توفر المنسقين.'),choose:tr('Choose gifts and review delivery options.','اختر الهدايا وراجع خيارات التوصيل.'),confirm:tr('Confirm bookings and delivery details.','أكد الحجوزات وتفاصيل التوصيل.')};c.append(node('p',advice[item.stage]||''));
const b=node('button',tr('Plan this occasion','خطط للمناسبة'));c.append(b);b.onclick=()=>{const f=$('plan-form');f.elements.occasion.value=item.occasion;f.elements.date.value=item.date;f.elements.time.value='';if(item.budget)f.elements.budget.value=item.budget;root.querySelector('[data-tab=planner]').click()};
const ideas=node('button',tr('AI preparation checklist','قائمة تجهيز بالذكاء الاصطناعي'));const list=node('ul');c.append(ideas,list);
ideas.onclick=()=>run(ideas,async()=>{const result=await call('calendar/ideas',{id:item.id,language:lang});list.replaceChildren();
if(!result.steps?.length)throw Error(tr('AI is unavailable. Try again shortly.','المودل غير متاح. حاول بعد قليل.'));
for(const step of result.steps)list.append(node('li',step))})}}
$('save-calendar').onclick=()=>run($('save-calendar'),async()=>{await call('calendar',{consent:$('calendar-consent').checked});await loadCalendar()});
addEventListener('pagehide',()=>{if(view.owner)keep({top:scrollY})});
run(null,async()=>{await loadSettings();
if(view.planForm)for(const k of ['occasion','city','budget','reserve','date','time','style'])$('plan-form').elements[k].value=view.planForm[k]??'';
if(view.plan)showPlan(view.plan);
if(view.gifts&&[...$('dna-recipient').options].some(o=>o.value===view.recipient)){$('dna-recipient').value=view.recipient;fillDna();$('gift-budget').value=view.budget;showGifts(view.gifts)}
const top=view.top;if(view.tab&&view.tab!=='planner')root.querySelector('[data-tab="'+view.tab+'"]')?.click();if(top)requestAnimationFrame(()=>scrollTo(0,top))});
}else{
let data;run(null,async()=>{data=await call('shop');for(const p of data.products){const o=node('option',p.name);o.value=p.id;$('shop-product').append(o)}function stats(){const p=data.products.find(x=>x.id===$('shop-product').value);const sold=data.sales.find(x=>x.productId===p?.id),trend=data.trends.find(x=>x.productId===p?.id);
$('shop-stats').textContent=p?tr('Stock','المخزون')+': '+p.stock+' · '+tr('Units ordered','الوحدات المطلوبة')+': '+(sold?.quantity||0)+' · '+tr('Order value','قيمة الطلبات')+': '+(sold?.orderedValue||0).toFixed(2)+' JOD'+(p.stock<=5?' · '+tr('Low stock','مخزون منخفض'):'')+' · '+tr('Last 30 days','آخر 30 يومًا')+': '+(trend?.recentUnits||0)+' / '+tr('Previous 30 days','الـ30 يومًا السابقة')+': '+(trend?.previousUnits||0):tr('No products yet.','لا توجد منتجات بعد.')} $('shop-product').onchange=stats;stats()});
$('make-copy').onclick=()=>run($('make-copy'),async()=>{const r=await call('copy',{productId:$('shop-product').value,language:lang});if(!r.draft)throw Error(tr('AI unavailable. Please try again.','المودل غير متاح. حاول مجددًا.'));$('copy-result').value=r.draft;$('promotion-result').value=r.promotion||''});
$('copy-text').onclick=()=>run($('copy-text'),async()=>navigator.clipboard.writeText($('copy-result').value+'\n\n'+$('promotion-result').value));
}
})();
