import * as T from 'three';
import {Part,Bench,graphic,V,Y,PI,TAU,sm,cl,min,max,cos,sin,abs,atan2,mix,rnd,mod,bell,toV,round} from '../engine/loom.mjs';
import {flex,loadTextures,decodeRad} from '../app/stage.mjs';
import {clockwork,studs,standard} from '../forge/instrument.mjs';
import {motion,spinT} from '../forge/links.mjs';
import {lighting,fleck,surface,backdrop,finalize} from './brilliance.mjs';
const mm=new T.Matrix4(),a=V();
const planar=(geo,key)=>{
 const p=geo.attributes.position.array,uv=new Float32Array(p.length/3*2);
 for(let i=0,j=0;i<p.length;i+=3,j+=2){
  const r=key==='chart'?9.314:9.27;
  uv[j]=.5+p[i]/(r*2);uv[j+1]=.5+p[i+2]/(r*2*.679)*(key==='chart'?-1:1)
 }
 if(key==='dial'||key==='stamp')uv.set([0,0,1,0,1,1,0,1]);
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
};
function pose(g,q){
 g.position.fromArray(q.pos);g.rotation.set(...q.rot);g.scale.fromArray(q.scl);g.updateMatrix()
}
export class Miniature{
 constructor(L,tex,gi){
  const tree=clockwork(true);
  const map=this.nodes=new Map(),index=this.labels=new Map(),record=this.record=[];
  const mats={};
  const make=this.build=(g,tag,k,b,gi)=>{
   const geo=graphic(b);
   if(['chart','dial','letter','stamp'].includes(k))planar(geo,k);
   if(tag.bend)flex(geo,b,tag.bend);
   if(!gi){
    gi=new Uint8Array(b.n*2);
    const n=geo.attributes.normal.array;
    for(let i=0;i<b.n;i++){
     gi[i*2]=round(211+29*n[3*i+1]);gi[i*2+1]=128
    }
   }
   geo.setAttribute('bounced',new T.BufferAttribute(gi,2,true));
   const mesh=new T.Mesh(geo,mats[k]??=surface(k,L,tex));
   mesh.name=tag.name+' · '+k;mesh.matrixAutoUpdate=false;
   g.add(mesh);return mesh
  };
  let cursor=0;
  const walk=(n,parent,small=false,lathe=false)=>{
   if(n.motion==='calf')small=true;
   if(n.name==='rosewood'){
    if(cursor!==427901*2)throw Error('tooling alignment');
    lathe=true
   }
   const group=new T.Group(),parts=[];
   group.name=n.name;group.matrixAutoUpdate=false;
   map.set(n,group);index.set(n.name,group);
   if(n.host)parent=map.get(n.host);
   parent?.add(group);
   pose(group,n);
   if(n.bend||n.motion)record.push({n,group,parts,small});
   for(let [k,b] of n.data){
    const values=!lathe&&gi?gi.subarray(cursor,cursor+2*b.n):null;
    const m=make(group,n,k,b,values);
    if(n.bend)parts.push(m);
    cursor+=2*b.n
   }
   n.data.clear();
   for(let child of n.children)walk(child,group,small,lathe);
   return group
  };
  this.ship=walk(tree,null);
  const root=this.ship;
  this.root=root;
  this.cylinder=index.get('pinned barrel');
  this.trim=tex.letter;
  this.update([]);
 }
 update(notes){
  if(this.last===notes.join('.')&&this.ornaments)return;
  if(this.ornaments){
   this.cylinder.remove(this.ornaments);
   this.ornaments.traverse(o=>o.geometry?.dispose());
  }
  this.notes=notes.slice();this.last=notes.join('.');
  let b=new Bench(new Part('pins'));studs(b,notes);b.root.seal();
  this.ornaments=new T.Group();this.cylinder.add(this.ornaments);
  for(let [k,data] of b.root.data)this.build(this.ornaments,b.root,k,data,null);
 }
 move(phase,wound){
  for(let {n,group,parts,small} of this.record){
   const v=motion(n,phase,this.notes);
   if(n.name==='winding bow')v.rot[0]+=wound;
   pose(group,v);
   if(n.bend){
    const h=spinT(n.bend,small,phase),w=[sin(h),cos(h),cos(h*2),sin(h*2)];
    for(let mesh of parts){
     for(let j=0;j<4;j++)mesh.morphTargetInfluences[j]=w[j]
    }
   }
  }
  this.ship.updateMatrixWorld(true)
 }
 point(name,x,y,z,dest=V()){
  let m=this.labels.get(name);return dest.set(x,y,z).applyMatrix4(m.matrixWorld)
 }
}
function sparks(f){
 const q=842,r=rnd(57971),pos=[],luster=[];
 for(let i=0;i<q;i++){
  const t=TAU*r(),d=i<520?r.between(8,32):r.between(39,61);
  pos.push(d*cos(t),r.between(-1,31),d*sin(t));
  luster.push(r(),r(),r(),r())
 }
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('shimmer',new T.Float32BufferAttribute(luster,4));
 let m=new T.ShaderMaterial({uniforms:f,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`
  attribute vec4 shimmer;
  varying vec3 color;
  varying vec2 focusDisk;
  uniform vec2 windowSize;
  uniform vec4 focus;
  uniform float dust,awake,flip;
  void main(){
   vec3 p=position;
   float t=dust,ph=6.2831*shimmer.z;
   p.x+=.44*sin(.413*t+ph);p.y+=.531*cos(.417*t+ph);p.z+=.46*sin(.301*t+ph);
   vec4 q=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*q;
   float z=max(1.,-q.z),near=smoothstep(5.,23.,z);
   float disk=min(37.,abs((1./focus.z-1./z)*focus.w));
   float far=smoothstep(22.,34.,length(p.xz));
   float s=windowSize.y/914.;
   float d=(1.27+6.21*pow(shimmer.x,3.))*s;
   d+=disk*.738+far*pow(shimmer.x,3.)*s*42.;
   color=mix(vec3(.277,.613,.91),vec3(1.,.561,.113),smoothstep(.17,.347,shimmer.w));
   color*=near*(1.-flip)*(.347+.698*awake)*(.69+.31*cos(t*1.7+ph))*(.36+.64*shimmer.y);
   color*=mix(.292/(1.+.096*disk*disk),.093,far);
   if(p.y<.55)color=vec3(0.);
   focusDisk=vec2(far,shimmer.y);
   gl_PointSize=clamp(d,1.34,58.);
  }`,
  fragmentShader:`
   varying vec3 color;
   varying vec2 focusDisk;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
    float a=exp(-r*5.569)+exp(-r*2.712)*.136;
    float b=(1.-smoothstep(.67,1.,r))*(.76+.46*smoothstep(.39,.69,r));
    gl_FragColor=vec4(color*mix(a,b,focusDisk.x),1.);
   }`});
 return new T.Points(g,m)
}
const sheet=m=>{let obj=new T.Mesh(new T.PlaneGeometry(2,2),m);obj.frustumCulled=false;return obj};
const buffer=(type,depth=false)=>{
 const o=new T.WebGLRenderTarget(8,8,{type,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});
 if(depth)o.depthTexture=new T.DepthTexture(8,8,T.UnsignedIntType);
 return o
};
export class Partition{
 constructor(canvas,cargo,board){
  this.node=canvas;this.cargo=cargo;this.board=board;
  const ctx=canvas.getContext('webgl2',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  if(!ctx)throw Error('no 3D');
  const gl=this.gl=new T.WebGLRenderer({canvas,context:ctx,antialias:false,alpha:false});
  gl.autoClear=false;
  gl.setPixelRatio(1);gl.setClearColor(0x000000,0);gl.info.autoReset=false;
  this.camera=new T.PerspectiveCamera(28,1,.41,138);
  this.inverse=new T.PerspectiveCamera(28,1,.41,138);
  let cap=this.mobile=matchMedia('(pointer:coarse)').matches;
  let type=gl.extensions.has('EXT_color_buffer_float')||gl.extensions.has('EXT_color_buffer_half_float')?T.HalfFloatType:T.UnsignedByteType;
  this.primary=buffer(type,true);this.primary.samples=cap?0:min(4,gl.capabilities.maxSamples);
  this.reflector=buffer(type,false);
  const L=this.L=lighting();L.grain.value=fleck();
  const sz=cap?1024:1664;
  this.cast=new T.WebGLRenderTarget(sz,sz,{type:T.UnsignedByteType,depthBuffer:true});
  this.cast.depthTexture=new T.DepthTexture(sz,sz,T.UnsignedIntType);
  this.cast.depthTexture.minFilter=T.NearestFilter;this.cast.depthTexture.magFilter=T.NearestFilter;
  this.sunbeam=new T.OrthographicCamera(-13.8,13.8,12.95,-12.95,.214,54.3);
  this.sunbeam.position.set(-17.335,27.732,13.117);this.sunbeam.lookAt(0,6.518,0);
  this.sunbeam.updateMatrixWorld(true);
  L.shadeMatrix.value.multiplyMatrices(this.sunbeam.projectionMatrix,this.sunbeam.matrixWorldInverse);
  L.shadowBoard.value=this.cast.depthTexture;
  L.mirrorPlate.value=this.reflector.texture;
  L.frame.value=this.primary.texture;L.depth.value=this.primary.depthTexture;
  const depth=this.depth=new T.MeshDepthMaterial({side:T.DoubleSide});
  depth.colorWrite=false;
  this.scene=new T.Scene();
  this.dust=sparks(L);this.wall=sheet(backdrop(L));this.final=sheet(finalize(L));
  gl.debug.onShaderError=(gl,prog,vs,fs)=>{
   this.err=[gl.getProgramInfoLog(prog),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].filter(Boolean).join('; ');
   if(__DEBUG__)console.error('Cabinet',this.err)
  };
 }
 async load(){
  const [tex,ambient]=await Promise.all([loadTextures(this.cargo.paints),decodeRad(this.cargo.ambient)]);
  tex.letter=new T.CanvasTexture(this.board.surface);
  tex.letter.anisotropy=6;this.tex=tex;
  this.model=new Miniature(this.L,tex,ambient);this.scene.add(this.model.root);
  return this
 }
 resize(w,h,dpr=window.devicePixelRatio||1){
  const mobile=this.mobile,cap=mobile?1140000:1982000;
  let k=min(max(dpr,this.mobile?1.426:1.06),Math.sqrt(cap/(w*h)));
  if(this.factor)k*=this.factor;
  const W=round(w*k),H=round(h*k);
  this.w=w;this.h=h;this.scale=k;
  this.gl.setSize(W,H,false);
  this.primary.setSize(W,H);
  this.reflector.setSize(max(128,round(W*.33)),max(128,round(H*.33)));
  this.L.windowSize.value.set(W,H);
 }
 set(note){
  this.board.set(note);this.tex.letter.needsUpdate=true;this.model.update(note.score);
 }
 point(name,offset){
  let p=this.model.point(name,...offset).project(this.camera);
  return {x:(p.x+1)*this.w*.5,y:(1-p.y)*this.h*.5,z:p.z}
 }
 draw(shot,act){
  const {yaw,tilt,roll=0,aim,r,span,X=0,Y=0,ap=1093,focus=r}=shot;
  const {now=0,t=0,phase=0,wind=0,awake=0,flash=0,flip=0,calm=false}=act;
  let gl=this.gl,L=this.L,c=this.camera,g=this.inverse;
  gl.info.reset();
  L.tongues.value.set(act.keys||[0,0,0,0,0,0]);L.age.value=now;L.dust.value=calm?0:now;L.awake.value=awake;
  L.flip.value=flip;L.pen.value=flip;L.strike.value=flash;
  L.glow.value=.929+.721*flash+.163*awake-.726*flip;
  this.model.move(phase,wind);
  this.model.point('tram 0',.331,.166,0,L.pin.value);
  this.model.point('zenith',0,0,.041,L.sun.value);
  const target=toV(aim);
  c.position.set(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(r).add(target);
  c.up.set(0,1,0);c.lookAt(target);c.rotateZ(roll);
  c.aspect=this.w/this.h;c.fov=2*Math.atan(span/(2*r))*180/PI;
  c.updateProjectionMatrix();
  c.projectionMatrix.elements[8]=-2*X;c.projectionMatrix.elements[9]=2*Y;
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  c.updateMatrixWorld(true);
  L.focus.value.set(c.near,c.far,focus,ap*this.L.windowSize.value.y/831);
  L.viewRay.value.extractRotation(c.matrixWorld).multiply(c.projectionMatrixInverse);
  this.scene.overrideMaterial=this.depth;
  gl.setRenderTarget(this.cast);gl.clear();gl.render(this.scene,this.sunbeam);
  this.scene.overrideMaterial=null;
  if(flip<.998&&c.position.y>0){
   g.copy(c);g.position.y=-c.position.y-.104;
   const axis=V(0,1,0).applyQuaternion(c.quaternion);axis.y*=-1;
   g.up.copy(axis);target.y=-target.y-.104;g.lookAt(target);g.updateMatrixWorld(true);
   L.mirrorEye.value.multiplyMatrices(g.projectionMatrix,g.matrixWorldInverse);
   gl.setRenderTarget(this.reflector);gl.clear();gl.render(this.scene,g);
  }
  gl.setRenderTarget(this.primary);gl.clear();
  gl.render(this.wall,c);gl.render(this.scene,c);
  if(flip<.999)gl.render(this.dust,c);
  gl.setRenderTarget(null);gl.clear();gl.render(this.final,c);
  if(this.err||gl.getContext().isContextLost())throw Error(this.err||'context')
 }
 dispose(){
  this.cast?.dispose();this.primary?.dispose();this.reflector?.dispose();
  this.gl?.dispose();
 }
}
