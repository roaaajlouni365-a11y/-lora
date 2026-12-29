import * as T from '/Share/vendor/three-0.160.0.module.js';
import {letterforms} from './facade.js?v=display2';

export function furnish(scene,kit,p,walnut,marble,back,glow){
 const {group,turned,add,drum,tube,shadow,m,random,rounded,V3}=kit;
 const rng=random(513),brass=m.brass.clone();
 brass.color.set(0xc69b61);brass.roughness=.31;brass.metalness=.76;
 // All three tables: separate rounded walnut slats with a dark gap between them. Lines finer than a pixel fade to
 // their average, so the slats stay even from the door to close by.
 const SLATS=64,slatted=walnut.clone();slatted.color.set(0xffffff);slatted.roughness=.5;
 slatted.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    float along=vMapUv.x*${(SLATS/5).toFixed(4)},fine=smoothstep(.22,.6,fwidth(along)),number=floor(along);
    float across=abs(fract(along)-.5)*2.,soft=fwidth(along)*2.;
    float gap=mix(smoothstep(.8-soft,.86+soft,across),.17,fine);
    float round_=mix(1.-.42*across*across,.86,fine);
    float tone=mix(fract(sin(number*12.9898)*43758.5453),.5,fine);
    float grain=texture2D(map,vec2(vMapUv.x*2.+number*.37,vMapUv.y*.55+number*.19)).r;
    diffuseColor.rgb=mix(vec3(.105,.043,.024),vec3(.265,.122,.066),clamp(.12+.95*grain+.3*(tone-.5),0.,1.))*round_*(1.-.86*gap);
    totalEmissiveRadiance+=diffuseColor.rgb*.16;
  `);
 };
 const stone=marble.clone();stone.color.set(0xfff6ef);stone.roughness=.32;
 stone.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 scan=texture2D(map,vMapUv).rgb;
   diffuseColor.rgb=mix(vec3(.57,.413,.322),vec3(.95,.84,.72),sqrt(scan.g));
  `);
 };
 const pink=m.hydrangea.map((mat,i)=>{
  const petal=mat.clone();petal.color.set(i?0xda9b98:0xc78280);petal.emissiveIntensity=.04;return petal;
 });
 const olive=m.leaf.clone();olive.color.set(0x48533a);
 function bouquet(parent,scale){
  const g=group(parent);g.scale.setScalar(scale);
  shadow(g,.88,.85);
  turned(g,brass,[[0,0],[.169,0],[.194,.024],[.241,.101],[.261,.195],[.247,.289],[.22,.346],[.151,.411],[.15,.434],[.164,.451],[.144,.451],[.137,.421],[.177,.354],[0,.312]],{seg:80,bevel:.012});
  const up=V3(0,1,0);
  for(let i=0;i<18;i++){
   const a=i*2.4,r=Math.sqrt(i/18),x=r*.453*Math.cos(a),z=r*.406*Math.sin(a),y=.851-.316*r*r;
   tube(g,m.stem,[[0,.28,0],[x*.23,.448,z*.23],[x,y,z]],.009,8,5);
   const rose=i%4===3;
   const head=add(g,rose?p.rose:p.hydrangeaHead,rose?m.petal[0]:pink[i%2],x,y,z);
   head.quaternion.setFromUnitVectors(up,V3(x,.34,z).normalize());
   head.rotateY(i*1.29);head.scale.setScalar(rose?.21:.171+.039*rng());
   if(i>3){
    const leaf=add(g,p.leafGeo,olive,x*.69,y-.16,z*.69);
    leaf.quaternion.setFromUnitVectors(up,V3(x,.12+rng()*.3,z).normalize());
    leaf.rotateY(2*rng());leaf.scale.setScalar(.325);
   }
  }
 }
 function island(z,scale,rear=false){
  const base=group(scene,0,.01,z);base.scale.setScalar(scale);
  const body=turned(base,slatted,[[0,.046],[1.258,.046],[1.258,1.222],[0,1.222]],{seg:768,bevel:.009});
  const {uv,position}=body.geometry.attributes;
  // Both counters share this geometry, so its UVs are scaled once.
  if(!rear)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5,position.getY(i)*.82);
  body.receiveShadow=true;
  for(const h of [0,1.158])drum(base,brass,0,h,0,1.283,.094,144);
  const top=turned(base,stone,[[0,1.248],[1.345,1.248],[1.38,1.27],[1.38,1.344],[1.366,1.359],[0,1.359]],{seg:144,bevel:.008});
  const attr=top.geometry.attributes;
  for(let i=0;i<attr.position.count;i++)attr.uv.setXY(i,.124+attr.position.getX(i)*.075,.114+attr.position.getZ(i)*.063);
  top.receiveShadow=true;
  const display=group(base,0,1.36,0);
  if(rear){
   bouquet(group(display,-.45,0,-.17),.82);
   p.hatBox(display,.51,-.08,.286,.418,m.ivory,m.silkWine);
   p.box(display,.72,.445,.332,.243,m.wine,m.silkGold,{ry:.2});
   p.jarCandle(display,-.21,.63,{s:1.19});
   return;
  }
  bouquet(display,1);
  const silk=m.silkWine.clone();silk.color.set(0x69212d);
  const tray=group(display,-.754,0,.496);
  turned(tray,brass,[[0,0],[.401,0],[.417,.012],[.422,.038],[.409,.043],[.4,.019],[0,.019]],{seg:72});
  shadow(tray,1.2,1.23);
  p.box(tray,-.099,.001,.374,.286,m.ivory,silk,{ry:.09,y:.019});
  p.jarCandle(group(tray,.198,.02,.129),0,0,{s:.94});
  p.box(display,.88,.29,.443,.383,m.paper,silk,{ry:-.19});
  p.box(display,-.737,-.17,.427,.408,m.wine,m.silkGold,{ry:.19});
  p.jarCandle(display,.51,.811,{s:1.08});
  p.hatBox(display,.666,-.316,.195,.261,m.wine,silk);
 }
 island(6.34,1);
 island(-11.74,.93,true);
 shadow(scene,4.95,4.95,0,-11.74).position.y=.015;
 // All pendants share the same optical-glass profile. The brass rim stays open underneath.
 const light=new T.MeshBasicMaterial({color:0xffefdc,toneMapped:false});
 const glass=m.glass.clone();glass.opacity=.36;glass.color.set(0xffe5c5);glass.emissive.set(0xf7bf86);glass.emissiveIntensity=.6;
 const lamp=new T.MeshStandardMaterial({color:0xffeedc,emissive:0xffcb91,emissiveIntensity:3.9,roughness:.38});
 const rib=new T.CylinderGeometry(.024,.024,.421,12);
 const rods=new T.InstancedMesh(rib,glass,4*88),bulbs=new T.InstancedMesh(new T.CapsuleGeometry(.044,.22,5,12),lamp,4*18);
 const matrix=new T.Matrix4();
 scene.add(rods,bulbs);
 const fixtures=[6.12,.32,-5.48,-11.28];
 fixtures.forEach((z,j)=>{
  const g=group(scene,0,4.43,z);
  drum(g,brass,0,.045,0,.021,1.41);
  drum(g,brass,0,1.414,0,.12,.05);
  drum(g,brass,0,.025,0,.145,.065);
  for(const h of [0,.46]){
   turned(g,brass,[[.616,h],[.724,h],[.724,h+.048],[.616,h+.048],[.616,h]],{seg:96,bevel:.005});
  }
  for(let i=0;i<3;i++)rounded(g,brass,0,.065,0,1.302,.046,.018,.005).rotation.y=i*Math.PI/3;
  for(let i=0;i<88;i++){
   const a=2*Math.PI*i/88;
   rods.setMatrixAt(j*88+i,matrix.makeTranslation(.686*Math.cos(a),4.684,z+.686*Math.sin(a)));
  }
  for(let i=0;i<18;i++){
   const a=2*Math.PI*i/18;
   bulbs.setMatrixAt(j*18+i,matrix.makeTranslation(.567*Math.cos(a),4.678,z+.567*Math.sin(a)));
  }
  const source=new T.PointLight(0xffe8d2,16.5,9.2,2);source.position.set(0,4.43,z);scene.add(source);
 });
 for(const s of [-1,1])for(let i=0;i<9;i++){
  const x=s*3.64,z=11.4-i*3.05;
  drum(scene,brass,x,5.863,z,.112,.038,24);
  drum(scene,light,x,5.858,z,.09,.007,24);
 }
 const plaster=m.cream.clone();plaster.color.set(0xb78e83);plaster.roughness=.91;back.material=plaster;
 const letters=group(scene,0,3.72,-15.813);
 const foil=brass.clone();foil.emissive.set(0xd78d47);foil.emissiveIntensity=1.07;
 const edge=brass.clone();edge.roughness=.21;
 const widths=[.834,.834,.952,.976,1.13],cap=.61;
 let left=-(4.726*cap+1)/2;
 letterforms().forEach((shape,i)=>{
  const geo=new T.ExtrudeGeometry(shape,{depth:.087,bevelThickness:.012,bevelSize:.01,bevelSegments:3,curveSegments:18});
  geo.scale(cap,cap,cap);
  add(letters,geo,[foil,edge],left,0,0);
  glow(left+widths[i]*cap*.5,4.02,-15.833,1.35,1.16,.18);
  left+=widths[i]*cap+.25;
 });
 const wash=new T.PointLight(0xffddba,2.8,5);wash.position.set(0,4.6,-14.41);scene.add(wash);
 // Pleated curtain and brass casing in the rear arched alcove.
 const arch=new T.Shape();arch.moveTo(-1.17,0).lineTo(-1.17,4).absarc(0,4,1.17,Math.PI,0,true).lineTo(1.17,0).closePath();
 const alcove=group(scene,4.42,0,-15.825);
 add(alcove,new T.ShapeGeometry(arch,48),m.shadowgap);
 const border=new T.Shape();border.moveTo(-1.215,0).lineTo(-1.215,4).absarc(0,4,1.215,Math.PI,0,true)
 .lineTo(1.215,0).lineTo(1.17,0).lineTo(1.17,4).absarc(0,4,1.17,0,Math.PI,false).lineTo(-1.17,0).closePath();
 add(alcove,new T.ExtrudeGeometry(border,{depth:.125,bevelSize:.006,bevelThickness:.006,curveSegments:36}),brass);
 const fabric=new T.PlaneGeometry(2.32,1,160,5),v=fabric.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=(.5+v.getY(i))*(4+Math.sqrt(1.17**2-x*x));
  v.setXYZ(i,x,y,.056+.041*Math.sin(x*34+y*.3));
 }
 fabric.computeVertexNormals();add(alcove,fabric,m.velvet);
 const sconce=group(alcove,.46,2.12,.17);
 drum(sconce,brass,0,-.24,0,.079,.071);
 drum(sconce,brass,0,.17,0,.079,.071);
 drum(sconce,lamp,0,-.17,0,.055,.34);
 glow(4.88,2.12,-15.54,.89,1.4,.38);
 const plant=group(scene,-4.58,.01,-14.43);
 turned(plant,brass,[[0,0],[.325,0],[.41,.12],[.425,1.16],[.388,1.16],[.36,.98],[0,.98]]);
 shadow(plant,1.72,1.7);
 const leaves=new T.InstancedMesh(p.leafGeo,olive,320),dummy=new T.Object3D();
 plant.add(leaves);
 for(let i=0;i<20;i++){
  const a=i*2.4,x=.78*Math.cos(a)*rng(),z=.7*Math.sin(a)*rng(),y=2.08+1.04*rng();
  tube(plant,m.timber,[[0,1,0],[x*.16,1.7,z*.22],[x,y,z]],.018,10,6);
  for(let j=0;j<16;j++){
   dummy.position.set(x+rng()*.44-.22,y+rng()*.52-.27,z+rng()*.46-.23);
   dummy.rotation.set(rng()*3,rng()*6,rng()*4);
   dummy.scale.setScalar(.19+.19*rng());dummy.updateMatrix();leaves.setMatrixAt(i*16+j,dummy.matrix);
  }
 }
 return slatted;
}

// A low-resolution reflected view keeps the floor tied to the actual merchandise.
export function marbleAisle(scene,renderer,marble){
 const mirror=new T.PerspectiveCamera(),direction=new T.Vector3(),matrix=new T.Matrix4();
 const rt=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
 const floorMat=marble.clone();
 floorMat.normalScale.set(.085,.085);
 floorMat.roughness=.49;floorMat.envMapIntensity=.17;
 const amount={value:0},pose=new T.Matrix4(),lastPose=new T.Matrix4();
 floorMat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{reflection:{value:rt.texture},mirrorVP:{value:matrix},amount});
  shader.fragmentShader='uniform sampler2D reflection;uniform mat4 mirrorVP;uniform float amount;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 floorWorld=cameraPosition-vViewPosition*mat3(viewMatrix);
   vec2 grid=floorWorld.xz/2.45+vec2(.5,0.);
   vec2 tile=fract(grid);
   vec2 gap=min(tile,1.-tile);
   float id=fract(dot(floor(grid),vec2(.337,.765)));
   vec2 sampleUV=(tile-.5)*.208+vec2(.125,.125)+floor(vec2(id,fract(id*6.3))*4.)*.25;
   float mineral=texture2D(map,sampleUV).g;
   float detail=texture2D(map,grid*.44).g;
   float crystal=texture2D(map,grid*1.47).g;
   float seam=1.-smoothstep(.0007,.0017+fwidth(grid.x)*.41,min(gap.x,gap.y));
   float vein=abs(sin(grid.y*3.1+grid.x*5.4+mineral*4.+sin(grid.x*5.1)+detail*.64));
   float t=clamp(.03+mineral*.77+.24*detail+.13*crystal+.38*exp(-vein*23.)+.098*id,0.,1.);
   float occlusion=smoothstep(0.,.59,5.65-abs(floorWorld.x));
   diffuseColor.rgb=mix(vec3(.35,.238,.191),vec3(.94,.83,.78),t)*(1.-seam*.18)*(.59+.41*occlusion);
  `).replace('#include <opaque_fragment>',`
   if(amount>.001){
    vec4 clip=mirrorVP*vec4(floorWorld,1.);
    vec2 coord=clip.xy/clip.w*.5+.5;
    vec3 bounce=vec3(0.);
    float blur=.0011+.0014*(1.-min(1.,abs(normal.z)));
    for(int i=0;i<9;i++){
     float angle=float(i)*2.4;
     vec2 spread=vec2(cos(angle),sin(angle)*1.75)*sqrt(float(i))*blur;
     bounce+=min(textureLod(reflection,coord+spread*1.5,2.2).rgb,vec3(2.2));
    }
    float grazing=1.-max(0.,normalize(cameraPosition-floorWorld).y);
    outgoingLight=mix(outgoingLight,bounce/7.4,amount*(.21+.32*grazing*grazing)*(1.-seam*.6));
   }
   #include <opaque_fragment>
  `);
 };
 floorMat.emissive.set(0x47352d);floorMat.emissiveIntensity=.72;
 const floor=new T.Mesh(new T.PlaneGeometry(14,30),floorMat);
 floor.position.set(0,.009,-1);floor.rotation.x=-Math.PI/2;floor.receiveShadow=false;scene.add(floor);
 return (camera,p)=>{
  amount.value=T.MathUtils.smoothstep(p,.046,.084)*(1-T.MathUtils.smoothstep(p,.37,.44)+T.MathUtils.smoothstep(p,.815,.86));
  if(!amount.value)return;
  camera.updateMatrixWorld();
  pose.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(p>.08&&p<.35&&pose.elements.every((v,i)=>Math.abs(v-lastPose.elements[i])<.016))return;
  lastPose.copy(pose);
  const width=Math.max(1,Math.min(640,Math.round(renderer.domElement.width*.44)));
  rt.setSize(width,Math.min(520,Math.max(1,Math.round(width/camera.aspect))));
  mirror.layers.enable(1);mirror.position.copy(camera.position);mirror.position.y=.018-camera.position.y;
  camera.getWorldDirection(direction);direction.y*=-1;
  mirror.up.set(0,-1,0);mirror.lookAt(direction.add(mirror.position));
  mirror.projectionMatrix.copy(camera.projectionMatrix);mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  mirror.updateMatrixWorld();matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  floor.visible=false;
  renderer.setRenderTarget(rt);renderer.render(scene,mirror);renderer.setRenderTarget(null);
  floor.visible=true;
 };
}




