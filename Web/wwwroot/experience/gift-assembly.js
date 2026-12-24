import * as T from '/Share/vendor/three-0.160.0.module.js';
import {surface,join,rose,leaf,leafMap,grainMap} from './window-display.js?v=4';
import {skyLit} from './facade.js?v=display2';

// The eight assembly stages, all built around one ivory box. Units match the wrapping
// table: the box is W x H x D, x runs right, z toward the viewer, y up from the marble.
const W=1.66,D=1.26,H=.56,WALL=.026,FLOOR=.036,LIP=.024,SKIRT=.135,TOP=.03;
const LIDTOP=H+TOP,INX=W/2-WALL,INZ=D/2-WALL;
const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const ramp=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
// Where each product rests: the axis starts at (x,y,z) and climbs toward the back by `tilt`.
const PERFUME={x:-.425,y:.198,z:.535,tilt:.15,w:.5,h:.52,d:.185,length:.755};
const CANDLE={x:.4,y:.287,z:.5,tilt:.07,r:.214,length:.515};
const CARD={x:-.405,y:.185,z:-.262,tilt:.74,w:.62,h:.385};
const CROSS=-.06;

export const palette={ivory:0xf3e8d7,cream:0xdcc8ac,burgundy:0x713c3a,gold:0xb99a60,rose:0xc4a09c};

export function createGift(root,kit){
 const {m,add,group,rounded,turned,drum,tube,canvasMap,shadow}=kit;
 const rng=kit.random(90210),noise=kit.random(412);

 // ---- Materials -------------------------------------------------------------------
 const fibre=grainMap(256,()=>.3+.7*noise(),4,4);
 // Uncoated board: fine felt grain over a slower, barely visible unevenness.
 const cells=Array.from({length:1024},noise);
 const boardGrain=grainMap(256,(x,y)=>.72+.1*cells[(y>>3)*32+(x>>3)]+.18*noise(),5,5);
 const lines=Array.from({length:256},noise);
 const brushed=grainMap(256,(x,y)=>.78+.16*lines[y]+.06*noise(),1,3);
 const std=o=>new T.MeshStandardMaterial(o),phys=o=>new T.MeshPhysicalMaterial(o);
 const board=std({color:0xefe2cf,roughness:.88,bumpMap:boardGrain,bumpScale:.9,roughnessMap:boardGrain,envMapIntensity:.5});
 const cutEdge=std({color:0xe2d2b8,roughness:.95,envMapIntensity:.5});
 const stock=std({color:0xfaf1e2,roughness:.9,bumpMap:fibre,bumpScale:.6,envMapIntensity:.62});
 const brass=std({color:0xc6a263,metalness:.96,roughness:.4,roughnessMap:brushed,bumpMap:brushed,bumpScale:.12,envMapIntensity:1.5});
 const polished=std({color:0xd2b177,metalness:.96,roughness:.2,envMapIntensity:1.5});
 // Satin floats run along the ribbon: the weave map and the anisotropic highlight share that axis.
 const weave=grainMap(128,(x,y)=>.5+.11*Math.sin(x*Math.PI/2+(y>>2&1)*Math.PI)+.1*Math.sin(y*Math.PI/4)+.3*(noise()-.5),1,1);
 const satin=phys({color:0x602233,roughness:.62,roughnessMap:weave,bumpMap:weave,bumpScale:.32,anisotropy:.45,anisotropyRotation:Math.PI/2,
  sheen:.25,sheenRoughness:.5,sheenColor:0x9c5566,envMapIntensity:1,emissive:0x5e2130,emissiveIntensity:.2,vertexColors:true});
 const glass=phys({color:0xffffff,transmission:1,roughness:.025,ior:1.5,thickness:.13,attenuationColor:0xf0d9bb,attenuationDistance:1.1,specularIntensity:1,envMapIntensity:1.5});
 const frosted=phys({color:0xfffaf2,transmission:1,roughness:.24,ior:1.46,thickness:.05,bumpMap:fibre,bumpScale:.06,envMapIntensity:1.2});
 const petal=std({color:0xffffff,roughness:.74,vertexColors:true,side:T.DoubleSide,envMapIntensity:.6});
 const foliage=std({color:0x8b9672,map:leafMap(),roughness:.6,side:T.DoubleSide,envMapIntensity:.55});
 const stem=std({color:0x75805a,roughness:.85});
 skyLit([brass,polished,glass,frosted]);

 // ---- Lettering -------------------------------------------------------------------
 function spaced(c,text,x,y,size,gap,style=''){
  c.font=`${style} ${size}px "Bodoni Moda",Georgia,serif`;c.letterSpacing=gap+'px';c.textAlign='center';c.fillText(text,x+gap/2,y);
 }
 function rule(c,x,y,w,k){
  c.lineWidth=k;c.beginPath();c.moveTo(x-w,y);c.lineTo(x-k*7,y);c.moveTo(x+k*7,y);c.lineTo(x+w,y);
  c.moveTo(x,y-k*4);c.lineTo(x+k*4,y);c.lineTo(x,y+k*4);c.lineTo(x-k*4,y);c.closePath();c.stroke();
 }
 // Foil is its own metallic layer, so it catches the light while the paper stays matt.
 function foil(w,h,draw,color=0x8f6126){
  const map=canvasMap(w,h,c=>{c.fillStyle=c.strokeStyle='#fff';draw(c,w,h)});
  const mat=std({color,map,metalness:.5,roughness:.4,transparent:true,depthWrite:false,envMapIntensity:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  skyLit([mat]);return mat;
 }

 // ---- The box ---------------------------------------------------------------------
 const box=group(root);
 rounded(box,board,0,FLOOR/2,0,W,FLOOR,D,.005);
 for(const s of [-1,1]){
  rounded(box,board,s*(W-WALL)/2,H/2,0,WALL,H,D,.005);
  rounded(box,board,0,H/2,s*(D-WALL)/2,W-WALL*2+.004,H,WALL,.005);
 }
 // Lining paper whose tone falls away into the corners, as bounced light does in a deep box.
 function lining(w,h,floor){
  return std({roughness:.92,bumpMap:fibre,bumpScale:.4,envMapIntensity:.45,map:canvasMap(256,256,c=>{
   c.fillStyle='#f3e6d2';c.fillRect(0,0,256,256);
   const shade=(x0,y0,x1,y1,a)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(92,62,38,${a})`);g.addColorStop(.45,`rgba(92,62,38,${a*.3})`);g.addColorStop(1,'rgba(92,62,38,0)');c.fillStyle=g;c.fillRect(0,0,256,256)};
   const near=Math.min(120,256*.2/w),tall=Math.min(230,256*(floor?.2:.42)/h);
   shade(0,0,near,0,.42);shade(256,0,256-near,0,.42);shade(0,256,0,256-tall,.46);if(floor)shade(0,0,0,tall,.46);
  })});
 }
 const deep=H-FLOOR-.008,sideLining=lining(INZ*2,deep),longLining=lining(INX*2,deep);
 const base=add(box,new T.PlaneGeometry(INX*2,INZ*2),lining(INX*2,INZ*2,true),0,FLOOR+.001,0);base.rotation.x=-Math.PI/2;
 for(const s of [-1,1]){
  add(box,new T.PlaneGeometry(INZ*2,deep),sideLining,s*(INX-.0008),FLOOR+deep/2,0).rotation.y=-s*Math.PI/2;
  add(box,new T.PlaneGeometry(INX*2,deep),longLining,0,FLOOR+deep/2,s*(INZ-.0008)).rotation.y=s>0?Math.PI:0;
 }
 shadow(root,W*1.5,D*1.52);shadow(root,W*1.2,D*1.24);

 const lid=group(root),LW=W+LIP*2,LD=D+LIP*2;
 rounded(lid,board,0,TOP/2,0,LW,TOP,LD,.009);
 for(const s of [-1,1]){
  rounded(lid,board,s*(LW/2-.01),TOP-SKIRT/2,0,.02,SKIRT,LD,.005);
  rounded(lid,board,0,TOP-SKIRT/2,s*(LD/2-.01),LW-.036,SKIRT,.02,.005);
 }
 rounded(lid,cutEdge,0,-.0005,0,LW-.045,.002,LD-.045,.0008);
// The shade the lid throws onto the box just under its skirt.
 const hemMap=canvasMap(8,64,x=>{const f=x.createLinearGradient(0,0,0,64);f.addColorStop(0,'rgba(58,34,20,.62)');f.addColorStop(.22,'rgba(58,34,20,.24)');f.addColorStop(1,'rgba(58,34,20,0)');x.fillStyle=f;x.fillRect(0,0,8,64)});
 const hemShade=new T.MeshBasicMaterial({map:hemMap,transparent:true,depthWrite:false}),hems=group(root);
 for(const [w,x,z,ry] of [[W,0,D/2+.001,0],[W,0,-D/2-.001,Math.PI],[D,W/2+.001,0,Math.PI/2],[D,-W/2-.001,0,-Math.PI/2]])
  add(hems,new T.PlaneGeometry(w-.006,.075),hemShade,x,H+TOP-SKIRT-.0375,z).rotation.y=ry;
  const lidShade=shadow(root,LW*1.3,LD*1.32);lidShade.material=lidShade.material.clone();

 // ---- Crinkle-cut paper -----------------------------------------------------------
 // Every strand is a narrow paper strip with real thickness: crimped, curled and twisted.
 function strand(){
  const n=20,L=.36+.26*rng(),w=.02+.019*rng(),t=.0024,amp=.007+.008*rng(),pitch=2+Math.floor(rng()*1.6);
  const bend=(rng()-.5)*6.4,sway=rng()*6.3,twist=(rng()-.5)*5.5,roll=(rng()-.5)*1.4,arch=.022+.036*rng();
  const mid=[],p=[],ix=[];let x=0,z=0;
  for(let i=0;i<=n;i++){
   const s=i/n,a=bend*s+.9*Math.sin(s*5+sway),step=L/n*(.72+.56*rng());
   x+=Math.cos(a)*step;z+=Math.sin(a)*step;
   mid.push([x,arch*Math.sin(s*4.6+sway)+amp*(Math.abs((i/pitch)%2-1)*2-1)*(.55+.8*rng()),z,a,roll+twist*s+.3*Math.sin(s*9)]);
  }
  const c=[0,1,2].map(k=>(Math.min(...mid.map(q=>q[k]))+Math.max(...mid.map(q=>q[k])))/2);
  const points=mid.map(q=>V(q[0]-c[0],q[1]-c[1],q[2]-c[2]));
  mid.forEach(([,,,a,r],i)=>{
   const side=V(-Math.sin(a),0,Math.cos(a)),across=side.clone().multiplyScalar(Math.cos(r)).addScaledVector(UP,Math.sin(r));
   const normal=UP.clone().multiplyScalar(Math.cos(r)).addScaledVector(side,-Math.sin(r));
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push(...points[i].clone().addScaledVector(across,u*w/2).addScaledVector(normal,v*t/2).toArray());
   if(i)for(let k=0;k<4;k++){const q=i*4+k,r2=i*4+(k+1)%4;ix.push(q-4,r2-4,q,q,r2-4,r2)}
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  return {g,points};
 }
 const paper=std({color:0xffffff,roughness:.93,flatShading:true,side:T.DoubleSide,envMapIntensity:.4});
 // Underside of whatever rests on the paper, at (x,z); null outside its footprint.
 const axis=(o,z)=>o.y+(o.z-z)*Math.tan(o.tilt);
 const rests=[
  {x0:PERFUME.x-PERFUME.w/2,x1:PERFUME.x+PERFUME.w/2,z0:PERFUME.z-PERFUME.length,z1:PERFUME.z+.01,
   under:(x,z)=>z<PERFUME.z-PERFUME.h?(Math.abs(x-PERFUME.x)<.095?axis(PERFUME,z)-.092:null):axis(PERFUME,z)-PERFUME.d/2-.004},
  {x0:CANDLE.x-CANDLE.r,x1:CANDLE.x+CANDLE.r,z0:CANDLE.z-CANDLE.length,z1:CANDLE.z+.01,
   under:(x,z)=>axis(CANDLE,z)-Math.sqrt(Math.max(0,CANDLE.r**2-(x-CANDLE.x)**2))-.006},
  {x0:.03,x1:INX,z0:-INZ,z1:-.04,under:()=>.27},
  {x0:CARD.x-CARD.w/2,x1:CARD.x+CARD.w/2,z0:CARD.z-CARD.h*Math.cos(CARD.tilt),z1:CARD.z,under:(x,z)=>axis(CARD,z)-.012}
 ];
 const tones=[0xf8eddc,0xf3e6d1,0xfbf3e6,0xefdfc6,0xf6e9d6,0xe4d0b2,0xf7ecdb,0xf2e4ce,0xe3cabd,0xf9f0e0].map(c=>new T.Color(c));
 const filler=group(root),kinds=11,each=68,strands=[],fluffy=[];
 const pose=new T.Object3D();
 for(let k=0;k<kinds;k++){
  const {g,points}=strand(),mesh=new T.InstancedMesh(g,paper,each);mesh.frustumCulled=false;filler.add(mesh);fluffy.push(mesh);
  for(let i=0;i<each;i++){
   const wall=rng()<.42,scale=wall?.66+.3*rng():.8+.32*rng();
   pose.rotation.set((rng()-.5)*(wall?1.5:.7),rng()*6.283,(rng()-.5)*(wall?1.5:.7));pose.scale.setScalar(scale);pose.updateMatrix();
   const at=points.map(q=>q.clone().multiplyScalar(scale).applyEuler(pose.rotation));
   const lo=q=>Math.min(...at.map(a=>a[q])),hi=q=>Math.max(...at.map(a=>a[q]));
   const pad=.018,fit=(v,q,half)=>Math.max(-half+pad-lo(q),Math.min(half-pad-hi(q),v));
   let x=(rng()*2-1)*INX,z=(rng()*2-1)*INZ;
   if(wall){const turn=rng();if(turn<.25)x=-INX;else if(turn<.5)x=INX;else if(turn<.75)z=-INZ;else z=INZ}
   x=fit(x,'x',INX);z=fit(z,'z',INZ);
   const edge=Math.max(Math.abs(x)/INX,Math.abs(z)/INZ);
   const level=Math.pow(rng(),1.15);
   const y=Math.min(.475-hi('y'),FLOOR+.012-lo('y')+level*(.15+.13*ramp(.55,.95,edge)));
   // Work out how the strand yields to each object: nudged aside, or pressed flat beneath it.
   const yields=rests.map((rest,index)=>{
    const inside=(dx,dz,r)=>at.filter(a=>{const px=a.x+x+dx,pz=a.z+z+dz;if(px<r.x0||px>r.x1||pz<r.z0||pz>r.z1)return false;const u=r.under(px,pz);return u!==null&&a.y+y+.006>u});
    const hit=inside(0,0,rest);if(!hit.length)return null;
    const tries=[[rest.x0-Math.max(...hit.map(a=>a.x+x))-.012,0],[rest.x1-Math.min(...hit.map(a=>a.x+x))+.012,0],[0,rest.z0-Math.max(...hit.map(a=>a.z+z))-.012],[0,rest.z1-Math.min(...hit.map(a=>a.z+z))+.012]]
     .filter(([a,b])=>Math.hypot(a,b)<.15).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
    if(index<2)for(const [a,b] of tries){
     if(x+a+lo('x')<-INX+pad||x+a+hi('x')>INX-pad||z+b+lo('z')<-INZ+pad||z+b+hi('z')>INZ-pad)continue;
     if(rests.every(r=>!inside(a,b,r).length))return {dx:a,dz:b,k:1};
    }
    const k=Math.min(...hit.map(a=>Math.max(.04,(rest.under(a.x+x,a.z+z)-FLOOR-.006)/(a.y+y-FLOOR))));
    return {dx:0,dz:0,k:Math.min(1,k)};
   });
   const tone=tones[Math.floor(rng()*tones.length)],shade=.56+.4*Math.min(1,(y-FLOOR)/.17);
   strands.push({mesh,i,x,y,z,matrix:pose.matrix.clone(),yields,delay:rng()*.35,tone,shade});
  }
 }
 const squash=new T.Matrix4(),tint=new T.Color();let settledKey='';
 function fill(drop,loads){
  const key=[drop,...loads].map(v=>v.toFixed(4)).join();if(key===settledKey)return;settledKey=key;
  for(const s of strands){
   let k=1,dx=0,dz=0,press=0;
   s.yields.forEach((e,j)=>{if(!e||!loads[j])return;k=Math.min(k,mix(1,e.k,loads[j]));if(!dx&&!dz){dx=e.dx*loads[j];dz=e.dz*loads[j]}press=Math.max(press,(e.k<1?1:.45)*loads[j])});
   const fall=ramp(s.delay,s.delay+.65,drop),loose=1-fall;
   // Gathered a little while it is lowered, then it springs out to the walls.
   const spread=mix(.84,1,fall);
   s.world??=new T.Matrix4();
   squash.makeScale(1,k,1);squash.elements[13]=FLOOR*(1-k);
   s.world.copy(s.matrix);const e=s.world.elements;
   e[12]=s.x*spread+dx;e[13]=s.y+loose*(.05+.55*(s.y-FLOOR)+.12*s.delay);e[14]=s.z*spread+dz;
   s.world.premultiply(squash);s.mesh.setMatrixAt(s.i,s.world);
   s.mesh.setColorAt(s.i,tint.copy(s.tone).multiplyScalar(s.shade*(1-.34*press)));
  }
  for(const f of fluffy){f.instanceMatrix.needsUpdate=true;f.instanceColor.needsUpdate=true}
 }

 // ---- Eau de parfum ---------------------------------------------------------------
 function recline(o){const outer=group(root),inner=group(outer);inner.rotation.x=-Math.PI/2+o.tilt;return [outer,inner]}
 const [perfume,bottle]=recline(PERFUME);let perfumeCap;
 {
  const {w,h,d}=PERFUME;
  rounded(bottle,glass,0,h/2,0,w,h,d,.021);
  // The liquid sits in a cavity with a heavy glass base; a gradient carries its depth.
  const tone=canvasMap(256,256,c=>{
   const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#efcd92');g.addColorStop(.12,'#dbab63');g.addColorStop(.7,'#c7924a');g.addColorStop(1,'#e6bb74');c.fillStyle=g;c.fillRect(0,0,256,256);
   for(const [a,b] of [[0,34],[256,222]]){const s=c.createLinearGradient(a,0,b,0);s.addColorStop(0,'rgba(150,88,48,.55)');s.addColorStop(.5,'rgba(255,236,190,.35)');s.addColorStop(1,'rgba(255,232,196,0)');c.fillStyle=s;c.fillRect(0,0,256,256)}
  });
  tone.wrapS=tone.wrapT=T.RepeatWrapping;
  const juice=phys({map:tone,roughness:.12,clearcoat:.6,emissive:0xc99a4e,emissiveIntensity:.08,envMapIntensity:.7});
  const level=.372,liquid=rounded(bottle,juice,0,.048+level/2,0,w-.07,level,d-.062,.018).geometry;
  const uv=liquid.attributes.uv,p=liquid.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/(w-.07)+.5,p.getY(i)/level+.5);
  rounded(bottle,std({color:0xfbe6c8,roughness:.2,envMapIntensity:.8}),0,.048+level+.001,0,w-.078,.004,d-.07,.002);
  drum(bottle,std({color:0xf4ead9,roughness:.4}),0,.42,0,.007,.1,12);
  // Pump: crimped collar, stepped ferrule and the actuator that the cap covers.
  drum(bottle,polished,0,h-.003,0,.062,.012,56);
  turned(bottle,brass,[[0,h+.008],[.052,h+.008],[.054,h+.03],[.047,h+.036],[0,h+.036]],{seg:72,flute:.02,lobes:36});
  drum(bottle,polished,0,h+.034,0,.03,.045,40);drum(bottle,brass,0,h+.078,0,.041,.042,48);
  const nozzle=drum(bottle,m.shadowgap,0,h+.099,.039,.005,.004,14);nozzle.rotation.x=Math.PI/2;
  perfumeCap=group(bottle,0,h+.034,0);
  turned(perfumeCap,brass,[[.074,0],[.082,0],[.084,.006],[.084,.172],[.078,.18],[0,.181]],{seg:96,bevel:.005});
  turned(perfumeCap,polished,[[.0835,.012],[.0862,.014],[.0862,.024],[.0835,.026]],{seg:96,bevel:.001});
  const label=stock.clone();label.map=canvasMap(1024,1024,c=>{
   c.fillStyle='#fbf3e5';c.fillRect(0,0,1024,1024);
  });
  rounded(bottle,label,0,.235,d/2+.0022,.286,.272,.0044,.0018);
  const ink=foil(1024,972,c=>{
   c.lineWidth=7;c.strokeRect(42,42,940,888);
   spaced(c,'ELORA',512,470,196,38);rule(c,512,566,230,5);spaced(c,'EAU DE PARFUM',512,716,72,13);
  },0x7d5220);
  add(bottle,new T.PlaneGeometry(.286,.272),ink,0,.235,d/2+.0052);
 }

 // ---- Scented candle --------------------------------------------------------------
 const [candle,jar]=recline(CANDLE);let candleLid;
 {
  const r=.208;
  turned(jar,frosted,[[0,0],[r-.02,0],[r-.004,.007],[r,.024],[r,.418],[r-.006,.426],[r-.013,.42],[r-.015,.034],[0,.03]],{bevel:.006,seg:112});
  const wax=phys({color:0xf7ead2,roughness:.55,sheen:.35,sheenColor:0xffe6c2,emissive:0x5a3a1c,emissiveIntensity:.12,bumpMap:fibre,bumpScale:.12,envMapIntensity:.6});
  turned(jar,wax,[[0,.032],[r-.017,.032],[r-.017,.35],[r-.026,.344],[.06,.341],[.02,.344],[0,.346]],{seg:80});
  tube(jar,std({color:0xeee2cc,roughness:1}),[[0,.34,0],[.002,.365,.001],[.005,.395,.002]],.0045,10,8);
  candleLid=group(jar,0,.412,0);
  turned(candleLid,brass,[[0,0],[.213,0],[.2135,.008],[.2135,.078],[.206,.086],[0,.087]],{seg:112,bevel:.005});
  turned(candleLid,polished,[[.213,.006],[.216,.008],[.216,.016],[.213,.018]],{seg:112,bevel:.001});
  const arc=1.5,rr=r+.0018,label=new T.CylinderGeometry(rr,rr,.27,72,1,true,-arc/2,arc);
  add(jar,label,stock,0,.206,0);
  const ink=foil(1024,886,c=>{
   c.lineWidth=7;c.strokeRect(40,40,944,806);
   spaced(c,'ELORA',512,342,186,38);rule(c,512,428,220,5);spaced(c,'SCENTED CANDLE',512,572,70,10);spaced(c,'Rose & Vanilla',512,704,74,2,'italic');
  },0x7d5220);
  add(jar,new T.CylinderGeometry(rr+.0008,rr+.0008,.27,72,1,true,-arc/2,arc),ink,0,.206,0);
 }

 // ---- Flowers ---------------------------------------------------------------------
 const flowers=group(root),tie=V(.045,.265,-.115);
 {
  const heads=[
   [.44,.262,-.335,.182,palette.rose,[.06,1,.5],.4],
   [.185,.262,-.4,.128,0xf8ecd8,[-.16,1,.46],1.7],
   [.685,.268,-.42,.112,0xf4e5cd,[.26,1,.4],3.1]];
  const turn=new T.Quaternion();
  const face=(o,dir,a)=>{o.quaternion.setFromUnitVectors(UP,V(...dir).normalize()).multiply(turn.setFromAxisAngle(UP,a));return o};
  for(const [x,y,z,size,color,dir,a] of heads){
   const mat=petal.clone();mat.color.set(color);mat.color.multiplyScalar(.86);
   face(add(flowers,rose(rng),mat,x,y,z),dir,a).scale.setScalar(size);
   tube(flowers,stem,[[tie.x-.06,tie.y-.045,tie.z+.06],[tie.x,tie.y-.02,tie.z],[mix(tie.x,x,.55),.27,mix(tie.z,z,.6)],[x,y+.01,z]],.0055,18,7);
  }
  // A few small leaves only, tucked behind the heads.
  const blade=leaf(.3,.4,.2);
  for(const [x,y,z,dir,a,s] of [[.29,.3,-.44,[-.2,.5,-.7],.4,.16],[.6,.3,-.31,[.9,.4,.32],1,.15],[.3,.3,-.27,[-.6,.45,.35],2.2,.13],[.6,.31,-.49,[.1,.6,-.5],.1,.14]])
   face(add(flowers,blade,foliage,x,y,z),dir,a).scale.setScalar(s);
  // Baby's breath: branching hair-thin stems, each tip a tiny double flower.
  const puff=join([0,1,2,3,4,5,6,7,8].map(k=>surface(2,3,(a,b)=>{
   const u=a*2-1,inner=k>4,t=k*(inner?1.571:1.2566)+(inner?.4:0),w=u*(inner?.34:.46)*Math.sin(Math.PI*Math.min(1,.14+b*.74)),r=b*(inner?.62:1);
   return [r*Math.cos(t)-w*Math.sin(t),(inner?.62:.3)*b*b+.04+.08*u*u,r*Math.sin(t)+w*Math.cos(t)];
  },(a,b)=>{const l=.7+.3*b;return [l,l*.985,l*(.88+.1*b)]})));
  const tips=[];
  for(const [x,y,z,n] of [[.07,.4,-.52,9],[.3,.43,-.53,9],[.52,.42,-.53,8],[.73,.42,-.555,8],[.24,.4,-.2,7],[.06,.38,-.3,7]]){
   const fork=V(mix(tie.x,x,.62),.34,mix(tie.z,z,.62));
   tube(flowers,stem,[[tie.x,tie.y,tie.z],[mix(tie.x,fork.x,.5),.31,mix(tie.z,fork.z,.5)],fork.toArray()],.0024,8,5);
   for(let i=0;i<n;i++){
    const a=i*2.4+x*9,q=.018+.062*Math.sqrt(i/n),end=V(Math.min(INX-.03,x+q*Math.cos(a)),y+.045*(rng()-.35),Math.max(-INZ+.03,z+q*.8*Math.sin(a)));
    tube(flowers,stem,[fork.toArray(),fork.clone().lerp(end,.6).add(V(0,.014,0)).toArray(),end.toArray()],.0011,5,4);
    tips.push([end,.0135+.0085*rng(),a]);
   }
  }
  const breath=petal.clone();breath.color.set(0xfffaf0);
  const inst=new T.InstancedMesh(puff,breath,tips.length);
  tips.forEach(([at,s,a],i)=>{pose.position.copy(at);pose.quaternion.setFromUnitVectors(UP,V((rng()-.5)*.9,1,.25+(rng()-.5)*.8).normalize()).multiply(turn.setFromAxisAngle(UP,a));pose.scale.setScalar(s);pose.updateMatrix();inst.setMatrixAt(i,pose.matrix)});
  flowers.add(inst);
 }

 // ---- Greeting card ---------------------------------------------------------------
 const inscription=foil(1536,954,c=>{
  c.lineWidth=7;c.strokeRect(52,52,1432,850);
  spaced(c,'ELORA',768,420,226,52);rule(c,768,526,300,6);spaced(c,'Made especially for you',768,704,104,2,'italic');
 },0x7d5220);
 function greeting(parent,w,printed=true){
  const h=w*CARD.h/CARD.w;rounded(parent,stock,0,h/2,0,w,h,.009,.003);
  if(printed)add(parent,new T.PlaneGeometry(w,h),inscription,0,h/2,.0053);
 }
 const [note,noteInner]=recline(CARD);greeting(noteInner,CARD.w);

 // ---- Burgundy satin --------------------------------------------------------------
 // Every piece is a closed strip of cloth swept along a centre line, reshaped in place as
 // the scroll moves. `at(t)` gives the centre c, cross direction a, width w and fold height.
 const RW=.205,THICK=.0042,ribbon=group(root);
 function cloth(n,k){
  const count=(n+1)*(k+1)*2,geo=new T.BufferGeometry(),ix=[],row=2*(k+1);
  for(const name of ['position','color'])geo.setAttribute(name,new T.BufferAttribute(new Float32Array(count*3),3));
  geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2));
  const quad=(a,b,c2,d)=>ix.push(a,b,c2,b,d,c2);
  for(let i=1;i<=n;i++){
   const p=(i-1)*row,q=i*row,u=k+1;
   for(let j=1;j<=k;j++){quad(p+j-1,p+j,q+j-1,q+j);quad(p+u+j,p+u+j-1,q+u+j,q+u+j-1)}
   quad(p+u,p,q+u,q);quad(p+k,p+u+k,q+k,q+u+k);
  }
  for(let j=1;j<=k;j++){const u=k+1,e=n*row;quad(j,j-1,u+j,u+j-1);quad(e+j-1,e+j,e+u+j-1,e+u+j)}
  geo.setIndex(ix);const mesh=add(ribbon,geo,satin);mesh.frustumCulled=false;
  const pos=geo.attributes.position,col=geo.attributes.color,uv=geo.attributes.uv,T0=V(),A=V(),N=V(),P=V();
  return {mesh,shape(at){
   const rows=Array.from({length:n+1},(_,i)=>at(i/n));let run=0;
   for(let i=0;i<=n;i++){
    const o=rows[i];if(i)run+=o.c.distanceTo(rows[i-1].c);
    T0.copy(rows[Math.min(n,i+1)].c).sub(rows[Math.max(0,i-1)].c);
    if(o.t)T0.copy(o.t);T0.normalize();
    A.copy(o.a).addScaledVector(T0,-o.a.dot(T0)).normalize();N.crossVectors(A,T0);
    for(let j=0;j<=k;j++){
     const u=j/k*2-1,edge=Math.abs(u),lift=(o.fold?o.fold(u):0)+.0007*Math.exp(-(((edge-.93)/.05)**2));
     P.copy(o.c).addScaledVector(A,u*o.w/2).addScaledVector(T0,(o.skew||0)*u).addScaledVector(N,lift);
     const thin=THICK/2*(1-.45*edge**8),tone=(o.shade?o.shade(u):1)*(edge>.97?.95:1);
     for(const side of [0,1]){
      const v=i*row+side*(k+1)+j,h=side?-thin:thin;
      pos.setXYZ(v,P.x+N.x*h,P.y+N.y*h,P.z+N.z*h);col.setXYZ(v,tone,tone,tone);uv.setXY(v,u*o.w/2/.1,run/.1);
     }
    }
   }
   pos.needsUpdate=col.needsUpdate=uv.needsUpdate=true;geo.computeVertexNormals();
  }};
 }

 // Half a wrap: from under the box, up the side, around the lid's lip and over to the crossing.
 const GAP=.0055,hem=H+TOP-SKIRT,top=LIDTOP+GAP;
 function halfWrap(point,across,reach,lift){
  const pts=[[W,D][lift]/2+GAP,[W,D][lift]/2+GAP,[LW,LD][lift]/2+GAP,[LW,LD][lift]/2+GAP,0]
   .map((d,i)=>point(d,[.001,hem-.12,hem-.006,top+lift*.0062,top+lift*.0062][i])),path=[];
  const line=(a,b)=>{const n=Math.max(1,Math.round(a.distanceTo(b)/.004));for(let i=0;i<n;i++)path.push(a.clone().lerp(b,i/n))};
  let from=pts[0];
  for(let i=1;i<4;i++){
   const r=i===3?.011:.016,a=pts[i].clone().add(pts[i-1].clone().sub(pts[i]).setLength(r)),b=pts[i].clone().add(pts[i+1].clone().sub(pts[i]).setLength(r));
   line(from,a);const bend=new T.QuadraticBezierCurve3(a,pts[i],b);for(let j=0;j<6;j++)path.push(bend.getPoint(j/6));from=b;
  }
  line(from,pts[4]);path.push(pts[4]);
  const at=[0];for(let i=1;i<path.length;i++)at.push(at[i-1]+path[i].distanceTo(path[i-1]));
  const L=at[at.length-1],a=V(...across),strip=cloth(150,8);
  const find=s=>{s=Math.max(0,Math.min(L,s));let lo=0,hi=at.length-1;while(hi-lo>1){const m2=lo+hi>>1;at[m2]<=s?lo=m2:hi=m2}return path[lo].clone().lerp(path[hi],(s-at[lo])/(at[hi]-at[lo]||1))};
  strip.wrap=f=>{
   strip.mesh.visible=f>0;if(!f)return;
   // The part still in the hand leaves the box along its own line and bows outward.
   const s0=L*f,free=.34*Math.min(1,s0/.25)*ramp(0,.42,L-s0),p0=find(s0);
   const dir=find(s0+.03).sub(find(s0-.13)).normalize(),out=a.clone().cross(dir).normalize();
   strip.shape(t=>{
    const s=t*(s0+free);let c;
    if(s<=s0)c=find(s);else{const d=s-s0;c=p0.clone().addScaledVector(dir,d).addScaledVector(out,.95*d*d+.02*Math.sin(d*17)*ramp(0,.2,d))}
    return {c,a,w:RW,fold:u=>.0006*(1-u*u),shade:()=>s<hem+.02&&s>hem-.1?.86:1};
   });
  };
  return strip;
 }
 const wraps=[
  [halfWrap((d,y)=>V(-d,y,0),[0,0,1],0,0),halfWrap((d,y)=>V(d,y,0),[0,0,-1],0,0)],
  [halfWrap((d,y)=>V(CROSS,y,d),[1,0,0],0,1),halfWrap((d,y)=>V(CROSS,y,-d),[-1,0,0],0,1)]];

 // Each strand is one ribbon end. It rises from the crossing as a loose tail; satin is then fed
 // back through the centre so a loop swells out of the pinch while the tail sinks to the lid.
 const KNOT=.06,bowAt=V(CROSS,top+.0062+THICK,0);
 const ends=[
  {s:-1,L:.46,B:.12,rise:.44,z:.07,droop:.05,lean:.3,dir:[-.66,.75],tail:.56,cut:-.052},
  {s:1,L:.44,B:.13,rise:.56,z:-.05,droop:.035,lean:-.16,dir:[.965,.262],tail:.63,cut:.06}].map(o=>({...o,strip:cloth(128,14)}));
 const PINCH=.64;
 function shapeBow(grow,form,settle){
  for(const o of ends){
   o.strip.mesh.visible=grow>0;if(!grow)continue;
   const e1=V(o.s*Math.cos(o.rise),Math.sin(o.rise),o.z).normalize(),e2=V(-o.s*Math.sin(o.rise),Math.cos(o.rise),0);
   const d=V(o.dir[0],0,o.dir[1]).normalize(),acrossTail=V(-d.z*o.s,0,d.x*o.s);
   o.strip.shape(t=>{
    const s=form,base=mix(.006,KNOT,ramp(0,.55,s));let c,a,w,gather,shade;
    if(t<PINCH){
     const q=t/PINCH,b=Math.sin(Math.PI*q),far=o.L*s*Math.pow(b,.9),open=o.B*Math.pow(s,.8)*Math.sin(2*Math.PI*q)*(q<.5?1:.86);
     c=V(0,base,0).addScaledVector(e1,far).addScaledVector(e2,open);c.y-=o.droop*(far/o.L)**2;c.z+=.02*s*Math.sin(q*7+o.s);
     a=V(o.lean*.5*b,-.2*b*s*(o.s<0?1:.7),1);gather=1-ramp(.05,.62,b);w=mix(.44,1,ramp(.03,.6,b))*ramp(-.1,.5,s)*ramp(0,.04,s);
     shade=u=>(.5+.5*ramp(.02,.5,b))*(q>.5?.9:1)*(1-.16*gather*Math.cos(u*9.6));
    }else{
     const q=(t-PINCH)/(1-PINCH),r=q*grow*mix(.74,o.tail,s),down=ramp(.0,.42,q);
     const rest=.0035+.011*Math.sin(Math.PI*ramp(.36,1,q))+.008*ramp(.86,1,q),hang=(1-settle)*(.3*Math.sin(Math.PI*.72*q)*grow+.02*q);
     c=V(d.x*r+.018*Math.sin(q*5)*d.z,mix(base-.004*s,rest,down)+hang,d.z*r-.018*Math.sin(q*5)*d.x);
     a=acrossTail.clone();a.y=.1*s*Math.sin(q*3.4)*(1-ramp(.5,.9,q))*o.s;gather=1-ramp(.04,.5,q);w=mix(mix(.8,.42,s),1,ramp(.02,.46,q));gather*=s;
     shade=u=>(.52+.48*ramp(.02,.34,q))*(1-.14*gather*Math.cos(u*9.6));
    }
    const end=ramp(.86,1,t);
    return {c:c.add(bowAt),a,w:RW*w*ramp(0,.35,grow),skew:o.cut*end*grow,
     fold:u=>s*(.0135*gather*Math.cos(u*9.6+o.s*.5)+.006*(1-gather)*(1-u*u)),shade:u=>mix(1,shade(u),s)};
   });
  }
 }
 // The knot is its own short length of satin, drawn up and over the pinch, then tightened.
 const knot=cloth(72,16);
 function cinch(wind,tight){
  knot.mesh.visible=wind>0;if(!wind)return;
  const slack=1+.75*(1-tight);
  knot.shape(t=>{
   const a=t*wind*Math.PI*2.02,flat=Math.cos(a)>0?.94:1;
   return {c:V(.004*Math.sin(a),KNOT-(KNOT-.003)*Math.cos(a)*(Math.cos(a)<0?slack:1),.061*Math.sin(a)*slack*flat).add(bowAt),a:V(1,.1*Math.sin(a),.05),
    w:mix(.165,.122,tight),t:V(0,Math.sin(a)*KNOT,.061*Math.cos(a)),
    fold:u=>.013*(1-u*u)+tight*(.0034*Math.cos(u*10.5+.7*Math.sin(a+.6))-.002*Math.exp(-(((u+.25)/.12)**2))),
    shade:u=>.8+.2*Math.cos(u*10.5+.7*Math.sin(a+.6))*tight*.5+.1*(1-u*u)};
  });
 }
 const bowShade=shadow(root,.98,.5,CROSS,.03);bowShade.position.y=top+.0095;bowShade.material=bowShade.material.clone();
 let ribbonKey='';
 function tieRibbon(t){
  t=Math.max(0,Math.min(1,t));const key=t.toFixed(5);if(key===ribbonKey)return;ribbonKey=key;
  for(const w of wraps[0])w.wrap(ramp(0,.33,t));
  for(const w of wraps[1])w.wrap(ramp(.2,.52,t));
  shapeBow(ramp(.47,.64,t),ramp(.6,.92,t),ramp(.72,.97,t));cinch(ramp(.7,.88,t),ramp(.82,.97,t));
  bowShade.material.opacity=.4*ramp(.72,.97,t);
 }

 root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.transmission){o.castShadow=o.receiveShadow=true}});

 // ---- Scroll choreography ---------------------------------------------------------
 const arrivals=[[perfume,PERFUME,-1],[candle,CANDLE,1],[flowers,{x:0,y:0,z:0},1],[note,CARD,-1]];
 function update(p){
  const step=(p-.45)*20,phase=(i,a,b)=>ramp(a,b,step-i);
  // One lid path, played forward to open the box and backward to close it.
  const open=step<6?phase(0,.02,.95):1-phase(6,.03,.95);
  const up=ramp(0,.34,open),across=ramp(.2,.78,open),down=ramp(.68,1,open);
  lid.position.set(1.79*across,H+.42*up-(H+.42-SKIRT+TOP-.002)*down,-.13*across);
  lid.rotation.set(0,-.045*across,-.1*Math.sin(Math.PI*across));
  lidShade.position.x=lid.position.x;lidShade.position.z=lid.position.z;lidShade.material.opacity=.62*down;

  const inside=step>1&&step<7;
  filler.visible=inside;
  if(inside){
   const enter=phase(1,0,.56),drop=phase(1,.4,.96);
   filler.position.set(-3.4*(1-enter),.74*(1-ramp(.36,.8,step-1)),-.5*(1-enter));
   filler.rotation.z=-.1*(1-enter);
   fill(drop,arrivals.map((_,i)=>phase(i+2,.62,.94)));
  }
  arrivals.forEach(([o,at,from],i)=>{
   const enter=phase(i+2,0,.58),settle=phase(i+2,.5,.94),away=1-enter;
   o.visible=inside&&step>i+2;
   o.position.set(at.x+from*3.5*away,at.y+.66*(1-settle)+.25*away,at.z-.5*away);
   o.rotation.set(0,from*-.3*away,from*.12*(1-settle)*(1-.4*enter));
  });
  // The cap and the jar lid seat last, so the atomiser and the wick are both seen.
  perfumeCap.position.y=PERFUME.h+.034+.17*(1-phase(2,.46,.86));
  candleLid.position.y=.412+.2*(1-phase(3,.46,.86));

  // The whole wrap and bow is one reversible gesture between .80 and .89.
  tieRibbon((p-.8)/.09);
  const shut=1-ramp(0,.3,open);hems.visible=shut>0;hemShade.opacity=shut;
 }
 const satinRoll=satin.clone();satinRoll.vertexColors=false;
 return {update,greeting,satinRoll};
}
