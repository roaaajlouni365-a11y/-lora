import {createKit} from './boutique-kit.js';
import {createProducts} from './boutique-products.js?v=atelier';

export function createAtelier(scene,walnut,marble,smooth,flutedWood){
 const kit=createKit({walnut,marble});
 const {T,V3,m,add,group,rounded,turned,drum,tube,canvasMap,shadow,random}=kit;
 const products=createProducts(kit), rand=random(381);
 const root=group(scene,0,1.4,-5,-1.03);
 // Match --customer-blush in customer-home-colors.css.
 const silk=m.silkRose.clone();
 silk.color.set(0xDEBAB6);silk.side=T.DoubleSide;silk.sheenColor.set(0xffe6de);
 silk.sheen=.27;silk.roughness=.38;silk.bumpMap=m.linen.bumpMap;silk.bumpScale=.14;
 const stone=marble.clone();stone.roughness=.25;stone.color.set(0xcbddef);
  // Break up the tiled stone scan with multiscale veins across a single slab.
 stone.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=vMapUv*5.;
   float grain=texture2D(map,q*1.93).r;
   float cloud=texture2D(map,q*.42).g;
   float a=sin(q.x*17.+q.y*11.+3.*cloud+.26*grain+sin(q.y*27.+q.x*4.));
   float vein=exp(-32.*abs(a));
   diffuseColor.rgb=mix(vec3(.46,.318,.245),vec3(.92,.815,.731),clamp(.36*grain+.41*cloud+.31*vein,0.,1.));
  `);
 };
 const table=group(root);table.scale.z=.78;
 const base=turned(table,flutedWood,[[0,-1.4],[2.52,-1.4],[2.52,-.14],[0,-.14]],{seg:768,flute:.006,lobes:96});
 const grain=base.geometry.attributes.uv;
 for(let i=0;i<grain.count;i++)grain.setX(i,grain.getX(i)*5);
 drum(table,m.brass,0,-.155,0,2.66,.045,128);
 drum(table,m.brass,0,-1.4,0,2.54,.075,128);
 // Planar UVs across the marble slab prevent radial streaks.
 const slab=turned(table,stone,[[0,-.11],[2.64,-.11],[2.67,-.085],[2.67,-.019],[2.65,0],[0,0]],{seg:144,bevel:.012});
 const {position,uv}=slab.geometry.attributes;
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/31+.125,position.getZ(i)/46+.115);
 slab.receiveShadow=true;
 const box=group(root);
 shadow(root,2.85,2.35);
 const W=1.8,D=1.46,H=.54;
 function walls(parent,w,d,y,h,t){
  for(const s of [-1,1]){
   rounded(parent,m.ivory,s*(w-t)/2,y,0,t,h,d,.004);
   rounded(parent,m.ivory,0,y,s*(d-t)/2,w-2*t,h,t,.004);
  }
 }
 rounded(box,m.ivory,0,.019,0,W,.038,D,.006);
 walls(box,W,D,.288,.504,.028);
 rounded(box,m.brass,0,.015,0,W+.002,.009,D+.002,.002);
 const lid=group(root);
 rounded(lid,m.ivory,0,.018,0,1.86,.036,1.52,.006);
 walls(lid,1.86,1.52,-.059,.12,.023);
 const ink=new T.MeshStandardMaterial({color:0xb47a37,metalness:.65,roughness:.32,transparent:true,depthWrite:false});
 function imprint(parent,x,y,z,w,h,card=false){
  const mat=ink.clone();if(card){mat.color.set(0x75411f);mat.metalness=.32;}
  mat.map=canvasMap(768,384,(c)=>{
   c.fillStyle=c.strokeStyle='#fff';c.textAlign='center';
   c.font='128px Georgia';c.fillText('∞',384,129);
   c.font='84px Georgia';c.fillText('E L O R A',384,224);
   if(card){
    c.lineWidth=4;c.strokeRect(9,9,750,366);
    c.lineWidth=2;c.strokeRect(18,18,732,348);
    c.font='40px Georgia';c.fillText('♡',384,352);
    c.fillRect(259,337,84,2);c.fillRect(425,337,84,2);
    c.font='italic 53px Georgia';c.fillText('Made especially for you.',384,293);
   }
  });
  const o=add(parent,new T.PlaneGeometry(w,h),mat,x,y,z);o.rotation.x=-Math.PI/2;return o;
 }
 imprint(lid,.56,.037,.41,.44,.22);
 const mark=imprint(box,.52,.205,.731,.44,.22);mark.rotation.x=0;
 const note=group(root);
 rounded(note,m.paper,0,0,0,.7,.012,.35,.004);
 imprint(note,0,.007,0,.673,.334,true);
 const cards=group(root,-1.57,0,.43,-.21);
 for(let i=0;i<4;i++)rounded(cards,m.paper,0,.008+i*.012,0,.54,.012,.27,.004).rotation.y=.04*(3-i);
 imprint(cards,0,.051,0,.52,.26,true);shadow(cards,.8,.42);
 const vase=group(root,-1.55,0,-.64);
 vase.scale.setScalar(1.28);
 m.hydrangea[0].color.set(0xda8582);m.hydrangea[1].color.set(0xecaca9);
 products.hydrangeaVase(vase,0,0,{h:.48,heads:4});
 products.jarCandle(root,-1.29,.16,{s:1.32});
 products.carton(root,-1.22,-.97,.32,.39,m.wine);
 const spool=group(root,1.34,0,.99);
 for(const y of [0,.207])drum(spool,m.brass,0,y,0,.196,.012);
 drum(spool,silk,0,.012,0,.18,.195);
 drum(spool,m.shadowgap,0,.219,0,.043,.002);
 shadow(spool,.58,.58);
 const shears=group(root,.77,.018,1.12,-.38);
 for(const s of [-1,1]){
  const path=Array.from({length:33},(_,i)=>[.17+.091*Math.cos(i*Math.PI/16),s*.006,s*(.061+.052*Math.sin(i*Math.PI/16))]);
  tube(shears,m.polished,path,.011,40,9);
  tube(shears,m.brass,[[.106,0,s*.072],[.023,0,s*.009],[-.1,0,-s*.012],[-.26,0,-s*.023]],.012);
 }
 drum(shears,m.brass,0,.006,0,.023,.014);

 // A continuous creased sheet with a shallow bed and raised scalloped edges.
 const tissue=group(root);
 const lining=m.blush.clone();lining.side=T.DoubleSide;lining.flatShading=true;lining.transparent=true;lining.opacity=.94;lining.vertexColors=true;lining.color.set(0xe4a79e);
 const sheet=new T.PlaneGeometry(1,1,88,70),pos=sheet.attributes.position;
 const fibres=[];
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i)*2,v=pos.getY(i)*2,r=Math.max(Math.abs(u),Math.abs(v));
  const warp=.31*Math.sin(7*u+5*v)+.23*Math.cos(6*v-3*u);
  const fold=Math.abs(Math.sin(11*u+6*v+4*warp))+.55*Math.abs(Math.sin(19*v-6*u+5*warp));
  const edge=smooth((r-.917)/.083);
  const crimp=.57+.28*fold+.09*rand()-.19*edge;
  fibres.push(crimp,crimp*.96,crimp*.94);
  pos.setXYZ(i,.857*u+.02*(rand()-.5)-edge*.052*Math.sin(11*v+3*u+warp*4)**2*u,.07+.021*fold+.008*rand()+edge*(.163+.083*fold+.036*Math.sin(16*(u+v))),-.687*v+.02*(rand()-.5)+edge*.044*Math.cos(14*u+3*v+warp*3)**2*v);
 }
 sheet.setAttribute('color',new T.Float32BufferAttribute(fibres,3));
 sheet.computeVertexNormals();
 const liner=add(tissue,sheet,lining);liner.receiveShadow=true;liner.renderOrder=-2;
 const candle=group(root);
 const jar=group(candle,0,0,.303);jar.rotation.x=-Math.PI/2;jar.scale.set(1.18,1.3,1.047);
 const frost=m.glass.clone();frost.opacity=.31;frost.roughness=.29;frost.bumpMap=m.paper.bumpMap;frost.bumpScale=.052;
 turned(jar,frost,[[0,0],[.19,0],[.207,.018],[.21,.39],[.199,.407],[.192,.39],[.19,.033],[0,.032]],{bevel:.009,seg:96});
 turned(jar,m.wax,[[0,.034],[.187,.034],[.19,.358],[.17,.352],[0,.35]]);
 drum(jar,m.wick,0,.35,0,.004,.035);
 turned(jar,m.brass,[[0,.395],[.215,.395],[.215,.459],[.211,.466],[0,.466]],{seg:96});
 drum(jar,m.polished,0,.398,0,.216,.006,96);
 const label=m.paper.clone();
 label.map=canvasMap(1024,768,c=>{
  c.fillStyle='#fff8eb';c.fillRect(0,0,1024,768);
  c.lineWidth=8;c.strokeStyle='#bc8544';c.strokeRect(16,16,992,736);
  c.textAlign='center';c.fillStyle='#885125';
  c.font='190px Georgia';c.fillText('∞',512,216);
  c.font='157px Georgia';c.fillText('E L O R A',512,387);
  c.font='78px Georgia';c.fillText('SCENTED CANDLE',512,557);
  c.font='italic 72px Georgia';c.fillText('Rose & Vanilla',512,664);
 });
 add(jar,new T.CylinderGeometry(.211,.211,.239,64,1,true,-.829,1.658),label,0,.207,0);
 // Mould each piece and lay the decorations directly on its curved shell.
 const tray=group(root);
 rounded(tray,m.wine,0,.06,0,.704,.12,.786,.009);
 const paper=m.velvet.clone();paper.color.set(0x38160e);paper.side=T.DoubleSide;
 rounded(tray,paper,0,.119,0,.697,.011,.782,.005);
 for(let i=-1;i<=1;i++)rounded(tray,m.brass,i*.343,.175,0,.008,.111,.779,.002);
 for(let i=0;i<=3;i++)rounded(tray,m.brass,0,.175,(i-1.5)*.257,.69,.111,.007,.002);
 const garnish=[0xe3ad45,0xfff2dc,0xad2434,0xe7b267,0xa6a132,0xd98749].map((color,i)=>
  new T.MeshStandardMaterial({color,roughness:i===0?.23:.47,metalness:i===0?.8:0,side:T.DoubleSide}));
 for(let i=0;i<6;i++){
  const cup=group(tray,(i%2-.5)*.343,.125,(Math.floor(i/2)-1)*.257);
  const liner=turned(cup,paper,[[0,0],[.097,0],[.117,.089],[.114,.089],[.092,.004],[0,.004]],{seg:156,flute:.067,lobes:26,bevel:.001});
  liner.scale.x=1.23;
  const h=[.142,.137,.131,.144,.138,.14][i],power=[2,2.25,1.95,2.35,2.1,2.02][i];
  const height=r=>.038+h*Math.pow(Math.max(0,1-r**power),.52);
  const profile=[[0,.005],[.096,.006],[.108,.02]];
  for(let j=0;j<=28;j++){
   const r=Math.cos(j*Math.PI/56);profile.push([.108*r,height(r)]);
  }
  const cocoa=m.cocoa[[1,0,2,3,3,1][i]].clone();
  cocoa.color.set([0x5b2e19,0x37170f,0xffe5b4,0x582816,0x431d12,0x70361e][i]);
  cocoa.roughness=.39;cocoa.clearcoat=.19;cocoa.bumpScale=.14;
  const sweet=turned(cup,cocoa,profile,{seg:72,bevel:0,flute:.009,lobes:i+4});
  sweet.scale.x=1.08+.028*Math.sin(i*2);
  const top=group(cup);top.scale.x=sweet.scale.x;
  if(i===1||i===5){
   for(let j=-2;j<=2;j++){
    const path=[];
    for(let k=0;k<=32;k++){
     const t=k/16-1,b=j*.236+.056*t*t+.023*Math.sin(j*3);
     const x=t*Math.sqrt(1-b*b)*.997,a=i===1?.82:.33;
     path.push([.108*(x*Math.cos(a)+b*Math.sin(a)),height(Math.hypot(x,b))+.001,.108*(b*Math.cos(a)-x*Math.sin(a))]);
    }
    tube(top,garnish[i],path,i===1?.0022:.0034,44,7);
   }
  }else{
   const flakes=new T.InstancedMesh(new T.OctahedronGeometry(1),garnish[i],i===0?24:55);
   const chip=new T.Object3D();
   for(let j=0;j<flakes.count;j++){
    const a=j*2.4,r=Math.sqrt(rand())*[.37,0,.55,.81,.67][i];
    const size=.004+.011*rand();
    chip.position.set(.108*r*Math.sin(a),height(r)+.002,.108*r*Math.cos(a));
    chip.rotation.set(r*Math.cos(a),a,-r*Math.sin(a));
    chip.scale.set(size,i===0?.002:i===2?.003:size*.64,size*(.41+rand()*.56));
    chip.updateMatrix();flakes.setMatrixAt(j,chip.matrix);
    flakes.setColorAt(j,new T.Color().setScalar(.46+.82*rand()));
   }
   top.add(flakes);
  }
 }

 const flowers=group(root);
 const petals=[0xffeed3,0xc67277,0xffebcc].map(color=>{
  const mat=m.petal[0].clone();mat.color.set(color);mat.emissiveIntensity=.05;return mat;
 });
  // Rolled margins, overlapping inner whorls and wider reflexed guard petals.
 function bloom(seed){
  const geo=new T.BufferGeometry(),points=[],colors=[],faces=[];
  for(let k=0;k<24;k++){
   const t=(k+1)/24,phase=2.39996*k+seed,base=points.length/3;
   for(let row=0;row<=10;row++)for(let col=0;col<=14;col++){
    const u=col/7-1,v=row/10,lip=smooth((v-.68)/.32);
    const a=phase+u*(1.35-.52*t)+.29*v+.17*u*u;
    const roll=lip*(.27*t**3-.115*(1-t)+.045*Math.sin(phase+u*4));
    const radius=(.041+.67*t**.85)*(.32+.68*Math.sin(v*1.82))+roll+.038*u*t;
    const y=v*(1.03-.32*t-.24*u*u)-lip*(t**3*.126+.044*Math.cos(5*u+phase));
    points.push(radius*Math.cos(a),y,radius*Math.sin(a));
    const light=.36+.61*v**1.7+.035*Math.sin(28*u+phase);
    colors.push(light+.05,light,light*.98);
    if(row&&col){const q=base+row*15+col;faces.push(q-16,q-1,q,q-16,q,q-15)}
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(faces);geo.computeVertexNormals();return geo;
 }
 for(const [i,x] of [-.26,.004,.27].entries()){
  tube(flowers,m.stem,[[0,0,0],[x*.6,.05,0],[x,.112,0]],.006);
  const rose=add(flowers,bloom(i),petals[i],x,.085,i===1?-.038:.01);
  rose.scale.setScalar(i===1?.18:.163);rose.rotation.set(.19,i*2.3,-x*.67);
 }
 for(let i=0;i<22;i++){
  const x=rand()*.7-.35,z=(i%2?1:-1)*(.137+rand()*.03);
  tube(flowers,m.stem,[[0,0,0],[x*.7,.06,z*.6],[x,.157,z]],.002,7);
  if(i%4===0){
   const leaf=add(flowers,products.leafGeo,m.leaf,x,.07,z);
   leaf.position.y=.118;leaf.rotation.set(-.37,i,1.38);leaf.scale.setScalar(.11);
  }
  for(let j=0;j<3;j++){
   const bud=add(flowers,products.rose,m.petal[0],x+.019*Math.cos(j*2),.157+rand()*.028,z+.019*Math.sin(j*2));
   bud.scale.setScalar(.022+rand()*.009);
  }
 }

 // Sweep woven fabric along a spline. Reveal indexed rows in order without stretching the weave.
 const strips=[];
 function fabric(points,width,axis,start,end,style='band',parent=box){
  const curve=new T.CatmullRomCurve3(points.map(p=>V3(...p)),false,'catmullrom',style==='band'?.05:.48),N=112,K=12;
  const geo=new T.PlaneGeometry(1,1,K,N),attr=geo.attributes.position;
  for(let i=0;i<=N;i++){
   const t=i/N,center=curve.getPointAt(t),dir=curve.getTangentAt(t);
   const across=V3(...axis);
   if(style==='loop')across.y=-.46*Math.cos(Math.PI*t);
   const normal=dir.clone().cross(across).normalize(),side=normal.clone().cross(dir);
   for(let j=0;j<=K;j++){
    const u=j/K*2-1,pinch=style==='loop'?Math.sin(Math.PI*t)**.6:style==='tail'?smooth(t*3):1;
    const pt=center.clone().addScaledVector(side,u*width*.5*(.37+.63*pinch));
    pt.addScaledVector(normal,(1-u*u)*.002+Math.sin(u*5+t*3)*(.012*(1-pinch)+.001));
    if(style==='tail')pt.addScaledVector(dir,.039*Math.abs(u)*smooth((t-.9)*10));
    attr.setXYZ(i*(K+1)+j,...pt.toArray());
   }
  }
  geo.computeVertexNormals();const mesh=add(parent,geo,silk);
  strips.push({mesh,start,end,N,K});
 }
 for(const s of [-1,1]){
  fabric([[s*.907,.003,0],[s*.908,.38,0],[s*.936,.413,0],[s*.934,.56,0],[s*.919,.582,0],[s*.8,.583,0],[0,.583,0]],.162,[0,0,1],0,.34);
  fabric([[0,.003,s*.737],[0,.38,s*.738],[0,.414,s*.769],[0,.566,s*.769],[0,.587,s*.75],[0,.588,s*.65],[0,.588,0]],.158,[1,0,0],.18,.51);
  fabric([[0,.634,0],[s*.185,.762,-.037],[s*.43,.837,-.065],[s*.515,.719,-.048],[s*.42,.658,-.012],[s*.2,.623,.013],[0,.637,0]],.223,[0,0,1],.57,.94,'loop');
  fabric([[0,.627,0],[s*.152,.61,.138],[s*.25,.604,.39],[s*.348,.594,.7],[s*.36,.573,.774],[s*.39,.423,.8],[s*.425,s<0?.302:.365,.824]],.144,[1,0,0],.42,.76,'tail');
 }
 const knot=group(box,0,.654,0);
 turned(knot,silk,[[0,-.058],[.055,-.058],[.071,-.047],[.061,0],[.072,.047],[.055,.058],[0,.058]],{flute:.04,lobes:8}).rotation.z=Math.PI/2;
 const tag=group(box,-.188,.57,.805);
 rounded(tag,m.paper,0,-.14,0,.145,.28,.009,.004);
 const seal=imprint(tag,0,-.177,.005,.13,.065);seal.rotation.x=0;
 const eye=turned(tag,m.brass,[[.009,0],[.018,0],[.018,.007],[.009,.007]],{bevel:.001});
 eye.rotation.x=Math.PI/2;eye.position.y=-.029;
 const cord=tube(box,m.brass,[[0,.646,.04],[-.12,.608,.4],[-.183,.6,.731],[-.19,.542,.815]],.003);
 const bowShadow=shadow(box,1.59,.63,0,.008);bowShadow.position.y=.578;
 bowShadow.material=bowShadow.material.clone();
 const shade=shadow(root,2.5,2);shade.material=shade.material.clone();
 const contacts=[];
 for(const [x,z,w,d] of [[-.416,.186,.99,1.04],[.381,.182,1.37,1.48],[-.391,-.427,1.2,.65],[.407,-.482,1.27,.73]]){
  const o=shadow(root,w,d,x,z);o.position.y=.119;o.renderOrder=-1;o.material=o.material.clone();contacts.push(o);
 }
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
 const key=new T.SpotLight(0xfff4e8,0,6,.62,.68);
 key.position.set(-1.3,3.35,1.1);key.target=box;root.add(key);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00025;key.shadow.normalBias=.002;key.shadow.radius=3;
 const poses=[
  [tissue,0,0,0,0],[candle,-.411,.313,.207,-.023],
  [tray,.381,.106,.182,0],[flowers,-.391,.115,-.427,.018],[note,.407,.166,-.482,-.021]
 ];
 function update(p){
  const step=(p-.45)*20,phase=(i,a,b)=>smooth((step-i-a)/(b-a));
  key.intensity=12*smooth((p-.34)/.08);
  poses.forEach(([o,x,y,z,angle],i)=>{
   const enter=phase(i,0,.59),settle=phase(i,.59,.935);
   o.visible=step>i;
   const lift=i===0?.51:.63;
   o.position.set(x+(i%2?-1:1)*(1-enter)*(i?3.9:0),y+lift*(1-settle)+(1-enter)*.39,z-(1-enter)*(i?.88:3.9));
   o.rotation.y=angle+(1-enter)*.29;
   o.rotation.z=(i%2?1:-1)*.16*(1-settle)*(i===0?1-enter:1);
   if(i===0)o.scale.y=1+.5*(1-settle);
   else contacts[i-1].material.opacity=settle*.72;
  });
  const raise=phase(5,0,.29),align=phase(5,.24,.66),lower=phase(5,.66,.945);
  lid.position.set(1.91*(1-align),.121+.973*raise-.554*lower,-.17*(1-align));
  lid.rotation.y=-.066*(1-align);
  shade.position.x=lid.position.x;shade.position.z=lid.position.z;shade.material.opacity=.68*(1-raise);
  for(const {mesh,start,end,N,K} of strips){
   const rows=Math.round(N*phase(6,start,end));
   mesh.visible=rows>0;mesh.geometry.setDrawRange(0,rows*K*6);
  }
  bowShadow.material.opacity=.44*phase(6,.56,.96);
  knot.scale.setScalar(.001+phase(6,.72,.96));
  const finish=phase(7,.04,.8);
  tag.scale.setScalar(.001+finish);tag.rotation.z=-.19-.5*(1-finish);
  tag.position.y=.57+.035*(1-finish);
  cord.geometry.setDrawRange(0,Math.floor(20*finish)*42);
  mark.material.opacity=phase(7,.02,.62);
 }
 return {root,update};
}









