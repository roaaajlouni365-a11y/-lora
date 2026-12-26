/* About: draws the satin ribbon that follows the page as it scrolls. */
(function(){
'use strict';
const page=document.querySelector('.ab');if(!page)return;
// The page carries its own Arabic, so it does not wait for the translation service.
if(localStorage.getItem('eb-lang')==='ar'){
 document.documentElement.dir='rtl';document.documentElement.lang='ar';document.title='إيلورا | من نحن';document.querySelector('title').classList.add('notranslate');
 page.querySelectorAll('[data-ar]').forEach(node=>{node.textContent=node.dataset.ar;node.lang='ar';node.classList.add('notranslate');node.setAttribute('translate','no');});
 page.querySelectorAll('[data-ar-alt]').forEach(node=>{node.alt=node.dataset.arAlt;});
}
const layer=page.querySelector('.ab-ribbon'),tags=page.querySelector('.ab-tags'),bow=page.querySelector('.ab-bow'),close=page.querySelector('.ab-final');
const still=matchMedia('(prefers-reduced-motion: reduce)');
const STEP=5,PIECE=60,KNOT=132/330; // KNOT: how far down the bow drawing its knot sits
const shade=document.createElement('div');
let strips=[],frame=0,dark=false;
page.classList.add('is-live');

function box(name){
 const outer=page.getBoundingClientRect(),inner=(typeof name==='string'?page.querySelector(name):name).getBoundingClientRect();
 return{left:inner.left-outer.left,right:inner.right-outer.left,top:inner.top-outer.top,bottom:inner.bottom-outer.top};
}
function spread(raw){
 // Evenly spaced points along a line of any density.
 const even=[raw[0]];let rest=0;
 for(let i=1;i<raw.length;i++){
  const a=raw[i-1],b=raw[i],long=Math.hypot(b[0]-a[0],b[1]-a[1]);let at=STEP-rest;
  while(at<=long){even.push([a[0]+(b[0]-a[0])*at/long,a[1]+(b[1]-a[1])*at/long]);at+=STEP;}
  rest=long-(at-STEP);
 }
 return even;
}
// The long ribbon: it drops from under the first photo, then winds round each photo's outer end in turn.
// On a phone the text sits below its photo, so the ribbon rounds the photo on one side and the text on the other.
function route(width){
 const small=width<=800,snake=page.querySelector('.ab-snake'),lane=parseFloat(getComputedStyle(snake).rowGap),half=lane/2;
 const turns=[...snake.children].flatMap(row=>{
  const photo=box(row.querySelector('figure')),copy=box(row.querySelector('.ab-copy')),side=photo.left+photo.right<width?-1:1;
  const near=getComputedStyle(page).direction==='rtl'?1:-1;
  return small?[{...photo,side:near,round:1e3},{...copy,side:-near,round:54}]:[{...photo,side,round:1e3}];
 });
 const first=turns[0],top=first.top-half,hero=box('.ab-hero figure'),line=[];
 const from=small?width*(.5-first.side*.28):(hero.left+hero.right)/2,into=width*(small?.5:.52);
 for(let n=0;n<=40;n++){
  const t=n/40,u=1-t,a=hero.bottom-60,reach=(from-into)*.55;
  line.push([u*u*u*from+3*u*u*t*from+3*u*t*t*(into+reach)+t*t*t*into,u*u*u*a+3*u*u*t*(top+10)+3*u*t*t*top+t*t*t*top]);
 }
 turns.forEach((turn,i)=>{
  const next=turns[i+1],up=i?(turns[i-1].bottom+turn.top)/2:top,down=next?(turn.bottom+next.top)/2:turn.bottom+half;
  const round=Math.min((down-up)/2,turn.round),edge=(turn.side<0?turn.left:turn.right)+turn.side*half,centre=edge-turn.side*round;
  for(let n=0;n<=30;n++){const a=n/30*Math.PI/2;line.push([centre+turn.side*round*Math.sin(a),up+round-round*Math.cos(a)]);}
  for(let n=0;n<=30;n++){const a=n/30*Math.PI/2;line.push([centre+turn.side*round*Math.cos(a),down-round+round*Math.sin(a)]);}
  if(!next)line.push([turn.side<0?width+60:-60,down]);
 });
 return line;
}
function strip(points,size,turn,reach){
 const path=spread(points),last=path.length-1,cells=[];let deepest=-1e9;
 const spots=path.map((point,i)=>{
  const a=path[Math.max(0,i-3)],b=path[Math.min(last,i+3)],long=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  // The strip slowly turns over: it narrows at each turn and shows its darker back.
  const wave=turn?Math.cos(.6+i*STEP/turn*Math.PI):1,face=Math.min(1,Math.hypot(wave,.3));
  deepest=Math.max(deepest,point[1]);
  return{x:point[0],y:point[1],nx:-(b[1]-a[1])/long,ny:(b[0]-a[0])/long,half:size/2*face,face,front:Math.max(0,Math.min(1,.5+wave*1.6)),run:i*STEP,deep:deepest};
 });
 // Long level stretches would otherwise appear all at once, so the pace also follows the length.
 const start=spots[0].y,fall=spots[last].y-start;
 spots.forEach((spot,i)=>{spot.deep=(spot.deep+start+fall*i/last)/2;});
 for(let from=0;from<last;from+=PIECE){
  const to=Math.min(last,from+PIECE),part=spots.slice(from,to+1),room=size/2+34;
  const left=Math.floor(Math.min(...part.map(p=>p.x))-room),top=Math.floor(Math.min(...part.map(p=>p.y))-room);
  cells.push({from,to,left,top,width:Math.ceil(Math.max(...part.map(p=>p.x))+room)-left,height:Math.ceil(Math.max(...part.map(p=>p.y))+room)-top,shown:0,node:null});
 }
 return{spots,cells,last,reach,now:0};
}
const blend=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t))+')';
const tone3=(deep,body,light,v)=>v<.55?blend(deep,body,v/.55):blend(body,light,(v-.55)/.45);
function paint(top,under,a,b){
 const light=dark?[205,84,96]:[178,66,76],body=dark?[146,26,38]:[116,14,22],deep=dark?[92,12,20]:[74,5,10];
 const quad=(pen,s,lap)=>{
  const tx=(b.x-a.x)*lap,ty=(b.y-a.y)*lap;
  pen.beginPath();
  pen.moveTo(a.x+a.nx*(a.half+s)-tx,a.y+a.ny*(a.half+s)-ty);pen.lineTo(b.x+b.nx*(b.half+s)+tx,b.y+b.ny*(b.half+s)+ty);
  pen.lineTo(b.x-b.nx*(b.half+s)+tx,b.y-b.ny*(b.half+s)+ty);pen.lineTo(a.x-a.nx*(a.half+s)-tx,a.y-a.ny*(a.half+s)-ty);pen.closePath();pen.fill();
 };
 const across=s=>top.createLinearGradient(a.x-a.nx*(a.half+s),a.y-a.ny*(a.half+s),a.x+a.nx*(a.half+s),a.y+a.ny*(a.half+s));
 // The shadow has its own canvas underneath, so it never falls on the ribbon itself.
 if(under){
 under.save();under.translate(4,11);
 const soft=across(12),tone=dark?'0,0,0,':'43,5,8,',edge=Math.min(.48,26/(2*(a.half+12)));
 soft.addColorStop(0,'rgba('+tone+'0)');soft.addColorStop(edge/2,'rgba('+tone+'.09)');soft.addColorStop(edge,'rgba('+tone+'.22)');soft.addColorStop(1-edge,'rgba('+tone+'.22)');soft.addColorStop(1-edge/2,'rgba('+tone+'.09)');soft.addColorStop(1,'rgba('+tone+'0)');
 under.fillStyle=soft;quad(under,12,0);under.restore();
 }
 const satin=across(0);
 for(let n=0;n<=10;n++){
  const m=n/5-1;let v=.5+.42*Math.sin(m*2.3+a.run/210+Math.sin(a.run/90)*.5)-.3*(1-a.face);
  if(n===0||n===10)v-=.26;
  v=Math.max(0,Math.min(1,v));
  satin.addColorStop(n/10,tone3(deep,body,light,v*(.5+.5*a.front)));
 }
 top.fillStyle=satin;quad(top,0,.12);
}
function show(cell,spots,count){
 if(count===cell.shown)return;
 if(!count){cell.node?.remove();cell.under?.remove();cell.node=cell.under=null;cell.shown=0;return;}
 const ratio=Math.min(1.5,devicePixelRatio||1);
 if(!cell.node){
  const sheet=(home,scale)=>{
   const node=document.createElement('canvas');node.width=cell.width*scale;node.height=cell.height*scale;
   node.style.cssText='left:'+cell.left+'px;top:'+cell.top+'px;width:'+node.width/scale+'px;height:'+node.height/scale+'px';
   home.append(node);node.getContext('2d').setTransform(scale,0,0,scale,-cell.left*scale,-cell.top*scale);return node;
  };
  cell.node=sheet(layer,ratio);cell.under=sheet(shade,1);cell.shown=0;
 }
 const pen=cell.node.getContext('2d'),under=cell.under.getContext('2d');
 if(count<cell.shown){for(const p of [pen,under])p.clearRect(cell.left,cell.top,cell.width,cell.height);cell.shown=0;}
 // Each piece starts a little inside the one before it, so no joint shows.
 if(!cell.shown)for(let i=Math.max(0,cell.from-2);i<cell.from;i++)paint(pen,null,spots[i],spots[i+1]);
 for(let i=cell.from+cell.shown;i<cell.from+count;i++)paint(pen,under,spots[i],spots[i+1]);
 cell.shown=count;
}
function draw(item){for(const cell of item.cells)show(cell,item.spots,Math.max(0,Math.min(cell.to-cell.from,Math.round(item.now)-cell.from)));}
function tick(){
 frame=0;const top=-page.getBoundingClientRect().top,tall=innerHeight;let busy=false;
 for(const item of strips){
  const goal=still.matches?item.last:Math.max(0,Math.min(item.last,item.reach(top,tall,item)));
  const gap=goal-item.now;
  item.now=Math.abs(gap)<1||still.matches?goal:item.now+Math.sign(gap)*Math.max(1,Math.abs(gap)*.14);
  if(item.now!==goal)busy=true;
  draw(item);
  if(item.done&&item.now>item.last*.5)item.done();
 }
 if(busy)request();
}
function request(){if(!frame)frame=requestAnimationFrame(tick);}
function build(){
 const width=page.clientWidth,small=width<=800,size=small?22:Math.max(30,Math.min(46,width*.024));
 dark=document.documentElement.classList.contains('eb-dark');
 const before=strips.map(item=>item.now/item.last);
 layer.replaceChildren(shade);shade.replaceChildren();
 // The end of the ribbon stays a little below the middle of the screen.
 const follow=(top,tall,item)=>{const line=top+tall*.74;let low=0,high=item.last;while(low<high){const m=(low+high+1)>>1;if(item.spots[m].deep<=line)low=m;else high=m-1;}return low;};
 const sideways=y=>(top,tall,item)=>item.last*(top+tall*.92-y)/(tall*.34);
 const flip=getComputedStyle(page).direction==='rtl',hang=box(tags).top-52,sag=small?18:78;
 const line=[];for(let n=0;n<=8;n++){const t=n/8*1.08-.04;line.push([(flip?1-t:t)*width,hang+26-sag*Math.pow((t-.5)*2,2)]);}
 const knot=box(bow),y=knot.top+(knot.bottom-knot.top)*KNOT;
 strips=[strip(route(width),size,small?1300:2100,follow),strip(line,size*1.2,0,sideways(hang)),strip([[flip?width+20:-20,y],[width/2,y],[flip?-20:width+20,y]],size*1.35,0,sideways(y))];
 strips[1].done=()=>tags.classList.add('is-hung');
 strips[2].done=()=>close.classList.add('is-tied');
 strips.forEach((item,i)=>{item.now=(before[i]||0)*item.last;});
 request();
}

let wait=0,known='';
new ResizeObserver(()=>{const size=page.clientWidth+'x'+page.offsetHeight;if(size===known)return;known=size;clearTimeout(wait);wait=setTimeout(build,80);}).observe(page);
new MutationObserver(()=>{if(dark!==document.documentElement.classList.contains('eb-dark'))build();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
addEventListener('scroll',request,{passive:true});
still.addEventListener('change',request);
})();
