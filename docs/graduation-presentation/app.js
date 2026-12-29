(()=>{var jn=(s,t)=>()=>(s&&(t=s(s=0)),t);var bf=(s,t)=>()=>(t||s((t={exports:{}}).exports,t),t.exports);function Cs(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Oe[s&255]+Oe[s>>8&255]+Oe[s>>16&255]+Oe[s>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]).toLowerCase()}function Le(s,t,e){return Math.max(t,Math.min(e,s))}function vl(s,t){return(s%t+t)%t}function Md(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Sd(s,t,e){return s!==t?(e-s)/(t-s):0}function Ks(s,t,e){return(1-e)*s+e*t}function bd(s,t,e,n){return Ks(s,t,1-Math.exp(-e*n))}function Td(s,t=1){return t-Math.abs(vl(s,t*2)-t)}function wd(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Ed(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Ad(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Cd(s,t){return s+Math.random()*(t-s)}function Rd(s){return s*(.5-Math.random())}function Pd(s){s!==void 0&&(eh=s);let t=eh+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ld(s){return s*$s}function Id(s){return s*ir}function Bo(s){return(s&s-1)===0&&s!==0}function Dd(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function ia(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Ud(s,t,e,n,i){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),f=o((t-n)/2),p=r((n-t)/2),_=o((n-t)/2);switch(i){case"XYX":s.set(a*h,l*u,l*f,a*c);break;case"YZY":s.set(l*f,a*h,l*u,a*c);break;case"ZXZ":s.set(l*u,l*f,a*h,a*c);break;case"XZX":s.set(a*h,l*_,l*p,a*c);break;case"YXY":s.set(l*p,a*h,l*_,a*c);break;case"ZYZ":s.set(l*_,l*p,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function ps(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function He(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}function eu(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function sa(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Nd(){let s=sa("canvas");return s.style.display="block",s}function Qs(s){s in nh||(nh[s]=!0,console.warn(s))}function vs(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ao(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}function oo(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?ra.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}function co(s,t,e,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){Ci.fromArray(s,r);let a=i.x*Math.abs(Ci.x)+i.y*Math.abs(Ci.y)+i.z*Math.abs(Ci.z),l=t.dot(Ci),c=e.dot(Ci),h=n.dot(Ci);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}function vo(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}function Zd(s,t,e,n,i,r,o,a){let l;if(t.side===Be?l=n.intersectTriangle(o,r,i,!0,a):l=n.intersectTriangle(i,r,o,t.side===hi,a),l===null)return null;Hr.copy(a),Hr.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Hr);return c<e.near||c>e.far?null:{distance:c,point:Hr.clone(),object:s}}function Wr(s,t,e,n,i,r,o,a,l,c){s.getVertexPosition(a,ls),s.getVertexPosition(l,cs),s.getVertexPosition(c,hs);let h=Zd(s,t,e,n,ls,cs,hs,Gr);if(h){i&&(Br.fromBufferAttribute(i,a),kr.fromBufferAttribute(i,l),Vr.fromBufferAttribute(i,c),h.uv=ms.getInterpolation(Gr,ls,cs,hs,Br,kr,Vr,new Zt)),r&&(Br.fromBufferAttribute(r,a),kr.fromBufferAttribute(r,l),Vr.fromBufferAttribute(r,c),h.uv1=ms.getInterpolation(Gr,ls,cs,hs,Br,kr,Vr,new Zt),h.uv2=h.uv1),o&&(mh.fromBufferAttribute(o,a),gh.fromBufferAttribute(o,l),_h.fromBufferAttribute(o,c),h.normal=ms.getInterpolation(Gr,ls,cs,hs,mh,gh,_h,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a,b:l,c,normal:new U,materialIndex:0};ms.getNormal(ls,cs,hs,u.normal),h.face=u}return h}function Ts(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function We(s){let t={};for(let e=0;e<s.length;e++){let n=Ts(s[e]);for(let i in n)t[i]=n[i]}return t}function $d(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function iu(s){return s.getRenderTarget()===null?s.outputColorSpace:ne.workingColorSpace}function su(){let s=null,t=!1,e=null,n=null;function i(r,o){e(r,o),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function np(s,t){let e=t.isWebGL2,n=new WeakMap;function i(c,h){let u=c.array,f=c.usage,p=u.byteLength,_=s.createBuffer();s.bindBuffer(h,_),s.bufferData(h,u,f),c.onUploadCallback();let g;if(u instanceof Float32Array)g=s.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)g=s.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else g=s.UNSIGNED_SHORT;else if(u instanceof Int16Array)g=s.SHORT;else if(u instanceof Uint32Array)g=s.UNSIGNED_INT;else if(u instanceof Int32Array)g=s.INT;else if(u instanceof Int8Array)g=s.BYTE;else if(u instanceof Uint8Array)g=s.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)g=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:_,type:g,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:p}}function r(c,h,u){let f=h.array,p=h._updateRange,_=h.updateRanges;if(s.bindBuffer(u,c),p.count===-1&&_.length===0&&s.bufferSubData(u,0,f),_.length!==0){for(let g=0,m=_.length;g<m;g++){let d=_[g];e?s.bufferSubData(u,d.start*f.BYTES_PER_ELEMENT,f,d.start,d.count):s.bufferSubData(u,d.start*f.BYTES_PER_ELEMENT,f.subarray(d.start,d.start+d.count))}h.clearUpdateRanges()}p.count!==-1&&(e?s.bufferSubData(u,p.offset*f.BYTES_PER_ELEMENT,f,p.offset,p.count):s.bufferSubData(u,p.offset*f.BYTES_PER_ELEMENT,f.subarray(p.offset,p.offset+p.count)),p.count=-1),h.onUploadCallback()}function o(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let h=n.get(c);h&&(s.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){let f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);let u=n.get(c);if(u===void 0)n.set(c,i(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,c,h),u.version=c.version}}return{get:o,remove:a,update:l}}function Og(s,t,e,n,i,r,o){let a=new Ht(0),l=r===!0?0:1,c,h,u=null,f=0,p=null;function _(m,d){let M=!1,x=d.isScene===!0?d.background:null;x&&x.isTexture&&(x=(d.backgroundBlurriness>0?e:t).get(x)),x===null?g(a,l):x&&x.isColor&&(g(x,1),M=!0);let E=s.xr.getEnvironmentBlendMode();E==="additive"?n.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(s.autoClear||M)&&s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil),x&&(x.isCubeTexture||x.mapping===Sa)?(h===void 0&&(h=new Jt(new Xn(1,1,1),new qn({name:"BackgroundCubeMaterial",uniforms:Ts(Cn.backgroundCube.uniforms),vertexShader:Cn.backgroundCube.vertexShader,fragmentShader:Cn.backgroundCube.fragmentShader,side:Be,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,C,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=d.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,h.material.toneMapped=ne.getTransfer(x.colorSpace)!==ce,(u!==x||f!==x.version||p!==s.toneMapping)&&(h.material.needsUpdate=!0,u=x,f=x.version,p=s.toneMapping),h.layers.enableAll(),m.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new Jt(new Yn(2,2),new qn({name:"BackgroundMaterial",uniforms:Ts(Cn.background.uniforms),vertexShader:Cn.background.vertexShader,fragmentShader:Cn.background.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,c.material.toneMapped=ne.getTransfer(x.colorSpace)!==ce,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||f!==x.version||p!==s.toneMapping)&&(c.material.needsUpdate=!0,u=x,f=x.version,p=s.toneMapping),c.layers.enableAll(),m.unshift(c,c.geometry,c.material,0,0,null))}function g(m,d){m.getRGB(qr,iu(s)),n.buffers.color.setClear(qr.r,qr.g,qr.b,d,o)}return{getClearColor:function(){return a},setClearColor:function(m,d=1){a.set(m),l=d,g(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(m){l=m,g(a,l)},render:_}}function Fg(s,t,e,n){let i=s.getParameter(s.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),o=n.isWebGL2||r!==null,a={},l=m(null),c=l,h=!1;function u(P,B,G,H,q){let Y=!1;if(o){let Z=g(H,G,B);c!==Z&&(c=Z,p(c.object)),Y=d(P,H,G,q),Y&&M(P,H,G,q)}else{let Z=B.wireframe===!0;(c.geometry!==H.id||c.program!==G.id||c.wireframe!==Z)&&(c.geometry=H.id,c.program=G.id,c.wireframe=Z,Y=!0)}q!==null&&e.update(q,s.ELEMENT_ARRAY_BUFFER),(Y||h)&&(h=!1,N(P,B,G,H),q!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function f(){return n.isWebGL2?s.createVertexArray():r.createVertexArrayOES()}function p(P){return n.isWebGL2?s.bindVertexArray(P):r.bindVertexArrayOES(P)}function _(P){return n.isWebGL2?s.deleteVertexArray(P):r.deleteVertexArrayOES(P)}function g(P,B,G){let H=G.wireframe===!0,q=a[P.id];q===void 0&&(q={},a[P.id]=q);let Y=q[B.id];Y===void 0&&(Y={},q[B.id]=Y);let Z=Y[H];return Z===void 0&&(Z=m(f()),Y[H]=Z),Z}function m(P){let B=[],G=[],H=[];for(let q=0;q<i;q++)B[q]=0,G[q]=0,H[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:G,attributeDivisors:H,object:P,attributes:{},index:null}}function d(P,B,G,H){let q=c.attributes,Y=B.attributes,Z=0,Q=G.getAttributes();for(let ft in Q)if(Q[ft].location>=0){let J=q[ft],lt=Y[ft];if(lt===void 0&&(ft==="instanceMatrix"&&P.instanceMatrix&&(lt=P.instanceMatrix),ft==="instanceColor"&&P.instanceColor&&(lt=P.instanceColor)),J===void 0||J.attribute!==lt||lt&&J.data!==lt.data)return!0;Z++}return c.attributesNum!==Z||c.index!==H}function M(P,B,G,H){let q={},Y=B.attributes,Z=0,Q=G.getAttributes();for(let ft in Q)if(Q[ft].location>=0){let J=Y[ft];J===void 0&&(ft==="instanceMatrix"&&P.instanceMatrix&&(J=P.instanceMatrix),ft==="instanceColor"&&P.instanceColor&&(J=P.instanceColor));let lt={};lt.attribute=J,J&&J.data&&(lt.data=J.data),q[ft]=lt,Z++}c.attributes=q,c.attributesNum=Z,c.index=H}function x(){let P=c.newAttributes;for(let B=0,G=P.length;B<G;B++)P[B]=0}function E(P){A(P,0)}function A(P,B){let G=c.newAttributes,H=c.enabledAttributes,q=c.attributeDivisors;G[P]=1,H[P]===0&&(s.enableVertexAttribArray(P),H[P]=1),q[P]!==B&&((n.isWebGL2?s:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](P,B),q[P]=B)}function C(){let P=c.newAttributes,B=c.enabledAttributes;for(let G=0,H=B.length;G<H;G++)B[G]!==P[G]&&(s.disableVertexAttribArray(G),B[G]=0)}function w(P,B,G,H,q,Y,Z){Z===!0?s.vertexAttribIPointer(P,B,G,q,Y):s.vertexAttribPointer(P,B,G,H,q,Y)}function N(P,B,G,H){if(n.isWebGL2===!1&&(P.isInstancedMesh||H.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;x();let q=H.attributes,Y=G.getAttributes(),Z=B.defaultAttributeValues;for(let Q in Y){let ft=Y[Q];if(ft.location>=0){let X=q[Q];if(X===void 0&&(Q==="instanceMatrix"&&P.instanceMatrix&&(X=P.instanceMatrix),Q==="instanceColor"&&P.instanceColor&&(X=P.instanceColor)),X!==void 0){let J=X.normalized,lt=X.itemSize,St=e.get(X);if(St===void 0)continue;let vt=St.buffer,Lt=St.type,Ft=St.bytesPerElement,It=n.isWebGL2===!0&&(Lt===s.INT||Lt===s.UNSIGNED_INT||X.gpuType===Xh);if(X.isInterleavedBufferAttribute){let qt=X.data,k=qt.stride,Ie=X.offset;if(qt.isInstancedInterleavedBuffer){for(let wt=0;wt<ft.locationSize;wt++)A(ft.location+wt,qt.meshPerAttribute);P.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=qt.meshPerAttribute*qt.count)}else for(let wt=0;wt<ft.locationSize;wt++)E(ft.location+wt);s.bindBuffer(s.ARRAY_BUFFER,vt);for(let wt=0;wt<ft.locationSize;wt++)w(ft.location+wt,lt/ft.locationSize,Lt,J,k*Ft,(Ie+lt/ft.locationSize*wt)*Ft,It)}else{if(X.isInstancedBufferAttribute){for(let qt=0;qt<ft.locationSize;qt++)A(ft.location+qt,X.meshPerAttribute);P.isInstancedMesh!==!0&&H._maxInstanceCount===void 0&&(H._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let qt=0;qt<ft.locationSize;qt++)E(ft.location+qt);s.bindBuffer(s.ARRAY_BUFFER,vt);for(let qt=0;qt<ft.locationSize;qt++)w(ft.location+qt,lt/ft.locationSize,Lt,J,lt*Ft,lt/ft.locationSize*qt*Ft,It)}}else if(Z!==void 0){let J=Z[Q];if(J!==void 0)switch(J.length){case 2:s.vertexAttrib2fv(ft.location,J);break;case 3:s.vertexAttrib3fv(ft.location,J);break;case 4:s.vertexAttrib4fv(ft.location,J);break;default:s.vertexAttrib1fv(ft.location,J)}}}}C()}function v(){W();for(let P in a){let B=a[P];for(let G in B){let H=B[G];for(let q in H)_(H[q].object),delete H[q];delete B[G]}delete a[P]}}function b(P){if(a[P.id]===void 0)return;let B=a[P.id];for(let G in B){let H=B[G];for(let q in H)_(H[q].object),delete H[q];delete B[G]}delete a[P.id]}function z(P){for(let B in a){let G=a[B];if(G[P.id]===void 0)continue;let H=G[P.id];for(let q in H)_(H[q].object),delete H[q];delete G[P.id]}}function W(){K(),h=!0,c!==l&&(c=l,p(c.object))}function K(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:W,resetDefaultState:K,dispose:v,releaseStatesOfGeometry:b,releaseStatesOfProgram:z,initAttributes:x,enableAttribute:E,disableUnusedAttributes:C}}function zg(s,t,e,n){let i=n.isWebGL2,r;function o(h){r=h}function a(h,u){s.drawArrays(r,h,u),e.update(u,r,1)}function l(h,u,f){if(f===0)return;let p,_;if(i)p=s,_="drawArraysInstanced";else if(p=t.get("ANGLE_instanced_arrays"),_="drawArraysInstancedANGLE",p===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[_](r,h,u,f),e.update(u,r,f)}function c(h,u,f){if(f===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let _=0;_<f;_++)this.render(h[_],u[_]);else{p.multiDrawArraysWEBGL(r,h,0,u,0,f);let _=0;for(let g=0;g<f;g++)_+=u[g];e.update(_,r,1)}}this.setMode=o,this.render=a,this.renderInstances=l,this.renderMultiDraw=c}function Bg(s,t,e){let n;function i(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let w=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(w){if(w==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let o=typeof WebGL2RenderingContext<"u"&&s.constructor.name==="WebGL2RenderingContext",a=e.precision!==void 0?e.precision:"highp",l=r(a);l!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",l,"instead."),a=l);let c=o||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,u=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),f=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_TEXTURE_SIZE),_=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),m=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),d=s.getParameter(s.MAX_VARYING_VECTORS),M=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),x=f>0,E=o||t.has("OES_texture_float"),A=x&&E,C=o?s.getParameter(s.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:c,getMaxAnisotropy:i,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:f,maxTextureSize:p,maxCubemapSize:_,maxAttributes:g,maxVertexUniforms:m,maxVaryings:d,maxFragmentUniforms:M,vertexTextures:x,floatFragmentTextures:E,floatVertexTextures:A,maxSamples:C}}function kg(s){let t=this,e=null,n=0,i=!1,r=!1,o=new Bn,a=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let p=u.length!==0||f||n!==0||i;return i=f,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,p){let _=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,d=s.get(u);if(!i||_===null||_.length===0||r&&!m)r?h(null):c();else{let M=r?0:n,x=M*4,E=d.clippingState||null;l.value=E,E=h(_,f,x,p);for(let A=0;A!==x;++A)E[A]=e[A];d.clippingState=E,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,p,_){let g=u!==null?u.length:0,m=null;if(g!==0){if(m=l.value,_!==!0||m===null){let d=p+g*4,M=f.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<d)&&(m=new Float32Array(d));for(let x=0,E=p;x!==g;++x,E+=4)o.copy(u[x]).applyMatrix4(M,a),o.normal.toArray(m,E),m[E+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}function Vg(s){let t=new WeakMap;function e(o,a){return a===No?o.mapping=Ms:a===Oo&&(o.mapping=Ss),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===No||a===Oo)if(t.has(o)){let l=t.get(o).texture;return e(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new Wo(l.height/2);return c.fromEquirectangularTexture(s,o),t.set(o,c),o.addEventListener("dispose",i),e(c.texture,o.mapping)}else return null}}return o}function i(o){let a=o.target;a.removeEventListener("dispose",i);let l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}function Gg(s){let t=[],e=[],n=[],i=s,r=s-gs+1+xh.length;for(let o=0;o<r;o++){let a=Math.pow(2,i);e.push(a);let l=1/a;o>s-gs?l=xh[o-s+gs-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,_=6,g=3,m=2,d=1,M=new Float32Array(g*_*p),x=new Float32Array(m*_*p),E=new Float32Array(d*_*p);for(let C=0;C<p;C++){let w=C%3*2/3-1,N=C>2?0:-1,v=[w,N,0,w+2/3,N,0,w+2/3,N+1,0,w,N,0,w+2/3,N+1,0,w,N+1,0];M.set(v,g*_*C),x.set(f,m*_*C);let b=[C,C,C,C,C,C];E.set(b,d*_*C)}let A=new Wn;A.setAttribute("position",new $e(M,g)),A.setAttribute("uv",new $e(x,m)),A.setAttribute("faceIndex",new $e(E,d)),t.push(A),i>gs&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Mh(s,t,e){let n=new Hn(s,t,e);return n.texture.mapping=Sa,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Yr(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Hg(s,t,e){let n=new Float32Array(Di),i=new U(0,1,0);return new qn({name:"SphericalGaussianBlur",defines:{n:Di,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:yl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function Sh(){return new qn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:yl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function bh(){return new qn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:yl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:oi,depthTest:!1,depthWrite:!1})}function yl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Wg(s){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===No||l===Oo,h=l===Ms||l===Ss;if(c||h)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let u=t.get(a);return e===null&&(e=new ws(s)),u=c?e.fromEquirectangular(a,u):e.fromCubemap(a,u),t.set(a,u),u.texture}else{if(t.has(a))return t.get(a).texture;{let u=a.image;if(c&&u&&u.height>0||h&&u&&i(u)){e===null&&(e=new ws(s));let f=c?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,f),a.addEventListener("dispose",r),f.texture}else return null}}}return a}function i(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Xg(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){let i=e(n);return i===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function qg(s,t,e,n){let i={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let _ in f.attributes)t.remove(f.attributes[_]);for(let _ in f.morphAttributes){let g=f.morphAttributes[_];for(let m=0,d=g.length;m<d;m++)t.remove(g[m])}f.removeEventListener("dispose",o),delete i[f.id];let p=r.get(f);p&&(t.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return i[f.id]===!0||(f.addEventListener("dispose",o),i[f.id]=!0,e.memory.geometries++),f}function l(u){let f=u.attributes;for(let _ in f)t.update(f[_],s.ARRAY_BUFFER);let p=u.morphAttributes;for(let _ in p){let g=p[_];for(let m=0,d=g.length;m<d;m++)t.update(g[m],s.ARRAY_BUFFER)}}function c(u){let f=[],p=u.index,_=u.attributes.position,g=0;if(p!==null){let M=p.array;g=p.version;for(let x=0,E=M.length;x<E;x+=3){let A=M[x+0],C=M[x+1],w=M[x+2];f.push(A,C,C,w,w,A)}}else if(_!==void 0){let M=_.array;g=_.version;for(let x=0,E=M.length/3-1;x<E;x+=3){let A=x+0,C=x+1,w=x+2;f.push(A,C,C,w,w,A)}}else return;let m=new(eu(f)?ha:ca)(f,1);m.version=g;let d=r.get(u);d&&t.remove(d),r.set(u,m)}function h(u){let f=r.get(u);if(f){let p=u.index;p!==null&&f.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function Yg(s,t,e,n){let i=n.isWebGL2,r;function o(p){r=p}let a,l;function c(p){a=p.type,l=p.bytesPerElement}function h(p,_){s.drawElements(r,_,a,p*l),e.update(_,r,1)}function u(p,_,g){if(g===0)return;let m,d;if(i)m=s,d="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),d="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[d](r,_,a,p*l,g),e.update(_,r,g)}function f(p,_,g){if(g===0)return;let m=t.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<g;d++)this.render(p[d]/l,_[d]);else{m.multiDrawElementsWEBGL(r,_,0,a,p,0,g);let d=0;for(let M=0;M<g;M++)d+=_[M];e.update(d,r,1)}}this.setMode=o,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=f}function Jg(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Zg(s,t){return s[0]-t[0]}function $g(s,t){return Math.abs(t[1])-Math.abs(s[1])}function Kg(s,t,e){let n={},i=new Float32Array(8),r=new WeakMap,o=new ue,a=[];for(let c=0;c<8;c++)a[c]=[c,0];function l(c,h,u){let f=c.morphTargetInfluences;if(t.isWebGL2===!0){let p=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,_=p!==void 0?p.length:0,g=r.get(h);if(g===void 0||g.count!==_){let P=function(){W.dispose(),r.delete(h),h.removeEventListener("dispose",P)};g!==void 0&&g.texture.dispose();let M=h.morphAttributes.position!==void 0,x=h.morphAttributes.normal!==void 0,E=h.morphAttributes.color!==void 0,A=h.morphAttributes.position||[],C=h.morphAttributes.normal||[],w=h.morphAttributes.color||[],N=0;M===!0&&(N=1),x===!0&&(N=2),E===!0&&(N=3);let v=h.attributes.position.count*N,b=1;v>t.maxTextureSize&&(b=Math.ceil(v/t.maxTextureSize),v=t.maxTextureSize);let z=new Float32Array(v*b*4*_),W=new oa(z,v,b,_);W.type=ai,W.needsUpdate=!0;let K=N*4;for(let B=0;B<_;B++){let G=A[B],H=C[B],q=w[B],Y=v*b*4*B;for(let Z=0;Z<G.count;Z++){let Q=Z*K;M===!0&&(o.fromBufferAttribute(G,Z),z[Y+Q+0]=o.x,z[Y+Q+1]=o.y,z[Y+Q+2]=o.z,z[Y+Q+3]=0),x===!0&&(o.fromBufferAttribute(H,Z),z[Y+Q+4]=o.x,z[Y+Q+5]=o.y,z[Y+Q+6]=o.z,z[Y+Q+7]=0),E===!0&&(o.fromBufferAttribute(q,Z),z[Y+Q+8]=o.x,z[Y+Q+9]=o.y,z[Y+Q+10]=o.z,z[Y+Q+11]=q.itemSize===4?o.w:1)}}g={count:_,texture:W,size:new Zt(v,b)},r.set(h,g),h.addEventListener("dispose",P)}let m=0;for(let M=0;M<f.length;M++)m+=f[M];let d=h.morphTargetsRelative?1:1-m;u.getUniforms().setValue(s,"morphTargetBaseInfluence",d),u.getUniforms().setValue(s,"morphTargetInfluences",f),u.getUniforms().setValue(s,"morphTargetsTexture",g.texture,e),u.getUniforms().setValue(s,"morphTargetsTextureSize",g.size)}else{let p=f===void 0?0:f.length,_=n[h.id];if(_===void 0||_.length!==p){_=[];for(let x=0;x<p;x++)_[x]=[x,0];n[h.id]=_}for(let x=0;x<p;x++){let E=_[x];E[0]=x,E[1]=f[x]}_.sort($g);for(let x=0;x<8;x++)x<p&&_[x][1]?(a[x][0]=_[x][0],a[x][1]=_[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(Zg);let g=h.morphAttributes.position,m=h.morphAttributes.normal,d=0;for(let x=0;x<8;x++){let E=a[x],A=E[0],C=E[1];A!==Number.MAX_SAFE_INTEGER&&C?(g&&h.getAttribute("morphTarget"+x)!==g[A]&&h.setAttribute("morphTarget"+x,g[A]),m&&h.getAttribute("morphNormal"+x)!==m[A]&&h.setAttribute("morphNormal"+x,m[A]),i[x]=C,d+=C):(g&&h.hasAttribute("morphTarget"+x)===!0&&h.deleteAttribute("morphTarget"+x),m&&h.hasAttribute("morphNormal"+x)===!0&&h.deleteAttribute("morphNormal"+x),i[x]=0)}let M=h.morphTargetsRelative?1:1-d;u.getUniforms().setValue(s,"morphTargetBaseInfluence",M),u.getUniforms().setValue(s,"morphTargetInfluences",i)}}return{update:l}}function Qg(s,t,e,n){let i=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=t.get(l,h);if(i.get(u)!==c&&(t.update(u),i.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;i.get(f)!==c&&(f.update(),i.set(f,c))}return u}function o(){i=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}function Rs(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=Th[i];if(r===void 0&&(r=new Float32Array(i),Th[i]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function Ae(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ce(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function wa(s,t){let e=wh[t];e===void 0&&(e=new Int32Array(t),wh[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function jg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function t_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2fv(this.addr,t),Ce(e,t)}}function e_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ae(e,t))return;s.uniform3fv(this.addr,t),Ce(e,t)}}function n_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4fv(this.addr,t),Ce(e,t)}}function i_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;Ch.set(n),s.uniformMatrix2fv(this.addr,!1,Ch),Ce(e,n)}}function s_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;Ah.set(n),s.uniformMatrix3fv(this.addr,!1,Ah),Ce(e,n)}}function r_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ae(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ce(e,t)}else{if(Ae(e,n))return;Eh.set(n),s.uniformMatrix4fv(this.addr,!1,Eh),Ce(e,n)}}function a_(s,t){let e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function o_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2iv(this.addr,t),Ce(e,t)}}function l_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3iv(this.addr,t),Ce(e,t)}}function c_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4iv(this.addr,t),Ce(e,t)}}function h_(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function u_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2uiv(this.addr,t),Ce(e,t)}}function f_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3uiv(this.addr,t),Ce(e,t)}}function d_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4uiv(this.addr,t),Ce(e,t)}}function p_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r=this.type===s.SAMPLER_2D_SHADOW?au:ru;e.setTexture2D(t||r,i)}function m_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||lu,i)}function g_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||cu,i)}function __(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||ou,i)}function x_(s){switch(s){case 5126:return jg;case 35664:return t_;case 35665:return e_;case 35666:return n_;case 35674:return i_;case 35675:return s_;case 35676:return r_;case 5124:case 35670:return a_;case 35667:case 35671:return o_;case 35668:case 35672:return l_;case 35669:case 35673:return c_;case 5125:return h_;case 36294:return u_;case 36295:return f_;case 36296:return d_;case 35678:case 36198:case 36298:case 36306:case 35682:return p_;case 35679:case 36299:case 36307:return m_;case 35680:case 36300:case 36308:case 36293:return g_;case 36289:case 36303:case 36311:case 36292:return __}}function v_(s,t){s.uniform1fv(this.addr,t)}function y_(s,t){let e=Rs(t,this.size,2);s.uniform2fv(this.addr,e)}function M_(s,t){let e=Rs(t,this.size,3);s.uniform3fv(this.addr,e)}function S_(s,t){let e=Rs(t,this.size,4);s.uniform4fv(this.addr,e)}function b_(s,t){let e=Rs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function T_(s,t){let e=Rs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function w_(s,t){let e=Rs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function E_(s,t){s.uniform1iv(this.addr,t)}function A_(s,t){s.uniform2iv(this.addr,t)}function C_(s,t){s.uniform3iv(this.addr,t)}function R_(s,t){s.uniform4iv(this.addr,t)}function P_(s,t){s.uniform1uiv(this.addr,t)}function L_(s,t){s.uniform2uiv(this.addr,t)}function I_(s,t){s.uniform3uiv(this.addr,t)}function D_(s,t){s.uniform4uiv(this.addr,t)}function U_(s,t,e){let n=this.cache,i=t.length,r=wa(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==i;++o)e.setTexture2D(t[o]||ru,r[o])}function N_(s,t,e){let n=this.cache,i=t.length,r=wa(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==i;++o)e.setTexture3D(t[o]||lu,r[o])}function O_(s,t,e){let n=this.cache,i=t.length,r=wa(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==i;++o)e.setTextureCube(t[o]||cu,r[o])}function F_(s,t,e){let n=this.cache,i=t.length,r=wa(e,i);Ae(n,r)||(s.uniform1iv(this.addr,r),Ce(n,r));for(let o=0;o!==i;++o)e.setTexture2DArray(t[o]||ou,r[o])}function z_(s){switch(s){case 5126:return v_;case 35664:return y_;case 35665:return M_;case 35666:return S_;case 35674:return b_;case 35675:return T_;case 35676:return w_;case 5124:case 35670:return E_;case 35667:case 35671:return A_;case 35668:case 35672:return C_;case 35669:case 35673:return R_;case 5125:return P_;case 36294:return L_;case 36295:return I_;case 36296:return D_;case 35678:case 36198:case 36298:case 36306:case 35682:return U_;case 35679:case 36299:case 36307:return N_;case 35680:case 36300:case 36308:case 36293:return O_;case 36289:case 36303:case 36311:case 36292:return F_}}function Rh(s,t){s.seq.push(t),s.map[t.id]=t}function B_(s,t,e){let n=s.name,i=n.length;for(Ao.lastIndex=0;;){let r=Ao.exec(n),o=Ao.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){Rh(e,c===void 0?new Xo(a,s,t):new qo(a,s,t));break}else{let u=e.map[a];u===void 0&&(u=new Yo(a),Rh(e,u)),e=u}}}function Ph(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}function G_(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=i;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}function H_(s){let t=ne.getPrimaries(ne.workingColorSpace),e=ne.getPrimaries(s),n;switch(t===e?n="":t===ea&&e===ta?n="LinearDisplayP3ToLinearSRGB":t===ta&&e===ea&&(n="LinearSRGBToLinearDisplayP3"),s){case Gn:case ba:return[n,"LinearTransferOETF"];case Ee:case xl:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",s),[n,"LinearTransferOETF"]}}function Lh(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";let r=/ERROR: 0:(\d+)/.exec(i);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+G_(s.getShaderSource(t),o)}else return i}function W_(s,t){let e=H_(t);return`vec4 ${s}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function X_(s,t){let e;switch(t){case Kf:e="Linear";break;case Qf:e="Reinhard";break;case jf:e="OptimizedCineon";break;case gl:e="ACESFilmic";break;case ed:e="AgX";break;case td:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function q_(s){return[s.extensionDerivatives||s.envMapCubeUVHeight||s.bumpMap||s.normalMapTangentSpace||s.clearcoatNormalMap||s.flatShading||s.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(s.extensionFragDepth||s.logarithmicDepthBuffer)&&s.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",s.extensionDrawBuffers&&s.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(s.extensionShaderTextureLOD||s.envMap||s.transmission)&&s.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(_s).join(`
`)}function Y_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(_s).join(`
`)}function J_(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Z_(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function _s(s){return s!==""}function Ih(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Dh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}function Jo(s){return s.replace($_,Q_)}function Q_(s,t){let e=Wt[t];if(e===void 0){let n=K_.get(t);if(n!==void 0)e=Wt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Jo(e)}function Uh(s){return s.replace(j_,t0)}function t0(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Nh(s){let t="precision "+s.precision+` float;
precision `+s.precision+" int;";return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function e0(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Gh?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===ml?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===zn&&(t="SHADOWMAP_TYPE_VSM"),t}function n0(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Ms:case Ss:t="ENVMAP_TYPE_CUBE";break;case Sa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function i0(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Ss:t="ENVMAP_MODE_REFRACTION";break}return t}function s0(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Hh:t="ENVMAP_BLENDING_MULTIPLY";break;case Zf:t="ENVMAP_BLENDING_MIX";break;case $f:t="ENVMAP_BLENDING_ADD";break}return t}function r0(s){let t=s.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function a0(s,t,e,n){let i=s.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=e0(e),c=n0(e),h=i0(e),u=s0(e),f=r0(e),p=e.isWebGL2?"":q_(e),_=Y_(e),g=J_(r),m=i.createProgram(),d,M,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(_s).join(`
`),d.length>0&&(d+=`
`),M=[p,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(_s).join(`
`),M.length>0&&(M+=`
`)):(d=[Nh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_s).join(`
`),M=[p,Nh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==li?"#define TONE_MAPPING":"",e.toneMapping!==li?Wt.tonemapping_pars_fragment:"",e.toneMapping!==li?X_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Wt.colorspace_pars_fragment,W_("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(_s).join(`
`)),o=Jo(o),o=Ih(o,e),o=Dh(o,e),a=Jo(a),a=Ih(a,e),a=Dh(a,e),o=Uh(o),a=Uh(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,d=[_,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,M=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===th?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===th?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+M);let E=x+d+o,A=x+M+a,C=Ph(i,i.VERTEX_SHADER,E),w=Ph(i,i.FRAGMENT_SHADER,A);i.attachShader(m,C),i.attachShader(m,w),e.index0AttributeName!==void 0?i.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function N(W){if(s.debug.checkShaderErrors){let K=i.getProgramInfoLog(m).trim(),P=i.getShaderInfoLog(C).trim(),B=i.getShaderInfoLog(w).trim(),G=!0,H=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(G=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,m,C,w);else{let q=Lh(i,C,"vertex"),Y=Lh(i,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Program Info Log: `+K+`
`+q+`
`+Y)}else K!==""?console.warn("THREE.WebGLProgram: Program Info Log:",K):(P===""||B==="")&&(H=!1);H&&(W.diagnostics={runnable:G,programLog:K,vertexShader:{log:P,prefix:d},fragmentShader:{log:B,prefix:M}})}i.deleteShader(C),i.deleteShader(w),v=new ys(i,m),b=Z_(i,m)}let v;this.getUniforms=function(){return v===void 0&&N(this),v};let b;this.getAttributes=function(){return b===void 0&&N(this),b};let z=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return z===!1&&(z=i.getProgramParameter(m,k_)),z},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=V_++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=C,this.fragmentShader=w,this}function l0(s,t,e,n,i,r,o){let a=new la,l=new Zo,c=[],h=i.isWebGL2,u=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,_={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(v){return v===0?"uv":`uv${v}`}function m(v,b,z,W,K){let P=W.fog,B=K.geometry,G=v.isMeshStandardMaterial?W.environment:null,H=(v.isMeshStandardMaterial?e:t).get(v.envMap||G),q=H&&H.mapping===Sa?H.image.height:null,Y=_[v.type];v.precision!==null&&(p=i.getMaxPrecision(v.precision),p!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",p,"instead."));let Z=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,Q=Z!==void 0?Z.length:0,ft=0;B.morphAttributes.position!==void 0&&(ft=1),B.morphAttributes.normal!==void 0&&(ft=2),B.morphAttributes.color!==void 0&&(ft=3);let X,J,lt,St;if(Y){let ye=Cn[Y];X=ye.vertexShader,J=ye.fragmentShader}else X=v.vertexShader,J=v.fragmentShader,l.update(v),lt=l.getVertexShaderID(v),St=l.getFragmentShaderID(v);let vt=s.getRenderTarget(),Lt=K.isInstancedMesh===!0,Ft=K.isBatchedMesh===!0,It=!!v.map,qt=!!v.matcap,k=!!H,Ie=!!v.aoMap,wt=!!v.lightMap,gt=!!v.bumpMap,Mt=!!v.normalMap,oe=!!v.displacementMap,Et=!!v.emissiveMap,T=!!v.metalnessMap,S=!!v.roughnessMap,V=v.anisotropy>0,it=v.clearcoat>0,j=v.iridescence>0,tt=v.sheen>0,bt=v.transmission>0,dt=V&&!!v.anisotropyMap,_t=it&&!!v.clearcoatMap,Dt=it&&!!v.clearcoatNormalMap,Vt=it&&!!v.clearcoatRoughnessMap,et=j&&!!v.iridescenceMap,$t=j&&!!v.iridescenceThicknessMap,zt=tt&&!!v.sheenColorMap,Nt=tt&&!!v.sheenRoughnessMap,Tt=!!v.specularMap,mt=!!v.specularColorMap,Bt=!!v.specularIntensityMap,Kt=bt&&!!v.transmissionMap,ae=bt&&!!v.thicknessMap,Gt=!!v.gradientMap,nt=!!v.alphaMap,R=v.alphaTest>0,ct=!!v.alphaHash,ot=!!v.extensions,At=!!B.attributes.uv1,Ct=!!B.attributes.uv2,Qt=!!B.attributes.uv3,jt=li;return v.toneMapped&&(vt===null||vt.isXRRenderTarget===!0)&&(jt=s.toneMapping),{isWebGL2:h,shaderID:Y,shaderType:v.type,shaderName:v.name,vertexShader:X,fragmentShader:J,defines:v.defines,customVertexShaderID:lt,customFragmentShaderID:St,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:p,batching:Ft,instancing:Lt,instancingColor:Lt&&K.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:vt===null?s.outputColorSpace:vt.isXRRenderTarget===!0?vt.texture.colorSpace:Gn,map:It,matcap:qt,envMap:k,envMapMode:k&&H.mapping,envMapCubeUVHeight:q,aoMap:Ie,lightMap:wt,bumpMap:gt,normalMap:Mt,displacementMap:f&&oe,emissiveMap:Et,normalMapObjectSpace:Mt&&v.normalMapType===dd,normalMapTangentSpace:Mt&&v.normalMapType===jh,metalnessMap:T,roughnessMap:S,anisotropy:V,anisotropyMap:dt,clearcoat:it,clearcoatMap:_t,clearcoatNormalMap:Dt,clearcoatRoughnessMap:Vt,iridescence:j,iridescenceMap:et,iridescenceThicknessMap:$t,sheen:tt,sheenColorMap:zt,sheenRoughnessMap:Nt,specularMap:Tt,specularColorMap:mt,specularIntensityMap:Bt,transmission:bt,transmissionMap:Kt,thicknessMap:ae,gradientMap:Gt,opaque:v.transparent===!1&&v.blending===xs,alphaMap:nt,alphaTest:R,alphaHash:ct,combine:v.combine,mapUv:It&&g(v.map.channel),aoMapUv:Ie&&g(v.aoMap.channel),lightMapUv:wt&&g(v.lightMap.channel),bumpMapUv:gt&&g(v.bumpMap.channel),normalMapUv:Mt&&g(v.normalMap.channel),displacementMapUv:oe&&g(v.displacementMap.channel),emissiveMapUv:Et&&g(v.emissiveMap.channel),metalnessMapUv:T&&g(v.metalnessMap.channel),roughnessMapUv:S&&g(v.roughnessMap.channel),anisotropyMapUv:dt&&g(v.anisotropyMap.channel),clearcoatMapUv:_t&&g(v.clearcoatMap.channel),clearcoatNormalMapUv:Dt&&g(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Vt&&g(v.clearcoatRoughnessMap.channel),iridescenceMapUv:et&&g(v.iridescenceMap.channel),iridescenceThicknessMapUv:$t&&g(v.iridescenceThicknessMap.channel),sheenColorMapUv:zt&&g(v.sheenColorMap.channel),sheenRoughnessMapUv:Nt&&g(v.sheenRoughnessMap.channel),specularMapUv:Tt&&g(v.specularMap.channel),specularColorMapUv:mt&&g(v.specularColorMap.channel),specularIntensityMapUv:Bt&&g(v.specularIntensityMap.channel),transmissionMapUv:Kt&&g(v.transmissionMap.channel),thicknessMapUv:ae&&g(v.thicknessMap.channel),alphaMapUv:nt&&g(v.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(Mt||V),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,vertexUv1s:At,vertexUv2s:Ct,vertexUv3s:Qt,pointsUvs:K.isPoints===!0&&!!B.attributes.uv&&(It||nt),fog:!!P,useFog:v.fog===!0,fogExp2:P&&P.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:K.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:ft,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:v.dithering,shadowMapEnabled:s.shadowMap.enabled&&z.length>0,shadowMapType:s.shadowMap.type,toneMapping:jt,useLegacyLights:s._useLegacyLights,decodeVideoTexture:It&&v.map.isVideoTexture===!0&&ne.getTransfer(v.map.colorSpace)===ce,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===dn,flipSided:v.side===Be,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionDerivatives:ot&&v.extensions.derivatives===!0,extensionFragDepth:ot&&v.extensions.fragDepth===!0,extensionDrawBuffers:ot&&v.extensions.drawBuffers===!0,extensionShaderTextureLOD:ot&&v.extensions.shaderTextureLOD===!0,extensionClipCullDistance:ot&&v.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()}}function d(v){let b=[];if(v.shaderID?b.push(v.shaderID):(b.push(v.customVertexShaderID),b.push(v.customFragmentShaderID)),v.defines!==void 0)for(let z in v.defines)b.push(z),b.push(v.defines[z]);return v.isRawShaderMaterial===!1&&(M(b,v),x(b,v),b.push(s.outputColorSpace)),b.push(v.customProgramCacheKey),b.join()}function M(v,b){v.push(b.precision),v.push(b.outputColorSpace),v.push(b.envMapMode),v.push(b.envMapCubeUVHeight),v.push(b.mapUv),v.push(b.alphaMapUv),v.push(b.lightMapUv),v.push(b.aoMapUv),v.push(b.bumpMapUv),v.push(b.normalMapUv),v.push(b.displacementMapUv),v.push(b.emissiveMapUv),v.push(b.metalnessMapUv),v.push(b.roughnessMapUv),v.push(b.anisotropyMapUv),v.push(b.clearcoatMapUv),v.push(b.clearcoatNormalMapUv),v.push(b.clearcoatRoughnessMapUv),v.push(b.iridescenceMapUv),v.push(b.iridescenceThicknessMapUv),v.push(b.sheenColorMapUv),v.push(b.sheenRoughnessMapUv),v.push(b.specularMapUv),v.push(b.specularColorMapUv),v.push(b.specularIntensityMapUv),v.push(b.transmissionMapUv),v.push(b.thicknessMapUv),v.push(b.combine),v.push(b.fogExp2),v.push(b.sizeAttenuation),v.push(b.morphTargetsCount),v.push(b.morphAttributeCount),v.push(b.numDirLights),v.push(b.numPointLights),v.push(b.numSpotLights),v.push(b.numSpotLightMaps),v.push(b.numHemiLights),v.push(b.numRectAreaLights),v.push(b.numDirLightShadows),v.push(b.numPointLightShadows),v.push(b.numSpotLightShadows),v.push(b.numSpotLightShadowsWithMaps),v.push(b.numLightProbes),v.push(b.shadowMapType),v.push(b.toneMapping),v.push(b.numClippingPlanes),v.push(b.numClipIntersection),v.push(b.depthPacking)}function x(v,b){a.disableAll(),b.isWebGL2&&a.enable(0),b.supportsVertexTextures&&a.enable(1),b.instancing&&a.enable(2),b.instancingColor&&a.enable(3),b.matcap&&a.enable(4),b.envMap&&a.enable(5),b.normalMapObjectSpace&&a.enable(6),b.normalMapTangentSpace&&a.enable(7),b.clearcoat&&a.enable(8),b.iridescence&&a.enable(9),b.alphaTest&&a.enable(10),b.vertexColors&&a.enable(11),b.vertexAlphas&&a.enable(12),b.vertexUv1s&&a.enable(13),b.vertexUv2s&&a.enable(14),b.vertexUv3s&&a.enable(15),b.vertexTangents&&a.enable(16),b.anisotropy&&a.enable(17),b.alphaHash&&a.enable(18),b.batching&&a.enable(19),v.push(a.mask),a.disableAll(),b.fog&&a.enable(0),b.useFog&&a.enable(1),b.flatShading&&a.enable(2),b.logarithmicDepthBuffer&&a.enable(3),b.skinning&&a.enable(4),b.morphTargets&&a.enable(5),b.morphNormals&&a.enable(6),b.morphColors&&a.enable(7),b.premultipliedAlpha&&a.enable(8),b.shadowMapEnabled&&a.enable(9),b.useLegacyLights&&a.enable(10),b.doubleSided&&a.enable(11),b.flipSided&&a.enable(12),b.useDepthPacking&&a.enable(13),b.dithering&&a.enable(14),b.transmission&&a.enable(15),b.sheen&&a.enable(16),b.opaque&&a.enable(17),b.pointsUvs&&a.enable(18),b.decodeVideoTexture&&a.enable(19),v.push(a.mask)}function E(v){let b=_[v.type],z;if(b){let W=Cn[b];z=Kd.clone(W.uniforms)}else z=v.uniforms;return z}function A(v,b){let z;for(let W=0,K=c.length;W<K;W++){let P=c[W];if(P.cacheKey===b){z=P,++z.usedTimes;break}}return z===void 0&&(z=new a0(s,b,v,r),c.push(z)),z}function C(v){if(--v.usedTimes===0){let b=c.indexOf(v);c[b]=c[c.length-1],c.pop(),v.destroy()}}function w(v){l.remove(v)}function N(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:E,acquireProgram:A,releaseProgram:C,releaseShaderCache:w,programs:c,dispose:N}}function c0(){let s=new WeakMap;function t(r){let o=s.get(r);return o===void 0&&(o={},s.set(r,o)),o}function e(r){s.delete(r)}function n(r,o,a){s.get(r)[o]=a}function i(){s=new WeakMap}return{get:t,remove:e,update:n,dispose:i}}function h0(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function Oh(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Fh(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function o(u,f,p,_,g,m){let d=s[t];return d===void 0?(d={id:u.id,object:u,geometry:f,material:p,groupOrder:_,renderOrder:u.renderOrder,z:g,group:m},s[t]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=p,d.groupOrder=_,d.renderOrder=u.renderOrder,d.z=g,d.group=m),t++,d}function a(u,f,p,_,g,m){let d=o(u,f,p,_,g,m);p.transmission>0?n.push(d):p.transparent===!0?i.push(d):e.push(d)}function l(u,f,p,_,g,m){let d=o(u,f,p,_,g,m);p.transmission>0?n.unshift(d):p.transparent===!0?i.unshift(d):e.unshift(d)}function c(u,f){e.length>1&&e.sort(u||h0),n.length>1&&n.sort(f||Oh),i.length>1&&i.sort(f||Oh)}function h(){for(let u=t,f=s.length;u<f;u++){let p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:a,unshift:l,finish:h,sort:c}}function u0(){let s=new WeakMap;function t(n,i){let r=s.get(n),o;return r===void 0?(o=new Fh,s.set(n,[o])):i>=r.length?(o=new Fh,r.push(o)):o=r[i],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function f0(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new U,color:new Ht};break;case"SpotLight":e={position:new U,direction:new U,color:new Ht,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new Ht,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new Ht,groundColor:new Ht};break;case"RectAreaLight":e={color:new Ht,position:new U,halfWidth:new U,halfHeight:new U};break}return s[t.id]=e,e}}}function d0(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Zt};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Zt};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Zt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}function m0(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function g0(s,t){let e=new f0,n=d0(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)i.probe.push(new U);let r=new U,o=new ge,a=new ge;function l(h,u){let f=0,p=0,_=0;for(let W=0;W<9;W++)i.probe[W].set(0,0,0);let g=0,m=0,d=0,M=0,x=0,E=0,A=0,C=0,w=0,N=0,v=0;h.sort(m0);let b=u===!0?Math.PI:1;for(let W=0,K=h.length;W<K;W++){let P=h[W],B=P.color,G=P.intensity,H=P.distance,q=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)f+=B.r*G*b,p+=B.g*G*b,_+=B.b*G*b;else if(P.isLightProbe){for(let Y=0;Y<9;Y++)i.probe[Y].addScaledVector(P.sh.coefficients[Y],G);v++}else if(P.isDirectionalLight){let Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity*b),P.castShadow){let Z=P.shadow,Q=n.get(P);Q.shadowBias=Z.bias,Q.shadowNormalBias=Z.normalBias,Q.shadowRadius=Z.radius,Q.shadowMapSize=Z.mapSize,i.directionalShadow[g]=Q,i.directionalShadowMap[g]=q,i.directionalShadowMatrix[g]=P.shadow.matrix,E++}i.directional[g]=Y,g++}else if(P.isSpotLight){let Y=e.get(P);Y.position.setFromMatrixPosition(P.matrixWorld),Y.color.copy(B).multiplyScalar(G*b),Y.distance=H,Y.coneCos=Math.cos(P.angle),Y.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),Y.decay=P.decay,i.spot[d]=Y;let Z=P.shadow;if(P.map&&(i.spotLightMap[w]=P.map,w++,Z.updateMatrices(P),P.castShadow&&N++),i.spotLightMatrix[d]=Z.matrix,P.castShadow){let Q=n.get(P);Q.shadowBias=Z.bias,Q.shadowNormalBias=Z.normalBias,Q.shadowRadius=Z.radius,Q.shadowMapSize=Z.mapSize,i.spotShadow[d]=Q,i.spotShadowMap[d]=q,C++}d++}else if(P.isRectAreaLight){let Y=e.get(P);Y.color.copy(B).multiplyScalar(G),Y.halfWidth.set(P.width*.5,0,0),Y.halfHeight.set(0,P.height*.5,0),i.rectArea[M]=Y,M++}else if(P.isPointLight){let Y=e.get(P);if(Y.color.copy(P.color).multiplyScalar(P.intensity*b),Y.distance=P.distance,Y.decay=P.decay,P.castShadow){let Z=P.shadow,Q=n.get(P);Q.shadowBias=Z.bias,Q.shadowNormalBias=Z.normalBias,Q.shadowRadius=Z.radius,Q.shadowMapSize=Z.mapSize,Q.shadowCameraNear=Z.camera.near,Q.shadowCameraFar=Z.camera.far,i.pointShadow[m]=Q,i.pointShadowMap[m]=q,i.pointShadowMatrix[m]=P.shadow.matrix,A++}i.point[m]=Y,m++}else if(P.isHemisphereLight){let Y=e.get(P);Y.skyColor.copy(P.color).multiplyScalar(G*b),Y.groundColor.copy(P.groundColor).multiplyScalar(G*b),i.hemi[x]=Y,x++}}M>0&&(t.isWebGL2?s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ut.LTC_FLOAT_1,i.rectAreaLTC2=ut.LTC_FLOAT_2):(i.rectAreaLTC1=ut.LTC_HALF_1,i.rectAreaLTC2=ut.LTC_HALF_2):s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ut.LTC_FLOAT_1,i.rectAreaLTC2=ut.LTC_FLOAT_2):s.has("OES_texture_half_float_linear")===!0?(i.rectAreaLTC1=ut.LTC_HALF_1,i.rectAreaLTC2=ut.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),i.ambient[0]=f,i.ambient[1]=p,i.ambient[2]=_;let z=i.hash;(z.directionalLength!==g||z.pointLength!==m||z.spotLength!==d||z.rectAreaLength!==M||z.hemiLength!==x||z.numDirectionalShadows!==E||z.numPointShadows!==A||z.numSpotShadows!==C||z.numSpotMaps!==w||z.numLightProbes!==v)&&(i.directional.length=g,i.spot.length=d,i.rectArea.length=M,i.point.length=m,i.hemi.length=x,i.directionalShadow.length=E,i.directionalShadowMap.length=E,i.pointShadow.length=A,i.pointShadowMap.length=A,i.spotShadow.length=C,i.spotShadowMap.length=C,i.directionalShadowMatrix.length=E,i.pointShadowMatrix.length=A,i.spotLightMatrix.length=C+w-N,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=N,i.numLightProbes=v,z.directionalLength=g,z.pointLength=m,z.spotLength=d,z.rectAreaLength=M,z.hemiLength=x,z.numDirectionalShadows=E,z.numPointShadows=A,z.numSpotShadows=C,z.numSpotMaps=w,z.numLightProbes=v,i.version=p0++)}function c(h,u){let f=0,p=0,_=0,g=0,m=0,d=u.matrixWorldInverse;for(let M=0,x=h.length;M<x;M++){let E=h[M];if(E.isDirectionalLight){let A=i.directional[f];A.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(d),f++}else if(E.isSpotLight){let A=i.spot[_];A.position.setFromMatrixPosition(E.matrixWorld),A.position.applyMatrix4(d),A.direction.setFromMatrixPosition(E.matrixWorld),r.setFromMatrixPosition(E.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(d),_++}else if(E.isRectAreaLight){let A=i.rectArea[g];A.position.setFromMatrixPosition(E.matrixWorld),A.position.applyMatrix4(d),a.identity(),o.copy(E.matrixWorld),o.premultiply(d),a.extractRotation(o),A.halfWidth.set(E.width*.5,0,0),A.halfHeight.set(0,E.height*.5,0),A.halfWidth.applyMatrix4(a),A.halfHeight.applyMatrix4(a),g++}else if(E.isPointLight){let A=i.point[p];A.position.setFromMatrixPosition(E.matrixWorld),A.position.applyMatrix4(d),p++}else if(E.isHemisphereLight){let A=i.hemi[m];A.direction.setFromMatrixPosition(E.matrixWorld),A.direction.transformDirection(d),m++}}}return{setup:l,setupView:c,state:i}}function zh(s,t){let e=new g0(s,t),n=[],i=[];function r(){n.length=0,i.length=0}function o(u){n.push(u)}function a(u){i.push(u)}function l(u){e.setup(n,u)}function c(u){e.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:i,lights:e},setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function _0(s,t){let e=new WeakMap;function n(r,o=0){let a=e.get(r),l;return a===void 0?(l=new zh(s,t),e.set(r,[l])):o>=a.length?(l=new zh(s,t),a.push(l)):l=a[o],l}function i(){e=new WeakMap}return{get:n,dispose:i}}function y0(s,t,e){let n=new rr,i=new Zt,r=new Zt,o=new ue,a=new Ko({depthPacking:fd}),l=new Qo,c={},h=e.maxTextureSize,u={[hi]:Be,[Be]:hi,[dn]:dn},f=new qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Zt},radius:{value:4}},vertexShader:x0,fragmentShader:v0}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let _=new Wn;_.setAttribute("position",new $e(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Jt(_,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gh;let d=this.type;this.render=function(C,w,N){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||C.length===0)return;let v=s.getRenderTarget(),b=s.getActiveCubeFace(),z=s.getActiveMipmapLevel(),W=s.state;W.setBlending(oi),W.buffers.color.setClear(1,1,1,1),W.buffers.depth.setTest(!0),W.setScissorTest(!1);let K=d!==zn&&this.type===zn,P=d===zn&&this.type!==zn;for(let B=0,G=C.length;B<G;B++){let H=C[B],q=H.shadow;if(q===void 0){console.warn("THREE.WebGLShadowMap:",H,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;i.copy(q.mapSize);let Y=q.getFrameExtents();if(i.multiply(Y),r.copy(q.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/Y.x),i.x=r.x*Y.x,q.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/Y.y),i.y=r.y*Y.y,q.mapSize.y=r.y)),q.map===null||K===!0||P===!0){let Q=this.type!==zn?{minFilter:Xe,magFilter:Xe}:{};q.map!==null&&q.map.dispose(),q.map=new Hn(i.x,i.y,Q),q.map.texture.name=H.name+".shadowMap",q.camera.updateProjectionMatrix()}s.setRenderTarget(q.map),s.clear();let Z=q.getViewportCount();for(let Q=0;Q<Z;Q++){let ft=q.getViewport(Q);o.set(r.x*ft.x,r.y*ft.y,r.x*ft.z,r.y*ft.w),W.viewport(o),q.updateMatrices(H,Q),n=q.getFrustum(),E(w,N,q.camera,H,this.type)}q.isPointLightShadow!==!0&&this.type===zn&&M(q,N),q.needsUpdate=!1}d=this.type,m.needsUpdate=!1,s.setRenderTarget(v,b,z)};function M(C,w){let N=t.update(g);f.defines.VSM_SAMPLES!==C.blurSamples&&(f.defines.VSM_SAMPLES=C.blurSamples,p.defines.VSM_SAMPLES=C.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new Hn(i.x,i.y)),f.uniforms.shadow_pass.value=C.map.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,s.setRenderTarget(C.mapPass),s.clear(),s.renderBufferDirect(w,null,N,f,g,null),p.uniforms.shadow_pass.value=C.mapPass.texture,p.uniforms.resolution.value=C.mapSize,p.uniforms.radius.value=C.radius,s.setRenderTarget(C.map),s.clear(),s.renderBufferDirect(w,null,N,p,g,null)}function x(C,w,N,v){let b=null,z=N.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(z!==void 0)b=z;else if(b=N.isPointLight===!0?l:a,s.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){let W=b.uuid,K=w.uuid,P=c[W];P===void 0&&(P={},c[W]=P);let B=P[K];B===void 0&&(B=b.clone(),P[K]=B,w.addEventListener("dispose",A)),b=B}if(b.visible=w.visible,b.wireframe=w.wireframe,v===zn?b.side=w.shadowSide!==null?w.shadowSide:w.side:b.side=w.shadowSide!==null?w.shadowSide:u[w.side],b.alphaMap=w.alphaMap,b.alphaTest=w.alphaTest,b.map=w.map,b.clipShadows=w.clipShadows,b.clippingPlanes=w.clippingPlanes,b.clipIntersection=w.clipIntersection,b.displacementMap=w.displacementMap,b.displacementScale=w.displacementScale,b.displacementBias=w.displacementBias,b.wireframeLinewidth=w.wireframeLinewidth,b.linewidth=w.linewidth,N.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let W=s.properties.get(b);W.light=N}return b}function E(C,w,N,v,b){if(C.visible===!1)return;if(C.layers.test(w.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&b===zn)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,C.matrixWorld);let K=t.update(C),P=C.material;if(Array.isArray(P)){let B=K.groups;for(let G=0,H=B.length;G<H;G++){let q=B[G],Y=P[q.materialIndex];if(Y&&Y.visible){let Z=x(C,Y,v,b);C.onBeforeShadow(s,C,w,N,K,Z,q),s.renderBufferDirect(N,null,K,Z,C,q),C.onAfterShadow(s,C,w,N,K,Z,q)}}}else if(P.visible){let B=x(C,P,v,b);C.onBeforeShadow(s,C,w,N,K,B,null),s.renderBufferDirect(N,null,K,B,C,null),C.onAfterShadow(s,C,w,N,K,B,null)}}let W=C.children;for(let K=0,P=W.length;K<P;K++)E(W[K],w,N,v,b)}function A(C){C.target.removeEventListener("dispose",A);for(let N in c){let v=c[N],b=C.target.uuid;b in v&&(v[b].dispose(),delete v[b])}}}function M0(s,t,e){let n=e.isWebGL2;function i(){let R=!1,ct=new ue,ot=null,At=new ue(0,0,0,0);return{setMask:function(Ct){ot!==Ct&&!R&&(s.colorMask(Ct,Ct,Ct,Ct),ot=Ct)},setLocked:function(Ct){R=Ct},setClear:function(Ct,Qt,jt,ve,ye){ye===!0&&(Ct*=ve,Qt*=ve,jt*=ve),ct.set(Ct,Qt,jt,ve),At.equals(ct)===!1&&(s.clearColor(Ct,Qt,jt,ve),At.copy(ct))},reset:function(){R=!1,ot=null,At.set(-1,0,0,0)}}}function r(){let R=!1,ct=null,ot=null,At=null;return{setTest:function(Ct){Ct?Ft(s.DEPTH_TEST):It(s.DEPTH_TEST)},setMask:function(Ct){ct!==Ct&&!R&&(s.depthMask(Ct),ct=Ct)},setFunc:function(Ct){if(ot!==Ct){switch(Ct){case Gf:s.depthFunc(s.NEVER);break;case Hf:s.depthFunc(s.ALWAYS);break;case Wf:s.depthFunc(s.LESS);break;case $r:s.depthFunc(s.LEQUAL);break;case Xf:s.depthFunc(s.EQUAL);break;case qf:s.depthFunc(s.GEQUAL);break;case Yf:s.depthFunc(s.GREATER);break;case Jf:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ot=Ct}},setLocked:function(Ct){R=Ct},setClear:function(Ct){At!==Ct&&(s.clearDepth(Ct),At=Ct)},reset:function(){R=!1,ct=null,ot=null,At=null}}}function o(){let R=!1,ct=null,ot=null,At=null,Ct=null,Qt=null,jt=null,ve=null,ye=null;return{setTest:function(kt){R||(kt?Ft(s.STENCIL_TEST):It(s.STENCIL_TEST))},setMask:function(kt){ct!==kt&&!R&&(s.stencilMask(kt),ct=kt)},setFunc:function(kt,Me,Ze){(ot!==kt||At!==Me||Ct!==Ze)&&(s.stencilFunc(kt,Me,Ze),ot=kt,At=Me,Ct=Ze)},setOp:function(kt,Me,Ze){(Qt!==kt||jt!==Me||ve!==Ze)&&(s.stencilOp(kt,Me,Ze),Qt=kt,jt=Me,ve=Ze)},setLocked:function(kt){R=kt},setClear:function(kt){ye!==kt&&(s.clearStencil(kt),ye=kt)},reset:function(){R=!1,ct=null,ot=null,At=null,Ct=null,Qt=null,jt=null,ve=null,ye=null}}}let a=new i,l=new r,c=new o,h=new WeakMap,u=new WeakMap,f={},p={},_=new WeakMap,g=[],m=null,d=!1,M=null,x=null,E=null,A=null,C=null,w=null,N=null,v=new Ht(0,0,0),b=0,z=!1,W=null,K=null,P=null,B=null,G=null,H=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),q=!1,Y=0,Z=s.getParameter(s.VERSION);Z.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(Z)[1]),q=Y>=1):Z.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),q=Y>=2);let Q=null,ft={},X=s.getParameter(s.SCISSOR_BOX),J=s.getParameter(s.VIEWPORT),lt=new ue().fromArray(X),St=new ue().fromArray(J);function vt(R,ct,ot,At){let Ct=new Uint8Array(4),Qt=s.createTexture();s.bindTexture(R,Qt),s.texParameteri(R,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(R,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let jt=0;jt<ot;jt++)n&&(R===s.TEXTURE_3D||R===s.TEXTURE_2D_ARRAY)?s.texImage3D(ct,0,s.RGBA,1,1,At,0,s.RGBA,s.UNSIGNED_BYTE,Ct):s.texImage2D(ct+jt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Ct);return Qt}let Lt={};Lt[s.TEXTURE_2D]=vt(s.TEXTURE_2D,s.TEXTURE_2D,1),Lt[s.TEXTURE_CUBE_MAP]=vt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Lt[s.TEXTURE_2D_ARRAY]=vt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Lt[s.TEXTURE_3D]=vt(s.TEXTURE_3D,s.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),l.setClear(1),c.setClear(0),Ft(s.DEPTH_TEST),l.setFunc($r),Et(!1),T(_c),Ft(s.CULL_FACE),Mt(oi);function Ft(R){f[R]!==!0&&(s.enable(R),f[R]=!0)}function It(R){f[R]!==!1&&(s.disable(R),f[R]=!1)}function qt(R,ct){return p[R]!==ct?(s.bindFramebuffer(R,ct),p[R]=ct,n&&(R===s.DRAW_FRAMEBUFFER&&(p[s.FRAMEBUFFER]=ct),R===s.FRAMEBUFFER&&(p[s.DRAW_FRAMEBUFFER]=ct)),!0):!1}function k(R,ct){let ot=g,At=!1;if(R)if(ot=_.get(ct),ot===void 0&&(ot=[],_.set(ct,ot)),R.isWebGLMultipleRenderTargets){let Ct=R.texture;if(ot.length!==Ct.length||ot[0]!==s.COLOR_ATTACHMENT0){for(let Qt=0,jt=Ct.length;Qt<jt;Qt++)ot[Qt]=s.COLOR_ATTACHMENT0+Qt;ot.length=Ct.length,At=!0}}else ot[0]!==s.COLOR_ATTACHMENT0&&(ot[0]=s.COLOR_ATTACHMENT0,At=!0);else ot[0]!==s.BACK&&(ot[0]=s.BACK,At=!0);At&&(e.isWebGL2?s.drawBuffers(ot):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(ot))}function Ie(R){return m!==R?(s.useProgram(R),m=R,!0):!1}let wt={[Ii]:s.FUNC_ADD,[Af]:s.FUNC_SUBTRACT,[Cf]:s.FUNC_REVERSE_SUBTRACT};if(n)wt[Mc]=s.MIN,wt[Sc]=s.MAX;else{let R=t.get("EXT_blend_minmax");R!==null&&(wt[Mc]=R.MIN_EXT,wt[Sc]=R.MAX_EXT)}let gt={[Rf]:s.ZERO,[Pf]:s.ONE,[Lf]:s.SRC_COLOR,[Do]:s.SRC_ALPHA,[Ff]:s.SRC_ALPHA_SATURATE,[Nf]:s.DST_COLOR,[Df]:s.DST_ALPHA,[If]:s.ONE_MINUS_SRC_COLOR,[Uo]:s.ONE_MINUS_SRC_ALPHA,[Of]:s.ONE_MINUS_DST_COLOR,[Uf]:s.ONE_MINUS_DST_ALPHA,[zf]:s.CONSTANT_COLOR,[Bf]:s.ONE_MINUS_CONSTANT_COLOR,[kf]:s.CONSTANT_ALPHA,[Vf]:s.ONE_MINUS_CONSTANT_ALPHA};function Mt(R,ct,ot,At,Ct,Qt,jt,ve,ye,kt){if(R===oi){d===!0&&(It(s.BLEND),d=!1);return}if(d===!1&&(Ft(s.BLEND),d=!0),R!==Ef){if(R!==M||kt!==z){if((x!==Ii||C!==Ii)&&(s.blendEquation(s.FUNC_ADD),x=Ii,C=Ii),kt)switch(R){case xs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xc:s.blendFunc(s.ONE,s.ONE);break;case vc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case yc:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}else switch(R){case xs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case xc:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case vc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case yc:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",R);break}E=null,A=null,w=null,N=null,v.set(0,0,0),b=0,M=R,z=kt}return}Ct=Ct||ct,Qt=Qt||ot,jt=jt||At,(ct!==x||Ct!==C)&&(s.blendEquationSeparate(wt[ct],wt[Ct]),x=ct,C=Ct),(ot!==E||At!==A||Qt!==w||jt!==N)&&(s.blendFuncSeparate(gt[ot],gt[At],gt[Qt],gt[jt]),E=ot,A=At,w=Qt,N=jt),(ve.equals(v)===!1||ye!==b)&&(s.blendColor(ve.r,ve.g,ve.b,ye),v.copy(ve),b=ye),M=R,z=!1}function oe(R,ct){R.side===dn?It(s.CULL_FACE):Ft(s.CULL_FACE);let ot=R.side===Be;ct&&(ot=!ot),Et(ot),R.blending===xs&&R.transparent===!1?Mt(oi):Mt(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),l.setFunc(R.depthFunc),l.setTest(R.depthTest),l.setMask(R.depthWrite),a.setMask(R.colorWrite);let At=R.stencilWrite;c.setTest(At),At&&(c.setMask(R.stencilWriteMask),c.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),c.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),V(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?Ft(s.SAMPLE_ALPHA_TO_COVERAGE):It(s.SAMPLE_ALPHA_TO_COVERAGE)}function Et(R){W!==R&&(R?s.frontFace(s.CW):s.frontFace(s.CCW),W=R)}function T(R){R!==Tf?(Ft(s.CULL_FACE),R!==K&&(R===_c?s.cullFace(s.BACK):R===wf?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):It(s.CULL_FACE),K=R}function S(R){R!==P&&(q&&s.lineWidth(R),P=R)}function V(R,ct,ot){R?(Ft(s.POLYGON_OFFSET_FILL),(B!==ct||G!==ot)&&(s.polygonOffset(ct,ot),B=ct,G=ot)):It(s.POLYGON_OFFSET_FILL)}function it(R){R?Ft(s.SCISSOR_TEST):It(s.SCISSOR_TEST)}function j(R){R===void 0&&(R=s.TEXTURE0+H-1),Q!==R&&(s.activeTexture(R),Q=R)}function tt(R,ct,ot){ot===void 0&&(Q===null?ot=s.TEXTURE0+H-1:ot=Q);let At=ft[ot];At===void 0&&(At={type:void 0,texture:void 0},ft[ot]=At),(At.type!==R||At.texture!==ct)&&(Q!==ot&&(s.activeTexture(ot),Q=ot),s.bindTexture(R,ct||Lt[R]),At.type=R,At.texture=ct)}function bt(){let R=ft[Q];R!==void 0&&R.type!==void 0&&(s.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function dt(){try{s.compressedTexImage2D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function _t(){try{s.compressedTexImage3D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Dt(){try{s.texSubImage2D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Vt(){try{s.texSubImage3D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function et(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function $t(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function zt(){try{s.texStorage2D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Nt(){try{s.texStorage3D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Tt(){try{s.texImage2D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function mt(){try{s.texImage3D.apply(s,arguments)}catch(R){console.error("THREE.WebGLState:",R)}}function Bt(R){lt.equals(R)===!1&&(s.scissor(R.x,R.y,R.z,R.w),lt.copy(R))}function Kt(R){St.equals(R)===!1&&(s.viewport(R.x,R.y,R.z,R.w),St.copy(R))}function ae(R,ct){let ot=u.get(ct);ot===void 0&&(ot=new WeakMap,u.set(ct,ot));let At=ot.get(R);At===void 0&&(At=s.getUniformBlockIndex(ct,R.name),ot.set(R,At))}function Gt(R,ct){let At=u.get(ct).get(R);h.get(ct)!==At&&(s.uniformBlockBinding(ct,At,R.__bindingPointIndex),h.set(ct,At))}function nt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),n===!0&&(s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null)),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),f={},Q=null,ft={},p={},_=new WeakMap,g=[],m=null,d=!1,M=null,x=null,E=null,A=null,C=null,w=null,N=null,v=new Ht(0,0,0),b=0,z=!1,W=null,K=null,P=null,B=null,G=null,lt.set(0,0,s.canvas.width,s.canvas.height),St.set(0,0,s.canvas.width,s.canvas.height),a.reset(),l.reset(),c.reset()}return{buffers:{color:a,depth:l,stencil:c},enable:Ft,disable:It,bindFramebuffer:qt,drawBuffers:k,useProgram:Ie,setBlending:Mt,setMaterial:oe,setFlipSided:Et,setCullFace:T,setLineWidth:S,setPolygonOffset:V,setScissorTest:it,activeTexture:j,bindTexture:tt,unbindTexture:bt,compressedTexImage2D:dt,compressedTexImage3D:_t,texImage2D:Tt,texImage3D:mt,updateUBOMapping:ae,uniformBlockBinding:Gt,texStorage2D:zt,texStorage3D:Nt,texSubImage2D:Dt,texSubImage3D:Vt,compressedTexSubImage2D:et,compressedTexSubImage3D:$t,scissor:Bt,viewport:Kt,reset:nt}}function S0(s,t,e,n,i,r,o){let a=i.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,u,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(T,S){return p?new OffscreenCanvas(T,S):sa("canvas")}function g(T,S,V,it){let j=1;if((T.width>it||T.height>it)&&(j=it/Math.max(T.width,T.height)),j<1||S===!0)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap){let tt=S?ia:Math.floor,bt=tt(j*T.width),dt=tt(j*T.height);u===void 0&&(u=_(bt,dt));let _t=V?_(bt,dt):u;return _t.width=bt,_t.height=dt,_t.getContext("2d").drawImage(T,0,0,bt,dt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+T.width+"x"+T.height+") to ("+bt+"x"+dt+")."),_t}else return"data"in T&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+T.width+"x"+T.height+")."),T;return T}function m(T){return Bo(T.width)&&Bo(T.height)}function d(T){return a?!1:T.wrapS!==Tn||T.wrapT!==Tn||T.minFilter!==Xe&&T.minFilter!==fn}function M(T,S){return T.generateMipmaps&&S&&T.minFilter!==Xe&&T.minFilter!==fn}function x(T){s.generateMipmap(T)}function E(T,S,V,it,j=!1){if(a===!1)return S;if(T!==null){if(s[T]!==void 0)return s[T];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let tt=S;if(S===s.RED&&(V===s.FLOAT&&(tt=s.R32F),V===s.HALF_FLOAT&&(tt=s.R16F),V===s.UNSIGNED_BYTE&&(tt=s.R8)),S===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&(tt=s.R8UI),V===s.UNSIGNED_SHORT&&(tt=s.R16UI),V===s.UNSIGNED_INT&&(tt=s.R32UI),V===s.BYTE&&(tt=s.R8I),V===s.SHORT&&(tt=s.R16I),V===s.INT&&(tt=s.R32I)),S===s.RG&&(V===s.FLOAT&&(tt=s.RG32F),V===s.HALF_FLOAT&&(tt=s.RG16F),V===s.UNSIGNED_BYTE&&(tt=s.RG8)),S===s.RGBA){let bt=j?jr:ne.getTransfer(it);V===s.FLOAT&&(tt=s.RGBA32F),V===s.HALF_FLOAT&&(tt=s.RGBA16F),V===s.UNSIGNED_BYTE&&(tt=bt===ce?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT_4_4_4_4&&(tt=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&(tt=s.RGB5_A1)}return(tt===s.R16F||tt===s.R32F||tt===s.RG16F||tt===s.RG32F||tt===s.RGBA16F||tt===s.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function A(T,S,V){return M(T,V)===!0||T.isFramebufferTexture&&T.minFilter!==Xe&&T.minFilter!==fn?Math.log2(Math.max(S.width,S.height))+1:T.mipmaps!==void 0&&T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?S.mipmaps.length:1}function C(T){return T===Xe||T===bc||T===Qa?s.NEAREST:s.LINEAR}function w(T){let S=T.target;S.removeEventListener("dispose",w),v(S),S.isVideoTexture&&h.delete(S)}function N(T){let S=T.target;S.removeEventListener("dispose",N),z(S)}function v(T){let S=n.get(T);if(S.__webglInit===void 0)return;let V=T.source,it=f.get(V);if(it){let j=it[S.__cacheKey];j.usedTimes--,j.usedTimes===0&&b(T),Object.keys(it).length===0&&f.delete(V)}n.remove(T)}function b(T){let S=n.get(T);s.deleteTexture(S.__webglTexture);let V=T.source,it=f.get(V);delete it[S.__cacheKey],o.memory.textures--}function z(T){let S=T.texture,V=n.get(T),it=n.get(S);if(it.__webglTexture!==void 0&&(s.deleteTexture(it.__webglTexture),o.memory.textures--),T.depthTexture&&T.depthTexture.dispose(),T.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(V.__webglFramebuffer[j]))for(let tt=0;tt<V.__webglFramebuffer[j].length;tt++)s.deleteFramebuffer(V.__webglFramebuffer[j][tt]);else s.deleteFramebuffer(V.__webglFramebuffer[j]);V.__webglDepthbuffer&&s.deleteRenderbuffer(V.__webglDepthbuffer[j])}else{if(Array.isArray(V.__webglFramebuffer))for(let j=0;j<V.__webglFramebuffer.length;j++)s.deleteFramebuffer(V.__webglFramebuffer[j]);else s.deleteFramebuffer(V.__webglFramebuffer);if(V.__webglDepthbuffer&&s.deleteRenderbuffer(V.__webglDepthbuffer),V.__webglMultisampledFramebuffer&&s.deleteFramebuffer(V.__webglMultisampledFramebuffer),V.__webglColorRenderbuffer)for(let j=0;j<V.__webglColorRenderbuffer.length;j++)V.__webglColorRenderbuffer[j]&&s.deleteRenderbuffer(V.__webglColorRenderbuffer[j]);V.__webglDepthRenderbuffer&&s.deleteRenderbuffer(V.__webglDepthRenderbuffer)}if(T.isWebGLMultipleRenderTargets)for(let j=0,tt=S.length;j<tt;j++){let bt=n.get(S[j]);bt.__webglTexture&&(s.deleteTexture(bt.__webglTexture),o.memory.textures--),n.remove(S[j])}n.remove(S),n.remove(T)}let W=0;function K(){W=0}function P(){let T=W;return T>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+T+" texture units while this GPU supports only "+i.maxTextures),W+=1,T}function B(T){let S=[];return S.push(T.wrapS),S.push(T.wrapT),S.push(T.wrapR||0),S.push(T.magFilter),S.push(T.minFilter),S.push(T.anisotropy),S.push(T.internalFormat),S.push(T.format),S.push(T.type),S.push(T.generateMipmaps),S.push(T.premultiplyAlpha),S.push(T.flipY),S.push(T.unpackAlignment),S.push(T.colorSpace),S.join()}function G(T,S){let V=n.get(T);if(T.isVideoTexture&&oe(T),T.isRenderTargetTexture===!1&&T.version>0&&V.__version!==T.version){let it=T.image;if(it===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{lt(V,T,S);return}}e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+S)}function H(T,S){let V=n.get(T);if(T.version>0&&V.__version!==T.version){lt(V,T,S);return}e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+S)}function q(T,S){let V=n.get(T);if(T.version>0&&V.__version!==T.version){lt(V,T,S);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+S)}function Y(T,S){let V=n.get(T);if(T.version>0&&V.__version!==T.version){St(V,T,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+S)}let Z={[tr]:s.REPEAT,[Tn]:s.CLAMP_TO_EDGE,[Fo]:s.MIRRORED_REPEAT},Q={[Xe]:s.NEAREST,[bc]:s.NEAREST_MIPMAP_NEAREST,[Qa]:s.NEAREST_MIPMAP_LINEAR,[fn]:s.LINEAR,[nd]:s.LINEAR_MIPMAP_NEAREST,[er]:s.LINEAR_MIPMAP_LINEAR},ft={[pd]:s.NEVER,[yd]:s.ALWAYS,[md]:s.LESS,[tu]:s.LEQUAL,[gd]:s.EQUAL,[vd]:s.GEQUAL,[_d]:s.GREATER,[xd]:s.NOTEQUAL};function X(T,S,V){if(V?(s.texParameteri(T,s.TEXTURE_WRAP_S,Z[S.wrapS]),s.texParameteri(T,s.TEXTURE_WRAP_T,Z[S.wrapT]),(T===s.TEXTURE_3D||T===s.TEXTURE_2D_ARRAY)&&s.texParameteri(T,s.TEXTURE_WRAP_R,Z[S.wrapR]),s.texParameteri(T,s.TEXTURE_MAG_FILTER,Q[S.magFilter]),s.texParameteri(T,s.TEXTURE_MIN_FILTER,Q[S.minFilter])):(s.texParameteri(T,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(T,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),(T===s.TEXTURE_3D||T===s.TEXTURE_2D_ARRAY)&&s.texParameteri(T,s.TEXTURE_WRAP_R,s.CLAMP_TO_EDGE),(S.wrapS!==Tn||S.wrapT!==Tn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),s.texParameteri(T,s.TEXTURE_MAG_FILTER,C(S.magFilter)),s.texParameteri(T,s.TEXTURE_MIN_FILTER,C(S.minFilter)),S.minFilter!==Xe&&S.minFilter!==fn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),S.compareFunction&&(s.texParameteri(T,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(T,s.TEXTURE_COMPARE_FUNC,ft[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){let it=t.get("EXT_texture_filter_anisotropic");if(S.magFilter===Xe||S.minFilter!==Qa&&S.minFilter!==er||S.type===ai&&t.has("OES_texture_float_linear")===!1||a===!1&&S.type===nr&&t.has("OES_texture_half_float_linear")===!1)return;(S.anisotropy>1||n.get(S).__currentAnisotropy)&&(s.texParameterf(T,it.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy)}}function J(T,S){let V=!1;T.__webglInit===void 0&&(T.__webglInit=!0,S.addEventListener("dispose",w));let it=S.source,j=f.get(it);j===void 0&&(j={},f.set(it,j));let tt=B(S);if(tt!==T.__cacheKey){j[tt]===void 0&&(j[tt]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,V=!0),j[tt].usedTimes++;let bt=j[T.__cacheKey];bt!==void 0&&(j[T.__cacheKey].usedTimes--,bt.usedTimes===0&&b(S)),T.__cacheKey=tt,T.__webglTexture=j[tt].texture}return V}function lt(T,S,V){let it=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(it=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(it=s.TEXTURE_3D);let j=J(T,S),tt=S.source;e.bindTexture(it,T.__webglTexture,s.TEXTURE0+V);let bt=n.get(tt);if(tt.version!==bt.__version||j===!0){e.activeTexture(s.TEXTURE0+V);let dt=ne.getPrimaries(ne.workingColorSpace),_t=S.colorSpace===pn?null:ne.getPrimaries(S.colorSpace),Dt=S.colorSpace===pn||dt===_t?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt);let Vt=d(S)&&m(S.image)===!1,et=g(S.image,Vt,!1,i.maxTextureSize);et=Et(S,et);let $t=m(et)||a,zt=r.convert(S.format,S.colorSpace),Nt=r.convert(S.type),Tt=E(S.internalFormat,zt,Nt,S.colorSpace,S.isVideoTexture);X(it,S,$t);let mt,Bt=S.mipmaps,Kt=a&&S.isVideoTexture!==!0&&Tt!==Kh,ae=bt.__version===void 0||j===!0,Gt=A(S,et,$t);if(S.isDepthTexture)Tt=s.DEPTH_COMPONENT,a?S.type===ai?Tt=s.DEPTH_COMPONENT32F:S.type===ri?Tt=s.DEPTH_COMPONENT24:S.type===Ui?Tt=s.DEPTH24_STENCIL8:Tt=s.DEPTH_COMPONENT16:S.type===ai&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),S.format===Ni&&Tt===s.DEPTH_COMPONENT&&S.type!==_l&&S.type!==ri&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),S.type=ri,Nt=r.convert(S.type)),S.format===bs&&Tt===s.DEPTH_COMPONENT&&(Tt=s.DEPTH_STENCIL,S.type!==Ui&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),S.type=Ui,Nt=r.convert(S.type))),ae&&(Kt?e.texStorage2D(s.TEXTURE_2D,1,Tt,et.width,et.height):e.texImage2D(s.TEXTURE_2D,0,Tt,et.width,et.height,0,zt,Nt,null));else if(S.isDataTexture)if(Bt.length>0&&$t){Kt&&ae&&e.texStorage2D(s.TEXTURE_2D,Gt,Tt,Bt[0].width,Bt[0].height);for(let nt=0,R=Bt.length;nt<R;nt++)mt=Bt[nt],Kt?e.texSubImage2D(s.TEXTURE_2D,nt,0,0,mt.width,mt.height,zt,Nt,mt.data):e.texImage2D(s.TEXTURE_2D,nt,Tt,mt.width,mt.height,0,zt,Nt,mt.data);S.generateMipmaps=!1}else Kt?(ae&&e.texStorage2D(s.TEXTURE_2D,Gt,Tt,et.width,et.height),e.texSubImage2D(s.TEXTURE_2D,0,0,0,et.width,et.height,zt,Nt,et.data)):e.texImage2D(s.TEXTURE_2D,0,Tt,et.width,et.height,0,zt,Nt,et.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Kt&&ae&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,Tt,Bt[0].width,Bt[0].height,et.depth);for(let nt=0,R=Bt.length;nt<R;nt++)mt=Bt[nt],S.format!==wn?zt!==null?Kt?e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,mt.width,mt.height,et.depth,zt,mt.data,0,0):e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,nt,Tt,mt.width,mt.height,et.depth,0,mt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Kt?e.texSubImage3D(s.TEXTURE_2D_ARRAY,nt,0,0,0,mt.width,mt.height,et.depth,zt,Nt,mt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,nt,Tt,mt.width,mt.height,et.depth,0,zt,Nt,mt.data)}else{Kt&&ae&&e.texStorage2D(s.TEXTURE_2D,Gt,Tt,Bt[0].width,Bt[0].height);for(let nt=0,R=Bt.length;nt<R;nt++)mt=Bt[nt],S.format!==wn?zt!==null?Kt?e.compressedTexSubImage2D(s.TEXTURE_2D,nt,0,0,mt.width,mt.height,zt,mt.data):e.compressedTexImage2D(s.TEXTURE_2D,nt,Tt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Kt?e.texSubImage2D(s.TEXTURE_2D,nt,0,0,mt.width,mt.height,zt,Nt,mt.data):e.texImage2D(s.TEXTURE_2D,nt,Tt,mt.width,mt.height,0,zt,Nt,mt.data)}else if(S.isDataArrayTexture)Kt?(ae&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,Tt,et.width,et.height,et.depth),e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,zt,Nt,et.data)):e.texImage3D(s.TEXTURE_2D_ARRAY,0,Tt,et.width,et.height,et.depth,0,zt,Nt,et.data);else if(S.isData3DTexture)Kt?(ae&&e.texStorage3D(s.TEXTURE_3D,Gt,Tt,et.width,et.height,et.depth),e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,zt,Nt,et.data)):e.texImage3D(s.TEXTURE_3D,0,Tt,et.width,et.height,et.depth,0,zt,Nt,et.data);else if(S.isFramebufferTexture){if(ae)if(Kt)e.texStorage2D(s.TEXTURE_2D,Gt,Tt,et.width,et.height);else{let nt=et.width,R=et.height;for(let ct=0;ct<Gt;ct++)e.texImage2D(s.TEXTURE_2D,ct,Tt,nt,R,0,zt,Nt,null),nt>>=1,R>>=1}}else if(Bt.length>0&&$t){Kt&&ae&&e.texStorage2D(s.TEXTURE_2D,Gt,Tt,Bt[0].width,Bt[0].height);for(let nt=0,R=Bt.length;nt<R;nt++)mt=Bt[nt],Kt?e.texSubImage2D(s.TEXTURE_2D,nt,0,0,zt,Nt,mt):e.texImage2D(s.TEXTURE_2D,nt,Tt,zt,Nt,mt);S.generateMipmaps=!1}else Kt?(ae&&e.texStorage2D(s.TEXTURE_2D,Gt,Tt,et.width,et.height),e.texSubImage2D(s.TEXTURE_2D,0,0,0,zt,Nt,et)):e.texImage2D(s.TEXTURE_2D,0,Tt,zt,Nt,et);M(S,$t)&&x(it),bt.__version=tt.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function St(T,S,V){if(S.image.length!==6)return;let it=J(T,S),j=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,T.__webglTexture,s.TEXTURE0+V);let tt=n.get(j);if(j.version!==tt.__version||it===!0){e.activeTexture(s.TEXTURE0+V);let bt=ne.getPrimaries(ne.workingColorSpace),dt=S.colorSpace===pn?null:ne.getPrimaries(S.colorSpace),_t=S.colorSpace===pn||bt===dt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,_t);let Dt=S.isCompressedTexture||S.image[0].isCompressedTexture,Vt=S.image[0]&&S.image[0].isDataTexture,et=[];for(let nt=0;nt<6;nt++)!Dt&&!Vt?et[nt]=g(S.image[nt],!1,!0,i.maxCubemapSize):et[nt]=Vt?S.image[nt].image:S.image[nt],et[nt]=Et(S,et[nt]);let $t=et[0],zt=m($t)||a,Nt=r.convert(S.format,S.colorSpace),Tt=r.convert(S.type),mt=E(S.internalFormat,Nt,Tt,S.colorSpace),Bt=a&&S.isVideoTexture!==!0,Kt=tt.__version===void 0||it===!0,ae=A(S,$t,zt);X(s.TEXTURE_CUBE_MAP,S,zt);let Gt;if(Dt){Bt&&Kt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ae,mt,$t.width,$t.height);for(let nt=0;nt<6;nt++){Gt=et[nt].mipmaps;for(let R=0;R<Gt.length;R++){let ct=Gt[R];S.format!==wn?Nt!==null?Bt?e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R,0,0,ct.width,ct.height,Nt,ct.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R,mt,ct.width,ct.height,0,ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Bt?e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R,0,0,ct.width,ct.height,Nt,Tt,ct.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R,mt,ct.width,ct.height,0,Nt,Tt,ct.data)}}}else{Gt=S.mipmaps,Bt&&Kt&&(Gt.length>0&&ae++,e.texStorage2D(s.TEXTURE_CUBE_MAP,ae,mt,et[0].width,et[0].height));for(let nt=0;nt<6;nt++)if(Vt){Bt?e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,et[nt].width,et[nt].height,Nt,Tt,et[nt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,mt,et[nt].width,et[nt].height,0,Nt,Tt,et[nt].data);for(let R=0;R<Gt.length;R++){let ot=Gt[R].image[nt].image;Bt?e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R+1,0,0,ot.width,ot.height,Nt,Tt,ot.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R+1,mt,ot.width,ot.height,0,Nt,Tt,ot.data)}}else{Bt?e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,Nt,Tt,et[nt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,mt,Nt,Tt,et[nt]);for(let R=0;R<Gt.length;R++){let ct=Gt[R];Bt?e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R+1,0,0,Nt,Tt,ct.image[nt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+nt,R+1,mt,Nt,Tt,ct.image[nt])}}}M(S,zt)&&x(s.TEXTURE_CUBE_MAP),tt.__version=j.version,S.onUpdate&&S.onUpdate(S)}T.__version=S.version}function vt(T,S,V,it,j,tt){let bt=r.convert(V.format,V.colorSpace),dt=r.convert(V.type),_t=E(V.internalFormat,bt,dt,V.colorSpace);if(!n.get(S).__hasExternalTextures){let Vt=Math.max(1,S.width>>tt),et=Math.max(1,S.height>>tt);j===s.TEXTURE_3D||j===s.TEXTURE_2D_ARRAY?e.texImage3D(j,tt,_t,Vt,et,S.depth,0,bt,dt,null):e.texImage2D(j,tt,_t,Vt,et,0,bt,dt,null)}e.bindFramebuffer(s.FRAMEBUFFER,T),Mt(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,it,j,n.get(V).__webglTexture,0,gt(S)):(j===s.TEXTURE_2D||j>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,it,j,n.get(V).__webglTexture,tt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Lt(T,S,V){if(s.bindRenderbuffer(s.RENDERBUFFER,T),S.depthBuffer&&!S.stencilBuffer){let it=a===!0?s.DEPTH_COMPONENT24:s.DEPTH_COMPONENT16;if(V||Mt(S)){let j=S.depthTexture;j&&j.isDepthTexture&&(j.type===ai?it=s.DEPTH_COMPONENT32F:j.type===ri&&(it=s.DEPTH_COMPONENT24));let tt=gt(S);Mt(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,tt,it,S.width,S.height):s.renderbufferStorageMultisample(s.RENDERBUFFER,tt,it,S.width,S.height)}else s.renderbufferStorage(s.RENDERBUFFER,it,S.width,S.height);s.framebufferRenderbuffer(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.RENDERBUFFER,T)}else if(S.depthBuffer&&S.stencilBuffer){let it=gt(S);V&&Mt(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,it,s.DEPTH24_STENCIL8,S.width,S.height):Mt(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,it,s.DEPTH24_STENCIL8,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,s.DEPTH_STENCIL,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.RENDERBUFFER,T)}else{let it=S.isWebGLMultipleRenderTargets===!0?S.texture:[S.texture];for(let j=0;j<it.length;j++){let tt=it[j],bt=r.convert(tt.format,tt.colorSpace),dt=r.convert(tt.type),_t=E(tt.internalFormat,bt,dt,tt.colorSpace),Dt=gt(S);V&&Mt(S)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Dt,_t,S.width,S.height):Mt(S)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Dt,_t,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,_t,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Ft(T,S){if(S&&S.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,T),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(S.depthTexture).__webglTexture||S.depthTexture.image.width!==S.width||S.depthTexture.image.height!==S.height)&&(S.depthTexture.image.width=S.width,S.depthTexture.image.height=S.height,S.depthTexture.needsUpdate=!0),G(S.depthTexture,0);let it=n.get(S.depthTexture).__webglTexture,j=gt(S);if(S.depthTexture.format===Ni)Mt(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,it,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,it,0);else if(S.depthTexture.format===bs)Mt(S)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,it,0,j):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,it,0);else throw new Error("Unknown depthTexture format")}function It(T){let S=n.get(T),V=T.isWebGLCubeRenderTarget===!0;if(T.depthTexture&&!S.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");Ft(S.__webglFramebuffer,T)}else if(V){S.__webglDepthbuffer=[];for(let it=0;it<6;it++)e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[it]),S.__webglDepthbuffer[it]=s.createRenderbuffer(),Lt(S.__webglDepthbuffer[it],T,!1)}else e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer=s.createRenderbuffer(),Lt(S.__webglDepthbuffer,T,!1);e.bindFramebuffer(s.FRAMEBUFFER,null)}function qt(T,S,V){let it=n.get(T);S!==void 0&&vt(it.__webglFramebuffer,T,T.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&It(T)}function k(T){let S=T.texture,V=n.get(T),it=n.get(S);T.addEventListener("dispose",N),T.isWebGLMultipleRenderTargets!==!0&&(it.__webglTexture===void 0&&(it.__webglTexture=s.createTexture()),it.__version=S.version,o.memory.textures++);let j=T.isWebGLCubeRenderTarget===!0,tt=T.isWebGLMultipleRenderTargets===!0,bt=m(T)||a;if(j){V.__webglFramebuffer=[];for(let dt=0;dt<6;dt++)if(a&&S.mipmaps&&S.mipmaps.length>0){V.__webglFramebuffer[dt]=[];for(let _t=0;_t<S.mipmaps.length;_t++)V.__webglFramebuffer[dt][_t]=s.createFramebuffer()}else V.__webglFramebuffer[dt]=s.createFramebuffer()}else{if(a&&S.mipmaps&&S.mipmaps.length>0){V.__webglFramebuffer=[];for(let dt=0;dt<S.mipmaps.length;dt++)V.__webglFramebuffer[dt]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(tt)if(i.drawBuffers){let dt=T.texture;for(let _t=0,Dt=dt.length;_t<Dt;_t++){let Vt=n.get(dt[_t]);Vt.__webglTexture===void 0&&(Vt.__webglTexture=s.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&T.samples>0&&Mt(T)===!1){let dt=tt?S:[S];V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let _t=0;_t<dt.length;_t++){let Dt=dt[_t];V.__webglColorRenderbuffer[_t]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[_t]);let Vt=r.convert(Dt.format,Dt.colorSpace),et=r.convert(Dt.type),$t=E(Dt.internalFormat,Vt,et,Dt.colorSpace,T.isXRRenderTarget===!0),zt=gt(T);s.renderbufferStorageMultisample(s.RENDERBUFFER,zt,$t,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.RENDERBUFFER,V.__webglColorRenderbuffer[_t])}s.bindRenderbuffer(s.RENDERBUFFER,null),T.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),Lt(V.__webglDepthRenderbuffer,T,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(j){e.bindTexture(s.TEXTURE_CUBE_MAP,it.__webglTexture),X(s.TEXTURE_CUBE_MAP,S,bt);for(let dt=0;dt<6;dt++)if(a&&S.mipmaps&&S.mipmaps.length>0)for(let _t=0;_t<S.mipmaps.length;_t++)vt(V.__webglFramebuffer[dt][_t],T,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,_t);else vt(V.__webglFramebuffer[dt],T,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0);M(S,bt)&&x(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(tt){let dt=T.texture;for(let _t=0,Dt=dt.length;_t<Dt;_t++){let Vt=dt[_t],et=n.get(Vt);e.bindTexture(s.TEXTURE_2D,et.__webglTexture),X(s.TEXTURE_2D,Vt,bt),vt(V.__webglFramebuffer,T,Vt,s.COLOR_ATTACHMENT0+_t,s.TEXTURE_2D,0),M(Vt,bt)&&x(s.TEXTURE_2D)}e.unbindTexture()}else{let dt=s.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(a?dt=T.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(dt,it.__webglTexture),X(dt,S,bt),a&&S.mipmaps&&S.mipmaps.length>0)for(let _t=0;_t<S.mipmaps.length;_t++)vt(V.__webglFramebuffer[_t],T,S,s.COLOR_ATTACHMENT0,dt,_t);else vt(V.__webglFramebuffer,T,S,s.COLOR_ATTACHMENT0,dt,0);M(S,bt)&&x(dt),e.unbindTexture()}T.depthBuffer&&It(T)}function Ie(T){let S=m(T)||a,V=T.isWebGLMultipleRenderTargets===!0?T.texture:[T.texture];for(let it=0,j=V.length;it<j;it++){let tt=V[it];if(M(tt,S)){let bt=T.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:s.TEXTURE_2D,dt=n.get(tt).__webglTexture;e.bindTexture(bt,dt),x(bt),e.unbindTexture()}}}function wt(T){if(a&&T.samples>0&&Mt(T)===!1){let S=T.isWebGLMultipleRenderTargets?T.texture:[T.texture],V=T.width,it=T.height,j=s.COLOR_BUFFER_BIT,tt=[],bt=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,dt=n.get(T),_t=T.isWebGLMultipleRenderTargets===!0;if(_t)for(let Dt=0;Dt<S.length;Dt++)e.bindFramebuffer(s.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,dt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,dt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,dt.__webglFramebuffer);for(let Dt=0;Dt<S.length;Dt++){tt.push(s.COLOR_ATTACHMENT0+Dt),T.depthBuffer&&tt.push(bt);let Vt=dt.__ignoreDepthValues!==void 0?dt.__ignoreDepthValues:!1;if(Vt===!1&&(T.depthBuffer&&(j|=s.DEPTH_BUFFER_BIT),T.stencilBuffer&&(j|=s.STENCIL_BUFFER_BIT)),_t&&s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,dt.__webglColorRenderbuffer[Dt]),Vt===!0&&(s.invalidateFramebuffer(s.READ_FRAMEBUFFER,[bt]),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[bt])),_t){let et=n.get(S[Dt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,et,0)}s.blitFramebuffer(0,0,V,it,0,0,V,it,j,s.NEAREST),c&&s.invalidateFramebuffer(s.READ_FRAMEBUFFER,tt)}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),_t)for(let Dt=0;Dt<S.length;Dt++){e.bindFramebuffer(s.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.RENDERBUFFER,dt.__webglColorRenderbuffer[Dt]);let Vt=n.get(S[Dt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,dt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Dt,s.TEXTURE_2D,Vt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,dt.__webglMultisampledFramebuffer)}}function gt(T){return Math.min(i.maxSamples,T.samples)}function Mt(T){let S=n.get(T);return a&&T.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function oe(T){let S=o.render.frame;h.get(T)!==S&&(h.set(T,S),T.update())}function Et(T,S){let V=T.colorSpace,it=T.format,j=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||T.format===zo||V!==Gn&&V!==pn&&(ne.getTransfer(V)===ce?a===!1?t.has("EXT_sRGB")===!0&&it===wn?(T.format=zo,T.minFilter=fn,T.generateMipmaps=!1):S=ra.sRGBToLinear(S):(it!==wn||j!==ci)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),S}this.allocateTextureUnit=P,this.resetTextureUnits=K,this.setTexture2D=G,this.setTexture2DArray=H,this.setTexture3D=q,this.setTextureCube=Y,this.rebindTextures=qt,this.setupRenderTarget=k,this.updateRenderTargetMipmap=Ie,this.updateMultisampleRenderTarget=wt,this.setupDepthRenderbuffer=It,this.setupFrameBufferTexture=vt,this.useMultisampledRTT=Mt}function b0(s,t,e){let n=e.isWebGL2;function i(r,o=pn){let a,l=ne.getTransfer(o);if(r===ci)return s.UNSIGNED_BYTE;if(r===qh)return s.UNSIGNED_SHORT_4_4_4_4;if(r===Yh)return s.UNSIGNED_SHORT_5_5_5_1;if(r===id)return s.BYTE;if(r===sd)return s.SHORT;if(r===_l)return s.UNSIGNED_SHORT;if(r===Xh)return s.INT;if(r===ri)return s.UNSIGNED_INT;if(r===ai)return s.FLOAT;if(r===nr)return n?s.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===rd)return s.ALPHA;if(r===wn)return s.RGBA;if(r===ad)return s.LUMINANCE;if(r===od)return s.LUMINANCE_ALPHA;if(r===Ni)return s.DEPTH_COMPONENT;if(r===bs)return s.DEPTH_STENCIL;if(r===zo)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===ld)return s.RED;if(r===Jh)return s.RED_INTEGER;if(r===cd)return s.RG;if(r===Zh)return s.RG_INTEGER;if(r===$h)return s.RGBA_INTEGER;if(r===ja||r===to||r===eo||r===no)if(l===ce)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===ja)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===to)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===eo)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===no)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===ja)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===to)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===eo)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===no)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Tc||r===wc||r===Ec||r===Ac)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===Tc)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===wc)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Ec)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Ac)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Kh)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Cc||r===Rc)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Cc)return l===ce?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Rc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===Pc||r===Lc||r===Ic||r===Dc||r===Uc||r===Nc||r===Oc||r===Fc||r===zc||r===Bc||r===kc||r===Vc||r===Gc||r===Hc)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(r===Pc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Lc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Ic)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Dc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Uc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Nc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===Oc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Fc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===zc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Bc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===kc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Vc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Gc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Hc)return l===ce?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===io||r===Wc||r===Xc)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(r===io)return l===ce?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Wc)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Xc)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===hd||r===qc||r===Yc||r===Jc)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(r===io)return a.COMPRESSED_RED_RGTC1_EXT;if(r===qc)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Yc)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Jc)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Ui?n?s.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):s[r]!==void 0?s[r]:null}return{convert:i}}function w0(s,t){function e(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function n(m,d){d.color.getRGB(m.fogColor.value,iu(s)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function i(m,d,M,x,E){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),u(m,d)):d.isMeshPhongMaterial?(r(m,d),h(m,d)):d.isMeshStandardMaterial?(r(m,d),f(m,d),d.isMeshPhysicalMaterial&&p(m,d,E)):d.isMeshMatcapMaterial?(r(m,d),_(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),g(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(o(m,d),d.isLineDashedMaterial&&a(m,d)):d.isPointsMaterial?l(m,d,M,x):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,e(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Be&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,e(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Be&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,e(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,e(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);let M=t.get(d).envMap;if(M&&(m.envMap.value=M,m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap){m.lightMap.value=d.lightMap;let x=s._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=d.lightMapIntensity*x,e(d.lightMap,m.lightMapTransform)}d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,m.aoMapTransform))}function o(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform))}function a(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,M,x){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*M,m.scale.value=x*.5,d.map&&(m.map.value=d.map,e(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function u(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function f(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,m.roughnessMapTransform)),t.get(d).envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,M){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Be&&m.clearcoatNormalScale.value.negate())),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,d){d.matcap&&(m.matcap.value=d.matcap)}function g(m,d){let M=t.get(d).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function E0(s,t,e,n){let i={},r={},o=[],a=e.isWebGL2?s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(M,x){let E=x.program;n.uniformBlockBinding(M,E)}function c(M,x){let E=i[M.id];E===void 0&&(_(M),E=h(M),i[M.id]=E,M.addEventListener("dispose",m));let A=x.program;n.updateUBOMapping(M,A);let C=t.render.frame;r[M.id]!==C&&(f(M),r[M.id]=C)}function h(M){let x=u();M.__bindingPointIndex=x;let E=s.createBuffer(),A=M.__size,C=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,E),s.bufferData(s.UNIFORM_BUFFER,A,C),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,x,E),E}function u(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(M){let x=i[M.id],E=M.uniforms,A=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,x);for(let C=0,w=E.length;C<w;C++){let N=Array.isArray(E[C])?E[C]:[E[C]];for(let v=0,b=N.length;v<b;v++){let z=N[v];if(p(z,C,v,A)===!0){let W=z.__offset,K=Array.isArray(z.value)?z.value:[z.value],P=0;for(let B=0;B<K.length;B++){let G=K[B],H=g(G);typeof G=="number"||typeof G=="boolean"?(z.__data[0]=G,s.bufferSubData(s.UNIFORM_BUFFER,W+P,z.__data)):G.isMatrix3?(z.__data[0]=G.elements[0],z.__data[1]=G.elements[1],z.__data[2]=G.elements[2],z.__data[3]=0,z.__data[4]=G.elements[3],z.__data[5]=G.elements[4],z.__data[6]=G.elements[5],z.__data[7]=0,z.__data[8]=G.elements[6],z.__data[9]=G.elements[7],z.__data[10]=G.elements[8],z.__data[11]=0):(G.toArray(z.__data,P),P+=H.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,W,z.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function p(M,x,E,A){let C=M.value,w=x+"_"+E;if(A[w]===void 0)return typeof C=="number"||typeof C=="boolean"?A[w]=C:A[w]=C.clone(),!0;{let N=A[w];if(typeof C=="number"||typeof C=="boolean"){if(N!==C)return A[w]=C,!0}else if(N.equals(C)===!1)return N.copy(C),!0}return!1}function _(M){let x=M.uniforms,E=0,A=16;for(let w=0,N=x.length;w<N;w++){let v=Array.isArray(x[w])?x[w]:[x[w]];for(let b=0,z=v.length;b<z;b++){let W=v[b],K=Array.isArray(W.value)?W.value:[W.value];for(let P=0,B=K.length;P<B;P++){let G=K[P],H=g(G),q=E%A;q!==0&&A-q<H.boundary&&(E+=A-q),W.__data=new Float32Array(H.storage/Float32Array.BYTES_PER_ELEMENT),W.__offset=E,E+=H.storage}}}let C=E%A;return C>0&&(E+=A-C),M.__size=E,M.__cache={},this}function g(M){let x={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(x.boundary=4,x.storage=4):M.isVector2?(x.boundary=8,x.storage=8):M.isVector3||M.isColor?(x.boundary=16,x.storage=12):M.isVector4?(x.boundary=16,x.storage=16):M.isMatrix3?(x.boundary=48,x.storage=48):M.isMatrix4?(x.boundary=64,x.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),x}function m(M){let x=M.target;x.removeEventListener("dispose",m);let E=o.indexOf(x.__bindingPointIndex);o.splice(E,1),s.deleteBuffer(i[x.id]),delete i[x.id],delete r[x.id]}function d(){for(let M in i)s.deleteBuffer(i[M]);o=[],i={},r={}}return{bind:l,update:c,dispose:d}}function Ml(){let s=0,t=0,e=0,n=0;function i(r,o,a,l){s=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){i(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,p=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,p*=h,i(o,a,f,p)},calc:function(r){let o=r*r,a=o*r;return s+t*r+e*o+n*a}}}function Zr(s,t,e){return!s||!e&&s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function A0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}var Tf,_c,wf,Gh,ml,zn,hi,Be,dn,oi,xs,xc,vc,yc,Ef,Ii,Af,Cf,Mc,Sc,Rf,Pf,Lf,If,Do,Uo,Df,Uf,Nf,Of,Ff,zf,Bf,kf,Vf,Gf,Hf,Wf,$r,Xf,qf,Yf,Jf,Hh,Zf,$f,li,Kf,Qf,jf,gl,td,ed,Wh,Ms,Ss,No,Oo,Sa,tr,Tn,Fo,Xe,bc,Qa,fn,nd,er,ci,id,sd,_l,Xh,ri,ai,nr,qh,Yh,Ui,rd,wn,ad,od,Ni,bs,ld,Jh,cd,Zh,$h,ja,to,eo,no,Tc,wc,Ec,Ac,Kh,Cc,Rc,Pc,Lc,Ic,Dc,Uc,Nc,Oc,Fc,zc,Bc,kc,Vc,Gc,Hc,io,Wc,Xc,hd,qc,Yc,Jc,Kr,Qr,so,Zc,$c,Kc,Qh,Oi,ud,fd,jh,dd,pn,Ee,Gn,xl,ba,jr,ce,ta,ea,Qi,Qc,pd,md,gd,tu,_d,xd,vd,yd,jc,th,zo,kn,na,ui,Oe,eh,$s,ir,Ta,Zt,Xt,ro,nh,ih,sh,Er,Od,ne,ji,ra,Fd,aa,zd,mn,ue,ko,Hn,oa,Vo,gn,U,lo,rh,Fi,Dn,Mn,Ar,ts,es,ns,ti,ei,Ai,Xs,Cr,Rr,Ci,Bd,qs,ho,sr,Un,uo,Pr,ni,fo,Lr,po,Go,ge,is,Sn,kd,Vd,ii,Ir,nn,ah,oh,zi,la,Gd,lh,ss,Nn,Dr,Ys,Hd,Wd,ch,hh,uh,Xd,qd,qe,bn,On,mo,Fn,rs,as,fh,go,_o,xo,Ur,ms,nu,si,Nr,Ht,Fe,Yd,Bi,fi,be,Or,$e,ca,ha,En,Jd,un,yo,os,sn,Js,Pe,Wn,dh,Ri,Fr,ph,ls,cs,hs,Mo,zr,Br,kr,Vr,mh,gh,_h,Gr,Hr,Jt,Xn,Kd,Qd,jd,qn,ua,ze,us,fs,Ho,fa,Wo,So,tp,ep,Bn,Pi,Xr,rr,Yn,ip,sp,rp,ap,op,lp,cp,hp,up,fp,dp,pp,mp,gp,_p,xp,vp,yp,Mp,Sp,bp,Tp,wp,Ep,Ap,Cp,Rp,Pp,Lp,Ip,Dp,Up,Np,Op,Fp,zp,Bp,kp,Vp,Gp,Hp,Wp,Xp,qp,Yp,Jp,Zp,$p,Kp,Qp,jp,tm,em,nm,im,sm,rm,am,om,lm,cm,hm,um,fm,dm,pm,mm,gm,_m,xm,vm,ym,Mm,Sm,bm,Tm,wm,Em,Am,Cm,Rm,Pm,Lm,Im,Dm,Um,Nm,Om,Fm,zm,Bm,km,Vm,Gm,Hm,Wm,Xm,qm,Ym,Jm,Zm,$m,Km,Qm,jm,tg,eg,ng,ig,sg,rg,ag,og,lg,cg,hg,ug,fg,dg,pg,mg,gg,_g,xg,vg,yg,Mg,Sg,bg,Tg,wg,Eg,Ag,Cg,Rg,Pg,Lg,Ig,Dg,Ug,Ng,Wt,ut,Cn,qr,da,gs,xh,Di,bo,vh,To,wo,Eo,Li,ds,yh,ws,pa,ru,au,ou,lu,cu,Th,wh,Eh,Ah,Ch,Xo,qo,Yo,Ao,ys,k_,V_,$_,K_,j_,o0,Zo,$o,p0,Ko,Qo,x0,v0,jo,Vn,T0,js,tl,ar,el,ma,Es,ga,nl,Jr,Co,Ro,Po,or,rn,_a,As,il,sl,rl,An,ki,al,ol,ll,lr,Vi,cl,hl,C0,ul,cr,xa,Lo,Bh,kh,va,Vh,Zs,Io,fl,ya,dl,Ma,Sl,R0,bl,P0,L0,I0,D0,U0,N0,O0,pl,he,wv,Ea=jn(()=>{Tf=0,_c=1,wf=2,Gh=1,ml=2,zn=3,hi=0,Be=1,dn=2,oi=0,xs=1,xc=2,vc=3,yc=4,Ef=5,Ii=100,Af=101,Cf=102,Mc=103,Sc=104,Rf=200,Pf=201,Lf=202,If=203,Do=204,Uo=205,Df=206,Uf=207,Nf=208,Of=209,Ff=210,zf=211,Bf=212,kf=213,Vf=214,Gf=0,Hf=1,Wf=2,$r=3,Xf=4,qf=5,Yf=6,Jf=7,Hh=0,Zf=1,$f=2,li=0,Kf=1,Qf=2,jf=3,gl=4,td=5,ed=6,Wh=300,Ms=301,Ss=302,No=303,Oo=304,Sa=306,tr=1e3,Tn=1001,Fo=1002,Xe=1003,bc=1004,Qa=1005,fn=1006,nd=1007,er=1008,ci=1009,id=1010,sd=1011,_l=1012,Xh=1013,ri=1014,ai=1015,nr=1016,qh=1017,Yh=1018,Ui=1020,rd=1021,wn=1023,ad=1024,od=1025,Ni=1026,bs=1027,ld=1028,Jh=1029,cd=1030,Zh=1031,$h=1033,ja=33776,to=33777,eo=33778,no=33779,Tc=35840,wc=35841,Ec=35842,Ac=35843,Kh=36196,Cc=37492,Rc=37496,Pc=37808,Lc=37809,Ic=37810,Dc=37811,Uc=37812,Nc=37813,Oc=37814,Fc=37815,zc=37816,Bc=37817,kc=37818,Vc=37819,Gc=37820,Hc=37821,io=36492,Wc=36494,Xc=36495,hd=36283,qc=36284,Yc=36285,Jc=36286,Kr=2300,Qr=2301,so=2302,Zc=2400,$c=2401,Kc=2402,Qh=3e3,Oi=3001,ud=3200,fd=3201,jh=0,dd=1,pn="",Ee="srgb",Gn="srgb-linear",xl="display-p3",ba="display-p3-linear",jr="linear",ce="srgb",ta="rec709",ea="p3",Qi=7680,Qc=519,pd=512,md=513,gd=514,tu=515,_d=516,xd=517,vd=518,yd=519,jc=35044,th="300 es",zo=1035,kn=2e3,na=2001,ui=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let i=this._listeners[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,t);t.target=null}}},Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],eh=1234567,$s=Math.PI/180,ir=180/Math.PI;Ta={DEG2RAD:$s,RAD2DEG:ir,generateUUID:Cs,clamp:Le,euclideanModulo:vl,mapLinear:Md,inverseLerp:Sd,lerp:Ks,damp:bd,pingpong:Td,smoothstep:wd,smootherstep:Ed,randInt:Ad,randFloat:Cd,randFloatSpread:Rd,seededRandom:Pd,degToRad:Ld,radToDeg:Id,isPowerOfTwo:Bo,ceilPowerOfTwo:Dd,floorPowerOfTwo:ia,setQuaternionFromProperEuler:Ud,normalize:He,denormalize:ps},Zt=class s{constructor(t=0,e=0){s.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*i+t.x,this.y=r*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Xt=class s{constructor(t,e,n,i,r,o,a,l,c){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,l,c)}set(t,e,n,i,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],p=n[5],_=n[8],g=i[0],m=i[3],d=i[6],M=i[1],x=i[4],E=i[7],A=i[2],C=i[5],w=i[8];return r[0]=o*g+a*M+l*A,r[3]=o*m+a*x+l*C,r[6]=o*d+a*E+l*w,r[1]=c*g+h*M+u*A,r[4]=c*m+h*x+u*C,r[7]=c*d+h*E+u*w,r[2]=f*g+p*M+_*A,r[5]=f*m+p*x+_*C,r[8]=f*d+p*E+_*w,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+i*r*c-i*o*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,f=a*l-h*r,p=c*r-o*l,_=e*u+n*f+i*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/_;return t[0]=u*g,t[1]=(i*c-h*n)*g,t[2]=(a*n-i*o)*g,t[3]=f*g,t[4]=(h*e-i*l)*g,t[5]=(i*r-a*e)*g,t[6]=p*g,t[7]=(n*l-c*e)*g,t[8]=(o*e-n*r)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-i*c,i*l,-i*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ro.makeScale(t,e)),this}rotate(t){return this.premultiply(ro.makeRotation(-t)),this}translate(t,e){return this.premultiply(ro.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ro=new Xt;nh={};ih=new Xt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),sh=new Xt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Er={[Gn]:{transfer:jr,primaries:ta,toReference:s=>s,fromReference:s=>s},[Ee]:{transfer:ce,primaries:ta,toReference:s=>s.convertSRGBToLinear(),fromReference:s=>s.convertLinearToSRGB()},[ba]:{transfer:jr,primaries:ea,toReference:s=>s.applyMatrix3(sh),fromReference:s=>s.applyMatrix3(ih)},[xl]:{transfer:ce,primaries:ea,toReference:s=>s.convertSRGBToLinear().applyMatrix3(sh),fromReference:s=>s.applyMatrix3(ih).convertLinearToSRGB()}},Od=new Set([Gn,ba]),ne={enabled:!0,_workingColorSpace:Gn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(s){if(!Od.has(s))throw new Error(`Unsupported working color space, "${s}".`);this._workingColorSpace=s},convert:function(s,t,e){if(this.enabled===!1||t===e||!t||!e)return s;let n=Er[t].toReference,i=Er[e].fromReference;return i(n(s))},fromWorkingColorSpace:function(s,t){return this.convert(s,this._workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this._workingColorSpace)},getPrimaries:function(s){return Er[s].primaries},getTransfer:function(s){return s===pn?jr:Er[s].transfer}};ra=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ji===void 0&&(ji=sa("canvas")),ji.width=t.width,ji.height=t.height;let n=ji.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=ji}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=sa("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=vs(r[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(vs(e[n]/255)*255):e[n]=vs(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Fd=0,aa=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Fd++}),this.uuid=Cs(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(oo(i[o].image)):r.push(oo(i[o]))}else r=oo(i);n.url=r}return e||(t.images[this.uuid]=n),n}};zd=0,mn=class s extends ui{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=Tn,i=Tn,r=fn,o=er,a=wn,l=ci,c=s.DEFAULT_ANISOTROPY,h=pn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:zd++}),this.uuid=Cs(),this.name="",this.source=new aa(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Zt(0,0),this.repeat=new Zt(1,1),this.center=new Zt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Qs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===Oi?Ee:pn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Wh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case tr:t.x=t.x-Math.floor(t.x);break;case Tn:t.x=t.x<0?0:1;break;case Fo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case tr:t.y=t.y-Math.floor(t.y);break;case Tn:t.y=t.y<0?0:1;break;case Fo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Qs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ee?Oi:Qh}set encoding(t){Qs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===Oi?Ee:pn}};mn.DEFAULT_IMAGE=null;mn.DEFAULT_MAPPING=Wh;mn.DEFAULT_ANISOTROPY=1;ue=class s{constructor(t=0,e=0,n=0,i=1){s.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],p=l[5],_=l[9],g=l[2],m=l[6],d=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(_+m)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,E=(p+1)/2,A=(d+1)/2,C=(h+f)/4,w=(u+g)/4,N=(_+m)/4;return x>E&&x>A?x<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(x),i=C/n,r=w/n):E>A?E<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(E),n=C/i,r=N/i):A<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(A),n=w/r,i=N/r),this.set(n,i,r,e),this}let M=Math.sqrt((m-_)*(m-_)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(m-_)/M,this.y=(u-g)/M,this.z=(f-h)/M,this.w=Math.acos((c+p+d-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ko=class extends ui{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ue(0,0,t,e),this.scissorTest=!1,this.viewport=new ue(0,0,t,e);let i={width:t,height:e,depth:1};n.encoding!==void 0&&(Qs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===Oi?Ee:pn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:fn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new mn(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new aa(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hn=class extends ko{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},oa=class extends mn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=Tn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Vo=class extends mn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=Tn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},gn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=r[o+0],p=r[o+1],_=r[o+2],g=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=p,t[e+2]=_,t[e+3]=g;return}if(u!==g||l!==f||c!==p||h!==_){let m=1-a,d=l*f+c*p+h*_+u*g,M=d>=0?1:-1,x=1-d*d;if(x>Number.EPSILON){let A=Math.sqrt(x),C=Math.atan2(A,d*M);m=Math.sin(m*C)/A,a=Math.sin(a*C)/A}let E=a*M;if(l=l*m+f*E,c=c*m+p*E,h=h*m+_*E,u=u*m+g*E,m===1-a){let A=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=A,c*=A,h*=A,u*=A}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,o){let a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[o],f=r[o+1],p=r[o+2],_=r[o+3];return t[e]=a*_+h*u+l*p-c*f,t[e+1]=l*_+h*f+c*u-a*p,t[e+2]=c*_+h*p+a*f-l*u,t[e+3]=h*_-a*u-l*f-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(r/2),f=l(n/2),p=l(i/2),_=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*p*_,this._y=c*p*u-f*h*_,this._z=c*h*_+f*p*u,this._w=c*h*u-f*p*_;break;case"YXZ":this._x=f*h*u+c*p*_,this._y=c*p*u-f*h*_,this._z=c*h*_-f*p*u,this._w=c*h*u+f*p*_;break;case"ZXY":this._x=f*h*u-c*p*_,this._y=c*p*u+f*h*_,this._z=c*h*_+f*p*u,this._w=c*h*u-f*p*_;break;case"ZYX":this._x=f*h*u-c*p*_,this._y=c*p*u+f*h*_,this._z=c*h*_-f*p*u,this._w=c*h*u+f*p*_;break;case"YZX":this._x=f*h*u+c*p*_,this._y=c*p*u+f*h*_,this._z=c*h*_-f*p*u,this._w=c*h*u-f*p*_;break;case"XZY":this._x=f*h*u-c*p*_,this._y=c*p*u-f*h*_,this._z=c*h*_+f*p*u,this._w=c*h*u+f*p*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(o-i)*p}else if(n>a&&n>u){let p=2*Math.sqrt(1+n-a-u);this._w=(h-l)/p,this._x=.25*p,this._y=(i+o)/p,this._z=(r+c)/p}else if(a>u){let p=2*Math.sqrt(1+a-n-u);this._w=(r-c)/p,this._x=(i+o)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+u-n-a);this._w=(o-i)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Le(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+i*c-r*l,this._y=i*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+i*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let p=1-e;return this._w=p*o+e*this._w,this._x=p*n+e*this._x,this._y=p*i+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),i=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(i),n*Math.sin(r),n*Math.cos(r),e*Math.sin(i))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class s{constructor(t=0,e=0,n=0){s.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(rh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(rh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*i-a*n),h=2*(a*e-r*i),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=i+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=i*l-r*a,this.y=r*o-n*l,this.z=n*a-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return lo.copy(this).projectOnVector(t),this.sub(lo)}reflect(t){return this.sub(lo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Le(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},lo=new U,rh=new gn,Fi=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Mn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Mn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Mn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Mn):Mn.fromBufferAttribute(r,o),Mn.applyMatrix4(t.matrixWorld),this.expandByPoint(Mn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ar.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ar.copy(n.boundingBox)),Ar.applyMatrix4(t.matrixWorld),this.union(Ar)}let i=t.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,Mn),Mn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Xs),Cr.subVectors(this.max,Xs),ts.subVectors(t.a,Xs),es.subVectors(t.b,Xs),ns.subVectors(t.c,Xs),ti.subVectors(es,ts),ei.subVectors(ns,es),Ai.subVectors(ts,ns);let e=[0,-ti.z,ti.y,0,-ei.z,ei.y,0,-Ai.z,Ai.y,ti.z,0,-ti.x,ei.z,0,-ei.x,Ai.z,0,-Ai.x,-ti.y,ti.x,0,-ei.y,ei.x,0,-Ai.y,Ai.x,0];return!co(e,ts,es,ns,Cr)||(e=[1,0,0,0,1,0,0,0,1],!co(e,ts,es,ns,Cr))?!1:(Rr.crossVectors(ti,ei),e=[Rr.x,Rr.y,Rr.z],co(e,ts,es,ns,Cr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Mn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Mn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Dn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Dn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Dn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Dn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Dn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Dn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Dn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Dn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Dn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Dn=[new U,new U,new U,new U,new U,new U,new U,new U],Mn=new U,Ar=new Fi,ts=new U,es=new U,ns=new U,ti=new U,ei=new U,Ai=new U,Xs=new U,Cr=new U,Rr=new U,Ci=new U;Bd=new Fi,qs=new U,ho=new U,sr=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Bd.setFromPoints(t).getCenter(n);let i=0;for(let r=0,o=t.length;r<o;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;qs.subVectors(t,this.center);let e=qs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(qs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ho.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(qs.copy(t.center).add(ho)),this.expandByPoint(qs.copy(t.center).sub(ho))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Un=new U,uo=new U,Pr=new U,ni=new U,fo=new U,Lr=new U,po=new U,Go=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Un)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Un.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Un.copy(this.origin).addScaledVector(this.direction,e),Un.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){uo.copy(t).add(e).multiplyScalar(.5),Pr.copy(e).sub(t).normalize(),ni.copy(this.origin).sub(uo);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Pr),a=ni.dot(this.direction),l=-ni.dot(Pr),c=ni.lengthSq(),h=Math.abs(1-o*o),u,f,p,_;if(h>0)if(u=o*l-a,f=o*a-l,_=r*h,u>=0)if(f>=-_)if(f<=_){let g=1/h;u*=g,f*=g,p=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*l)+c;else f<=-_?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+f*(f+2*l)+c):f<=_?(u=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),p=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(uo).addScaledVector(Pr,f),p}intersectSphere(t,e){Un.subVectors(t.center,this.origin);let n=Un.dot(this.direction),i=Un.dot(Un)-n*n,r=t.radius*t.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,i=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,i=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(a=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Un)!==null}intersectTriangle(t,e,n,i,r){fo.subVectors(e,t),Lr.subVectors(n,t),po.crossVectors(fo,Lr);let o=this.direction.dot(po),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ni.subVectors(this.origin,t);let l=a*this.direction.dot(Lr.crossVectors(ni,Lr));if(l<0)return null;let c=a*this.direction.dot(fo.cross(ni));if(c<0||l+c>o)return null;let h=-a*ni.dot(po);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ge=class s{constructor(t,e,n,i,r,o,a,l,c,h,u,f,p,_,g,m){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,l,c,h,u,f,p,_,g,m)}set(t,e,n,i,r,o,a,l,c,h,u,f,p,_,g,m){let d=this.elements;return d[0]=t,d[4]=e,d[8]=n,d[12]=i,d[1]=r,d[5]=o,d[9]=a,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=f,d[3]=p,d[7]=_,d[11]=g,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/is.setFromMatrixColumn(t,0).length(),r=1/is.setFromMatrixColumn(t,1).length(),o=1/is.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,p=o*u,_=a*h,g=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+_*c,e[5]=f-g*c,e[9]=-a*l,e[2]=g-f*c,e[6]=_+p*c,e[10]=o*l}else if(t.order==="YXZ"){let f=l*h,p=l*u,_=c*h,g=c*u;e[0]=f+g*a,e[4]=_*a-p,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=p*a-_,e[6]=g+f*a,e[10]=o*l}else if(t.order==="ZXY"){let f=l*h,p=l*u,_=c*h,g=c*u;e[0]=f-g*a,e[4]=-o*u,e[8]=_+p*a,e[1]=p+_*a,e[5]=o*h,e[9]=g-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let f=o*h,p=o*u,_=a*h,g=a*u;e[0]=l*h,e[4]=_*c-p,e[8]=f*c+g,e[1]=l*u,e[5]=g*c+f,e[9]=p*c-_,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let f=o*l,p=o*c,_=a*l,g=a*c;e[0]=l*h,e[4]=g-f*u,e[8]=_*u+p,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=p*u+_,e[10]=f-g*u}else if(t.order==="XZY"){let f=o*l,p=o*c,_=a*l,g=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+g,e[5]=o*h,e[9]=p*u-_,e[2]=_*u-p,e[6]=a*h,e[10]=g*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(kd,t,Vd)}lookAt(t,e,n){let i=this.elements;return nn.subVectors(t,e),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),ii.crossVectors(n,nn),ii.lengthSq()===0&&(Math.abs(n.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),ii.crossVectors(n,nn)),ii.normalize(),Ir.crossVectors(nn,ii),i[0]=ii.x,i[4]=Ir.x,i[8]=nn.x,i[1]=ii.y,i[5]=Ir.y,i[9]=nn.y,i[2]=ii.z,i[6]=Ir.z,i[10]=nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],p=n[13],_=n[2],g=n[6],m=n[10],d=n[14],M=n[3],x=n[7],E=n[11],A=n[15],C=i[0],w=i[4],N=i[8],v=i[12],b=i[1],z=i[5],W=i[9],K=i[13],P=i[2],B=i[6],G=i[10],H=i[14],q=i[3],Y=i[7],Z=i[11],Q=i[15];return r[0]=o*C+a*b+l*P+c*q,r[4]=o*w+a*z+l*B+c*Y,r[8]=o*N+a*W+l*G+c*Z,r[12]=o*v+a*K+l*H+c*Q,r[1]=h*C+u*b+f*P+p*q,r[5]=h*w+u*z+f*B+p*Y,r[9]=h*N+u*W+f*G+p*Z,r[13]=h*v+u*K+f*H+p*Q,r[2]=_*C+g*b+m*P+d*q,r[6]=_*w+g*z+m*B+d*Y,r[10]=_*N+g*W+m*G+d*Z,r[14]=_*v+g*K+m*H+d*Q,r[3]=M*C+x*b+E*P+A*q,r[7]=M*w+x*z+E*B+A*Y,r[11]=M*N+x*W+E*G+A*Z,r[15]=M*v+x*K+E*H+A*Q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],p=t[14],_=t[3],g=t[7],m=t[11],d=t[15];return _*(+r*l*u-i*c*u-r*a*f+n*c*f+i*a*p-n*l*p)+g*(+e*l*p-e*c*f+r*o*f-i*o*p+i*c*h-r*l*h)+m*(+e*c*u-e*a*p-r*o*u+n*o*p+r*a*h-n*c*h)+d*(-i*a*h-e*l*u+e*a*f+i*o*u-n*o*f+n*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],p=t[11],_=t[12],g=t[13],m=t[14],d=t[15],M=u*m*c-g*f*c+g*l*p-a*m*p-u*l*d+a*f*d,x=_*f*c-h*m*c-_*l*p+o*m*p+h*l*d-o*f*d,E=h*g*c-_*u*c+_*a*p-o*g*p-h*a*d+o*u*d,A=_*u*l-h*g*l-_*a*f+o*g*f+h*a*m-o*u*m,C=e*M+n*x+i*E+r*A;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let w=1/C;return t[0]=M*w,t[1]=(g*f*r-u*m*r-g*i*p+n*m*p+u*i*d-n*f*d)*w,t[2]=(a*m*r-g*l*r+g*i*c-n*m*c-a*i*d+n*l*d)*w,t[3]=(u*l*r-a*f*r-u*i*c+n*f*c+a*i*p-n*l*p)*w,t[4]=x*w,t[5]=(h*m*r-_*f*r+_*i*p-e*m*p-h*i*d+e*f*d)*w,t[6]=(_*l*r-o*m*r-_*i*c+e*m*c+o*i*d-e*l*d)*w,t[7]=(o*f*r-h*l*r+h*i*c-e*f*c-o*i*p+e*l*p)*w,t[8]=E*w,t[9]=(_*u*r-h*g*r-_*n*p+e*g*p+h*n*d-e*u*d)*w,t[10]=(o*g*r-_*a*r+_*n*c-e*g*c-o*n*d+e*a*d)*w,t[11]=(h*a*r-o*u*r-h*n*c+e*u*c+o*n*p-e*a*p)*w,t[12]=A*w,t[13]=(h*g*i-_*u*i+_*n*f-e*g*f-h*n*m+e*u*m)*w,t[14]=(_*a*i-o*g*i-_*n*l+e*g*l+o*n*m-e*a*m)*w,t[15]=(o*u*i-h*a*i+h*n*l-e*u*l-o*n*f+e*a*f)*w,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,o){return this.set(1,n,r,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,f=r*c,p=r*h,_=r*u,g=o*h,m=o*u,d=a*u,M=l*c,x=l*h,E=l*u,A=n.x,C=n.y,w=n.z;return i[0]=(1-(g+d))*A,i[1]=(p+E)*A,i[2]=(_-x)*A,i[3]=0,i[4]=(p-E)*C,i[5]=(1-(f+d))*C,i[6]=(m+M)*C,i[7]=0,i[8]=(_+x)*w,i[9]=(m-M)*w,i[10]=(1-(f+g))*w,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,r=is.set(i[0],i[1],i[2]).length(),o=is.set(i[4],i[5],i[6]).length(),a=is.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],Sn.copy(this);let c=1/r,h=1/o,u=1/a;return Sn.elements[0]*=c,Sn.elements[1]*=c,Sn.elements[2]*=c,Sn.elements[4]*=h,Sn.elements[5]*=h,Sn.elements[6]*=h,Sn.elements[8]*=u,Sn.elements[9]*=u,Sn.elements[10]*=u,e.setFromRotationMatrix(Sn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,i,r,o,a=kn){let l=this.elements,c=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),f=(n+i)/(n-i),p,_;if(a===kn)p=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===na)p=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,o,a=kn){let l=this.elements,c=1/(e-t),h=1/(n-i),u=1/(o-r),f=(e+t)*c,p=(n+i)*h,_,g;if(a===kn)_=(o+r)*u,g=-2*u;else if(a===na)_=r*u,g=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=g,l[14]=-_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},is=new U,Sn=new ge,kd=new U(0,0,0),Vd=new U(1,1,1),ii=new U,Ir=new U,nn=new U,ah=new ge,oh=new gn,zi=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],p=i[10];switch(e){case"XYZ":this._y=Math.asin(Le(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Le(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Le(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Le(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Le(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Le(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ah.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ah,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return oh.setFromEuler(this),this.setFromQuaternion(oh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};zi.DEFAULT_ORDER="XYZ";la=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Gd=0,lh=new U,ss=new gn,Nn=new ge,Dr=new U,Ys=new U,Hd=new U,Wd=new gn,ch=new U(1,0,0),hh=new U(0,1,0),uh=new U(0,0,1),Xd={type:"added"},qd={type:"removed"},qe=class s extends ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Gd++}),this.uuid=Cs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new U,e=new zi,n=new gn,i=new U(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ge},normalMatrix:{value:new Xt}}),this.matrix=new ge,this.matrixWorld=new ge,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new la,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ss.setFromAxisAngle(t,e),this.quaternion.multiply(ss),this}rotateOnWorldAxis(t,e){return ss.setFromAxisAngle(t,e),this.quaternion.premultiply(ss),this}rotateX(t){return this.rotateOnAxis(ch,t)}rotateY(t){return this.rotateOnAxis(hh,t)}rotateZ(t){return this.rotateOnAxis(uh,t)}translateOnAxis(t,e){return lh.copy(t).applyQuaternion(this.quaternion),this.position.add(lh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ch,t)}translateY(t){return this.translateOnAxis(hh,t)}translateZ(t){return this.translateOnAxis(uh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Nn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Dr.copy(t):Dr.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Ys.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Nn.lookAt(Ys,Dr,this.up):Nn.lookAt(Dr,Ys,this.up),this.quaternion.setFromRotationMatrix(Nn),i&&(Nn.extractRotation(i.matrixWorld),ss.setFromRotationMatrix(Nn),this.quaternion.premultiply(ss.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(Xd)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qd)),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Nn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Nn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Nn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,t,Hd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ys,Wd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++){let r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){let i=this.children;for(let r=0,o=i.length;r<o;r++){let a=i[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxGeometryCount=this._maxGeometryCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));i.material=a}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),p=o(t.animations),_=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=i,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};qe.DEFAULT_UP=new U(0,1,0);qe.DEFAULT_MATRIX_AUTO_UPDATE=!0;qe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;bn=new U,On=new U,mo=new U,Fn=new U,rs=new U,as=new U,fh=new U,go=new U,_o=new U,xo=new U,Ur=!1,ms=class s{constructor(t=new U,e=new U,n=new U){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),bn.subVectors(t,e),i.cross(bn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){bn.subVectors(i,e),On.subVectors(n,e),mo.subVectors(t,e);let o=bn.dot(bn),a=bn.dot(On),l=bn.dot(mo),c=On.dot(On),h=On.dot(mo),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,p=(c*l-a*h)*f,_=(o*h-a*l)*f;return r.set(1-p-_,_,p)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Fn)===null?!1:Fn.x>=0&&Fn.y>=0&&Fn.x+Fn.y<=1}static getUV(t,e,n,i,r,o,a,l){return Ur===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ur=!0),this.getInterpolation(t,e,n,i,r,o,a,l)}static getInterpolation(t,e,n,i,r,o,a,l){return this.getBarycoord(t,e,n,i,Fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Fn.x),l.addScaledVector(o,Fn.y),l.addScaledVector(a,Fn.z),l)}static isFrontFacing(t,e,n,i){return bn.subVectors(n,e),On.subVectors(t,e),bn.cross(On).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return bn.subVectors(this.c,this.b),On.subVectors(this.a,this.b),bn.cross(On).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,i,r){return Ur===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Ur=!0),s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,o,a;rs.subVectors(i,n),as.subVectors(r,n),go.subVectors(t,n);let l=rs.dot(go),c=as.dot(go);if(l<=0&&c<=0)return e.copy(n);_o.subVectors(t,i);let h=rs.dot(_o),u=as.dot(_o);if(h>=0&&u<=h)return e.copy(i);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(rs,o);xo.subVectors(t,r);let p=rs.dot(xo),_=as.dot(xo);if(_>=0&&p<=_)return e.copy(r);let g=p*c-l*_;if(g<=0&&c>=0&&_<=0)return a=c/(c-_),e.copy(n).addScaledVector(as,a);let m=h*_-p*u;if(m<=0&&u-h>=0&&p-_>=0)return fh.subVectors(r,i),a=(u-h)/(u-h+(p-_)),e.copy(i).addScaledVector(fh,a);let d=1/(m+g+f);return o=g*d,a=f*d,e.copy(n).addScaledVector(rs,o).addScaledVector(as,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},nu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},si={h:0,s:0,l:0},Nr={h:0,s:0,l:0};Ht=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ee){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ne.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=ne.workingColorSpace){return this.r=t,this.g=e,this.b=n,ne.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=ne.workingColorSpace){if(t=vl(t,1),e=Le(e,0,1),n=Le(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=vo(o,r,t+1/3),this.g=vo(o,r,t),this.b=vo(o,r,t-1/3)}return ne.toWorkingColorSpace(this,i),this}setStyle(t,e=Ee){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ee){let n=nu[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=vs(t.r),this.g=vs(t.g),this.b=vs(t.b),this}copyLinearToSRGB(t){return this.r=ao(t.r),this.g=ao(t.g),this.b=ao(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ee){return ne.fromWorkingColorSpace(Fe.copy(this),t),Math.round(Le(Fe.r*255,0,255))*65536+Math.round(Le(Fe.g*255,0,255))*256+Math.round(Le(Fe.b*255,0,255))}getHexString(t=Ee){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ne.workingColorSpace){ne.fromWorkingColorSpace(Fe.copy(this),e);let n=Fe.r,i=Fe.g,r=Fe.b,o=Math.max(n,i,r),a=Math.min(n,i,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ne.workingColorSpace){return ne.fromWorkingColorSpace(Fe.copy(this),e),t.r=Fe.r,t.g=Fe.g,t.b=Fe.b,t}getStyle(t=Ee){ne.fromWorkingColorSpace(Fe.copy(this),t);let e=Fe.r,n=Fe.g,i=Fe.b;return t!==Ee?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(si),this.setHSL(si.h+t,si.s+e,si.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(si),t.getHSL(Nr);let n=Ks(si.h,Nr.h,e),i=Ks(si.s,Nr.s,e),r=Ks(si.l,Nr.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Fe=new Ht;Ht.NAMES=nu;Yd=0,Bi=class extends ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yd++}),this.uuid=Cs(),this.name="",this.type="Material",this.blending=xs,this.side=hi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Do,this.blendDst=Uo,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ht(0,0,0),this.blendAlpha=0,this.depthFunc=$r,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Qc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qi,this.stencilZFail=Qi,this.stencilZPass=Qi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==xs&&(n.blending=this.blending),this.side!==hi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Do&&(n.blendSrc=this.blendSrc),this.blendDst!==Uo&&(n.blendDst=this.blendDst),this.blendEquation!==Ii&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==$r&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Qc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Qi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Qi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Qi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=i(t.textures),o=i(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},fi=class extends Bi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ht(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Hh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},be=new U,Or=new Zt,$e=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=jc,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=ai,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Or.fromBufferAttribute(this,e),Or.applyMatrix3(t),this.setXY(e,Or.x,Or.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyMatrix3(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyMatrix4(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.applyNormalMatrix(t),this.setXYZ(e,be.x,be.y,be.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)be.fromBufferAttribute(this,e),be.transformDirection(t),this.setXYZ(e,be.x,be.y,be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ps(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=He(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ps(e,this.array)),e}setX(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ps(e,this.array)),e}setY(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ps(e,this.array)),e}setZ(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ps(e,this.array)),e}setW(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),n=He(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),n=He(n,this.array),i=He(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),n=He(n,this.array),i=He(i,this.array),r=He(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==jc&&(t.usage=this.usage),t}},ca=class extends $e{constructor(t,e,n){super(new Uint16Array(t),e,n)}},ha=class extends $e{constructor(t,e,n){super(new Uint32Array(t),e,n)}},En=class extends $e{constructor(t,e,n){super(new Float32Array(t),e,n)}},Jd=0,un=new ge,yo=new qe,os=new U,sn=new Fi,Js=new Fi,Pe=new U,Wn=class s extends ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Jd++}),this.uuid=Cs(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(eu(t)?ha:ca)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Xt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return un.makeRotationFromQuaternion(t),this.applyMatrix4(un),this}rotateX(t){return un.makeRotationX(t),this.applyMatrix4(un),this}rotateY(t){return un.makeRotationY(t),this.applyMatrix4(un),this}rotateZ(t){return un.makeRotationZ(t),this.applyMatrix4(un),this}translate(t,e,n){return un.makeTranslation(t,e,n),this.applyMatrix4(un),this}scale(t,e,n){return un.makeScale(t,e,n),this.applyMatrix4(un),this}lookAt(t){return yo.lookAt(t),yo.updateMatrix(),this.applyMatrix4(yo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(os).negate(),this.translate(os.x,os.y,os.z),this}setFromPoints(t){let e=[];for(let n=0,i=t.length;n<i;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new En(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];sn.setFromBufferAttribute(r),this.morphTargetsRelative?(Pe.addVectors(this.boundingBox.min,sn.min),this.boundingBox.expandByPoint(Pe),Pe.addVectors(this.boundingBox.max,sn.max),this.boundingBox.expandByPoint(Pe)):(this.boundingBox.expandByPoint(sn.min),this.boundingBox.expandByPoint(sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new sr);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new U,1/0);return}if(t){let n=this.boundingSphere.center;if(sn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Js.setFromBufferAttribute(a),this.morphTargetsRelative?(Pe.addVectors(sn.min,Js.min),sn.expandByPoint(Pe),Pe.addVectors(sn.max,Js.max),sn.expandByPoint(Pe)):(sn.expandByPoint(Js.min),sn.expandByPoint(Js.max))}sn.getCenter(n);let i=0;for(let r=0,o=t.count;r<o;r++)Pe.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Pe));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Pe.fromBufferAttribute(a,c),l&&(os.fromBufferAttribute(t,c),Pe.add(os)),i=Math.max(i,n.distanceToSquared(Pe))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.array,i=e.position.array,r=e.normal.array,o=e.uv.array,a=i.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new $e(new Float32Array(4*a),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let b=0;b<a;b++)c[b]=new U,h[b]=new U;let u=new U,f=new U,p=new U,_=new Zt,g=new Zt,m=new Zt,d=new U,M=new U;function x(b,z,W){u.fromArray(i,b*3),f.fromArray(i,z*3),p.fromArray(i,W*3),_.fromArray(o,b*2),g.fromArray(o,z*2),m.fromArray(o,W*2),f.sub(u),p.sub(u),g.sub(_),m.sub(_);let K=1/(g.x*m.y-m.x*g.y);isFinite(K)&&(d.copy(f).multiplyScalar(m.y).addScaledVector(p,-g.y).multiplyScalar(K),M.copy(p).multiplyScalar(g.x).addScaledVector(f,-m.x).multiplyScalar(K),c[b].add(d),c[z].add(d),c[W].add(d),h[b].add(M),h[z].add(M),h[W].add(M))}let E=this.groups;E.length===0&&(E=[{start:0,count:n.length}]);for(let b=0,z=E.length;b<z;++b){let W=E[b],K=W.start,P=W.count;for(let B=K,G=K+P;B<G;B+=3)x(n[B+0],n[B+1],n[B+2])}let A=new U,C=new U,w=new U,N=new U;function v(b){w.fromArray(r,b*3),N.copy(w);let z=c[b];A.copy(z),A.sub(w.multiplyScalar(w.dot(z))).normalize(),C.crossVectors(N,z);let K=C.dot(h[b])<0?-1:1;l[b*4]=A.x,l[b*4+1]=A.y,l[b*4+2]=A.z,l[b*4+3]=K}for(let b=0,z=E.length;b<z;++b){let W=E[b],K=W.start,P=W.count;for(let B=K,G=K+P;B<G;B+=3)v(n[B+0]),v(n[B+1]),v(n[B+2])}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new $e(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);let i=new U,r=new U,o=new U,a=new U,l=new U,c=new U,h=new U,u=new U;if(t)for(let f=0,p=t.count;f<p;f+=3){let _=t.getX(f+0),g=t.getX(f+1),m=t.getX(f+2);i.fromBufferAttribute(e,_),r.fromBufferAttribute(e,g),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(_,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=e.count;f<p;f+=3)i.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Pe.fromBufferAttribute(t,e),Pe.normalize(),t.setXYZ(e,Pe.x,Pe.y,Pe.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),p=0,_=0;for(let g=0,m=l.length;g<m;g++){a.isInterleavedBufferAttribute?p=l[g]*a.data.stride+a.offset:p=l[g]*h;for(let d=0;d<h;d++)f[_++]=c[p++]}return new $e(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let a in i){let l=i[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],p=t(f,n);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},dh=new ge,Ri=new Go,Fr=new sr,ph=new U,ls=new U,cs=new U,hs=new U,Mo=new U,zr=new U,Br=new Zt,kr=new Zt,Vr=new Zt,mh=new U,gh=new U,_h=new U,Gr=new U,Hr=new U,Jt=class extends qe{constructor(t=new Wn,e=new fi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let a=this.morphTargetInfluences;if(r&&a){zr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Mo.fromBufferAttribute(u,t),o?zr.addScaledVector(Mo,h):zr.addScaledVector(Mo.sub(e),h))}e.add(zr)}return e}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fr.copy(n.boundingSphere),Fr.applyMatrix4(r),Ri.copy(t.ray).recast(t.near),!(Fr.containsPoint(Ri.origin)===!1&&(Ri.intersectSphere(Fr,ph)===null||Ri.origin.distanceToSquared(ph)>(t.far-t.near)**2))&&(dh.copy(r).invert(),Ri.copy(t.ray).applyMatrix4(dh),!(n.boundingBox!==null&&Ri.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ri)))}_computeIntersections(t,e,n){let i,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let _=0,g=f.length;_<g;_++){let m=f[_],d=o[m.materialIndex],M=Math.max(m.start,p.start),x=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let E=M,A=x;E<A;E+=3){let C=a.getX(E),w=a.getX(E+1),N=a.getX(E+2);i=Wr(this,d,t,n,c,h,u,C,w,N),i&&(i.faceIndex=Math.floor(E/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let _=Math.max(0,p.start),g=Math.min(a.count,p.start+p.count);for(let m=_,d=g;m<d;m+=3){let M=a.getX(m),x=a.getX(m+1),E=a.getX(m+2);i=Wr(this,o,t,n,c,h,u,M,x,E),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let _=0,g=f.length;_<g;_++){let m=f[_],d=o[m.materialIndex],M=Math.max(m.start,p.start),x=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let E=M,A=x;E<A;E+=3){let C=E,w=E+1,N=E+2;i=Wr(this,d,t,n,c,h,u,C,w,N),i&&(i.faceIndex=Math.floor(E/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let _=Math.max(0,p.start),g=Math.min(l.count,p.start+p.count);for(let m=_,d=g;m<d;m+=3){let M=m,x=m+1,E=m+2;i=Wr(this,o,t,n,c,h,u,M,x,E),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}};Xn=class s extends Wn{constructor(t=1,e=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,p=0;_("z","y","x",-1,-1,n,e,t,o,r,0),_("z","y","x",1,-1,n,e,-t,o,r,1),_("x","z","y",1,1,t,n,e,i,o,2),_("x","z","y",1,-1,t,n,-e,i,o,3),_("x","y","z",1,-1,t,e,n,i,r,4),_("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new En(c,3)),this.setAttribute("normal",new En(h,3)),this.setAttribute("uv",new En(u,2));function _(g,m,d,M,x,E,A,C,w,N,v){let b=E/w,z=A/N,W=E/2,K=A/2,P=C/2,B=w+1,G=N+1,H=0,q=0,Y=new U;for(let Z=0;Z<G;Z++){let Q=Z*z-K;for(let ft=0;ft<B;ft++){let X=ft*b-W;Y[g]=X*M,Y[m]=Q*x,Y[d]=P,c.push(Y.x,Y.y,Y.z),Y[g]=0,Y[m]=0,Y[d]=C>0?1:-1,h.push(Y.x,Y.y,Y.z),u.push(ft/w),u.push(1-Z/N),H+=1}}for(let Z=0;Z<N;Z++)for(let Q=0;Q<w;Q++){let ft=f+Q+B*Z,X=f+Q+B*(Z+1),J=f+(Q+1)+B*(Z+1),lt=f+(Q+1)+B*Z;l.push(ft,X,lt),l.push(X,J,lt),q+=6}a.addGroup(p,q,v),p+=q,f+=H}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};Kd={clone:Ts,merge:We},Qd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,jd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,qn=class extends Bi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Qd,this.fragmentShader=jd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ts(t.uniforms),this.uniformsGroups=$d(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?e.uniforms[i]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[i]={type:"m4",value:o.toArray()}:e.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},ua=class extends qe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ge,this.projectionMatrix=new ge,this.projectionMatrixInverse=new ge,this.coordinateSystem=kn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},ze=class extends ua{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ir*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan($s*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ir*2*Math.atan(Math.tan($s*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,i,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan($s*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*i/l,e-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},us=-90,fs=1,Ho=class extends qe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new ze(us,fs,t,e);i.layers=this.layers,this.add(i);let r=new ze(us,fs,t,e);r.layers=this.layers,this.add(r);let o=new ze(us,fs,t,e);o.layers=this.layers,this.add(o);let a=new ze(us,fs,t,e);a.layers=this.layers,this.add(a);let l=new ze(us,fs,t,e);l.layers=this.layers,this.add(l);let c=new ze(us,fs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===kn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===na)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,o),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(u,f,p),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},fa=class extends mn{constructor(t,e,n,i,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ms,super(t,e,n,i,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Wo=class extends Hn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];e.encoding!==void 0&&(Qs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===Oi?Ee:pn),this.texture=new fa(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:fn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Xn(5,5,5),r=new qn({name:"CubemapFromEquirect",uniforms:Ts(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Be,blending:oi});r.uniforms.tEquirect.value=e;let o=new Jt(i,r),a=e.minFilter;return e.minFilter===er&&(e.minFilter=fn),new Ho(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,i){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,i);t.setRenderTarget(r)}},So=new U,tp=new U,ep=new Xt,Bn=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=So.subVectors(n,e).cross(tp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(So),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||ep.getNormalMatrix(t),i=this.coplanarPoint(So).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Pi=new sr,Xr=new U,rr=class{constructor(t=new Bn,e=new Bn,n=new Bn,i=new Bn,r=new Bn,o=new Bn){this.planes=[t,e,n,i,r,o]}set(t,e,n,i,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=kn){let n=this.planes,i=t.elements,r=i[0],o=i[1],a=i[2],l=i[3],c=i[4],h=i[5],u=i[6],f=i[7],p=i[8],_=i[9],g=i[10],m=i[11],d=i[12],M=i[13],x=i[14],E=i[15];if(n[0].setComponents(l-r,f-c,m-p,E-d).normalize(),n[1].setComponents(l+r,f+c,m+p,E+d).normalize(),n[2].setComponents(l+o,f+h,m+_,E+M).normalize(),n[3].setComponents(l-o,f-h,m-_,E-M).normalize(),n[4].setComponents(l-a,f-u,m-g,E-x).normalize(),e===kn)n[5].setComponents(l+a,f+u,m+g,E+x).normalize();else if(e===na)n[5].setComponents(a,u,g,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Pi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Pi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Pi)}intersectsSprite(t){return Pi.center.set(0,0,0),Pi.radius=.7071067811865476,Pi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Pi)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Xr.x=i.normal.x>0?t.max.x:t.min.x,Xr.y=i.normal.y>0?t.max.y:t.min.y,Xr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Xr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};Yn=class s extends Wn{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=t/a,f=e/l,p=[],_=[],g=[],m=[];for(let d=0;d<h;d++){let M=d*f-o;for(let x=0;x<c;x++){let E=x*u-r;_.push(E,-M,0),g.push(0,0,1),m.push(x/a),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let M=0;M<a;M++){let x=M+c*d,E=M+c*(d+1),A=M+1+c*(d+1),C=M+1+c*d;p.push(x,E,C),p.push(E,A,C)}this.setIndex(p),this.setAttribute("position",new En(_,3)),this.setAttribute("normal",new En(g,3)),this.setAttribute("uv",new En(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},ip=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,sp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,rp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,ap=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,op=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,lp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,cp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,hp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,up=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,fp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,dp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,pp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,mp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,gp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,_p=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,xp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,vp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,yp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Mp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Sp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,bp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Tp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,wp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Ep=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Ap=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Cp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Rp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Pp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Lp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ip=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Dp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Up=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,Np=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Op=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Fp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,zp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Bp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,kp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Vp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Gp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Wp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Xp=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,qp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Yp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jp=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Zp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,$p=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Kp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Qp=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,jp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,em=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,nm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,im=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,sm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,rm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,am=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,om=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lm=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,cm=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,hm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,um=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,fm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,dm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,mm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,gm=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,_m=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,xm=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,vm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,ym=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Mm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Sm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Tm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,wm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Em=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Am=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Cm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Rm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Pm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Lm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Im=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Dm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Um=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Nm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Om=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Fm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,zm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,Bm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,km=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Vm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Gm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Hm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Wm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Xm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,qm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Ym=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Jm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Zm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,$m=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Km=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Qm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,jm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,tg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,eg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ng=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ig=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ag=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,og=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,cg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,hg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ug=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,fg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,dg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,mg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,gg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,_g=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Mg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,bg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Tg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,wg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Eg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Ag=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Rg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Lg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ig=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ug=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ng=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wt={alphahash_fragment:ip,alphahash_pars_fragment:sp,alphamap_fragment:rp,alphamap_pars_fragment:ap,alphatest_fragment:op,alphatest_pars_fragment:lp,aomap_fragment:cp,aomap_pars_fragment:hp,batching_pars_vertex:up,batching_vertex:fp,begin_vertex:dp,beginnormal_vertex:pp,bsdfs:mp,iridescence_fragment:gp,bumpmap_pars_fragment:_p,clipping_planes_fragment:xp,clipping_planes_pars_fragment:vp,clipping_planes_pars_vertex:yp,clipping_planes_vertex:Mp,color_fragment:Sp,color_pars_fragment:bp,color_pars_vertex:Tp,color_vertex:wp,common:Ep,cube_uv_reflection_fragment:Ap,defaultnormal_vertex:Cp,displacementmap_pars_vertex:Rp,displacementmap_vertex:Pp,emissivemap_fragment:Lp,emissivemap_pars_fragment:Ip,colorspace_fragment:Dp,colorspace_pars_fragment:Up,envmap_fragment:Np,envmap_common_pars_fragment:Op,envmap_pars_fragment:Fp,envmap_pars_vertex:zp,envmap_physical_pars_fragment:$p,envmap_vertex:Bp,fog_vertex:kp,fog_pars_vertex:Vp,fog_fragment:Gp,fog_pars_fragment:Hp,gradientmap_pars_fragment:Wp,lightmap_fragment:Xp,lightmap_pars_fragment:qp,lights_lambert_fragment:Yp,lights_lambert_pars_fragment:Jp,lights_pars_begin:Zp,lights_toon_fragment:Kp,lights_toon_pars_fragment:Qp,lights_phong_fragment:jp,lights_phong_pars_fragment:tm,lights_physical_fragment:em,lights_physical_pars_fragment:nm,lights_fragment_begin:im,lights_fragment_maps:sm,lights_fragment_end:rm,logdepthbuf_fragment:am,logdepthbuf_pars_fragment:om,logdepthbuf_pars_vertex:lm,logdepthbuf_vertex:cm,map_fragment:hm,map_pars_fragment:um,map_particle_fragment:fm,map_particle_pars_fragment:dm,metalnessmap_fragment:pm,metalnessmap_pars_fragment:mm,morphcolor_vertex:gm,morphnormal_vertex:_m,morphtarget_pars_vertex:xm,morphtarget_vertex:vm,normal_fragment_begin:ym,normal_fragment_maps:Mm,normal_pars_fragment:Sm,normal_pars_vertex:bm,normal_vertex:Tm,normalmap_pars_fragment:wm,clearcoat_normal_fragment_begin:Em,clearcoat_normal_fragment_maps:Am,clearcoat_pars_fragment:Cm,iridescence_pars_fragment:Rm,opaque_fragment:Pm,packing:Lm,premultiplied_alpha_fragment:Im,project_vertex:Dm,dithering_fragment:Um,dithering_pars_fragment:Nm,roughnessmap_fragment:Om,roughnessmap_pars_fragment:Fm,shadowmap_pars_fragment:zm,shadowmap_pars_vertex:Bm,shadowmap_vertex:km,shadowmask_pars_fragment:Vm,skinbase_vertex:Gm,skinning_pars_vertex:Hm,skinning_vertex:Wm,skinnormal_vertex:Xm,specularmap_fragment:qm,specularmap_pars_fragment:Ym,tonemapping_fragment:Jm,tonemapping_pars_fragment:Zm,transmission_fragment:$m,transmission_pars_fragment:Km,uv_pars_fragment:Qm,uv_pars_vertex:jm,uv_vertex:tg,worldpos_vertex:eg,background_vert:ng,background_frag:ig,backgroundCube_vert:sg,backgroundCube_frag:rg,cube_vert:ag,cube_frag:og,depth_vert:lg,depth_frag:cg,distanceRGBA_vert:hg,distanceRGBA_frag:ug,equirect_vert:fg,equirect_frag:dg,linedashed_vert:pg,linedashed_frag:mg,meshbasic_vert:gg,meshbasic_frag:_g,meshlambert_vert:xg,meshlambert_frag:vg,meshmatcap_vert:yg,meshmatcap_frag:Mg,meshnormal_vert:Sg,meshnormal_frag:bg,meshphong_vert:Tg,meshphong_frag:wg,meshphysical_vert:Eg,meshphysical_frag:Ag,meshtoon_vert:Cg,meshtoon_frag:Rg,points_vert:Pg,points_frag:Lg,shadow_vert:Ig,shadow_frag:Dg,sprite_vert:Ug,sprite_frag:Ng},ut={common:{diffuse:{value:new Ht(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new Zt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ht(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ht(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new Ht(16777215)},opacity:{value:1},center:{value:new Zt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},Cn={basic:{uniforms:We([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.fog]),vertexShader:Wt.meshbasic_vert,fragmentShader:Wt.meshbasic_frag},lambert:{uniforms:We([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Ht(0)}}]),vertexShader:Wt.meshlambert_vert,fragmentShader:Wt.meshlambert_frag},phong:{uniforms:We([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Ht(0)},specular:{value:new Ht(1118481)},shininess:{value:30}}]),vertexShader:Wt.meshphong_vert,fragmentShader:Wt.meshphong_frag},standard:{uniforms:We([ut.common,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.roughnessmap,ut.metalnessmap,ut.fog,ut.lights,{emissive:{value:new Ht(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag},toon:{uniforms:We([ut.common,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.gradientmap,ut.fog,ut.lights,{emissive:{value:new Ht(0)}}]),vertexShader:Wt.meshtoon_vert,fragmentShader:Wt.meshtoon_frag},matcap:{uniforms:We([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,{matcap:{value:null}}]),vertexShader:Wt.meshmatcap_vert,fragmentShader:Wt.meshmatcap_frag},points:{uniforms:We([ut.points,ut.fog]),vertexShader:Wt.points_vert,fragmentShader:Wt.points_frag},dashed:{uniforms:We([ut.common,ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Wt.linedashed_vert,fragmentShader:Wt.linedashed_frag},depth:{uniforms:We([ut.common,ut.displacementmap]),vertexShader:Wt.depth_vert,fragmentShader:Wt.depth_frag},normal:{uniforms:We([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,{opacity:{value:1}}]),vertexShader:Wt.meshnormal_vert,fragmentShader:Wt.meshnormal_frag},sprite:{uniforms:We([ut.sprite,ut.fog]),vertexShader:Wt.sprite_vert,fragmentShader:Wt.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Wt.background_vert,fragmentShader:Wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Wt.backgroundCube_vert,fragmentShader:Wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Wt.cube_vert,fragmentShader:Wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Wt.equirect_vert,fragmentShader:Wt.equirect_frag},distanceRGBA:{uniforms:We([ut.common,ut.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Wt.distanceRGBA_vert,fragmentShader:Wt.distanceRGBA_frag},shadow:{uniforms:We([ut.lights,ut.fog,{color:{value:new Ht(0)},opacity:{value:1}}]),vertexShader:Wt.shadow_vert,fragmentShader:Wt.shadow_frag}};Cn.physical={uniforms:We([Cn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new Zt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new Ht(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new Zt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new Ht(0)},specularColor:{value:new Ht(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new Zt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag};qr={r:0,b:0,g:0};da=class extends ua{constructor(t=-1,e=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,o=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},gs=4,xh=[.125,.215,.35,.446,.526,.582],Di=20,bo=new da,vh=new Ht,To=null,wo=0,Eo=0,Li=(1+Math.sqrt(5))/2,ds=1/Li,yh=[new U(1,1,1),new U(-1,1,1),new U(1,1,-1),new U(-1,1,-1),new U(0,Li,ds),new U(0,Li,-ds),new U(ds,0,Li),new U(-ds,0,Li),new U(Li,ds,0),new U(-Li,ds,0)],ws=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){To=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),Eo=this._renderer.getActiveMipmapLevel(),this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=bh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Sh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(To,wo,Eo),t.scissorTest=!1,Yr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ms||t.mapping===Ss?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),To=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),Eo=this._renderer.getActiveMipmapLevel();let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:fn,minFilter:fn,generateMipmaps:!1,type:nr,format:wn,colorSpace:Gn,depthBuffer:!1},i=Mh(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Mh(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Gg(r)),this._blurMaterial=Hg(r,t,e)}return i}_compileMaterial(t){let e=new Jt(this._lodPlanes[0],t);this._renderer.compile(e,bo)}_sceneToCubeUV(t,e,n,i){let a=new ze(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(vh),h.toneMapping=li,h.autoClear=!1;let p=new fi({name:"PMREM.Background",side:Be,depthWrite:!1,depthTest:!1}),_=new Jt(new Xn,p),g=!1,m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,g=!0):(p.color.copy(vh),g=!0);for(let d=0;d<6;d++){let M=d%3;M===0?(a.up.set(0,l[d],0),a.lookAt(c[d],0,0)):M===1?(a.up.set(0,0,l[d]),a.lookAt(0,c[d],0)):(a.up.set(0,l[d],0),a.lookAt(0,0,c[d]));let x=this._cubeSize;Yr(i,M*x,d>2?x:0,x,x),h.setRenderTarget(i),g&&h.render(_,a),h.render(t,a)}_.geometry.dispose(),_.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){let n=this._renderer,i=t.mapping===Ms||t.mapping===Ss;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=bh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Sh());let r=i?this._cubemapMaterial:this._equirectMaterial,o=new Jt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let l=this._cubeSize;Yr(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,bo)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let i=1;i<this._lodPlanes.length;i++){let r=Math.sqrt(this._sigmas[i]*this._sigmas[i]-this._sigmas[i-1]*this._sigmas[i-1]),o=yh[(i-1)%yh.length];this._blur(t,i-1,i,r,o)}e.autoClear=n}_blur(t,e,n,i,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,i,"latitudinal",r),this._halfBlur(o,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new Jt(this._lodPlanes[i],c),f=c.uniforms,p=this._sizeLods[n]-1,_=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Di-1),g=r/_,m=isFinite(r)?1+Math.floor(h*g):Di;m>Di&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Di}`);let d=[],M=0;for(let w=0;w<Di;++w){let N=w/g,v=Math.exp(-N*N/2);d.push(v),w===0?M+=v:w<m&&(M+=2*v)}for(let w=0;w<d.length;w++)d[w]=d[w]/M;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=d,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:x}=this;f.dTheta.value=_,f.mipInt.value=x-n;let E=this._sizeLods[i],A=3*E*(i>x-gs?i-x+gs:0),C=4*(this._cubeSize-E);Yr(e,A,C,3*E,2*E),l.setRenderTarget(e),l.render(u,bo)}};pa=class extends mn{constructor(t,e,n,i,r,o,a,l,c,h){if(h=h!==void 0?h:Ni,h!==Ni&&h!==bs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ni&&(n=ri),n===void 0&&h===bs&&(n=Ui),super(null,i,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Xe,this.minFilter=l!==void 0?l:Xe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},ru=new mn,au=new pa(1,1);au.compareFunction=tu;ou=new oa,lu=new Vo,cu=new fa,Th=[],wh=[],Eh=new Float32Array(16),Ah=new Float32Array(9),Ch=new Float32Array(4);Xo=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=x_(e.type)}},qo=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=z_(e.type)}},Yo=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,o=i.length;r!==o;++r){let a=i[r];a.setValue(t,e[a.id],n)}}},Ao=/(\w+)(\])?(\[|\.)?/g;ys=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let r=t.getActiveUniform(e,i),o=t.getUniformLocation(e,r.name);B_(r,o,this)}}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let o=t[i];o.id in e&&n.push(o)}return n}};k_=37297,V_=0;$_=/^[ \t]*#include +<([\w\d./]+)>/gm;K_=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);j_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;o0=0,Zo=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new $o(t),e.set(t,n)),n}},$o=class{constructor(t){this.id=o0++,this.code=t,this.usedTimes=0}};p0=0;Ko=class extends Bi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ud,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Qo=class extends Bi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},x0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,v0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;jo=class extends ze{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Vn=class extends qe{constructor(){super(),this.isGroup=!0,this.type="Group"}},T0={type:"move"},js=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Vn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Vn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Vn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let g of t.hand.values()){let m=e.getJointPose(g,n),d=this._getHandJoint(c,g);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),p=.02,_=.005;c.inputState.pinching&&f>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(T0)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Vn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},tl=class extends ui{constructor(t,e){super();let n=this,i=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,p=null,_=null,g=e.getContextAttributes(),m=null,d=null,M=[],x=[],E=new Zt,A=null,C=new ze;C.layers.enable(1),C.viewport=new ue;let w=new ze;w.layers.enable(2),w.viewport=new ue;let N=[C,w],v=new jo;v.layers.enable(1),v.layers.enable(2);let b=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let J=M[X];return J===void 0&&(J=new js,M[X]=J),J.getTargetRaySpace()},this.getControllerGrip=function(X){let J=M[X];return J===void 0&&(J=new js,M[X]=J),J.getGripSpace()},this.getHand=function(X){let J=M[X];return J===void 0&&(J=new js,M[X]=J),J.getHandSpace()};function W(X){let J=x.indexOf(X.inputSource);if(J===-1)return;let lt=M[J];lt!==void 0&&(lt.update(X.inputSource,X.frame,c||o),lt.dispatchEvent({type:X.type,data:X.inputSource}))}function K(){i.removeEventListener("select",W),i.removeEventListener("selectstart",W),i.removeEventListener("selectend",W),i.removeEventListener("squeeze",W),i.removeEventListener("squeezestart",W),i.removeEventListener("squeezeend",W),i.removeEventListener("end",K),i.removeEventListener("inputsourceschange",P);for(let X=0;X<M.length;X++){let J=x[X];J!==null&&(x[X]=null,M[X].disconnect(J))}b=null,z=null,t.setRenderTarget(m),p=null,f=null,u=null,i=null,d=null,ft.stop(),n.isPresenting=!1,t.setPixelRatio(A),t.setSize(E.width,E.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(X){c=X},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u},this.getFrame=function(){return _},this.getSession=function(){return i},this.setSession=async function(X){if(i=X,i!==null){if(m=t.getRenderTarget(),i.addEventListener("select",W),i.addEventListener("selectstart",W),i.addEventListener("selectend",W),i.addEventListener("squeeze",W),i.addEventListener("squeezestart",W),i.addEventListener("squeezeend",W),i.addEventListener("end",K),i.addEventListener("inputsourceschange",P),g.xrCompatible!==!0&&await e.makeXRCompatible(),A=t.getPixelRatio(),t.getSize(E),i.renderState.layers===void 0||t.capabilities.isWebGL2===!1){let J={antialias:i.renderState.layers===void 0?g.antialias:!0,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(i,e,J),i.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),d=new Hn(p.framebufferWidth,p.framebufferHeight,{format:wn,type:ci,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let J=null,lt=null,St=null;g.depth&&(St=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,J=g.stencil?bs:Ni,lt=g.stencil?Ui:ri);let vt={colorFormat:e.RGBA8,depthFormat:St,scaleFactor:r};u=new XRWebGLBinding(i,e),f=u.createProjectionLayer(vt),i.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),d=new Hn(f.textureWidth,f.textureHeight,{format:wn,type:ci,depthTexture:new pa(f.textureWidth,f.textureHeight,lt,void 0,void 0,void 0,void 0,void 0,void 0,J),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0});let Lt=t.properties.get(d);Lt.__ignoreDepthValues=f.ignoreDepthValues}d.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),ft.setContext(i),ft.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode};function P(X){for(let J=0;J<X.removed.length;J++){let lt=X.removed[J],St=x.indexOf(lt);St>=0&&(x[St]=null,M[St].disconnect(lt))}for(let J=0;J<X.added.length;J++){let lt=X.added[J],St=x.indexOf(lt);if(St===-1){for(let Lt=0;Lt<M.length;Lt++)if(Lt>=x.length){x.push(lt),St=Lt;break}else if(x[Lt]===null){x[Lt]=lt,St=Lt;break}if(St===-1)break}let vt=M[St];vt&&vt.connect(lt)}}let B=new U,G=new U;function H(X,J,lt){B.setFromMatrixPosition(J.matrixWorld),G.setFromMatrixPosition(lt.matrixWorld);let St=B.distanceTo(G),vt=J.projectionMatrix.elements,Lt=lt.projectionMatrix.elements,Ft=vt[14]/(vt[10]-1),It=vt[14]/(vt[10]+1),qt=(vt[9]+1)/vt[5],k=(vt[9]-1)/vt[5],Ie=(vt[8]-1)/vt[0],wt=(Lt[8]+1)/Lt[0],gt=Ft*Ie,Mt=Ft*wt,oe=St/(-Ie+wt),Et=oe*-Ie;J.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(Et),X.translateZ(oe),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert();let T=Ft+oe,S=It+oe,V=gt-Et,it=Mt+(St-Et),j=qt*It/S*T,tt=k*It/S*T;X.projectionMatrix.makePerspective(V,it,j,tt,T,S),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}function q(X,J){J===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(J.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(i===null)return;v.near=w.near=C.near=X.near,v.far=w.far=C.far=X.far,(b!==v.near||z!==v.far)&&(i.updateRenderState({depthNear:v.near,depthFar:v.far}),b=v.near,z=v.far);let J=X.parent,lt=v.cameras;q(v,J);for(let St=0;St<lt.length;St++)q(lt[St],J);lt.length===2?H(v,C,w):v.projectionMatrix.copy(C.projectionMatrix),Y(X,v,J)};function Y(X,J,lt){lt===null?X.matrix.copy(J.matrixWorld):(X.matrix.copy(lt.matrixWorld),X.matrix.invert(),X.matrix.multiply(J.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(J.projectionMatrix),X.projectionMatrixInverse.copy(J.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=ir*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(X){l=X,f!==null&&(f.fixedFoveation=X),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=X)};let Z=null;function Q(X,J){if(h=J.getViewerPose(c||o),_=J,h!==null){let lt=h.views;p!==null&&(t.setRenderTargetFramebuffer(d,p.framebuffer),t.setRenderTarget(d));let St=!1;lt.length!==v.cameras.length&&(v.cameras.length=0,St=!0);for(let vt=0;vt<lt.length;vt++){let Lt=lt[vt],Ft=null;if(p!==null)Ft=p.getViewport(Lt);else{let qt=u.getViewSubImage(f,Lt);Ft=qt.viewport,vt===0&&(t.setRenderTargetTextures(d,qt.colorTexture,f.ignoreDepthValues?void 0:qt.depthStencilTexture),t.setRenderTarget(d))}let It=N[vt];It===void 0&&(It=new ze,It.layers.enable(vt),It.viewport=new ue,N[vt]=It),It.matrix.fromArray(Lt.transform.matrix),It.matrix.decompose(It.position,It.quaternion,It.scale),It.projectionMatrix.fromArray(Lt.projectionMatrix),It.projectionMatrixInverse.copy(It.projectionMatrix).invert(),It.viewport.set(Ft.x,Ft.y,Ft.width,Ft.height),vt===0&&(v.matrix.copy(It.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),St===!0&&v.cameras.push(It)}}for(let lt=0;lt<M.length;lt++){let St=x[lt],vt=M[lt];St!==null&&vt!==void 0&&vt.update(St,J,c||o)}Z&&Z(X,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),_=null}let ft=new su;ft.setAnimationLoop(Q),this.setAnimationLoop=function(X){Z=X},this.dispose=function(){}}};ar=class{constructor(t={}){let{canvas:e=Nd(),context:n=null,depth:i=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=t;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=o;let p=new Uint32Array(4),_=new Int32Array(4),g=null,m=null,d=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ee,this._useLegacyLights=!1,this.toneMapping=li,this.toneMappingExposure=1;let x=this,E=!1,A=0,C=0,w=null,N=-1,v=null,b=new ue,z=new ue,W=null,K=new Ht(0),P=0,B=e.width,G=e.height,H=1,q=null,Y=null,Z=new ue(0,0,B,G),Q=new ue(0,0,B,G),ft=!1,X=new rr,J=!1,lt=!1,St=null,vt=new ge,Lt=new Zt,Ft=new U,It={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function qt(){return w===null?H:1}let k=n;function Ie(y,L){for(let I=0;I<y.length;I++){let F=y[I],D=e.getContext(F,L);if(D!==null)return D}return null}try{let y={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r160"),e.addEventListener("webglcontextlost",nt,!1),e.addEventListener("webglcontextrestored",R,!1),e.addEventListener("webglcontextcreationerror",ct,!1),k===null){let L=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&L.shift(),k=Ie(L,y),k===null)throw Ie(L)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&k instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),k.getShaderPrecisionFormat===void 0&&(k.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let wt,gt,Mt,oe,Et,T,S,V,it,j,tt,bt,dt,_t,Dt,Vt,et,$t,zt,Nt,Tt,mt,Bt,Kt;function ae(){wt=new Xg(k),gt=new Bg(k,wt,t),wt.init(gt),mt=new b0(k,wt,gt),Mt=new M0(k,wt,gt),oe=new Jg(k),Et=new c0,T=new S0(k,wt,Mt,Et,gt,mt,oe),S=new Vg(x),V=new Wg(x),it=new np(k,gt),Bt=new Fg(k,wt,it,gt),j=new qg(k,it,oe,Bt),tt=new Qg(k,j,it,oe),zt=new Kg(k,gt,T),Vt=new kg(Et),bt=new l0(x,S,V,wt,gt,Bt,Vt),dt=new w0(x,Et),_t=new u0,Dt=new _0(wt,gt),$t=new Og(x,S,V,Mt,tt,f,l),et=new y0(x,tt,gt),Kt=new E0(k,oe,gt,Mt),Nt=new zg(k,wt,oe,gt),Tt=new Yg(k,wt,oe,gt),oe.programs=bt.programs,x.capabilities=gt,x.extensions=wt,x.properties=Et,x.renderLists=_t,x.shadowMap=et,x.state=Mt,x.info=oe}ae();let Gt=new tl(x,k);this.xr=Gt,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let y=wt.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){let y=wt.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(y){y!==void 0&&(H=y,this.setSize(B,G,!1))},this.getSize=function(y){return y.set(B,G)},this.setSize=function(y,L,I=!0){if(Gt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=y,G=L,e.width=Math.floor(y*H),e.height=Math.floor(L*H),I===!0&&(e.style.width=y+"px",e.style.height=L+"px"),this.setViewport(0,0,y,L)},this.getDrawingBufferSize=function(y){return y.set(B*H,G*H).floor()},this.setDrawingBufferSize=function(y,L,I){B=y,G=L,H=I,e.width=Math.floor(y*I),e.height=Math.floor(L*I),this.setViewport(0,0,y,L)},this.getCurrentViewport=function(y){return y.copy(b)},this.getViewport=function(y){return y.copy(Z)},this.setViewport=function(y,L,I,F){y.isVector4?Z.set(y.x,y.y,y.z,y.w):Z.set(y,L,I,F),Mt.viewport(b.copy(Z).multiplyScalar(H).floor())},this.getScissor=function(y){return y.copy(Q)},this.setScissor=function(y,L,I,F){y.isVector4?Q.set(y.x,y.y,y.z,y.w):Q.set(y,L,I,F),Mt.scissor(z.copy(Q).multiplyScalar(H).floor())},this.getScissorTest=function(){return ft},this.setScissorTest=function(y){Mt.setScissorTest(ft=y)},this.setOpaqueSort=function(y){q=y},this.setTransparentSort=function(y){Y=y},this.getClearColor=function(y){return y.copy($t.getClearColor())},this.setClearColor=function(){$t.setClearColor.apply($t,arguments)},this.getClearAlpha=function(){return $t.getClearAlpha()},this.setClearAlpha=function(){$t.setClearAlpha.apply($t,arguments)},this.clear=function(y=!0,L=!0,I=!0){let F=0;if(y){let D=!1;if(w!==null){let st=w.texture.format;D=st===$h||st===Zh||st===Jh}if(D){let st=w.texture.type,pt=st===ci||st===ri||st===_l||st===Ui||st===qh||st===Yh,xt=$t.getClearColor(),yt=$t.getClearAlpha(),Rt=xt.r,Pt=xt.g,Ut=xt.b;pt?(p[0]=Rt,p[1]=Pt,p[2]=Ut,p[3]=yt,k.clearBufferuiv(k.COLOR,0,p)):(_[0]=Rt,_[1]=Pt,_[2]=Ut,_[3]=yt,k.clearBufferiv(k.COLOR,0,_))}else F|=k.COLOR_BUFFER_BIT}L&&(F|=k.DEPTH_BUFFER_BIT),I&&(F|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(F)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",nt,!1),e.removeEventListener("webglcontextrestored",R,!1),e.removeEventListener("webglcontextcreationerror",ct,!1),_t.dispose(),Dt.dispose(),Et.dispose(),S.dispose(),V.dispose(),tt.dispose(),Bt.dispose(),Kt.dispose(),bt.dispose(),Gt.dispose(),Gt.removeEventListener("sessionstart",ye),Gt.removeEventListener("sessionend",kt),St&&(St.dispose(),St=null),Me.stop()};function nt(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function R(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;let y=oe.autoReset,L=et.enabled,I=et.autoUpdate,F=et.needsUpdate,D=et.type;ae(),oe.autoReset=y,et.enabled=L,et.autoUpdate=I,et.needsUpdate=F,et.type=D}function ct(y){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function ot(y){let L=y.target;L.removeEventListener("dispose",ot),At(L)}function At(y){Ct(y),Et.remove(y)}function Ct(y){let L=Et.get(y).programs;L!==void 0&&(L.forEach(function(I){bt.releaseProgram(I)}),y.isShaderMaterial&&bt.releaseShaderCache(y))}this.renderBufferDirect=function(y,L,I,F,D,st){L===null&&(L=It);let pt=D.isMesh&&D.matrixWorld.determinant()<0,xt=rt(y,L,I,F,D);Mt.setMaterial(F,pt);let yt=I.index,Rt=1;if(F.wireframe===!0){if(yt=j.getWireframeAttribute(I),yt===void 0)return;Rt=2}let Pt=I.drawRange,Ut=I.attributes.position,ee=Pt.start*Rt,Te=(Pt.start+Pt.count)*Rt;st!==null&&(ee=Math.max(ee,st.start*Rt),Te=Math.min(Te,(st.start+st.count)*Rt)),yt!==null?(ee=Math.max(ee,0),Te=Math.min(Te,yt.count)):Ut!=null&&(ee=Math.max(ee,0),Te=Math.min(Te,Ut.count));let se=Te-ee;if(se<0||se===1/0)return;Bt.setup(D,F,xt,I,yt);let we,te=Nt;if(yt!==null&&(we=it.get(yt),te=Tt,te.setIndex(we)),D.isMesh)F.wireframe===!0?(Mt.setLineWidth(F.wireframeLinewidth*qt()),te.setMode(k.LINES)):te.setMode(k.TRIANGLES);else if(D.isLine){let Ot=F.linewidth;Ot===void 0&&(Ot=1),Mt.setLineWidth(Ot*qt()),D.isLineSegments?te.setMode(k.LINES):D.isLineLoop?te.setMode(k.LINE_LOOP):te.setMode(k.LINE_STRIP)}else D.isPoints?te.setMode(k.POINTS):D.isSprite&&te.setMode(k.TRIANGLES);if(D.isBatchedMesh)te.renderMultiDraw(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount);else if(D.isInstancedMesh)te.renderInstances(ee,se,D.count);else if(I.isInstancedBufferGeometry){let Ot=I._maxInstanceCount!==void 0?I._maxInstanceCount:1/0,Hs=Math.min(I.instanceCount,Ot);te.renderInstances(ee,se,Hs)}else te.render(ee,se)};function Qt(y,L,I){y.transparent===!0&&y.side===dn&&y.forceSinglePass===!1?(y.side=Be,y.needsUpdate=!0,Ti(y,L,I),y.side=hi,y.needsUpdate=!0,Ti(y,L,I),y.side=dn):Ti(y,L,I)}this.compile=function(y,L,I=null){I===null&&(I=y),m=Dt.get(I),m.init(),M.push(m),I.traverseVisible(function(D){D.isLight&&D.layers.test(L.layers)&&(m.pushLight(D),D.castShadow&&m.pushShadow(D))}),y!==I&&y.traverseVisible(function(D){D.isLight&&D.layers.test(L.layers)&&(m.pushLight(D),D.castShadow&&m.pushShadow(D))}),m.setupLights(x._useLegacyLights);let F=new Set;return y.traverse(function(D){let st=D.material;if(st)if(Array.isArray(st))for(let pt=0;pt<st.length;pt++){let xt=st[pt];Qt(xt,I,D),F.add(xt)}else Qt(st,I,D),F.add(st)}),M.pop(),m=null,F},this.compileAsync=function(y,L,I=null){let F=this.compile(y,L,I);return new Promise(D=>{function st(){if(F.forEach(function(pt){Et.get(pt).currentProgram.isReady()&&F.delete(pt)}),F.size===0){D(y);return}setTimeout(st,10)}wt.get("KHR_parallel_shader_compile")!==null?st():setTimeout(st,10)})};let jt=null;function ve(y){jt&&jt(y)}function ye(){Me.stop()}function kt(){Me.start()}let Me=new su;Me.setAnimationLoop(ve),typeof self<"u"&&Me.setContext(self),this.setAnimationLoop=function(y){jt=y,Gt.setAnimationLoop(y),y===null?Me.stop():Me.start()},Gt.addEventListener("sessionstart",ye),Gt.addEventListener("sessionend",kt),this.render=function(y,L){if(L!==void 0&&L.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),Gt.enabled===!0&&Gt.isPresenting===!0&&(Gt.cameraAutoUpdate===!0&&Gt.updateCamera(L),L=Gt.getCamera()),y.isScene===!0&&y.onBeforeRender(x,y,L,w),m=Dt.get(y,M.length),m.init(),M.push(m),vt.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),X.setFromProjectionMatrix(vt),lt=this.localClippingEnabled,J=Vt.init(this.clippingPlanes,lt),g=_t.get(y,d.length),g.init(),d.push(g),Ze(y,L,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(q,Y),this.info.render.frame++,J===!0&&Vt.beginShadows();let I=m.state.shadowsArray;if(et.render(I,y,L),J===!0&&Vt.endShadows(),this.info.autoReset===!0&&this.info.reset(),$t.render(g,y),m.setupLights(x._useLegacyLights),L.isArrayCamera){let F=L.cameras;for(let D=0,st=F.length;D<st;D++){let pt=F[D];Gs(g,y,pt,pt.viewport)}}else Gs(g,y,L);w!==null&&(T.updateMultisampleRenderTarget(w),T.updateRenderTargetMipmap(w)),y.isScene===!0&&y.onAfterRender(x,y,L),Bt.resetDefaultState(),N=-1,v=null,M.pop(),M.length>0?m=M[M.length-1]:m=null,d.pop(),d.length>0?g=d[d.length-1]:g=null};function Ze(y,L,I,F){if(y.visible===!1)return;if(y.layers.test(L.layers)){if(y.isGroup)I=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(L);else if(y.isLight)m.pushLight(y),y.castShadow&&m.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||X.intersectsSprite(y)){F&&Ft.setFromMatrixPosition(y.matrixWorld).applyMatrix4(vt);let pt=tt.update(y),xt=y.material;xt.visible&&g.push(y,pt,xt,I,Ft.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||X.intersectsObject(y))){let pt=tt.update(y),xt=y.material;if(F&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),Ft.copy(y.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Ft.copy(pt.boundingSphere.center)),Ft.applyMatrix4(y.matrixWorld).applyMatrix4(vt)),Array.isArray(xt)){let yt=pt.groups;for(let Rt=0,Pt=yt.length;Rt<Pt;Rt++){let Ut=yt[Rt],ee=xt[Ut.materialIndex];ee&&ee.visible&&g.push(y,pt,ee,I,Ft.z,Ut)}}else xt.visible&&g.push(y,pt,xt,I,Ft.z,null)}}let st=y.children;for(let pt=0,xt=st.length;pt<xt;pt++)Ze(st[pt],L,I,F)}function Gs(y,L,I,F){let D=y.opaque,st=y.transmissive,pt=y.transparent;m.setupLightsView(I),J===!0&&Vt.setGlobalState(x.clippingPlanes,I),st.length>0&&Ja(D,st,L,I),F&&Mt.viewport(b.copy(F)),D.length>0&&Si(D,L,I),st.length>0&&Si(st,L,I),pt.length>0&&Si(pt,L,I),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function Ja(y,L,I,F){if((I.isScene===!0?I.overrideMaterial:null)!==null)return;let st=gt.isWebGL2;St===null&&(St=new Hn(1,1,{generateMipmaps:!0,type:wt.has("EXT_color_buffer_half_float")?nr:ci,minFilter:er,samples:st?4:0})),x.getDrawingBufferSize(Lt),st?St.setSize(Lt.x,Lt.y):St.setSize(ia(Lt.x),ia(Lt.y));let pt=x.getRenderTarget();x.setRenderTarget(St),x.getClearColor(K),P=x.getClearAlpha(),P<1&&x.setClearColor(16777215,.5),x.clear();let xt=x.toneMapping;x.toneMapping=li,Si(y,I,F),T.updateMultisampleRenderTarget(St),T.updateRenderTargetMipmap(St);let yt=!1;for(let Rt=0,Pt=L.length;Rt<Pt;Rt++){let Ut=L[Rt],ee=Ut.object,Te=Ut.geometry,se=Ut.material,we=Ut.group;if(se.side===dn&&ee.layers.test(F.layers)){let te=se.side;se.side=Be,se.needsUpdate=!0,bi(ee,I,F,Te,se,we),se.side=te,se.needsUpdate=!0,yt=!0}}yt===!0&&(T.updateMultisampleRenderTarget(St),T.updateRenderTargetMipmap(St)),x.setRenderTarget(pt),x.setClearColor(K,P),x.toneMapping=xt}function Si(y,L,I){let F=L.isScene===!0?L.overrideMaterial:null;for(let D=0,st=y.length;D<st;D++){let pt=y[D],xt=pt.object,yt=pt.geometry,Rt=F===null?pt.material:F,Pt=pt.group;xt.layers.test(I.layers)&&bi(xt,L,I,yt,Rt,Pt)}}function bi(y,L,I,F,D,st){y.onBeforeRender(x,L,I,F,D,st),y.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),D.onBeforeRender(x,L,I,F,y,st),D.transparent===!0&&D.side===dn&&D.forceSinglePass===!1?(D.side=Be,D.needsUpdate=!0,x.renderBufferDirect(I,L,F,D,y,st),D.side=hi,D.needsUpdate=!0,x.renderBufferDirect(I,L,F,D,y,st),D.side=dn):x.renderBufferDirect(I,L,F,D,y,st),y.onAfterRender(x,L,I,F,D,st)}function Ti(y,L,I){L.isScene!==!0&&(L=It);let F=Et.get(y),D=m.state.lights,st=m.state.shadowsArray,pt=D.state.version,xt=bt.getParameters(y,D.state,st,L,I),yt=bt.getProgramCacheKey(xt),Rt=F.programs;F.environment=y.isMeshStandardMaterial?L.environment:null,F.fog=L.fog,F.envMap=(y.isMeshStandardMaterial?V:S).get(y.envMap||F.environment),Rt===void 0&&(y.addEventListener("dispose",ot),Rt=new Map,F.programs=Rt);let Pt=Rt.get(yt);if(Pt!==void 0){if(F.currentProgram===Pt&&F.lightsStateVersion===pt)return $(y,xt),Pt}else xt.uniforms=bt.getUniforms(y),y.onBuild(I,xt,x),y.onBeforeCompile(xt,x),Pt=bt.acquireProgram(xt,yt),Rt.set(yt,Pt),F.uniforms=xt.uniforms;let Ut=F.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Ut.clippingPlanes=Vt.uniform),$(y,xt),F.needsLights=ht(y),F.lightsStateVersion=pt,F.needsLights&&(Ut.ambientLightColor.value=D.state.ambient,Ut.lightProbe.value=D.state.probe,Ut.directionalLights.value=D.state.directional,Ut.directionalLightShadows.value=D.state.directionalShadow,Ut.spotLights.value=D.state.spot,Ut.spotLightShadows.value=D.state.spotShadow,Ut.rectAreaLights.value=D.state.rectArea,Ut.ltc_1.value=D.state.rectAreaLTC1,Ut.ltc_2.value=D.state.rectAreaLTC2,Ut.pointLights.value=D.state.point,Ut.pointLightShadows.value=D.state.pointShadow,Ut.hemisphereLights.value=D.state.hemi,Ut.directionalShadowMap.value=D.state.directionalShadowMap,Ut.directionalShadowMatrix.value=D.state.directionalShadowMatrix,Ut.spotShadowMap.value=D.state.spotShadowMap,Ut.spotLightMatrix.value=D.state.spotLightMatrix,Ut.spotLightMap.value=D.state.spotLightMap,Ut.pointShadowMap.value=D.state.pointShadowMap,Ut.pointShadowMatrix.value=D.state.pointShadowMatrix),F.currentProgram=Pt,F.uniformsList=null,Pt}function O(y){if(y.uniformsList===null){let L=y.currentProgram.getUniforms();y.uniformsList=ys.seqWithValue(L.seq,y.uniforms)}return y.uniformsList}function $(y,L){let I=Et.get(y);I.outputColorSpace=L.outputColorSpace,I.batching=L.batching,I.instancing=L.instancing,I.instancingColor=L.instancingColor,I.skinning=L.skinning,I.morphTargets=L.morphTargets,I.morphNormals=L.morphNormals,I.morphColors=L.morphColors,I.morphTargetsCount=L.morphTargetsCount,I.numClippingPlanes=L.numClippingPlanes,I.numIntersection=L.numClipIntersection,I.vertexAlphas=L.vertexAlphas,I.vertexTangents=L.vertexTangents,I.toneMapping=L.toneMapping}function rt(y,L,I,F,D){L.isScene!==!0&&(L=It),T.resetTextureUnits();let st=L.fog,pt=F.isMeshStandardMaterial?L.environment:null,xt=w===null?x.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:Gn,yt=(F.isMeshStandardMaterial?V:S).get(F.envMap||pt),Rt=F.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,Pt=!!I.attributes.tangent&&(!!F.normalMap||F.anisotropy>0),Ut=!!I.morphAttributes.position,ee=!!I.morphAttributes.normal,Te=!!I.morphAttributes.color,se=li;F.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(se=x.toneMapping);let we=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,te=we!==void 0?we.length:0,Ot=Et.get(F),Hs=m.state.lights;if(J===!0&&(lt===!0||y!==v)){let hn=y===v&&F.id===N;Vt.setState(F,y,hn)}let le=!1;F.version===Ot.__version?(Ot.needsLights&&Ot.lightsStateVersion!==Hs.state.version||Ot.outputColorSpace!==xt||D.isBatchedMesh&&Ot.batching===!1||!D.isBatchedMesh&&Ot.batching===!0||D.isInstancedMesh&&Ot.instancing===!1||!D.isInstancedMesh&&Ot.instancing===!0||D.isSkinnedMesh&&Ot.skinning===!1||!D.isSkinnedMesh&&Ot.skinning===!0||D.isInstancedMesh&&Ot.instancingColor===!0&&D.instanceColor===null||D.isInstancedMesh&&Ot.instancingColor===!1&&D.instanceColor!==null||Ot.envMap!==yt||F.fog===!0&&Ot.fog!==st||Ot.numClippingPlanes!==void 0&&(Ot.numClippingPlanes!==Vt.numPlanes||Ot.numIntersection!==Vt.numIntersection)||Ot.vertexAlphas!==Rt||Ot.vertexTangents!==Pt||Ot.morphTargets!==Ut||Ot.morphNormals!==ee||Ot.morphColors!==Te||Ot.toneMapping!==se||gt.isWebGL2===!0&&Ot.morphTargetsCount!==te)&&(le=!0):(le=!0,Ot.__version=F.version);let wi=Ot.currentProgram;le===!0&&(wi=Ti(F,L,D));let mc=!1,Ws=!1,Za=!1,Ne=wi.getUniforms(),Ei=Ot.uniforms;if(Mt.useProgram(wi.program)&&(mc=!0,Ws=!0,Za=!0),F.id!==N&&(N=F.id,Ws=!0),mc||v!==y){Ne.setValue(k,"projectionMatrix",y.projectionMatrix),Ne.setValue(k,"viewMatrix",y.matrixWorldInverse);let hn=Ne.map.cameraPosition;hn!==void 0&&hn.setValue(k,Ft.setFromMatrixPosition(y.matrixWorld)),gt.logarithmicDepthBuffer&&Ne.setValue(k,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(F.isMeshPhongMaterial||F.isMeshToonMaterial||F.isMeshLambertMaterial||F.isMeshBasicMaterial||F.isMeshStandardMaterial||F.isShaderMaterial)&&Ne.setValue(k,"isOrthographic",y.isOrthographicCamera===!0),v!==y&&(v=y,Ws=!0,Za=!0)}if(D.isSkinnedMesh){Ne.setOptional(k,D,"bindMatrix"),Ne.setOptional(k,D,"bindMatrixInverse");let hn=D.skeleton;hn&&(gt.floatVertexTextures?(hn.boneTexture===null&&hn.computeBoneTexture(),Ne.setValue(k,"boneTexture",hn.boneTexture,T)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}D.isBatchedMesh&&(Ne.setOptional(k,D,"batchingTexture"),Ne.setValue(k,"batchingTexture",D._matricesTexture,T));let $a=I.morphAttributes;if(($a.position!==void 0||$a.normal!==void 0||$a.color!==void 0&&gt.isWebGL2===!0)&&zt.update(D,I,wi),(Ws||Ot.receiveShadow!==D.receiveShadow)&&(Ot.receiveShadow=D.receiveShadow,Ne.setValue(k,"receiveShadow",D.receiveShadow)),F.isMeshGouraudMaterial&&F.envMap!==null&&(Ei.envMap.value=yt,Ei.flipEnvMap.value=yt.isCubeTexture&&yt.isRenderTargetTexture===!1?-1:1),Ws&&(Ne.setValue(k,"toneMappingExposure",x.toneMappingExposure),Ot.needsLights&&at(Ei,Za),st&&F.fog===!0&&dt.refreshFogUniforms(Ei,st),dt.refreshMaterialUniforms(Ei,F,H,G,St),ys.upload(k,O(Ot),Ei,T)),F.isShaderMaterial&&F.uniformsNeedUpdate===!0&&(ys.upload(k,O(Ot),Ei,T),F.uniformsNeedUpdate=!1),F.isSpriteMaterial&&Ne.setValue(k,"center",D.center),Ne.setValue(k,"modelViewMatrix",D.modelViewMatrix),Ne.setValue(k,"normalMatrix",D.normalMatrix),Ne.setValue(k,"modelMatrix",D.matrixWorld),F.isShaderMaterial||F.isRawShaderMaterial){let hn=F.uniformsGroups;for(let Ka=0,Sf=hn.length;Ka<Sf;Ka++)if(gt.isWebGL2){let gc=hn[Ka];Kt.update(gc,wi),Kt.bind(gc,wi)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return wi}function at(y,L){y.ambientLightColor.needsUpdate=L,y.lightProbe.needsUpdate=L,y.directionalLights.needsUpdate=L,y.directionalLightShadows.needsUpdate=L,y.pointLights.needsUpdate=L,y.pointLightShadows.needsUpdate=L,y.spotLights.needsUpdate=L,y.spotLightShadows.needsUpdate=L,y.rectAreaLights.needsUpdate=L,y.hemisphereLights.needsUpdate=L}function ht(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(y,L,I){Et.get(y.texture).__webglTexture=L,Et.get(y.depthTexture).__webglTexture=I;let F=Et.get(y);F.__hasExternalTextures=!0,F.__hasExternalTextures&&(F.__autoAllocateDepthBuffer=I===void 0,F.__autoAllocateDepthBuffer||wt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),F.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(y,L){let I=Et.get(y);I.__webglFramebuffer=L,I.__useDefaultFramebuffer=L===void 0},this.setRenderTarget=function(y,L=0,I=0){w=y,A=L,C=I;let F=!0,D=null,st=!1,pt=!1;if(y){let yt=Et.get(y);yt.__useDefaultFramebuffer!==void 0?(Mt.bindFramebuffer(k.FRAMEBUFFER,null),F=!1):yt.__webglFramebuffer===void 0?T.setupRenderTarget(y):yt.__hasExternalTextures&&T.rebindTextures(y,Et.get(y.texture).__webglTexture,Et.get(y.depthTexture).__webglTexture);let Rt=y.texture;(Rt.isData3DTexture||Rt.isDataArrayTexture||Rt.isCompressedArrayTexture)&&(pt=!0);let Pt=Et.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(Pt[L])?D=Pt[L][I]:D=Pt[L],st=!0):gt.isWebGL2&&y.samples>0&&T.useMultisampledRTT(y)===!1?D=Et.get(y).__webglMultisampledFramebuffer:Array.isArray(Pt)?D=Pt[I]:D=Pt,b.copy(y.viewport),z.copy(y.scissor),W=y.scissorTest}else b.copy(Z).multiplyScalar(H).floor(),z.copy(Q).multiplyScalar(H).floor(),W=ft;if(Mt.bindFramebuffer(k.FRAMEBUFFER,D)&&gt.drawBuffers&&F&&Mt.drawBuffers(y,D),Mt.viewport(b),Mt.scissor(z),Mt.setScissorTest(W),st){let yt=Et.get(y.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+L,yt.__webglTexture,I)}else if(pt){let yt=Et.get(y.texture),Rt=L||0;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,yt.__webglTexture,I||0,Rt)}N=-1},this.readRenderTargetPixels=function(y,L,I,F,D,st,pt){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let xt=Et.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&pt!==void 0&&(xt=xt[pt]),xt){Mt.bindFramebuffer(k.FRAMEBUFFER,xt);try{let yt=y.texture,Rt=yt.format,Pt=yt.type;if(Rt!==wn&&mt.convert(Rt)!==k.getParameter(k.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}let Ut=Pt===nr&&(wt.has("EXT_color_buffer_half_float")||gt.isWebGL2&&wt.has("EXT_color_buffer_float"));if(Pt!==ci&&mt.convert(Pt)!==k.getParameter(k.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Pt===ai&&(gt.isWebGL2||wt.has("OES_texture_float")||wt.has("WEBGL_color_buffer_float")))&&!Ut){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=y.width-F&&I>=0&&I<=y.height-D&&k.readPixels(L,I,F,D,mt.convert(Rt),mt.convert(Pt),st)}finally{let yt=w!==null?Et.get(w).__webglFramebuffer:null;Mt.bindFramebuffer(k.FRAMEBUFFER,yt)}}},this.copyFramebufferToTexture=function(y,L,I=0){let F=Math.pow(2,-I),D=Math.floor(L.image.width*F),st=Math.floor(L.image.height*F);T.setTexture2D(L,0),k.copyTexSubImage2D(k.TEXTURE_2D,I,0,0,y.x,y.y,D,st),Mt.unbindTexture()},this.copyTextureToTexture=function(y,L,I,F=0){let D=L.image.width,st=L.image.height,pt=mt.convert(I.format),xt=mt.convert(I.type);T.setTexture2D(I,0),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,I.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,I.unpackAlignment),L.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,F,y.x,y.y,D,st,pt,xt,L.image.data):L.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,F,y.x,y.y,L.mipmaps[0].width,L.mipmaps[0].height,pt,L.mipmaps[0].data):k.texSubImage2D(k.TEXTURE_2D,F,y.x,y.y,pt,xt,L.image),F===0&&I.generateMipmaps&&k.generateMipmap(k.TEXTURE_2D),Mt.unbindTexture()},this.copyTextureToTexture3D=function(y,L,I,F,D=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}let st=y.max.x-y.min.x+1,pt=y.max.y-y.min.y+1,xt=y.max.z-y.min.z+1,yt=mt.convert(F.format),Rt=mt.convert(F.type),Pt;if(F.isData3DTexture)T.setTexture3D(F,0),Pt=k.TEXTURE_3D;else if(F.isDataArrayTexture||F.isCompressedArrayTexture)T.setTexture2DArray(F,0),Pt=k.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,F.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,F.unpackAlignment);let Ut=k.getParameter(k.UNPACK_ROW_LENGTH),ee=k.getParameter(k.UNPACK_IMAGE_HEIGHT),Te=k.getParameter(k.UNPACK_SKIP_PIXELS),se=k.getParameter(k.UNPACK_SKIP_ROWS),we=k.getParameter(k.UNPACK_SKIP_IMAGES),te=I.isCompressedTexture?I.mipmaps[D]:I.image;k.pixelStorei(k.UNPACK_ROW_LENGTH,te.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,te.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,y.min.x),k.pixelStorei(k.UNPACK_SKIP_ROWS,y.min.y),k.pixelStorei(k.UNPACK_SKIP_IMAGES,y.min.z),I.isDataTexture||I.isData3DTexture?k.texSubImage3D(Pt,D,L.x,L.y,L.z,st,pt,xt,yt,Rt,te.data):I.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),k.compressedTexSubImage3D(Pt,D,L.x,L.y,L.z,st,pt,xt,yt,te.data)):k.texSubImage3D(Pt,D,L.x,L.y,L.z,st,pt,xt,yt,Rt,te),k.pixelStorei(k.UNPACK_ROW_LENGTH,Ut),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,ee),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Te),k.pixelStorei(k.UNPACK_SKIP_ROWS,se),k.pixelStorei(k.UNPACK_SKIP_IMAGES,we),D===0&&F.generateMipmaps&&k.generateMipmap(Pt),Mt.unbindTexture()},this.initTexture=function(y){y.isCubeTexture?T.setTextureCube(y,0):y.isData3DTexture?T.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?T.setTexture2DArray(y,0):T.setTexture2D(y,0),Mt.unbindTexture()},this.resetState=function(){A=0,C=0,w=null,Mt.reset(),Bt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===xl?"display-p3":"srgb",e.unpackColorSpace=ne.workingColorSpace===ba?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ee?Oi:Qh}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===Oi?Ee:Gn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}},el=class extends ar{};el.prototype.isWebGL1Renderer=!0;ma=class s{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ht(t),this.near=e,this.far=n}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Es=class extends qe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}},ga=class extends mn{constructor(t,e,n,i,r,o,a,l,c){super(t,e,n,i,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},nl=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),i=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-o,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===o)return i/(r-1);let h=n[i],f=n[i+1]-h,p=(o-h)/f;return(i+p)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let o=this.getPoint(i),a=this.getPoint(r),l=e||(o.isVector2?new Zt:new U);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new U,i=[],r=[],o=[],a=new U,l=new ge;for(let p=0;p<=t;p++){let _=p/t;i[p]=this.getTangentAt(_,new U)}r[0]=new U,o[0]=new U;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],a),o[0].crossVectors(i[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(i[p-1],i[p]),a.length()>Number.EPSILON){a.normalize();let _=Math.acos(Le(i[p-1].dot(i[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(a,_))}o[p].crossVectors(i[p],r[p])}if(e===!0){let p=Math.acos(Le(r[0].dot(r[t]),-1,1));p/=t,i[0].dot(a.crossVectors(r[0],r[t]))>0&&(p=-p);for(let _=1;_<=t;_++)r[_].applyMatrix4(l.makeRotationAxis(i[_],p*_)),o[_].crossVectors(i[_],r[_])}return{tangents:i,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}};Jr=new U,Co=new Ml,Ro=new Ml,Po=new Ml,or=class extends nl{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new U){let n=e,i=this.points,r=i.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%r]:(Jr.subVectors(i[0],i[1]).add(i[0]),c=Jr);let u=i[a%r],f=i[(a+1)%r];if(this.closed||a+2<r?h=i[(a+2)%r]:(Jr.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=Jr),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,_=Math.pow(c.distanceToSquared(u),p),g=Math.pow(u.distanceToSquared(f),p),m=Math.pow(f.distanceToSquared(h),p);g<1e-4&&(g=1),_<1e-4&&(_=g),m<1e-4&&(m=g),Co.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,_,g,m),Ro.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,_,g,m),Po.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,_,g,m)}else this.curveType==="catmullrom"&&(Co.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Ro.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Po.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Co.calc(l),Ro.calc(l),Po.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new U().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}},rn=class extends Bi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ht(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ht(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=jh,this.normalScale=new Zt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},_a=class extends rn{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Zt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Le(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Ht(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Ht(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Ht(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};As=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=e[++n],t<i)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let o=0;o!==i;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},il=class extends As{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Zc,endingEnd:Zc}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,o=t+1,a=i[r],l=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case $c:r=t,a=2*e-n;break;case Kc:r=i.length-2,a=e+i[r]-i[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case $c:o=t,l=2*n-e;break;case Kc:o=1,l=n+i[1]-i[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,p=this._weightNext,_=(n-e)/(i-e),g=_*_,m=g*_,d=-f*m+2*f*g-f*_,M=(1+f)*m+(-1.5-2*f)*g+(-.5+f)*_+1,x=(-1-p)*m+(1.5+p)*g+.5*_,E=p*m-p*g;for(let A=0;A!==a;++A)r[A]=d*o[h+A]+M*o[c+A]+x*o[l+A]+E*o[u+A];return r}},sl=class extends As{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},rl=class extends As{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},An=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Zr(e,this.TimeBufferType),this.values=Zr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Zr(t.times,Array),values:Zr(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new rl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new sl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new il(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Kr:e=this.InterpolantFactoryMethodDiscrete;break;case Qr:e=this.InterpolantFactoryMethodLinear;break;case so:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Kr;case this.InterpolantFactoryMethodLinear:return Qr;case this.InterpolantFactoryMethodSmooth:return so}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(i!==void 0&&A0(i))for(let a=0,l=i.length;a!==l;++a){let c=i[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===so,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(i)l=!0;else{let u=a*n,f=u-n,p=u+n;for(let _=0;_!==n;++_){let g=e[u+_];if(g!==e[f+_]||g!==e[p+_]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let p=0;p!==n;++p)e[f+p]=e[u+p]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};An.prototype.TimeBufferType=Float32Array;An.prototype.ValueBufferType=Float32Array;An.prototype.DefaultInterpolation=Qr;ki=class extends An{};ki.prototype.ValueTypeName="bool";ki.prototype.ValueBufferType=Array;ki.prototype.DefaultInterpolation=Kr;ki.prototype.InterpolantFactoryMethodLinear=void 0;ki.prototype.InterpolantFactoryMethodSmooth=void 0;al=class extends An{};al.prototype.ValueTypeName="color";ol=class extends An{};ol.prototype.ValueTypeName="number";ll=class extends As{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(i-e),c=t*a;for(let h=c+a;c!==h;c+=4)gn.slerpFlat(r,0,o,c-a,o,c,l);return r}},lr=class extends An{InterpolantFactoryMethodLinear(t){return new ll(this.times,this.values,this.getValueSize(),t)}};lr.prototype.ValueTypeName="quaternion";lr.prototype.DefaultInterpolation=Qr;lr.prototype.InterpolantFactoryMethodSmooth=void 0;Vi=class extends An{};Vi.prototype.ValueTypeName="string";Vi.prototype.ValueBufferType=Array;Vi.prototype.DefaultInterpolation=Kr;Vi.prototype.InterpolantFactoryMethodLinear=void 0;Vi.prototype.InterpolantFactoryMethodSmooth=void 0;cl=class extends An{};cl.prototype.ValueTypeName="vector";hl=class{constructor(t,e,n){let i=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let p=c[u],_=c[u+1];if(p.global&&(p.lastIndex=0),p.test(h))return _}return null}}},C0=new hl,ul=class{constructor(t){this.manager=t!==void 0?t:C0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};ul.DEFAULT_MATERIAL_NAME="__DEFAULT";cr=class extends qe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ht(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}},xa=class extends cr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ht(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},Lo=new ge,Bh=new U,kh=new U,va=class{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Zt(512,512),this.map=null,this.mapPass=null,this.matrix=new ge,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new rr,this._frameExtents=new Zt(1,1),this._viewportCount=1,this._viewports=[new ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Bh.setFromMatrixPosition(t.matrixWorld),e.position.copy(Bh),kh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(kh),e.updateMatrixWorld(),Lo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Lo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Lo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Vh=new ge,Zs=new U,Io=new U,fl=class extends va{constructor(){super(new ze(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Zt(4,2),this._viewportCount=6,this._viewports=[new ue(2,1,1,1),new ue(0,1,1,1),new ue(3,1,1,1),new ue(1,1,1,1),new ue(3,0,1,1),new ue(1,0,1,1)],this._cubeDirections=[new U(1,0,0),new U(-1,0,0),new U(0,0,1),new U(0,0,-1),new U(0,1,0),new U(0,-1,0)],this._cubeUps=[new U(0,1,0),new U(0,1,0),new U(0,1,0),new U(0,1,0),new U(0,0,1),new U(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,i=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Zs.setFromMatrixPosition(t.matrixWorld),n.position.copy(Zs),Io.copy(n.position),Io.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Io),n.updateMatrixWorld(),i.makeTranslation(-Zs.x,-Zs.y,-Zs.z),Vh.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Vh)}},ya=class extends cr{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new fl}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},dl=class extends va{constructor(){super(new da(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ma=class extends cr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qe.DEFAULT_UP),this.updateMatrix(),this.target=new qe,this.shadow=new dl}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},Sl="\\[\\]\\.:\\/",R0=new RegExp("["+Sl+"]","g"),bl="[^"+Sl+"]",P0="[^"+Sl.replace("\\.","")+"]",L0=/((?:WC+[\/:])*)/.source.replace("WC",bl),I0=/(WCOD+)?/.source.replace("WCOD",P0),D0=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bl),U0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bl),N0=new RegExp("^"+L0+I0+D0+U0+"$"),O0=["material","materials","bones","map"],pl=class{constructor(t,e,n){let i=n||he.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},he=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(R0,"")}static parseTrackName(t){let e=N0.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);O0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[i];if(o===void 0){let c=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};he.Composite=pl;he.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};he.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};he.prototype.GetterByBindingType=[he.prototype._getValue_direct,he.prototype._getValue_array,he.prototype._getValue_arrayElement,he.prototype._getValue_toArray];he.prototype.SetterByBindingTypeAndVersioning=[[he.prototype._setValue_direct,he.prototype._setValue_direct_setNeedsUpdate,he.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[he.prototype._setValue_array,he.prototype._setValue_array_setNeedsUpdate,he.prototype._setValue_array_setMatrixWorldNeedsUpdate],[he.prototype._setValue_arrayElement,he.prototype._setValue_arrayElement_setNeedsUpdate,he.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[he.prototype._setValue_fromArray,he.prototype._setValue_fromArray_setNeedsUpdate,he.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];wv=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"160"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="160")});function Ps(s){let t=new fi;return t.color.setScalar(s),t}var Aa,hu=jn(()=>{Ea();Aa=class extends Es{constructor(t=null){super();let e=new Xn;e.deleteAttribute("uv");let n=new rn({side:Be}),i=new rn,r=5;t!==null&&t._useLegacyLights===!1&&(r=900);let o=new ya(16777215,r,28,2);o.position.set(.418,16.199,.3),this.add(o);let a=new Jt(e,n);a.position.set(-.757,13.219,.717),a.scale.set(31.713,28.305,28.591),this.add(a);let l=new Jt(e,i);l.position.set(-10.906,2.009,1.846),l.rotation.set(0,-.195,0),l.scale.set(2.328,7.905,4.651),this.add(l);let c=new Jt(e,i);c.position.set(-5.607,-.754,-.758),c.rotation.set(0,.994,0),c.scale.set(1.97,1.534,3.955),this.add(c);let h=new Jt(e,i);h.position.set(6.167,.857,7.803),h.rotation.set(0,.561,0),h.scale.set(3.927,6.285,3.687),this.add(h);let u=new Jt(e,i);u.position.set(-2.017,.018,6.124),u.rotation.set(0,.333,0),u.scale.set(2.002,4.566,2.064),this.add(u);let f=new Jt(e,i);f.position.set(2.291,-.756,-2.621),f.rotation.set(0,-.286,0),f.scale.set(1.546,1.552,1.496),this.add(f);let p=new Jt(e,i);p.position.set(-2.193,-.369,-5.547),p.rotation.set(0,.516,0),p.scale.set(3.875,3.487,2.986),this.add(p);let _=new Jt(e,Ps(50));_.position.set(-16.116,14.37,8.208),_.scale.set(.1,2.428,2.739),this.add(_);let g=new Jt(e,Ps(50));g.position.set(-16.109,18.021,-8.207),g.scale.set(.1,2.425,2.751),this.add(g);let m=new Jt(e,Ps(17));m.position.set(14.904,12.198,-1.832),m.scale.set(.15,4.265,6.331),this.add(m);let d=new Jt(e,Ps(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let M=new Jt(e,Ps(20));M.position.set(3.235,11.486,-12.541),M.scale.set(2.5,2,.1),this.add(M);let x=new Jt(e,Ps(100));x.position.set(0,20,0),x.scale.set(1,.1,1),this.add(x)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}}});function _n(s,t,e,n,i,r){let o=2*Math.PI*i/4,a=Math.max(r-2*i,0),l=Math.PI/4;hr.copy(t),hr[n]=0,hr.normalize();let c=.5*o/(o+a),h=1-hr.angleTo(s)/l;return Math.sign(hr[e])===1?h*c:a/(o+a)+c+c*(1-h)}var hr,Ls,uu=jn(()=>{Ea();hr=new U;Ls=class extends Xn{constructor(t=1,e=1,n=1,i=2,r=.1){if(i=i*2+1,r=Math.min(t/2,e/2,n/2,r),super(1,1,1,i,i,i),i===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let a=new U,l=new U,c=new U(t,e,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,u=this.attributes.normal.array,f=this.attributes.uv.array,p=h.length/6,_=new U,g=.5/i;for(let m=0,d=0;m<h.length;m+=3,d+=2)switch(a.fromArray(h,m),l.copy(a),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),h[m+0]=c.x*Math.sign(a.x)+l.x*r,h[m+1]=c.y*Math.sign(a.y)+l.y*r,h[m+2]=c.z*Math.sign(a.z)+l.z*r,u[m+0]=l.x,u[m+1]=l.y,u[m+2]=l.z,Math.floor(m/p)){case 0:_.set(1,0,0),f[d+0]=_n(_,l,"z","y",r,n),f[d+1]=1-_n(_,l,"y","z",r,e);break;case 1:_.set(-1,0,0),f[d+0]=1-_n(_,l,"z","y",r,n),f[d+1]=1-_n(_,l,"y","z",r,e);break;case 2:_.set(0,1,0),f[d+0]=1-_n(_,l,"x","z",r,t),f[d+1]=_n(_,l,"z","x",r,n);break;case 3:_.set(0,-1,0),f[d+0]=1-_n(_,l,"x","z",r,t),f[d+1]=1-_n(_,l,"z","x",r,n);break;case 4:_.set(0,0,1),f[d+0]=1-_n(_,l,"x","y",r,t),f[d+1]=1-_n(_,l,"y","x",r,e);break;case 5:_.set(0,0,-1),f[d+0]=_n(_,l,"x","y",r,t),f[d+1]=1-_n(_,l,"y","x",r,e);break}}}});function Jn(s){if(s===void 0)throw new ReferenceError("this hasn't been initialised - super() hasn't been called");return s}function yu(s,t){s.prototype=Object.create(t.prototype),s.prototype.constructor=s,s.__proto__=t}var tn,gr,Bl,De,fe,vn,ie,Ll,z0,B0,Mu,k0,V0,Re,_e,$n,Ba,Ln,je,kl,Ca,Su,Ve,G0,H0,fu,Vl,Xi,Tl,Gl,W0,X0,pe,Rn,Il,Hl,on,Ia,bu,Tu,ka,_r,wu,xr,q0,Ra,Y0,Wl,pi,Dl,Eu,Ke,wl,du,Pa,Xl,ql,mi,Yl,Ye,xe,de,qi,J0,Da,Jl,Au,Cu,Ru,ln,Z0,Ds,pu,Ua,dr,$0,Pu,Va,gi,Gi,K0,Ul,Q0,mu,Us,Na,Ga,Ha,Lu,Pn,Iu,Du,j0,Oa,tx,ex,Ns,gu,nx,xn,pr,_i,Sr,Ue,ix,Nl,Uu,sx,yn,Ol,Nu,Ou,Fl,Fu,zu,rx,ax,ox,Bu,lx,cx,Fs,ku,hx,_u,an,ur,Is,Vu,Gu,re,fr,El,Hu,Wu,xu,Zn,ux,Zl,vr,Qe,Os,Yt,fx,dx,px,mx,gx,_x,Hi,Yi,Xu,Al,Cl,$l,yr,ke,xx,Kl,vx,Ql,di,zl,jl,yx,Mx,Sx,mr,Fa,qu,Se,tc,Yu,bx,Tx,Wa,Ju,wx,ec,nc,Ex,Ax,Cx,ic,Je,Wi,La,Rx,vu,Px,Rl,Mr,Zu,Lx,za,Ix,Dx,Pl,Ge,Ux,Nx,Ox,Fx,zx,Bx,kx,Vx,Gx,Hx,Wx,Xx,qx,Yx,Jx,Zx,$x,Kx,sc=jn(()=>{tn={autoSleep:120,force3D:"auto",nullTargetWarn:1,units:{lineHeight:""}},gr={duration:.5,overwrite:!1,delay:0},vn=1e8,ie=1/vn,Ll=Math.PI*2,z0=Ll/4,B0=0,Mu=Math.sqrt,k0=Math.cos,V0=Math.sin,Re=function(t){return typeof t=="string"},_e=function(t){return typeof t=="function"},$n=function(t){return typeof t=="number"},Ba=function(t){return typeof t>"u"},Ln=function(t){return typeof t=="object"},je=function(t){return t!==!1},kl=function(){return typeof window<"u"},Ca=function(t){return _e(t)||Re(t)},Su=typeof ArrayBuffer=="function"&&ArrayBuffer.isView||function(){},Ve=Array.isArray,G0=/random\([^)]+\)/g,H0=/,\s*/g,fu=/(?:-?\.?\d|\.)+/gi,Vl=/[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g,Xi=/[-+=.]*\d+[.e-]*\d*[a-z%]*/g,Tl=/[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi,Gl=/[+-]=-?[.\d]+/,W0=/[^,'"\[\]\s]+/gi,X0=/^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i,on={},Ia={},Tu=function(t){return(Ia=Ds(t,on))&&Ge},ka=function(t,e){return console.warn("Invalid property",t,"set to",e,"Missing plugin? gsap.registerPlugin()")},_r=function(t,e){return!e&&console.warn(t)},wu=function(t,e){return t&&(on[t]=e)&&Ia&&(Ia[t]=e)||on},xr=function(){return 0},q0={suppressEvents:!0,isStart:!0,kill:!1},Ra={suppressEvents:!0,kill:!1},Y0={suppressEvents:!0},Wl={},pi=[],Dl={},Ke={},wl={},du=30,Pa=[],Xl="",ql=function(t){var e=t[0],n,i;if(Ln(e)||_e(e)||(t=[t]),!(n=(e._gsap||{}).harness)){for(i=Pa.length;i--&&!Pa[i].targetTest(e););n=Pa[i]}for(i=t.length;i--;)t[i]&&(t[i]._gsap||(t[i]._gsap=new $l(t[i],n)))||t.splice(i,1);return t},mi=function(t){return t._gsap||ql(yn(t))[0]._gsap},Yl=function(t,e,n){return(n=t[e])&&_e(n)?t[e]():Ba(n)&&t.getAttribute&&t.getAttribute(e)||n},Ye=function(t,e){return(t=t.split(",")).forEach(e)||t},xe=function(t){return Math.round(t*1e5)/1e5||0},de=function(t){return Math.round(t*1e7)/1e7||0},qi=function(t,e){var n=e.charAt(0),i=parseFloat(e.substr(2));return t=parseFloat(t),n==="+"?t+i:n==="-"?t-i:n==="*"?t*i:t/i},J0=function(t,e){for(var n=e.length,i=0;t.indexOf(e[i])<0&&++i<n;);return i<n},Da=function(){var t=pi.length,e=pi.slice(0),n,i;for(Dl={},pi.length=0,n=0;n<t;n++)i=e[n],i&&i._lazy&&(i.render(i._lazy[0],i._lazy[1],!0)._lazy=0)},Jl=function(t){return!!(t._initted||t._startAt||t.add)},Au=function(t,e,n,i){pi.length&&!De&&Da(),t.render(e,n,i||!!(De&&e<0&&Jl(t))),pi.length&&!De&&Da()},Cu=function(t){var e=parseFloat(t);return(e||e===0)&&(t+"").match(W0).length<2?e:Re(t)?t.trim():t},Ru=function(t){return t},ln=function(t,e){for(var n in e)n in t||(t[n]=e[n]);return t},Z0=function(t){return function(e,n){for(var i in n)i in e||i==="duration"&&t||i==="ease"||(e[i]=n[i])}},Ds=function(t,e){for(var n in e)t[n]=e[n];return t},pu=function s(t,e){for(var n in e)n!=="__proto__"&&n!=="constructor"&&n!=="prototype"&&(t[n]=Ln(e[n])?s(t[n]||(t[n]={}),e[n]):e[n]);return t},Ua=function(t,e){var n={},i;for(i in t)i in e||(n[i]=t[i]);return n},dr=function(t){var e=t.parent||pe,n=t.keyframes?Z0(Ve(t.keyframes)):ln;if(je(t.inherit))for(;e;)n(t,e.vars.defaults),e=e.parent||e._dp;return t},$0=function(t,e){for(var n=t.length,i=n===e.length;i&&n--&&t[n]===e[n];);return n<0},Pu=function(t,e,n,i,r){n===void 0&&(n="_first"),i===void 0&&(i="_last");var o=t[i],a;if(r)for(a=e[r];o&&o[r]>a;)o=o._prev;return o?(e._next=o._next,o._next=e):(e._next=t[n],t[n]=e),e._next?e._next._prev=e:t[i]=e,e._prev=o,e.parent=e._dp=t,e},Va=function(t,e,n,i){n===void 0&&(n="_first"),i===void 0&&(i="_last");var r=e._prev,o=e._next;r?r._next=o:t[n]===e&&(t[n]=o),o?o._prev=r:t[i]===e&&(t[i]=r),e._next=e._prev=e.parent=null},gi=function(t,e){t.parent&&(!e||t.parent.autoRemoveChildren)&&t.parent.remove&&t.parent.remove(t),t._act=0},Gi=function(t,e){if(t&&(!e||e._end>t._dur||e._start<0))for(var n=t;n;)n._dirty=1,n=n.parent;return t},K0=function(t){for(var e=t.parent;e&&e.parent;)e._dirty=1,e.totalDuration(),e=e.parent;return t},Ul=function(t,e,n,i){return t._startAt&&(De?t._startAt.revert(Ra):t.vars.immediateRender&&!t.vars.autoRevert||t._startAt.render(e,!0,i))},Q0=function s(t){return!t||t._ts&&s(t.parent)},mu=function(t){return t._repeat?Us(t._tTime,t=t.duration()+t._rDelay)*t:0},Us=function(t,e){var n=Math.floor(t=de(t/e));return t&&n===t?n-1:n},Na=function(t,e){return(t-e._start)*e._ts+(e._ts>=0?0:e._dirty?e.totalDuration():e._tDur)},Ga=function(t){return t._end=de(t._start+(t._tDur/Math.abs(t._ts||t._rts||ie)||0))},Ha=function(t,e){var n=t._dp;return n&&n.smoothChildTiming&&t._ts&&(t._start=de(n._time-(t._ts>0?e/t._ts:((t._dirty?t.totalDuration():t._tDur)-e)/-t._ts)),Ga(t),n._dirty||Gi(n,t)),t},Lu=function(t,e){var n;if((e._time||!e._dur&&e._initted||e._start<t._time&&(e._dur||!e.add))&&(n=Na(t.rawTime(),e),(!e._dur||Sr(0,e.totalDuration(),n)-e._tTime>ie)&&e.render(n,!0)),Gi(t,e)._dp&&t._initted&&t._time>=t._dur&&t._ts){if(t._dur<t.duration())for(n=t;n._dp;)n.rawTime()>=0&&n.totalTime(n._tTime),n=n._dp;t._zTime=-ie}},Pn=function(t,e,n,i){return e.parent&&gi(e),e._start=de(($n(n)?n:!n&&Oa(e)&&(!t._last||t._last._start>=t._time)?t._last?t._last._start:t._time:n||t!==pe?xn(t,n,e):t._time)+e._delay),e._end=de(e._start+(e.totalDuration()/Math.abs(e.timeScale())||0)),Pu(t,e,"_first","_last",t._sort?"_start":0),Oa(e)||(t._recent=e),i||Lu(t,e),t._ts<0&&Ha(t,t._tTime),t},Iu=function(t,e){return(on.ScrollTrigger||ka("scrollTrigger",e))&&on.ScrollTrigger.create(e,t)},Du=function(t,e,n,i,r){if(jl(t,e,r),!t._initted)return 1;if(!n&&t._pt&&!De&&(t._dur&&t.vars.lazy!==!1||!t._dur&&t.vars.lazy)&&Eu!==Qe.frame)return pi.push(t),t._lazy=[r,i],1},j0=function s(t){var e=t.parent;return e&&e._ts&&e._initted&&!e._lock&&(e.rawTime()<0||s(e))},Oa=function(t){var e=t.data;return e==="isFromStart"||e==="isStart"},tx=function(t,e,n,i){var r=t.ratio,o=e<0||!e&&(!t._start&&j0(t)&&!(!t._initted&&Oa(t))||(t._ts<0||t._dp._ts<0)&&!Oa(t))?0:1,a=t._rDelay,l=0,c,h,u;if(a&&t._repeat&&(l=Sr(0,t._tDur,e),h=Us(l,a),t._yoyo&&h&1&&(o=1-o),h!==Us(t._tTime,a)&&(r=1-o,t.vars.repeatRefresh&&t._initted&&t.invalidate())),o!==r||De||i||t._zTime===ie||!e&&t._zTime){if(!t._initted&&Du(t,e,i,n,l))return;for(u=t._zTime,t._zTime=e||(n?ie:0),n||(n=e&&!u),t.ratio=o,t._from&&(o=1-o),t._time=0,t._tTime=l,c=t._pt;c;)c.r(o,c.d),c=c._next;e<0&&Ul(t,e,n,!0),t._onUpdate&&!n&&an(t,"onUpdate"),l&&t._repeat&&!n&&t.parent&&an(t,"onRepeat"),(e>=t._tDur||e<0)&&t.ratio===o&&(o&&gi(t,1),!n&&!De&&(an(t,o?"onComplete":"onReverseComplete",!0),t._prom&&t._prom()))}else t._zTime||(t._zTime=e)},ex=function(t,e,n){var i;if(n>e)for(i=t._first;i&&i._start<=n;){if(i.data==="isPause"&&i._start>e)return i;i=i._next}else for(i=t._last;i&&i._start>=n;){if(i.data==="isPause"&&i._start<e)return i;i=i._prev}},Ns=function(t,e,n,i){var r=t._repeat,o=de(e)||0,a=t._tTime/t._tDur;return a&&!i&&(t._time*=o/t._dur),t._dur=o,t._tDur=r?r<0?1e10:de(o*(r+1)+t._rDelay*r):o,a>0&&!i&&Ha(t,t._tTime=t._tDur*a),t.parent&&Ga(t),n||Gi(t.parent,t),t},gu=function(t){return t instanceof ke?Gi(t):Ns(t,t._dur)},nx={_start:0,endTime:xr,totalDuration:xr},xn=function s(t,e,n){var i=t.labels,r=t._recent||nx,o=t.duration()>=vn?r.endTime(!1):t._dur,a,l,c;return Re(e)&&(isNaN(e)||e in i)?(l=e.charAt(0),c=e.substr(-1)==="%",a=e.indexOf("="),l==="<"||l===">"?(a>=0&&(e=e.replace(/=/,"")),(l==="<"?r._start:r.endTime(r._repeat>=0))+(parseFloat(e.substr(1))||0)*(c?(a<0?r:n).totalDuration()/100:1)):a<0?(e in i||(i[e]=o),i[e]):(l=parseFloat(e.charAt(a-1)+e.substr(a+1)),c&&n&&(l=l/100*(Ve(n)?n[0]:n).totalDuration()),a>1?s(t,e.substr(0,a-1),n)+l:o+l)):e==null?o:+e},pr=function(t,e,n){var i=$n(e[1]),r=(i?2:1)+(t<2?0:1),o=e[r],a,l;if(i&&(o.duration=e[1]),o.parent=n,t){for(a=o,l=n;l&&!("immediateRender"in a);)a=l.vars.defaults||{},l=je(l.vars.inherit)&&l.parent;o.immediateRender=je(a.immediateRender),t<2?o.runBackwards=1:o.startAt=e[r-1]}return new Se(e[0],o,e[r+1])},_i=function(t,e){return t||t===0?e(t):e},Sr=function(t,e,n){return n<t?t:n>e?e:n},Ue=function(t,e){return!Re(t)||!(e=X0.exec(t))?"":e[1]},ix=function(t,e,n){return _i(n,function(i){return Sr(t,e,i)})},Nl=[].slice,Uu=function(t,e){return t&&Ln(t)&&"length"in t&&(!e&&!t.length||t.length-1 in t&&Ln(t[0]))&&!t.nodeType&&t!==Rn},sx=function(t,e,n){return n===void 0&&(n=[]),t.forEach(function(i){var r;return Re(i)&&!e||Uu(i,1)?(r=n).push.apply(r,yn(i)):n.push(i)})||n},yn=function(t,e,n){return fe&&!e&&fe.selector?fe.selector(t):Re(t)&&!n&&(Il||!Os())?Nl.call((e||Hl).querySelectorAll(t),0):Ve(t)?sx(t,n):Uu(t)?Nl.call(t,0):t?[t]:[]},Ol=function(t){return t=yn(t)[0]||_r("Invalid scope")||{},function(e){var n=t.current||t.nativeElement||t;return yn(e,n.querySelectorAll?n:n===t?_r("Invalid scope")||Hl.createElement("div"):t)}},Nu=function(t){return t.sort(function(){return .5-Math.random()})},Ou=function(t){if(_e(t))return t;var e=Ln(t)?t:{each:t},n=Hi(e.ease),i=e.from||0,r=parseFloat(e.base)||0,o={},a=i>0&&i<1,l=isNaN(i)||a,c=e.axis,h=i,u=i;return Re(i)?h=u={center:.5,edges:.5,end:1}[i]||0:!a&&l&&(h=i[0],u=i[1]),function(f,p,_){var g=(_||e).length,m=o[g],d,M,x,E,A,C,w,N,v;if(!m){if(v=e.grid==="auto"?0:(e.grid||[1,vn])[1],!v){for(w=-vn;w<(w=_[v++].getBoundingClientRect().left)&&v<g;);v<g&&v--}for(m=o[g]=[],d=l?Math.min(v,g)*h-.5:i%v,M=v===vn?0:l?g*u/v-.5:i/v|0,w=0,N=vn,C=0;C<g;C++)x=C%v-d,E=M-(C/v|0),m[C]=A=c?Math.abs(c==="y"?E:x):Mu(x*x+E*E),A>w&&(w=A),A<N&&(N=A);i==="random"&&Nu(m),m.max=w-N,m.min=N,m.v=g=(parseFloat(e.amount)||parseFloat(e.each)*(v>g?g-1:c?c==="y"?g/v:v:Math.max(v,g/v))||0)*(i==="edges"?-1:1),m.b=g<0?r-g:r,m.u=Ue(e.amount||e.each)||0,n=n&&g<0?_x(n):n}return g=(m[f]-m.min)/m.max||0,de(m.b+(n?n(g):g)*m.v)+m.u}},Fl=function(t){var e=Math.pow(10,((t+"").split(".")[1]||"").length);return function(n){var i=de(Math.round(parseFloat(n)/t)*t*e);return(i-i%1)/e+($n(n)?0:Ue(n))}},Fu=function(t,e){var n=Ve(t),i,r;return!n&&Ln(t)&&(i=n=t.radius||vn,t.values?(t=yn(t.values),(r=!$n(t[0]))&&(i*=i)):t=Fl(t.increment)),_i(e,n?_e(t)?function(o){return r=t(o),Math.abs(r-o)<=i?r:o}:function(o){for(var a=parseFloat(r?o.x:o),l=parseFloat(r?o.y:0),c=vn,h=0,u=t.length,f,p;u--;)r?(f=t[u].x-a,p=t[u].y-l,f=f*f+p*p):f=Math.abs(t[u]-a),f<c&&(c=f,h=u);return h=!i||c<=i?t[h]:o,r||h===o||$n(o)?h:h+Ue(o)}:Fl(t))},zu=function(t,e,n,i){return _i(Ve(t)?!e:n===!0?!!(n=0):!i,function(){return Ve(t)?t[~~(Math.random()*t.length)]:(n=n||1e-5)&&(i=n<1?Math.pow(10,(n+"").length-2):1)&&Math.floor(Math.round((t-n/2+Math.random()*(e-t+n*.99))/n)*n*i)/i})},rx=function(){for(var t=arguments.length,e=new Array(t),n=0;n<t;n++)e[n]=arguments[n];return function(i){return e.reduce(function(r,o){return o(r)},i)}},ax=function(t,e){return function(n){return t(parseFloat(n))+(e||Ue(n))}},ox=function(t,e,n){return ku(t,e,0,1,n)},Bu=function(t,e,n){return _i(n,function(i){return t[~~e(i)]})},lx=function s(t,e,n){var i=e-t;return Ve(t)?Bu(t,s(0,t.length),e):_i(n,function(r){return(i+(r-t)%i)%i+t})},cx=function s(t,e,n){var i=e-t,r=i*2;return Ve(t)?Bu(t,s(0,t.length-1),e):_i(n,function(o){return o=(r+(o-t)%r)%r||0,t+(o>i?r-o:o)})},Fs=function(t){return t.replace(G0,function(e){var n=e.indexOf("[")+1,i=e.substring(n||7,n?e.indexOf("]"):e.length-1).split(H0);return zu(n?i:+i[0],n?0:+i[1],+i[2]||1e-5)})},ku=function(t,e,n,i,r){var o=e-t,a=i-n;return _i(r,function(l){return n+((l-t)/o*a||0)})},hx=function s(t,e,n,i){var r=isNaN(t+e)?0:function(p){return(1-p)*t+p*e};if(!r){var o=Re(t),a={},l,c,h,u,f;if(n===!0&&(i=1)&&(n=null),o)t={p:t},e={p:e};else if(Ve(t)&&!Ve(e)){for(h=[],u=t.length,f=u-2,c=1;c<u;c++)h.push(s(t[c-1],t[c]));u--,r=function(_){_*=u;var g=Math.min(f,~~_);return h[g](_-g)},n=e}else i||(t=Ds(Ve(t)?[]:{},t));if(!h){for(l in e)Kl.call(a,t,l,"get",e[l]);r=function(_){return nc(_,a)||(o?t.p:t)}}}return _i(n,r)},_u=function(t,e,n){var i=t.labels,r=vn,o,a,l;for(o in i)a=i[o]-e,a<0==!!n&&a&&r>(a=Math.abs(a))&&(l=o,r=a);return l},an=function(t,e,n){var i=t.vars,r=i[e],o=fe,a=t._ctx,l,c,h;if(r)return l=i[e+"Params"],c=i.callbackScope||t,n&&pi.length&&Da(),a&&(fe=a),h=l?r.apply(c,l):r.call(c),fe=o,h},ur=function(t){return gi(t),t.scrollTrigger&&t.scrollTrigger.kill(!!De),t.progress()<1&&an(t,"onInterrupt"),t},Vu=[],Gu=function(t){if(t)if(t=!t.name&&t.default||t,kl()||t.headless){var e=t.name,n=_e(t),i=e&&!n&&t.init?function(){this._props=[]}:t,r={init:xr,render:nc,add:Kl,kill:Ax,modifier:Ex,rawVars:0},o={targetTest:0,get:0,getSetter:Wa,aliases:{},register:0};if(Os(),t!==i){if(Ke[e])return;ln(i,ln(Ua(t,r),o)),Ds(i.prototype,Ds(r,Ua(t,o))),Ke[i.prop=e]=i,t.targetTest&&(Pa.push(i),Wl[e]=1),e=(e==="css"?"CSS":e.charAt(0).toUpperCase()+e.substr(1))+"Plugin"}wu(e,i),t.register&&t.register(Ge,i,Je)}else Vu.push(t)},re=255,fr={aqua:[0,re,re],lime:[0,re,0],silver:[192,192,192],black:[0,0,0],maroon:[128,0,0],teal:[0,128,128],blue:[0,0,re],navy:[0,0,128],white:[re,re,re],olive:[128,128,0],yellow:[re,re,0],orange:[re,165,0],gray:[128,128,128],purple:[128,0,128],green:[0,128,0],red:[re,0,0],pink:[re,192,203],cyan:[0,re,re],transparent:[re,re,re,0]},El=function(t,e,n){return t+=t<0?1:t>1?-1:0,(t*6<1?e+(n-e)*t*6:t<.5?n:t*3<2?e+(n-e)*(2/3-t)*6:e)*re+.5|0},Hu=function(t,e,n){var i=t?$n(t)?[t>>16,t>>8&re,t&re]:0:fr.black,r,o,a,l,c,h,u,f,p,_;if(!i){if(t.substr(-1)===","&&(t=t.substr(0,t.length-1)),fr[t])i=fr[t];else if(t.charAt(0)==="#"){if(t.length<6&&(r=t.charAt(1),o=t.charAt(2),a=t.charAt(3),t="#"+r+r+o+o+a+a+(t.length===5?t.charAt(4)+t.charAt(4):"")),t.length===9)return i=parseInt(t.substr(1,6),16),[i>>16,i>>8&re,i&re,parseInt(t.substr(7),16)/255];t=parseInt(t.substr(1),16),i=[t>>16,t>>8&re,t&re]}else if(t.substr(0,3)==="hsl"){if(i=_=t.match(fu),!e)l=+i[0]%360/360,c=+i[1]/100,h=+i[2]/100,o=h<=.5?h*(c+1):h+c-h*c,r=h*2-o,i.length>3&&(i[3]*=1),i[0]=El(l+1/3,r,o),i[1]=El(l,r,o),i[2]=El(l-1/3,r,o);else if(~t.indexOf("="))return i=t.match(Vl),n&&i.length<4&&(i[3]=1),i}else i=t.match(fu)||fr.transparent;i=i.map(Number)}return e&&!_&&(r=i[0]/re,o=i[1]/re,a=i[2]/re,u=Math.max(r,o,a),f=Math.min(r,o,a),h=(u+f)/2,u===f?l=c=0:(p=u-f,c=h>.5?p/(2-u-f):p/(u+f),l=u===r?(o-a)/p+(o<a?6:0):u===o?(a-r)/p+2:(r-o)/p+4,l*=60),i[0]=~~(l+.5),i[1]=~~(c*100+.5),i[2]=~~(h*100+.5)),n&&i.length<4&&(i[3]=1),i},Wu=function(t){var e=[],n=[],i=-1;return t.split(Zn).forEach(function(r){var o=r.match(Xi)||[];e.push.apply(e,o),n.push(i+=o.length+1)}),e.c=n,e},xu=function(t,e,n){var i="",r=(t+i).match(Zn),o=e?"hsla(":"rgba(",a=0,l,c,h,u;if(!r)return t;if(r=r.map(function(f){return(f=Hu(f,e,1))&&o+(e?f[0]+","+f[1]+"%,"+f[2]+"%,"+f[3]:f.join(","))+")"}),n&&(h=Wu(t),l=n.c,l.join(i)!==h.c.join(i)))for(c=t.replace(Zn,"1").split(Xi),u=c.length-1;a<u;a++)i+=c[a]+(~l.indexOf(a)?r.shift()||o+"0,0,0,0)":(h.length?h:r.length?r:n).shift());if(!c)for(c=t.split(Zn),u=c.length-1;a<u;a++)i+=c[a]+r[a];return i+c[u]},Zn=(function(){var s="(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b",t;for(t in fr)s+="|"+t+"\\b";return new RegExp(s+")","gi")})(),ux=/hsl[a]?\(/,Zl=function(t){var e=t.join(" "),n;if(Zn.lastIndex=0,Zn.test(e))return n=ux.test(e),t[1]=xu(t[1],n),t[0]=xu(t[0],n,Wu(t[1])),!0},Qe=(function(){var s=Date.now,t=500,e=33,n=s(),i=n,r=1e3/240,o=r,a=[],l,c,h,u,f,p,_=function g(m){var d=s()-i,M=m===!0,x,E,A,C;if((d>t||d<0)&&(n+=d-e),i+=d,A=i-n,x=A-o,(x>0||M)&&(C=++u.frame,f=A-u.time*1e3,u.time=A=A/1e3,o+=x+(x>=r?0:r-x),E=1),M||(l=c(g)),E)for(p=0;p<a.length;p++)a[p](A,f,C,m)};return u={time:0,frame:0,tick:function(){_(!0)},deltaRatio:function(m){return f/(1e3/(m||60))},wake:function(){bu&&(!Il&&kl()&&(Rn=Il=window,Hl=Rn.document||{},on.gsap=Ge,(Rn.gsapVersions||(Rn.gsapVersions=[])).push(Ge.version),Tu(Ia||Rn.GreenSockGlobals||!Rn.gsap&&Rn||{}),Vu.forEach(Gu)),h=typeof requestAnimationFrame<"u"&&requestAnimationFrame,l&&u.sleep(),c=h||function(m){return setTimeout(m,o-u.time*1e3+1|0)},vr=1,_(2))},sleep:function(){(h?cancelAnimationFrame:clearTimeout)(l),vr=0,c=xr},lagSmoothing:function(m,d){t=m||1/0,e=Math.min(d||33,t)},fps:function(m){r=1e3/(m||240),o=u.time*1e3+r},add:function(m,d,M){var x=d?function(E,A,C,w){m(E,A,C,w),u.remove(x)}:m;return u.remove(m),a[M?"unshift":"push"](x),Os(),x},remove:function(m,d){~(d=a.indexOf(m))&&a.splice(d,1)&&p>=d&&p--},_listeners:a},u})(),Os=function(){return!vr&&Qe.wake()},Yt={},fx=/^[\d.\-M][\d.\-,\s]/,dx=/["']/g,px=function(t){for(var e={},n=t.substr(1,t.length-3).split(":"),i=n[0],r=1,o=n.length,a,l,c;r<o;r++)l=n[r],a=r!==o-1?l.lastIndexOf(","):l.length,c=l.substr(0,a),e[i]=isNaN(c)?c.replace(dx,"").trim():+c,i=l.substr(a+1).trim();return e},mx=function(t){var e=t.indexOf("(")+1,n=t.indexOf(")"),i=t.indexOf("(",e);return t.substring(e,~i&&i<n?t.indexOf(")",n+1):n)},gx=function(t){var e=(t+"").split("("),n=Yt[e[0]];return n&&e.length>1&&n.config?n.config.apply(null,~t.indexOf("{")?[px(e[1])]:mx(t).split(",").map(Cu)):Yt._CE&&fx.test(t)?Yt._CE("",t):n},_x=function(t){return function(e){return 1-t(1-e)}},Hi=function(t,e){return t&&(_e(t)?t:Yt[t]||gx(t))||e},Yi=function(t,e,n,i){n===void 0&&(n=function(l){return 1-e(1-l)}),i===void 0&&(i=function(l){return l<.5?e(l*2)/2:1-e((1-l)*2)/2});var r={easeIn:e,easeOut:n,easeInOut:i},o;return Ye(t,function(a){Yt[a]=on[a]=r,Yt[o=a.toLowerCase()]=n;for(var l in r)Yt[o+(l==="easeIn"?".in":l==="easeOut"?".out":".inOut")]=Yt[a+"."+l]=r[l]}),r},Xu=function(t){return function(e){return e<.5?(1-t(1-e*2))/2:.5+t((e-.5)*2)/2}},Al=function s(t,e,n){var i=e>=1?e:1,r=(n||(t?.3:.45))/(e<1?e:1),o=r/Ll*(Math.asin(1/i)||0),a=function(h){return h===1?1:i*Math.pow(2,-10*h)*V0((h-o)*r)+1},l=t==="out"?a:t==="in"?function(c){return 1-a(1-c)}:Xu(a);return r=Ll/r,l.config=function(c,h){return s(t,c,h)},l},Cl=function s(t,e){e===void 0&&(e=1.70158);var n=function(o){return o?--o*o*((e+1)*o+e)+1:0},i=t==="out"?n:t==="in"?function(r){return 1-n(1-r)}:Xu(n);return i.config=function(r){return s(t,r)},i};Ye("Linear,Quad,Cubic,Quart,Quint,Strong",function(s,t){var e=t<5?t+1:t;Yi(s+",Power"+(e-1),t?function(n){return Math.pow(n,e)}:function(n){return n},function(n){return 1-Math.pow(1-n,e)},function(n){return n<.5?Math.pow(n*2,e)/2:1-Math.pow((1-n)*2,e)/2})});Yt.Linear.easeNone=Yt.none=Yt.Linear.easeIn;Yi("Elastic",Al("in"),Al("out"),Al());(function(s,t){var e=1/t,n=2*e,i=2.5*e,r=function(a){return a<e?s*a*a:a<n?s*Math.pow(a-1.5/t,2)+.75:a<i?s*(a-=2.25/t)*a+.9375:s*Math.pow(a-2.625/t,2)+.984375};Yi("Bounce",function(o){return 1-r(1-o)},r)})(7.5625,2.75);Yi("Expo",function(s){return Math.pow(2,10*(s-1))*s+s*s*s*s*s*s*(1-s)});Yi("Circ",function(s){return-(Mu(1-s*s)-1)});Yi("Sine",function(s){return s===1?1:-k0(s*z0)+1});Yi("Back",Cl("in"),Cl("out"),Cl());Yt.SteppedEase=Yt.steps=on.SteppedEase={config:function(t,e){t===void 0&&(t=1);var n=1/t,i=t+(e?0:1),r=e?1:0,o=1-ie;return function(a){return((i*Sr(0,o,a)|0)+r)*n}}};gr.ease=Yt["quad.out"];Ye("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt",function(s){return Xl+=s+","+s+"Params,"});$l=function(t,e){this.id=B0++,t._gsap=this,this.target=t,this.harness=e,this.get=e?e.get:Yl,this.set=e?e.getSetter:Wa},yr=(function(){function s(e){this.vars=e,this._delay=+e.delay||0,(this._repeat=e.repeat===1/0?-2:e.repeat||0)&&(this._rDelay=e.repeatDelay||0,this._yoyo=!!e.yoyo||!!e.yoyoEase),this._ts=1,Ns(this,+e.duration,1,1),this.data=e.data,fe&&(this._ctx=fe,fe.data.push(this)),vr||Qe.wake()}var t=s.prototype;return t.delay=function(n){return n||n===0?(this.parent&&this.parent.smoothChildTiming&&this.startTime(this._start+n-this._delay),this._delay=n,this):this._delay},t.duration=function(n){return arguments.length?this.totalDuration(this._repeat>0?n+(n+this._rDelay)*this._repeat:n):this.totalDuration()&&this._dur},t.totalDuration=function(n){return arguments.length?(this._dirty=0,Ns(this,this._repeat<0?n:(n-this._repeat*this._rDelay)/(this._repeat+1))):this._tDur},t.totalTime=function(n,i){if(Os(),!arguments.length)return this._tTime;var r=this._dp;if(r&&r.smoothChildTiming&&this._ts){for(Ha(this,n),!r._dp||r.parent||Lu(r,this);r&&r.parent;)r.parent._time!==r._start+(r._ts>=0?r._tTime/r._ts:(r.totalDuration()-r._tTime)/-r._ts)&&r.totalTime(r._tTime,!0),r=r.parent;!this.parent&&this._dp.autoRemoveChildren&&(this._ts>0&&n<this._tDur||this._ts<0&&n>0||!this._tDur&&!n)&&Pn(this._dp,this,this._start-this._delay)}return(this._tTime!==n||!this._dur&&!i||this._initted&&Math.abs(this._zTime)===ie||!this._initted&&this._dur&&n||!n&&!this._initted&&(this.add||this._ptLookup))&&(this._ts||(this._pTime=n),Au(this,n,i)),this},t.time=function(n,i){return arguments.length?this.totalTime(Math.min(this.totalDuration(),n+mu(this))%(this._dur+this._rDelay)||(n?this._dur:0),i):this._time},t.totalProgress=function(n,i){return arguments.length?this.totalTime(this.totalDuration()*n,i):this.totalDuration()?Math.min(1,this._tTime/this._tDur):this.rawTime()>=0&&this._initted?1:0},t.progress=function(n,i){return arguments.length?this.totalTime(this.duration()*(this._yoyo&&!(this.iteration()&1)?1-n:n)+mu(this),i):this.duration()?Math.min(1,this._time/this._dur):this.rawTime()>0?1:0},t.iteration=function(n,i){var r=this.duration()+this._rDelay;return arguments.length?this.totalTime(this._time+(n-1)*r,i):this._repeat?Us(this._tTime,r)+1:1},t.timeScale=function(n,i){if(!arguments.length)return this._rts===-ie?0:this._rts;if(this._rts===n)return this;var r=this.parent&&this._ts?Na(this.parent._time,this):this._tTime,o=this._rts<0;this._rts=+n||0,this._ts=this._ps||n===-ie?0:this._rts;var a=this.totalDuration();return(o!==this._rts<0||r>0&&r<a)&&this.totalTime(Sr(-Math.abs(this._delay),a,r),i!==!1),Ga(this),K0(this)},t.paused=function(n){if(!arguments.length)return this._ps;if(this._ps!==n)if(this._ps=n,n)this._pTime=this._tTime||Math.max(-this._delay,this.rawTime()),this._ts=this._act=0;else{Os(),this._ts=this._rts;var i=this.parent&&!this.parent.smoothChildTiming?this.rawTime():this._tTime||this._pTime,r=this.progress()===1&&Math.abs(this._zTime)!==ie,o;if(r)for(this._tTime-=ie,o=this._first;o;){if(!o._dur&&o._zTime<0&&o._ts&&o._start<=i+ie){r=!1;break}o=o._next}this.totalTime(i,r)}return this},t.startTime=function(n){if(arguments.length){this._start=de(n);var i=this.parent||this._dp;return i&&(i._sort||!this.parent)&&Pn(i,this,this._start-this._delay),this}return this._start},t.endTime=function(n){return this._start+(je(n)?this.totalDuration():this.duration())/Math.abs(this._ts||1)},t.rawTime=function(n){var i=this.parent||this._dp;return i?n&&(!this._ts||this._repeat&&this._time&&this.totalProgress()<1)?this._tTime%(this._dur+this._rDelay):this._ts?Na(i.rawTime(n),this):this._tTime:this._tTime},t.revert=function(n){n===void 0&&(n=Y0);var i=De;return De=n,Jl(this)&&(this.timeline&&this.timeline.revert(n),this.totalTime(-.01,n.suppressEvents)),this.data!=="nested"&&n.kill!==!1&&this.kill(),De=i,this},t.globalTime=function(n){for(var i=this,r=arguments.length?n:i.rawTime();i;)r=i._start+r/(Math.abs(i._ts)||1),i=i._dp;return!this.parent&&this._sat?this._sat.globalTime(n):r},t.repeat=function(n){return arguments.length?(this._repeat=n===1/0?-2:n,gu(this)):this._repeat===-2?1/0:this._repeat},t.repeatDelay=function(n){if(arguments.length){var i=this._time;return this._rDelay=n,gu(this),i?this.time(i):this}return this._rDelay},t.yoyo=function(n){return arguments.length?(this._yoyo=n,this):this._yoyo},t.seek=function(n,i){return this.totalTime(xn(this,n),je(i))},t.restart=function(n,i){return this.play().totalTime(n?-this._delay:0,je(i)),this._dur||(this._zTime=-ie),this},t.play=function(n,i){return n!=null&&this.seek(n,i),this.reversed(!1).paused(!1)},t.reverse=function(n,i){return n!=null&&this.seek(n||this.totalDuration(),i),this.reversed(!0).paused(!1)},t.pause=function(n,i){return n!=null&&this.seek(n,i),this.paused(!0)},t.resume=function(){return this.paused(!1)},t.reversed=function(n){return arguments.length?(!!n!==this.reversed()&&this.timeScale(-this._rts||(n?-ie:0)),this):this._rts<0},t.invalidate=function(){return this._initted=this._act=0,this._zTime=-ie,this},t.isActive=function(){var n=this.parent||this._dp,i=this._start,r;return!!(!n||this._ts&&this._initted&&n.isActive()&&(r=n.rawTime(!0))>=i&&r<this.endTime(!0)-ie)},t.eventCallback=function(n,i,r){var o=this.vars;return arguments.length>1?(i?(o[n]=i,r&&(o[n+"Params"]=r),n==="onUpdate"&&(this._onUpdate=i)):delete o[n],this):o[n]},t.then=function(n){var i=this,r=i._prom;return new Promise(function(o){var a=_e(n)?n:Ru,l=function(){var h=i.then;i.then=null,r&&r(),_e(a)&&(a=a(i))&&(a.then||a===i)&&(i.then=h),o(a),i.then=h};i._initted&&i.totalProgress()===1&&i._ts>=0||!i._tTime&&i._ts<0?l():i._prom=l})},t.kill=function(){ur(this)},s})();ln(yr.prototype,{_time:0,_start:0,_end:0,_tTime:0,_tDur:0,_dirty:0,_repeat:0,_yoyo:!1,parent:null,_initted:!1,_rDelay:0,_ts:1,_dp:0,ratio:0,_zTime:-ie,_prom:0,_ps:!1,_rts:1});ke=(function(s){yu(t,s);function t(n,i){var r;return n===void 0&&(n={}),r=s.call(this,n)||this,r.labels={},r.smoothChildTiming=!!n.smoothChildTiming,r.autoRemoveChildren=!!n.autoRemoveChildren,r._sort=je(n.sortChildren),pe&&Pn(n.parent||pe,Jn(r),i),n.reversed&&r.reverse(),n.paused&&r.paused(!0),n.scrollTrigger&&Iu(Jn(r),n.scrollTrigger),r}var e=t.prototype;return e.to=function(i,r,o){return pr(0,arguments,this),this},e.from=function(i,r,o){return pr(1,arguments,this),this},e.fromTo=function(i,r,o,a){return pr(2,arguments,this),this},e.set=function(i,r,o){return r.duration=0,r.parent=this,dr(r).repeatDelay||(r.repeat=0),r.immediateRender=!!r.immediateRender,new Se(i,r,xn(this,o),1),this},e.call=function(i,r,o){return Pn(this,Se.delayedCall(0,i,r),o)},e.staggerTo=function(i,r,o,a,l,c,h){return o.duration=r,o.stagger=o.stagger||a,o.onComplete=c,o.onCompleteParams=h,o.parent=this,new Se(i,o,xn(this,l)),this},e.staggerFrom=function(i,r,o,a,l,c,h){return o.runBackwards=1,dr(o).immediateRender=je(o.immediateRender),this.staggerTo(i,r,o,a,l,c,h)},e.staggerFromTo=function(i,r,o,a,l,c,h,u){return a.startAt=o,dr(a).immediateRender=je(a.immediateRender),this.staggerTo(i,r,a,l,c,h,u)},e.render=function(i,r,o){var a=this._time,l=this._dirty?this.totalDuration():this._tDur,c=this._dur,h=i<=0?0:de(i),u=this._zTime<0!=i<0&&(this._initted||!c),f,p,_,g,m,d,M,x,E,A,C,w;if(this!==pe&&h>l&&i>=0&&(h=l),h!==this._tTime||o||u){if(a!==this._time&&c&&(h+=this._time-a,i+=this._time-a),f=h,E=this._start,x=this._ts,d=!x,u&&(c||(a=this._zTime),(i||!r)&&(this._zTime=i)),this._repeat){if(C=this._yoyo,m=c+this._rDelay,this._repeat<-1&&i<0)return this.totalTime(m*100+i,r,o);if(f=de(h%m),h===l?(g=this._repeat,f=c):(A=de(h/m),g=~~A,g&&g===A&&(f=c,g--),f>c&&(f=c)),A=Us(this._tTime,m),!a&&this._tTime&&A!==g&&this._tTime-A*m-this._dur<=0&&(A=g),C&&g&1&&(f=c-f,w=1),g!==A&&!this._lock){var N=C&&A&1,v=N===(C&&g&1);if(g<A&&(N=!N),a=N?0:h%c?c:h,this._lock=1,this.render(a||(w?0:de(g*m)),r,!c)._lock=0,this._tTime=h,!r&&this.parent&&an(this,"onRepeat"),this.vars.repeatRefresh&&!w&&(this.invalidate()._lock=1,A=g),a&&a!==this._time||d!==!this._ts||this.vars.onRepeat&&!this.parent&&!this._act)return this;if(c=this._dur,l=this._tDur,v&&(this._lock=2,a=N?c:-1e-4,this.render(a,!0),this.vars.repeatRefresh&&!w&&this.invalidate()),this._lock=0,!this._ts&&!d)return this}}if(this._hasPause&&!this._forcing&&this._lock<2&&(M=ex(this,de(a),de(f)),M&&(h-=f-(f=M._start))),this._tTime=h,this._time=f,this._act=!!x,this._initted||(this._onUpdate=this.vars.onUpdate,this._initted=1,this._zTime=i,a=0),!a&&h&&c&&!r&&!A&&(an(this,"onStart"),this._tTime!==h))return this;if(f>=a&&i>=0)for(p=this._first;p;){if(_=p._next,(p._act||f>=p._start)&&p._ts&&M!==p){if(p.parent!==this)return this.render(i,r,o);if(p.render(p._ts>0?(f-p._start)*p._ts:(p._dirty?p.totalDuration():p._tDur)+(f-p._start)*p._ts,r,o),f!==this._time||!this._ts&&!d){M=0,_&&(h+=this._zTime=-ie);break}}p=_}else{p=this._last;for(var b=i<0?i:f;p;){if(_=p._prev,(p._act||b<=p._end)&&p._ts&&M!==p){if(p.parent!==this)return this.render(i,r,o);if(p.render(p._ts>0?(b-p._start)*p._ts:(p._dirty?p.totalDuration():p._tDur)+(b-p._start)*p._ts,r,o||De&&Jl(p)),f!==this._time||!this._ts&&!d){M=0,_&&(h+=this._zTime=b?-ie:ie);break}}p=_}}if(M&&!r&&(this.pause(),M.render(f>=a?0:-ie)._zTime=f>=a?1:-1,this._ts))return this._start=E,Ga(this),this.render(i,r,o);this._onUpdate&&!r&&an(this,"onUpdate",!0),(h===l&&this._tTime>=this.totalDuration()||!h&&a)&&(E===this._start||Math.abs(x)!==Math.abs(this._ts))&&(this._lock||((i||!c)&&(h===l&&this._ts>0||!h&&this._ts<0)&&gi(this,1),!r&&!(i<0&&!a)&&(h||a||!l)&&(an(this,h===l&&i>=0?"onComplete":"onReverseComplete",!0),this._prom&&!(h<l&&this.timeScale()>0)&&this._prom())))}return this},e.add=function(i,r){var o=this;if($n(r)||(r=xn(this,r,i)),!(i instanceof yr)){if(Ve(i))return i.forEach(function(a){return o.add(a,r)}),this;if(Re(i))return this.addLabel(i,r);if(_e(i))i=Se.delayedCall(0,i);else return this}return this!==i?Pn(this,i,r):this},e.getChildren=function(i,r,o,a){i===void 0&&(i=!0),r===void 0&&(r=!0),o===void 0&&(o=!0),a===void 0&&(a=-vn);for(var l=[],c=this._first;c;)c._start>=a&&(c instanceof Se?r&&l.push(c):(o&&l.push(c),i&&l.push.apply(l,c.getChildren(!0,r,o)))),c=c._next;return l},e.getById=function(i){for(var r=this.getChildren(1,1,1),o=r.length;o--;)if(r[o].vars.id===i)return r[o]},e.remove=function(i){return Re(i)?this.removeLabel(i):_e(i)?this.killTweensOf(i):(i.parent===this&&Va(this,i),i===this._recent&&(this._recent=this._last),Gi(this))},e.totalTime=function(i,r){return arguments.length?(this._forcing=1,!this._dp&&this._ts&&(this._start=de(Qe.time-(this._ts>0?i/this._ts:(this.totalDuration()-i)/-this._ts))),s.prototype.totalTime.call(this,i,r),this._forcing=0,this):this._tTime},e.addLabel=function(i,r){return this.labels[i]=xn(this,r),this},e.removeLabel=function(i){return delete this.labels[i],this},e.addPause=function(i,r,o){var a=Se.delayedCall(0,r||xr,o);return a.data="isPause",this._hasPause=1,Pn(this,a,xn(this,i))},e.removePause=function(i){var r=this._first;for(i=xn(this,i);r;)r._start===i&&r.data==="isPause"&&gi(r),r=r._next},e.killTweensOf=function(i,r,o){for(var a=this.getTweensOf(i,o),l=a.length;l--;)di!==a[l]&&a[l].kill(i,r);return this},e.getTweensOf=function(i,r){for(var o=[],a=yn(i),l=this._first,c=$n(r),h;l;)l instanceof Se?J0(l._targets,a)&&(c?(!di||l._initted&&l._ts)&&l.globalTime(0)<=r&&l.globalTime(l.totalDuration())>r:!r||l.isActive())&&o.push(l):(h=l.getTweensOf(a,r)).length&&o.push.apply(o,h),l=l._next;return o},e.tweenTo=function(i,r){r=r||{};var o=this,a=xn(o,i),l=r,c=l.startAt,h=l.onStart,u=l.onStartParams,f=l.immediateRender,p,_=Se.to(o,ln({ease:r.ease||"none",lazy:!1,immediateRender:!1,time:a,overwrite:"auto",duration:r.duration||Math.abs((a-(c&&"time"in c?c.time:o._time))/o.timeScale())||ie,onStart:function(){if(o.pause(),!p){var m=r.duration||Math.abs((a-(c&&"time"in c?c.time:o._time))/o.timeScale());_._dur!==m&&Ns(_,m,0,1).render(_._time,!0,!0),p=1}h&&h.apply(_,u||[])}},r));return f?_.render(0):_},e.tweenFromTo=function(i,r,o){return this.tweenTo(r,ln({startAt:{time:xn(this,i)}},o))},e.recent=function(){return this._recent},e.nextLabel=function(i){return i===void 0&&(i=this._time),_u(this,xn(this,i))},e.previousLabel=function(i){return i===void 0&&(i=this._time),_u(this,xn(this,i),1)},e.currentLabel=function(i){return arguments.length?this.seek(i,!0):this.previousLabel(this._time+ie)},e.shiftChildren=function(i,r,o){o===void 0&&(o=0);var a=this._first,l=this.labels,c;for(i=de(i);a;)a._start>=o&&(a._start+=i,a._end+=i),a=a._next;if(r)for(c in l)l[c]>=o&&(l[c]+=i);return Gi(this)},e.invalidate=function(i){var r=this._first;for(this._lock=0;r;)r.invalidate(i),r=r._next;return s.prototype.invalidate.call(this,i)},e.clear=function(i){i===void 0&&(i=!0);for(var r=this._first,o;r;)o=r._next,this.remove(r),r=o;return this._dp&&(this._time=this._tTime=this._pTime=0),i&&(this.labels={}),Gi(this)},e.totalDuration=function(i){var r=0,o=this,a=o._last,l=vn,c,h,u;if(arguments.length)return o.timeScale((o._repeat<0?o.duration():o.totalDuration())/(o.reversed()?-i:i));if(o._dirty){for(u=o.parent;a;)c=a._prev,a._dirty&&a.totalDuration(),h=a._start,h>l&&o._sort&&a._ts&&!o._lock?(o._lock=1,Pn(o,a,h-a._delay,1)._lock=0):l=h,h<0&&a._ts&&(r-=h,(!u&&!o._dp||u&&u.smoothChildTiming)&&(o._start+=de(h/o._ts),o._time-=h,o._tTime-=h),o.shiftChildren(-h,!1,-1/0),l=0),a._end>r&&a._ts&&(r=a._end),a=c;Ns(o,o===pe&&o._time>r?o._time:r,1,1),o._dirty=0}return o._tDur},t.updateRoot=function(i){if(pe._ts&&(Au(pe,Na(i,pe)),Eu=Qe.frame),Qe.frame>=du){du+=tn.autoSleep||120;var r=pe._first;if((!r||!r._ts)&&tn.autoSleep&&Qe._listeners.length<2){for(;r&&!r._ts;)r=r._next;r||Qe.sleep()}}},t})(yr);ln(ke.prototype,{_lock:0,_hasPause:0,_forcing:0});xx=function(t,e,n,i,r,o,a){var l=new Je(this._pt,t,e,0,1,ec,null,r),c=0,h=0,u,f,p,_,g,m,d,M;for(l.b=n,l.e=i,n+="",i+="",(d=~i.indexOf("random("))&&(i=Fs(i)),o&&(M=[n,i],o(M,t,e),n=M[0],i=M[1]),f=n.match(Tl)||[];u=Tl.exec(i);)_=u[0],g=i.substring(c,u.index),p?p=(p+1)%5:g.substr(-5)==="rgba("&&(p=1),_!==f[h++]&&(m=parseFloat(f[h-1])||0,l._pt={_next:l._pt,p:g||h===1?g:",",s:m,c:_.charAt(1)==="="?qi(m,_)-m:parseFloat(_)-m,m:p&&p<4?Math.round:0},c=Tl.lastIndex);return l.c=c<i.length?i.substring(c,i.length):"",l.fp=a,(Gl.test(i)||d)&&(l.e=0),this._pt=l,l},Kl=function(t,e,n,i,r,o,a,l,c,h){_e(i)&&(i=i(r||0,t,o));var u=t[e],f=n!=="get"?n:_e(u)?c?t[e.indexOf("set")||!_e(t["get"+e.substr(3)])?e:"get"+e.substr(3)](c):t[e]():u,p=_e(u)?c?bx:Yu:tc,_;if(Re(i)&&(~i.indexOf("random(")&&(i=Fs(i)),i.charAt(1)==="="&&(_=qi(f,i)+(Ue(f)||0),(_||_===0)&&(i=_))),!h||f!==i||zl)return!isNaN(f*i)&&i!==""?(_=new Je(this._pt,t,e,+f||0,i-(f||0),typeof u=="boolean"?wx:Ju,0,p),c&&(_.fp=c),a&&_.modifier(a,this,t),this._pt=_):(!u&&!(e in t)&&ka(e,i),xx.call(this,t,e,f,i,p,l||tn.stringFilter,c))},vx=function(t,e,n,i,r){if(_e(t)&&(t=mr(t,r,e,n,i)),!Ln(t)||t.style&&t.nodeType||Ve(t)||Su(t))return Re(t)?mr(t,r,e,n,i):t;var o={},a;for(a in t)o[a]=mr(t[a],r,e,n,i);return o},Ql=function(t,e,n,i,r,o){var a,l,c,h;if(Ke[t]&&(a=new Ke[t]).init(r,a.rawVars?e[t]:vx(e[t],i,r,o,n),n,i,o)!==!1&&(n._pt=l=new Je(n._pt,r,t,0,1,a.render,a,0,a.priority),n!==Is))for(c=n._ptLookup[n._targets.indexOf(r)],h=a._props.length;h--;)c[a._props[h]]=l;return a},jl=function s(t,e,n){var i=t.vars,r=i.ease,o=i.startAt,a=i.immediateRender,l=i.lazy,c=i.onUpdate,h=i.runBackwards,u=i.yoyoEase,f=i.keyframes,p=i.autoRevert,_=t._dur,g=t._startAt,m=t._targets,d=t.parent,M=d&&d.data==="nested"?d.vars.targets:m,x=t._overwrite==="auto"&&!Bl,E=t.timeline,A=i.easeReverse||u,C,w,N,v,b,z,W,K,P,B,G,H,q;if(E&&(!f||!r)&&(r="none"),t._ease=Hi(r,gr.ease),t._rEase=A&&(Hi(A)||t._ease),t._from=!E&&!!i.runBackwards,t._from&&(t.ratio=1),!E||f&&!i.stagger){if(K=m[0]?mi(m[0]).harness:0,H=K&&i[K.prop],C=Ua(i,Wl),g&&(g._zTime<0&&g.progress(1),e<0&&h&&a&&!p?g.render(-1,!0):g.revert(h&&_?Ra:q0),g._lazy=0),o){if(gi(t._startAt=Se.set(m,ln({data:"isStart",overwrite:!1,parent:d,immediateRender:!0,lazy:!g&&je(l),startAt:null,delay:0,onUpdate:c&&function(){return an(t,"onUpdate")},stagger:0},o))),t._startAt._dp=0,t._startAt._sat=t,e<0&&(De||!a&&!p)&&t._startAt.revert(Ra),a&&_&&e<=0&&n<=0){e&&(t._zTime=e);return}}else if(h&&_&&!g){if(e&&(a=!1),N=ln({overwrite:!1,data:"isFromStart",lazy:a&&!g&&je(l),immediateRender:a,stagger:0,parent:d},C),H&&(N[K.prop]=H),gi(t._startAt=Se.set(m,N)),t._startAt._dp=0,t._startAt._sat=t,e<0&&(De?t._startAt.revert(Ra):t._startAt.render(-1,!0)),t._zTime=e,!a)s(t._startAt,ie,ie);else if(!e)return}for(t._pt=t._ptCache=0,l=_&&je(l)||l&&!_,w=0;w<m.length;w++){if(b=m[w],W=b._gsap||ql(m)[w]._gsap,t._ptLookup[w]=B={},Dl[W.id]&&pi.length&&Da(),G=M===m?w:M.indexOf(b),K&&(P=new K).init(b,H||C,t,G,M)!==!1&&(t._pt=v=new Je(t._pt,b,P.name,0,1,P.render,P,0,P.priority),P._props.forEach(function(Y){B[Y]=v}),P.priority&&(z=1)),!K||H)for(N in C)Ke[N]&&(P=Ql(N,C,t,G,b,M))?P.priority&&(z=1):B[N]=v=Kl.call(t,b,N,"get",C[N],G,M,0,i.stringFilter);t._op&&t._op[w]&&t.kill(b,t._op[w]),x&&t._pt&&(di=t,pe.killTweensOf(b,B,t.globalTime(e)),q=!t.parent,di=0),t._pt&&l&&(Dl[W.id]=1)}z&&ic(t),t._onInit&&t._onInit(t)}t._onUpdate=c,t._initted=(!t._op||t._pt)&&!q,f&&e<=0&&E.render(vn,!0,!0)},yx=function(t,e,n,i,r,o,a,l){var c=(t._pt&&t._ptCache||(t._ptCache={}))[e],h,u,f,p;if(!c)for(c=t._ptCache[e]=[],f=t._ptLookup,p=t._targets.length;p--;){if(h=f[p][e],h&&h.d&&h.d._pt)for(h=h.d._pt;h&&h.p!==e&&h.fp!==e;)h=h._next;if(!h)return zl=1,t.vars[e]="+=0",jl(t,a),zl=0,l?_r(e+" not eligible for reset. Try splitting into individual properties"):1;c.push(h)}for(p=c.length;p--;)u=c[p],h=u._pt||u,h.s=(i||i===0)&&!r?i:h.s+(i||0)+o*h.c,h.c=n-h.s,u.e&&(u.e=xe(n)+Ue(u.e)),u.b&&(u.b=h.s+Ue(u.b))},Mx=function(t,e){var n=t[0]?mi(t[0]).harness:0,i=n&&n.aliases,r,o,a,l;if(!i)return e;r=Ds({},e);for(o in i)if(o in r)for(l=i[o].split(","),a=l.length;a--;)r[l[a]]=r[o];return r},Sx=function(t,e,n,i){var r=e.ease||i||"power1.inOut",o,a;if(Ve(e))a=n[t]||(n[t]=[]),e.forEach(function(l,c){return a.push({t:c/(e.length-1)*100,v:l,e:r})});else for(o in e)a=n[o]||(n[o]=[]),o==="ease"||a.push({t:parseFloat(t),v:e[o],e:r})},mr=function(t,e,n,i,r){return _e(t)?t.call(e,n,i,r):Re(t)&&~t.indexOf("random(")?Fs(t):t},Fa=Xl+"repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert",qu={};Ye(Fa+",id,stagger,delay,duration,paused,scrollTrigger",function(s){return qu[s]=1});Fa=Fa.split(",");Se=(function(s){yu(t,s);function t(n,i,r,o){var a;typeof i=="number"&&(r.duration=i,i=r,r=null),a=s.call(this,o?i:dr(i))||this;var l=a.vars,c=l.duration,h=l.delay,u=l.immediateRender,f=l.stagger,p=l.overwrite,_=l.keyframes,g=l.defaults,m=l.scrollTrigger,d=i.parent||pe,M=(Ve(n)||Su(n)?$n(n[0]):"length"in i)?[n]:yn(n),x,E,A,C,w,N,v,b;if(a._targets=M.length?ql(M):_r("GSAP target "+n+" not found. https://gsap.com",!tn.nullTargetWarn)||[],a._ptLookup=[],a._overwrite=p,_||f||Ca(c)||Ca(h)){i=a.vars;var z=i.easeReverse||i.yoyoEase;if(x=a.timeline=new ke({data:"nested",defaults:g||{},targets:d&&d.data==="nested"?d.vars.targets:M}),x.kill(),x.parent=x._dp=Jn(a),x._start=0,f||Ca(c)||Ca(h)){if(C=M.length,v=f&&Ou(f),Ln(f))for(w in f)~Fa.indexOf(w)&&(b||(b={}),b[w]=f[w]);for(E=0;E<C;E++)A=Ua(i,qu),A.stagger=0,z&&(A.easeReverse=z),b&&Ds(A,b),N=M[E],A.duration=+mr(c,Jn(a),E,N,M),A.delay=(+mr(h,Jn(a),E,N,M)||0)-a._delay,!f&&C===1&&A.delay&&(a._delay=h=A.delay,a._start+=h,A.delay=0),x.to(N,A,v?v(E,N,M):0),x._ease=Yt.none;x.duration()?c=h=0:a.timeline=0}else if(_){dr(ln(x.vars.defaults,{ease:"none"})),x._ease=Hi(_.ease||i.ease||"none");var W=0,K,P,B;if(Ve(_))_.forEach(function(G){return x.to(M,G,">")}),x.duration();else{A={};for(w in _)w==="ease"||w==="easeEach"||Sx(w,_[w],A,_.easeEach);for(w in A)for(K=A[w].sort(function(G,H){return G.t-H.t}),W=0,E=0;E<K.length;E++)P=K[E],B={ease:P.e,duration:(P.t-(E?K[E-1].t:0))/100*c},B[w]=P.v,x.to(M,B,W),W+=B.duration;x.duration()<c&&x.to({},{duration:c-x.duration()})}}c||a.duration(c=x.duration())}else a.timeline=0;return p===!0&&!Bl&&(di=Jn(a),pe.killTweensOf(M),di=0),Pn(d,Jn(a),r),i.reversed&&a.reverse(),i.paused&&a.paused(!0),(u||!c&&!_&&a._start===de(d._time)&&je(u)&&Q0(Jn(a))&&d.data!=="nested")&&(a._tTime=-ie,a.render(Math.max(0,-h)||0)),m&&Iu(Jn(a),m),a}var e=t.prototype;return e.render=function(i,r,o){var a=this._time,l=this._tDur,c=this._dur,h=i<0,u=i>l-ie&&!h?l:i<ie?0:i,f,p,_,g,m,d,M,x;if(!c)tx(this,i,r,o);else if(u!==this._tTime||!i||o||!this._initted&&this._tTime||this._startAt&&this._zTime<0!==h||this._lazy){if(f=u,x=this.timeline,this._repeat){if(g=c+this._rDelay,this._repeat<-1&&h)return this.totalTime(g*100+i,r,o);if(f=de(u%g),u===l?(_=this._repeat,f=c):(m=de(u/g),_=~~m,_&&_===m?(f=c,_--):f>c&&(f=c)),d=this._yoyo&&_&1,d&&(f=c-f),m=Us(this._tTime,g),f===a&&!o&&this._initted&&_===m)return this._tTime=u,this;_!==m&&this.vars.repeatRefresh&&!d&&!this._lock&&f!==g&&this._initted&&(this._lock=o=1,this.render(de(g*_),!0).invalidate()._lock=0)}if(!this._initted){if(Du(this,h?i:f,o,r,u))return this._tTime=0,this;if(a!==this._time&&!(o&&this.vars.repeatRefresh&&_!==m))return this;if(c!==this._dur)return this.render(i,r,o)}if(this._rEase){var E=f<a;if(E!==this._inv){var A=E?a:c-a;this._inv=E,this._from&&(this.ratio=1-this.ratio),this._invRatio=this.ratio,this._invTime=a,this._invRecip=A?(E?-1:1)/A:0,this._invScale=E?-this.ratio:1-this.ratio,this._invEase=E?this._rEase:this._ease}this.ratio=M=this._invRatio+this._invScale*this._invEase((f-this._invTime)*this._invRecip)}else this.ratio=M=this._ease(f/c);if(this._from&&(this.ratio=M=1-M),this._tTime=u,this._time=f,!this._act&&this._ts&&(this._act=1,this._lazy=0),!a&&u&&!r&&!m&&(an(this,"onStart"),this._tTime!==u))return this;for(p=this._pt;p;)p.r(M,p.d),p=p._next;x&&x.render(i<0?i:x._dur*x._ease(f/this._dur),r,o)||this._startAt&&(this._zTime=i),this._onUpdate&&!r&&(h&&Ul(this,i,r,o),an(this,"onUpdate")),this._repeat&&_!==m&&this.vars.onRepeat&&!r&&this.parent&&an(this,"onRepeat"),(u===this._tDur||!u)&&this._tTime===u&&(h&&!this._onUpdate&&Ul(this,i,!0,!0),(i||!c)&&(u===this._tDur&&this._ts>0||!u&&this._ts<0)&&gi(this,1),!r&&!(h&&!a)&&(u||a||d)&&(an(this,u===l?"onComplete":"onReverseComplete",!0),this._prom&&!(u<l&&this.timeScale()>0)&&this._prom()))}return this},e.targets=function(){return this._targets},e.invalidate=function(i){return(!i||!this.vars.runBackwards)&&(this._startAt=0),this._pt=this._op=this._onUpdate=this._lazy=this.ratio=0,this._ptLookup=[],this.timeline&&this.timeline.invalidate(i),s.prototype.invalidate.call(this,i)},e.resetTo=function(i,r,o,a,l){vr||Qe.wake(),this._ts||this.play();var c=Math.min(this._dur,(this._dp._time-this._start)*this._ts),h;return this._initted||jl(this,c),h=this._ease(c/this._dur),yx(this,i,r,o,a,h,c,l)?this.resetTo(i,r,o,a,1):(Ha(this,0),this.parent||Pu(this._dp,this,"_first","_last",this._dp._sort?"_start":0),this.render(0))},e.kill=function(i,r){if(r===void 0&&(r="all"),!i&&(!r||r==="all"))return this._lazy=this._pt=0,this.parent?ur(this):this.scrollTrigger&&this.scrollTrigger.kill(!!De),this;if(this.timeline){var o=this.timeline.totalDuration();return this.timeline.killTweensOf(i,r,di&&di.vars.overwrite!==!0)._first||ur(this),this.parent&&o!==this.timeline.totalDuration()&&Ns(this,this._dur*this.timeline._tDur/o,0,1),this}var a=this._targets,l=i?yn(i):a,c=this._ptLookup,h=this._pt,u,f,p,_,g,m,d;if((!r||r==="all")&&$0(a,l))return r==="all"&&(this._pt=0),ur(this);for(u=this._op=this._op||[],r!=="all"&&(Re(r)&&(g={},Ye(r,function(M){return g[M]=1}),r=g),r=Mx(a,r)),d=a.length;d--;)if(~l.indexOf(a[d])){f=c[d],r==="all"?(u[d]=r,_=f,p={}):(p=u[d]=u[d]||{},_=r);for(g in _)m=f&&f[g],m&&((!("kill"in m.d)||m.d.kill(g)===!0)&&Va(this,m,"_pt"),delete f[g]),p!=="all"&&(p[g]=1)}return this._initted&&!this._pt&&h&&ur(this),this},t.to=function(i,r){return new t(i,r,arguments[2])},t.from=function(i,r){return pr(1,arguments)},t.delayedCall=function(i,r,o,a){return new t(r,0,{immediateRender:!1,lazy:!1,overwrite:!1,delay:i,onComplete:r,onReverseComplete:r,onCompleteParams:o,onReverseCompleteParams:o,callbackScope:a})},t.fromTo=function(i,r,o){return pr(2,arguments)},t.set=function(i,r){return r.duration=0,r.repeatDelay||(r.repeat=0),new t(i,r)},t.killTweensOf=function(i,r,o){return pe.killTweensOf(i,r,o)},t})(yr);ln(Se.prototype,{_targets:[],_lazy:0,_startAt:0,_op:0,_onInit:0});Ye("staggerTo,staggerFrom,staggerFromTo",function(s){Se[s]=function(){var t=new ke,e=Nl.call(arguments,0);return e.splice(s==="staggerFromTo"?5:4,0,0),t[s].apply(t,e)}});tc=function(t,e,n){return t[e]=n},Yu=function(t,e,n){return t[e](n)},bx=function(t,e,n,i){return t[e](i.fp,n)},Tx=function(t,e,n){return t.setAttribute(e,n)},Wa=function(t,e){return _e(t[e])?Yu:Ba(t[e])&&t.setAttribute?Tx:tc},Ju=function(t,e){return e.set(e.t,e.p,Math.round((e.s+e.c*t)*1e6)/1e6,e)},wx=function(t,e){return e.set(e.t,e.p,!!(e.s+e.c*t),e)},ec=function(t,e){var n=e._pt,i="";if(!t&&e.b)i=e.b;else if(t===1&&e.e)i=e.e;else{for(;n;)i=n.p+(n.m?n.m(n.s+n.c*t):Math.round((n.s+n.c*t)*1e4)/1e4)+i,n=n._next;i+=e.c}e.set(e.t,e.p,i,e)},nc=function(t,e){for(var n=e._pt;n;)n.r(t,n.d),n=n._next},Ex=function(t,e,n,i){for(var r=this._pt,o;r;)o=r._next,r.p===i&&r.modifier(t,e,n),r=o},Ax=function(t){for(var e=this._pt,n,i;e;)i=e._next,e.p===t&&!e.op||e.op===t?Va(this,e,"_pt"):e.dep||(n=1),e=i;return!n},Cx=function(t,e,n,i){i.mSet(t,e,i.m.call(i.tween,n,i.mt),i)},ic=function(t){for(var e=t._pt,n,i,r,o;e;){for(n=e._next,i=r;i&&i.pr>e.pr;)i=i._next;(e._prev=i?i._prev:o)?e._prev._next=e:r=e,(e._next=i)?i._prev=e:o=e,e=n}t._pt=r},Je=(function(){function s(e,n,i,r,o,a,l,c,h){this.t=n,this.s=r,this.c=o,this.p=i,this.r=a||Ju,this.d=l||this,this.set=c||tc,this.pr=h||0,this._next=e,e&&(e._prev=this)}var t=s.prototype;return t.modifier=function(n,i,r){this.mSet=this.mSet||this.set,this.set=Cx,this.m=n,this.mt=r,this.tween=i},s})();Ye(Xl+"parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse",function(s){return Wl[s]=1});on.TweenMax=on.TweenLite=Se;on.TimelineLite=on.TimelineMax=ke;pe=new ke({sortChildren:!1,defaults:gr,autoRemoveChildren:!0,id:"root",smoothChildTiming:!0});tn.stringFilter=Zl;Wi=[],La={},Rx=[],vu=0,Px=0,Rl=function(t){return(La[t]||Rx).map(function(e){return e()})},Mr=function(){var t=Date.now(),e=[];t-vu>2&&(Rl("matchMediaInit"),Wi.forEach(function(n){var i=n.queries,r=n.conditions,o,a,l,c;for(a in i)o=Rn.matchMedia(i[a]).matches,o&&(l=1),o!==r[a]&&(r[a]=o,c=1);c&&(n.revert(),l&&e.push(n))}),Rl("matchMediaRevert"),e.forEach(function(n){return n.onMatch(n,function(i){return n.add(null,i)})}),vu=t,Rl("matchMedia"))},Zu=(function(){function s(e,n){this.selector=n&&Ol(n),this.data=[],this._r=[],this.isReverted=!1,this.id=Px++,e&&this.add(e)}var t=s.prototype;return t.add=function(n,i,r){_e(n)&&(r=i,i=n,n=_e);var o=this,a=function(){var c=fe,h=o.selector,u;return c&&c!==o&&c.data.push(o),r&&(o.selector=Ol(r)),fe=o,u=i.apply(o,arguments),_e(u)&&o._r.push(u),fe=c,o.selector=h,o.isReverted=!1,u};return o.last=a,n===_e?a(o,function(l){return o.add(null,l)}):n?o[n]=a:a},t.ignore=function(n){var i=fe;fe=null,n(this),fe=i},t.getTweens=function(){var n=[];return this.data.forEach(function(i){return i instanceof s?n.push.apply(n,i.getTweens()):i instanceof Se&&!(i.parent&&i.parent.data==="nested")&&n.push(i)}),n},t.clear=function(){this._r.length=this.data.length=0},t.kill=function(n,i){var r=this;if(n?(function(){for(var a=r.getTweens(),l=r.data.length,c;l--;)c=r.data[l],c.data==="isFlip"&&(c.revert(),c.getChildren(!0,!0,!1).forEach(function(h){return a.splice(a.indexOf(h),1)}));for(a.map(function(h){return{g:h._dur||h._delay||h._sat&&!h._sat.vars.immediateRender?h.globalTime(0):-1/0,t:h}}).sort(function(h,u){return u.g-h.g||-1/0}).forEach(function(h){return h.t.revert(n)}),l=r.data.length;l--;)c=r.data[l],c instanceof ke?c.data!=="nested"&&(c.scrollTrigger&&c.scrollTrigger.revert(),c.kill()):!(c instanceof Se)&&c.revert&&c.revert(n);r._r.forEach(function(h){return h(n,r)}),r.isReverted=!0})():this.data.forEach(function(a){return a.kill&&a.kill()}),this.clear(),i){for(var o=Wi.length;o--;)Wi[o].id===this.id&&Wi.splice(o,1);this._mqs&&this._mqs.forEach(function(a){return a.removeListener?a.removeListener(Mr):a.removeEventListener("change",Mr)}),this._mqs=null}},t.revert=function(n){this.kill(n||{})},s})(),Lx=(function(){function s(e){this.contexts=[],this.scope=e,fe&&fe.data.push(this)}var t=s.prototype;return t.add=function(n,i,r){Ln(n)||(n={matches:n});var o=new Zu(0,r||this.scope),a=o.conditions={},l,c,h;fe&&!o.selector&&(o.selector=fe.selector),this.contexts.push(o),i=o.add("onMatch",i),o.queries=n;for(c in n)c==="all"?h=1:(l=Rn.matchMedia(n[c]),l&&(Wi.indexOf(o)<0&&Wi.push(o),(a[c]=l.matches)&&(h=1),l.addListener?l.addListener(Mr):l.addEventListener("change",Mr),(o._mqs||(o._mqs=[])).push(l)));return h&&i(o,function(u){return o.add(null,u)}),this},t.revert=function(n){this.kill(n||{})},t.kill=function(n){this.contexts.forEach(function(i){return i.kill(n,!0)})},s})(),za={registerPlugin:function(){for(var t=arguments.length,e=new Array(t),n=0;n<t;n++)e[n]=arguments[n];e.forEach(function(i){return Gu(i)})},timeline:function(t){return new ke(t)},getTweensOf:function(t,e){return pe.getTweensOf(t,e)},getProperty:function(t,e,n,i){Re(t)&&(t=yn(t)[0]);var r=mi(t||{}).get,o=n?Ru:Cu;return n==="native"&&(n=""),t&&(e?o((Ke[e]&&Ke[e].get||r)(t,e,n,i)):function(a,l,c){return o((Ke[a]&&Ke[a].get||r)(t,a,l,c))})},quickSetter:function(t,e,n){if(t=yn(t),t.length>1){var i=t.map(function(h){return Ge.quickSetter(h,e,n)}),r=i.length;return function(h){for(var u=r;u--;)i[u](h)}}t=t[0]||{};var o=Ke[e],a=mi(t),l=a.harness&&(a.harness.aliases||{})[e]||e,c=o?function(h){var u=new o;Is._pt=0,u.init(t,n?h+n:h,Is,0,[t]),u.render(1,u),Is._pt&&nc(1,Is)}:a.set(t,l);return o?c:function(h){return c(t,l,n?h+n:h,a,1)}},quickTo:function(t,e,n){var i,r=Ge.to(t,ln((i={},i[e]="+=0.1",i.paused=!0,i.stagger=0,i),n||{})),o=function(l,c,h){return r.resetTo(e,l,c,h)};return o.tween=r,o},isTweening:function(t){return pe.getTweensOf(t,!0).length>0},defaults:function(t){return t&&t.ease&&(t.ease=Hi(t.ease,gr.ease)),pu(gr,t||{})},config:function(t){return pu(tn,t||{})},registerEffect:function(t){var e=t.name,n=t.effect,i=t.plugins,r=t.defaults,o=t.extendTimeline;(i||"").split(",").forEach(function(a){return a&&!Ke[a]&&!on[a]&&_r(e+" effect requires "+a+" plugin.")}),wl[e]=function(a,l,c){return n(yn(a),ln(l||{},r),c)},o&&(ke.prototype[e]=function(a,l,c){return this.add(wl[e](a,Ln(l)?l:(c=l)&&{},this),c)})},registerEase:function(t,e){Yt[t]=Hi(e)},parseEase:function(t,e){return arguments.length?Hi(t,e):Yt},getById:function(t){return pe.getById(t)},exportRoot:function(t,e){t===void 0&&(t={});var n=new ke(t),i,r;for(n.smoothChildTiming=je(t.smoothChildTiming),pe.remove(n),n._dp=0,n._time=n._tTime=pe._time,i=pe._first;i;)r=i._next,(e||!(!i._dur&&i instanceof Se&&i.vars.onComplete===i._targets[0]))&&Pn(n,i,i._start-i._delay),i=r;return Pn(pe,n,0),n},context:function(t,e){return t?new Zu(t,e):fe},matchMedia:function(t){return new Lx(t)},matchMediaRefresh:function(){return Wi.forEach(function(t){var e=t.conditions,n,i;for(i in e)e[i]&&(e[i]=!1,n=1);n&&t.revert()})||Mr()},addEventListener:function(t,e){var n=La[t]||(La[t]=[]);~n.indexOf(e)||n.push(e)},removeEventListener:function(t,e){var n=La[t],i=n&&n.indexOf(e);i>=0&&n.splice(i,1)},utils:{wrap:lx,wrapYoyo:cx,distribute:Ou,random:zu,snap:Fu,normalize:ox,getUnit:Ue,clamp:ix,splitColor:Hu,toArray:yn,selector:Ol,mapRange:ku,pipe:rx,unitize:ax,interpolate:hx,shuffle:Nu},install:Tu,effects:wl,ticker:Qe,updateRoot:ke.updateRoot,plugins:Ke,globalTimeline:pe,core:{PropTween:Je,globals:wu,Tween:Se,Timeline:ke,Animation:yr,getCache:mi,_removeLinkedListItem:Va,reverting:function(){return De},context:function(t){return t&&fe&&(fe.data.push(t),t._ctx=fe),fe},suppressOverwrites:function(t){return Bl=t}}};Ye("to,from,fromTo,delayedCall,set,killTweensOf",function(s){return za[s]=Se[s]});Qe.add(ke.updateRoot);Is=za.to({},{duration:0});Ix=function(t,e){for(var n=t._pt;n&&n.p!==e&&n.op!==e&&n.fp!==e;)n=n._next;return n},Dx=function(t,e){var n=t._targets,i,r,o;for(i in e)for(r=n.length;r--;)o=t._ptLookup[r][i],o&&(o=o.d)&&(o._pt&&(o=Ix(o,i)),o&&o.modifier&&o.modifier(e[i],t,n[r],i))},Pl=function(t,e){return{name:t,headless:1,rawVars:1,init:function(i,r,o){o._onInit=function(a){var l,c;if(Re(r)&&(l={},Ye(r,function(h){return l[h]=1}),r=l),e){l={};for(c in r)l[c]=e(r[c]);r=l}Dx(a,r)}}}},Ge=za.registerPlugin({name:"attr",init:function(t,e,n,i,r){var o,a,l;this.tween=n;for(o in e)l=t.getAttribute(o)||"",a=this.add(t,"setAttribute",(l||0)+"",e[o],i,r,0,0,o),a.op=o,a.b=l,this._props.push(o)},render:function(t,e){for(var n=e._pt;n;)De?n.set(n.t,n.p,n.b,n):n.r(t,n.d),n=n._next}},{name:"endArray",headless:1,init:function(t,e){for(var n=e.length;n--;)this.add(t,n,t[n]||0,e[n],0,0,0,0,0,1)}},Pl("roundProps",Fl),Pl("modifiers"),Pl("snap",Fu))||za;Se.version=ke.version=Ge.version="3.15.1";bu=1;kl()&&Os();Ux=Yt.Power0,Nx=Yt.Power1,Ox=Yt.Power2,Fx=Yt.Power3,zx=Yt.Power4,Bx=Yt.Linear,kx=Yt.Quad,Vx=Yt.Cubic,Gx=Yt.Quart,Hx=Yt.Quint,Wx=Yt.Strong,Xx=Yt.Elastic,qx=Yt.Back,Yx=Yt.SteppedEase,Jx=Yt.Bounce,Zx=Yt.Sine,$x=Yt.Expo,Kx=Yt.Circ});var $u,xi,Bs,hc,Ki,Qx,Ku,uc,jx,Qn,$i,ks,zs,Qu,fc,tv,ev,In,ac,nv,iv,sv,rv,of,lf,av,ov,lv,cv,hv,uv,me,en,fv,cf,dv,hf,uf,oc,cn,ju,Vs,lc,tf,ef,ff,df,yi,vi,nf,pv,Mi,Kn,mv,sf,gv,_v,Xa,Tr,pf,mf,rf,dc,cc,wr,qa,rc,xv,Ji,br,Zi,gf,vv,yv,af,Mv,pc,_f=jn(()=>{sc();jx=function(){return typeof window<"u"},Qn={},$i=180/Math.PI,ks=Math.PI/180,zs=Math.atan2,Qu=1e8,fc=/([A-Z])/g,tv=/(left|right|width|margin|padding|x)/i,ev=/[\s,\(]\S/,In={autoAlpha:"opacity,visibility",scale:"scaleX,scaleY",alpha:"opacity"},ac=function(t,e){return e.set(e.t,e.p,Math.round((e.s+e.c*t)*1e4)/1e4+e.u,e)},nv=function(t,e){return e.set(e.t,e.p,t===1?e.e:Math.round((e.s+e.c*t)*1e4)/1e4+e.u,e)},iv=function(t,e){return e.set(e.t,e.p,t?Math.round((e.s+e.c*t)*1e4)/1e4+e.u:e.b,e)},sv=function(t,e){return e.set(e.t,e.p,t===1?e.e:t?Math.round((e.s+e.c*t)*1e4)/1e4+e.u:e.b,e)},rv=function(t,e){var n=e.s+e.c*t;e.set(e.t,e.p,~~(n+(n<0?-.5:.5))+e.u,e)},of=function(t,e){return e.set(e.t,e.p,t?e.e:e.b,e)},lf=function(t,e){return e.set(e.t,e.p,t!==1?e.b:e.e,e)},av=function(t,e,n){return t.style[e]=n},ov=function(t,e,n){return t.style.setProperty(e,n)},lv=function(t,e,n){return t._gsap[e]=n},cv=function(t,e,n){return t._gsap.scaleX=t._gsap.scaleY=n},hv=function(t,e,n,i,r){var o=t._gsap;o.scaleX=o.scaleY=n,o.renderTransform(r,o)},uv=function(t,e,n,i,r){var o=t._gsap;o[e]=n,o.renderTransform(r,o)},me="transform",en=me+"Origin",fv=function s(t,e){var n=this,i=this.target,r=i.style,o=i._gsap;if(t in Qn&&r){if(this.tfm=this.tfm||{},t!=="transform")t=In[t]||t,~t.indexOf(",")?t.split(",").forEach(function(a){return n.tfm[a]=Kn(i,a)}):this.tfm[t]=o.x?o[t]:Kn(i,t),t===en&&(this.tfm.zOrigin=o.zOrigin);else return In.transform.split(",").forEach(function(a){return s.call(n,a,e)});if(this.props.indexOf(me)>=0)return;o.svg&&(this.svgo=i.getAttribute("data-svg-origin"),this.props.push(en,e,"")),t=me}(r||e)&&this.props.push(t,e,r[t])},cf=function(t){t.translate&&(t.removeProperty("translate"),t.removeProperty("scale"),t.removeProperty("rotate"))},dv=function(){var t=this.props,e=this.target,n=e.style,i=e._gsap,r,o;for(r=0;r<t.length;r+=3)t[r+1]?t[r+1]===2?e[t[r]](t[r+2]):e[t[r]]=t[r+2]:t[r+2]?n[t[r]]=t[r+2]:n.removeProperty(t[r].substr(0,2)==="--"?t[r]:t[r].replace(fc,"-$1").toLowerCase());if(this.tfm){for(o in this.tfm)i[o]=this.tfm[o];i.svg&&(i.renderTransform(),e.setAttribute("data-svg-origin",this.svgo||"")),r=uc(),(!r||!r.isStart)&&!n[me]&&(cf(n),i.zOrigin&&n[en]&&(n[en]+=" "+i.zOrigin+"px",i.zOrigin=0,i.renderTransform()),i.uncache=1)}},hf=function(t,e){var n={target:t,props:[],revert:dv,save:fv};return t._gsap||Ge.core.getCache(t),e&&t.style&&t.nodeType&&e.split(",").forEach(function(i){return n.save(i)}),n},oc=function(t,e){var n=xi.createElementNS?xi.createElementNS((e||"http://www.w3.org/1999/xhtml").replace(/^https/,"http"),t):xi.createElement(t);return n&&n.style?n:xi.createElement(t)},cn=function s(t,e,n){var i=getComputedStyle(t);return i[e]||i.getPropertyValue(e.replace(fc,"-$1").toLowerCase())||i.getPropertyValue(e)||!n&&s(t,Vs(e)||e,1)||""},ju="O,Moz,ms,Ms,Webkit".split(","),Vs=function(t,e,n){var i=e||Ki,r=i.style,o=5;if(t in r&&!n)return t;for(t=t.charAt(0).toUpperCase()+t.substr(1);o--&&!(ju[o]+t in r););return o<0?null:(o===3?"ms":o>=0?ju[o]:"")+t},lc=function(){jx()&&window.document&&($u=window,xi=$u.document,Bs=xi.documentElement,Ki=oc("div")||{style:{}},Qx=oc("div"),me=Vs(me),en=me+"Origin",Ki.style.cssText="border-width:0;line-height:0;position:absolute;padding:0",uf=!!Vs("perspective"),uc=Ge.core.reverting,hc=1)},tf=function(t){var e=t.ownerSVGElement,n=oc("svg",e&&e.getAttribute("xmlns")||"http://www.w3.org/2000/svg"),i=t.cloneNode(!0),r;i.style.display="block",n.appendChild(i),Bs.appendChild(n);try{r=i.getBBox()}catch{}return n.removeChild(i),Bs.removeChild(n),r},ef=function(t,e){for(var n=e.length;n--;)if(t.hasAttribute(e[n]))return t.getAttribute(e[n])},ff=function(t){var e,n;try{e=t.getBBox()}catch{e=tf(t),n=1}return e&&(e.width||e.height)||n||(e=tf(t)),e&&!e.width&&!e.x&&!e.y?{x:+ef(t,["x","cx","x1"])||0,y:+ef(t,["y","cy","y1"])||0,width:0,height:0}:e},df=function(t){return!!(t.getCTM&&(!t.parentNode||t.ownerSVGElement)&&ff(t))},yi=function(t,e){if(e){var n=t.style,i;e in Qn&&e!==en&&(e=me),n.removeProperty?(i=e.substr(0,2),(i==="ms"||e.substr(0,6)==="webkit")&&(e="-"+e),n.removeProperty(i==="--"?e:e.replace(fc,"-$1").toLowerCase())):n.removeAttribute(e)}},vi=function(t,e,n,i,r,o){var a=new Je(t._pt,e,n,0,1,o?lf:of);return t._pt=a,a.b=i,a.e=r,t._props.push(n),a},nf={deg:1,rad:1,turn:1},pv={grid:1,flex:1},Mi=function s(t,e,n,i){var r=parseFloat(n)||0,o=(n+"").trim().substr((r+"").length)||"px",a=Ki.style,l=tv.test(e),c=t.tagName.toLowerCase()==="svg",h=(c?"client":"offset")+(l?"Width":"Height"),u=100,f=i==="px",p=i==="%",_,g,m,d;if(i===o||!r||nf[i]||nf[o])return r;if(o!=="px"&&!f&&(r=s(t,e,n,"px")),d=t.getCTM&&df(t),(p||o==="%")&&(Qn[e]||~e.indexOf("adius")))return _=d?t.getBBox()[l?"width":"height"]:t[h],xe(p?r/_*u:r/100*_);if(a[l?"width":"height"]=u+(f?o:i),g=i!=="rem"&&~e.indexOf("adius")||i==="em"&&t.appendChild&&!c?t:t.parentNode,d&&(g=(t.ownerSVGElement||{}).parentNode),(!g||g===xi||!g.appendChild)&&(g=xi.body),m=g._gsap,m&&p&&m.width&&l&&m.time===Qe.time&&!m.uncache)return xe(r/m.width*u);if(p&&(e==="height"||e==="width")){var M=t.style[e];t.style[e]=u+i,_=t[h],M?t.style[e]=M:yi(t,e)}else(p||o==="%")&&!pv[cn(g,"display")]&&(a.position=cn(t,"position")),g===t&&(a.position="static"),g.appendChild(Ki),_=Ki[h],g.removeChild(Ki),a.position="absolute";return l&&p&&(m=mi(g),m.time=Qe.time,m.width=g[h]),xe(f?_*r/u:_&&r?u/_*r:0)},Kn=function(t,e,n,i){var r;return hc||lc(),e in In&&e!=="transform"&&(e=In[e],~e.indexOf(",")&&(e=e.split(",")[0])),Qn[e]&&e!=="transform"?(r=wr(t,i),r=e!=="transformOrigin"?r[e]:r.svg?r.origin:qa(cn(t,en))+" "+r.zOrigin+"px"):(r=t.style[e],(!r||r==="auto"||i||~(r+"").indexOf("calc("))&&(r=Xa[e]&&Xa[e](t,e,n)||cn(t,e)||Yl(t,e)||(e==="opacity"?1:0))),n&&!~(r+"").trim().indexOf(" ")?Mi(t,e,r,n)+n:r},mv=function(t,e,n,i){if(!n||n==="none"){var r=Vs(e,t,1),o=r&&cn(t,r,1);o&&o!==n?(e=r,n=o):e==="borderColor"&&(n=cn(t,"borderTopColor"))}var a=new Je(this._pt,t.style,e,0,1,ec),l=0,c=0,h,u,f,p,_,g,m,d,M,x,E,A;if(a.b=n,a.e=i,n+="",i+="",i.substring(0,6)==="var(--"&&(i=cn(t,i.substring(4,i.indexOf(")")))),i==="auto"&&(g=t.style[e],t.style[e]=i,i=cn(t,e)||i,g?t.style[e]=g:yi(t,e)),h=[n,i],Zl(h),n=h[0],i=h[1],f=n.match(Xi)||[],A=i.match(Xi)||[],A.length){for(;u=Xi.exec(i);)m=u[0],M=i.substring(l,u.index),_?_=(_+1)%5:(M.substr(-5)==="rgba("||M.substr(-5)==="hsla(")&&(_=1),m!==(g=f[c++]||"")&&(p=parseFloat(g)||0,E=g.substr((p+"").length),m.charAt(1)==="="&&(m=qi(p,m)+E),d=parseFloat(m),x=m.substr((d+"").length),l=Xi.lastIndex-x.length,x||(x=x||tn.units[e]||E,l===i.length&&(i+=x,a.e+=x)),E!==x&&(p=Mi(t,e,g,x)||0),a._pt={_next:a._pt,p:M||c===1?M:",",s:p,c:d-p,m:_&&_<4||e==="zIndex"?Math.round:0});a.c=l<i.length?i.substring(l,i.length):""}else a.r=e==="display"&&i==="none"?lf:of;return Gl.test(i)&&(a.e=0),this._pt=a,a},sf={top:"0%",bottom:"100%",left:"0%",right:"100%",center:"50%"},gv=function(t){var e=t.split(" "),n=e[0],i=e[1]||"50%";return(n==="top"||n==="bottom"||i==="left"||i==="right")&&(t=n,n=i,i=t),e[0]=sf[n]||n,e[1]=sf[i]||i,e.join(" ")},_v=function(t,e){if(e.tween&&e.tween._time===e.tween._dur){var n=e.t,i=n.style,r=e.u,o=n._gsap,a,l,c;if(r==="all"||r===!0)i.cssText="",l=1;else for(r=r.split(","),c=r.length;--c>-1;)a=r[c],Qn[a]&&(l=1,a=a==="transformOrigin"?en:me),yi(n,a);l&&(yi(n,me),o&&(o.svg&&n.removeAttribute("transform"),i.scale=i.rotate=i.translate="none",wr(n,1),o.uncache=1,cf(i)))}},Xa={clearProps:function(t,e,n,i,r){if(r.data!=="isFromStart"){var o=t._pt=new Je(t._pt,e,n,0,0,_v);return o.u=i,o.pr=-10,o.tween=r,t._props.push(n),1}}},Tr=[1,0,0,1,0,0],pf={},mf=function(t){return t==="matrix(1, 0, 0, 1, 0, 0)"||t==="none"||!t},rf=function(t){var e=cn(t,me);return mf(e)?Tr:e.substr(7).match(Vl).map(xe)},dc=function(t,e){var n=t._gsap||mi(t),i=t.style,r=rf(t),o,a,l,c;return n.svg&&t.getAttribute("transform")?(l=t.transform.baseVal.consolidate().matrix,r=[l.a,l.b,l.c,l.d,l.e,l.f],r.join(",")==="1,0,0,1,0,0"?Tr:r):(r===Tr&&!t.offsetParent&&t!==Bs&&!n.svg&&(l=i.display,i.display="block",o=t.parentNode,(!o||!t.offsetParent&&!t.getBoundingClientRect().width)&&(c=1,a=t.nextElementSibling,Bs.appendChild(t)),r=rf(t),l?i.display=l:yi(t,"display"),c&&(a?o.insertBefore(t,a):o?o.appendChild(t):Bs.removeChild(t))),e&&r.length>6?[r[0],r[1],r[4],r[5],r[12],r[13]]:r)},cc=function(t,e,n,i,r,o){var a=t._gsap,l=r||dc(t,!0),c=a.xOrigin||0,h=a.yOrigin||0,u=a.xOffset||0,f=a.yOffset||0,p=l[0],_=l[1],g=l[2],m=l[3],d=l[4],M=l[5],x=e.split(" "),E=parseFloat(x[0])||0,A=parseFloat(x[1])||0,C,w,N,v;n?l!==Tr&&(w=p*m-_*g)&&(N=E*(m/w)+A*(-g/w)+(g*M-m*d)/w,v=E*(-_/w)+A*(p/w)-(p*M-_*d)/w,E=N,A=v):(C=ff(t),E=C.x+(~x[0].indexOf("%")?E/100*C.width:E),A=C.y+(~(x[1]||x[0]).indexOf("%")?A/100*C.height:A)),i||i!==!1&&a.smooth?(d=E-c,M=A-h,a.xOffset=u+(d*p+M*g)-d,a.yOffset=f+(d*_+M*m)-M):a.xOffset=a.yOffset=0,a.xOrigin=E,a.yOrigin=A,a.smooth=!!i,a.origin=e,a.originIsAbsolute=!!n,t.style[en]="0px 0px",o&&(vi(o,a,"xOrigin",c,E),vi(o,a,"yOrigin",h,A),vi(o,a,"xOffset",u,a.xOffset),vi(o,a,"yOffset",f,a.yOffset)),t.setAttribute("data-svg-origin",E+" "+A)},wr=function(t,e){var n=t._gsap||new $l(t);if("x"in n&&!e&&!n.uncache)return n;var i=t.style,r=n.scaleX<0,o="px",a="deg",l=getComputedStyle(t),c=cn(t,en)||"0",h,u,f,p,_,g,m,d,M,x,E,A,C,w,N,v,b,z,W,K,P,B,G,H,q,Y,Z,Q,ft,X,J,lt;return h=u=f=g=m=d=M=x=E=0,p=_=1,n.svg=!!(t.getCTM&&df(t)),l.translate&&((l.translate!=="none"||l.scale!=="none"||l.rotate!=="none")&&(i[me]=(l.translate!=="none"?"translate3d("+(l.translate+" 0 0").split(" ").slice(0,3).join(", ")+") ":"")+(l.rotate!=="none"?"rotate("+l.rotate+") ":"")+(l.scale!=="none"?"scale("+l.scale.split(" ").join(",")+") ":"")+(l[me]!=="none"?l[me]:"")),i.scale=i.rotate=i.translate="none"),w=dc(t,n.svg),n.svg&&(n.uncache?(q=t.getBBox(),c=n.xOrigin-q.x+"px "+(n.yOrigin-q.y)+"px",H=""):H=!e&&t.getAttribute("data-svg-origin"),cc(t,H||c,!!H||n.originIsAbsolute,n.smooth!==!1,w)),A=n.xOrigin||0,C=n.yOrigin||0,w!==Tr&&(z=w[0],W=w[1],K=w[2],P=w[3],h=B=w[4],u=G=w[5],w.length===6?(p=Math.sqrt(z*z+W*W),_=Math.sqrt(P*P+K*K),g=z||W?zs(W,z)*$i:0,M=K||P?zs(K,P)*$i+g:0,M&&(_*=Math.abs(Math.cos(M*ks))),n.svg&&(h-=A-(A*z+C*K),u-=C-(A*W+C*P))):(lt=w[6],X=w[7],Z=w[8],Q=w[9],ft=w[10],J=w[11],h=w[12],u=w[13],f=w[14],N=zs(lt,ft),m=N*$i,N&&(v=Math.cos(-N),b=Math.sin(-N),H=B*v+Z*b,q=G*v+Q*b,Y=lt*v+ft*b,Z=B*-b+Z*v,Q=G*-b+Q*v,ft=lt*-b+ft*v,J=X*-b+J*v,B=H,G=q,lt=Y),N=zs(-K,ft),d=N*$i,N&&(v=Math.cos(-N),b=Math.sin(-N),H=z*v-Z*b,q=W*v-Q*b,Y=K*v-ft*b,J=P*b+J*v,z=H,W=q,K=Y),N=zs(W,z),g=N*$i,N&&(v=Math.cos(N),b=Math.sin(N),H=z*v+W*b,q=B*v+G*b,W=W*v-z*b,G=G*v-B*b,z=H,B=q),m&&Math.abs(m)+Math.abs(g)>359.9&&(m=g=0,d=180-d),p=xe(Math.sqrt(z*z+W*W+K*K)),_=xe(Math.sqrt(G*G+lt*lt)),N=zs(B,G),M=Math.abs(N)>2e-4?N*$i:0,E=J?1/(J<0?-J:J):0),n.svg&&(H=t.getAttribute("transform"),n.forceCSS=t.setAttribute("transform","")||!mf(cn(t,me)),H&&t.setAttribute("transform",H))),Math.abs(M)>90&&Math.abs(M)<270&&(r?(p*=-1,M+=g<=0?180:-180,g+=g<=0?180:-180):(_*=-1,M+=M<=0?180:-180)),e=e||n.uncache,n.x=h-((n.xPercent=h&&(!e&&n.xPercent||(Math.round(t.offsetWidth/2)===Math.round(-h)?-50:0)))?t.offsetWidth*n.xPercent/100:0)+o,n.y=u-((n.yPercent=u&&(!e&&n.yPercent||(Math.round(t.offsetHeight/2)===Math.round(-u)?-50:0)))?t.offsetHeight*n.yPercent/100:0)+o,n.z=f+o,n.scaleX=xe(p),n.scaleY=xe(_),n.rotation=xe(g)+a,n.rotationX=xe(m)+a,n.rotationY=xe(d)+a,n.skewX=M+a,n.skewY=x+a,n.transformPerspective=E+o,(n.zOrigin=parseFloat(c.split(" ")[2])||!e&&n.zOrigin||0)&&(i[en]=qa(c)),n.xOffset=n.yOffset=0,n.force3D=tn.force3D,n.renderTransform=n.svg?vv:uf?gf:xv,n.uncache=0,n},qa=function(t){return(t=t.split(" "))[0]+" "+t[1]},rc=function(t,e,n){var i=Ue(e);return xe(parseFloat(e)+parseFloat(Mi(t,"x",n+"px",i)))+i},xv=function(t,e){e.z="0px",e.rotationY=e.rotationX="0deg",e.force3D=0,gf(t,e)},Ji="0deg",br="0px",Zi=") ",gf=function(t,e){var n=e||this,i=n.xPercent,r=n.yPercent,o=n.x,a=n.y,l=n.z,c=n.rotation,h=n.rotationY,u=n.rotationX,f=n.skewX,p=n.skewY,_=n.scaleX,g=n.scaleY,m=n.transformPerspective,d=n.force3D,M=n.target,x=n.zOrigin,E="",A=d==="auto"&&t&&t!==1||d===!0;if(x&&(u!==Ji||h!==Ji)){var C=parseFloat(h)*ks,w=Math.sin(C),N=Math.cos(C),v;C=parseFloat(u)*ks,v=Math.cos(C),o=rc(M,o,w*v*-x),a=rc(M,a,-Math.sin(C)*-x),l=rc(M,l,N*v*-x+x)}m!==br&&(E+="perspective("+m+Zi),(i||r)&&(E+="translate("+i+"%, "+r+"%) "),(A||o!==br||a!==br||l!==br)&&(E+=l!==br||A?"translate3d("+o+", "+a+", "+l+") ":"translate("+o+", "+a+Zi),c!==Ji&&(E+="rotate("+c+Zi),h!==Ji&&(E+="rotateY("+h+Zi),u!==Ji&&(E+="rotateX("+u+Zi),(f!==Ji||p!==Ji)&&(E+="skew("+f+", "+p+Zi),(_!==1||g!==1)&&(E+="scale("+_+", "+g+Zi),M.style[me]=E||"translate(0, 0)"},vv=function(t,e){var n=e||this,i=n.xPercent,r=n.yPercent,o=n.x,a=n.y,l=n.rotation,c=n.skewX,h=n.skewY,u=n.scaleX,f=n.scaleY,p=n.target,_=n.xOrigin,g=n.yOrigin,m=n.xOffset,d=n.yOffset,M=n.forceCSS,x=parseFloat(o),E=parseFloat(a),A,C,w,N,v;l=parseFloat(l),c=parseFloat(c),h=parseFloat(h),h&&(h=parseFloat(h),c+=h,l+=h),l||c?(l*=ks,c*=ks,A=Math.cos(l)*u,C=Math.sin(l)*u,w=Math.sin(l-c)*-f,N=Math.cos(l-c)*f,c&&(h*=ks,v=Math.tan(c-h),v=Math.sqrt(1+v*v),w*=v,N*=v,h&&(v=Math.tan(h),v=Math.sqrt(1+v*v),A*=v,C*=v)),A=xe(A),C=xe(C),w=xe(w),N=xe(N)):(A=u,N=f,C=w=0),(x&&!~(o+"").indexOf("px")||E&&!~(a+"").indexOf("px"))&&(x=Mi(p,"x",o,"px"),E=Mi(p,"y",a,"px")),(_||g||m||d)&&(x=xe(x+_-(_*A+g*w)+m),E=xe(E+g-(_*C+g*N)+d)),(i||r)&&(v=p.getBBox(),x=xe(x+i/100*v.width),E=xe(E+r/100*v.height)),v="matrix("+A+","+C+","+w+","+N+","+x+","+E+")",p.setAttribute("transform",v),M&&(p.style[me]=v)},yv=function(t,e,n,i,r){var o=360,a=Re(r),l=parseFloat(r)*(a&&~r.indexOf("rad")?$i:1),c=l-i,h=i+c+"deg",u,f;return a&&(u=r.split("_")[1],u==="short"&&(c%=o,c!==c%(o/2)&&(c+=c<0?o:-o)),u==="cw"&&c<0?c=(c+o*Qu)%o-~~(c/o)*o:u==="ccw"&&c>0&&(c=(c-o*Qu)%o-~~(c/o)*o)),t._pt=f=new Je(t._pt,e,n,i,c,nv),f.e=h,f.u="deg",t._props.push(n),f},af=function(t,e){for(var n in e)t[n]=e[n];return t},Mv=function(t,e,n){var i=af({},n._gsap),r="perspective,force3D,transformOrigin,svgOrigin",o=n.style,a,l,c,h,u,f,p,_;i.svg?(c=n.getAttribute("transform"),n.setAttribute("transform",""),o[me]=e,a=wr(n,1),yi(n,me),n.setAttribute("transform",c)):(c=getComputedStyle(n)[me],o[me]=e,a=wr(n,1),o[me]=c);for(l in Qn)c=i[l],h=a[l],c!==h&&r.indexOf(l)<0&&(p=Ue(c),_=Ue(h),u=p!==_?Mi(n,l,c,_):parseFloat(c),f=parseFloat(h),t._pt=new Je(t._pt,a,l,u,f-u,ac),t._pt.u=_||0,t._props.push(l));af(a,i)};Ye("padding,margin,Width,Radius",function(s,t){var e="Top",n="Right",i="Bottom",r="Left",o=(t<3?[e,n,i,r]:[e+r,e+n,i+n,i+r]).map(function(a){return t<2?s+a:"border"+a+s});Xa[t>1?"border"+s:s]=function(a,l,c,h,u){var f,p;if(arguments.length<4)return f=o.map(function(_){return Kn(a,_,c)}),p=f.join(" "),p.split(f[0]).length===5?f[0]:p;f=(h+"").split(" "),p={},o.forEach(function(_,g){return p[_]=f[g]=f[g]||f[(g-1)/2|0]}),a.init(l,p,u)}});pc={name:"css",register:lc,targetTest:function(t){return t.style&&t.nodeType},init:function(t,e,n,i,r){var o=this._props,a=t.style,l=n.vars.startAt,c,h,u,f,p,_,g,m,d,M,x,E,A,C,w,N,v;hc||lc(),this.styles=this.styles||hf(t),N=this.styles.props,this.tween=n;for(g in e)if(g!=="autoRound"&&(h=e[g],!(Ke[g]&&Ql(g,e,n,i,t,r)))){if(p=typeof h,_=Xa[g],p==="function"&&(h=h.call(n,i,t,r),p=typeof h),p==="string"&&~h.indexOf("random(")&&(h=Fs(h)),_)_(this,t,g,h,n)&&(w=1);else if(g.substr(0,2)==="--")c=(getComputedStyle(t).getPropertyValue(g)+"").trim(),h+="",Zn.lastIndex=0,Zn.test(c)||(m=Ue(c),d=Ue(h),d?m!==d&&(c=Mi(t,g,c,d)+d):m&&(h+=m)),this.add(a,"setProperty",c,h,i,r,0,0,g),o.push(g),N.push(g,0,a[g]);else if(p!=="undefined"){if(l&&g in l?(c=typeof l[g]=="function"?l[g].call(n,i,t,r):l[g],Re(c)&&~c.indexOf("random(")&&(c=Fs(c)),Ue(c+"")||c==="auto"||(c+=tn.units[g]||Ue(Kn(t,g))||""),(c+"").charAt(1)==="="&&(c=Kn(t,g))):c=Kn(t,g),f=parseFloat(c),M=p==="string"&&h.charAt(1)==="="&&h.substr(0,2),M&&(h=h.substr(2)),u=parseFloat(h),g in In&&(g==="autoAlpha"&&(f===1&&Kn(t,"visibility")==="hidden"&&u&&(f=0),N.push("visibility",0,a.visibility),vi(this,a,"visibility",f?"inherit":"hidden",u?"inherit":"hidden",!u)),g!=="scale"&&g!=="transform"&&(g=In[g],~g.indexOf(",")&&(g=g.split(",")[0]))),x=g in Qn,x){if(this.styles.save(g),v=h,p==="string"&&h.substring(0,6)==="var(--"){if(h=cn(t,h.substring(4,h.indexOf(")"))),h.substring(0,5)==="calc("){var b=t.style.perspective;t.style.perspective=h,h=cn(t,"perspective"),b?t.style.perspective=b:yi(t,"perspective")}u=parseFloat(h)}if(E||(A=t._gsap,A.renderTransform&&!e.parseTransform||wr(t,e.parseTransform),C=e.smoothOrigin!==!1&&A.smooth,E=this._pt=new Je(this._pt,a,me,0,1,A.renderTransform,A,0,-1),E.dep=1),g==="scale")this._pt=new Je(this._pt,A,"scaleY",A.scaleY,(M?qi(A.scaleY,M+u):u)-A.scaleY||0,ac),this._pt.u=0,o.push("scaleY",g),g+="X";else if(g==="transformOrigin"){N.push(en,0,a[en]),h=gv(h),A.svg?cc(t,h,0,C,0,this):(d=parseFloat(h.split(" ")[2])||0,d!==A.zOrigin&&vi(this,A,"zOrigin",A.zOrigin,d),vi(this,a,g,qa(c),qa(h)));continue}else if(g==="svgOrigin"){cc(t,h,1,C,0,this);continue}else if(g in pf){yv(this,A,g,f,M?qi(f,M+h):h);continue}else if(g==="smoothOrigin"){vi(this,A,"smooth",A.smooth,h);continue}else if(g==="force3D"){A[g]=h;continue}else if(g==="transform"){Mv(this,h,t);continue}}else g in a||(g=Vs(g)||g);if(x||(u||u===0)&&(f||f===0)&&!ev.test(h)&&g in a)m=(c+"").substr((f+"").length),u||(u=0),d=Ue(h)||(g in tn.units?tn.units[g]:m),m!==d&&(f=Mi(t,g,c,d)),this._pt=new Je(this._pt,x?A:a,g,f,(M?qi(f,M+u):u)-f,!x&&(d==="px"||g==="zIndex")&&e.autoRound!==!1?rv:ac),this._pt.u=d||0,x&&v!==h?(this._pt.b=c,this._pt.e=v,this._pt.r=sv):m!==d&&d!=="%"&&(this._pt.b=c,this._pt.r=iv);else if(g in a)mv.call(this,t,g,c,M?M+h:h);else if(g in t)this.add(t,g,c||t[g],M?M+h:h,i,r);else if(g!=="parseTransform"){ka(g,h);continue}x||(g in a?N.push(g,0,a[g]):typeof t[g]=="function"?N.push(g,2,t[g]()):N.push(g,1,c||t[g])),o.push(g)}}w&&ic(this)},render:function(t,e){if(e.tween._time||!uc())for(var n=e._pt;n;)n.r(t,n.d),n=n._next;else e.styles.revert()},get:Kn,aliases:In,getSetter:function(t,e,n){var i=In[e];return i&&i.indexOf(",")<0&&(e=i),e in Qn&&e!==en&&(t._gsap.x||Kn(t,"x"))?n&&Ku===n?e==="scale"?cv:lv:(Ku=n||{})&&(e==="scale"?hv:uv):t.style&&!Ba(t.style[e])?av:~e.indexOf("-")?ov:Wa(t,e)},core:{_removeProperty:yi,_getMatrix:dc}};Ge.utils.checkPrefix=Vs;Ge.core.getStyleSaver=hf;(function(s,t,e,n){var i=Ye(s+","+t+","+e,function(r){Qn[r]=1});Ye(t,function(r){tn.units[r]="deg",pf[r]=1}),In[i[13]]=s+","+t,Ye(n,function(r){var o=r.split(":");In[o[1]]=i[o[0]]})})("x,y,z,scale,scaleX,scaleY,xPercent,yPercent","rotation,rotationX,rotationY,skewX,skewY","transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective","0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");Ye("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective",function(s){tn.units[s]="px"});Ge.registerPlugin(pc)});var Ya,Fv,xf=jn(()=>{sc();_f();Ya=Ge.registerPlugin(pc)||Ge,Fv=Ya.core.Tween});var yf,vf=jn(()=>{yf="data:image/png;base64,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"});var Mf=jn(()=>{});var bv=bf(()=>{Ea();hu();uu();xf();vf();Mf();(async()=>{let s=window.ELORA_SLIDES,t=s.main.length,e=[...s.main,...s.extra],n={...s.closing,logo:yf},i=(O,$,rt)=>new U(O,$,rt),r=Ta.clamp,o=(O,$,rt)=>(rt=r((rt-O)/($-O),0,1),rt*rt*(3-2*rt)),a=Ta.lerp,l=new ar({antialias:!0,powerPreference:"high-performance"});l.setPixelRatio(Math.min(devicePixelRatio,1.5)),l.shadowMap.enabled=!0,l.shadowMap.type=ml,l.toneMapping=gl,l.toneMappingExposure=1.02,document.body.prepend(l.domElement);let c=new Es,h=15392723;c.background=new Ht(h),c.fog=new ma(h,13,30);let u=new ws(l);c.environment=u.fromScene(new Aa,.05).texture;let f=new ze(30,16/9,.1,80);c.add(new xa(16774374,13280914,.38));let p=new Ma(16770764,3);p.position.set(-4.5,7.5,5),p.castShadow=!0,p.shadow.mapSize.set(2048,2048),p.shadow.radius=7,p.shadow.bias=-4e-4,p.shadow.normalBias=.02,Object.assign(p.shadow.camera,{left:-6,right:6,top:6,bottom:-5,far:22}),c.add(p);function _(O,$,rt,at){let ht=document.createElement("canvas");ht.width=O,ht.height=$,rt(ht.getContext("2d"),O,$);let y=new ga(ht);return y.wrapS=y.wrapT=tr,y.anisotropy=8,at&&(y.colorSpace=Ee),y}let g=_(512,512,(O,$,rt)=>{let at=O.createImageData($,rt),ht=7;for(let y=0;y<at.data.length;y+=4){ht=ht*16807%2147483647;let L=112+ht%32;at.data[y]=at.data[y+1]=at.data[y+2]=L,at.data[y+3]=255}O.putImageData(at,0,0),O.globalAlpha=.5,O.drawImage(O.canvas,0,0,$/2,rt/2,0,0,$,rt)});g.repeat.set(2.5,1.5);let m=new rn({color:15721428,roughness:.82,bumpMap:g,bumpScale:.9,envMapIntensity:.55}),d=new rn({color:14267048,roughness:.75,bumpMap:g,bumpScale:.8,envMapIntensity:.5}),M=new rn({color:16512750,roughness:.9,side:dn,bumpMap:g,bumpScale:.4,envMapIntensity:.6}),x=_(64,64,(O,$,rt)=>{O.fillStyle="#808080",O.fillRect(0,0,$,rt);for(let at=0;at<rt;at+=2)O.fillStyle=at%4?"#8c8c8c":"#747474",O.fillRect(0,at,$,1)});x.repeat.set(1,14);let E=new _a({color:11565682,roughness:.47,sheen:.5,sheenColor:new Ht(15250342),sheenRoughness:.4,side:dn,envMapIntensity:.62,specularIntensity:.6,emissive:5910314,emissiveIntensity:.22,bumpMap:x,bumpScale:.35}),A=new rn({color:13017186,metalness:1,roughness:.32}),C=O=>(O.castShadow=O.receiveShadow=!0,O),w=new Jt(new Yn(90,90),new rn({color:15128777,roughness:.62,envMapIntensity:.5}));w.rotation.x=-Math.PI/2,w.receiveShadow=!0,c.add(w);let N=new Jt(new Yn(5.6,4.2),new fi({transparent:!0,depthWrite:!1,color:4861734,alphaMap:_(256,192,(O,$,rt)=>{O.fillStyle="#000",O.fillRect(0,0,$,rt),O.filter="blur(15px)",O.fillStyle="#8a8a8a",O.fillRect(44,42,$-88,rt-84)})}));N.rotation.x=-Math.PI/2,N.position.y=.004,c.add(N);let v=3.6,b=1.2,z=2.3,W=.05,K=new Vn;c.add(K);let P=(O,$,rt,at,ht,y,L)=>{let I=C(new Jt(new Ls(O,$,rt,3,.014),L));return I.position.set(at,ht,y),K.add(I),I};P(v,b,W,0,b/2,z/2-W/2,m),P(v,b,W,0,b/2,-z/2+W/2,m),P(W,b,z-W*2,-v/2+W/2,b/2,0,m),P(W,b,z-W*2,v/2-W/2,b/2,0,m),P(v-.12,b-.03,.012,0,b/2,z/2-W-.006,d),P(v-.12,b-.03,.012,0,b/2,-z/2+W+.006,d),P(.012,b-.03,z-.12,-v/2+W+.006,b/2,0,d),P(.012,b-.03,z-.12,v/2-W-.006,b/2,0,d);let B=.66;P(v-.12,.03,z-.12,0,B-.02,0,d);let G=new Vn,H=.44,q=v+.09,Y=z+.09,Z=.04;c.add(G);let Q=(O,$,rt,at,ht,y,L=m)=>{let I=C(new Jt(new Ls(O,$,rt,4,.018),L));I.position.set(at,ht,y),G.add(I)};Q(q,Z,Y,0,H-Z/2,0),Q(q,H,Z,0,H/2,Y/2-Z/2),Q(q,H,Z,0,H/2,-Y/2+Z/2),Q(Z,H,Y-.06,-q/2+Z/2,H/2,0),Q(Z,H,Y-.06,q/2-Z/2,H/2,0);for(let O of[1,-1])Q(q+.006,.012,.012,0,.012,O*Y/2,A),Q(.012,.012,Y,O*q/2,.012,0,A);let ft=new Jt(new Yn(q-.1,Y-.1),d);ft.rotation.x=Math.PI/2,ft.position.y=H-Z-.002,G.add(ft);let X=b+.03-H+0,J=new Image;J.src=n.logo,await J.decode();{let O=document.createElement("canvas");O.width=J.width,O.height=J.height;let $=O.getContext("2d");$.drawImage(J,0,0);let rt=$.getImageData(0,0,O.width,O.height);for(let at=0;at<rt.data.length;at+=4)rt.data[at+3]=Math.min(255,255-rt.data[at+1]),rt.data[at]=112,rt.data[at+1]=11,rt.data[at+2]=18;$.putImageData(rt,0,0),n.clear=O.toDataURL()}let lt=_(1100,570,(O,$,rt)=>{O.fillStyle="#fff",O.fillRect(0,0,$,rt),O.filter="blur(1.6px)",O.drawImage(J,0,0,$,rt),O.filter="none";let at=O.getImageData(0,0,$,rt);for(let ht=0;ht<at.data.length;ht+=4){let y=at.data[ht+1];at.data[ht]=at.data[ht+1]=at.data[ht+2]=255-y}O.putImageData(at,0,0)}),St=new Jt(new Yn(1.42,.736),new rn({color:14270884,roughness:.5,metalness:.25,bumpMap:lt,bumpScale:9,alphaMap:lt,transparent:!0,polygonOffset:!0,polygonOffsetFactor:-2}));St.position.set(.62,.4,z/2+.003),St.receiveShadow=!0,c.add(St);let vt=-.72,Lt=X+H+.008;function Ft(O){let $=[],rt=O.x?q/2-O.x*vt:Y/2,at=i(vt,Lt,0),ht=(I,F)=>i(at.x+O.x*I,F,at.z+O.z*I);for(let I=0;I<=12;I++)$.push(ht((rt-.02)*I/12,Lt));$.push(ht(rt+.012,Lt-.02));for(let I=1;I<=9;I++)$.push(ht(rt+.016,Lt-.02-(Lt-.16)*I/9));$.push(ht(rt+.05,.05),ht(rt+.16,.014));let y=i(-O.z,0,O.x);for(let I=1;I<=16;I++){let F=I*.26,D=ht(rt+.16+F,.014+.012*Math.sin(F*2.6)**2);D.addScaledVector(y,.2*Math.sin(F*1.25)*F*.5),$.push(D)}let L=new or($,!1,"centripetal");return L.arcLengthDivisions=600,{c:L,len:L.getLength(),hold:rt+Lt,e:rt}}function It(O,$){let rt=new Wn,at=15;rt.setAttribute("position",new $e(new Float32Array((O+1)*at*3),3));let ht=[],y=[];for(let F=0;F<=O;F++)for(let D=0;D<at;D++)if(ht.push(D/(at-1),F/O*6),F<O&&D<at-1){let st=F*at+D;y.push(st,st+at,st+1,st+1,st+at,st+at+1)}rt.setAttribute("uv",new En(ht,2)),rt.setIndex(y);let L=C(new Jt(rt,E));L.frustumCulled=!1,c.add(L);let I=i();return L.shape=(F,D,st=()=>$,pt=()=>0)=>{let xt=rt.attributes.position;for(let yt=0;yt<=O;yt++){let Rt=yt/O,Pt=F(Rt),Ut=D(Rt),ee=st(Rt),Te=pt(Rt);Te&&I.copy(F(Math.min(1,Rt+.01))).sub(F(Math.max(0,Rt-.01))).cross(Ut).normalize();for(let se=0;se<at;se++){let we=se/(at-1)-.5,te=Te*(Math.cos(we*Math.PI*5)*.6-Math.cos(we*Math.PI)*.9);xt.setXYZ(yt*at+se,Pt.x+Ut.x*we*ee+I.x*te,Pt.y+Ut.y*we*ee+I.y*te,Pt.z+Ut.z*we*ee+I.z*te)}}xt.needsUpdate=!0,rt.computeVertexNormals()},L}let qt=[i(0,0,1),i(1,0,0),i(0,0,-1),i(-1,0,0)].map(O=>({d:O,p:Ft(O),m:It(90,.27)})),k=[[1,1,.3],[-1,1,.3],[1,.74,-.42],[-1,.74,-.42]].map(([O,$,rt])=>({s:O,k:$,yaw:rt,m:It(64,.3)})),Ie=[1,-1].map(O=>({s:O,m:It(50,.2)})),wt=C(new Jt(new Ls(.2,.17,.27,6,.08),E));c.add(wt);let gt={bow:1,slide:0,lid:0,cam:0,end:0};function Mt(){let O=gt.bow,$=gt.slide;for(let{d:at,p:ht,m:y}of qt){let L=$*(ht.hold+.25),I=i(-at.z,0,at.x);y.shape(F=>ht.c.getPointAt(r((L+F*ht.hold)/ht.len,0,1)),()=>I)}for(let{s:at,k:ht,yaw:y,m:L}of k){L.visible=wt.visible=O>.03;let I=.86*ht*O+.02,F=ht<1?.22*O:0;L.shape(D=>{let st=D*Math.PI*2,pt=I*(1-Math.cos(st))/2,xt=.08+I*(.3*Math.sin(st)+(.24+F*1.6)*(1-Math.cos(st))/2);return i(vt+at*pt*.92,Lt+Math.max(.02,xt),pt*y)},D=>i(-y*at,.1,.95).normalize(),D=>.1+.36*ht*Math.sin(Math.PI*D)**.8*(.4+.6*O),D=>.03*O*(1-Math.sin(Math.PI*D)*.75))}wt.position.set(vt,Lt+.085,0),wt.scale.setScalar(.25+.75*O);let rt=qt[0].p;for(let{s:at,m:ht}of Ie){let y=.98+.7*(1-O),L=$*(rt.hold+.4);ht.shape(I=>{let F=L+I*y,D=rt.c.getPointAt(r(F/rt.len,0,1));return D.x+=at*(.05+.42*Math.min(1,F/1.1)),F<rt.e?D.y+=.02+.06*Math.sin(Math.min(1,I*1.2)*Math.PI)*(1-$):D.y>.1?D.z+=.012:D.y+=.012,D},()=>i(1,0,-.36*at).normalize(),I=>.12+.13*Math.min(1,I*3),I=>.022*(1-$)*Math.max(0,1-I*1.6))}}let oe=new or([i(0,X,0),i(0,X+.9,0),i(0,X+1.35,-1.3),i(0,1.35,-2.75),i(0,.99,-2.42)]),Et=[[i(1.5,3.35,9.6),i(-.02,.72,0)],[i(0,4.25,8.9),i(0,2.12,0)],[i(0,3.5,12.2),i(0,1.75,0)]],T=i(),S=i();function V(){G.position.copy(oe.getPoint(gt.lid)),G.rotation.x=-1.24*o(.3,1,gt.lid);let O=gt.cam;T.lerpVectors(Et[0][0],Et[1][0],O),S.lerpVectors(Et[0][1],Et[1][1],O),gt.end&&(T.lerpVectors(Et[1][0],Et[2][0],gt.end),S.lerpVectors(Et[1][1],Et[2][1],gt.end)),f.position.copy(T),f.lookAt(S),f.updateMatrixWorld()}let it=3.2,j=1.8,tt=e.map((O,$)=>{let rt=new Yn(it,j,20,12),at=C(new Jt(rt,M));c.add(at);let ht=document.createElement("section");return ht.className="sheet",ht.innerHTML=O.html,$>=t&&(ht.dataset.extra=""),ht.setAttribute("aria-label",O.name),document.body.append(ht),{m:at,el:ht,u:0,sink:1,rest:rt.attributes.position.array.slice(),yaw:($*37%7-3)*.006}}),bt=new gn().setFromEuler(new zi(-Math.PI/2,0,0)),dt=new gn,_t=i();function Dt(){let O=new gn,$=new ge().lookAt(Et[1][0],Et[1][1],i(0,1,0));O.setFromRotationMatrix($);let rt=Math.tan(Ta.degToRad(f.fov/2)),at=.81,ht=Math.max(it/(at*2*rt*f.aspect),j/(at*2*rt));return _t.set(0,rt*ht*(1-.045)-j/2,-ht).applyQuaternion(O).add(Et[1][0]),O}function Vt(){let O=Dt();tt.forEach(($,rt)=>{let{u:at,m:ht}=$,y=B+.03+rt*.026-$.sink*(rt?.1:.09);ht.visible=at>0||$.sink<1;let L=o(0,.42,at),I=o(.3,1,at);ht.position.set(0,a(y,2.25,L),0).lerp(_t,I),dt.setFromEuler(new zi(-Math.PI/2,0,$.yaw*(1-L))),ht.quaternion.slerpQuaternions(dt,O,o(.34,.96,at));let st=.2*Math.sin(Math.PI*r(at,0,1))**2,pt=ht.geometry.attributes.position;for(let yt=0;yt<pt.count;yt++){let Rt=$.rest[yt*3],Pt=$.rest[yt*3+1];pt.setZ(yt,-st*(Rt/it*2)**2*.8-st*.35*(Pt/j*2)**2)}pt.needsUpdate=!0,(st>0||$.b)&&ht.geometry.computeVertexNormals(),$.b=st>0;let xt=o(.52,.82,at);$.el.style.visibility=xt>0?"visible":"hidden",$.el.style.opacity=xt,xt>0&&et($)})}function et(O){let $=innerWidth,rt=innerHeight;O.m.updateMatrixWorld();let at=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([Ot,Hs])=>{let le=i(Ot*it/2,Hs*j/2,0).applyMatrix4(O.m.matrixWorld).project(f);return[(le.x+1)/2*$,(1-le.y)/2*rt]});if(O.u>.9995){let Ot=(at[1][0]-at[0][0])/1280;O.el.style.transform=`translate(${Math.round(at[0][0])}px,${Math.round(at[0][1])}px) scale(${Ot})`;return}let[[ht,y],[L,I],[F,D],[st,pt]]=at,xt=L-F,yt=st-F,Rt=ht-L+F-st,Pt=I-D,Ut=pt-D,ee=y-I+D-pt,Te=xt*Ut-yt*Pt,se=(Rt*Ut-yt*ee)/Te,we=(xt*ee-Rt*Pt)/Te,te=[(L-ht+se*L)/1280,(I-y+se*I)/1280,0,se/1280,(st-ht+we*st)/720,(pt-y+we*pt)/720,0,we/720,0,0,1,0,ht,y,0,1];O.el.style.transform=`matrix3d(${te.map(Ot=>+Ot.toFixed(9)).join()})`}let $t=!0,zt=()=>{$t=!0};Ya.ticker.add(()=>{$t&&($t=!1,V(),Mt(),Vt(),l.render(c,f))});function Nt(){let O=innerWidth/innerHeight;l.setSize(innerWidth,innerHeight),f.aspect=O,f.fov=O<1.6?30*1.6/O:30,f.updateProjectionMatrix(),zt()}addEventListener("resize",Nt);let Tt=O=>{let $=document.createElement("div");$.innerHTML=O;let rt=$.firstElementChild;return document.body.append(rt),rt},mt=O=>`<svg viewBox="0 0 24 24"><path d="${O}"/></svg>`,Bt=Tt('<div class="open"><button id="start" disabled>Loading</button></div>'),Kt=Tt(`<div class="end"><img src="${n.clear}" alt="Élora"><h2>${n.title}</h2><p>${n.text}</p></div>`),ae=Tt('<div class="prog off"><div class="bar"><i></i></div><span></span></div>'),Gt=Tt(`<div class="ui off"><button data-a="notes" title="Speaker notes (N)" aria-label="Speaker notes">${mt("M6 4h12v16H6zM9 9h6M9 13h6")}</button><button data-a="restart" title="Restart (Home)" aria-label="Restart">${mt("M4 12a8 8 0 1 0 2.6-5.9M4 4v4h4")}</button><button data-a="skip" title="Skip animation (S)" aria-label="Skip animation">${mt("M5 5l8 7-8 7zM18 5v14")}</button><button data-a="full" title="Fullscreen (F)" aria-label="Fullscreen">${mt("M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5")}</button><button data-a="prev" title="Previous" aria-label="Previous">${mt("M15 5l-7 7 7 7")}</button><button data-a="next" title="Next" aria-label="Next">${mt("M9 5l7 7-7 7")}</button></div>`),nt=-1,R=null,ct=e.length>t?e.length+1:t,ot=O=>O===t||O===ct,At=O=>O<t?O:O-1,Ct=matchMedia("(prefers-reduced-motion: reduce)").matches,Qt=(O,$,rt)=>O.to(tt[$],{sink:0,duration:.35,ease:"none"},rt).to(tt[$],{u:1,duration:2.1,ease:"power2.inOut"},rt),jt=(O,$,rt,at)=>{O.to(tt[$],{u:0,duration:1.9,ease:"power2.inOut"},rt),at&&O.to(tt[$],{sink:1,duration:.3},rt+1.9)},ve=(O,$,rt)=>{O.to(gt,{lid:0,duration:2.1,ease:"power2.inOut"},$).to(gt,{slide:0,duration:1.7,ease:"power2.inOut"},$+1.8).to(gt,{bow:1,duration:1.4,ease:"power2.out"},$+3.3),O.to(gt,rt?{end:1,duration:3.6,ease:"power1.inOut"}:{end:0,cam:0,duration:2.4,ease:"power2.inOut"},$+.7)};function ye(O){if(R&&R.isActive()&&R.progress(1),O=r(O,-1,ct),O===nt)return;let $=R=Ya.timeline({onUpdate:zt,onComplete:zt}),rt=nt;nt=O;let at=rt>=0&&!ot(rt)?At(rt):-1,ht=O>=0&&!ot(O)?At(O):-1;ht>=0&&rt===-1?($.to(gt,{bow:0,duration:1.3,ease:"power2.inOut"},0).to(gt,{slide:1,duration:1.7,ease:"power2.inOut"},.95).to(gt,{lid:1,duration:2.1,ease:"power2.inOut"},2.2).to(gt,{cam:1,duration:2.4,ease:"power2.inOut"},2.3),Qt($,ht,3.7)):ht>=0&&at<0?($.to(gt,{bow:0,duration:.7},0).to(gt,{slide:1,duration:1},.5).to(gt,{lid:1,end:0,duration:1.7,ease:"power2.inOut"},1.1),Qt($,ht,2.2)):ht>=0?(jt($,at,0,ht<at),Qt($,ht,1.55)):O===-1?(tt.forEach((y,L)=>{(y.u>0||y.sink<1)&&jt($,L,0,!0)}),ot(rt)?$.to(gt,{end:0,cam:0,duration:2.2,ease:"power2.inOut"},0):ve($,1.5,!1)):(jt($,at,0),ve($,1.7,!0)),$.to(Kt,{autoAlpha:ot(O)?1:0,duration:ot(O)?1.4:.4},ot(O)?5.6:0),Bt.classList.toggle("off",O!==-1),Gt.classList.toggle("off",O===-1),ae.classList.toggle("off",ht<0),ae.querySelector("i").style.transform="scaleX("+(ht<0?0:ht<t?(ht+1)/t:1)+")",ae.querySelector("span").textContent=ht<0?"":ht<t?`${ht+1} / ${t}`:"Extra "+(ht-t+1),Gt.querySelector("[data-a=next]").disabled=O===ct,Ct&&$.progress(1),Gs()}let kt=null,Me=0,Ze=O=>O.replace(/&/g,"&amp;").replace(/</g,"&lt;");function Gs(){if(nt>=0&&!Me&&(Me=Date.now()),nt<0&&(Me=0),!kt||kt.closed)return;let O=nt<0?{name:"Ready",notes:"Click Start Presentation or press the right arrow."}:ot(nt)?{name:n.title,notes:n.notes}:e[At(nt)],$=nt+1>ct?null:nt+1===t||nt+1===ct?n.title:e[At(nt+1)].name;kt.document.body.innerHTML='<small id="t"></small><h1>'+Ze(O.name)+"</h1><p>"+Ze(O.notes||"")+"</p>"+($?"<small>Next: "+Ze($)+"</small>":"")}function Ja(){if(kt&&!kt.closed){kt.close(),kt=null;return}kt=window.open("","elora-notes","width=760,height=560"),kt&&(kt.document.title="Speaker notes",kt.document.head.innerHTML='<meta charset="utf-8"><title>Speaker notes</title><style>body{font:24px/1.55 Arial,sans-serif;color:#2f2220;background:#fbf7f0;margin:32px}h1{font:400 34px Georgia,serif;margin:14px 0}small{color:#6d4b45;font-size:18px}</style>',kt.addEventListener("keydown",O=>{let $=Si[O.key];$&&(O.preventDefault(),bi[$]())}),Gs())}setInterval(()=>{if(kt&&!kt.closed&&Me){let O=(Date.now()-Me)/1e3|0,$=kt.document.getElementById("t");$&&($.textContent="Time "+(O/60|0)+":"+String(O%60).padStart(2,"0"))}},1e3),document.querySelectorAll(".mark").forEach(O=>O.src=n.clear);let Si={ArrowRight:"next",PageDown:"next"," ":"next",ArrowLeft:"prev",PageUp:"prev",s:"skip",S:"skip",f:"full",F:"full",n:"notes",N:"notes",Home:"restart"},bi={notes:Ja,next:()=>ye(nt+1),prev:()=>nt>0&&ye(nt-1),restart:()=>ye(-1),skip:()=>R&&R.progress(1),full:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()};document.addEventListener("click",O=>{O.target.closest("#start")&&nt===-1&&ye(0);let $=O.target.closest("[data-a]");$&&(bi[$.dataset.a](),$.blur())}),addEventListener("keydown",O=>{if(O.ctrlKey||O.metaKey||O.altKey)return;let $=Si[O.key];$&&!(O.key===" "&&O.target.closest?.("button"))&&(O.preventDefault(),bi[$]())}),await document.fonts.ready,await Promise.all([...document.images].map(O=>O.decode().catch(()=>{}))),l.compile(c,f);let Ti=document.getElementById("start");Ti.disabled=!1,Ti.textContent="Start Presentation",Nt(),window.__p={go:ye,st:gt,sheets:tt,seek:O=>{R.pause().time(O),zt()},dur:()=>R.duration(),skip:bi.skip,frame:()=>{$t=!0}}})()});bv();})();
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2023 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

gsap/gsap-core.js:
  (*!
   * GSAP 3.15.1
   * https://gsap.com
   *
   * @license Copyright 2008-2026, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)

gsap/CSSPlugin.js:
  (*!
   * CSSPlugin 3.15.1
   * https://gsap.com
   *
   * Copyright 2008-2026, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)
*/
