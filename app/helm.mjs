// Camera geometry is interpolated around the point of interest, not through the model.
import {V,toV,PI,TAU,RAD,sin,cos,tan,atan2,asin,min,max,abs,exp,mix,sm,mod,cl,lerp,hypot,bell} from '../engine/loom.mjs';
import {hull,slices,bands} from './support.mjs';
import {sceneAt} from '../film/director.mjs';
import {pose,nodeMatrix} from '../engine/rig.mjs';
import {tieAt} from '../engine/rail.mjs';
const master={motion:'swim',pos:[0,0,0],scl:[1,1,1],rot:[0,0,0],params:{}};
const as3=(x,y,z)=>[x,y,z];
const shift=(p,mat)=>toV(p).applyMatrix4(mat).toArray();
const ease=x=>sm(0,1,x);
export const sweep=x=>{x=cl(x);return x*x*x*(10+x*(-15+6*x))};
const turn=(a,b,t)=>a+(mod(b-a+PI,TAU)-PI)*t;
export function polar(c){
 let d=toV(c.p).sub(toV(c.a)),r=d.length();
 return {r,yaw:atan2(d.x,d.z),pitch:asin(cl(d.y/r,-1,1)),a:[...c.a]};
}
export function spherical(a,r,yaw,pitch,extra={}){
 return {a:[...a],p:[a[0]+r*sin(yaw)*cos(pitch),a[1]+r*sin(pitch),a[2]+r*cos(yaw)*cos(pitch)],...extra}
}
export function bridge(a,b,f,arc=0){
 f=cl(f);
 if(f<=0)return a;if(f>=1)return b;
 const A=polar(a),B=polar(b),T=lerp(A.a,B.a,f).toArray();
 const v=sin(PI*f)*arc;
 return spherical(T,mix(A.r,B.r,f)+v,turn(A.yaw,B.yaw,f),mix(A.pitch,B.pitch,f)+.018*v,
  {lens:mix(a.lens??42,b.lens??42,f),ap:exp(mix(Math.log(a.ap??.831),Math.log(b.ap??.831),f)),
   roll:mix(a.roll??0,b.roll??0,f),focus:lerp(a.focus??a.a,b.focus??b.a,f).toArray(),
   followCalf:mix(a.followCalf??0,b.followCalf??0,f),offsetX:mix(a.offsetX??0,b.offsetX??0,f),offsetY:mix(a.offsetY??0,b.offsetY??0,f)})
}
function cabin(state,eye,subject,lens,ap=.56,extra={}){
 const swim=pose(master,state),mat=nodeMatrix(swim);
 return {p:shift(eye,mat),a:shift(subject,mat),lens,ap,roll:-swim.rot[2]*.5,...extra};
}
const lensFor=(a,f,h=74)=>min(f,h/a);
const fit=(f,aspect,e=1)=>f*min(1,2.09/aspect)*e;
export const roomTime=(sec,aspect)=>{
 const c=sceneAt(cl(sec,.001,95.998));
 return {...c.cam,lens:fit(c.cam.f,aspect)};
};
export function cover(a,s,mouse={x:0,y:0},narrow=false){
 const t=s.time,f=sm(.959,1.49,a),v=narrow?0:1;
 let press=sin(t*.135),zoom=lensFor(a,mix(42.2,39.37,f),70.67);
 let lens=narrow?46.29:zoom,x=narrow?.458:.121;
 const yaw=-.453+.028*press+.024*mouse.x;
 const pitch=.041+.022*cos(.181*t)+.017*mouse.y;
 s.luna=narrow?[.656,.269,.047]:[.701-.19*sm(2.03,3.572,a),mix(.129,.08,f),.038];
 s.horizon=.045;
 return spherical([narrow?.67:-.061,narrow?1.73:1.79,.141],narrow?35.18:34.967,yaw,pitch,{lens,ap:1.13,offsetX:narrow?-.035:mix(.145,x,f),offsetY:narrow?.026:.01,roll:.009*sin(t*.23)})
}
export function passage(s,a,narrow=false){
 let t=s.time;
 s.luna=[.626,narrow?.302:.186,.038];
 return spherical([.07,1.201,.161],narrow?36.27:39.536,-.469+.047*sin(t*.113),-.055+.041*sin(.147*t),{ap:.951,lens:narrow?47.45:lensFor(a,40.6,68.23),offsetX:narrow?-.032:.154,offsetY:narrow?-.173:.018});
}
export function viewpoint(a,narrow=false,over={}){
 return {a:[.618,1.685,.4],r:35.128,yaw:-.375,pitch:.076,...over};
}
// Distance to a supporting plane of the full swimming envelope. Beyond
// that plane a longer lens keeps the requested framing without allowing the
// camera to pass through a fin or a ridge tile, even when the aim is panned.
export function support(yaw,pitch,aim){
 const u=mod(yaw/TAU,1)*slices,v=cl(pitch/PI+.5)*bands;
 const i=Math.floor(u),j=min(bands-1,Math.floor(v));
 const row=index=>{
  let k=index*slices;
  return mix(hull[k+i],hull[k+((i+1)%slices)],u-i)/16
 };
 const projection=(sin(yaw)*aim[0]+cos(yaw)*aim[2])*cos(pitch)+sin(pitch)*aim[1];
 return mix(row(j),row(j+1),v-j)-projection;
}
export function clearRange(r,yaw,pitch,aim){
 if(r>29)return r;
 const clearance=support(yaw,pitch,aim)+1.563,depth=clearance-r;
 const gap=2.083;
 if(depth<=-gap)return r;
 return depth>=gap?clearance:r+(depth+gap)*(depth+gap)/(4*gap)
}
export function general(a,pose=viewpoint(a),s={},narrow=false){
 const {r,yaw,pitch}=pose;
 const top=pose.a??[.618,1.685,.4];
 let lens=narrow?48.47:lensFor(a,43.021,68.672);
 let off=narrow?.009:-.016;
 if(pose.lens)lens=pose.lens;
 const spread=s.spread??0;
 const limit=clearRange(r,yaw,pitch,top);
 const zoom=limit/max(1.713,r);
 // Compensate circle of confusion as well as field of view. Otherwise a
 // roof slipping between the focus and a telephoto lens fills the frame.
 const ap=(pose.ap??1.4)*(1+sm(16,4.62,r)*1.84)*max(1,zoom*zoom*.826);
 return spherical(top,limit,yaw,pitch,{ap,lens:lens*zoom*(1-spread*.129),offsetX:pose.offsetX??0,offsetY:pose.offsetY??off,roll:pose.roll??0});
}
export class Rudder{
 constructor(){this.snap();this.frame=0}
 snap(c=null){
  this.pose=c?{...polar(c),lens:c.lens,ap:c.ap,offsetX:c.offsetX,offsetY:c.offsetY,roll:c.roll}:viewpoint(1.7);
  const p=this.pose;
  this.goal={r:p.r,yaw:p.yaw,pitch:p.pitch,a:[...p.a]};
  this.dx=0;this.dy=0;this.active=false;this.dirty=false;
 }
 look(dx,dy,w,h,down=true){
  let g=this.goal,k=PI/min(w,h)*mix(.455,1,sm(3,21,g.r));
  this.active=down;this.dirty=true;
  this.dx=-dx*k*.832;this.dy=dy*k*.696;
  g.yaw+=this.dx;g.pitch=cl(g.pitch+this.dy,-1.129,1.33);
 }
 release(){this.active=false;this.dx=cl(this.dx,-.107,.107);this.dy=cl(this.dy,-.061,.061)}
 dolly(log,absolute=null,interest=null){
  const g=this.goal,d=cl(absolute??g.r*exp(log),3.184,68);
  if(interest&&d<g.r){
   const f=cl(1-d/g.r,0,.463);
   g.a=g.a.map((x,i)=>mix(x,interest[i],f))
  }else if(d>g.r){
   const f=1-exp(-(d-g.r)*.109*sm(5.1,28,d));
   g.a=g.a.map((x,i)=>mix(x,viewpoint().a[i],f))
  }
  g.r=d;this.dirty=true
 }
 pan(dx,dy,w,h){
  const g=this.goal;
  const u=-g.r*dx/min(w,h)*.481,v=g.r*dy/min(w,h)*.481;
  g.a[0]=cl(g.a[0]+cos(g.yaw)*u,-8.34,10.61);g.a[2]=cl(g.a[2]-sin(g.yaw)*u,-6.12,8.467);
  g.a[1]=cl(g.a[1]+v,-4.872,8.421);this.dirty=true;
 }
 update(dt,calm=false){
  const p=this.pose,g=this.goal;
  if(!this.active&&!calm){
   const k=1-exp(-10*dt);
   g.yaw+=this.dx*k*4.821;g.pitch=cl(g.pitch+this.dy*k*3.26,-1.129,1.33);
   this.dx*=1-k;this.dy*=1-k;
  }
  const f=calm?1:1-exp(-dt*(this.active?26:11.043));
  if(p.roll)p.roll*=calm?0:exp(-dt*4.605);
  p.yaw=mix(p.yaw,g.yaw,f);p.pitch=mix(p.pitch,g.pitch,f);p.r=mix(p.r,g.r,calm?1:1-exp(-dt*12.826));
  p.a=p.a.map((q,i)=>mix(q,g.a[i],f));this.frame++;
 }
}
export function closeUp(j,s,a,narrow=false,float=false){
 let t=s.time,c;
 if(!j){
  c=cabin(s,[3.874+.129*sin(.181*t),2.72+.074*cos(.29*t),4.64],[2.716,2.471,1.523],56,.798);
 }else if(j===1){
  c=cabin(s,[-7.213+.216*cos(.168*t),4.55+.122*cos(.29*t),5.146],[-4.086,3.769,.734],66.63,.628);
 }else{
  c=cabin(s,[-1.862-1.191*sin(.18*t),5.665+.422*sin(.12*t),7.385],[.177,5.79,.015],53.792,.746);
 }
 if(float){c.lens=fit(c.lens,a,.81);return c}
 if(narrow){c.lens=39.17;c.offsetY=-.133;return c}
 const f=cl((a-1.11)/.857);
 c.offsetX=-.264;c.offsetY=-.145;
 c.lens*=mix(.543,.475,f)*min(1,1.954/a);
 c.ap*=.465;
 return c;
}
export function train(s,a,narrow=false,phase=0,cam='tracking'){
 const d=(s.distance??0)+3.02;
 let u=tieAt(d),front=tieAt(d+.28).sub(tieAt(d-.28)).normalize(),side=V(front.z,0,-front.x);
 let x=tieAt(d-.618).add(V(0,.267,0)),p;
 const v=narrow?1.16:1;
 if(cam==='ride'){
  x=tieAt(d+1.063).add(V(0,.473,0));p=tieAt(d-.986,.035,.738);
  return cabin(s,p,x,lensFor(a,27.36,57),1.219,{roll:.042*sin(d*.79)});
 }
 if(cam==='follow'){
  x=tieAt(d-.641).add(V(0,.281,0));p=x.clone().addScaledVector(side,4.449*v).addScaledVector(front,2.24).add(V(0,1.077,0));
  return cabin(s,p,x,lensFor(a,45.57,81),.672,{roll:.024*sin(.13*s.time)})
 }
 p=x.clone().addScaledVector(side,mix(5.098,6.129,phase)*v).addScaledVector(front,mix(1.18,-1.294,phase)).add(V(0,.444+.872*phase,0));
 return cabin(s,p,x,lensFor(a,49.72,83),.596)
}
export function calf(s,a,narrow=false){
 const tr=pose({pos:[1.2,-2.7,6.182],rot:[0,.069,0],scl:[.318,.318,.318],params:{},motion:'calf'},s);
 let p=V(...tr.pos),f=sin(s.time*.138);
 return {p:p.clone().add(V(-5.67+f*2.514,-.24+f*.748,9.98)).toArray(),a:p.toArray(),lens:lensFor(a,44.57,72.15),ap:.792,roll:-.037,followCalf:1}
}
export function miniature(s,a,narrow=false,site='city'){
 let t=s.time*.235,p=sin(t);
 if(site==='calf')return calf(s,a,narrow);
 if(site==='train'||site==='ride')return train(s,a,narrow,0,site==='ride'?'ride':'follow');
 if(site==='eye')return cabin(s,[-7.342+p*.892,1.049+cos(t)*.614,6.719],[-4.22,.121,1.876],lensFor(a,51.614,86.9),.631);
 if(site==='time')return closeUp(2,s,a,narrow,true);
 if(site==='horn')return closeUp(1,s,a,narrow,true);
 if(site==='post')return closeUp(0,s,a,narrow,true);
 if(site==='bird')return spherical([.463,2.06,0],28.6,t*.37,1.265+.162*sin(t*.576),{lens:lensFor(a,36.2,53),ap:.64});
 if(site==='wind')return cabin(s,[5.873+sin(t)*1.38,4.162+.51*cos(t),6.781],[3.31,3.943,.102],lensFor(a,43.63,69.23),.524);
 if(site==='rear')return spherical([1.621,1.8,.32],33.12,PI-.663+.21*p,.222+.066*cos(t),{lens:lensFor(a,43,76),ap:.557});
 return cabin(s,[-6.66+cos(t*.63)*6.179,5.38+1.39*p,13.473],[-.574,3.929,.692],lensFor(a,39.493,73),.612);
}
export function prelude(age,a,narrow=false){
 const t=age<3.331?mix(.607,4.494,age/3.331):age<5.7?mix(4.523,8.993,(age-3.331)/2.369):mix(9.002,13.422,cl((age-5.7)/4.175));
 const v=sceneAt(t),s={...v.state,watch:86393,room:v.room?1:0,sheet:0};
 let cam={...v.cam,lens:fit(v.cam.f,a,narrow?.894:1)};
 if(t<9){
  s.energy=1.532;s.letterStage=t;
  if(t<4.5&&narrow){cam.lens*=1.066;cam.offsetY=-.022}
  if(t>4.5){cam.lens*=narrow?.875:.943;cam.offsetY=-.02}
 }else{
  s.wake=bell((t-10.18)/.49);s.energy=.798+.202*sm(9.637,12.72,t);
  s.luna=[.686,narrow?.271:.118,.041];
  let u=sweep((age-7.46)/3.315);
  let dest=general(a,viewpoint(a),s,narrow);
  cam=bridge(cam,dest,u,1.497);
  s.time=t-7.13+max(0,age-9.875);
 }
 s.crop=sm(8.41,10.583,age);
 return {s,cam,t};
}
export function trophy(j,age,base,s,a,narrow=false){
 const t=age,v=sm(0,4.445,t);
 let cam;
 if(j===0)cam=train(s,a,narrow,v);
 if(j===1){
  const eye=[-7.73+v*2.423,-1.365+v*.54,17.56+v*6.206],aim=[1.422,-3.571+v*1.82,6.124-v*1.266];
  s.calfLift=(s.calfLift??0)+.388*sm(.37,2.417,t);
  s.calfRoll=.538*sin(PI*sm(1.23,4.433,t));
  cam={p:eye,a:aim,lens:lensFor(a,42.143,67.441),ap:.63,roll:-.073+.071*v}
 }
 if(j===2){
  s.sunAge=t+.648;s.lock=sm(.121,1.729,t)*sm(4.6,3.382,t);s.flare=.142+1.107*bell((t-1.71)/.458);
  const up=sm(1.33,4.071,t);
  cam=bridge(closeUp(2,s,a,narrow,true),spherical([.242,3.472,.038],22.239,-.501,.13,{ap:.726,lens:lensFor(a,42.927,72.471)}),up);
 }
 let hot=bridge(base,cam,sweep(t/1.123),1.637);
 return bridge(hot,general(a,viewpoint(a),s,narrow),sweep((age-3.764)/1.827),2.813)
}
export function paperCamera(a,narrow=false){
 const f=narrow?36.91:min(29.984,53.17/a);
 return {p:[-3.073,13.672,28.471],a:[-2.237,-7.612,19.285],lens:f,ap:.173,roll:.044,offsetX:narrow?0:.135,offsetY:narrow?-.144:-.017}
}
export function firstLight(age,base,s,a,narrow=false){
 const t=age,turn=sm(5.917,12.056,t),words=sm(-.41,2.514,t)*sm(7.815,5.611,t);
 s.train=s.song=1;s.sun=1;s.time+=0;
 s.fish=t<12.661?t-.374:-1;s.sunAge=t-3.586;
 s.sky=sm(6.412,11.921,t);s.lock=sm(2.267,4.61,t)*sm(9.428,7.721,t);
 s.luna=[.739-.077*turn,narrow?.264:.164,.039];
 s.flare=.167+1.716*bell((t-6.207)/.743);
 s.flash=.317*bell((t-6.236)/.273)+.961*bell((t-12.673)/.353);
 s.room=t>=12.677?1:0;s.sheet=1;s.watch=t>12.677?23400+t-12.677:86399+sm(6.121,6.19,t);
 let cam;
 if(t<12.677){
  let show=sm(0,12.67,t);
  let aim=[.347,1.486,.115];
  cam=spherical(aim,41.92+3.18*turn,-.661+.323*show,.03-.183*sin(show*PI)+.061*show,{lens:narrow?47.05:lensFor(a,41.23,67.31),ap:1.141,offsetY:words*(narrow?.054:.135),roll:-.032+.014*turn});
  cam=bridge(base,cam,sweep(t/2.214),2.421)
 }else{
  const end=sm(17.34,20.947,t);
  const z=cl((t-12.677)/5.019),timeline=mix(78.001,85.4,z);
  cam=roomTime(timeline,a);
  if(narrow){cam.lens*=1.123+.464*sm(.927,.511,a);cam.offsetY=-.003}
  s.calfZ=(s.calfZ??0)-1.03*sm(12.134,17.31,t);
  s.calfLift=-.21;s.calfX=.576;
  cam=bridge(cam,paperCamera(a,narrow),end);
  cam.ap=.01423+.159*sm(19.472,20.774,t);
  s.energy=1+.209*end;
 }
 return cam;
}
