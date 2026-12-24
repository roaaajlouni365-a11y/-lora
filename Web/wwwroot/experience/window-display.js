import * as T from '/Share/vendor/three-0.160.0.module.js';
import {letterforms,skyLit} from './facade.js?v=display2';

// The two exterior display windows: carved limestone surround, brass glazing, velvet
// drape, five ivory gift boxes, the floral centrepiece, the garland and the lanterns.
// `side` is -1 for the left window and 1 for the right one, which mirrors it.
const RADIUS=1.39,SPRING=3.48,FLOOR=.905,GOODS=.945;
const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const ramp=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

function geometry(positions,index,{uv,color,normals}={}){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(color)g.setAttribute('color',new T.Float32BufferAttribute(color,3));
 g.setIndex(index);
 if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));else g.computeVertexNormals();
 return g;
}
// Surface from a function of two parameters in 0..1.
export function surface(nu,nv,at,color){
 const p=[],uv=[],c=[],ix=[];
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
  const u=i/nu,v=j/nv;p.push(...at(u,v));uv.push(u,v);if(color)c.push(...color(u,v));
  if(i&&j){const q=i*(nv+1)+j;ix.push(q-nv-2,q-1,q-nv-1,q-nv-1,q-1,q)}
 }
 return {p,uv,c,ix};
}
export function join(parts){
 const p=[],uv=[],c=[],ix=[];
 for(const s of parts){const o=p.length/3;for(const v of s.p)p.push(v);for(const v of s.uv)uv.push(v);for(const v of s.c)c.push(v);for(const v of s.ix)ix.push(v+o)}
 return geometry(p,ix,{uv,color:c.length?c:undefined});
}

// A garden rose: whorls of cupped petals, each overlapping the next, with reflexed rims.
export function rose(rng,open=1){
 const whorls=[[3,.11,.66,2.1,0],[4,.2,.68,1.35,0],[5,.31,.67,1.08,.02],[6,.44,.61,.9,.08],[6,.61,.48,.82,.19],[7,.82,.27,.72,.27]];
 const parts=[];
 whorls.slice(0,open?6:3).forEach(([n,r,h,w,curl],k)=>{
  for(let i=0;i<n;i++){
   const turn=k*.83+(i+.22*rng())/n*Math.PI*2,R=r*(.95+.12*rng()),H=h*(.95+.12*rng()),dent=.05*rng(),wave=rng()*6;
   parts.push(surface(8,7,(a,b)=>{
    const u=a*2-1,s=b*(1-.2*Math.pow(Math.abs(u),2.6)-dent*Math.exp(-u*u*22));
    const lip=Math.max(0,(s-.68)/.32);
    const out=R*(1-[.85,.62,.4,.14,0,0][k]*Math.pow(s,2.4))*Math.pow(Math.sin(Math.min(1,s*1.12)*Math.PI/2),.72)+.055*u*Math.min(1,s*2)+curl*lip*lip+.014*Math.sin(u*5+wave)*lip;
    const angle=turn+u*w*(.42+.58*Math.sin(Math.min(1,s*1.4)*Math.PI/2));
    return [out*Math.cos(angle),H*Math.pow(s,1.22)-curl*.62*lip*lip+.02*Math.sin(u*4+wave)*lip,out*Math.sin(angle)];
   },(a,b)=>{const l=(.6+.4*ramp(.05,.92,b))*(.9+.1*k/5),q=1-.12*(1-b)-.07*(5-k)/5;return [l,l*q,l*q*.98]}));
  }
 });
 return join(parts);
}
// A mophead hydrangea: four-petalled florets packed on a globe.
function hydrangea(rng,count=135){
 const parts=[],m=new T.Matrix4(),q=new T.Quaternion(),v=V(),n=V();
 for(let i=0;i<count;i++){
  const y=1-1.62*(i+.5)/count,a=i*2.39996,s=Math.sqrt(1-y*y);
  n.set(s*Math.cos(a),y,s*Math.sin(a)).add(V(rng()-.5,rng()-.5,rng()-.5).multiplyScalar(.22)).normalize();
  q.setFromUnitVectors(UP,n).multiply(new T.Quaternion().setFromAxisAngle(UP,rng()*6));
  const lift=.86+.13*rng(),size=.185+.05*rng(),tone=.74+.28*rng(),warm=.97+.06*rng();
  m.compose(V(s*Math.cos(a)*lift,y*lift*.86,s*Math.sin(a)*lift),q,V(size,size,size));
  for(let k=0;k<4;k++){
   const turn=k*Math.PI/2,cup=.1+.22*rng();
   parts.push(surface(4,3,(a,b)=>{
    const u=a*2-1,r=.07+b*(1-.16*u*u),w=u*.74*Math.sin(Math.PI*Math.min(1,.16+b*.66));
    const x=r*Math.cos(turn)-w*Math.sin(turn),z=r*Math.sin(turn)+w*Math.cos(turn);
    return v.set(x,cup*b*b-.09*u*u*b+.05*Math.sin(u*3),z).applyMatrix4(m).toArray();
   },(a,b)=>{const l=tone*(.55+.45*ramp(0,.75,b));return [l,l*(.95+.05*b)*warm,l*(.97+.03*b)*warm]}));
  }
 }
 return join(parts);
}
// Leaf along +y with a folded midrib, a drooping tip and a scalloped margin.
export function leaf(width,fold,droop){
 return join([surface(4,9,(a,b)=>{
  const u=a*2-1,w=width*Math.pow(Math.sin(Math.PI*Math.pow(b,.78)),.86)*(1+.035*Math.sin(b*62));
  return [u*w,b,fold*Math.abs(u)*w-droop*b*b+.025*Math.sin(b*9+u*3)*Math.abs(u)];
 })]);
}

export function leafMap(){
 const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'#d9d9cf');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'#cfd2c4');
 x.fillStyle=g;x.fillRect(0,0,128,256);
 x.strokeStyle='#f6ffdc';x.lineWidth=3;x.beginPath();x.moveTo(64,0);x.lineTo(64,256);x.stroke();
 for(const [style,shift] of [['#a9ad98',2],['#f4f8e2',0]]){
  x.strokeStyle=style;x.lineWidth=1.3;
  for(let i=0;i<11;i++)for(const s of [-1,1]){x.beginPath();x.moveTo(64,250-i*23+shift);x.quadraticCurveTo(64+s*30,236-i*23+shift,64+s*62,206-i*23+shift);x.stroke()}
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
// Fine data texture for brushed metal, board and pile.
export function grainMap(size,value,rx,ry){
 const d=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4;d[i]=d[i+1]=d[i+2]=255*Math.max(0,Math.min(1,value(x,y)));d[i+3]=255}
 const t=new T.DataTexture(d,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
 t.generateMipmaps=true;t.anisotropy=4;t.repeat.set(rx,ry);t.needsUpdate=true;return t;
}

// The softly defocused salon behind the merchandise, painted once at start-up.
function salon(){
 const c=document.createElement('canvas');c.width=c.height=768;const x=c.getContext('2d');
 const wall=x.createLinearGradient(0,0,768,0);
 wall.addColorStop(0,'#2b1b14');wall.addColorStop(.3,'#38251a');wall.addColorStop(.62,'#573b2a');wall.addColorStop(1,'#6d4d39');
 x.fillStyle=wall;x.fillRect(0,0,768,768);
 x.filter='blur(9px)';
 x.fillStyle='#33211a';x.beginPath();x.moveTo(300,768);x.lineTo(300,330);x.arc(372,330,72,Math.PI,0);x.lineTo(444,768);x.fill();
 for(const [at,w,tone] of [[480,14,'#a5816650'],[660,30,'#b18d7260'],[726,16,'#5d402f70']]){x.fillStyle=tone;x.fillRect(at,90,w,678)}
 x.fillStyle='#ab876a55';x.fillRect(0,78,768,16);
 // Arched niche with lit shelves of small ivory pieces.
 x.filter='blur(5px)';
 x.fillStyle='#35211a';x.beginPath();x.moveTo(520,700);x.lineTo(520,372);x.arc(580,372,60,Math.PI,0);x.lineTo(640,700);x.fill();
 for(let i=0;i<4;i++){
  const y=430+i*76,g=x.createLinearGradient(0,y-46,0,y);
  g.addColorStop(0,'#c08a5200');g.addColorStop(1,'#e2ab6cb0');x.fillStyle=g;x.fillRect(524,y-46,112,46);
  x.fillStyle='#efc58f';x.fillRect(524,y,112,5);
  for(let k=0;k<3;k++){x.fillStyle=['#f1dcc0','#dcb994','#e9cfb0'][(k+i)%3];x.fillRect(534+k*34,y-14-6*((k*2+i)%3),24,14+6*((k*2+i)%3))}
 }
 x.filter='blur(2px)';
 for(const [a,b,r] of [[150,196,8],[372,176,9],[500,236,9],[690,196,8]]){
  const g=x.createRadialGradient(a,b,1,a,b,r*3.6);g.addColorStop(0,'#fff0cf');g.addColorStop(.22,'#ffdfa9c0');g.addColorStop(1,'#ffc98000');
  x.save();x.translate(0,b*.5);x.scale(1,.5);x.fillStyle=g;x.fillRect(a-70,b-70,140,140);x.restore();
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

// Faint, defocused daylight on the panes: two slanted bands and a lift toward the head.
function sheen(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,256,256);
 const top=x.createLinearGradient(0,0,0,150);top.addColorStop(0,'#17191b');top.addColorStop(1,'#000');x.fillStyle=top;x.fillRect(0,0,256,256);
 x.globalCompositeOperation='lighter';x.filter='blur(7px)';
 for(const [a,w,tone] of [[150,46,'#15171a'],[214,14,'#101214']]){x.fillStyle=tone;x.beginPath();x.moveTo(a,-20);x.lineTo(a+w,-20);x.lineTo(a+w-120,276);x.lineTo(a-120,276);x.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

// Sweep a carved profile of [distance outside the opening, depth] around jambs and arch.
function architrave(X,profile,base,scale){
 const path=[],p=[],uv=[],ix=[],N=64;let girth=0;
 for(const y of [base,base+(SPRING-base)/2])path.push([-1,0,y]);
 for(let i=0;i<=N;i++){const a=Math.PI*(1-i/N);path.push([Math.cos(a),Math.sin(a),SPRING])}
 for(const y of [base+(SPRING-base)/2,base])path.push([1,0,y]);
 for(let k=1;k<profile.length;k++){const from=girth;girth+=Math.hypot(profile[k][0]-profile[k-1][0],profile[k][1]-profile[k-1][1]);path.forEach(([dx,dy,y],i)=>{
  for(const [off,z] of [profile[k-1],profile[k]]){
   const r=RADIUS+off,X0=X+dx*r,Y0=y+dy*r;p.push(X0,Y0,z);uv.push((X+(off===profile[k][0]&&z===profile[k][1]?girth:from))/scale,(i<2?y:i>path.length-3?y+1.3:SPRING+(i-2)/N*4.9)/scale);
  }
  if(i){const q=p.length/3;ix.push(q-4,q-2,q-3,q-3,q-2,q-1)}
 })};
 return geometry(p,ix,{uv});
}
function openingShape(inset=0){
 const r=RADIUS-inset,s=new T.Shape();
 s.moveTo(-r,FLOOR);s.lineTo(r,FLOOR);s.lineTo(r,SPRING);s.absarc(0,SPRING,r,0,Math.PI,false);s.closePath();return s;
}

// Small five-petalled blossom for the planters.
function blossom(){
 return join([0,1,2,3,4].map(k=>surface(3,3,(a,b)=>{
  const u=a*2-1,t=k*Math.PI*.4,w=u*.42*Math.sin(Math.PI*Math.min(1,.12+b*.72));
  return [b*Math.cos(t)-w*Math.sin(t),.34*b*b-.1*u*u,b*Math.sin(t)+w*Math.cos(t)];
 },(a,b)=>{const l=.72+.28*ramp(0,.5,b);return [l,l*(.93+.07*b),l*(.7+.3*ramp(0,.4,b))]})));
}
// Merge the still, one-off pieces so each material costs a single draw call.
function consolidate(root){
 root.updateMatrixWorld(true);const sets=new Map(),v=V();
 root.traverse(o=>{if(!o.isMesh||o.material.transparent)return;const key=o.material.uuid+o.castShadow;(sets.get(key)??sets.set(key,[]).get(key)).push(o)});
 for(const list of sets.values()){
  const p=[],n=[],uv=[],ix=[],m=new T.Matrix3(),color=list[0].material.vertexColors?[]:null;
  for(const o of list){
   const a=o.geometry.attributes,base=p.length/3,flip=o.matrixWorld.determinant()<0;m.getNormalMatrix(o.matrixWorld);
   for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);p.push(v.x,v.y,v.z);
    v.fromBufferAttribute(a.normal,i).applyMatrix3(m).normalize();n.push(v.x,v.y,v.z);uv.push(a.uv.getX(i),a.uv.getY(i));
    if(color)a.color?color.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i)):color.push(1,1,1);
   }
   const id=o.geometry.index,count=id?id.count:a.position.count;
   for(let i=0;i<count;i+=3){const t=[0,1,2].map(k=>base+(id?id.getX(i+k):i+k));if(flip)t.reverse();ix.push(...t)}
   o.removeFromParent();
  }
  const one=new T.Mesh(geometry(p,ix,{uv,normals:n,color}),list[0].material);one.castShadow=list[0].castShadow;one.receiveShadow=list[0].receiveShadow;root.add(one);
 }
}

export function createWindows({scene,kit,marble,stone,masonry,limestone,glow}){
 const root=new T.Group();scene.add(root);
 const rng=kit.random(2207);
 const mesh=(geo,mat,x=0,y=0,z=0,parent=root)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o};
 const quiet=o=>{o.castShadow=false;return o};

 // ---- Materials -------------------------------------------------------------------
 const noise=kit.random(88),lines=Array.from({length:256},noise);
 const hairline=grainMap(256,(x,y)=>.8+.13*lines[y]+.07*noise(),5,5);
 const fibre=grainMap(256,()=>.3+.7*noise(),7,7);
 const pile=grainMap(256,(x,y)=>.45+.35*lines[x]+.25*noise(),3,2);
 const std=o=>new T.MeshStandardMaterial(o),phys=o=>new T.MeshPhysicalMaterial(o);
 const brass=std({color:0xb48748,metalness:.94,roughness:.46,roughnessMap:hairline,envMapIntensity:1.3});
 const vaseBrass=std({color:0xbf9656,metalness:.95,roughness:.5,roughnessMap:hairline,envMapIntensity:1.9});
 const foil=std({color:0xb98a45,metalness:.9,roughness:.36,envMapIntensity:1.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const card=[0xecdbc4,0xe8d5bc,0xefe0ca].map(color=>std({color,roughness:.86,bumpMap:fibre,bumpScale:.32,envMapIntensity:.5}));
 const seam=std({color:0x8d7457,roughness:1});
 const satin=phys({color:0x65131f,roughness:.36,envMapIntensity:.42,vertexColors:true,side:T.DoubleSide});
 const velvet=phys({color:0x7d5a57,roughness:.96,bumpMap:pile,bumpScale:.5,sheen:.6,sheenRoughness:.5,sheenColor:0x9a6c68,side:T.DoubleSide,envMapIntensity:.35});
 const petal=std({color:0xffffff,roughness:.68,vertexColors:true,side:T.DoubleSide,envMapIntensity:.55});
 const floret=std({color:0xffffff,roughness:.8,vertexColors:true,side:T.DoubleSide,envMapIntensity:.5});
 const foliage=std({color:0xffffff,map:leafMap(),roughness:.5,side:T.DoubleSide,envMapIntensity:.55});
 const bark=std({color:0x5b4a30,roughness:.95}),greenStem=std({color:0x66734c,roughness:.8});
 const ceramic=std({color:0xe9d8c3,roughness:.9,bumpMap:fibre,bumpScale:.25});
 const soil=std({color:0x2c2119,roughness:1});
 const sillMarble=marble.clone();sillMarble.color.setRGB(1.55,1.46,1.36);sillMarble.roughness=.36;
 const lit=new T.MeshBasicMaterial({color:0xffedcb}),shadeInside=std({color:0xf4dfb8,roughness:.6,emissive:0xffd79a,emissiveIntensity:.75,side:T.BackSide});
 // Clear glazing contributes only soft reflections of the street, added to the scene.
 const glazing=new T.MeshBasicMaterial({map:sheen(),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const backdrop=new T.MeshBasicMaterial({map:salon()});
 skyLit([brass,vaseBrass,foil,satin]);

 // ---- Shared geometry -------------------------------------------------------------
 const roses=[rose(rng),rose(rng),rose(rng)],bud=rose(rng,0),flowerlet=blossom(),mophead=hydrangea(rng);
 const roseLeaf=leaf(.27,.42,.2),roundLeaf=leaf(.4,.12,.1);
 // Repeated petals and leaves are drawn as instances, one batch for both windows.
 const batches=new Map(),pose=new T.Object3D(),roll=new T.Quaternion();
 function plant(geo,mat,at,dir,size,turn,color,squash=1){
  if(!batches.has(geo))batches.set(geo,{mat,items:[]});
  pose.position.copy(at);pose.quaternion.setFromUnitVectors(UP,dir.clone().normalize()).multiply(roll.setFromAxisAngle(UP,turn));
  pose.scale.set(size*squash,size,size*squash);pose.updateMatrix();
  batches.get(geo).items.push([pose.matrix.clone(),new T.Color(color)]);
 }
 const pick=(list)=>list[Math.floor(rng()*list.length)%list.length];
 const IVORY=[0xf8ecda,0xf5e6d0,0xfaf0e2],BLUSH=[0xefc6bd,0xeab8b0,0xf2d2c6],GREEN=[0x6d8159,0x5f744c,0x7b8d63,0x566a47],EUCALYPTUS=[0xa5b397,0x97a68b,0xb0bca0];

 const strokes=[];{
  const gaps=[.3,.27,.29,.2,0],widths=[.834,.834,.952,.976,1.13];
  let x=-(widths.reduce((a,b)=>a+b)+gaps.reduce((a,b)=>a+b))/2;
  letterforms().forEach((shape,i)=>{const g=new T.ShapeGeometry(shape,14);g.translate(x,-.5,0);strokes.push(g);x+=widths[i]+gaps[i]});
 }
 const WORD=5.786;
 function wordmark(parent,x,y,z,width){
  const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(width/WORD);parent.add(g);
  for(const s of strokes)quiet(mesh(s,foil,0,0,0,g));
 }

 // ---- Satin bows ------------------------------------------------------------------
 // A ribbon follows a centre line; its cross direction gathers into pleats at the knot.
 function ribbon(line,width,across,pleat,n=44,tone){
  return surface(n,10,(t,b)=>{
   const c=line(t),d=across(t),a=b*2-1,w=width(t)/2,k=pleat(t);
   return [c.x+d.x*a*w,c.y+d.y*a*w+k*Math.cos(a*9.4),c.z+d.z*a*w+k*.7*Math.sin(a*7+1)];
  },tone);
 }
 const loops=[-1,1].flatMap(s=>{
  const reach=.56,rise=.2;
  return [ribbon(t=>{
    const q=Math.sin(Math.PI*t),x=reach*Math.pow(q,.82),open=rise*Math.sin(2*Math.PI*t)*Math.pow(q,.35);
    return V(s*(.035+x),.075+.2*x/reach*(1.12-.55*x/reach)+open*.86,.02+.05*q*s*.3);
   },t=>.13+.17*ramp(0,.75,Math.sin(Math.PI*t)),
   t=>V(s*.16*Math.sin(Math.PI*t),-.5,.85).normalize(),
   t=>.017*(1-ramp(.1,.95,Math.sin(Math.PI*t))),60,
   (t,b)=>{const l=(.42+.58*ramp(.05,.7,Math.sin(Math.PI*t)))*(t>.52?.72:1)*(1-.12*Math.cos(b*18)*(1-ramp(.2,.9,Math.sin(Math.PI*t))));return [l,l,l]})];
 });
 const knot=surface(22,16,(a,b)=>{
  const u=a*Math.PI*2,v=(b-.5)*Math.PI,r=1+.07*Math.cos(v*9);
  return [.082*Math.cos(v)*Math.cos(u)*r,.075+.07*Math.sin(v)*r,.045+.07*Math.cos(v)*Math.sin(u)*r];
 },()=>[.85,.85,.85]);
 const bowGeo=join([...loops,knot]);
 // Free end with a swallowtail cut, lying over the lid and falling down the face.
 function tail(parent,s,length,front,lean){
  const geo=join([surface(26,8,(t,b)=>{
   const a=b*2-1,cut=1-.13*(1-Math.abs(a))*ramp(.7,1,t),d=t*cut*length,w=.028+.03*ramp(0,.3,t);
   const over=ramp(0,.32,t),fall=Math.max(0,d-front*.72);
   const x=s*(lean*d+.012*Math.sin(d*17)),y=.05*(1-over)-fall*.96+.006*Math.sin(d*21+s);
   const z=.05+Math.min(d,front*.72)/.72*.98+.012*Math.sin(d*15+a)+.012*ramp(0,.1,fall);
   return [x+a*w,y+.004*Math.cos(a*3),z];
  })]);
  return mesh(geo,satin,0,0,0,parent);
 }

 // ---- Rigid gift boxes ------------------------------------------------------------
 function gift(parent,x,z,w,h,ry,{d=w*.72,band='hang',brand=0,bow=.62,tails=[],tone=0}){
  const g=new T.Group();g.position.set(x,GOODS,z);g.rotation.y=ry;parent.add(g);
  const lid=Math.min(.16,.09+h*.1),mat=card[tone],over=.013;
  const put=(m,...a)=>{const o=kit.rounded(g,m,...a);o.castShadow=o.receiveShadow=true;return o};
  put(mat,0,(h-lid)/2+.002,0,w,h-lid+.01,d,.006);
  quiet(put(seam,0,h-lid-.002,0,w+over,.006,d+over,.002));
  put(mat,0,h-lid/2,0,w+over*2,lid,d+over*2,.007);
  // Satin band: across the lid and either the full height or only the lid's face.
  const r=w*(band==='full'?.165:.15),front=d/2+over;
  const strap=(cx,cy,cz,a,b,c)=>put(satin,cx,cy,cz,a,b,c,.0014);
  strap(0,h+.0015,0,r,.004,d+over*2+.004);
  if(band==='full'){strap(0,h-lid/2,front+.002,r,lid+.004,.004);strap(0,(h-lid)/2,d/2+.002,r,h-lid,.004)}
  else strap(0,h-lid*.62,front+.003,r,lid*1.24,.005);
  strap(0,h+.0012,0,w+over*2+.004,.004,r);
  for(const s of [-1,1])strap(s*(w/2+over+.002),h-lid/2,0,.004,lid,r);
  const b=new T.Group();b.position.set(0,h+.002,d*.2);b.scale.setScalar(w*bow);b.rotation.set(.1,-ry*.4,(rng()-.5)*.06);g.add(b);
  mesh(bowGeo,satin,0,0,0,b);
  const ends=new T.Group();ends.position.set(0,h+.004,d*.2);g.add(ends);
  for(const [s,len,lean] of tails)tail(ends,s,len,front-d*.2-.05,lean);
  if(brand)wordmark(g,0,(h-lid)*(h>.5?.7:.44),d/2+.0015,w*brand);
  const shade=kit.shadow(g,w*1.5,d*1.7,0,.02);shade.castShadow=false;
  return g;
 }

 // ---- Vase and flowers ------------------------------------------------------------
 const profile=new T.CatmullRomCurve3([[.135,0],[.15,.012],[.2,.2],[.262,.44],[.272,.58],[.225,.72],[.165,.79],[.16,.825],[.2,.868],[.212,.874]].map(([a,b])=>V(a,b,0)));
 const vaseGeo=new T.LatheGeometry([new T.Vector2(0,0),...profile.getPoints(60).map(v=>new T.Vector2(v.x,v.y)),new T.Vector2(.196,.872),new T.Vector2(.15,.8)],72);
 function sprig(from,to,bend,n,size){
  const curve=new T.CatmullRomCurve3([from,from.clone().lerp(to,.5).add(bend),to]);
  quiet(mesh(new T.TubeGeometry(curve,14,.0045,5),greenStem));
  for(let i=1;i<=n;i++){
   const t=.3+.7*i/n,at=curve.getPoint(t),along=curve.getTangent(t),turn=i*1.9;
   for(const s of i===n?[0]:[-1,1]){
    const out=V(Math.cos(turn)*s,.3,Math.sin(turn)*s*.6+.25).addScaledVector(along,s?.7:2.5);
    plant(roundLeaf,foliage,at,out,size*(1.12-.5*t),rng()*.8-.4,pick(EUCALYPTUS));
   }
  }
 }
 function centrepiece(x,z,side){
  mesh(vaseGeo,vaseBrass,x,GOODS,z);
  const neck=V(x,GOODS+.8,z);
  const at=(dx,dy,dz)=>V(x+dx*-side,GOODS+dy,z+dz);
  function stem(end){quiet(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([neck.clone().add(V((end.x-x)*.15,0,0)),neck.clone().lerp(end,.55).add(V(0,.04,0)),end]),10,.0085,6),greenStem))}
  const blooms=[
   ['h',-.03,1.1,.16,.225,0xdda3a2],['h',-.21,1.21,-.08,.16,0xe2b0ab],['h',.14,1.16,-.16,.17,0xd99d9e],
   ['r',.17,1.33,.03,.165,IVORY[0]],['r',-.36,1.09,.12,.155,IVORY[1]],['r',.34,1.1,.13,.15,BLUSH[0]],['r',.5,1.0,.04,.125,IVORY[2]],['r',-.13,1.36,-.1,.125,IVORY[1]]];
  for(const [kind,dx,dy,dz,size,color] of blooms){
   const end=at(dx,dy,dz);stem(end);
   const face=V((end.x-x)*1.15,.42,.85+dz);
   if(kind==='h')plant(mophead,floret,end,face,size,rng()*6,color);
   else plant(pick(roses),petal,end.addScaledVector(face.clone().normalize(),-.05),face,size,rng()*6,color);
  }
  for(const [a,b,c,n] of [[-.62,1.36,-.02,6],[-.66,1.1,.08,5],[-.36,1.62,-.1,6],[-.02,1.66,-.12,5],[.3,1.64,-.08,5],[.68,1.3,.02,6]])
   sprig(neck,at(a,b,c),V(0,.06,.02),n,.105);
  for(let i=0;i<13;i++){
   const a=i/12*Math.PI,c=Math.cos(a);
   plant(roseLeaf,foliage,at(c*.2,.9+.05*rng(),.08+.1*Math.sin(a)),V(c*-side*1.25,.12+.3*rng()-.25*Math.abs(c),.55),.21+.05*rng(),rng()*1.2-.6,pick(GREEN));
  }
 }

 // ---- Garland ---------------------------------------------------------------------
 function garland(X,side){
  const main=new T.CatmullRomCurve3([[2.2,.62,15],[2.16,1.5,14.86],[2.08,2.45,14.7],[1.98,3.25,14.6],[1.74,4.02,14.58],[1.28,4.68,14.6],[.66,5.1,14.64],[-.05,5.34,14.66],[-.72,5.5,14.66],[-1.3,5.68,14.66]].map(([o,y,z])=>V(X+side*o,y,z)));
  const vine=curve=>mesh(new T.TubeGeometry(curve,70,.015,6),bark);
  vine(main);
  vine(new T.CatmullRomCurve3(main.getPoints(18).map((p,i)=>p.add(V(.05*Math.sin(i*1.7),.05*Math.cos(i*1.3),.03*Math.sin(i*2.1))))));
  const total=270;
  for(let i=0;i<total;i++){
   const t=Math.pow((i+rng())/total,.72),density=.45+.55*ramp(.22,.48,t);
   if(rng()>density)continue;
   const c=main.getPoint(t),along=main.getTangent(t),spread=(.05+.15*density)*(1-.45*ramp(.9,1,t));
   const a=rng()*Math.PI*2,normal=V(-along.y,along.x,0);
   const off=normal.clone().multiplyScalar(Math.cos(a)*spread).add(V(0,0,.09*Math.sin(a)));
   const dir=normal.multiplyScalar(Math.cos(a)*1.1).addScaledVector(along,.75*(rng()<.72?1:-1)).add(V(0,-.22,.3+.35*rng()));
   plant(roseLeaf,foliage,c.add(off),dir,.17+.07*rng(),(rng()-.5)*1.5,pick(GREEN));
  }
  // Fewer, larger-spaced heads leave the carved arch readable.
  const heads=[[.4,.09,.105,0],[.47,-.04,.13,1],[.53,.08,.12,0],[.565,-.1,.09,1],[.61,.05,.145,1],[.67,-.08,.125,0],[.7,.12,.085,1],[.745,.02,.14,0],[.8,-.07,.11,1],[.845,.08,.14,1],[.9,-.04,.12,0],[.95,.05,.15,1]];
  for(const [t,n,size,pink] of heads){
   const c=main.getPoint(t),l=main.getTangent(t);
   c.add(V(-l.y*n,l.x*n,.1+.03*rng()));
   plant(pick(roses),petal,c,V((rng()-.5)*.7-side*.15,.12+.3*(rng()-.4),1),size,rng()*6,pick(pink?BLUSH:IVORY));
  }
  for(const t of [.33,.43,.5,.585,.64,.72,.775,.87,.925,.985]){
   const c=main.getPoint(t),l=main.getTangent(t),n=rng()<.5?-.17:.17;
   const tip=c.clone().add(V(-l.y*n,l.x*n,.12));
   quiet(mesh(new T.TubeGeometry(new T.LineCurve3(c,tip),2,.005,5),greenStem));
   plant(bud,petal,tip,V(-l.y*n*3,l.x*n*3+.1,.7),.085,rng()*6,pick(BLUSH),1.25);
  }
 }

 // ---- Entrance planters -----------------------------------------------------------
 const pot=new T.LatheGeometry([[0,0],[.2,0],[.215,.012],[.235,.12],[.32,.8],[.342,.93],[.342,.95],[.33,.957],[.305,.95],[.295,.88],[0,.87]].map(v=>new T.Vector2(...v)),72);
 function planter(x,z){
  mesh(pot,ceramic,x,0,z);mesh(new T.CircleGeometry(.29,32).rotateX(-Math.PI/2),soil,x,.89,z);
  for(let i=0;i<340;i++){
   const y=1.22*Math.pow(rng(),.85)-.22,a=i*2.39996,s=Math.sqrt(Math.max(0,1-y*y*.96))*(.9+.14*rng());
   const n=V(s*Math.cos(a),y,s*Math.sin(a));
   plant(roseLeaf,foliage,V(x+n.x*.29,.98+n.y*.26,z+n.z*.29),n.clone().add(V((rng()-.5)*.9,.3*rng(),(rng()-.5)*.9)),.125+.045*rng(),rng()*6,pick(GREEN));
  }
  for(let i=0;i<46;i++){
   const y=.02+.95*rng(),a=i*2.4,s=Math.sqrt(1-y*y),n=V(s*Math.cos(a),y,s*Math.sin(a));
   plant(flowerlet,petal,V(x+n.x*.4,.99+n.y*.36,z+n.z*.4),n,.042+.014*rng(),rng()*6,IVORY[2]);
  }
 }

 // ---- Six-sided carriage lantern ---------------------------------------------------
 const hex=(a,b,h)=>new T.CylinderGeometry(a,b,h,6,1);
 const facet=g=>{g=g.toNonIndexed();g.computeVertexNormals();return g};
 const lampGlass=phys({color:0xffe2ac,roughness:.12,transparent:true,opacity:.3,emissive:0xffb860,emissiveIntensity:.3,depthWrite:false,side:T.DoubleSide});
 const bulbMat=new T.MeshBasicMaterial({color:0xfff0cd});
 function lantern(x,y,z){
  const g=new T.Group();g.position.set(x,y,z);root.add(g);
  const add=(geo,mat,yy,xx=0,zz=0)=>mesh(geo,mat,xx,yy,zz,g);
  for(const [a,b,h,yy] of [[.158,.15,.022,.235],[.075,.158,.105,.298],[.05,.075,.03,.366],[.142,.15,.022,-.235],[.128,.07,.07,-.281],[.05,.03,.05,-.338]])add(facet(hex(a,b,h)),brass,yy);
  add(new T.SphereGeometry(.028,20,14),brass,.398);add(new T.ConeGeometry(.012,.055,16),brass,.445);add(new T.SphereGeometry(.026,20,14),brass,-.376);add(new T.SphereGeometry(.012,14,10),brass,-.408);
  for(let i=0;i<6;i++){const a=i*Math.PI/3,o=add(new T.BoxGeometry(.016,.46,.016),brass,0,.139*Math.sin(a),.139*Math.cos(a));o.rotation.y=a}
  quiet(add(facet(new T.CylinderGeometry(.134,.134,.45,6,1,true)),lampGlass,0));
  add(new T.CylinderGeometry(.017,.017,.13,16),card[2],-.15);
  const flame=quiet(add(new T.SphereGeometry(1,20,16),bulbMat,0));flame.scale.set(.026,.08,.026);
  // Wall plate and bracket.
  add(new T.BoxGeometry(.08,.34,.02),brass,0,0,-.262);add(new T.BoxGeometry(.03,.03,.14),brass,-.25,0,-.2);add(new T.BoxGeometry(.03,.03,.14),brass,.25,0,-.2);
 }

 // ---- One complete window ---------------------------------------------------------
 const surround=[[-.012,13.9],[-.012,14.275],[.0,14.29],[.055,14.29],[.062,14.3],[.066,14.325],[.08,14.342],[.1,14.348],[.12,14.342],[.134,14.325],[.138,14.312],[.215,14.312],[.222,14.322],[.226,14.35],[.242,14.372],[.268,14.38],[.3,14.374],[.318,14.355],[.322,14.33],[.336,14.32],[.34,14.27]];
 const glazingBar=[[-.075,14.1],[-.075,14.2],[-.07,14.206],[-.05,14.208],[-.046,14.222],[-.016,14.226],[-.012,14.22],[-.012,14.1]];
 const pane=new T.ShapeGeometry(openingShape(.07),40);
 const carve=(...a)=>root.attach(stone(...a));
 for(let i=0,{uv}=pane.attributes;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2.8+.5,(uv.getY(i)-FLOOR)/4);
 function dress(side){
  const X=side*4.5,P=side*2.36;
  mesh(architrave(X,surround,.9,3.71),limestone);
  mesh(architrave(X,glazingBar,FLOOR,1),brass);
  const bar=(x,y,w,h,z=14.17,d=.06)=>{const o=kit.rounded(root,brass,x,y,z,w,h,d,.006);o.castShadow=true;return o};
  bar(X,SPRING,2.66,.05);bar(X,SPRING+.68,.045,1.32);bar(X,FLOOR+.012,2.7,.072,14.2,.07);
  quiet(mesh(pane,glazing,X,0,14.17)).receiveShadow=false;

  // Plinth: moulded sill, recessed panel, base course. Deliberately without lettering.
  carve(X,.1,14.4,3.46,.2,.34);carve(X,.215,14.38,3.4,.04,.28);
  carve(X,.5,14.3,3.3,.56,.24);
  for(const y of [.29,.71])carve(X,y,14.43,3.0,.032,.035);
  for(const s of [-1,1])carve(X+s*1.485,.5,14.43,.032,.45,.035);
  for(const y of [.325,.675])carve(X,y,14.425,2.9,.012,.022);
  for(const s of [-1,1])carve(X+s*1.45,.5,14.425,.012,.36,.022);
  carve(X,.8,14.36,3.4,.045,.27);carve(X,.856,14.4,3.52,.07,.36);

  // Display floor and the room behind it. The room is centred on the sight line.
  const slab=mesh(new T.BoxGeometry(3.6,.05,1.36),sillMarble,X+side*.35,GOODS-.025,13.53);{const {uv}=slab.geometry.attributes;for(let i=0;i<uv.count;i++)uv.setXY(i,.1+uv.getX(i)*.42,.3+uv.getY(i)*.16)}slab.castShadow=false;
  const room=quiet(mesh(new T.PlaneGeometry(4.7,4.6),backdrop,X+side*.45,3.05,12.62));room.receiveShadow=false;room.scale.x=-side;
  if(side>0)backdrop.side=T.DoubleSide;

  const mirror=v=>X-side*v; // Positive v runs toward the entrance.
  // Velvet drape with irregular gathered folds, on the outer side.
  const seeds=[rng()*6,rng()*6,rng()*6];
  const drape=join([surface(260,30,(u,v)=>{
   const y=FLOOR+.004+v*4.25,ease=1-.035*Math.sin(v*Math.PI)*u;
   const f=u*Math.PI*2*12+.55*Math.sin(u*9+seeds[0])+.12*Math.sin(v*3+seeds[1]);
   const depth=.1*Math.sin(f)+.026*Math.sin(f*2.1+seeds[2])+.012*Math.sin(f*4.7);
   return [mirror(-2.4+(2.37+.018*Math.sin(f+1.4))*u*ease),y,13.02+depth*(.8+.2*v)];
  })]);
  drape.attributes.uv.array.forEach((n,i,a)=>{a[i]=n*(i%2?2:1)});
  mesh(drape,velvet);

  // Pendant light.
  mesh(new T.CylinderGeometry(.011,.011,1.9,12),brass,X+side*.16,4.17,13.75);
  const shade=new T.CatmullRomCurve3([[.02,.275],[.048,.268],[.052,.215],[.1,.2],[.2,.155],[.285,.08],[.322,.012],[.33,0]].map(([a,b])=>V(a,b,0))).getPoints(48).map(v=>new T.Vector2(v.x,v.y));
  mesh(new T.LatheGeometry(shade.slice().reverse(),64),brass,X+side*.16,2.96,13.75);
  const inner=quiet(mesh(new T.LatheGeometry(shade.map(v=>new T.Vector2(v.x*.975,v.y*.97)).reverse(),64),shadeInside,X+side*.16,2.955,13.75));inner.receiveShadow=false;
  quiet(mesh(new T.SphereGeometry(.085,24,16),lit,X+side*.16,2.985,13.75));

  // Five boxes: tall pieces behind, low pieces in front, small shifts between windows.
  const s=-side,left=side<0;
  gift(root,mirror(-1.03),13.52,.66,left?.8:.76,s*.05,{brand:.5,bow:.72,tone:1,tails:[[s*-1,.36,.62]]});
  gift(root,mirror(.72),13.5,.7,left?.84:.88,s*-.05,{brand:.5,bow:.7,tone:0});
  gift(root,mirror(-1.02),14.0,.41,.285,s*.07,{brand:.54,bow:.86,tone:2,d:.32,tails:[[s*-1,.2,.8]]});
  gift(root,mirror(left?-.22:-.18),13.93,.58,left?.41:.39,s*-.02,{band:'full',bow:.74,tone:0,d:.4});
  gift(root,mirror(left?.46:.5),14.0,.45,.305,s*-.06,{brand:.52,bow:.82,tone:2,d:.32});
  centrepiece(mirror(-.08),13.46,side);
  quiet(kit.shadow(root,.95,.8,mirror(-.08),13.48)).position.y=GOODS+.003;

  garland(X,side);planter(P,15);lantern(P,2.75,14.71);
  glow(P,2.76,14.92,.95,1.1,.3);glow(P,.12,15.4,.5,.6,.42);glow(X+side*.16,2.95,13.95,.7,.42,.4);
  // Lights live in the scene, not the group, so hiding the group never recompiles shaders.
  const window=new T.PointLight(0xffe3c4,2.6,3.9);window.position.set(X+side*.05,2.75,15.1);scene.add(window);
  const lamp=new T.PointLight(0xffc27d,.62,1.7);lamp.position.set(P,2.76,14.98);scene.add(lamp);
 }
 dress(-1);dress(1);
 consolidate(root);
 for(const [geo,{mat,items}] of batches){
  const o=new T.InstancedMesh(geo,mat,items.length);
  items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});
  o.castShadow=true;o.receiveShadow=mat===foliage;o.frustumCulled=false;root.add(o);
 }
 return root;
}
