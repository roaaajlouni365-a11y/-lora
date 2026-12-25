import * as T from '/Share/vendor/three-0.160.0.module.js';
import {createKit,palette,WALL_X,LEVELS,SHELF_DEPTH} from './boutique-kit.js?v=3';
import {createProducts} from './boutique-products.js?v=salon2';

const WIDTH=3.25,SCALE=1.75;
// Minimal line icons, drawn in a 200-unit square around the origin.
const icons={
  FRAGRANCES:'M-48 53 V-20 Q-48 -36 -32 -36 H32 Q48 -36 48 -20 V53 Z M-15 -36 V-57 H15 V-36 M-26 -57 V-76 H26 V-57 Z',
  CANDLES:'M-43 -15 H43 V55 H-43 Z M0 -15 V-30 M0 -30 Q-37 -42 0 -85 Q33 -42 0 -30',
  PERSONALIZED:'M-61 -60 H61 V55 H-61 Z M-43 -43 H43 V38 H-43 Z M0 22 C-70 -20 -16 -44 0 -17 C16 -44 70 -20 0 22',
 PERSONALIZED:'M-70 -52 H70 V52 H-70 Z M0 34 C-62 -2 -38 -40 0 -14 C38 -40 62 -2 0 34',
 'PREMIUM GIFTS':'M-56 -14 H56 V58 H-56 Z M-66 -36 H66 V-14 H-66 Z M0 -36 V58 M0 -36 C-84 -52 -26 -100 0 -36 C84 -52 26 -100 0 -36',
 FLOWERS:'M0 22 V62 M0 58 Q-50 56 -55 26 Q-18 24 0 58 Q18 24 55 26 Q50 56 0 58 M0 14 Q-25 30 -29 2 Q-76 2 -46 -32 Q-56 -70 -20 -56 Q0 -90 20 -56 Q56 -70 46 -32 Q76 2 29 2 Q25 30 0 14 M15 -22 A15 15 0 1 0 -15 -22 A15 15 0 1 0 15 -22',
 FRAGRANCES:'M-46 -18 H46 V60 H-46 Z M-16 -18 V-36 H16 V-18 M-22 -36 H22 V-66 H-22 Z M-46 18 H46 M54 -58 L74 -68 M56 -48 H78 M54 -38 L74 -28',
 'GIFTS & CANDLES':'M-42 -4 H42 V60 H-42 Z M0 -4 V-22 M0 -22 C-26 -38 -6 -58 0 -80 C6 -58 26 -38 0 -22 M-42 14 H42',
 CHOCOLATES:'M-62 -54 H62 V58 H-62 Z M-21 -54 V58 M21 -54 V58 M-62 -17 H62 M-62 20 H62'
};

export function collections({scene,walnut,marble}){
 const kit=createKit({walnut,marble}),{m,add,group,block,rounded,turned,once,canvasMap,bake}=kit,p=createProducts(kit);

 /* Merchandise. Each entry dresses one shelf; x spans -.84 to .84 and z runs .08 (wall) to .54 (edge). */
 const personalised=[
  r=>{p.box(r,-.6,.27,.38,.42,m.wine,m.silkGold,{text:'Lina & Omar',script:true});p.frame(r,-.17,.24,.3,.39,0);p.mug(r,.14,.43,'Lina',m.ceramic,-.25);p.mug(r,.37,.3,'Omar',m.ceramicWine,.2);p.keepsake(r,.69,.29,.27,m.timber,-.12,true)},
  r=>{p.notebook(r,-.67,.28,m.leather,.12);p.card(r,-.33,.33,.2,.28,'Thank you',m.paper,.1);p.pendantStand(r,-.04,.25);p.frame(r,.3,.24,.26,.34,1,m.timber,-.08);p.box(r,.66,.28,.29,.24,m.paper,m.silkRose,{text:'For Mum',script:true})},
  r=>{p.frame(r,-.62,.24,.34,.43,2);p.keepsake(r,-.24,.36,.23,m.wine,.15);p.box(r,.13,.26,.34,.33,m.blush,m.silkWine,{text:'Happy birthday',script:true,ink:'wine'});p.mug(r,.47,.41,'Mum',m.ceramic,-.2);p.card(r,.71,.25,.21,.3,'With love',m.wine,-.15)},
  r=>{p.mug(r,-.7,.36,'Dad',m.ceramicWine,.15);p.box(r,-.34,.27,.29,.48,m.ivory,m.silkGold,{text:'N & S',script:true});p.keyTag(r,-.03,.42,m.leather,.1);p.frame(r,.29,.23,.32,.4,0,m.brass,-.06);p.notebook(r,.66,.28,m.leather,-.12)}
 ];
 const premium=[
  r=>{p.box(r,-.6,.29,.4,.5,m.wine,m.silkGold);p.teddy(r,-.13,.27,m.silkWine,.95,.08);p.box(r,.27,.24,.27,.35,m.paper,m.silkRose,{band:'wide',tie:true,text:''});p.hatBox(r,.65,.3,.165,.2,m.ivory,m.silkWine)},
  r=>{p.hatBox(r,-.62,.3,.17,.21,m.wine,m.silkGold);const set=p.openBox(r,-.11,.33,.48,.29,m.ivory);p.jarCandle(set,-.13,0,{s:.86,lid:true});p.trinket(set,.12,0,m.brass,.95);p.box(r,.34,.24,.22,.44,m.paper,m.silkRose);p.bag(r,.68,.3,.26,.34,m.wine,m.silkGold,-.1)},
  r=>{p.bag(r,-.67,.3,.27,.36,m.ivory,m.silkWine,.1);p.box(r,-.22,.28,.42,.17,m.wine,m.silkGold,{band:'cross',tie:false});p.box(r,-.22,.28,.3,.15,m.ivory,m.silkRose,{band:'cross',y:.17,text:''});p.trinket(r,.15,.4,m.ceramic);p.box(r,.56,.28,.42,.38,m.paper,m.silkRose)},
  r=>{p.box(r,-.64,.27,.3,.3,m.ivory,m.silkWine,{band:'side'});p.teddy(r,-.24,.3,m.silkRose,.8,-.05);p.hatBox(r,.13,.27,.13,.27,m.blush,m.silkWine);const set=p.openBox(r,.59,.32,.42,.28,m.wine);p.perfume(set,-.1,0,'facet',.9,{juice:1});p.trinket(set,.1,.01,m.ceramic,.8)}
 ];
 const flowers=[
  r=>{p.wrappedBouquet(r,-.61,.29,{tones:[0,1],seed:3});p.flowerBox(r,-.18,.33,.15,.2,m.wine,m.silkGold,{tones:[0,2]});p.hydrangeaVase(r,.22,.28,{heads:3,h:.24});p.flowerBox(r,.64,.3,.17,.26,m.ivory,m.silkRose,{tones:[1,1,0],n:22,seed:5})},
  r=>{p.roseVase(r,-.62,.28,{n:14,h:.27,R:.18,seed:4,tones:[0,2]});p.roseCloche(r,-.24,.36);p.wrappedBouquet(r,.15,.28,{paper:m.blush,silk:m.silkWine,tones:[0,0,2],seed:8});p.hydrangeaVase(r,.62,.29,{ceramic:true,heads:4,h:.22,seed:2})},
  r=>{p.flowerBox(r,-.63,.3,.18,.18,m.ivory,m.silkWine,{tones:[0,2],n:24,seed:9});p.roseVase(r,-.18,.27,{n:12,h:.28,R:.165,seed:7,tones:[1,2]});p.flowerBox(r,.2,.36,.12,.17,m.wine,m.silkGold,{tones:[1],n:14,seed:12});p.wrappedBouquet(r,.61,.29,{tones:[2,1,0],seed:14,silk:m.silkWine})},
  r=>{p.hydrangeaVase(r,-.6,.28,{heads:4,h:.25,seed:3});p.wrappedBouquet(r,-.15,.3,{paper:m.paper,silk:m.silkGold,tones:[1,0],seed:20,s:.92});p.flowerBox(r,.25,.31,.15,.24,m.blush,m.silkRose,{tones:[0],seed:21});p.roseCloche(r,.65,.32)}
 ];
 const fragrance=[
  r=>{const t=p.tray(r,-.48,.33,.62,.3);p.perfume(t,-.19,-.02,'slab',1.12,{juice:0});p.perfume(t,.01,.03,'disc',1,{juice:1});p.perfume(t,.2,-.03,'column',1.05,{juice:2,cap:m.timber});p.carton(r,.02,.27,.17,.33,m.wine);p.diffuser(r,.32,.31,{juice:2,s:1.04});p.carton(r,.6,.2,.19,.27,m.paper,{ry:-.1});p.perfume(r,.72,.42,'dome',1,{amber:true,juice:0})},
  r=>{p.diffuser(r,-.66,.29,{amber:true,juice:0,seed:2});const set=p.openBox(r,-.2,.32,.48,.27,m.wine);p.jarCandle(set,-.13,0,{s:.78,lit:false});p.perfume(set,.04,0,'column',.74,{juice:1});p.perfume(set,.16,0,'slab',.8,{juice:0});const t=p.tray(r,.5,.33,.56,.29,m.wine);p.perfume(t,-.17,0,'facet',1.12,{juice:0});p.perfume(t,.03,-.02,'slab',1.18,{juice:3,cap:m.timber});p.perfume(t,.2,.02,'dome',1.02,{juice:2})},
  r=>{const a=p.riser(r,-.6,.27,.36,.09,.28);p.perfume(a,-.08,.01,'disc',1.15,{juice:0});p.perfume(a,.1,.02,'facet',.95,{juice:3});p.carton(r,-.27,.26,.17,.27,m.ivory);p.carton(r,-.09,.33,.14,.2,m.wine,{ry:.1});p.diffuser(r,.19,.29,{juice:1,seed:4});const t=p.tray(r,.58,.33,.46,.28);p.perfume(t,-.11,0,'column',1.12,{amber:true,juice:0});p.perfume(t,.09,0,'slab',1.05,{juice:2})},
  r=>{const t=p.tray(r,-.52,.32,.5,.3,m.wine);p.perfume(t,-.13,0,'dome',1.18,{juice:0,cap:m.timber});p.perfume(t,.11,0,'disc',1.06,{juice:2});const b=p.riser(r,.0,.26,.3,.08,.26);p.perfume(b,0,0,'slab',1.35,{amber:true,juice:0});p.carton(r,.33,.26,.2,.35,m.paper);p.diffuser(r,.65,.3,{amber:true,juice:0,seed:6,s:1.02})}
 ];
 const candles=[
  r=>{p.ceramicCandle(r,-.68,.31,{s:1.2});p.jarCandle(r,-.41,.39,{});p.taper(r,-.19,.25,.52);p.taper(r,-.07,.33,.4);const set=p.openBox(r,.26,.32,.42,.27,m.wine);p.jarCandle(set,-.1,0,{s:.76,amber:true,lit:false});p.ceramicCandle(set,.1,0,{s:.8,lid:'wood'});p.roseCloche(r,.68,.3)},
  r=>{p.box(r,-.62,.28,.34,.29,m.ivory,m.silkWine);p.jarCandle(r,-.26,.36,{s:1.12,amber:true});const a=p.riser(r,.06,.28,.27,.1,.27);p.ceramicCandle(a,0,0,{s:1.15,mat:m.ceramicWine,lid:'none',fluted:false});p.jarCandle(r,.34,.38,{s:.95,lid:true});p.flowerBox(r,.66,.31,.14,.15,m.ivory,m.silkGold,{tones:[0],n:14,seed:6})},
  r=>{const a=p.riser(r,-.58,.29,.38,.08,.29,m.timber);p.jarCandle(a,-.08,0,{s:.95});p.ceramicCandle(a,.11,.01,{s:.8,fluted:false,lid:'wood'});p.box(r,-.17,.27,.27,.4,m.wine,m.silkGold);p.ceramicCandle(r,.15,.36,{s:1.12,lid:'none'});p.trinket(r,.4,.4,m.brass,.9);p.taper(r,.58,.27,.5,{mat:m.ceramicWine});p.taper(r,.71,.32,.42,{mat:m.ceramicWine})},
  r=>{p.jarCandle(r,-.69,.35,{s:1.15});p.jarCandle(r,-.44,.28,{s:.95,amber:true,lid:true});p.hydrangeaVase(r,-.09,.27,{ceramic:true,heads:3,h:.2,seed:5});p.ceramicCandle(r,.23,.37,{s:1.15,mat:m.ceramicWine,fluted:false});const set=p.openBox(r,.61,.32,.4,.27,m.ivory,{lining:m.linen});p.jarCandle(set,-.09,0,{s:.76,lit:false});p.jarCandle(set,.1,0,{s:.76,lit:false,amber:true})}
 ];
 const chocolate=[
  r=>{p.pralineBox(r,-.54,.32,4,2,{seed:1});p.bonbonBag(r,-.1,.35,m.silkWine,2);p.canister(r,.17,.32,.115,.27,{clear:true,seed:3});p.cloche(r,.6,.3,1)},
  r=>{p.bar(r,-.7,.3,.38,0,{ry:.08});p.bar(r,-.44,.33,.43,1,{sleeve:m.wine});p.canister(r,-.15,.32,.125,.42);p.pralineBox(r,.27,.32,3,2,{mat:m.ivory,seed:6});p.canister(r,.68,.32,.12,.24,{clear:true,seed:1})},
  r=>{p.cloche(r,-.58,.3,5);p.canister(r,-.19,.27,.12,.38);p.canister(r,.05,.38,.095,.24,{mat:m.ivory});p.bar(r,.33,.3,.4,3,{ry:-.05});p.bonbonBag(r,.66,.33,m.silkGold,7)},
  r=>{p.bonbonBag(r,-.69,.34,m.silkRose,4);p.bar(r,-.4,.29,.4,2,{sleeve:m.wine,ry:.06});p.pralineBox(r,.05,.32,4,2,{seed:9});p.canister(r,.47,.3,.12,.33,{clear:true,seed:8});p.canister(r,.72,.34,.1,.27)}
 ];
 const catalogue={PERSONALIZED:personalised,'PREMIUM GIFTS':premium,FLOWERS:flowers,FRAGRANCES:fragrance,'GIFTS & CANDLES':candles,CHOCOLATES:chocolate};

 function signage(g,name){
  block(g,m.brass,0,3.97,.81,3.21,.942,.08);block(g,m.plaque,0,3.97,.855,3.175,.905,.024);
  // Fine inner border.
  for(const s of [-1,1]){block(g,m.brass,0,3.97+s*.41,.868,3.05,.008,.004);block(g,m.brass,s*1.521,3.97,.868,.008,.828,.004)}
  const face=once('sign'+name,()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasMap(1536,448,(ink,w)=>{
   ink.fillStyle='#fbeed8';ink.font='104px Georgia';ink.textBaseline='alphabetic';
   const gap=15,chars=[...name],size=chars.map(c=>ink.measureText(c).width+gap);
   let x=(w-size.reduce((a,b)=>a+b)+gap)/2;chars.forEach((c,i)=>{ink.fillText(c,x,346);x+=size[i]});
   ink.translate(w/2,150);ink.scale(1.05,1.05);ink.strokeStyle='#dcbb7e';ink.lineWidth=5.5;ink.lineJoin=ink.lineCap='round';ink.stroke(new Path2D(icons[name]));
  })}));
  add(g,once('signplane',()=>new T.PlaneGeometry(3.1,.904)),face,0,3.97,.874);
 }

 // Shared LED falloff and edge occlusion for each recessed panel.
 const recess=m.cream.clone();
 recess.map=canvasMap(512,256,(ctx,w,h)=>{
  const wash=ctx.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,'#fffaf2'],[.09,'#ffe4c4'],[.38,'#e9c6a9'],[.94,'#dcbca6'],[1,'#b49681']])wash.addColorStop(t,c);
  ctx.fillStyle=wash;ctx.fillRect(0,0,w,h);
  const edges=ctx.createLinearGradient(0,0,w,0);
  for(const t of [0,.12,.88,1])edges.addColorStop(t,t===0||t===1?'#48210955':'#48210900');
  ctx.fillStyle=edges;ctx.fillRect(0,0,w,h);
 });
 // One architecture for the whole shop; only the category and its two dressed shelves vary.
 function BoutiqueShelfUnit(wall,index,{category,rows}){
  const g=group(wall,index*WIDTH,0,0),mid=SHELF_DEPTH/2;g.name='BoutiqueShelfUnit '+category;
  block(g,m.cream,0,2.95,-.04,WIDTH,5.9,.08);
  add(g,once('arch',()=>new T.TorusGeometry(WIDTH/2,.046,16,72,Math.PI)),m.brass,0,3.92,SHELF_DEPTH);
  for(const s of [-1,1]){
   rounded(g,m.brass,s*1.603,1.96,SHELF_DEPTH,.044,3.92,.074,.008);
   block(g,m.brass,s*1.603,3.91,.55,.043,.044,1.04);
   // Framed walnut doors with turned brass pulls.
   rounded(g,m.timber,s*.797,.535,.97,1.585,.85,.09,.008);
   for(const e of [-1,1]){block(g,m.timber,s*.797,.535+e*.375,1.021,1.57,.085,.014);block(g,m.timber,s*.797+e*.745,.535,1.021,.08,.665,.014)}
   const pull=turned(g,m.brass,[[0,0],[.042,0],[.042,.012],[.022,.018],[.023,.044],[.058,.052],[.063,.068],[.055,.085],[0,.093]],{seg:28});
   pull.rotation.x=Math.PI/2;pull.position.set(s*.795,.76,1.014);
  }
  block(g,m.shadowgap,0,.52,.47,3.19,.93,.9);block(g,m.brass,0,.046,.55,3.22,.09,1.04);
  signage(g,category);
  LEVELS.forEach((y,i)=>{
   rounded(g,m.marble,0,y,.55,3.21,.054,SHELF_DEPTH,.006);block(g,m.brass,0,y,1.088,3.2,.051,.019);
   if(!i)return;
   block(g,m.led,0,y-.036,.93,3.16,.014,.03);block(g,m.led,0,y-.042,.045,3.16,.02,.03);
   block(g,recess,0,y-.63,.004,3.25,1.21,.006);
   const row=group(g,0,LEVELS[i-1]+.027,.02);row.scale.setScalar(SCALE);rows[i-1](row);
  });

  bake(g);return g;
 }

 const ceiling=new T.MeshStandardMaterial({color:0xe3d6ca,roughness:.9,emissive:0x4d4033});
 for(const o of scene.children)if(o.isMesh&&o.position.y===6)o.material=ceiling;


 // [category, lower shelf, upper shelf] from the entrance inwards. Facing bays never share a category.
 const right=[['PERSONALIZED',0,1],['PREMIUM GIFTS',0,1],['FLOWERS',0,1],['CHOCOLATES',2,3],['FRAGRANCES',2,3],['GIFTS & CANDLES',2,3],['PERSONALIZED',2,3],['PREMIUM GIFTS',2,3]];
 const left=[['GIFTS & CANDLES',1,2],['CHOCOLATES',3,0],['PERSONALIZED',3,2],['FRAGRANCES',0,1],['GIFTS & CANDLES',0,1],['CHOCOLATES',0,1],['PREMIUM GIFTS',3,2],['FLOWERS',2,3]];
 for(const side of [-1,1]){
  const wall=group(scene,side*WALL_X,0,0,-side*Math.PI/2);
  (side===1?right:left).forEach(([category,a,b],i)=>BoutiqueShelfUnit(wall,side*(10.25/WIDTH-i),{category,rows:[catalogue[category][a],catalogue[category][b]]}));
 }
 return {kit,p};
}


