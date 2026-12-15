import {Orrery} from './orrery.mjs';
import * as T from 'three';
import {V,PI,TAU,sin,cos,cl,max,min,mix,toV} from '../engine/loom.mjs';
import {Ship,loadTextures,decodeRad} from './stage.mjs';
import {makeGlobals} from './spectral.mjs';
import {LetterCloud} from './glyphs.mjs';
import {Tide} from './tide.mjs';
import {Lens} from './lens.mjs';
import {Sphere} from './azimuth.mjs';
export const alphaFov=(height,width,lens)=>2*Math.atan(18*height/width/lens)*180/PI;
export const memory={};
export const defaultNight=()=>({time:2.2,train:.29,song:0,sun:.022,sky:0,energy:1,room:0,fish:-1});
export class Theatre{
 constructor(canvas,cargo){
  this.canvas=canvas;this.cargo=cargo;
  const context=canvas.getContext('webgl2',{alpha:true,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!context)throw Error('WebGL 2 unavailable');
  this.gl=new T.WebGLRenderer({canvas,context,alpha:false,antialias:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  this.gl.info.autoReset=false;
  this.gl.setPixelRatio(1);this.gl.setClearColor(0x04131e);
  this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(33,1,.031,610);
  this.world=makeGlobals();this.lens=new Lens(this.gl,this.world);
  this.w=1;this.h=1;this.px=1;
  this.raycaster=new T.Raycaster();
  this.mobile=matchMedia('(pointer:coarse)').matches;
 }
 async prepare(){
  const [textures,gi,cast]=await Promise.all([loadTextures(this.cargo.textures),decodeRad(this.cargo.ambient),decodeRad(this.cargo.cast)]);
  this.textures=textures;
  this.ship=new Ship(this.world,textures,gi,cast);
  this.background=new Sphere(this.world,textures);
  this.scene.add(this.background.sky,this.background.stars,this.ship.root);
  this.atmosphere=new Tide(this.ship,this.world,this.scene);
  const stamp=new Image();if(this.cargo.sunletter){stamp.src=this.cargo.sunletter;await stamp.decode()}
  this.message=new LetterCloud(this,this.cargo.sunletter?stamp:null);
  return this;
 }
 resize(w,h,dpr=window.devicePixelRatio||1,samples=this.mobile?0:4,cap=this.mobile?1240000:2580000){
  this.w=w;this.h=h;this.px=Math.min(dpr,Math.sqrt(cap/(w*h)));
  let W=Math.max(8,Math.round(w*this.px)),H=Math.max(8,Math.round(h*this.px));
  this.gl.setSize(W,H,false);
  this.camera.aspect=W/H;
  this.lens.resize(W,H,Math.min(this.gl.capabilities.maxSamples,samples));
  this.camera.updateProjectionMatrix();
 }
 observe({p,a,roll=0,lens=42,fov=null,offsetX=0,offsetY=0}){
  const c=this.camera;
  c.position.copy(toV(p));c.up.set(0,1,0);
  c.lookAt(toV(a));c.rotateZ(roll);
  c.fov=fov??alphaFov(this.h,this.w,lens);
  c.updateProjectionMatrix();
  if(offsetX||offsetY){
   c.projectionMatrix.elements[8]=-offsetX*2;c.projectionMatrix.elements[9]=offsetY*2;
   c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  }
  c.updateMatrixWorld(true);
 }
 point(v){let p=typeof v==='string'?this.ship.spots[v]:v;
  const q=toV(p).project(this.camera);
  return {x:(q.x+1)*this.w*.5,y:(1-q.y)*this.h*.5,z:q.z};
 }
 pick(x,y){
  const r=this.raycaster;
  r.setFromCamera({x:2*x/this.w-1,y:1-2*y/this.h},this.camera);
  const hits=r.intersectObject(this.ship.ferry,true);
  if(this.ship.young.visible)r.intersectObject(this.ship.young,true,hits);
  let first=hits.find(v=>{
   let obj=v.object;
   while(obj){if(!obj.visible)return false;obj=obj.parent}
   return true
  });
  return first?first.point.toArray():null
 }
 draw(cam,s){
  if(this.ship.root.parent!==this.scene)this.scene.add(this.ship.root);
  this.camera.near=s.room>.4?1.52:.059;
  this.ship.update(s);
  const d=this.ship.clearance*(cam.followCalf||0);
  if(d){
   const shift=v=>[v[0],v[1],v[2]+d];
   cam={...cam,p:shift(cam.p),a:shift(cam.a),focus:cam.focus&&shift(cam.focus)}
  }
  this.observe(cam);
  const p=this.point('solar');
  s.sunPos=[p.x/this.w-.5,(.5-p.y/this.h)*this.h/this.w];
  this.background.update(this.camera,s);
  this.background.sky.visible=!s.orb;
  if(s.orb){
   this.background.stars.visible=false;
   if(!this.orrery)this.orrery=new Orrery(this);
  }
  this.orrery?.update(s.orb,this);
  this.atmosphere.update(this.camera,s);
  this.message.update(s);
  const focal=this.lens.uniforms.uFocal.value;
  const focus=cam.focus?this.camera.position.distanceTo(toV(cam.focus)):this.camera.position.distanceTo(toV(cam.a));
  const f=this.lens.height*.5/Math.tan(this.camera.fov*PI/360);
  const ap=cam.ap??(s.room>.8?.053:focus<4?.91:focus<12?.551:focus<19?.429:1.67);
  const mm=36*f/this.lens.width;
  focal.set(this.camera.near,this.camera.far,focus,(s.bokeh??1)*mm*.0005*f/ap);
  this.lens.paint(this.scene,this.camera,s);
 }
}
