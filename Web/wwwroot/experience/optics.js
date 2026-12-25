import * as T from '/Share/vendor/three-0.160.0.module.js';

// Lights that do not reach a pixel are skipped instead of being shaded with zero.
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(/(\t\t)(RE_Direct\( directLight,)/g,'$1if ( directLight.visible ) $2');

// Contact shadows were tuned for display-space blending; this keeps their weight in linear light.
T.ShaderLib.basic.fragmentShader=T.ShaderLib.basic.fragmentShader.replace('#include <opaque_fragment>',`
 #ifndef OPAQUE
  if(dot(diffuseColor.rgb,vec3(1.))<.3)diffuseColor.a=1.-pow(1.-min(diffuseColor.a,1.),2.2);
 #endif
 #include <opaque_fragment>`);

// The scene is always drawn to one linear HDR image, then finished here like a photograph:
// lens bloom, film tone curve, a light vignette and dither. One target also means one version of every shader.
export function createOptics(renderer){
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),stage=new T.Scene();
 quad.frustumCulled=false;stage.add(quad);
 const target=(w,h,samples=0)=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples,depthBuffer:samples>0});
 const hdr=target(2,2,4),levels=[0,1,2,3].map(()=>target(2,2));
 const part={value:1},source={value:null},texel={value:new T.Vector2()};
 const vertexShader='varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const pass=(uniforms,fragmentShader,extra={})=>new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:'varying vec2 at;\n'+fragmentShader,depthTest:false,depthWrite:false,...extra});
 // Only light brighter than white blooms; the weighting stops single bright pixels from flickering.
 const bright=pass({source,texel,part},`uniform sampler2D source;uniform vec2 texel;uniform float part;
  vec4 tap(vec2 o){vec3 c=min(texture2D(source,min(at*part+o*texel,vec2(part)-texel)).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));
   return vec4(c*max(0.,l-1.05)/max(l,.001),1.)/(1.+l);}
  void main(){vec4 s=tap(vec2(-1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,1.))+tap(vec2(1.));gl_FragColor=vec4(s.rgb/s.a,1.);}`);
 const down=pass({source,texel},`uniform sampler2D source;uniform vec2 texel;
  void main(){vec3 s=texture2D(source,at).rgb*.5;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=texture2D(source,at+o*texel).rgb*.125;}gl_FragColor=vec4(s,1.);}`);
 const up=pass({source,texel},`uniform sampler2D source;uniform vec2 texel;
  void main(){vec3 s=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)s+=texture2D(source,at+vec2(x,y)*texel).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(s/16.,1.);}`,
  {blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor});
 const finish=pass({source:{value:hdr.texture},glow:{value:levels[0].texture},part,bloom:{value:.13},edge:{value:1},texel:{value:new T.Vector2()}},`
  uniform sampler2D source,glow;uniform float part,bloom,edge;uniform vec2 texel;
  void main(){
   vec3 c=texture2D(source,min(at*part,vec2(part)-texel*.5)).rgb+texture2D(glow,at).rgb*bloom;
   vec2 d=(at-.5)*vec2(1.,.82);c*=1.-edge*.5*smoothstep(.12,.62,dot(d,d)*1.55);
   gl_FragColor=vec4(c*vec3(.985,1.,1.025),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   // A gentle print curve: deeper shadows, clean whites, colours held.
   vec3 g=gl_FragColor.rgb;g=mix(g,g*g*(3.-2.*g),.26);
   gl_FragColor.rgb=mix(vec3(dot(g,vec3(.3,.59,.11))),g,1.05);
   gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
  }`);
 let width=2,height=2;
 function draw(material,to){quad.material=material;renderer.setRenderTarget(to);renderer.render(stage,flat)}
 return {
  hdr,flat,
  resize(w,h){
   width=w;height=h;hdr.setSize(w,h);finish.uniforms.texel.value.set(1/w,1/h);
   levels.forEach((l,i)=>l.setSize(Math.max(1,w>>i+2),Math.max(1,h>>i+2)));
  },
  // While the camera moves a smaller part of the target may be used; no buffer is reallocated.
  begin(share){part.value=share;hdr.viewport.set(0,0,Math.round(width*share),Math.round(height*share));renderer.setRenderTarget(hdr)},
  quad:draw,
  finish(){
   const shadows=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false;
   source.value=hdr.texture;texel.value.set(1/width,1/height);draw(bright,levels[0]);
   for(let i=1;i<levels.length;i++){source.value=levels[i-1].texture;texel.value.set(1/levels[i-1].width,1/levels[i-1].height);draw(down,levels[i])}
   renderer.autoClear=false;
   for(let i=levels.length-1;i;i--){source.value=levels[i].texture;texel.value.set(1/levels[i].width,1/levels[i].height);draw(up,levels[i-1])}
   renderer.autoClear=true;
   draw(finish,null);renderer.shadowMap.needsUpdate=shadows;
  }
 };
}
