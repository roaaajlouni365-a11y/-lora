import * as T from '/Share/vendor/three-0.160.0.module.js';

// Custom signmaker's outlines, in units of one cap height.
export function letterforms(){
 const e=new T.Shape(),l=new T.Shape(),o=new T.Shape(),r=new T.Shape(),a=new T.Shape();
 for(const glyph of [e,l]){
  glyph.moveTo(0,0).lineTo(.755,0).lineTo(.834,.246).lineTo(.804,.246)
   .bezierCurveTo(.718,.053,.657,.046,.377,.046)
   .quadraticCurveTo(.251,.046,.251,.12);
  if(glyph===e)glyph.lineTo(.251,.49).lineTo(.478,.49)
   .bezierCurveTo(.57,.49,.591,.447,.602,.35).lineTo(.628,.35).lineTo(.628,.68).lineTo(.602,.68)
   .quadraticCurveTo(.59,.54,.48,.54).lineTo(.251,.54).lineTo(.251,.952).lineTo(.55,.952)
   .quadraticCurveTo(.697,.952,.719,.776).lineTo(.746,.776).lineTo(.735,1);
  else glyph.lineTo(.251,.87).quadraticCurveTo(.251,.974,.401,.974).lineTo(.401,1);
  glyph.lineTo(0,1).lineTo(0,.974).quadraticCurveTo(.134,.971,.134,.872).lineTo(.134,.13)
   .quadraticCurveTo(.134,.026,0,.026).closePath();
 }
 o.absellipse(.476,.5,.476,.517,0,Math.PI*2,false);
 const oval=new T.Path();oval.absellipse(.476,.5,.344,.468,0,Math.PI*2,true);o.holes.push(oval);
 r.moveTo(0,0).lineTo(.4,0).lineTo(.4,.026).quadraticCurveTo(.252,.028,.252,.125).lineTo(.252,.46)
  .lineTo(.38,.46).lineTo(.736,0).lineTo(.976,0).lineTo(.976,.025)
  .bezierCurveTo(.84,.032,.799,.086,.514,.478).bezierCurveTo(.92,.559,.878,1,.431,1)
  .lineTo(0,1).lineTo(0,.974).quadraticCurveTo(.134,.97,.134,.87).lineTo(.134,.13)
  .quadraticCurveTo(.134,.026,0,.026).closePath();
 const counter=new T.Path();counter.moveTo(.252,.51).lineTo(.252,.94)
  .bezierCurveTo(.74,1.05,.8,.486,.252,.51);r.holes.push(counter);
 a.moveTo(0,0).lineTo(.325,0).lineTo(.325,.026).quadraticCurveTo(.17,.03,.227,.173)
  .lineTo(.303,.355).lineTo(.742,.355).lineTo(.831,.139).quadraticCurveTo(.876,.026,.735,.026)
  .lineTo(.735,0).lineTo(1.13,0).lineTo(1.13,.026).quadraticCurveTo(1.015,.03,.958,.151)
  .lineTo(.569,1.019).lineTo(.546,1.019).lineTo(.145,.133).quadraticCurveTo(.098,.026,0,.026).closePath();
 const cut=new T.Path();cut.moveTo(.326,.41).lineTo(.719,.41).lineTo(.525,.86).closePath();a.holes.push(cut);
 return [e,l,o,r,a];
}

// Poly Haven, Potsdamer Platz by Greg Zaal, CC0. Linear RGBE, south row first.
async function daylight(){
 const response=await fetch('/experience/potsdamer-512.rgbe.bin');
 if(!response.ok)throw Error('Daylight map unavailable');
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes.length!==512*256*4)throw Error('Invalid daylight map');
 const pixels=new Uint16Array(bytes.length);
 for(let i=0;i<bytes.length;i+=4){
  const scale=2**(bytes[i+3]-128)/255;
  const luminance=.213*bytes[i]+.715*bytes[i+1]+.072*bytes[i+2];
  for(let c=0;c<3;c++)pixels[i+c]=T.DataUtils.toHalfFloat((.84*luminance+.16*bytes[i+c])*scale);
  pixels[i+3]=15360;
 }
 const tex=new T.DataTexture(pixels,512,256,T.RGBAFormat,T.HalfFloatType);
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
 return tex;
}

// Materials that mirror the street rather than the salon.
let sky;
export function skyLit(materials){
 sky??=daylight();
 return sky.then(env=>{for(const mat of materials){mat.envMap=env;mat.needsUpdate=true}}).catch(e=>console.warn('Using boutique reflection probe',e));
}

export function mountSign(scene,stone,refresh){
 const sign=new T.Group();sign.position.set(0,4.284,14.298);scene.add(sign);
 const grain=new Uint8Array(256*128);
 for(let i=0;i<grain.length;i++)grain[i]=205+Math.floor(22*Math.sin(i*.00136)+26*Math.sin(i*132.12));
 const brush=new T.DataTexture(grain,256,128,T.RedFormat);
 brush.wrapS=brush.wrapT=T.RepeatWrapping;brush.repeat.set(4,6);brush.needsUpdate=true;
 const face=new T.MeshPhysicalMaterial({color:0xc58e46,metalness:.94,roughness:.42,roughnessMap:brush,clearcoat:.18,clearcoatRoughness:.19,envMapIntensity:2.68});
 const edge=face.clone();edge.color.set(0xb07c39);edge.roughness=.23;edge.envMapIntensity=1.84;
 stone.envMapIntensity=.3;
 skyLit([face,edge,stone]).then(refresh);
 function mount(geometry,material,x,y,z){
  const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;sign.add(mesh);return mesh;
 }
 function cast(shape,depth,bevel){
  return new T.ExtrudeGeometry(shape,{depth,curveSegments:28,bevelSegments:4,bevelThickness:bevel,bevelSize:bevel,bevelEnabled:true});
 }
 const cap=.451,gaps=[.208,.18,.212,.117,0],widths=[.834,.834,.952,.976,1.13];
 let x=-(widths.reduce((s,w)=>s+w*cap,0)+gaps.reduce((s,w)=>s+w,0))/2;
 letterforms().forEach((path,i)=>{
  const geo=cast(path,.097,.010);
  geo.scale(cap,cap,cap);
  const normals=geo.attributes.normal,positions=geo.attributes.position;
  for(let j=0;j<normals.count;j++){
   if(normals.getZ(j)<.999)continue;
   const u=positions.getX(j),v=positions.getY(j);
   const dir=new T.Vector3(.046*Math.sin(u*17),.118+.067*Math.cos(v*12+u*4),1).normalize();
   normals.setXYZ(j,dir.x,dir.y,dir.z);
  }
  const letter=mount(geo,[face,edge],x,0,0);
  letter.name='ELORA'[i];x+=widths[i]*cap+gaps[i];
 });
 // Solid swept bands with a rolled front lip, tapered at the centre.
 const y=.773;
 for(const s of [-1,1]){
  const loop=new T.Shape();
  loop.moveTo(0,0).bezierCurveTo(.206,.063,.485,.302,.581,.122)
   .bezierCurveTo(.703,-.122,.35,-.087,0,-.016).closePath();
  const hole=new T.Path();
  hole.moveTo(.062,.003).bezierCurveTo(.372,-.025,.624,-.087,.568,.105)
   .bezierCurveTo(.501,.269,.255,.073,.062,.003);
  loop.holes.push(hole);
  const tail=new T.Shape();
  tail.moveTo(.015,-.018).quadraticCurveTo(.272,-.21,.442,-.281).lineTo(.372,-.292)
   .lineTo(.398,-.364).quadraticCurveTo(.192,-.182,.008,-.032).closePath();
  for(const shape of [loop,tail]){
   const geo=cast(shape,.049,.004),pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getY(i);
    pos.setY(i,v*.795);pos.setZ(i,pos.getZ(i)+.023*Math.sin(u*5.5)+(shape===loop?-.126*v:.18*v*u));
   }
   geo.computeVertexNormals();mount(geo,[face,edge],0,y,.013).scale.x=s;
  }
 }
 const boss=new T.LatheGeometry([[0,0],[.053,0],[.062,.009],[.062,.068],[.057,.081],[.048,.087],[.026,.091],[0,.092]].map(([x,z])=>new T.Vector2(x,z)),64);
 mount(boss,face,0,y,.008).rotation.x=Math.PI/2;
}

// Warm ivory limestone. A second, rotated sample of the same scan hides the tiling, and
// broad mineral drift runs across whole blocks. `courses` adds the ashlar joints of a wall.
export function limestone(material,courses){
 material.color.set(0xf4ece4);
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=vMapUv,q=mat2(.8,-.6,.6,.8)*p*1.73+.37;
   vec3 stoneA=texture2D(map,p).rgb,stoneB=texture2D(map,q).rgb;
   vec3 drift=texture2D(map,p*.093+.21,3.).rgb;
   diffuseColor.rgb*=mix(stoneA,stoneB,.42)*(.74+.42*drift.r);
   ${courses?`
   vec2 wall=p*3.71;float row=floor((wall.y-.2)/.86);
   vec2 cell=vec2(wall.x+mod(row,2.)*.93+.31,wall.y-.2);
   vec2 gap=vec2(abs(fract(cell.x/1.86+.5)-.5)*1.86,abs(fract(cell.y/.86+.5)-.5)*.86);
   float px=fwidth(wall.y)+fwidth(wall.x)*.5;
   float joint=1.-smoothstep(.0035,.0045+px,min(gap.x,gap.y));
   float block=fract(sin(dot(vec2(floor(cell.x/1.86),row),vec2(12.99,78.23)))*43758.5);
   diffuseColor.rgb*=(.965+.06*block)*(1.-.34*joint*min(1.,.009/px));`:''}
  `).replace('#include <opaque_fragment>',`
   // Neutral bounce light in the undercuts of the mouldings.
   float depth=dot(outgoingLight,vec3(.3,.59,.11));
   outgoingLight=mix(outgoingLight,depth*vec3(1.12,.98,.86)+vec3(.012,.01,.008),.75*(1.-smoothstep(.08,.5,depth)));
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>'limestone'+!!courses;
}

// A rounded stone block, with a planar core and quarter-circle arrises.
export function ashlar(w,h,d){
 const geo=new T.BoxGeometry(w,h,d,7,7,7),{position:p,normal:n}=geo.attributes;
 const r=Math.min(.014,w*.2,h*.2,d*.2),half=new T.Vector3(w/2,h/2,d/2);
 const v=new T.Vector3(),normal=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).divide(half);
  normal.set(Math.sign(v.x)*Math.max(0,Math.abs(v.x)-.143),Math.sign(v.y)*Math.max(0,Math.abs(v.y)-.143),Math.sign(v.z)*Math.max(0,Math.abs(v.z)-.143)).normalize();
  p.setXYZ(i,Math.sign(v.x)*(half.x-r)+normal.x*r,Math.sign(v.y)*(half.y-r)+normal.y*r,Math.sign(v.z)*(half.z-r)+normal.z*r);
  n.setXYZ(i,normal.x,normal.y,normal.z);
 }
 return geo;
}



