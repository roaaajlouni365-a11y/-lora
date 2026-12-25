import {createKit} from './boutique-kit.js?v=3';
import {createProducts} from './boutique-products.js?v=atelier2';
import {createGift} from './gift-assembly.js?v=27';
import {skyLit} from './facade.js?v=display2';

// Everything on the table lives on its own layer, so the room can be drawn apart from it.
export const GIFT=1;

export function createAtelier(scene,walnut,marble,smooth,flutedWood){
 const kit=createKit({walnut,marble});
 const {T,m,group,turned,drum,tube,shadow}=kit;
 const products=createProducts(kit);
 const root=group(scene,0,1.4,-5,-1.03);
 // Honed beige marble. Soft mineral clouds and thin veins; the scan only supplies the grain.
 const stone=marble.clone();stone.roughness=.3;stone.normalMap=stone.roughnessMap=null;stone.color.set(0xffffff);stone.envMapIntensity=.8;
 const mirrorTarget=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const mirror=new T.PerspectiveCamera(),mirrored={mirrorMap:{value:mirrorTarget.texture},mirrorVP:{value:new T.Matrix4()},mirrorAmount:{value:0}};
 mirror.layers.set(GIFT);
 stone.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,mirrored);
  shader.vertexShader='varying vec3 slabWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n slabWorld=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader='varying vec3 slabWorld;uniform sampler2D mirrorMap;uniform mat4 mirrorVP;uniform float mirrorAmount;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 q=vMapUv*5.;
   float grain=texture2D(map,q*2.7,2.).r;
   float cloud=0.,scale=1.;vec2 c=q*3.;
   for(int i=0;i<5;i++){cloud+=scale*sin(c.x+1.7*sin(c.y*.8+float(i)))*sin(c.y+1.3*sin(c.x*.9));c=mat2(.8,-.6,.6,.8)*c*2.03+3.1;scale*=.58;}
   cloud=.5+.42*cloud;
   float drift=.5+.5*sin(q.x*5.+2.6*sin(q.y*4.+q.x*2.)+cloud*5.);
   float a=sin(q.x*9.+q.y*6.5+2.4*sin(q.y*7.+q.x*3.)+cloud*4.+.5*grain);
   float b=sin(q.x*-13.+q.y*17.+3.1*sin(q.x*6.-q.y*4.)+grain);
   float vein=.62*exp(-46.*abs(a))+.3*exp(-60.*abs(b));
   vec3 slab=mix(vec3(.33,.262,.232),vec3(.70,.60,.545),clamp(-.08+.5*grain+.62*cloud+.24*(drift-.5),0.,1.));
   diffuseColor.rgb=mix(slab,vec3(.86,.79,.73),vein*.5);
  `).replace('#include <opaque_fragment>',`
   if(mirrorAmount>.001&&slabWorld.y>1.39){
    vec4 clip=mirrorVP*vec4(slabWorld,1.);vec2 at=clip.xy/clip.w*.5+.5;
    vec4 seen=vec4(0.);
    for(int i=0;i<8;i++){float t=float(i)*2.4;vec4 tap=texture2D(mirrorMap,at+vec2(cos(t),sin(t)*1.6)*sqrt(float(i))*.0021,1.5);seen+=vec4(min(tap.rgb,vec3(tap.a)),tap.a);}
    seen/=8.;
    float facing=max(0.,normalize(cameraPosition-slabWorld).y);
    float gloss=mirrorAmount*(.24+.6*pow(1.-facing,2.));
    outgoingLight=outgoingLight*(1.-min(1.,seen.a)*gloss)+seen.rgb*gloss;
   }
   #include <opaque_fragment>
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
 const gift=createGift(root,kit);
 const vase=group(root,-1.58,0,-.66);
 vase.scale.setScalar(1.28);
 m.hydrangea[0].color.set(0xe6cdb6);m.hydrangea[1].color.set(0xdbb5a8);
 products.hydrangeaVase(vase,0,0,{h:.48,heads:4});
 const spool=group(root,1.34,0,.99);
 // Spun brass flanges with a rolled rim.
 for(const y of [0,.205])turned(spool,gift.brass,[[0,y],[.18,y],[.197,y+.004],[.197,y+.012],[.182,y+.016],[.17,y+.011],[.066,y+.011],[.06,y+.017],[0,y+.017]],{seg:72,bevel:.002});
 drum(spool,gift.satinRoll,0,.012,0,.18,.195);
 drum(spool,m.shadowgap,0,.2225,0,.04,.002);
 shadow(spool,.58,.58);
 // Tailor's shears: ground blades that taper to a point, a pivot screw and oval bows.
 const shears=group(root,.8,.012,1.1,-.38);
 const steel=gift.polished.clone();steel.color.set(0xa39d92);steel.roughness=.3;steel.envMapIntensity=.85;skyLit([steel]);
 for(const s of [-1,1]){
  const half=group(shears,0,s>0?.011:0,0,s*.13);
  const e=-s,blade=new T.Shape();blade.moveTo(.07,-e*.021).lineTo(-.03,-e*.027).quadraticCurveTo(-.27,-e*.02,-.45,e*.004).quadraticCurveTo(-.25,e*.017,-.02,e*.021).lineTo(.07,e*.018).closePath();
  const cut=new T.ExtrudeGeometry(blade,{depth:.004,bevelThickness:.0035,bevelSize:.004,bevelSegments:2,curveSegments:16});
    cut.rotateX(-Math.PI/2);kit.add(half,cut,steel,0,.003,0);
  tube(half,gift.polished,[[.03,.007,0],[.1,.008,s*.012],[.16,.009,s*.034],[.205,.01,s*.05]],.0125,18,12);
  const bow=kit.add(half,new T.TorusGeometry(.066,.0125,14,48).scale(1.34,1,1),gift.polished,.285,.011,s*.062);bow.rotation.x=Math.PI/2;bow.rotation.z=s*.12;
 }
 drum(shears,gift.brass,0,.02,0,.017,.008);
 shadow(shears,.86,.3);

 root.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!o.material.transmission){o.castShadow=true;o.receiveShadow=true}});
 const key=new T.SpotLight(0xfff4e8,0,6,.62,.68);
 key.position.set(-1.3,3.35,1.1);key.target.position.set(0,.2,0);root.add(key,key.target);
 key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.00025;key.shadow.normalBias=.002;key.shadow.radius=3;
 const portrait=new T.Color(0xfff8f3);
 function update(p){
  key.intensity=16.5*smooth((p-.34)/.08);
  // For the finished gift the lamp comes round to the front, softer and whiter.
  const reveal=smooth((p-.8)/.12);
  key.position.set(-1.3-.5*reveal,3.35-.6*reveal,1.1+1.9*reveal);key.color.set(0xfff4e8).lerp(portrait,reveal);
  gift.update(p);
 }
 root.traverse(o=>{if(!o.isLight)o.layers.set(GIFT)});
 slab.layers.set(GIFT);
 // The polished slab returns a soft image of what stands on it, only while seen at a low angle.
 const pose=new T.Matrix4(),look=new T.Vector3();
 function reflect(renderer,camera,p){
  mirrored.mirrorAmount.value=smooth((p-.79)/.06);if(!mirrored.mirrorAmount.value)return;
  const w=Math.min(720,Math.round(renderer.domElement.width*.5));mirrorTarget.setSize(w,Math.max(1,Math.round(w/camera.aspect)));
  camera.updateMatrixWorld();mirror.position.copy(camera.position);mirror.position.y=2.8-camera.position.y;
  camera.getWorldDirection(look);look.y*=-1;mirror.up.set(0,-1,0);mirror.lookAt(look.add(mirror.position));
  mirror.projectionMatrix.copy(camera.projectionMatrix);mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  mirror.updateMatrixWorld();mirrored.mirrorVP.value.copy(pose.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse));
  const back=scene.background,fresh=renderer.shadowMap.needsUpdate,color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  scene.background=null;renderer.shadowMap.needsUpdate=false;table.visible=false;renderer.setClearColor(0,0);
  renderer.setRenderTarget(mirrorTarget);renderer.render(scene,mirror);renderer.setRenderTarget(null);
  renderer.setClearColor(color,alpha);table.visible=true;renderer.shadowMap.needsUpdate=fresh;scene.background=back;
 }
 return {root,update,reflect};
}
