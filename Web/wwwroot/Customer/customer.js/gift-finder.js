/* Home: the curved line with the dragonfly, and the gift finder.
   The finder sends the same request as the gift assistant page; the server validates it and picks the products. */
(function(){
'use strict';
const page=document.querySelector('.gfx');if(!page)return;
const arabic=localStorage.getItem('eb-lang')==='ar',say=(en,ar)=>arabic?ar:en;
page.querySelectorAll('[data-ar-placeholder]').forEach(node=>{if(arabic)node.placeholder=node.dataset.arPlaceholder;});

/* ---------- curved line ---------- */
const art=page.querySelector('.aq-art'),lines=art.querySelector('.aq-lines'),first=art.querySelector('#aq-first'),second=art.querySelector('#aq-second'),fly=art.querySelector('.aq-fly');
const narrow=matchMedia('(max-width:860px)'),SVG='http://www.w3.org/2000/svg';
// Arabic letters join, so whole words sit on the curve instead of single letters.
function place(path,words){
 const nodes=words.split(' ').map(word=>{const node=document.createElementNS(SVG,'text');node.textContent=word;node.setAttribute('text-anchor','middle');lines.append(node);return node;});
 const widths=nodes.map(node=>node.getComputedTextLength()),gap=11,total=widths.reduce((sum,width)=>sum+width,gap*(nodes.length-1)),length=path.getTotalLength();
 let at=(length+total)/2;
 nodes.forEach((node,i)=>{
  const middle=at-widths[i]/2,point=path.getPointAtLength(middle),before=path.getPointAtLength(middle-4),after=path.getPointAtLength(middle+4);
  node.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${Math.atan2(after.y-before.y,after.x-before.x)*180/Math.PI})`);
  at-=widths[i]+gap;
 });
}
function lay(){
 const small=narrow.matches;
 art.setAttribute('viewBox',small?'0 0 380 400':'80 170 1040 345');
 first.setAttribute('d',small?'M24 92C110 14 270 14 356 92':'M108 312C190 212 360 202 482 306');
 second.setAttribute('d',small?'M20 330C110 402 270 402 360 330':'M762 408C900 436 1012 366 1090 212');
 fly.setAttribute('transform',small?'translate(-272 -72) scale(.8)':'');
 if(!arabic)return;
 lines.replaceChildren();lines.classList.add('is-arabic');
 // Read from the right: on a wide page the opening words take the right-hand curve.
 place(small?first:second,'منك الحب والمشاعر');place(small?second:first,'والباقي على إيلورا');
}
lay();narrow.addEventListener('change',lay);if(arabic)document.fonts?.load("600 40px 'Elora Arabic'",'منك').then(lay,()=>{});
new IntersectionObserver(([entry])=>art.classList.toggle('is-live',entry.isIntersecting)).observe(art);

/* ---------- gift finder ---------- */
const form=page.querySelector('.gf-card'),steps=[...form.querySelectorAll('.gf-step')],count=form.querySelector('.gf-count');
const back=form.querySelector('.gf-back'),next=form.querySelector('.gf-next'),status=form.querySelector('.gf-status'),chips=[...form.querySelectorAll('.gf-chips button')];
const field=name=>form.querySelector('#gf-'+name),KEY='eb.giftFinder',MOST=12;
// Everyday words for the choices the server knows. Anything else is sent in the customer's own words.
const WHO=[['Mother','أمي','mom','mum','mommy','ماما','والدتي','امي','الأم'],['Father','أبي','dad','daddy','بابا','والدي','أبوي','ابي','الأب'],['Sister','أختي','sis','اختي','الأخت'],['Brother','أخي','bro','أخوي','اخي','اخوي','الأخ'],
 ['Friend','صديقتي','best friend','صديقي','صاحبتي','صاحبي','صديق','صديقة'],['Partner','زوجتي','wife','husband','fiance','fiancé','fiancee','fiancée','زوجي','خطيبتي','خطيبي','الشريك'],['Colleague','زميلتي','coworker','co-worker','زميلي','زميل']];
const OCCASION=[["Mother's Day",'عيد الأم','mothers day','عيد الام'],['Birthday','عيد ميلاد','bday','عيد الميلاد'],['Graduation','تخرج','التخرج'],['Anniversary','ذكرى سنوية','ذكرى','الذكرى السنوية'],['Engagement','خطوبة','الخطوبة'],
 ['Wedding','زفاف','زواج','عرس','الزفاف'],['Congratulations','تهنئة','congrats','مبروك'],['Thank You','شكر','thanks'],['Just Because','بدون مناسبة','no occasion']];
const plain=text=>text.trim().toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g,' ');
const who=text=>{const said=plain(text).replace(/^my /,'');return WHO.find(row=>row.some(word=>plain(word)===said))?.[0]||'Other';};
const occasion=text=>{const said=' '+plain(text)+' ';return OCCASION.find(row=>row.some(word=>said.includes(' '+plain(word)+' ')))?.[0]||'Other';};
[['who',WHO],['occasion',OCCASION]].forEach(([name,rows])=>field(name+'-list').append(...rows.map(row=>new Option('',row[arabic?1:0]))));

let step=0,busy=false;
const signedIn=()=>!!window.EventBoxAuth?.customerLoggedIn();
const extra=()=>field('more').value.split(/[,،]/).map(text=>text.trim().slice(0,40)).filter(Boolean);
const chosen=()=>[...new Set([...chips.filter(chip=>chip.getAttribute('aria-pressed')==='true').map(chip=>chip.dataset.value),...extra()])];
function fault(name,message){field(name+'-error').textContent=message;field(name).setAttribute('aria-invalid',String(!!message));return !message;}
function paint(move){
 steps.forEach((node,i)=>{node.hidden=i!==step;});
 count.textContent=arabic?`الخطوة ${'١٢٣'[step]} من ٣`:`Step ${step+1} of 3`;
 back.hidden=step===0;status.textContent='';
 next.firstElementChild.textContent=step===2?say('Find Gifts','اعرض الهدايا'):say('Next','التالي');
 field('guest').hidden=signedIn();
 if(!move)return;
 steps[step].querySelector('h3').focus({preventScroll:true});
 const top=form.getBoundingClientRect().top;if(top<90)scrollBy({top:top-110,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function valid(){
 if(step===0)return fault('who',field('who').value.trim().length>1?'':say('Tell us who the gift is for.','اكتب لمن هذه الهدية.'))||void field('who').focus();
 if(step===1){
  const named=fault('occasion',field('occasion').value.trim().length>1?'':say('Tell us the occasion.','اكتب المناسبة.')),few=fault('more',chosen().length<=MOST?'':say('Choose up to 12 interests.','اختر ١٢ اهتمامًا كحد أقصى.'));
  if(!named)field('occasion').focus();else if(!few)field('more').focus();
  return named&&few;
 }
 const amount=Number(field('budget').value);
 return fault('budget',amount>=1&&amount<=5000?'':say('Enter a budget between 1 and 5000 JOD.','أدخل ميزانية بين ١ و٥٠٠٠ دينار.'))||void field('budget').focus();
}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify({who:field('who').value,age:field('age').value,occasion:field('occasion').value,picked:chips.filter(chip=>chip.getAttribute('aria-pressed')==='true').map(chip=>chip.dataset.value),more:field('more').value,budget:field('budget').value,step}));}catch(_){}}
function restore(){
 let saved;try{saved=JSON.parse(sessionStorage.getItem(KEY));}catch(_){}
 if(!saved)return;
 ['who','age','occasion','more','budget'].forEach(name=>{if(saved[name])field(name).value=saved[name];});
 chips.forEach(chip=>chip.setAttribute('aria-pressed',String((saved.picked||[]).includes(chip.dataset.value))));
 step=Math.min(2,Math.max(0,Number(saved.step)||0));
}
function signIn(){
 save();
 window.EventBoxAuth?.write('eb.pendingShopping',{kind:'page',returnUrl:'/Customer/customer-home#gift-finder'});
 location.assign('/Customer/customer-login');
}
async function find(){
 if(!signedIn()){signIn();return;}
 const person=who(field('who').value),event=occasion(field('occasion').value),likes=chosen();
 busy=true;next.disabled=back.disabled=true;status.textContent=say('Finding gifts that fit. This can take up to 40 seconds…','نبحث عن هدايا مناسبة. قد يستغرق ذلك حتى ٤٠ ثانية…');
 let reply;
 try{
  reply=await window.EventBoxGiftAI.recommend({occasion:event,occasionOther:event==='Other'?field('occasion').value.trim():'',relationship:person,relationshipOther:person==='Other'?field('who').value.trim():'',
   ageGroup:field('age').value,recipientAge:null,budget:Number(field('budget').value),interests:likes.length?likes:['Not Sure'],categories:[],notes:'',exclusions:[],restrictCategories:false,language:arabic?'ar':'en'});
 }catch(_){reply={ok:false};}
 busy=false;next.disabled=back.disabled=false;
 if(reply.ok&&reply.result){try{sessionStorage.removeItem(KEY);}catch(_){}location.assign('/Customer/customer-ai-suggestions?id='+encodeURIComponent(reply.result.id));return;}
 if(reply.status===401){signIn();return;}
 status.textContent=reply.message||say("We couldn't find gifts right now. Please try again.",'تعذر العثور على هدايا الآن. يرجى المحاولة مرة أخرى.');
}
chips.forEach(chip=>chip.addEventListener('click',()=>{chip.setAttribute('aria-pressed',String(chip.getAttribute('aria-pressed')!=='true'));if(chosen().length<=MOST)fault('more','');save();}));
form.addEventListener('input',event=>{const name=event.target.id.replace('gf-','');if(field(name+'-error'))fault(name,'');save();});
back.addEventListener('click',()=>{step--;paint(true);save();});
form.addEventListener('submit',event=>{event.preventDefault();if(busy||!valid())return;if(step<2){step++;paint(true);save();}else find();});
restore();paint(false);
// The boutique and products above this section grow as they load, so after sign-in hold it in view until the page settles or the visitor moves.
if(location.hash==='#gift-finder'){
 const hold=new ResizeObserver(()=>form.parentElement.scrollIntoView({behavior:'instant'}));
 const release=()=>hold.disconnect();
 hold.observe(document.querySelector('main'));
 ['wheel','touchstart','pointerdown','keydown'].forEach(type=>addEventListener(type,release,{once:true,passive:true}));
 setTimeout(release,12000);
}
})();
