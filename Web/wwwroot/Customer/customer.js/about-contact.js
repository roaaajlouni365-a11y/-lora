/* About: the contact form in steps. Messages go to the same inbox as the contact page. */
(function(){
'use strict';
const root=document.querySelector('#contact-us');if(!root)return;
const arabic=localStorage.getItem('eb-lang')==='ar',say=(en,ar)=>arabic?ar:en;
const form=root.querySelector('.gf-card'),steps=[...form.querySelectorAll('.gf-step')],count=form.querySelector('.gf-count'),status=form.querySelector('.gf-status');
const back=form.querySelector('.gf-back'),next=form.querySelector('.gf-next'),chips=[...form.querySelectorAll('.gf-chips button')];
const field=name=>form.querySelector('#cu-'+name),value=name=>field(name).value.trim();
const DONE=3;
let step=0,busy=false,id=null;

const user=window.EventBoxAuth?.current?.();
if(user?.role==='Customer'){
 field('name').value=user.name||[user.firstName,user.lastName].filter(Boolean).join(' ');
 field('email').value=user.email||'';field('phone').value=user.phone||'';
}
const picked=()=>chips.find(chip=>chip.getAttribute('aria-pressed')==='true')?.dataset.value||'';
function fault(name,message){field(name+'-error').textContent=message;field(name)?.setAttribute('aria-invalid',String(!!message));return !message;}
function paint(move){
 steps.forEach((node,i)=>{node.hidden=i!==step;});
 count.hidden=step===DONE;count.textContent=arabic?`الخطوة ${'١٢٣'[step]} من ٣`:`Step ${step+1} of 3`;
 back.hidden=step===0||step===DONE;status.textContent='';
 next.firstElementChild.textContent=step===DONE?say('Send another message','إرسال رسالة أخرى'):step===2?say('Send Message','إرسال الرسالة'):say('Next','التالي');
 if(!move)return;
 steps[step].querySelector('h3').focus({preventScroll:true});
 const top=form.getBoundingClientRect().top;if(top<90)scrollBy({top:top-110,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function valid(){
 if(step===0){
  const bad=[['name',value('name')?'':say('Enter your name.','اكتب اسمك.')],
   ['email',/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email'))?'':say('Enter a valid email address.','أدخل بريدًا إلكترونيًا صالحًا.')],
   ['phone',!value('phone')||/^\+?[0-9 ()-]{7,32}$/.test(value('phone'))?'':say('Enter a valid phone number.','أدخل رقم هاتف صالحًا.')]].filter(([name,message])=>!fault(name,message));
  if(bad.length)field(bad[0][0]).focus();
  return !bad.length;
 }
 if(step===1)return fault('type',picked()?'':say('Choose what your message is about.','اختر موضوع رسالتك.'))||void chips[0].focus();
 const size=value('message').length;
 return fault('message',size>=10&&size<=500?'':say('Write between 10 and 500 characters.','اكتب رسالة بين ١٠ و٥٠٠ حرف.'))||void field('message').focus();
}
async function send(){
 const failed=say('Your message could not be sent. Please try again.','تعذر إرسال الرسالة. حاول مرة أخرى.');
 busy=true;next.disabled=back.disabled=true;status.textContent=say('Sending…','جارٍ الإرسال…');
 let problem='';
 try{
  // The same id is kept for a retry, so one message is never saved twice.
  id||=crypto.randomUUID();
  const cookie=document.cookie.split('; ').find(text=>text.startsWith('XSRF-TOKEN-Customer='));
  if(!cookie)throw Error();
  const reply=await fetch('/Customer/api/sync',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-XSRF-TOKEN':decodeURIComponent(cookie.slice(cookie.indexOf('=')+1))},
   body:JSON.stringify({key:'contactMessages',value:[{id,fullName:value('name'),email:value('email'),phone:value('phone'),inquiryType:picked(),message:value('message'),createdAt:new Date().toISOString()}]})});
  const result=await reply.json().catch(()=>({}));
  if(!reply.ok||result.ok!==true)problem=(!arabic&&result.message)||failed;
 }catch(_){problem=failed;}
 busy=false;next.disabled=back.disabled=false;
 if(problem){status.textContent=problem;return;}
 id=null;step=DONE;paint(true);
}
function again(){field('message').value='';size();chips.forEach(chip=>chip.setAttribute('aria-pressed','false'));step=1;paint(true);}
function size(){field('length').textContent=field('message').value.length+' / 500';}
chips.forEach(chip=>chip.addEventListener('click',()=>{chips.forEach(other=>other.setAttribute('aria-pressed',String(other===chip)));fault('type','');}));
form.addEventListener('input',event=>{fault(event.target.id.replace('cu-',''),'');size();});
back.addEventListener('click',()=>{step--;paint(true);});
form.addEventListener('submit',event=>{
 event.preventDefault();if(busy)return;
 if(step===DONE){again();return;}
 if(!valid())return;
 if(step<2){step++;paint(true);}else send();
});
size();paint(false);
})();
