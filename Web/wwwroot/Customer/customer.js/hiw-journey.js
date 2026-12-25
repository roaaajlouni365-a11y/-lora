/* How It Works: turns the four step cards into a wheel driven by page scroll. */
(function(){
'use strict';
const section=document.getElementById('simpleJourney');if(!section)return;
// The steps carry their own Arabic, so they do not wait for the translation service.
if(localStorage.getItem('eb-lang')==='ar')document.querySelectorAll('.hiw-page [data-ar]').forEach(node=>{node.textContent=node.dataset.ar;node.lang='ar';node.classList.add('notranslate');node.setAttribute('translate','no');});
const track=section.querySelector('.hw-track'),stage=section.querySelector('.hw-stage'),canvas=section.querySelector('.hw-ticks');
const cards=[...section.querySelectorAll('.hw-card')],rolls=cards.map(card=>card.querySelector('.hw-roll'));
const still=matchMedia('(prefers-reduced-motion: reduce)');
const STEP=42*Math.PI/180,LAST=cards.length-1;
let width=0,height=0,radius=0,cardWidth=0,headHeight=0,apex=0,shown=null,frame=0;

// Whole numbers are cards standing upright at the top; the ease lets each one rest there for a moment.
function target(){
 const room=track.offsetHeight-innerHeight,raw=Math.min(1,Math.max(0,-track.getBoundingClientRect().top/room))*(LAST+.12);
 const step=Math.floor(raw),part=raw-step;
 return step+part+(part*part*(3-2*part)-part)*.7;
}
function measure(){
 // The viewport unit counts the scrollbar, so the real page width is used instead.
 section.style.setProperty('--hw-full',document.documentElement.clientWidth+'px');
 width=stage.clientWidth;height=stage.clientHeight;
 cardWidth=Math.round(Math.max(220,Math.min(350,width*.68,height*.4)));
 section.style.setProperty('--hw-card-w',cardWidth+'px');
 headHeight=cardWidth*.6;
 radius=Math.max(width*.68,cardWidth*2.15);
 const nav=document.querySelector('header.navbar'),top=nav?nav.getBoundingClientRect().height+28:90;
 const tallest=Math.max(...cards.map(card=>card.offsetHeight));
 // The card is centred in the space under the navigation bar.
 const start=Math.max(top,(height+top-tallest)/2);
 apex=start+headHeight;
 // Pull the wheel up towards the hero; the empty band above the first card is only needed once pinned.
 // It stops short of the first screen, so the hero stands alone until the visitor scrolls.
 const hero=section.previousElementSibling,space=parseFloat(getComputedStyle(hero).marginBottom)||0;
 const heroEnd=hero.getBoundingClientRect().bottom+scrollY+space;
 let lift=Math.min(Math.max(0,start-(innerWidth<600?48:104)),heroEnd+start-height-32);
 // A push down collapses with the hero's own margin, so it has to include it.
 if(lift<0)lift-=space;
 section.style.setProperty('--hw-lift',Math.round(lift)+'px');
 const ratio=Math.min(2,devicePixelRatio||1);
 canvas.width=width*ratio;canvas.height=height*ratio;
 canvas.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
}
function drawTicks(turn){
 const pen=canvas.getContext('2d'),style=getComputedStyle(section),gap=STEP/42;
 pen.clearRect(0,0,width,height);pen.lineWidth=1.5;
 for(const accent of [false,true]){
  pen.strokeStyle=style.getPropertyValue(accent?'--hw-accent':'--hw-tick');
  for(let angle=-Math.PI/2-(turn%gap);angle<Math.PI/2;angle+=gap){
   const heat=Math.max(0,1-Math.abs(angle)/.36);
   if(accent&&!heat)continue;
   const sin=Math.sin(angle),cos=Math.cos(angle),size=6+heat*5;
   pen.globalAlpha=accent?Math.min(1,heat*1.6):1;
   pen.beginPath();
   pen.moveTo(width/2+sin*(radius-size),apex+radius-cos*(radius-size));
   pen.lineTo(width/2+sin*(radius+size),apex+radius-cos*(radius+size));
   pen.stroke();
  }
 }
 pen.globalAlpha=1;
}
function draw(position){
 const side=getComputedStyle(section).direction==='rtl'?-1:1;
 // Once the wheel lets go of the screen, the card that already passed fades instead of hanging over the next section.
 const gone=Math.min(1,Math.max(0,(innerHeight-track.getBoundingClientRect().bottom)/(height*.3)));
 cards.forEach((card,index)=>{
  const away=index-position,angle=away*STEP*side;
  const x=width/2+Math.sin(angle)*radius,y=apex+radius-Math.cos(angle)*radius;
  // The bottom edge of the number panel sits on the rim, and the card turns around that point.
  card.style.transformOrigin='50% '+headHeight+'px';
  card.style.transform='translate('+(x-cardWidth/2)+'px,'+(y-headHeight)+'px) rotate('+angle+'rad)';
  card.style.visibility=Math.abs(away)>2.1?'hidden':'visible';
  card.style.opacity=away<-.5?1-gone:1;
  rolls[index].style.transform='translateY('+(Math.max(-1,Math.min(1,away))*116)+'%)';
 });
 drawTicks(position*STEP*side);
}
function tick(){
 frame=0;const goal=target();
 shown=shown===null?goal:shown+(goal-shown)*.16;
 if(Math.abs(goal-shown)<.0005)shown=goal;
 draw(shown);
 if(shown!==goal)request();
}
function request(){if(!frame&&section.classList.contains('is-wheel'))frame=requestAnimationFrame(tick);}
function setUp(){
 const on=!still.matches;section.classList.toggle('is-wheel',on);
 if(on){measure();shown=null;request();return;}
 section.style.removeProperty('--hw-card-w');section.style.removeProperty('--hw-full');section.style.removeProperty('--hw-lift');
 [...cards,...rolls].forEach(node=>node.removeAttribute('style'));
}
addEventListener('scroll',request,{passive:true});
addEventListener('resize',setUp);
still.addEventListener('change',setUp);
new MutationObserver(request).observe(document.documentElement,{attributes:true,attributeFilter:['class','dir']});
document.fonts?.ready.then(setUp);
setUp();
})();
