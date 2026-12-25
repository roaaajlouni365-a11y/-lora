import * as T from '/Share/vendor/three-0.160.0.module.js';

// Shared palette, materials, geometry builders and batching for the boutique shelving.
export const palette={ivory:0xf3e8d7,cream:0xdcc8ac,walnut:0x604333,burgundy:0x713c3a,gold:0xb99a60,rose:0xcfa39b};
// Shelf heights are shared with the lighting below, so both always agree.
export const WALL_X=6.7,LEVELS=[1,2.25,3.5],SHELF_DEPTH=1.07;

export function createKit({walnut,marble}){
 const V2=(x,y)=>new T.Vector2(x,y),V3=(x,y,z)=>new T.Vector3(x,y,z);

 // Deterministic noise: the shop is dressed identically on every visit.
 function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
 function dataMap(size,value,repeat){
  const data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=(y*size+x)*4,v=Math.max(0,Math.min(255,value(x,y)*255));data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
  }
  const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.repeat.set(repeat,repeat);t.needsUpdate=true;return t;
 }
 const rnd=random(715);
 const paperGrain=dataMap(128,()=>.35+.65*rnd(),5);
 const weave=dataMap(64,(x,y)=>{const over=(x>>2)+(y>>2)&1;return .35+.5*Math.abs(Math.sin((over?x:y)*Math.PI/4))+.15*rnd()},9);
 const brushed=(()=>{const rows=Array.from({length:128},()=>rnd());return dataMap(128,(x,y)=>.8+.14*rows[y]+.06*rnd(),3)})();

 const std=(color,roughness,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra});
 const phys=(color,roughness,extra={})=>new T.MeshPhysicalMaterial({color,roughness,...extra});
 const board=(color,roughness=.72)=>std(color,roughness,{bumpMap:paperGrain,bumpScale:.35});
 const satin=color=>phys(color,.4,{sheen:.9,sheenRoughness:.35,sheenColor:new T.Color(color).lerp(new T.Color(0xffffff),.55),side:T.DoubleSide});
 const m={
  brass:std(0xb7a17a,.36,{metalness:.82,roughnessMap:brushed}),
  polished:std(0xc8b48c,.2,{metalness:.9}),
  ivory:board(palette.ivory),paper:board(0xfbf3e8),cream:board(palette.cream),
  wine:board(0x64403e,.68),plaque:board(0x4f3230,.66),blush:board(0xd9b6ab),
  kraft:board(0xc3a27e,.85),shadowgap:std(0x3a211b,.9),
  linen:std(0xe9dcc6,.92,{bumpMap:weave,bumpScale:1.1}),velvet:phys(0x54302f,.88,{sheen:1,sheenRoughness:.4,sheenColor:0xb06a63}),
  leather:std(0x5c3a36,.52,{bumpMap:paperGrain,bumpScale:1.2}),
  ceramic:phys(0xf5ede0,.3,{clearcoat:.55,clearcoatRoughness:.22}),ceramicWine:phys(0x613d3b,.32,{clearcoat:.5,clearcoatRoughness:.25}),
  ceramicInside:std(0xe7dccb,.5,{side:T.DoubleSide}),
  wax:phys(0xf7ead4,.58,{sheen:.4,sheenColor:0xffe2b6,emissive:0x5a3a1c,emissiveIntensity:.22}),
  wick:std(0x2b1d17,.95),reed:std(0xb48d62,.88),
  silkRose:satin(0xc39089),silkWine:satin(0x6c4140),silkGold:satin(0xd6b78c),silkIvory:satin(0xf0e2cd),
  stem:std(0x66704a,.75),leaf:std(0x6f7a58,.7,{side:T.DoubleSide}),
  petal:[0xf3e6d4,0xe9c6bb,0xf0dac8,0xd3a096].map(c=>phys(c,.72,{side:T.DoubleSide,vertexColors:true,emissive:c,emissiveIntensity:.2})),
  hydrangea:[0xeaddca,0xdcbcb2].map(c=>std(c,.85,{side:T.DoubleSide,vertexColors:true,emissive:c,emissiveIntensity:.26})),
  cocoa:[[0x2c130c,.36],[0x6f3a22,.4],[0xf0d5ab,.46],[0x4a2013,.38]].map(([c,r])=>phys(c,r,{clearcoat:.14,clearcoatRoughness:.35,bumpMap:paperGrain,bumpScale:.3})),
  plush:std(0xffffff,1,{side:T.DoubleSide,vertexColors:true}),
  glass:phys(0xf5f7f6,.06,{transparent:true,opacity:.1,depthWrite:false,clearcoat:1,envMapIntensity:1.4,side:T.DoubleSide}),
  amberGlass:phys(0x74452a,.08,{transparent:true,opacity:.6,depthWrite:false,clearcoat:1,envMapIntensity:2.2,side:T.DoubleSide}),
  film:phys(0xf7f4ee,.14,{transparent:true,opacity:.12,depthWrite:false,envMapIntensity:2.2,side:T.DoubleSide}),
  led:new T.MeshBasicMaterial({color:0xfff1dc,toneMapped:false}),
  flame:new T.MeshBasicMaterial({color:0xffd79a,toneMapped:false}),
  liquid:[0xc4905a,0xe0bba4,0xe9d6b0,0x845049].map(c=>phys(c,.07,{transparent:true,opacity:.8,clearcoat:1,emissive:c,emissiveIntensity:.16,envMapIntensity:1.5}))
 };
 for(const g of [m.glass,m.amberGlass,m.film])g.userData.rim=true;
 const timber=walnut.clone();timber.color.set(0xd9e0c6);timber.emissive.set(palette.walnut).multiplyScalar(.34);timber.envMapIntensity=.5;
 m.timber=timber;m.marble=marble.clone();m.marble.color.set(0xfff6ef);

 // The LED strips and the ceiling wash run the full length of both walls, so they are
 // evaluated as line lights in the shader instead of one point light per bay.
 const lineLights=`
  #include <lights_fragment_begin>
  {
   vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);
   float side=sign(wp.x),depth=${WALL_X.toFixed(1)}-abs(wp.x);
   float roof=wp.y<${(LEVELS[1]-.03).toFixed(3)}?${(LEVELS[1]-.05).toFixed(3)}:${(LEVELS[2]-.05).toFixed(3)};
   bool bay=wp.y>${(LEVELS[0]-.01).toFixed(3)}&&wp.y<roof+.02&&depth<1.12;
   vec3 warm=vec3(1.,.895,.775);
   IncidentLight strip;strip.visible=true;
   if(bay){
    for(int i=0;i<2;i++){
     float at=i==0?.93:.07;
     vec3 d=vec3(side*(depth-at),roof-wp.y,0.);
     float r=length(d);
     strip.direction=normalize((viewMatrix*vec4(d,0.)).xyz);
     strip.color=warm*(i==0?1.3:.6)/(r+.3);
     RE_Direct(strip,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
    }
   }
   vec3 w=vec3(side*(depth-3.1),5.55-wp.y,0.);
   float shade=1.;
   if(bay){
    float edge=wp.y+(${SHELF_DEPTH}-depth)/max(.1,3.1-depth)*(5.55-wp.y);
    shade=1.-.72*smoothstep(roof-.1,roof+.22,edge);
   }
   strip.direction=normalize((viewMatrix*vec4(w,0.)).xyz);
   strip.color=warm*2.15*shade;
   RE_Direct(strip,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
   irradiance=mix(irradiance,vec3(dot(irradiance,vec3(.3,.59,.11))),.55);
   if(bay)irradiance*=mix(.5,1.,smoothstep(0.,.95,depth));
  }`;
 // Grazing highlights stand in for refraction on curved glass and folded film.
 const rimLight=`
  float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6);
  float glint=pow(max(0.,dot(normal,normalize(vec3(-.54,.16,.83)))),165.);
  diffuseColor.a=pow(min(.9,diffuseColor.a+.3*rim+.4*glint),1.45);
  outgoingLight+=vec3(1.,.95,.88)*(rim*.2+glint*1.3);
  #include <opaque_fragment>`;
 const lit=new WeakSet();
 function illuminate(mat){
  if(lit.has(mat)||mat.isMeshBasicMaterial)return;lit.add(mat);
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lineLights);
   if(mat.userData.rim)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',rimLight);
  };
  mat.customProgramCacheKey=()=>'boutique-lines'+(mat.userData.rim?'-rim':'');
 }

 const cache=new Map();
 const once=(key,make)=>{if(!cache.has(key))cache.set(key,make());return cache.get(key)};
 function add(parent,geo,mat,x=0,y=0,z=0){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);parent.add(o);return o}
 function group(parent,x=0,y=0,z=0,ry=0){const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;parent.add(o);return o}
 const cube=new T.BoxGeometry();
 function block(g,mat,x,y,z,w,h,d){const o=add(g,cube,mat,x,y,z);o.scale.set(w,h,d);return o}
 // A box with truly rounded edges and metre-based UVs. y is the centre.
 function rounded(g,mat,x,y,z,w,h,d,r=.01){
  const geo=once(`box${[w,h,d,r].map(v=>v.toFixed(3))}`,()=>{
   const b=new T.BoxGeometry(1,1,1,5,5,5),p=b.attributes.position,n=b.attributes.normal,uv=b.attributes.uv;
   const half=[w/2,h/2,d/2],core=V3(),dir=V3();
   for(let i=0;i<p.count;i++){
    const c=[p.getX(i),p.getY(i),p.getZ(i)],q=c.map(v=>Math.max(0,(Math.abs(v)-.1)/.4)),s=c.map(Math.sign);
    core.set(...s.map((v,k)=>v*(half[k]-r)));dir.set(...s.map((v,k)=>v*q[k]));
    const face=Math.abs(n.getX(i))>.5?0:Math.abs(n.getY(i))>.5?1:2;
    dir.normalize();const v=core.addScaledVector(dir,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,dir.x,dir.y,dir.z);
    uv.setXY(i,face===0?v.z:v.x,face===1?v.z:v.y);
   }
   return b;
  });
  return add(g,geo,mat,x,y,z);
 }
 // Lathe with small bevels at every profile corner, so rims stay crisp.
 function turned(g,mat,profile,{y=0,seg=48,bevel=.004,flute=0,lobes=20}={}){
  const geo=once('turn'+JSON.stringify([profile,seg,bevel,flute,lobes]),()=>{
   const pts=[];
   profile.forEach(([a,b],i)=>{
    const prev=profile[i-1],next=profile[i+1];
    if(!bevel||!prev||!next){pts.push(V2(a,b));return}
    for(const o of [prev,next]){const l=Math.hypot(o[0]-a,o[1]-b),k=Math.min(bevel,l/3)/(l||1);pts.push(V2(a+(o[0]-a)*k,b+(o[1]-b)*k))}
   });
   const l=new T.LatheGeometry(pts,seg);
   if(flute){
    const p=l.attributes.position;
    for(let i=0;i<p.count;i++){const k=1+flute*Math.cos(lobes*Math.atan2(p.getX(i),p.getZ(i)));p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k)}
    l.computeVertexNormals();
   }
   return l;
  });
  return add(g,geo,mat,0,y,0);
 }
 const drum=(g,mat,x,y,z,r,h,seg=40)=>{const o=turned(g,mat,[[0,0],[r,0],[r,h],[0,h]],{seg,bevel:Math.min(.004,h/4)});o.position.set(x,y,z);return o};
 function tube(g,mat,points,r,seg=20,sides=7){
  const geo=once('tube'+JSON.stringify([points,r,seg,sides]),()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V3(...p))),seg,r,sides));
  return add(g,geo,mat);
 }

 function canvasMap(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
 }
 // Foil lettering. Each wording and colour is one texture, whatever number of products use it.
 const foil={gold:'#b98d4c',light:'#f1d6a2',wine:'#713c3a',ivory:'#f8ecd9'};
 function print(text,color,script){
  return once('print'+text+color+script,()=>new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.45,metalness:.15,
   polygonOffset:true,polygonOffsetFactor:-2,map:canvasMap(512,96,(c,w,h)=>{
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=foil[color];
    c.font=script?'italic 64px Georgia':'58px Georgia';c.fillText(text,w/2,h/2,w-16);
   })}));
 }
 function label(g,text,x,y,z,w,color='gold',script=false){const o=add(g,once('labelplane',()=>new T.PlaneGeometry(1,.1875)),print(text,color,script),x,y,z);o.scale.setScalar(w);return o}
 // The same lettering wrapped around a cylinder.
 function wrapLabel(g,text,y,r,w,color='gold',script=false){
  const geo=once('curve'+[r,w],()=>new T.CylinderGeometry(r,r,w*.1875,24,1,true,-w/r/2,w/r));return add(g,geo,print(text,color,script),0,y,0);
 }

 // Contact shadow.
 const shadowMat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,opacity:.62,color:0x2b160e,polygonOffset:true,polygonOffsetFactor:-1,
  alphaMap:(()=>{const t=canvasMap(128,128,c=>{const f=c.createRadialGradient(64,64,8,64,64,64);f.addColorStop(0,'#fff');f.addColorStop(.5,'#aaa');f.addColorStop(.8,'#2c2c2c');f.addColorStop(1,'#000');c.fillStyle=f;c.fillRect(0,0,128,128)});return t})()});
 const shadowGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 function shadow(g,w,d,x=0,z=0){const o=add(g,shadowGeo,shadowMat,x,.0025,z);o.scale.set(w,1,d);return o}

 // Collapse a dressed bay: repeated heavy shapes become instances, the rest merges per material.
 function bake(root){
  root.updateMatrixWorld(true);const inverse=root.matrixWorld.clone().invert(),byMat=new Map();
  root.traverse(o=>{
   if(!o.isMesh)return;illuminate(o.material);
   const shapes=byMat.get(o.material)??byMat.set(o.material,new Map()).get(o.material);
   (shapes.get(o.geometry)??shapes.set(o.geometry,[]).get(o.geometry)).push(inverse.clone().multiply(o.matrixWorld));
  });
  root.clear();
  for(const [mat,shapes] of byMat){
   const parts=[];let verts=0,count=0;
   for(const [geo,at] of shapes){
    const n=geo.attributes.position.count;
    if(at.length>3&&n*at.length>1500){
     const inst=new T.InstancedMesh(geo,mat,at.length);at.forEach((x,i)=>inst.setMatrixAt(i,x));root.add(inst);
    }else for(const x of at){parts.push([geo,x]);verts+=n;count+=geo.index?geo.index.count:n}
   }
   if(!parts.length)continue;
   const pos=new Float32Array(verts*3),nor=new Float32Array(verts*3),uvs=new Float32Array(verts*2),index=new Uint32Array(count);
   const col=mat.vertexColors?new Float32Array(verts*3).fill(1):null,v=V3(),nm=new T.Matrix3();let at=0,k=0;
   for(const [geo,x] of parts){
    const {position:p,normal:n,uv,color}=geo.attributes;nm.getNormalMatrix(x);
    for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(x).toArray(pos,(at+i)*3);
     v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(nor,(at+i)*3);
     if(uv){uvs[(at+i)*2]=uv.getX(i);uvs[(at+i)*2+1]=uv.getY(i)}
     if(col&&color){col[(at+i)*3]=color.getX(i);col[(at+i)*3+1]=color.getY(i);col[(at+i)*3+2]=color.getZ(i)}
    }
    if(geo.index)for(let i=0;i<geo.index.count;i++)index[k++]=geo.index.getX(i)+at;
    else for(let i=0;i<p.count;i++)index[k++]=at+i;
    at+=p.count;
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(uvs,2));
   if(col)g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(index,1));
   const mesh=new T.Mesh(g,mat);root.add(mesh);
  }
 }
 return {T,V3,m,random,once,add,group,block,rounded,turned,drum,tube,canvasMap,label,wrapLabel,shadow,bake};
}
