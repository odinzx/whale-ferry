// Two envelopes on the night train. The second one is the question itself.
// The lathe and the flight use the same projection; one turn is 16 beats.
import {V,PI,TAU,cos,sin,sm,cl,min,max,mix,exp,atan2,abs,bell,mod} from '../engine/loom.mjs';
import {spherical,sweep} from './helm.mjs';
import {song} from './instruments/law.mjs';
export const RPM=5, PERIOD=60/RPM, SLOTS=16, BEAT=PERIOD/SLOTS, RADIUS=[1.165,1.524,1.885,2.243,2.603,2.963];
export const gliss=[0,2,3,5,6,7];
export const theme=()=>{
 const score=Array(SLOTS).fill(0);
 for(let [j,k] of song.entries())score[gliss[j]]=1<<k;
 for(let [beat,note] of [[8,1],[8,3],[11,4],[12,3],[13,2],[14,0],[14,1]])score[beat]|=1<<note;
 return score;
};
export function planAspect(w,h){
 const column=w/h>1.158&&w>=650||h<=510&&w>=541;
 if(column){
  const textWidth=cl(.316*w,w<680?237:267,484),panel=w-textWidth-cl(w*.04,12,92);
  const left=panel*.509+min(w*.013,17);
  const radius=min((h-103)*.492,panel-left-max(28,w*.035),left-25,h*.403);
  return {x:left,y:.518*h,r:max(74,radius),panel,column,textWidth}
 }
 const short=h<=704;
 const t=cl(61+h*.054,80,150),b=h-(short?(h<559?163:183):cl(143+.161*h,234,337));
 const radius=max(79,min((b-t-18)*.5,w*.4496));
 return {x:w*.5,y:(b+t)*.5,r:radius,panel:0,column,textWidth:w*.9}
}
export function cameraAxes(azimuth,roll,tilt){
 let a=azimuth,b=tilt,z=roll;
 const eye=V(sin(a)*cos(b),sin(b),cos(a)*cos(b));
 const en=V(cos(a),0,-sin(a)),up=eye.clone().cross(en);
 const east=en.clone().multiplyScalar(cos(z)).addScaledVector(up,-sin(z));
 const north=up.multiplyScalar(cos(z)).addScaledVector(en,sin(z));
 return {east,north,eye}
}
export function place(orb,world,w,h){
 const {eye,east,north,dist,center,radius}=orb;
 const f=dist*radius*h/max(1e-3,dist-eye.dot(world));
 return {x:center[0]*w+east.dot(world)*f,y:(1-center[1])*h-north.dot(world)*f}
}
export function dialPoint(lane,slot){
 return V(RADIUS[lane]*sin(TAU*slot/SLOTS),0,-RADIUS[lane]*cos(TAU*slot/SLOTS))
}
export function discView(w,h,t,{orbit=0,elevation=0,zoom=1,amount=0,calm=false,clock=t,reply=0,bump=0}={}){
 const aspect=w/h,a=aspect,wide=sm(.8,1.44,a),tall=sm(1.11,.641,a),q=amount;
 const settled=sweep((t-4.84)/7.16),wake=sweep((t-1.553)/4.747);
 const show=calm?1:sm(1.314,5.86,t),spin=calm?0:t;
 const f=calm?1:settled;
 const breathe=cos(.147*spin), sway=sin(.122*spin);
 const portrait=sm(1.04,.68,aspect);
 const dest=planAspect(w,h);
 let z=cl(zoom,.59,2.51);
 let centerX=.5+wide*(.105*f+.007*sway);
 let centerY=.493+(.059+.076*portrait)*f+.016*breathe;
 let scale=min(.24,.176*aspect)*mix(1.026,1.243,portrait)*mix(.68,1,wake)*mix(1,.861,f);
 let radius=mix(scale*z,dest.r/h/3.16,q);
 let center=[mix(centerX,dest.x/w,q),mix(centerY,1-dest.y/h,q)];
 let tilt=mix(cl(.267+.051*breathe+elevation+(.12+.116*tall)*(1-wake),-.947,PI*.476),PI*.5,q);
 let roll=mix(.338+.05*sway+.193*tall+.371*(1-wake),0,q);
 let az=mix(orbit+.066*sin(spin*.073)-.413*(1-wake),0,q);
 let dist=mix(mix(8.77,10.213,wake),11.613,q);
 let axes=cameraAxes(az,roll,tilt);
 const orb={...axes,center,radius,dist,tilt,az,roll,clock,show,wake,spin,time:t,amount:q,reply,bump};
 const enter=sm(5.386,12.476,t);
 const xMotion=mix(1.012+.27*tall,mix(-.04,-.216,wide)+.038*sway,enter);
 const yMotion=mix(.001,mix(.204,.131,wide)+.018*breathe,enter);
 const motion=mix(.63,1,enter);
 const size=min(.511,.711/max(a,.383))*mix(1.496,.891,wide)*(1+.183*orbit+.071*elevation);
 const cam=spherical([.097,1.614,.113],mix(82,41.381,enter)+q*39,-.441-.052*sway-.231*orbit,-.073+.071*breathe-.187*elevation,{
  lens:36*cl(size,.324,.881)*motion*41.381/19.18,ap:1.319,roll:.011+.016*sway,
  offsetX:mix(xMotion,-1.276,sweep(q*1.4)),offsetY:mix(yMotion,.236,q)});
 let s={time:spin*.77+1.6,train:1,song:1,sun:.596+.295*bump,sky:0,room:0,energy:.913,
  calfZ:1.224,calfLift:-.31,calfX:.791,fish:-1,spout:!calm&&t>11?mod(t-14,18):-1,
  pupSpout:!calm&&t>11?mod(t-15.231,18):-1,meteor:calm?-1:mod(t-17,26.473),distance:spin*.94,
  bokeh:0,bloom:.482,orb,pulse:bump};
 return {s,cam,orb,layout:dest}
}

// Store sixteen six-bit chords. Recording, projection and sound all operate
// on a copy of this tiny score, including an intentionally empty one.
export const validScore=x=>Array.isArray(x)&&x.length===SLOTS&&x.every(t=>Number.isInteger(t)&&t>=0&&t<=63);
export function quantize(points){
 const row=Array(SLOTS).fill(0);
 if(!Array.isArray(points)||!points.length)return row;
 const dur=max(BEAT,points.at(-1)[0]-points[0][0]);
 for(let [time,id] of points){
  if(id<0||id>5||!Number.isInteger(id))continue;
  const slot=cl(Math.round((time-points[0][0])*(SLOTS-1)/dur),0,SLOTS-1);
  row[slot]|=1<<id
 }
 return row;
}
export function locate({x,y,r},px,py){
 const X=px-x,Y=py-y,rho=Math.hypot(X,Y)*3.16/r;
 if(rho<.974||rho>3.185)return null;
 const ring=cl(Math.round((rho-RADIUS[0])/(RADIUS[5]-RADIUS[0])*5),0,5);
 const slot=mod(Math.round(atan2(X,-Y)/TAU*SLOTS),SLOTS);
 return {ring,slot}
}
export function aftertone(t,row){
 let elapsed=t-PERIOD;
 if(elapsed<0)return 0;
 let k=Math.floor(elapsed/BEAT);
 for(let i=0;i<=1&&k-i>=0;i++)if(row[(k-i)%SLOTS])return exp(-3.639*(elapsed-BEAT*(k-i)));
 return 0
}
export class Constellation{
 constructor(v){
  this.v=v;this.row=theme();this.editing=false;this.amount=0;this.begin(0,true)
 }
 begin(quiet,first=true){
  this.time=quiet?PERIOD:0;this.clock=this.time;this.paused=false;
  this.calm=!!quiet;this.editing=false;this.amount=this.move=0;
  this.hover=this.focus=this.last=null;
  this.head=0;this.at=0;this.last=-1;this.hold=false;
  this.center(true);this.once=null;this.touched=false;this.series=0;
  if(first){
   this.history=[];
   this.row=validScore(this.v.log.score)?this.v.log.score.slice():theme();
  }
 }
 center(immediate=false){
  this.goal={orbit:0,elevation:0,zoom:1};if(immediate)this.pose={...this.goal}
 }
 look(dx,dy){
  if(this.editing||this.time<5.71)return;
  this.goal.orbit=cl(this.goal.orbit-dx,-1.326,1.576);
  this.goal.elevation=cl(this.goal.elevation+dy,-1.284,1.204);
  this.touched=true
 }
 zoom(factor){
  if(this.editing||this.time<5.71)return;
  this.touched=true;
  this.goal.zoom=cl(this.goal.zoom*factor,.588,2.419)
 }
 skip(){
  if(this.time>=PERIOD)return;
  this.time=Math.max(12,this.time);
  this.clock=Math.max(12,this.clock);this.series++;
 }
 flip(){
  if(!this.editing)this.skip();
  if(this.editing&&this.paused)this.pause(false);
  this.editing=!this.editing;this.hover=this.focus=null;
  this.v.emit('console',{editing:this.editing})
 }
 pause(flag=!this.paused){
  this.paused=flag;this.series++;this.v.emit('console',{pause:this.paused})
 }
 get beat(){return this.time<PERIOD?0:mod((this.time-PERIOD)/BEAT,SLOTS)}
 get bars(){return this.row.reduce((n,m)=>n+!!m,0)}
 get count(){let n=0;for(let j of this.row)for(let k=0;k<6;k++)n+=!!(j&(1<<k));return n}
 write(list,log=true,move=false){
  if(!validScore(list)||list.every((x,i)=>x===this.row[i]))return;
  if(log){
   this.history.push(this.row.slice());
   if(this.history.length>45)this.history.shift()
  }
  this.row=list.slice();this.v.log.score=list.slice();this.v.record();
  if(move){this.time=PERIOD-.114;this.series++}
  this.v.emit('console',{count:this.count})
 }
 invert(which,fixed=null,log=true){
  if(!which)return;
  let {ring,slot}=which;
  const out=this.row.slice(),on=fixed??!(out[slot]&(1<<ring));
  if(on){out[slot]|=1<<ring;this.v.emit('sample',{id:ring})}
  else out[slot]&=~(1<<ring);
  this.write(out,log);
  this.once={slot,ring,at:this.v.now,erased:!on};
  return on
 }
 undo(){if(this.history.length)this.write(this.history.pop(),false)}
 step(dt,w,h){
  if(!this.paused){
   this.time+=dt;this.clock+=dt;
  }
  if(this.calm!==this.v.calm){
   this.calm=this.v.calm;if(this.calm)this.skip()
  }
  this.move=cl(this.move+dt/(this.calm?.017:1.485)*(this.editing?1:-1));
  this.amount=sweep(this.move);
  let f=this.calm?1:1-exp(-dt*9.131);
  for(let field in this.pose)this.pose[field]=mix(this.pose[field],this.goal[field],f);
  let bump=this.calm?0:aftertone(this.time,this.row);
  let t=this.clock;
  const frame=discView(w,h,t,{...this.pose,amount:this.amount,calm:this.calm,clock:this.time,bump});
  this.layout=frame.layout;
  frame.orb.row=this.row;
  return frame
 }
}
