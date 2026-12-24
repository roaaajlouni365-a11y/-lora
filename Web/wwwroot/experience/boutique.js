import {furnish,marbleAisle} from './interior.js?v=6';
import {mountSign,skyLit,limestone,ashlar} from './facade.js?v=display2';
import {createWindows} from './window-display.js?v=4';
import {createAtelier,GIFT} from './atelier.js?v=gift8';
import {collections} from './collections.js?v=salon3';
import * as T from '/Share/vendor/three-0.160.0.module.js';
window.eloraTourStarted=true;
const assetsReady=new Promise(done=>{T.DefaultLoadingManager.onLoad=done});
const stage=document.querySelector('.stage'), host=document.querySelector('#scene');
// In the homepage hero the parent owns scrolling, including touch and keyboard input.
const hero=window.frameElement?.closest('#boutique-hero');
const viewport=hero?window.parent:window;
const journey=document.querySelector('#journey');
function scrollRange(){
 if(!hero)return {start:0,length:Math.max(1,journey.offsetHeight-innerHeight)};
 return {start:viewport.scrollY+hero.getBoundingClientRect().top,length:Math.max(1,hero.offsetHeight-innerHeight)};
}
if(hero){
 document.documentElement.classList.add('home-tour');
 const gallery=hero.ownerDocument.getElementById('homeExploreGallery');
 const header=hero.ownerDocument.querySelector('header.navbar');
 const fit=()=>stage.style.setProperty('--nav-height',(header?.getBoundingClientRect().bottom||80)+'px');
 fit();
 if(header)new ResizeObserver(fit).observe(header);
 for(const link of document.querySelectorAll('[data-exit]')){
  link.href='/Customer/customer-home#homeExploreGallery';
  link.target='_parent';
  link.addEventListener('click',event=>{
   event.preventDefault();
   gallery.setAttribute('tabindex','-1');
   gallery.focus({preventScroll:true});
   gallery.scrollIntoView({behavior:'instant'});
  });
 }
}
const fallback=()=>stage.classList.add('is-fallback');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let p=0, renderer, scene, camera, update=()=>{};
const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
try{

renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;host.append(renderer.domElement);
// Only the glass refraction pass asks for this size; at half resolution it costs a quarter.
renderer.getDrawingBufferSize=v=>v.set(renderer.domElement.width/2,renderer.domElement.height/2).floor().max(new T.Vector2(1,1));
scene=new T.Scene();scene.background=new T.Color(0x73503b);scene.fog=new T.FogExp2(0x73503b,.009);
camera=new T.PerspectiveCamera(48,1,.05,65);
const cream=0xe8cfc0, rose=0xc58d91, wine=0x80514f, gold=0xd4af70, wood=0x573022, green=0x536044;
const mats=new Map();
function mat(c,metal=0){let k=c+':'+metal;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:metal?.26:.65,metalness:metal}));return mats.get(k)}
function mesh(g,c,x,y,z,parent=scene,metal=0){let m=new T.Mesh(g,mat(c,metal));parent.add(m);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
function box(c,x,y,z,a,b,d,parent=scene,metal=0){return mesh(new T.BoxGeometry(a,b,d),c,x,y,z,parent,metal)}
function ball(c,x,y,z,a,b,d,parent=scene){let m=mesh(new T.SphereGeometry(1,12,9),c,x,y,z,parent);m.scale.set(a,b,d);return m}
function cyl(c,x,y,z,a,b,h,parent=scene,metal=0){return mesh(new T.CylinderGeometry(a,b,h,24),c,x,y,z,parent,metal)}
function group(parent=scene){let g=new T.Group();parent.add(g);return g}
box(cream,-7,3,0,.25,6,34);box(cream,7,3,0,.25,6,34);box(cream,0,6,-1,14,.2,30);const backWall=box(0xa87572,0,3,-16,14,6,.3);
function sign(text,x,y,z,w,h,yaw=0,parent=scene,color='#ffe3ad'){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192;
 const pen=canvas.getContext('2d');pen.font='114px Georgia';pen.textAlign='center';pen.fillStyle=color;if(y>4.3){pen.shadowColor='#fff3bb';pen.shadowBlur=18;}pen.fillText(text,512,137,980);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
 panel.position.set(x,y,z);panel.rotation.y=yaw;parent.add(panel);return panel;
}
// Each bloom shares one indexed mesh of curled petals in a spiral.
const petals=[],faces=[];
for(let k=0;k<27;k++){
 const phase=k*2.39996,ring=(k+1)/27,start=petals.length/3;
 for(let i=0;i<=5;i++)for(let j=0;j<=8;j++){
 const u=j/4-1,v=i/5,angle=phase+u*(.36+.55*v);
 const radius=.035+ring*.44+v*v*(.09+.51*ring)-.14*u*u*v;
 petals.push(radius*Math.cos(angle),v*(1.12-.48*ring-.22*u*u)+.04*Math.sin(4*u+k)*v,radius*Math.sin(angle));
 const q=start+i*9+j;if(i*j)faces.push(q-10,q-1,q,q-10,q,q-9);
 }
}
const bloom=new T.BufferGeometry();bloom.setAttribute('position',new T.Float32BufferAttribute(petals,3));bloom.setIndex(faces);bloom.computeVertexNormals();
// Limestone maps are generated for ELORA. Use architectural units for UVs.
const loader=new T.TextureLoader();
function stoneMap(name,prefix='stone'){
 const tex=loader.load('/experience/'+prefix+'-'+name+'.jpg',()=>{rendered=-1;read()});
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
const stoneColour=stoneMap('Diffuse','limestone'),stoneRelief=stoneMap('nor_gl','limestone'),stoneArm=stoneMap('arm','limestone');
stoneColour.colorSpace=T.SRGBColorSpace;
const cut=()=>new T.MeshStandardMaterial({map:stoneColour,normalMap:stoneRelief,normalScale:new T.Vector2(.75,.75),aoMap:stoneArm,roughnessMap:stoneArm,roughness:1});
const sandstone=cut(),coursed=cut();
limestone(sandstone);limestone(coursed,true);
coursed.envMapIntensity=.3;skyLit([coursed]);
function masonry(geometry,x,y,z,material=sandstone){
 const {position:v,normal:n,uv}=geometry.attributes;
 for(let i=0;i<v.count;i++){
 const X=x+v.getX(i),Y=y+v.getY(i),Z=z+v.getZ(i);
 uv.setXY(i,(Math.abs(n.getX(i))>.7?Z:X)/3.71,(Math.abs(n.getY(i))>.7?Z:Y)/3.71);
 }
 const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m;
}
const stone=(x,y,z,w,h,d,material)=>masonry(ashlar(w,h,d),x,y,z,material);
function finish(id,tint,roughness){
 const map=stoneMap('Diffuse',id);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({color:tint,map,normalMap:stoneMap('nor_gl',id),normalScale:new T.Vector2(.35,.35),roughnessMap:stoneMap('Rough',id),roughness});
}
const walnut=finish('wood_table_001',0x995f4b,.76),marble=finish('marble_01',0xe5e2eb,.49);
mats.set(wood+':0',walnut);
const leaf=new T.PlaneGeometry(2,2,6,10);
const verts=leaf.attributes.position;
for(let i=0;i<verts.count;i++){
 const x=verts.getX(i),y=verts.getY(i);
 verts.setXYZ(i,x*(1-y*y),y,.9*Math.abs(x)*(1-y*y)+1.4*y*y);
}
leaf.computeVertexNormals();
for(let i=-8;i<=8;i++)for(let j=0;j<8;j++){
 const slab=masonry(ashlar(1.645,.124,1.555),i*1.65,-.064,14.78+j*1.56);
 slab.castShadow=false;
}
const halo=document.createElement('canvas');halo.width=halo.height=128;
const pen=halo.getContext('2d'),fade=pen.createRadialGradient(64,64,0,64,64,64);
fade.addColorStop(0,'#ffe6b9');fade.addColorStop(.27,'#ffc77166');fade.addColorStop(1,'#ffac4200');
pen.fillStyle=fade;pen.fillRect(0,0,128,128);
const glowMap=new T.CanvasTexture(halo);
function glow(x,y,z,w,h,opacity){
 const m=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
 m.position.set(x,y,z);m.scale.set(w,h,1);scene.add(m);
}
stone(0,10.31,14,34,10,.55,coursed);
for(let i=-6;i<=6;i++)stone(i*2.55,6.28,14.266,2.546,1.38,.046);
stone(0,4.65,14,4.72,1.3,.55);
for(const [y,h,d] of [[4.02,.041,.15],[4.073,.057,.232],[4.12,.028,.17],[5.323,.043,.135],[5.375,.056,.17],[5.46,.109,.233],[5.539,.049,.31],[5.59,.038,.35]]){
 stone(0,y,14.25,y<5?5.15:34,h,d);
}
mountSign(scene,sandstone,()=>{rendered=-1;read()});
for(const side of [-1,1]){
 const X=side*4.5,P=side*2.36;
 stone(side*11.65,2.65,14,10.3,5.3,.55,coursed);
 stone(P,2.65,14,.52,5.3,.72);
 stone(P,2.07,14.38,.41,2.93,.07);
 for(const [y,w,h] of [[.38,.78,.76],[.79,.74,.08],[.87,.62,.06],[3.89,.64,.08],[3.98,.76,.1],[4.07,.82,.06],[5.33,.76,.12],[5.45,.84,.08]]){
 stone(P,y,14.05,w,h,w+.1);
 }
 const arch=new T.Shape();
 arch.moveTo(-2,0);arch.lineTo(-1.39,0);arch.lineTo(-1.39,3.48);
 arch.absarc(0,3.48,1.39,Math.PI,0,true);
 arch.lineTo(1.39,0);arch.lineTo(2,0);arch.lineTo(2,5.3);arch.lineTo(-2,5.3);arch.closePath();
 masonry(new T.ExtrudeGeometry(arch,{depth:.535,bevelEnabled:true,bevelSegments:3,bevelThickness:.006,bevelSize:.006,curveSegments:40}),X,0,13.73,coursed);
 cyl(cream,side*6.71,.36,15,.46,.32,.72).material=sandstone;
}
const {kit,p:products}=collections({scene,walnut,marble});
const windows=createWindows({scene,kit,marble,stone,masonry,limestone:sandstone,glow});
const flutedWood=furnish(scene,kit,products,walnut,marble,backWall,glow);
const reflectFloor=marbleAisle(scene,renderer,marble);
const ambient=new T.HemisphereLight(0xffe2bf,0x9f6d60,1.4);scene.add(ambient);
let sun=new T.DirectionalLight(0xffead8,2.04);sun.position.set(3.1,9,22);sun.target.position.set(0,2,11);scene.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<640?1024:2048);sun.shadow.normalBias=.014;sun.shadow.bias=-.00009;sun.shadow.radius=2;sun.shadow.camera.left=-9;sun.shadow.camera.right=9;sun.shadow.camera.top=9;sun.shadow.camera.bottom=-9;scene.add(sun);
sun.shadow.autoUpdate=false;let settled=false;
for(const [x,z] of [[0,-4.8]]){
 const light=new T.PointLight(0xffd6ac,x===0?12:9,4.6);light.position.set(x,3.14,z);scene.add(light);
}
// A shared local reflection capture keeps polished materials consistent during the dolly.
const probe=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const probeCamera=new T.CubeCamera(.25,44,probe);probeCamera.position.set(0,2.8,10);
probeCamera.update(renderer,scene);scene.environment=probe.texture;
marble.envMapIntensity=.52;walnut.envMapIntensity=.18;
const shadowMap=new T.CanvasTexture(halo);
function contact(x,y,z,width,depth){
 const shade=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({color:0x321b12,map:shadowMap,transparent:true,opacity:.85,depthWrite:false}));
 shade.rotation.x=-Math.PI/2;shade.position.set(x,y,z);scene.add(shade);
}
contact(0,.016,6.34,5.8,5.8);
for(const d of [-1,1]){
 contact(d*2.36,.003,14.99,1.22,1.15);
 for(let i=0;i<25;i++){
 const x=d*(2.5+Math.abs(Math.sin(i*8))*2.8),z=15.42+1.45*Math.cos(i*.85);
 ball(i%2?0xf2adaf:0xffd4c2,x,.008,Math.max(14.78,z),.044,.009,.023).rotation.y=i;
 }
}
const doors=[];
for(let s of [-1,1]){
let d=group();d.position.set(s*2,0,14.15);doors.push(d);
box(gold,0,2,0,.07,4,.09,d,.65);box(gold,-s*2,2,0,.07,4,.09,d,.65);
for(let y of [.08,3.95])box(gold,-s, y,0,2,.09,.09,d,.65);
cyl(gold,-s*1.84,1.62,.14,.032,.032,.91,d,.55);
for(const y of [1.23,2.01])box(gold,-s*1.84,y,.07,.06,.06,.16,d,.45);
let glass=new T.Mesh(new T.PlaneGeometry(1.95,3.8),new T.MeshPhysicalMaterial({color:0xe7bb89,transparent:true,opacity:.19,roughness:.14,metalness:.26,envMapIntensity:1.35,depthWrite:false,side:T.DoubleSide}));d.add(glass);glass.position.set(-s,2,0);
}
const atelier=createAtelier(scene,walnut,marble,smooth,flutedWood);
scene.traverse(o=>{if(o.isLight)o.layers.enableAll()});camera.layers.enable(GIFT);
// Final reveal: the room is drawn to a texture and softened by lens blur, the table stays sharp.
const daylit=new T.Color(0xfff1e6),bounced=new T.Color(0xc0a497);
const room=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const lens=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{room:{value:room.texture},blur:{value:0},aspect:{value:1}},
 vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 at;uniform sampler2D room;uniform float blur,aspect;
 void main(){
  vec3 sum=vec3(0.);float n=0.;
  for(int i=0;i<24;i++){
   float t=float(i)*2.39996,r=sqrt(float(i)/24.);
   vec3 c=textureLod(room,at+vec2(cos(t),sin(t)*aspect)*r*blur*.0085,blur*2.2).rgb;
   float k=1.+min(3.,dot(c,vec3(.33)));sum+=c*k;n+=k;
  }
  gl_FragColor=vec4(sum/n,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
const lensScene=new T.Scene();const pane=new T.Mesh(new T.PlaneGeometry(2,2),lens);pane.frustumCulled=false;lensScene.add(pane);
function shoot(blur){
 if(blur<=0){renderer.render(scene,camera);return}
 const fresh=renderer.shadowMap.needsUpdate,back=scene.background,{width,height}=renderer.domElement;
 if(sun.shadow.needsUpdate)renderer.render(scene,camera);
 room.setSize(width,height);lens.uniforms.blur.value=blur;lens.uniforms.aspect.value=camera.aspect;
 renderer.shadowMap.needsUpdate=false;camera.layers.disable(GIFT);
 renderer.setRenderTarget(room);renderer.render(scene,camera);renderer.setRenderTarget(null);
 renderer.render(lensScene,frontCam);
 renderer.shadowMap.needsUpdate=fresh;camera.layers.set(GIFT);scene.background=null;renderer.autoClear=false;
 renderer.render(scene,camera);
 renderer.autoClear=true;scene.background=back;camera.layers.set(0);camera.layers.enable(GIFT);
}
const tableLights=scene.children.filter(o=>o.isPointLight&&o.position.z<0&&Math.abs(o.position.z+5)<2).map(o=>[o,o.intensity]);
const upAxis=new T.Vector3(0,1,0),pivot=new T.Vector3(0,0,-5);
// Render the out-of-focus foreground in isolation, only on resize.
const foreground=document.createElement('canvas');foreground.className='foreground';host.append(foreground);
const foregroundScene=new T.Scene(),frontCam=new T.OrthographicCamera(-1,1,1,-1,.1,10);
frontCam.position.z=4;foregroundScene.add(new T.HemisphereLight(0xffeddb,0x704635,2.8));
for(const d of [-1,1])for(let i=0;i<52;i++){
 const x=d*(.65+.4*Math.abs(Math.cos(i*5))),y=-1.19+.47*Math.abs(Math.sin(i*5))-.25*(1-Math.abs(x));
 const f=mesh(i%3===0?bloom:leaf,i%3===0?0xf9afa9:0x506030,x,y,i*.01,foregroundScene);
 f.scale.set(.065,.115,.075);f.rotation.set(i%3===0?1.3:.29,.15,Math.sin(i)*.75);f.material.side=T.DoubleSide;
}
function foregroundFrame(w,h){
 foreground.width=Math.round(w*.5);foreground.height=Math.round(h*.5);
 renderer.setClearColor(0,0);renderer.render(foregroundScene,frontCam);
 foreground.getContext('2d').drawImage(renderer.domElement,0,0,foreground.width,foreground.height);
 renderer.shadowMap.needsUpdate=true;
}
function resize(){let w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h);foregroundFrame(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
update=()=>{
windows.visible=p<.105;const reveal=smooth((p-.85)/.1);
doors.forEach((door,i)=>door.rotation.y=(i? 1:-1)*(.02+1.50*smooth((p-.015)/.064)));

const keys=[
 [0,0,2.41,14.35+Math.max(9.22,16.3/camera.aspect),0,2.41,14],
 [.075,0,2.17,15.7,0,2,9],
 [.096,0,2.24,12.64,0,2.24,3], [.106,0,2.24,12.43,0,2.24,3],
 // Diagonal dolly: three bays along the right wall, then across the aisle to three on the left.
 [.126,.1,2.42,12.3,6,2.5,8.4], [.138,.22,2.42,11.9,6,2.5,8],
 [.163,.95,2.42,9.55,6,2.5,5.65], [.174,1.2,2.42,9.1,6,2.5,5.2],
 [.198,1.75,2.42,6.5,6,2.5,2.4], [.209,1.7,2.42,6.05,6,2.5,1.95],
 [.228,1.2,2.45,4.7,0,2.4,-2.6],
 [.248,.2,2.42,3.7,-6,2.5,-.5], [.259,.05,2.42,3.3,-6,2.5,-.9],
 [.281,-.1,2.42,.75,-6,2.5,-3.6], [.291,-.1,2.42,.35,-6,2.5,-4],
 [.313,.1,2.5,-1.05,-6,2.5,-6.1], [.323,.15,2.5,-1.1,-6,2.5,-6.4],
 [.35,-.77,2.62,-1.17,0,1.79,-5],
 [.4,-1.59,3.01,-2.21,0,1.83,-5],
 [.45,-1.07,4.08,-3.13,0,1.6,-5],
 // Overhead, slightly angled, while the box is dressed; lower once the lid is on.
 [.496,-.63,4.4,-3.84,.02,1.53,-4.97],
 [.6,-.58,4.36,-3.88,.02,1.53,-4.97],
 [.7,-.63,4.4,-3.84,.02,1.53,-4.97],
 [.752,-.66,4.34,-3.78,.02,1.53,-4.97],
 [.8,-.92,4.16,-3.1,0,1.62,-5],
 [.89,-1.72,3.5,-3.02,-.02,1.74,-5],
 [.945,-2.36,3.2,-3.36,-.04,1.62,-5],
 [1,-2.36,3.2,-3.36,-.04,1.62,-5]];
const n=keys.findIndex(k=>k[0]>=p && k[0]>0),a=keys[n-1],b=keys[n];
// Monotone cubic interpolation keeps velocity continuous without overshooting the doors.
const span=b[0]-a[0],t=(p-a[0])/span;
function tangent(k,i){
 if(!k||k===keys.length-1)return 0;
 const prev=keys[k-1],cur=keys[k],next=keys[k+1];
 const left=(cur[i]-prev[i])/(cur[0]-prev[0]),right=(next[i]-cur[i])/(next[0]-cur[0]);
 return left*right>0?2*left*right/(left+right):0;
}
const v=a.map((x,i)=>x+(b[i]-x)*smooth(t)+span*t*(1-t)*((1-t)*tangent(n-1,i)-t*tangent(n,i)));
// Hold a constant horizontal field in the collections, so several bays stay in frame on any screen.
const gallery=smooth((p-.10)/.026)*(1-smooth((p-.323)/.027));
const galleryFov=Math.min(78,T.MathUtils.radToDeg(2*Math.atan(Math.max(.4,.66/camera.aspect))));
camera.fov=T.MathUtils.lerp(48,galleryFov,gallery);camera.fov+=10*smooth((p-.227)/.033)*(1-smooth((p-.277)/.031));
const framing=smooth((p-.323)/.077);
camera.fov+=Math.max(0,Math.min(29,62/camera.aspect-43))*smooth((p-.067)/.029)*(1-smooth((p-.106)/.02));
camera.fov=T.MathUtils.lerp(camera.fov,Math.max(47-8*smooth((p-.43)/.06)*(1-smooth((p-.69)/.06))-10*smooth((p-.8)/.13),2*T.MathUtils.radToDeg(Math.atan(.41/camera.aspect))),framing);
camera.updateProjectionMatrix();
camera.position.set(...v.slice(1,4)).sub(pivot).applyAxisAngle(upAxis,-.51*framing).add(pivot);camera.lookAt(...v.slice(4));
const portrait=smooth((p-.8)/.12);
ambient.intensity=1.4*(1-.34*framing)+.35*portrait;ambient.color.set(0xffe2bf).lerp(daylit,portrait*.8);ambient.groundColor.set(0x9f6d60).lerp(bounced,portrait*.8);
for(const [light,base] of tableLights)light.intensity=base*(1-.88*framing);
atelier.update(p);
// Daylight is still once the doors are open, so only the table lamp redraws its shadows.
if(renderer.shadowMap.needsUpdate||p<.082)sun.shadow.needsUpdate=true;
renderer.shadowMap.needsUpdate=p<.082||(p>.34&&p<.9)||renderer.shadowMap.needsUpdate||p>=.9&&!settled;settled=p>=.9;reflectFloor(camera,p);atelier.reflect(renderer,camera,p);shoot(smooth((p-.875)/.06));
};
}catch(e){console.error(e);fallback()}

const chapters=[
[0,'01 / THE BOUTIQUE','Welcome to ELORA','A world of thoughtful gifts awaits.'],
[.10,'02 / EXPLORE','The boutique','Discover gifts, flowers and little luxuries.'],
[.35,'03 / THE WRAPPING TABLE','A gift begins','Every detail has a place.'],
[.45,'04 / GIFT ASSEMBLY','Made with care','Scroll to place each thoughtful detail.'],
[.89,'05 / THE REVEAL','Beautifully wrapped','A finished gift, ready for its moment.'],
[.95,'ELORA','Every Gift Tells a Story.','Thoughtfully chosen. Beautifully wrapped.']
];
const title=document.querySelector('#headline'),desc=document.querySelector('#description'),chapter=document.querySelector('#chapter'),bar=document.querySelector('.progress'),fill=bar.querySelector('i'),advance=document.querySelector('#advance'),explore=document.querySelector('.explore'),label=document.querySelector('#scroll-label'),count=document.querySelector('#count');
let previousFrame=0;let last=-1, target=0, rendered=-1, raf=0;
function read(){const {start,length}=scrollRange();target=clamp((viewport.scrollY-start)/length);if(!raf)raf=requestAnimationFrame(frame)}
function frame(now){const dt=Math.min(80,now-previousFrame);previousFrame=now;
raf=0;p=motion.matches?target:p+(target-p)*(1-Math.exp(-dt/118));if(Math.abs(target-p)<.0001)p=target;
if(p!==rendered){
rendered=p;stage.style.setProperty('--welcome',1-smooth(p/.045));
if(!stage.classList.contains('is-fallback'))update();
else stage.querySelector('.fallback').style.backgroundPosition=(50+Math.sin(p*6)*8)+'% center';
let index=0;chapters.forEach((c,i)=>{if(p>=c[0])index=i});
const steps=['The Gift Box','The Foundation','The Fragrance','The Candle','The Flowers','A Personal Touch','Beautifully Packed','ELORA Signature'];
const step=Math.min(7,Math.floor((p-.45)*20+1e-7));
const section=p<.112?'The boutique':p<.15?'Personalized gifts':p<.186?'Premium gifts':p<.219?'Fresh flowers':p<.27?'Fine fragrances':p<.302?'Gifts & candles':'Fine chocolates';
const state=index===3?steps[step]:index===1?section:index;
if(state!==last){last=state;stage.dataset.chapter=index;const c=chapters[index];chapter.textContent=c[1];title.textContent=index===3?steps[step]:index===1?section:c[2];if(index===3)chapter.textContent="GIFT ASSEMBLY  /  "+(step+1)+" OF 8";desc.textContent=c[3];count.textContent=String(index+1).padStart(2,'0')+' / 06';explore.hidden=index!==5;advance.hidden=index===5;label.textContent=index===5?'Explore ELORA':index===3?'Next step':'Scroll to explore';}
fill.style.width=(p*100)+'%';bar.setAttribute('aria-valuenow',String(Math.round(p*100)));
}
if(p!==target&&!raf)raf=requestAnimationFrame(frame);
}
advance.addEventListener('click',()=>{const {start,length}=scrollRange();viewport.scrollTo({top:start+([.102,.132,.168,.204,.254,.286,.318,.35,.499,.549,.599,.649,.699,.749,.799,.845,.889,.945,1].find(stop=>stop>target+.002)??1)*length,behavior:motion.matches?'instant':'smooth'});});
document.querySelectorAll('[data-exit],.wordmark').forEach(a=>a.addEventListener('click',()=>{document.cookie='elora.intro.seen=1; Path=/; Max-Age=31536000; SameSite=Lax';}));
viewport.addEventListener('scroll',read,{passive:true});addEventListener('resize',()=>{rendered=-1;read()});read();
// Keep the still of the storefront until the live scene is textured, then cross-fade.
const loading=document.querySelector('#loading');
const pause=ms=>new Promise(done=>setTimeout(done,ms));
Promise.race([stage.classList.contains('is-fallback')?null:assetsReady,pause(8000)]).then(async()=>{
 rendered=-1;read();await pause(80);
 loading.classList.add('is-done');await pause(520);loading.hidden=true;
});





