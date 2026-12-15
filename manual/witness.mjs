/* The two views below are made from one scene graph, two objectives
 * and one WebGL context. The survey camera never appears in the film. */
import * as T from 'three';
import {PI,TAU,V,toV,cl,min,max,cos,sin,sm,mix} from '../engine/loom.mjs';
import {sceneAt,cuts} from '../film/director.mjs';
import {Theatre} from '../app/theatre.mjs';
import {Lens} from '../app/lens.mjs';
import {cameraBox} from './mitchell.mjs';
import {meta} from './table.mjs';
export const aspect=2048/928;
const direction=(x,y)=>V(sin(x)*cos(y),sin(y),cos(x)*cos(y));
function lineWork(col,opacity=.9,test=true){
 const mat=new T.LineBasicMaterial({color:col,transparent:true,opacity,depthWrite:false,depthTest:test});
 const geo=new T.BufferGeometry;
 const coords=new T.Float32BufferAttribute(new Float32Array(512*6),3);
 coords.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',coords);geo.setDrawRange(0,0);
 const line=new T.LineSegments(geo,mat);line.frustumCulled=false;line.renderOrder=5;
 line.set=vs=>{
  for(let [i,v] of vs.entries())coords.setXYZ(i,v.x,v.y,v.z);
  coords.needsUpdate=true;geo.setDrawRange(0,vs.length)
 };
 return line
}
const backdrop=new T.ShaderMaterial({
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v; void main(){
  float f=length((v-.52)*vec2(1.,1.12));
  float t=exp(-f*f*6.);
  gl_FragColor=vec4(mix(vec3(.0012,.004,.009),vec3(.009,.037,.057),t),1.);
 }`,depthTest:false,depthWrite:false
});
function platform(){
 const scene=new T.Scene,sky=new T.Mesh(new T.PlaneGeometry(2,2),backdrop.clone());
 sky.renderOrder=-500;sky.frustumCulled=false;scene.add(sky);
 const ground=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShaderMaterial({
  vertexShader:`varying vec2 at;void main(){at=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 at;
   float grid(vec2 a){
    vec2 b=abs(fract(a-.5)-.5)/(fwidth(a)+.0001);
    return 1.-smoothstep(.05,1.23,min(b.x,b.y));
   }
   float line(float a){return 1.-smoothstep(.17,1.22,abs(a)/(fwidth(a)+.0001));}
   void main(){
    float r=length(at),angle=atan(at.y,at.x);
    float a=.29*grid(at*4.)+.57*grid(at);
    a*=(1.-smoothstep(.45,1.1,length(fwidth(at))))*(1.-.47*smoothstep(.2,1.,r));
    float large=.465*line(r-1.055)+.236*line(r-1.084)+.41*line(r-.642);
    float divisions=angle/6.2831853;
    float tick=line(fract(divisions*120.+.5)-.5)*smoothstep(1.052,1.056,r)*(1.-smoothstep(1.08,1.083,r));
    float major=line(fract(divisions*24.+.5)-.5)*smoothstep(1.037,1.041,r)*(1.-smoothstep(1.087,1.092,r));
    vec3 c=vec3(.009,.086,.105)*a+vec3(.157,.092,.037)*(large+.315*tick+.741*major);
    float fade=1.-smoothstep(.713,1.994,r);
    gl_FragColor=vec4(c*fade,.928*fade);
   }
  `,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }));
 ground.rotation.x=-PI/2;ground.renderOrder=-501;scene.add(ground);
 const bronze=cameraBox();scene.add(bronze);
 const lamp=new T.HemisphereLight(0xffefd0,0x4b7088,1.73);
 const main=new T.DirectionalLight(0xf4c990,3.41);
 const edge=new T.DirectionalLight(0x87c7ff,2.67);
 main.position.set(-5,7,4);edge.position.set(5,3,-5);scene.add(lamp,main,edge);
 const lines=lineWork(0xf7b45b,.79),focus=lineWork(0x87d8dc,.72),path=lineWork(0xfa9552,.99,false),spokes=lineWork(0xe08944,.64,false),shift=lineWork(0xece3b4,.6);
 const candle=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color:0xff8534}));
 const waypoint=candle.clone();waypoint.material=new T.MeshBasicMaterial({color:0x9ce5f9,transparent:true,depthTest:false,depthWrite:false});waypoint.renderOrder=9;
 const planeGeom=new T.BufferGeometry;
 const points=new T.Float32BufferAttribute(new Float32Array(15),3);planeGeom.setAttribute('position',points);
 planeGeom.setIndex([0,1,2,0,2,3,0,3,4,0,4,1]);
 const plane=new T.Mesh(planeGeom,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.021,depthWrite:false,color:0xffbb67,blending:T.AdditiveBlending,forceSinglePass:true}));
 plane.frustumCulled=false;plane.renderOrder=3;
 scene.add(lines,focus,path,shift,spokes,candle,waypoint,plane);
 return {scene,ground,bronze,lines,focus,path,spokes,shift,candle,waypoint,plane,points}
}
function plunge(cam,ratio,follow){
 const eye=toV(cam.p),target=toV(cam.a);
 if(follow)eye.sub(target).multiplyScalar(ratio).add(target);
 return {eye,target,f:cam.f*ratio}
}
function angles(eye,at){
 let d=eye.clone().sub(at);
 return {distance:d.length(),az:Math.atan2(d.x,d.z),elevation:Math.asin(cl(d.y/d.length(),-1,1))}
}
function bendCols(th){
 const c=th.ship;
 // The storybook progressively reveals the calf. The movie starts its world
 // line out of frame. Keep that second, unedited blocking in this view.
 c.channel=()=>0;
}
export class Survey{
 constructor(monitor,finder){
  this.monitor=monitor;this.finder=finder;
  this.canvas=document.createElement('canvas');
  this.suffix=-1;
  this.ref=0;this.reset();
  this.which=0;this.ratio=1;this.dolly=true;this.readout={}
 }
 async prepare(active=()=>true){
  const bundle=JSON.parse(document.getElementById('camera-stock').textContent);
  const th=this.th=new Theatre(this.canvas,bundle);
  await th.prepare();
  // A cancelled load must not resize the canvases of a later visit.
  if(!active())return;
  bendCols(th);
  this.set=platform();
  this.plan=new Lens(th.gl,th.world);
  this.outside=new T.OrthographicCamera(-1,1,1,-1,.05,500);
  this.resize()
 }
 resize(w=0,h=0,c=0){
  const rect=this.monitor.getBoundingClientRect(),p=this.finder.getBoundingClientRect();
  let g=this.th.gl;
  const dpr=min(2,devicePixelRatio||1);
  const a=rect.width,b=rect.height,px=min(dpr*1.14,Math.sqrt(1580000/max(1,a*b)));
  this.w=w||max(16,Math.round(a*px));this.h=h||max(16,Math.round(b*px));
  this.u=c||min(1632,max(512,Math.round(p.width*dpr*1.64)));
  this.v=Math.round(this.u/aspect);
  const th=this.th;this.W=max(this.u,this.w);this.H=max(this.v,this.h);
  g.setSize(this.W,this.H,false);
  th.w=this.u;th.h=this.v;th.px=1;th.camera.aspect=this.u/this.v;
  const samples=min(4,g.capabilities.maxSamples);
  th.lens.resize(this.u,this.v,samples);
  this.plan.resize(this.w,this.h,samples);
  if(this.monitor.width!==this.w||this.monitor.height!==this.h){
   this.monitor.width=this.w;this.monitor.height=this.h
  }
  if(this.finder.width!==this.u||this.finder.height!==this.v){this.finder.width=this.u;this.finder.height=this.v}
 }
 reset(){this.az=0;this.el=0;this.zoom=1;this.view=0;this.panX=this.panY=0}
 aim(n){this.reset();this.view=n}
 spin(dx,dy){
  this.az-=dx*.0068;
  this.el=cl(this.el+dy*.0056,-1.98,1.381)
 }
 drag(dx,dy){
  this.panX=cl(this.panX+dx/max(this.monitor.clientWidth,1),-.78,.78);
  this.panY=cl(this.panY+dy/max(this.monitor.clientHeight,1),-.81,.81)
 }
 approach(scale){this.zoom=cl(this.zoom*scale,.48,5.73)}
 gate(t,cam,eye,at,f){
  const index=t.id,{path}=this.set;
  if(this.suffix===index&&this.routeRatio===this.ratio&&this.hold===this.dolly)return;
  this.suffix=index;this.routeRatio=this.ratio;this.hold=this.dolly;
  let points=[],dots=[];
  const a=cuts[index]*24,b=cuts[index+1]*24;
  let prev=null;
  for(let k=a;k<b;k+=1){
   let sample=plunge(sceneAt(k/24).cam,this.ratio,this.dolly).eye;
   if(prev)points.push(prev,sample);
   if((k-a)%12===0||k===b-1)dots.push(sample);
   prev=sample
  }
  path.set(points);this.dots=dots;
  const m=meta.frames[index].frame;
  const target=sceneAt(m/24).cam,mid=plunge(target,1,false);
  const {distance,az,elevation}=angles(mid.eye,mid.target);
  this.reference={f:target.f,distance,az,elevation,center:mid.target};
 }
 guides(t,eye,at,f,right,up,orth){
  const {lines,focus,spokes,plane,points,path,bronze,ground,candle,waypoint,shift}=this.set;
  const {distance}=this.reference,unit=distance;
  const forward=at.clone().sub(eye),length=forward.length();
  const span=length*18/f,height=span/aspect;
  const gate=(x,y)=>at.clone().addScaledVector(right,x*span).addScaledVector(up,y*height);
  const tips=[gate(-1,1),gate(-1,-1),gate(1,-1),gate(1,1)];
  const wire=[],cross=[];
  
  points.setXYZ(0,eye.x,eye.y,eye.z);
  for(let j=0;j<4;j++){
   const v=tips[j];points.setXYZ(1+j,v.x,v.y,v.z);
   wire.push(v,tips[(j+1)%4],eye,v)
  }
  points.needsUpdate=true;
  cross.push(gate(-.055,0),gate(.055,0),gate(0,-.114),gate(0,.114));
  for(let i of [-1,1]){
   cross.push(gate(-1,i/3),gate(-.903,i/3),gate(.903,i/3),gate(1,i/3));
   cross.push(gate(i/3,-1),gate(i/3,-.79),gate(i/3,1),gate(i/3,.79))
  }
  const focusPoint=toV(t.cam.focus);
  waypoint.position.copy(focusPoint);waypoint.scale.setScalar(.0067*unit);
  const marks=[];
  for(let a of this.dots){
   let r=orth.right*.0044;
   marks.push(a.clone().addScaledVector(up,r),a.clone().addScaledVector(up,-r),a.clone().addScaledVector(right,-r),a.clone().addScaledVector(right,r))
  }
  const pin=at.clone().lerp(eye,.408);
  const y=min(at.y-.291*unit,eye.y-.235*unit,t.room?-7.893:-5.7);
  const floorPoints=[];
  for(let origin of [at,eye])for(let j=0;j<28;j++){
   const a=origin.clone(),b=origin.clone();
   a.y=mix(y,origin.y,j/28);b.y=mix(y,origin.y,(j+.517)/28);
   floorPoints.push(a,b)
  }
  ground.position.set(pin.x,y,pin.z);
  ground.scale.setScalar(unit*.629);
  candle.position.copy(eye);candle.scale.setScalar(unit*.0081);
  bronze.position.copy(eye);bronze.quaternion.copy(this.th.camera.quaternion);
  bronze.scale.setScalar(unit*.0987);
  bronze.spin(this.n);
  lines.set(wire);focus.set(cross);spokes.set(marks);shift.set(floorPoints)
 }
 copy(dst,w,h){
  const g=dst.getContext('2d',{alpha:false});
  g.drawImage(this.canvas,0,this.H-h,w,h,0,0,w,h)
 }
 port(w,h){
  const th=this.th;th.world.uSize.value.set(w,h);
  th.world.uScale.value=cl(Math.sqrt(w*h/1.73e6),.619,2.33);
  th.gl.setViewport(0,0,w,h)
 }
 draw(n){
  this.n=n;
  const th=this.th,t=sceneAt(n/24),cam=t.cam,fx=t.state;
  this.t=t;
  const {eye,target:at,f}=plunge(cam,this.ratio,this.dolly);
  this.gate(t,cam,eye,at,f);
  const ref=this.reference;
  const st={...fx,room:Number(t.room),sheet:fx.sky>.61?1:0,
   luna:[.787+.00055*(t.t-34)-.091*fx.sky,.246-.207*fx.sky],bokeh:.48};
  if(t.id===0)st.letterStage=t.t;
  if(t.id>=16)st.pen=t.t-89.25;
  this.port(this.u,this.v);
  th.draw({...cam,p:eye.toArray(),lens:f},st);
  this.copy(this.finder,this.u,this.v);
  const phi=th.camera.quaternion,up=V(0,1,0).applyQuaternion(phi),right=V(1,0,0).applyQuaternion(phi);
  this.readout={f,base:cam.f,ap:cam.ap,index:t.id,dist:eye.distanceTo(toV(cam.focus)),scale:eye.distanceTo(at),p:eye,a:at};
  const {distance,az,elevation}=ref,ext=distance;
  const center=at.clone().lerp(eye,.451);
  if(this.view===2)center.lerp(at,.717);
  let yaw=az+(this.view===1?1.54:1.021)+this.az;
  let pitch=cl((this.view===1?1.569:mix(.504,.239,sm(.24,1.06,elevation)))+this.el,-1.29,1.568);
  const ratio=this.w/this.h;
  const factor=1.56+max(.0,this.ratio-1)*(this.dolly?1.08:.25);
  let span=ext*max(factor/ratio,1.13+(t.room?.16:0))*max(.833,Math.sqrt(43/ref.f))/this.zoom;
  if(this.view===2)span*=.622;
  const side=direction(yaw,0),horizontal=V(cos(yaw),0,-sin(yaw));
  const vertical=V(-side.x*sin(pitch),cos(pitch),-side.z*sin(pitch));
  center.addScaledVector(horizontal,-span*this.panX*ratio).addScaledVector(vertical,span*this.panY);
  let o=this.outside;
  o.position.copy(center).addScaledVector(direction(yaw,pitch),177);o.lookAt(center);
  o.left=-span*ratio*.5;o.right=-o.left;o.top=span*.5;o.bottom=-o.top;
  o.updateProjectionMatrix();o.updateMatrixWorld(true);
  this.guides(t,eye,at,f,right,up,o);
  this.port(this.w,this.h);
  this.set.scene.add(th.ship.root);
  // The survey view includes both whales even when the viewing camera
  // is pointed at the stationmaster. The glass can still catch the light.
  th.ship.ferry.visible=true;th.ship.young.visible=true;
  th.ship.cabinet.visible=t.room;
  th.world.uDay.value=.221;th.world.uLive.value=.962;
  this.plan.paint(this.set.scene,o,{sky:.2,bloom:.26});
  this.copy(this.monitor,this.w,this.h);
 }
 destroy(){
  if(!this.th||this.released)return;
  this.released=true;
  let materials=new Set,geo=new Set,textures=new Set();
  for(let s of [this.th.scene,this.set?.scene,this.th.lens?.scene,this.plan?.scene]){
   s?.traverse(o=>{if(o.material)materials.add(o.material);if(o.geometry)geo.add(o.geometry)})
  }
  for(let m of materials)if(m.uniforms)for(let v of Object.values(m.uniforms))if(v?.value?.isTexture)textures.add(v.value);
  for(let m of materials)m.dispose();
  for(let g of geo)g.dispose();
  for(let t of textures)t.dispose();
  for(let l of [this.th.lens,this.plan])if(l){
   l.primary.dispose();l.bloom.forEach(r=>r.dispose());l.finish.dispose();l.blur.dispose()
  }
  this.th.gl.dispose();
  if(!this.th.gl.getContext().isContextLost())this.th.gl.forceContextLoss()
 }
}
