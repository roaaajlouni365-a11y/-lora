// Merchandise for the boutique shelves. Units are metres; every product stands on y=0 of its row,
// x runs along the shelf and z towards the aisle (usable depth roughly .12 to .98).
export function createProducts(kit){
 const {T,V3,m,random,once,add,group,block,rounded,turned,drum,tube,canvasMap,label,wrapLabel,shadow}=kit;
 const place=(row,x,z,ry,w,d)=>{const g=group(row,x,0,z,ry);shadow(g,w*1.32,d*1.36);return g};

 /* ---------- ribbon ---------- */
 function ribbonStrip(points,side,tail){
  return once('ribbon'+JSON.stringify(points)+side,()=>{
   const curve=new T.CatmullRomCurve3(points.map(([a,b,c])=>V3(a*side,b,c)));
   const geo=new T.PlaneGeometry(1,1,28,6),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const u=Math.floor(i/29)/6-.5,t=(i%29)/28,v=curve.getPoint(t),q=curve.getTangent(t);
    const twist=tail?.35*Math.sin(t*7):Math.PI*t+.35,w=(tail?.095:.115)*(.5+.5*Math.sin(Math.PI*t*.87)),o=u*w*Math.cos(twist);
    p.setXYZ(i,v.x-q.y*o,v.y+q.x*o-(tail&&t===1?.03*Math.abs(u):0),v.z+u*w*Math.sin(twist)+.008*Math.cos(10*u));
   }
   geo.computeVertexNormals();return geo;
  });
 }
 function bow(g,x,y,z,size,mat,flat=false){
  const k=group(g,x,y,z);k.scale.setScalar(size);if(flat)k.rotation.x=-Math.PI/2+.25;
  for(const d of [-1,1]){
   add(k,ribbonStrip([[0,0,.03],[.11,.095,.07],[.2,.105,.062],[.205,.045,.034],[.11,.02,.02],[0,0,.03]],d,false),mat);
   add(k,ribbonStrip([[0,0,.02],[.07,-.08,.035],[.11,-.17,.022],[.16,-.25+d*.035,.05]],d,true),mat);
  }
  rounded(k,mat,0,0,.046,.07,.066,.062,.022);
 }

 /* ---------- boxes and bags ---------- */
 // Lidded carton with a satin band. band: 'cross' | 'side' | 'wide' | 'none'
 function box(row,x,z,w,h,mat,silk,{d=w*.76,ry=0,band='side',text='E L O R A',ink,script=false,y=0,tie=true}={}){
  const g=place(row,x,z,ry,w,d);if(y)g.position.y=y;
  const lid=Math.min(.1,h*.3),f=d/2;
  rounded(g,mat,0,(h-lid*.4)/2,0,w-.014,h-lid*.4,d-.014,.008);
  rounded(g,mat,0,h-lid/2,0,w,lid,d,.008);
  const bx=band==='side'?-w*.27:0,bw=band==='wide'?.085:.042;
  if(band!=='none'){
   block(g,silk,bx,h/2+.001,0,bw,h+.004,d+.004);
   if(band==='cross')block(g,silk,0,h-lid*.5,0,w+.004,bw,d+.005);
   if(tie){const s=Math.min(.62,w*.95);h<.3?bow(g,bx,h+.006,.02,s,silk,true):bow(g,bx,h-lid*.55,f+.004,s,silk)}
  }
  const tone=ink??(mat===m.wine?'light':'gold'),lx=band==='side'?w*.13:0;
  if(text&&band!=='wide')label(g,text,lx,(h-lid)*.45,f+.002,Math.min(.36,w*.55),tone,script);
  return g;
 }
 // Round hat box with a grosgrain band.
 function hatBox(row,x,z,r,h,mat,silk,{y=0,text='E L O R A'}={}){
  const g=place(row,x,z,0,r*2,r*2);if(y)g.position.y=y;
  turned(g,mat,[[0,0],[r-.008,0],[r-.008,h-.05],[0,h-.05]],{seg:64});
  turned(g,mat,[[0,h-.085],[r,h-.085],[r,h],[0,h]],{seg:64});
  turned(g,silk,[[r-.007,h*.2],[r-.003,h*.2],[r-.003,h*.2+.045],[r-.007,h*.2+.045]],{seg:64,bevel:0});
  bow(g,0,h+.006,.01,r*1.5,silk,true);
  wrapLabel(g,text,h*.58,r+.001,Math.min(.3,r*1.15),mat===m.wine?'light':'gold');
  return g;
 }
 // Open presentation box: base with a raised lid behind. Returns the inside, ready for contents.
 function openBox(row,x,z,w,d,mat,{ry=0,lining=m.velvet,lidH=.3,text='E L O R A',wall=.1}={}){
  const g=place(row,x,z,ry,w,d+.1);
  rounded(g,mat,0,.014,0,w,.028,d,.006);
  for(const s of [-1,1]){rounded(g,mat,s*(w/2-.008),wall/2,0,.016,wall,d,.005);rounded(g,mat,0,wall/2,s*(d/2-.008),w,wall,.016,.005)}
  block(g,lining,0,.034,0,w-.034,.014,d-.034);
  const lid=group(g,0,wall-.012,-d/2+.004);lid.rotation.x=-.16;
  rounded(lid,mat,0,lidH/2,-.012,w,lidH,.024,.007);block(lid,lining,0,lidH/2,.002,w-.05,lidH-.05,.004);
  if(text)label(lid,text,0,lidH*.55,.006,Math.min(.34,w*.5),lining===m.velvet?'light':'gold');
  return group(g,0,.041,0);
 }
 function bag(row,x,z,w,h,mat,silk,ry=0){
  const g=place(row,x,z,ry,w,w*.45),d=w*.42;
  const geo=once('bag'+[w,h],()=>{
   const b=new T.BoxGeometry(w,h,d,8,8,6),p=b.attributes.position;
   for(let i=0;i<p.count;i++){
    const t=p.getY(i)/h+.5,side=Math.abs(p.getX(i))>w*.49,k=side?-Math.max(0,1-Math.abs(p.getZ(i))/(d/2))*.035*(.3+t):0;
    p.setXYZ(i,p.getX(i)*(1-.03*t)+Math.sign(p.getX(i))*k,p.getY(i)+h/2,p.getZ(i)*(1-.22*t));
   }
   b.computeVertexNormals();return b;
  });
  add(g,geo,mat);
  for(const s of [-1,1])tube(g,silk,[[-w*.2,h-.03,s*(d*.4+.004)],[-w*.17,h+.07,s*d*.36],[0,h+.13,s*d*.3],[w*.17,h+.07,s*d*.36],[w*.2,h-.03,s*(d*.4+.004)]],.005,24,6);
  const r=random(9);
  for(let i=0;i<7;i++){const t=add(g,once('tissue',()=>{const t=new T.PlaneGeometry(.16,.15,5,5),p=t.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,.022*Math.sin(p.getX(j)*60+p.getY(j)*34));t.computeVertexNormals();return t}),m.silkIvory,(r()-.5)*w*.6,h+.012,(r()-.5)*d*.4);t.rotation.set((r()-.5)*.7,r()*3,(r()-.5)*.9)}
  label(g,'E L O R A',0,h*.52,d*.448,w*.62,mat===m.wine?'light':'gold').rotation.x=-.05*d;
  return g;
 }

 /* ---------- personalised ---------- */
 // Illustrated prints: botanical sprig, rolling hills, and an arched window.
 const art=[
  (c,w,h)=>{c.fillStyle='#f4eadb';c.fillRect(0,0,w,h);c.strokeStyle='#7c7a5c';c.lineWidth=4;c.beginPath();c.moveTo(w*.5,h*.92);c.bezierCurveTo(w*.42,h*.6,w*.6,h*.4,w*.5,h*.12);c.stroke();
   for(let i=0;i<9;i++){const y=h*(.82-i*.075),s=i%2?1:-1;c.save();c.translate(w*(.49+.03*Math.sin(i)),y);c.rotate(s*.75);c.fillStyle=i%3?'#8a8a68':'#b88f82';c.beginPath();c.ellipse(s*36,0,40,14,0,0,7);c.fill();c.restore()}},
  (c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e9d3c0');g.addColorStop(.6,'#f6e6d2');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff4e2';c.beginPath();c.arc(w*.64,h*.34,w*.11,0,7);c.fill();
   ['#c9a78f','#a9836f','#7f5b4d','#573a32'].forEach((f,i)=>{c.fillStyle=f;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h*(.52+i*.11)+Math.sin(x/w*(5+i*2)+i*2)*h*.05);c.lineTo(w,h);c.fill()})},
  (c,w,h)=>{c.fillStyle='#dcc5b0';c.fillRect(0,0,w,h);c.fillStyle='#713c3a';c.beginPath();c.moveTo(w*.24,h*.86);c.lineTo(w*.24,h*.45);c.arc(w*.5,h*.45,w*.26,Math.PI,0);c.lineTo(w*.76,h*.86);c.fill();c.fillStyle='#f0dcc4';c.beginPath();c.arc(w*.5,h*.44,w*.12,0,7);c.fill();c.fillStyle='#b99a60';c.fillRect(w*.18,h*.86,w*.64,h*.02)}
 ];
 const print=i=>once('art'+i,()=>new T.MeshStandardMaterial({map:canvasMap(256,320,art[i]),roughness:.55}));
 const sheet=once('sheet',()=>new T.PlaneGeometry(1,1));
 function frame(row,x,z,w,h,i,finish=m.brass,ry=0){
  const g=place(row,x,z,ry,w,.16),f=group(g,0,.004,.03),t=.024;f.rotation.x=-.17;
  for(const s of [-1,1]){rounded(f,finish,s*(w-t)/2,h/2,0,t,h,.026,.007);rounded(f,finish,0,h/2+s*(h-t)/2,0,w,t,.026,.007)}
  block(f,m.paper,0,h/2,-.006,w-.03,h-.03,.008);
  const a=add(f,sheet,print(i),0,h/2,0);a.scale.set(w*.64,h*.68,1);
  const pane=add(f,sheet,m.glass,0,h/2,.007);pane.scale.set(w-.045,h-.045,1);
  const leg=block(g,m.leather,0,h*.36,-.075,.05,h*.72,.006);leg.rotation.x=.2;
 }
 function mug(row,x,z,text,mat=m.ceramic,ry=0,y=0){
  const g=place(row,x,z,ry,.22,.22);if(y)g.position.y=y;const r=.088,h=.205;
  turned(g,mat,[[0,.004],[.058,0],[.074,.012],[r-.002,.05],[r,h-.004],[r-.004,h],[r-.01,h-.004]],{seg:48});
  turned(g,m.ceramicInside,[[r-.009,h-.003],[r-.011,.05],[.06,.02],[0,.018]],{seg:40});
  tube(g,mat,[[r-.006,.165,0],[r+.036,.17,0],[r+.064,.135,0],[r+.058,.08,0],[r+.026,.048,0],[r-.008,.052,0]],.0105,26,10);
  wrapLabel(g,text,.108,r+.0012,.14,mat===m.ceramicWine?'light':'wine',true);
  return g;
 }
 function card(row,x,z,w,h,text,mat=m.paper,ry=0){
  const g=place(row,x,z,ry,w,.13);
  for(const s of [-1,1]){const p=rounded(g,mat,0,h/2,s*.034,w,h,.004,.0015);p.rotation.x=-s*.135}
  const front=group(g,0,h/2,.0375);front.rotation.x=-.135;
  const line=mat===m.wine?m.brass:m.wine;
  for(const s of [-1,1]){block(front,line,s*(w/2-.016),0,0,.0025,h-.032,.001);block(front,line,0,s*(h/2-.016),0,w-.032,.0025,.001)}
  label(front,text,0,0,.001,w*.72,mat===m.wine?'light':'wine',true);
 }
 function envelope(row,x,z,mat,ry=0,y=0){
  const g=group(row,x,y+.004,z,ry);rounded(g,mat,0,.004,0,.26,.008,.18,.003);
  const flap=add(g,once('flap',()=>new T.ShapeGeometry(new T.Shape([[-.128,.088],[.128,.088],[0,-.018]].map(p=>new T.Vector2(...p))))),m.cream,0,.0085,0);flap.rotation.x=-Math.PI/2;
  drum(g,m.leather,0,.0085,.012,.018,.004,24);
 }
 function keepsake(row,x,z,w,mat=m.timber,ry=0,open=false){
  const g=place(row,x,z,ry,w,w*.7),h=w*.42,d=w*.7;
  rounded(g,mat,0,h*.36,0,w,h*.72,d,.01);
  block(g,m.brass,0,h*.73,0,w-.004,.006,d-.004);
  const lid=group(g,0,h*.74,-d/2);if(open){lid.rotation.x=-1.25;block(g,m.velvet,0,h*.738,0,w-.04,.006,d-.04);turned(g,m.polished,[[.026,0],[.031,.004],[.026,.008]],{y:h*.78}).rotation.x=.9}
  rounded(lid,mat,0,h*.15,d/2,w,h*.3,d,.012);
  if(!open){rounded(g,m.brass,0,h*.73,d/2+.004,.03,.04,.008,.003);label(g,'L  &  O',0,h*.36,d/2+.002,w*.4,'light',true)}
  for(const s of [-1,1])for(const f of [-1,1])drum(g,m.brass,s*(w/2-.03),-.0005,f*(d/2-.03),.01,.004,12);
  return g;
 }
 function notebook(row,x,z,mat=m.leather,ry=0,standing=true){
  const g=place(row,x,z,ry,.27,.12),b=group(g,0,.002,0);
  if(standing)b.rotation.x=-.2;else{b.rotation.x=-Math.PI/2;b.position.set(0,.018,.17)}
  rounded(b,m.paper,.004,.18,0,.246,.342,.026,.003);
  for(const s of [-1,1])rounded(b,mat,0,.18,s*.016,.26,.36,.005,.002);
  rounded(b,mat,-.129,.18,0,.006,.36,.036,.002);block(b,m.brass,.094,.18,.0165,.008,.361,.006);
  label(b,'A . R',-.02,.2,.0195,.15,'light',true);
  const pen=group(g,.17,.012,.05,.5);const barrel=turned(pen,m.brass,[[0,0],[.005,.012],[.0075,.05],[.0075,.17],[0,.176]],{seg:16,bevel:.001});barrel.rotation.z=Math.PI/2;barrel.position.x=.08;
 }
 function keyTag(row,x,z,mat=m.leather,ry=0){
  const g=place(row,x,z,ry,.2,.16);
  rounded(g,m.velvet,0,.018,0,.2,.036,.15,.014);
  rounded(g,mat,.022,.041,.004,.1,.009,.048,.004);
  const ring=turned(g,m.polished,[[.021,0],[.024,.002],[.021,.004]],{y:.041,bevel:0,seg:32});ring.position.x=-.052;
  const t=label(g,'E L O R A',.024,.0465,.004,.075,'light');t.rotation.x=-Math.PI/2;
 }
 // Ring dish / jewellery cushion stand.
 function pendantStand(row,x,z){
  const g=place(row,x,z,0,.22,.18);
  const bust=turned(g,m.linen,[[0,0],[.085,0],[.088,.02],[.05,.07],[.075,.18],[.062,.27],[.03,.31],[.028,.4],[0,.405]],{bevel:.012});bust.scale.z=.55;
  tube(g,m.polished,[[-.03,.345,.014],[-.05,.27,.036],[-.025,.2,.044],[0,.172,.046],[.025,.2,.044],[.05,.27,.036],[.03,.345,.014]],.0018,40,5);
  turned(g,m.polished,[[0,0],[.014,.002],[.014,.006],[0,.007]],{y:0,seg:28}).position.set(0,.155,.046);g.children.at(-1).rotation.x=Math.PI/2;
 }

 /* ---------- plush ---------- */
 function teddy(row,x,z,silk,s=1,ry=0){
  const g=place(row,x,z,ry,.42*s,.4*s),b=group(g);b.scale.setScalar(s);
  add(b,once('teddy',()=>{
   const parts=[[0,.215,0,.165,.2,.14,0,0],[0,.475,.012,.15,.138,.132,0,0],[0,.448,.128,.066,.052,.05,0,1],
    [-.114,.588,0,.054,.054,.03,0,0],[.114,.588,0,.054,.054,.03,0,0],[-.114,.586,.02,.033,.033,.018,0,1],[.114,.586,.02,.033,.033,.018,0,1],
    [-.17,.265,.055,.053,.118,.058,-.5,0],[.17,.265,.055,.053,.118,.058,.5,0],[-.105,.07,.15,.066,.068,.13,0,0],[.105,.07,.15,.066,.068,.13,0,0],
    [-.105,.072,.262,.046,.05,.026,0,1],[.105,.072,.262,.046,.05,.026,0,1]];
   const pos=[],nor=[],col=[],idx=[],r=random(41),fur=new T.Color(0xc6a07b),pale=new T.Color(0xeedcc2),c=new T.Color();
   for(const [px,py,pz,a,bb,d,rot,light] of parts){
    const at=(dir,push=0)=>{const n=V3(dir.x/a,dir.y/bb,dir.z/d).normalize(),p=V3(dir.x*a,dir.y*bb,dir.z*d).addScaledVector(n,push);
     const q=new T.Quaternion().setFromAxisAngle(V3(0,0,1),rot);return [p.applyQuaternion(q).add(V3(px,py,pz)),n.applyQuaternion(q)]};
    const s=new T.SphereGeometry(1,22,16),o=pos.length/3,sp=s.attributes.position;c.copy(light?pale:fur).multiplyScalar(.72);
    for(let i=0;i<sp.count;i++){const [p,n]=at(V3().fromBufferAttribute(sp,i));pos.push(...p);nor.push(...n);col.push(c.r,c.g,c.b)}
    for(let i=0;i<s.index.count;i++)idx.push(s.index.getX(i)+o);
    // Individual fibres: one tapering sliver each, combed slightly downwards.
    const n=Math.round(78000*(a*bb+bb*d+a*d));
    for(let i=0;i<n;i++){
     const v=2*r()-1,t=r()*Math.PI*2,q=Math.sqrt(1-v*v),dir=V3(q*Math.cos(t),v,q*Math.sin(t)),[p,nn]=at(dir,-.002);
     const len=(light?.007:.0115)*(.6+.8*r()),side=V3(r()-.5,r()-.5,r()-.5).cross(nn).normalize().multiplyScalar(.0017);
     const tip=p.clone().addScaledVector(nn,len).add(V3((r()-.5)*.009,-.004*r()-.001,(r()-.5)*.009));
     const k=pos.length/3,sh=.78+.42*r();pos.push(...p.clone().add(side),...p.clone().sub(side),...tip);nor.push(...nn,...nn,...nn);
     c.copy(light?pale:fur).multiplyScalar(sh*.78);col.push(c.r,c.g,c.b,c.r,c.g,c.b);c.multiplyScalar(1.28);col.push(c.r,c.g,c.b);idx.push(k,k+1,k+2);
    }
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);return geo;
  }),m.plush);
  const eye=once('eye',()=>new T.SphereGeometry(.0135,18,12)),dark=once('eyeMat',()=>new T.MeshPhysicalMaterial({color:0x1c0f0a,roughness:.12,clearcoat:1}));
  for(const d of [-1,1])add(b,eye,dark,d*.052,.496,.139);
  const nose=add(b,eye,dark,0,.468,.182);nose.scale.set(1.6,1.05,.8);
  tube(b,m.leather,[[-.022,.428,.175],[-.01,.422,.181],[0,.434,.183],[.01,.422,.181],[.022,.428,.175]],.0022,16,5);
  bow(b,0,.338,.128,.62,silk);
 }

 /* ---------- flowers ---------- */
 // A garden rose: a tight spiral bud opening to reflexed outer petals, tinted deeper at the heart.
 const rose=once('rose',()=>{
  const pos=[],col=[],idx=[],N=27;
  for(let k=0;k<N;k++){
   const t=(k+1)/N,phase=k*2.39996,o=pos.length/3,wide=1.25-.4*t,body=.06+.6*Math.pow(t,.78);
   for(let i=0;i<=5;i++)for(let j=0;j<=6;j++){
    // Each petal cups inwards, then only its upper lip rolls outwards.
    const u=j/3-1,v=i/5,lip=Math.max(0,v-.62)/.38,cup=.38+.62*Math.sin(Math.min(1,v/.68)*Math.PI/2);
    const a=phase+u*wide,r=body*cup*(1-.34*lip*(1-t*t))+.1*t**4*lip*lip+.022*u*(k%2?1:-1)+.008*Math.sin(7*u+k)*lip;
    const y=v*(.9-.2*t-.13*u*u*v)-.07*t**4*lip*lip+.012*Math.sin(5*u+k*1.7)*v;
    pos.push(r*Math.cos(a),y,r*Math.sin(a));
    const s=.74+.26*Math.min(1,v*v*.7+t*.35);col.push(Math.min(1,s+.07),s*.965,s*.925);
    if(i&&j){const q=o+i*7+j;idx.push(q-8,q-1,q,q-8,q,q-7)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
 });
 const hydrangeaHead=once('hydrangea',()=>{
  const pos=[],col=[],idx=[],r=random(77),up=V3(0,0,1);
  for(let k=0;k<92;k++){
   const y=1-1.45*k/92,a=k*2.39996,q=Math.sqrt(Math.max(0,1-y*y)),n=V3(q*Math.cos(a),y,q*Math.sin(a));
   const rot=new T.Quaternion().setFromUnitVectors(up,n).multiply(new T.Quaternion().setFromAxisAngle(up,r()*3)),lift=.86+.13*r(),tint=.8+.22*r();
   for(let p=0;p<4;p++){
    const o=pos.length/3,ang=p*Math.PI/2;
    for(const [l,w,h] of [[0,0,0],[.12,-.095,.035],[.12,.095,.035],[.235,-.055,.012],[.235,.055,.012],[.15,0,.012]]){
     const v=V3(l*Math.cos(ang)-w*Math.sin(ang),l*Math.sin(ang)+w*Math.cos(ang),h).applyQuaternion(rot).addScaledVector(n,lift);
     pos.push(v.x,v.y,v.z);const s=tint*(l?1:.72);col.push(Math.min(1,s),s*.97,s*.93);
    }
    idx.push(o,o+1,o+5,o,o+5,o+2,o+1,o+3,o+5,o+5,o+4,o+2,o+3,o+4,o+5);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
 });
 const leafGeo=once('leaf',()=>{
  const g=new T.PlaneGeometry(1,1,4,7),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i)*2,t=p.getY(i)+.5,w=Math.sin(Math.PI*Math.pow(t,.8))*.3;p.setXYZ(i,x*w,t,Math.abs(x)*w*.35-.25*t*t)}
  g.computeVertexNormals();return g;
 });
 const up=V3(0,1,0);
 function aim(o,dir,roll){o.quaternion.setFromUnitVectors(up,dir).multiply(new T.Quaternion().setFromAxisAngle(up,roll));return o}
 // Roses packed over a dome of radius R around (0,y,0).
 function dome(g,y,R,n,size,tones,{rise=.62,seed=1,green=5}={}){
  n=Math.round(n*1.45);
  const r=random(seed*97);
  for(let i=0;i<n;i++){
   const q=Math.sqrt((i+.35)/n),a=i*2.39996+seed,h=Math.sqrt(1-q*q*.82),s=size*(.84+.3*r());
   const o=add(g,rose,m.petal[tones[Math.floor(r()*tones.length)]],R*q*Math.cos(a),y+R*rise*h-s*.45,R*q*Math.sin(a));
   aim(o,V3(q*Math.cos(a)*.95,h+.15,q*Math.sin(a)*.95).normalize(),r()*6).scale.setScalar(s);
  }
  for(let i=0;i<green;i++){const a=i/green*6.283+seed,l=add(g,leafGeo,m.leaf,R*.86*Math.cos(a),y+R*.1,R*.86*Math.sin(a));aim(l,V3(Math.cos(a),.55+.3*r(),Math.sin(a)).normalize(),r()*6).scale.setScalar(.1+.04*r())}
 }
 function stems(g,n,foot,neck,y0,y1,spread){
  for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.5)/n);tube(g,m.stem,[[-Math.cos(a)*q*foot,y0,-Math.sin(a)*q*foot],[Math.cos(a)*q*neck*.4,(y0+y1)*.52,Math.sin(a)*q*neck*.4],[Math.cos(a)*q*spread,y1,Math.sin(a)*q*spread]],.0042,7,5)}
 }
 function glassVase(g,h,r,neck){
  turned(g,m.glass,[[0,.002],[r*.92,0],[r,.02],[r*.96,h*.45],[neck,h*.78],[neck*1.12,h],[neck*1.06,h],[neck*.92,h*.78],[r*.88,h*.45],[r*.9,.028],[0,.026]],{seg:48,bevel:.01});
  turned(g,once('water',()=>new T.MeshPhysicalMaterial({color:0xdfe6dc,roughness:.05,transparent:true,opacity:.13,depthWrite:false,envMapIntensity:1.2})),[[0,.03],[r*.88,.03],[r*.86,h*.44],[0,h*.44]],{seg:40});
 }
 function roseVase(row,x,z,{n=15,tones=[0,1,2],h=.32,R=.21,size=.082,seed=1}={}){
  const g=place(row,x,z,0,.2,.2);glassVase(g,h,.095,.06);
  stems(g,Math.min(n,14),.05,.045,.03,h+.2,R*.72);dome(g,h+.15,R,n,size,tones,{rise:.95,seed,green:7});
 }
 function hydrangeaVase(row,x,z,{heads=3,h=.25,seed=1,ceramic=false}={}){
  const g=place(row,x,z,0,.2,.2);
  if(ceramic)turned(g,m.ceramic,[[0,0],[.07,0],[.105,.05],[.112,.12],[.075,.2],[.06,h],[.052,h],[.066,.19],[0,.16]],{bevel:.012});
  else{glassVase(g,h,.09,.065);stems(g,6,.04,.04,.03,h+.09,.08)}
  const at=[[-.1,.02,.03,.125],[.1,.0,.05,.12],[.0,.09,-.05,.13],[.02,-.02,.11,.105]];
  for(let i=0;i<heads;i++){const [a,b,c,s]=at[i],o=add(g,hydrangeaHead,m.hydrangea[(i+seed)%2],a,h+.13+b,c);o.rotation.set(c*2,i*1.9+seed,-a*2.5);o.scale.setScalar(s)}
  for(let i=0;i<6;i++){const a=i*1.05+seed,l=add(g,leafGeo,m.leaf,.06*Math.cos(a),h+.02,.06*Math.sin(a));aim(l,V3(Math.cos(a),.35,Math.sin(a)).normalize(),i).scale.setScalar(.19)}
 }
 function flowerBox(row,x,z,r,h,mat,silk,{n=19,tones=[0,1,2],seed=2,y=0}={}){
  const g=place(row,x,z,0,r*2,r*2);if(y)g.position.y=y;
  turned(g,mat,[[0,0],[r,0],[r,h],[r-.012,h],[r-.012,h-.05],[0,h-.05]],{seg:64});
  turned(g,m.brass,[[r-.001,h-.012],[r+.002,h-.012],[r+.002,h-.004],[r-.001,h-.004]],{seg:64,bevel:0});
  turned(g,silk,[[r,.045],[r+.003,.045],[r+.003,.08],[r,.08]],{seg:64,bevel:0});
  wrapLabel(g,'E L O R A',h*.6,r+.0015,r*1.25,mat===m.wine?'light':'gold');
  dome(g,h-.02,r*.94,n,r*.42,tones,{rise:.42,seed,green:6});
 }
 // Hand-tied bouquet in folded paper, standing in its own water base.
 function wrappedBouquet(row,x,z,{paper=m.cream,silk=m.silkRose,tones=[0,1],n=17,seed=3,s=1,ry=0}={}){
  const g=place(row,x,z,ry,.26*s,.26*s);g.scale.setScalar(s);
  const sheetGeo=(rad,lift,ph)=>once('wrap'+[rad,lift,ph],()=>{
   const W=72,H=12,geo=new T.PlaneGeometry(1,1,W,H),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const a=(i%(W+1))/W*Math.PI*2,t=1-Math.floor(i/(W+1))/H,top=.52+lift+.045*Math.sin(3*a+ph)+.03*Math.abs(Math.sin(5*a+ph));
    const waist=t<.35?.1-.052*Math.sin(t/.35*Math.PI/2):.048+(rad-.048)*Math.pow((t-.35)/.65,.8);
    const fold=1+(.05+.09*Math.abs(t-.35))*Math.sin(11*a+ph+t*1.5)+.04*Math.sin(17*a);
    p.setXYZ(i,Math.sin(a)*waist*fold,t*top,Math.cos(a)*waist*fold);
   }
   geo.computeVertexNormals();return geo;
  });
  const two=mat=>once('two'+mat.uuid,()=>{const c=mat.clone();c.side=T.DoubleSide;return c});
  add(g,sheetGeo(.2,0,0),two(paper));add(g,sheetGeo(.185,.05,1.7),two(m.paper));
  dome(g,.5,.185,n,.082,tones,{rise:.72,seed,green:6});
  turned(g,silk,[[.05,.18],[.056,.186],[.056,.212],[.05,.218]],{bevel:.003});bow(g,0,.2,.05,.5,silk);
 }

 /* ---------- fragrance ---------- */
 function tray(row,x,z,w,d,mat=m.marble,ry=0){
  const g=place(row,x,z,ry,w,d);
  rounded(g,mat,0,.016,0,w-.012,.018,d-.012,.006);rounded(g,m.brass,0,.0125,0,w,.015,d,.006);
  for(const s of [-1,1])tube(g,m.polished,[[s*(w/2-.004),.02,-.05],[s*(w/2+.018),.04,-.035],[s*(w/2+.018),.04,.035],[s*(w/2-.004),.02,.05]],.0045,18,7);
  return group(g,0,.026,0);
 }
 function plate(g,text,y,z,w,h){rounded(g,m.paper,0,y,z,w,h,.002,.0008);label(g,text,0,y,z+.0015,w*.92,'wine')}
 // shape: 'slab' | 'column' | 'facet' | 'disc' | 'dome'
 function perfume(row,x,z,shape,s=1,{juice=0,amber=false,cap=m.polished,ry=0,text='E L O R A'}={}){
  const g=group(row,x,0,z,ry),glass=amber?m.amberGlass:m.glass,liquid=m.liquid[juice];g.scale.setScalar(s);
  shadow(g,.24,.2);let top=.2;
  if(shape==='slab'){
   rounded(g,glass,0,.105,0,.155,.21,.07,.014);rounded(g,liquid,0,.086,0,.127,.146,.044,.008);plate(g,text,.095,.0358,.092,.05);top=.21;
  }else if(shape==='column'){
   turned(g,glass,[[0,0],[.052,0],[.054,.008],[.054,.236],[.03,.25],[.018,.252]],{bevel:.004});turned(g,liquid,[[0,.018],[.044,.018],[.044,.18],[0,.18]]);wrapLabel(g,text,.12,.0548,.09,amber?'light':'wine');top=.25;
  }else if(shape==='facet'){
   const flat=(p,key)=>once('facet'+key,()=>{const q=new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),8).toNonIndexed();q.computeVertexNormals();return q});
   add(g,flat([[0,0],[.066,0],[.082,.03],[.082,.125],[.05,.175],[.02,.182]],'a'),glass);add(g,flat([[0,.018],[.056,.018],[.068,.036],[.068,.11],[0,.112]],'b'),liquid);top=.182;
  }else if(shape==='disc'){
   const p=[];for(let i=0;i<=20;i++){const a=-Math.PI/2+i/20*(Math.PI-.2);p.push([.098*Math.cos(a),.1+.098*Math.sin(a)])}
   const o=turned(g,glass,p,{bevel:0,seg:56});o.scale.z=.42;
   const q=[];for(let i=0;i<=14;i++){const a=-Math.PI/2+i/14*1.95;q.push([.08*Math.cos(a),.1+.08*Math.sin(a)])}q.push([0,q.at(-1)[1]]);
   turned(g,liquid,q,{bevel:0,seg:48}).scale.z=.36;rounded(g,m.brass,0,.004,0,.09,.008,.05,.003);plate(g,text,.098,.0418,.082,.036);top=.194;
  }else{
   turned(g,glass,[[0,0],[.07,0],[.076,.01],[.076,.1],[.066,.14],[.044,.168],[.02,.178]],{bevel:.01});turned(g,liquid,[[0,.016],[.064,.016],[.064,.1],[.058,.116],[0,.116]]);wrapLabel(g,text,.068,.0768,.11,amber?'light':'wine');top=.178;
  }
  turned(g,m.polished,[[0,0],[.021,0],[.021,.014],[0,.014]],{y:top-.004,seg:28});
  if(shape==='slab')rounded(g,cap,0,top+.043,0,.062,.066,.042,.007);
  else if(shape==='facet')turned(g,cap,[[0,0],[.024,0],[.031,.022],[.026,.05],[0,.062]],{y:top+.01,seg:10,bevel:.002});
  else if(shape==='disc')turned(g,cap,[[0,0],[.018,0],[.019,.018],[.03,.036],[.03,.048],[.016,.062],[0,.064]],{y:top+.01,bevel:.006});
  else turned(g,cap,[[0,0],[.031,0],[.031,.066],[.027,.07],[0,.07]],{y:top+.008,seg:36,flute:.012,lobes:36});
  return g;
 }
 function carton(row,x,z,w,h,mat,{ry=0,text='E L O R A',y=0}={}){
  const g=place(row,x,z,ry,w,w*.62);if(y)g.position.y=y;const d=w*.55,ink=mat===m.wine?'light':'gold';
  rounded(g,mat,0,h/2,0,w,h,d,.004);block(g,m.brass,0,h*.77,0,w+.001,.004,d+.001);
  rounded(g,mat===m.wine?m.plaque:m.paper,0,h*.47,d/2,w*.72,h*.3,.002,.0008);label(g,text,0,h*.47,d/2+.0015,w*.62,ink);
 }
 function diffuser(row,x,z,{juice=2,amber=false,s=1,seed=1}={}){
  const g=group(row,x,0,z);g.scale.setScalar(s);shadow(g,.28,.28);
  turned(g,amber?m.amberGlass:m.glass,[[0,0],[.08,0],[.086,.012],[.086,.12],[.07,.155],[.03,.17],[.028,.21],[.033,.214]],{bevel:.01});
  turned(g,m.liquid[juice],[[0,.016],[.074,.016],[.074,.105],[0,.105]]);
  turned(g,m.polished,[[.027,.178],[.036,.178],[.036,.212],[.027,.212]]);wrapLabel(g,'E L O R A',.075,.0868,.12,amber?'light':'wine');
  for(let i=0;i<8;i++){const a=i*2.4+seed,q=.1+.045*(i%3);tube(g,m.reed,[[-.03*Math.cos(a),.03,-.03*Math.sin(a)],[q*Math.cos(a),.5+.03*Math.sin(i*4),q*.7*Math.sin(a)]],.0028,1,6)}
 }

 /* ---------- candles ---------- */
 function flame(g,y,s=1){drum(g,m.wick,0,y,0,.0028,.02,8);const f=turned(g,m.flame,[[0,0],[.0085,.012],[.0075,.026],[.003,.044],[0,.052]],{y:y+.013,seg:12,bevel:0});f.scale.setScalar(s)}
 function jarCandle(row,x,z,{s=1,amber=false,lid=false,lit=true,text='E L O R A'}={}){
  const g=group(row,x,0,z);g.scale.setScalar(s);shadow(g,.3,.3);
  turned(g,amber?m.amberGlass:m.glass,[[0,0],[.096,0],[.103,.01],[.103,.212],[.098,.215],[.095,.212],[.095,.022],[0,.02]],{bevel:.004});
  turned(g,m.wax,[[0,.022],[.0935,.022],[.0935,.148],[.086,.143],[0,.14]],{bevel:.003});
  if(lid)turned(g,m.brass,[[0,.21],[.106,.21],[.106,.234],[.1,.238],[0,.238]]);else if(lit)flame(g,.138);else drum(g,m.wick,0,.138,0,.0028,.024,8);
  const p=wrapLabel(g,text,.092,.1045,.13,'wine');
  const back=add(g,once('jarlabel',()=>new T.CylinderGeometry(.1036,.1036,.066,24,1,true,-.76,1.52)),m.paper,0,.092,0);back.renderOrder=1;p.renderOrder=2;
 }
 function ceramicCandle(row,x,z,{s=1,mat=m.ceramic,lid='wood',fluted=true}={}){
  const g=group(row,x,0,z);g.scale.setScalar(s);shadow(g,.29,.29);
  turned(g,mat,[[0,0],[.074,0],[.094,.03],[.098,.1],[.094,.178],[.088,.182],[.084,.176],[.084,.15],[0,.15]],{seg:fluted?120:56,flute:fluted?.018:0,lobes:30,bevel:.006});
  if(lid==='wood'){turned(g,m.timber,[[0,.18],[.099,.18],[.101,.186],[.099,.2],[0,.2]]);turned(g,m.brass,[[0,.2],[.008,.2],[.014,.216],[.009,.226],[0,.228]])}
  else{turned(g,m.wax,[[0,.15],[.083,.152],[.083,.158],[0,.154]],{bevel:.002});flame(g,.152)}
  if(!fluted)wrapLabel(g,'E L O R A',.1,.0992,.13,mat===m.ceramicWine?'light':'gold');
 }
 function taper(row,x,z,h,{lit=true,mat=m.wax}={}){
  const g=group(row,x,0,z);shadow(g,.2,.2);
  turned(g,m.brass,[[0,0],[.058,0],[.06,.008],[.024,.02],[.011,.045],[.011,h*.42],[.02,h*.45],[.026,h*.5],[.018,h*.52],[0,h*.52]],{bevel:.005});
  turned(g,mat,[[0,h*.5],[.0135,h*.5],[.0105,h*.97],[.004,h],[0,h]],{seg:20,bevel:.003});if(lit)flame(g,h-.003,.8);
 }
 // Fluted brass trinket jar and a small glass cloche over a rose.
 function trinket(row,x,z,mat=m.brass,s=1){const g=group(row,x,0,z);g.scale.setScalar(s);shadow(g,.3,.3);
  turned(g,mat,[[0,0],[.062,0],[.088,.03],[.095,.08],[.082,.112],[.086,.116],[.07,.142],[.03,.158],[.01,.164],[.016,.178],[.01,.192],[0,.194]],{seg:120,flute:.03,lobes:24,bevel:.006})}
 function roseCloche(row,x,z){
  const g=place(row,x,z,0,.27,.27);
  turned(g,m.timber,[[0,0],[.122,0],[.125,.008],[.12,.028],[0,.028]]);
  turned(g,m.glass,[[.108,.029],[.11,.034],[.11,.24],[.095,.3],[.055,.34],[0,.352]],{bevel:.02});turned(g,m.brass,[[0,.35],[.008,.351],[.014,.365],[.008,.378],[0,.38]]);
  tube(g,m.stem,[[0,.028,0],[.006,.11,.004],[0,.19,0]],.004,10,6);const o=add(g,rose,m.petal[1],0,.18,0);o.scale.setScalar(.072);o.rotation.x=.25;
  for(const [y,a] of [[.1,.4],[.14,3.2]]){const l=add(g,leafGeo,m.leaf,0,y,0);aim(l,V3(Math.cos(a),.6,Math.sin(a)).normalize(),1).scale.setScalar(.08)}
 }

 /* ---------- chocolate ---------- */
 const piping=once('piping',()=>new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:15},(_,i)=>{const x=(i-7)*.0085;return V3(x,.1-7*x*x,.013*Math.cos(i*1.53))})),32,.0038,6));
 // Six moulded shapes: bevelled square, fluted cup, cocoa-dusted truffle, oblong with ganache, heart and leaf-scored dome.
 const pralines=[0,1,2,3,4,5].map(k=>once('praline'+k,()=>{
  const prof=[[0,0],[.066,0],[.074,.006],[.078,.024],[.074,.056],[.064,.078],[.05,.09],[.03,.095],[0,.096]];
  const geo=new T.LatheGeometry(prof.map(p=>new T.Vector2(...p)),48),p=geo.attributes.position,r=random(5+k),bumps=Array.from({length:9},()=>[r()*6,r()*90+40,r()*90+40]);
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(x,z),sq=n=>1/Math.pow(Math.abs(Math.cos(a))**n+Math.abs(Math.sin(a))**n,1/n);let q=1,sx=1,sz=1;
   if(k===0){q=sq(7)*.93;y*=.78}
   if(k===1)q=1+.065*Math.cos(14*a)*(1-y/.13);
   if(k===2){q=1+bumps.reduce((s,[f,u,v])=>s+.009*Math.sin(u*x+v*z+f+y*70),0);y*=1.12}
   if(k===3){q=sq(6)*.9;sx=1.18;sz=.74;y=y*.72+.004*Math.cos(x*110)*(y>.06?1:0)}
   if(k===4){const c=Math.cos(a),s=Math.abs(Math.sin(a));q=.84+.2*s*(1-c*.5)-.24*Math.max(0,-c)**7+.17*Math.max(0,c)**5;y*=.84}
   if(k===5){q=1;y+=y>.03?.005*Math.sin(a*3+y*60):0}
   p.setXYZ(i,x*q*sx,y,z*q*sz);
  }
  geo.computeVertexNormals();return geo;
 }));
 function praline(g,x,y,z,n,s=1){
  const k=n%6,c=[0,1,3,2,1,0,3][n%7],o=group(g,x,y,z,(n*37%17-8)*.02);o.scale.setScalar(s*.65);add(o,pralines[k],m.cocoa[c]);
  if(k===0||k===5)add(o,piping,m.cocoa[c===2?0:2],0,k===0?-.022:0,0);
  if(k===3){for(const t of [-1,1])rounded(o,m.cocoa[2],t*.03,.071,0,.006,.005,.07,.002)}
  if(k===1){const leaf=rounded(o,m.polished,.006,.097,.004,.018,.002,.015,.0008);leaf.rotation.y=n}
 }
 function pile(g,y,r,layers,seed,s=.8){
  const size=.103*s;
  for(let j=0;j<layers;j++){const R=r*(1-.3*j),n=R<size*.7?1:Math.floor(2*Math.PI*R/size);for(let i=0;i<n;i++){const a=i/n*6.283+j*.6;praline(g,n===1?0:R*Math.cos(a),y+j*.054*s,n===1?0:R*Math.sin(a),i*3+j*5+seed,s)}}
 }
 function pralineBox(row,x,z,cols,rows,{mat=m.wine,ry=0,seed=0,tilt=.42,lid=true}={}){
  const p=.115,w=cols*p+.05,d=rows*p+.05,g=place(row,x,z,ry,w,d),t=group(g,0,.045+Math.sin(tilt)*d/2,0);t.rotation.x=tilt;
  rounded(t,mat,0,0,0,w,.05,d,.008);block(t,m.brass,0,.026,0,w-.03,.003,d-.03);
  for(const s of [-1,1]){rounded(t,mat,s*(w/2-.007),.045,0,.014,.085,d,.004);rounded(t,mat,0,.045,s*(d/2-.007),w,.085,.014,.004)}
  for(let i=1;i<cols;i++)block(t,m.paper,(i-cols/2)*p,.05,0,.003,.045,d-.03);
  for(let j=1;j<rows;j++)block(t,m.paper,0,.05,(j-rows/2)*p,w-.03,.045,.003);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)praline(t,(i-(cols-1)/2)*p,.028,(j-(rows-1)/2)*p,i*2+j*3+seed,.86);
  // Easel foot supporting the raised back edge.
  if(tilt>.1){rounded(g,mat,0,Math.sin(tilt)*d*.42,-d*.36,w*.7,Math.sin(tilt)*d*.84,.02,.004)}
  if(lid){const l=rounded(g,mat,0,.12+d*.3,-d/2*Math.cos(tilt)-.03,w,.24,.022,.006);l.rotation.x=-.08;label(g,'E L O R A',0,.19+d*.3,-d/2*Math.cos(tilt)-.0215,Math.min(.36,w*.6),mat===m.wine?'light':'gold').rotation.x=-.08}
 }
 function bar(row,x,z,h,flavour,{sleeve=m.paper,ry=0}={}){
  const g=place(row,x,z,ry,.25,.12),b=group(g,0,0,.02),w=.225;b.rotation.x=-.15;
  rounded(b,m.brass,0,h/2,-.004,w-.004,h-.008,.014,.003);
  const cells=5,ch=h*.5/cells;
  rounded(b,m.cocoa[flavour],0,h*.7,.008,w-.022,h*.54,.014,.004);
  for(let i=0;i<3;i++)for(let j=0;j<cells;j++)rounded(b,m.cocoa[flavour],(i-1)*(w-.03)/3,h*.47+(j)*ch,.017,(w-.03)/3-.006,ch-.006,.012,.005);
  rounded(b,sleeve,0,h*.215,.004,w,h*.43,.044,.004);block(b,m.brass,0,h*.395,.0265,w,.004,.001);
  label(b,'E L O R A',0,h*.25,.0275,w*.8,sleeve===m.wine?'light':'gold');label(b,['noir 72%','au lait','blanc','praliné'][flavour],0,h*.15,.0275,w*.6,sleeve===m.wine?'light':'gold',true);
 }
 function cloche(row,x,z,seed=0){
  const g=place(row,x,z,0,.55,.5);
  turned(g,m.brass,[[0,0],[.12,0],[.122,.012],[.05,.03],[.022,.07],[.022,.12],[.06,.146],[.235,.156],[.245,.166],[.24,.176],[0,.174]],{bevel:.006,seg:64});
  pile(g,.176,.155,4,seed,1);
  turned(g,m.glass,[[.222,.178],[.226,.184],[.222,.36],[.205,.44],[.16,.505],[.09,.543],[0,.553]],{bevel:.025,seg:64});
  turned(g,m.brass,[[0,.55],[.014,.552],[.01,.568],[.024,.588],[.014,.61],[0,.614]],{bevel:.004});
 }
 function canister(row,x,z,r,h,{clear=false,mat=m.wine,seed=0}={}){
  const g=place(row,x,z,0,r*2,r*2);
  turned(g,clear?m.glass:mat,[[0,0],[r-.004,0],[r,.008],[r,h-.05],[0,h-.05]],{seg:56});
  turned(g,m.brass,[[0,h-.055],[r+.004,h-.055],[r+.004,h-.012],[r-.006,h],[0,h]],{seg:56,bevel:.005});
  if(clear)for(let j=0;j<Math.floor((h-.07)/.052);j++){const R=r-.05,n=Math.floor(2*Math.PI*R/.088);for(let i=0;i<n;i++){const a=(i+j*.5)/n*6.283;praline(g,R*Math.cos(a),.006+j*.05,R*Math.sin(a),i*3+j*2+seed,.82)}}
  else{turned(g,m.brass,[[r-.001,.03],[r+.0015,.03],[r+.0015,.036],[r-.001,.036]],{bevel:0});wrapLabel(g,'E L O R A',h*.46,r+.0015,r*1.5,'light')}
 }
 function bonbonBag(row,x,z,silk,seed=0){
  const g=place(row,x,z,0,.3,.28);
  add(g,once('film',()=>{
   const geo=new T.LatheGeometry([[0,.002],[.11,.004],[.142,.04],[.146,.15],[.12,.24],[.05,.325],[.036,.345],[.05,.365],[.115,.46]].map(p=>new T.Vector2(...p)),96),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),y=p.getY(i),k=1+(.03+.16*Math.max(0,y-.2))*Math.sin(13*a+y*9)+.03*Math.cos(7*a);p.setXYZ(i,p.getX(i)*k,y+(y>.4?.02*Math.sin(a*6):0),p.getZ(i)*k)}
   geo.computeVertexNormals();return geo;
  }),m.film);
  pile(g,.008,.088,4,seed,.8);bow(g,0,.345,.03,.46,silk);
 }

 /* ---------- display furniture ---------- */
 // Plinth; returns a group whose floor is the top of the plinth.
 function riser(row,x,z,w,h,d,mat=m.marble){const g=place(row,x,z,0,w,d);rounded(g,mat,0,h/2,0,w,h,d,.008);return group(g,0,h,0)}

 return {rose,leafGeo,hydrangeaHead,m,box,hatBox,openBox,bag,frame,mug,card,envelope,keepsake,notebook,keyTag,pendantStand,teddy,roseVase,hydrangeaVase,flowerBox,wrappedBouquet,
  tray,perfume,carton,diffuser,jarCandle,ceramicCandle,taper,trinket,roseCloche,pralineBox,bar,cloche,canister,bonbonBag,praline,riser};
}


