import {etching} from './plates.mjs';
import {paper} from './papier.mjs';
import * as T from 'three';
import {V,cl,min,max,mix,cos,sin,PI} from '../engine/loom.mjs';
import {fullscreen,U,shared} from './spectral.mjs';
const blur=`
 uniform sampler2D source;
 uniform vec2 stepSize;
 uniform float bright;
 varying vec2 vUv;
 vec3 grab(vec2 st){
  vec3 rgb=texture2D(source,st).rgb;
  float peak=dot(rgb,vec3(.07,.23,.04))+.66*max(max(rgb.r,rgb.g),rgb.b);
  float amp=.029+.773*smoothstep(.22,.963,peak)+1.07*smoothstep(.783,1.89,peak);
  return rgb*mix(1.,amp,bright);
 }
 void main(){
  vec2 s=stepSize;
  vec3 rgb=grab(vUv)*.221;
  rgb+=.112*(grab(vUv+s)+grab(vUv-s)+grab(vUv+vec2(-s.x,s.y))+grab(vUv+vec2(s.x,-s.y)));
  rgb+=.083*(grab(vUv+vec2(s.x*2.,0.))+grab(vUv-vec2(s.x*2.,0.))+grab(vUv+vec2(0.,s.y*2.))+grab(vUv-vec2(0.,s.y*2.)));
  gl_FragColor=vec4(rgb,1.);
 }`;
const print=`
 uniform sampler2D source,bloom0,bloom1,bloom2,bloom3,bloom4,depthImage;
 uniform vec4 uFocal;
 uniform float strength,uShade,uFlare,uSoft,uFlash;
 uniform vec2 uOffset;
 ${shared}
 varying vec2 vUv;
 ${etching}
 float signedRadius(vec2 xy){
  float z=texture2D(depthImage,xy).x;
  float inv=(1.-z)/uFocal.x+z/uFocal.y;
  return (1./uFocal.z-inv)*uFocal.w;
 }
 vec3 iris(vec2 xy,vec3 center){
  float signedBlur=signedRadius(xy);
  float blur=min(abs(signedBlur),min(uSize.y*.052,48.));
  if(blur<.572)return center;
  vec2 dir=vec2(0.,1.);
  mat2 rotor=mat2(-.737368878,.675490294,-.675490294,-.737368878);
  float bias=max(0.,log2(blur*.444));
  vec3 average=textureLod(source,xy,bias).rgb*.711;
  float weight=.711;
  for(int i=0;i<13;i++){
   dir=rotor*dir;
   vec2 q=xy+dir*sqrt((float(i)+.67)/13.)*blur/uSize;
   float remote=signedRadius(q);
   float a=1.;
   if(signedBlur>0.)a=smoothstep(-1.13,blur*.63+.123,remote);
   vec3 c=textureLod(source,q,bias).rgb;
   a*=1.+.721*smoothstep(.461,1.,max(max(c.r,c.g),c.b));
   average+=c*a;weight+=a;
  }
  return mix(center,average/weight,smoothstep(.511,1.514,blur));
 }
 vec3 shoulder(vec3 a){
  vec3 d=max(vec3(0.),a-.834);
  return min(a,vec3(.834))+d/(1.+d/.166);
 }
 void main(){
  if(uPlate>.1){gl_FragColor=vec4(letterpress(vUv),1.);return;}
  vec2 uv=vUv,p=(uv-.5);
  p*=min(vec2(1.),uSize.xy/uSize.yx);
  float r=4.*dot(p,p),vig=1.-.173*pow(clamp(.68*r+.456*pow(abs(2.*uv.y-1.),2.),0.,1.),2.);
  vec2 fringe=(.081+.674*r)*p*uScale/uSize;
  vec3 c=texture2D(source,uv).rgb;
  c.r=texture2D(source,uv+fringe).r;
  c.b=texture2D(source,uv-fringe).b;
  c=iris(uv,c);
  vec3 a=texture2D(bloom0,uv).rgb,b=texture2D(bloom1,uv).rgb,d=texture2D(bloom2,uv).rgb,e=texture2D(bloom3,uv).rgb,f=texture2D(bloom4,uv).rgb;
  vec3 bloom=a*.172+b*.216+d*.227+e*.213+f*.172;
  c+=bloom*vec3(1.02,.971,.914)*strength;
  float dist=length(p-uOffset);
  c+=vec3(1.,.614,.248)*uFlare*(.14*exp(-dist*5.)+.174*exp(-abs(p.y-uOffset.y)*129.)*exp(-dist*3.27));
  c=mix(c,mix(b,d,.49)*1.829+.0035,uSoft);
  c=mix(c,vec3(1.1,.889,.678),uFlash);
  c=sqrt(max(c,vec3(0.)));
  float lum=dot(c,vec3(.214,.713,.073));
  float mist=exp2(-lum*6.613);
  vec3 tint=mix(vec3(1.071,1.073,1.091),vec3(1.041,1.002,.968),uDay);
  c=mix(vec3(lum),c,1.012)*tint*(1.007+.036*mist)*vig;
  c+=vec3(.03,.012,-.014)*smoothstep(.32,.93,lum)+vec3(.028,.033,.036)*mist-vec3(.022,.014,.01);
  c=shoulder(c);
  c=mix(c,vec3(.021,.04,.072),uShade);
  float grain=fract(52.982*fract(uv.x*100. +dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  gl_FragColor=vec4(c+grain*.009,1.);
 }`;
export class Lens{
 constructor(renderer,g){
  this.gl=renderer;this.global=g;
  this.float=renderer.extensions.has('EXT_color_buffer_float');
  const type=this.float?T.HalfFloatType:T.UnsignedByteType;
  const rt=(z=false)=>new T.WebGLRenderTarget(2,2,{type,depthBuffer:z,stencilBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  this.primary=rt(true);
  this.primary.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);
  this.primary.depthTexture.minFilter=this.primary.depthTexture.magFilter=T.NearestFilter;
  this.primary.texture.generateMipmaps=true;
  this.primary.texture.minFilter=T.LinearMipmapLinearFilter;
  this.bloom=Array.from({length:5},()=>rt());
  this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  this.scene=new T.Scene();
  let quad=new T.PlaneGeometry(2,2);
  const mat=(fs,uniforms)=>new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader:fs,uniforms,depthWrite:false,depthTest:false});
  this.blur=mat(blur,{source:U(null),stepSize:U(new T.Vector2()),bright:U(1)});
  this.uniforms={uPlate:U(0),pressSheet:U(null),source:U(this.primary.texture),depthImage:U(this.primary.depthTexture),uFocal:U(new T.Vector4(.031,610,32,0)),...g,strength:U(.441),uSoft:U(0),uShade:U(0),uFlare:U(0),uFlash:U(0),uOffset:U(new T.Vector2())};
  for(let j=0;j<5;j++)this.uniforms['bloom'+j]=U(this.bloom[j].texture);
  this.finish=mat(print,this.uniforms);
  this.mesh=new T.Mesh(quad,this.finish);this.mesh.frustumCulled=false;this.scene.add(this.mesh);
  this.width=2;this.height=2;
 }
 resize(w,h,samples=2){
  this.width=w;this.height=h;
  if(samples!==this.primary.samples){this.primary.dispose();this.primary.samples=samples}
  this.primary.setSize(w,h);
  this.global.uSize.value.set(w,h);this.global.uScale.value=cl(Math.sqrt(w*h/1.73e6),.619,2.331);
  for(let v of this.bloom){w=Math.max(3,w>>1);h=Math.max(3,h>>1);v.setSize(w,h)}
 }
 paint(scene,camera,state){
  const gl=this.gl;
  this.uniforms.uPlate.value=state.plate?.style??0;
  if(state.plate){
   const key=[this.width,this.height,state.plate.index,state.plate.print].join('-');
   if(this.lastPaper!==key){
    const k=this.uniforms.pressSheet;
    k.value?.dispose();
    k.value=new T.CanvasTexture(paper(this.width,this.height,state.plate));
    k.value.generateMipmaps=false;k.value.minFilter=T.LinearFilter;
    this.lastPaper=key;
   }
  }
  gl.info.reset();
  gl.setRenderTarget(this.primary);
  gl.render(scene,camera);
  this.mesh.material=this.blur;
  let current=this.primary;
  for(let k=0;!state.plate&&k<this.bloom.length;k++){
   const out=this.bloom[k];
   this.blur.uniforms.source.value=current.texture;
   this.blur.uniforms.bright.value=k===0?1:0;
   this.blur.uniforms.stepSize.value.set(1.311/current.width,1.311/current.height);
   gl.setRenderTarget(out);gl.render(this.scene,this.camera);current=out;
  }
  this.mesh.material=this.finish;
  this.uniforms.strength.value=state.bloom??mix(.427,.233,state.sky);
  this.uniforms.uFlare.value=state.flare??0;
  if(state.sunPos)this.uniforms.uOffset.value.set(state.sunPos[0],state.sunPos[1]);
  this.uniforms.uShade.value=state.shade??0;this.uniforms.uFlash.value=state.flash??0;
  this.uniforms.uSoft.value=state.soft??0;
  gl.setRenderTarget(null);gl.render(this.scene,this.camera);
 }
}
