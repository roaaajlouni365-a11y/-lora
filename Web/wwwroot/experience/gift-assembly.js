import * as T from '/Share/vendor/three-0.160.0.module.js';
import {surface,join,leaf,leafMap,grainMap} from './window-display.js?v=4';
import {skyLit} from './facade.js?v=display2';

// The eight assembly stages, all built around one ivory box. Units match the wrapping
// table: the box is W x H x D, x runs right, z toward the viewer, y up from the marble.
const W=1.66,D=1.26,H=.56,WALL=.026,FLOOR=.036,LIP=.024,SKIRT=.135,TOP=.03;
const LIDTOP=H+TOP,INX=W/2-WALL,INZ=D/2-WALL;
const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const ramp=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
// Where each product rests: the axis starts at (x,y,z) and climbs toward the back by `tilt`.
const CANDLE={x:-.4,y:.29,z:.555,tilt:.035,r:.236,length:.62};
// The confectionery box: origin at its lower front edge, d deep, leaning toward the viewer.
const SWEETS={x:.375,y:.305,z:.528,tilt:.115,w:.76,d:.635,h:.125};
const CROSS=-.06;

export const palette={ivory:0xf3e8d7,cream:0xdcc8ac,burgundy:0x702331,gold:0xb99a60,cocoa:0x43251c,green:0x59634a};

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
 // Extrapolated normals along the ribbon's silhouette would otherwise sparkle.
 satin.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=min(outgoingLight,vec3(.62,.2,.24));\n#include <opaque_fragment>')};
 const frosted=phys({color:0xfffaf2,transmission:1,roughness:.24,ior:1.46,thickness:.05,bumpMap:fibre,bumpScale:.06,envMapIntensity:1.2});
 const petal=phys({color:0xffffff,roughness:.72,vertexColors:true,side:T.DoubleSide,envMapIntensity:.55,sheen:.35,sheenRoughness:.6,sheenColor:0xfff0e4});
 const foliage=std({color:0x626d52,roughness:.68,bumpMap:leafMap(),bumpScale:.5,side:T.DoubleSide,envMapIntensity:.55});
 const stem=std({color:0x75805a,roughness:.85});
 skyLit([brass,polished,frosted]);

 // ---- Lettering -------------------------------------------------------------------
 function spaced(c,text,x,y,size,gap,style=''){
  c.font=`${style} ${size}px "Bodoni Moda",Georgia,serif`;c.letterSpacing=gap+'px';c.textAlign='center';c.fillText(text,x+gap/2,y);
 }
 function rule(c,x,y,w,k){
  c.lineWidth=k;c.beginPath();c.moveTo(x-w,y);c.lineTo(x-k*7,y);c.moveTo(x+k*7,y);c.lineTo(x+w,y);
  c.moveTo(x,y-k*4);c.lineTo(x+k*4,y);c.lineTo(x,y+k*4);c.lineTo(x-k*4,y);c.closePath();c.stroke();
 }
 // Foil is its own metallic layer, so it catches the light while the paper stays matt.
 function foil(w,h,draw,color=0x6d4217){
  const map=canvasMap(w,h,c=>{c.fillStyle=c.strokeStyle='#fff';draw(c,w,h)});
  const mat=std({color,map,metalness:.5,roughness:.4,transparent:true,depthWrite:false,envMapIntensity:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  mat.envMapIntensity=.55;skyLit([mat]);return mat;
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

 // Soft occlusion where the box meets the marble, following its rectangular footprint.
 const rim=canvasMap(256,256,c=>{c.filter='blur(13px)';c.fillStyle='rgba(50,26,16,.9)';c.fillRect(38,38,180,180)});
 const seat=add(root,new T.PlaneGeometry(W*256/180*1.03,D*256/180*1.05).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:rim,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),0,.0032,0);seat.receiveShadow=false;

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
  const n=20,L=.34+.26*rng(),w=.022+.017*rng(),t=.0024,amp=.011+.008*rng(),pitch=2;
  const bend=(rng()-.5)*6.4,sway=rng()*6.3,twist=(rng()-.5)*5.5,roll=(rng()-.5)*1.4,arch=.022+.036*rng();
  const mid=[],p=[],ix=[];let x=0,z=0;
  for(let i=0;i<=n;i++){
   const s=i/n,a=bend*s+.9*Math.sin(s*5+sway),step=L/n*(.72+.56*rng());
   x+=Math.cos(a)*step;z+=Math.sin(a)*step;
   mid.push([x,arch*Math.sin(s*4.6+sway)+amp*(Math.abs((i/pitch)%2-1)*2-1)*(.75+.45*rng()),z,a,roll+twist*s+.3*Math.sin(s*9)]);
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
  {x0:CANDLE.x-CANDLE.r,x1:CANDLE.x+CANDLE.r,z0:CANDLE.z-CANDLE.length,z1:CANDLE.z+.01,
   under:(x,z)=>axis(CANDLE,z)-Math.sqrt(Math.max(0,CANDLE.r**2-(x-CANDLE.x)**2))-.006},
  {x0:SWEETS.x-SWEETS.w/2,x1:SWEETS.x+SWEETS.w/2,z0:SWEETS.z-SWEETS.d,z1:SWEETS.z+.024,under:(x,z)=>axis(SWEETS,z)-.008},
  {x0:-.12,x1:INX,z0:-INZ,z1:-.1,under:()=>.25}
 ];
 // The paper is heaped where it carries something, and highest in the open corner.
 const heap=(x,z)=>z>-.1?(x>0?.13:.03):.16*ramp(.1,-.15,x);
 const tones=[0xf6e6cd,0xf0dec2,0xf8ebd6,0xead5b6,0xf3e1c6,0xe2caa6,0xf4e3ca,0xeedbbd,0xe6d0b0,0xf7e9d2].map(c=>new T.Color(c));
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
   const y=Math.min(.475-hi('y'),FLOOR+.012-lo('y')+level*(.15+.13*ramp(.55,.95,edge)+heap(x,z)));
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
   const tone=tones[Math.floor(rng()*tones.length)],shade=.66+.36*Math.min(1,(y-FLOOR)/.17);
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

 // ---- Scented candle --------------------------------------------------------------
 function recline(o){const outer=group(root),inner=group(outer);inner.rotation.x=-Math.PI/2+o.tilt;return [outer,inner]}
 const [candle,jar]=recline(CANDLE);
 {
  // Thick frosted glass with a heavy foot and soft shoulders; the wax stands clear of the wall.
  const r=.229;
  turned(jar,frosted,[[0,0],[r-.034,0],[r-.012,.006],[r-.003,.02],[r,.044],[r,.478],[r-.005,.498],[r-.014,.505],[r-.019,.49],[r-.02,.05],[r-.03,.04],[0,.038]],{bevel:.007,seg:128});
  const wax=phys({color:0xf6e8cf,roughness:.55,sheen:.35,sheenColor:0xffe6c2,emissive:0x5a3a1c,emissiveIntensity:.12,bumpMap:fibre,bumpScale:.12,envMapIntensity:.6});
  turned(jar,wax,[[0,.041],[r-.032,.041],[r-.022,.052],[r-.022,.43],[r-.032,.424],[.07,.42],[0,.424]],{seg:96});
  // Lid: a spun brass cap with a rolled hem, a rounded crown and a shallow recess on top.
  const cap=group(jar,0,.492,0);
  turned(cap,brass,[[.222,0],[.2345,0],[.236,.006],[.236,.104],[.2335,.114],[.226,.1215],[.214,.124],[.2,.1235],[.196,.1205],[0,.12]],{seg:144,bevel:.004});
  turned(cap,polished,[[.2352,.004],[.2374,.006],[.2374,.013],[.2352,.015]],{seg:144,bevel:.001});
  const arc=1.26,tall=.31,at=.252,label=new T.CylinderGeometry(r+.0018,r+.0018,tall,72,1,true,-arc/2,arc);
  add(jar,label,stock,0,at,0);
  const ink=foil(1024,976,c=>{
   c.lineWidth=5;c.strokeRect(44,44,936,888);c.lineWidth=2;c.strokeRect(58,58,908,860);
   spaced(c,'ELORA',512,400,208,34);rule(c,512,496,190,4);spaced(c,'SCENTED CANDLE',512,640,68,9);spaced(c,'Rose & Vanilla',512,768,78,2);
  },0x8a5c22);
  add(jar,new T.CylinderGeometry(r+.0026,r+.0026,tall,72,1,true,-arc/2,arc),ink,0,at,0);
 }

 // ---- Fine chocolates -------------------------------------------------------------
 const sweets=group(root),coffret=group(sweets);coffret.rotation.x=SWEETS.tilt;
 {
  const {w,d,h}=SWEETS,wall=.013,cap=.2,cellX=(w-wall*2)/3,front=d-cap-wall,cellZ=front/2;
  const wine=std({color:0x571b28,roughness:.8,bumpMap:boardGrain,bumpScale:.7,envMapIntensity:.55});
  const inner=std({color:0x35120f,roughness:.86,envMapIntensity:.4}),pleat=std({color:0x4a281b,roughness:.8,side:T.DoubleSide,envMapIntensity:.5});
  rounded(coffret,wine,0,wall/2,-d/2,w,wall,d,.004);
  for(const e of [-1,1]){
   rounded(coffret,wine,e*(w-wall)/2,h/2,-d/2,wall,h,d,.004);
   rounded(coffret,wine,0,h/2,e<0?-d+wall/2:-wall/2,w,h,wall,.004);
   rounded(coffret,brass,e*(w/2+.0004),h-.013,-front/2,.0016,.0036,front+wall,.0006);
   rounded(coffret,brass,e*(w/2-wall/2),h+.0004,-front/2-wall/2,.0032,.0016,front,.0006);
  }
  rounded(coffret,brass,0,h-.013,.0004,w-.004,.0036,.0016,.0006);
  rounded(coffret,brass,0,h+.0004,-wall/2,w-wall,.0016,.0032,.0006);
  // Lined well, divided three by two.
  rounded(coffret,inner,0,wall+.002,-wall-front/2,w-wall*2,.004,front,.001);
  for(const e of [-1,1])rounded(coffret,inner,e*(w/2-wall-.0015),h/2+.004,-wall-front/2,.003,h-.02,front,.001);
  rounded(coffret,inner,0,h/2+.004,-wall-.0015,w-wall*2,h-.02,.003,.001);
  rounded(coffret,inner,0,h/2,-wall-front,w-wall*2,h-.004,.004,.001);
  for(const e of [-.5,.5])rounded(coffret,inner,e*cellX,.058,-wall-front/2,.005,.084,front,.0015);
  rounded(coffret,inner,0,.058,-wall-cellZ,w-wall*2,.084,.005,.0015);
  // The matching lid, slid back to rest over the rear of the box.
  const lift=h+.004,lidW=w+.016,back=-d+cap/2-.004,cover=group(coffret,0,lift,back);
  rounded(cover,wine,0,.011,0,lidW,.013,cap+.012,.005);
  rounded(cover,wine,0,-.012,cap/2,lidW,.052,.011,.0045);
  rounded(cover,wine,0,-.02,-cap/2-.0005,lidW,.064,.011,.0045);
  for(const e of [-1,1])rounded(cover,wine,e*(lidW/2-.0038),-.02,0,.0075,.064,cap+.01,.0035);
  const crest=foil(1536,422,c=>{
   c.lineWidth=5;c.strokeRect(26,26,1484,370);
   spaced(c,'ELORA',768,222,142,24);spaced(c,'Fine Chocolates',768,322,64,4);
  },0xcf9f55);
  const face=add(cover,new T.PlaneGeometry(lidW-.012,cap),crest,0,.0181,0);face.rotation.x=-Math.PI/2;

  // Pleated paper cup, shared by the six compartments.
  const cupGeo=join([surface(168,5,(a,b)=>{
   const t=a*Math.PI*2,z=2*Math.abs((a*42)%1-.5)-.5,R=.066+.036*b**.8+z*.0075*(.35+.65*b);
   return [R*Math.sin(t),.066*b+.004*z*b,R*Math.cos(t)];
  }),surface(40,1,(a,b)=>[.066*b*Math.sin(a*6.2832),.0006,.066*b*Math.cos(a*6.2832)])]);
  const chip=(seed,flat)=>{const g=new T.IcosahedronGeometry(1,0),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.34*Math.sin(x*4.1+seed)*Math.cos(z*3.7+seed*2)+.16*Math.sin(y*6+seed);p.setXYZ(i,x*k,y*k*flat,z*k)}
   g.computeVertexNormals();return g};
  const mottled=grainMap(128,(x,y)=>.62+.16*Math.sin(x*.21+Math.sin(y*.17)*2)+.22*noise(),2,2);
  const melt=(color,roughness,sheen)=>phys({color,roughness,roughnessMap:mottled,bumpMap:mottled,bumpScale:.22,clearcoat:.1,clearcoatRoughness:.42,sheen:.2,sheenRoughness:.6,sheenColor:sheen,envMapIntensity:.9});
  const white=melt(0xeed9b4,.62,0xfff0d8),ivoryChoc=melt(0xefdcb6,.6,0xfff0d8),milk=melt(0x6e3a24,.55,0xb98060),dark=melt(0x3a1a11,.52,0x8a5540),noir=melt(0x33150f,.58,0x8a5540);
  const icing=phys({color:0xf6ead2,roughness:.5,clearcoat:.1}),caramel=phys({color:0x9a5226,roughness:.45,clearcoat:.15});
  // A moulded body: `n` squares the plan, `up` and `low` set the crown and the foot.
  function bonbon(parent,mat,{r,up,low,n=2,seed}){
   const geo=new T.SphereGeometry(1,60,40),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n)**(-1/n);
    const uneven=1+.007*Math.sin(x*3.1+seed)*Math.cos(z*2.7+seed*3)+.004*Math.sin(x*8+z*7+y*6+seed);
    p.setXYZ(i,r*k*x*uneven,low+(y>0?up:low)*k*y*(y>0?uneven:1),r*k*z*uneven);
   }
   geo.computeVertexNormals();const q=geo.attributes.normal,v=V();
   for(let j=0;j<=40;j++){const a=j*61,b=a+60;
    if(j===0||j===40){for(let i=a;i<=b;i++)q.setXYZ(i,0,j?-1:1,0);continue}
    v.fromBufferAttribute(q,a).add(V().fromBufferAttribute(q,b)).normalize();q.setXYZ(a,v.x,v.y,v.z);q.setXYZ(b,v.x,v.y,v.z)}
   add(parent,geo,mat);
   const top=(x,z)=>low+up*Math.max(0,1-Math.abs(x/r)**n-Math.abs(z/r)**n)**(1/n);
   const normal=(x,z)=>V(top(x-.002,z)-top(x+.002,z),.004,top(x,z-.002)-top(x,z+.002)).normalize();
   return {top,normal,r};
  }
  // Scattered topping, denser at the crown, each piece bedded in the surface.
  function sprinkle(parent,body,mat,{count,spread,size,flat=.7,tones,sink=.35,seed}){
   const mesh=new T.InstancedMesh(chip(seed,flat),mat,count),o=new T.Object3D(),spin=new T.Quaternion();
   for(let i=0;i<count;i++){
    const a=i*2.4+seed,q=spread*Math.sqrt(i/count)*(.75+.5*rng()),x=q*Math.cos(a),z=q*Math.sin(a),k=size*(.45+.95*rng()),n=body.normal(x,z);
    o.position.set(x,body.top(x,z),z).addScaledVector(n,k*flat*(1-sink*2)+(i<count*.3?k*.35:0));
    o.quaternion.setFromUnitVectors(UP,n.add(V((rng()-.5)*.7,0,(rng()-.5)*.7)).normalize()).multiply(spin.setFromAxisAngle(UP,rng()*6));
    o.scale.set(k,k*(.7+.5*rng()),k*(.6+.5*rng()));o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(tones[i%tones.length]));
   }
   parent.add(mesh);
  }
  function drizzle(parent,body,mat,offsets,{angle,width,wave}){
   const c=Math.cos(angle),e=Math.sin(angle);
   offsets.forEach((off,j)=>{
    const half=Math.sqrt(Math.max(0,.93-(off/body.r)**2))*body.r,pts=[];
    for(let i=0;i<=22;i++){const t=(i/22*2-1)*half,o=off+wave*Math.sin(t*38+j*1.7),x=c*t-e*o,z=e*t+c*o;pts.push([x,body.top(x,z)+width*.2,z])}
    tube(parent,mat,pts,width*(.85+.3*rng()),44,7);
   });
  }
  const crumbs=std({color:0xffffff,roughness:.82,flatShading:true,envMapIntensity:.5}),leafGold=std({color:0xe2b04e,metalness:.95,roughness:.3,flatShading:true,side:T.DoubleSide,envMapIntensity:1.7});skyLit([leafGold]);
  const berry=[0x9c1f2c,0x7d1420,0xb63440,0x8b1a28],nut=[0xc99a5c,0xdcb67c,0xb98347,0xe6c792];
  const make=[
   o=>sprinkle(o,bonbon(o,white,{r:.079,up:.064,low:.046,n:2.15,seed:1}),crumbs,{count:17,spread:.04,size:.0085,tones:berry,seed:2}),
   o=>drizzle(o,bonbon(o,milk,{r:.077,up:.069,low:.044,n:2.05,seed:4}),icing,[-.048,-.026,-.004,.019,.041],{angle:.5,width:.0026,wave:.0015}),
   o=>{o.rotation.y=.1;sprinkle(o,bonbon(o,dark,{r:.069,up:.042,low:.046,n:5.5,seed:7}),crumbs,{count:30,spread:.05,size:.0092,flat:.8,tones:nut,seed:5})},
   o=>sprinkle(o,bonbon(o,noir,{r:.081,up:.058,low:.046,n:2.25,seed:9}),leafGold,{count:22,spread:.036,size:.0078,flat:.14,sink:.1,tones:[0xffffff,0xf5dca0],seed:8}),
   o=>drizzle(o,bonbon(o,ivoryChoc,{r:.078,up:.071,low:.044,n:2,seed:12}),caramel,[-.05,-.024,.003,.027,.05],{angle:1.2,width:.0034,wave:.0042}),
   o=>sprinkle(o,bonbon(o,dark,{r:.077,up:.06,low:.048,n:2.4,seed:15}),crumbs,{count:26,spread:.036,size:.0068,tones:berry,seed:11})];
  make.forEach((fillCup,i)=>{
   const cell=group(coffret,(i%3-1)*cellX,wall+.005,-wall-cellZ*(i<3?1.5:.5));
   add(cell,cupGeo,pleat).rotation.y=i*.7;fillCup(group(cell,0,.004,0,(i*2.3)%1*.5));
  });
 }

 // ---- Flowers ---------------------------------------------------------------------
 // A garden rose built petal by petal: a tight spiral heart, then broad outer petals whose rims
 // roll outward to a soft point.
 function bloom(open){
  const whorls=[[2,.045,.60,2.9,0,.92],[3,.1,.63,2.1,0,.78],[3,.17,.65,1.8,.01,.58],[4,.26,.66,1.45,.03,.42],[4,.36,.66,1.35,.06,.28],[5,.48,.64,1.12,.1,.15],[5,.6,.58,1.08,.15,.05],[5,.73,.5,1,.19,0],[6,.84,.4,.86,.2,0]],parts=[];
  whorls.forEach(([n,r,h,w,curl,close],k)=>{
   for(let i=0;i<n;i++){
    const turn=k*.92+(i+.3*rng())/n*Math.PI*2,R=r*(.96+.1*rng()),HH=h*(.95+.1*rng()),wave=rng()*6,point=.05+.05*rng(),lean=(rng()-.5)*.12,q=curl*open*(.75+.5*rng());
    parts.push(surface(12,10,(a,b)=>{
     const u=a*2-1,e=Math.abs(u),y=b*(1-.24*e**2.6+point*Math.exp(-u*u*16)*(k>3?1:0)),lip=Math.max(0,(y-.6)/.4),l2=lip*lip;
     const out=R*(1-close*Math.pow(y,2.2))*Math.pow(Math.sin(Math.min(1,y*1.1)*Math.PI/2),.7)+.05*u*Math.min(1,y*2)+q*l2*(1+.5*e)+.012*Math.sin(u*5+wave)*lip+.018*(1-e*e)*Math.sin(Math.PI*Math.min(1,y))*(k>3?1:0);
     const t=turn+u*w*(.4+.6*Math.sin(Math.min(1,y*1.4)*Math.PI/2));
     return [out*Math.cos(t),HH*Math.pow(y,1.18)-q*.6*l2*(1+.7*e)+.016*Math.sin(u*4+wave)*lip+lean*u*y*.3,out*Math.sin(t)];
    },(a,b)=>{
     const e=Math.abs(a*2-1),l=(.14+.8*ramp(.22,.86,b)+.1*ramp(.86,1,b))*(.82+.18*k/8)*(1-.1*e*(1-b))*(1+.1*ramp(.9,1,b)),q=1-.2*(1-b)-.05*(8-k)/8;return [l,l*q,l*q*.97];
    }));
   }
  });
  return join(parts);
 }
 const flowers=group(root),tie=V(.3,.2,-.2);
 {
  const heads=[
   [.325,.325,-.345,.2,0x641324,[.02,1,.5],.4,1],
   [.025,.335,-.29,.15,0xf6e8d0,[-.16,1,.55],1.7,.9],
   [.668,.365,-.45,.132,0xf4e5cb,[.16,1,.42],3.1,.9]];
  const turn=new T.Quaternion();
  const face=(o,dir,a)=>{o.quaternion.setFromUnitVectors(UP,V(...dir).normalize()).multiply(turn.setFromAxisAngle(UP,a));return o};
  for(const [x,y,z,size,color,dir,a,open] of heads){
   const mat=petal.clone();mat.color.set(color);
   if(color===0x641324){mat.sheen=.4;mat.sheenColor.set(0x8a2c3e);mat.roughness=.8;mat.envMapIntensity=.4}else{mat.emissive.set(0x6b4a2a);mat.emissiveIntensity=.12}
   face(add(flowers,bloom(open),mat,x,y,z),dir,a).scale.setScalar(size);
   const d=V(...dir).normalize();
   tube(flowers,stem,[[tie.x,tie.y,tie.z],[mix(tie.x,x,.6),.21,mix(tie.z,z,.6)],[x-d.x*.05,y-d.y*.04,z-d.z*.05],[x+d.x*.02,y+d.y*.02,z+d.z*.02]],.006,18,8);
  }
  // Two rounded eucalyptus leaves to the left and a pair tucked between the heads.
  const blade=leaf(.44,.12,.16);
  for(const [x,y,z,dir,a,k] of [[-.03,.37,-.36,[-.35,.55,-.75],.5,.2],[-.06,.36,-.25,[-1,.42,.12],1.3,.18],[.2,.33,-.46,[-.1,.7,-.6],.3,.15],[.52,.33,-.5,[.15,.7,-.5],.2,.14]]){
   face(add(flowers,blade,foliage,x,y,z),dir,a).scale.setScalar(k);
   tube(flowers,stem,[[tie.x,tie.y,tie.z],[mix(tie.x,x,.6),.25,mix(tie.z,z,.6)],[x,y,z]],.003,12,6);
  }
  // Baby's breath: branching hair-thin stems, each tip a tiny ruffled double flower.
  const puff=join(Array.from({length:14},(_,k)=>surface(2,3,(a,b)=>{
   const ring=k<6?0:k<11?1:2,u=a*2-1,t=k*[1.0472,1.2566,2.0944][ring]+ring*.4,w=u*[.44,.38,.3][ring]*Math.sin(Math.PI*Math.min(1,.14+b*.74)),r=b*[1,.72,.36][ring];
   return [r*Math.cos(t)-w*Math.sin(t),[.2,.62,.95][ring]*Math.pow(b,1.4)+.05*Math.sin(u*4+k)*b,r*Math.sin(t)+w*Math.cos(t)];
  },(a,b)=>{const l=.68+.32*b;return [l,l*.985,l*(.9+.08*b)]})));
  const tips=[];
  for(const [x,y,z,n] of [[.13,.42,-.52,10],[.15,.46,-.572,6],[.47,.455,-.575,10],[.62,.44,-.555,8],[.735,.42,-.27,9],[.6,.43,-.215,8],[.185,.42,-.175,7],[-.01,.4,-.44,5]]){
   const fork=V(mix(tie.x,x,.7),.32,mix(tie.z,z,.75));
   tube(flowers,stem,[[tie.x,tie.y,tie.z],[mix(tie.x,fork.x,.5),.25,mix(tie.z,fork.z,.5)],fork.toArray()],.0024,8,5);
   for(let i=0;i<n;i++){
    const a=i*2.4+x*9,q=.016+.062*Math.sqrt(i/n),end=V(Math.min(INX-.035,x+q*Math.cos(a)),Math.min(.5,y+.05*(rng()-.35)),Math.max(-INZ+.035,z+q*.7*Math.sin(a)));
    tube(flowers,stem,[fork.toArray(),fork.clone().lerp(end,.6).add(V(0,.014,0)).toArray(),end.toArray()],.0011,5,4);
    tips.push([end,.0155+.0085*rng(),a]);
   }
  }
  const breath=petal.clone();breath.color.set(0xfffaf0);breath.emissive.set(0x6b5a48);breath.emissiveIntensity=.12;
  const inst=new T.InstancedMesh(puff,breath,tips.length);
  tips.forEach(([at,k,a],i)=>{pose.position.copy(at);pose.quaternion.setFromUnitVectors(UP,V((rng()-.5)*1.1,1,.25+(rng()-.5)*.9).normalize()).multiply(turn.setFromAxisAngle(UP,a));pose.scale.setScalar(k);pose.updateMatrix();inst.setMatrixAt(i,pose.matrix)});
  flowers.add(inst);
 }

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
 // The length waiting on the marble, standing on its edge where it curls. It is picked up for the wrap.
 const loose=cloth(150,8);root.add(loose.mesh);
 loose.shape(t=>{
  const b=1.15*Math.sin(t*9.2+.5),a=V(Math.cos(b),Math.sin(b),-.35*Math.cos(t*8));a.normalize();
  return {c:V(-1.13+.13*Math.sin(t*8.2-.4),.007+Math.abs(a.y)*RW/2,-.5+1.45*t),a,w:RW,skew:t<.02?.05:0,fold:u=>.0012*(1-u*u)};
 });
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
 const arrivals=[[candle,CANDLE,-1],[sweets,SWEETS,1],[flowers,{x:0,y:0,z:0},1]];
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

  // The whole wrap and bow is one reversible gesture between .80 and .89.
  tieRibbon((p-.8)/.09);
  const lifted=ramp(.775,.805,p);loose.mesh.visible=lifted<1;loose.mesh.position.set(-2.6*lifted,.5*lifted,.4*lifted);
  const shut=1-ramp(0,.3,open);hems.visible=shut>0;hemShade.opacity=shut;
 }
 const satinRoll=satin.clone();satinRoll.vertexColors=false;
 return {update,satinRoll,brass,polished};
}
