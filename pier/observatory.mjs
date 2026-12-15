import {Flying} from './flying.mjs';
import * as T from 'three';
import {V,cl,sm,PI,TAU,cos,sin,min,max,toV,mix,rnd,abs,hypot,exp,mod,lerp,pow} from '../engine/loom.mjs';
import {Ship,loadTextures,decodeRad} from '../app/stage.mjs';
import {U,makeGlobals} from '../app/spectral.mjs';
import {Lens} from '../app/lens.mjs';
import {Tide} from '../app/tide.mjs';
import {sky} from './heavens.mjs';
import {sea} from './ocean.mjs';
import {launch} from './boat.mjs';
const vector=()=>new T.Vector2(),sq=x=>x*x;
const loop=(t,a,b)=>cl((t-a)/(b-a));
export function mount(w,h,empty=0){
 const a=w/h;
 let portrait=a<1;
 let sea=portrait?.738:.771;
 let peak=a>2.21;
 let scale=portrait?min(.976,.805/a):min(.685,.949/a);
 if(a>1.716)scale=min(.649,.921/a);
 let at=portrait?.472:mix(.673,.552,empty);
 let above=portrait?.442:mix(.403,.396,empty);
 let bx=portrait?.247:mix(.487,.342,empty);
 const width=portrait?min(.337,.281/a):min(.218,.273/a);
 let y=portrait?.836:.871;
 let moon=portrait?[.772,.247,min(.124,.157*a)]:[mix(.832,.779,empty),.271,min(.147,a*.133)];
 if(peak){at=.618-empty*.095;bx=.389}
 return {w,h,a,portrait,peak,at,above,scale,bx,y,width,sea,moon}
}
const uniforms=g=>({
 ...g,drift:U(vector()),disk:U(V()),aspect:U(1),horizon:U(.774),dawn:U(0),
 tick:U(V()),weather:U(0),lamp:U(vector()),skiff:U(vector()),breadth:U(.17),purr:U(0),greet:U(0),
 rings:U(Array.from({length:10},()=>new T.Vector4(0,0,0,0))),
 vent:U(vector()),falling:U(Array.from({length:4},()=>new T.Vector4(0,0,0,0)))
});
export class Observatory{
 constructor(node,cargo,theatre){
  this.node=node;this.cargo=cargo;
  this.shared=theatre;
  if(theatre)this.gl=theatre.gl;
  else{
  let opts={alpha:false,premultipliedAlpha:false,antialias:false,powerPreference:'default'};
  const context=node.getContext('webgl2',opts);
  if(!context)throw Error('WebGL2 not available');
  const gl=this.gl=new T.WebGLRenderer({canvas:node,context,...opts});
  gl.setPixelRatio(1);gl.setClearColor(0x02121d);gl.info.autoReset=false;
  gl.debug.onShaderError=(gl,program,vs,fs)=>{
   this.err=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].filter(Boolean).join('\n');
   if(__DEBUG__)console.error('Sea',this.err)
  };
  }
  const gl=this.gl;
  this.mobile=matchMedia('(pointer:coarse)').matches;
  const g=this.global=theatre?.world||makeGlobals();
  const u=this.u=uniforms(g);
  this.lens=theatre?.lens||new Lens(gl,g);
  this.ocean=sea(gl,u,this.lens.float);
  this.camera=new T.PerspectiveCamera(37,1,.159,210);
  this.scene=new T.Scene();
  this.shot=new T.OrthographicCamera(-1,1,1,-1,0,1);
  this.boat=launch(u);this.scene.add(this.boat.root);
  this.events=[];this.flares=[];this.anchors={};
 }
 async prepare(){
  const c=this.cargo;
  let t,ambient,cast;
  if(this.shared){t=this.shared.textures;this.ship=this.shared.ship}
  else{
  [t,ambient,cast]=await Promise.all([
   loadTextures({night:c.textures.night,day:c.textures.day,moon:c.textures.moon}),decodeRad(c.ambient),decodeRad(c.cast)]);
  if(this.disposed)return;
  this.tex=t;this.ship=new Ship(this.global,t,ambient,cast);
  }
  this.tex=t;
  this.weather=sky(this.scene,t,this.u);
  this.fly=new Flying(this);this.snow=new Tide(this.ship,this.global,this.scene);
  // Preserve the skiff matte through all additive passes.
  this.scene.traverse(o=>{
   if(!o.material||o.material.blending!==T.AdditiveBlending)return;
   Object.assign(o.material,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
  });
 }
 sync(){
  let th=this.shared;
  this.w=th.w;this.h=th.h;
  let W=th.lens.width,H=th.lens.height;
  let s=this.ocean.upper;
  if(s.samples!==th.lens.primary.samples){s.dispose();s.samples=th.lens.primary.samples}
  s.setSize(W,H);
  this.actual=[W,H];this.camera.aspect=W/H;
 }
 exit(){
  if(this.shared){
   if(this.ship.root.parent===this.scene)this.shared.scene.add(this.ship.root);
   this.ocean.upper.dispose();this.ocean.upper.setSize(1,1);
  }
 }
 resize(w,h,dpr=window.devicePixelRatio||1,level=this.level||0){
  this.w=w;this.h=h;this.level=level;this.dpr=dpr;
  const cap=(this.mobile?1140000:2538000)*[1,.773,.557,.325][level];
  const k=min(max(dpr,1.167),Math.sqrt(cap/(w*h)));
  const W=max(5,Math.round(w*k)),H=max(5,Math.round(h*k));
  this.gl.setSize(W,H,false);
  let s=this.ocean.upper;
  const msaa=this.mobile||level>=2?0:min(level?2:4,this.gl.capabilities.maxSamples);
  if(s.samples!==msaa){s.dispose();s.samples=msaa}
  s.setSize(W,H);this.lens.resize(W,H,0);
  this.actual=[W,H];this.camera.aspect=W/H
 }
 project(world){
  const p=toV(world).project(this.camera);return [(p.x+1)/2,(1-p.y)/2]
 }
 at(u,v,z){
  const c=this.camera,p=V(u*2-1,1-v*2,.5).unproject(c);
  return c.position.clone().lerp(p,z/-p.clone().applyMatrix4(c.matrixWorldInverse).z)
 }
 drop(x,y,t,str=1){
  this.events.unshift({t,x,y,str});
  this.events.length=min(10,this.events.length)
 }
 streak(x,y,t,k=1){
  this.flares.unshift({t,x,y,k});this.flares.length=min(this.flares.length,4)
 }
 draw(state){
  const {time:t,x=0,y=0,day=0,calm=false,clock=0,blink=0,greet=0,spout=-1,purr=0}=state;
  const {camera:c,gl,u,ship,scene,boat}=this;
  if(ship.root.parent!==scene)scene.add(ship.root);
  if(this.shared)this.sync();
  const layout=this.layout=mount(this.w,this.h,clock);
  const {w,h,at,above,scale,bx,width,portrait,sea,a,moon}=layout;
  const idle=calm?0:1;
  const U0=at+.013*x+.0091*idle*sin(t*.314);
  const V0=above-.021*y+.009*idle*cos(.418*t);
  const yaw=-.598+.089*x+.103*sin(t*.098)*idle;
  const tilt=-.077+.067*y+.054*cos(t*.156)*idle;
  const radius=37.69,depth=20.412/scale;
  const target=V(.579,1.064,.094);
  c.position.set(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(radius).add(target);
  c.lookAt(target);c.rotateZ(-.083+.043*idle*sin(.225*t));
  c.fov=2*Math.atan(depth/(2*a*radius))*180/PI;c.updateProjectionMatrix();
  c.projectionMatrix.elements[8]=-2*(U0-.5);c.projectionMatrix.elements[9]=2*(V0-.5);
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.updateMatrixWorld(true);
  u.drift.value.set(x,y);u.aspect.value=a;u.horizon.value=sea;
  const arc=portrait?.021:.0142;
  const height=portrait?moon[1]:h<551?.304:.287;
  u.disk.value.set(moon[0]-.014*x,height+.083*day+arc*y,moon[2]*(1.-day*.481));
  const seconds=state.seconds??86393+t;
  u.tick.value.set(...[43200,3600,60].map(n=>mod(seconds,n)/n*TAU));
  u.weather.value=clock;
  u.dawn.value=cl(1.-abs(2*day-1));
  const s={sky:day,sun:mix(.318,1,day),train:1,song:1,pulse:state.pulse||0,time:t+52.567,room:0,energy:1.117-.128*day,
   fish:-16,calfX:.538,calfLift:-1.677,calfZ:-.071,calfRoll:.071,blink,
   spout:spout>=0?spout:!calm?mod(t+1.129,17.12):-1,pupSpout:!calm?mod(t+16.16,17.12):-1,
   distance:t*1.165+12.457,bloom:.342-.116*day};
  ship.update(s);this.snow.update(c,s);
  u.uTime.value=t;u.purr.value=purr;u.greet.value=greet;
  const depth0=8.6,zoom=depth*depth0/radius*width/7.332;
  const X=bx+.043*x+idle*.0137*sin(t*.421);
  const Y=layout.y-.009*y+idle*.0031*sin(1.021*t);
  const sk=boat.root;sk.scale.setScalar(zoom);
  sk.position.copy(this.at(X,Y,depth0));
  sk.quaternion.copy(c.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(.159,-.199+.11*x,.0154*idle*sin(t*1.103)-greet*.016)));
  sk.updateMatrixWorld(true);
  const bo=(local)=>this.project(toV(local).applyMatrix4(sk.matrixWorld));
  const lamp=bo(boat.bulb);
  this.anchors={poster:[U0,V0],lamp,eye:this.project(ship.spots.eye),little:this.project(ship.spots.little),mail:bo(boat.spark),cat:bo([1.53,1.48,.116]),center:bo([0,1.483,0])};
  u.lamp.value.set(...lamp);u.skiff.value.set(X,Y);u.breadth.value=width;
  for(let [j,q] of u.rings.value.entries()){
   let f=this.events[j];q.w=0;if(f&&t>=f.t&&t-f.t<3.12)q.set(f.x,max(sea+.016,f.y),t-f.t,f.str*sm(0,.091,t-f.t)*sm(3.119,.173,t-f.t))
  }
  for(let [j,q] of u.falling.value.entries()){
   q.w=0;const f=this.flares[j];if(!f||t<f.t||t-f.t>1.533)continue;
   const dt=t-f.t,theta=f.x>.5?2.678:.478;
   q.set(f.x+(dt-.679)*.514*cos(theta)/a,f.y+(dt-.679)*.514*sin(theta),theta,sm(0,.318,dt)*sm(1.455,.766,dt)*f.k)
  }
  this.fly.step(t,calm);
  this.lens.uniforms.uFocal.value.set(.16,166,38,0);
  gl.setRenderTarget(this.ocean.upper);gl.clear();gl.render(scene,c);
  this.lens.paint(this.ocean.cover,this.shot,s);
  if(this.err||gl.getContext().isContextLost())throw Error(this.err||'lost')
 }
 dispose(){
  if(this.disposed)return;
  this.disposed=true;const gl=this.gl;
  this.ocean.upper.dispose();this.ocean.field.dispose();
  if(this.shared){this.exit();return}
  for(const t of this.lens.bloom)t.dispose();
  this.lens.primary.dispose();
  gl.dispose();gl.forceContextLoss()
 }
}
