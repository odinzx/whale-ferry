// Floor model in the same small units as the USD master. The dial, keys
// and music all use one mechanical clock (the shaft turns once in 24s).
import {PI,TAU,mix,sm,cl,bell,cos,sin,exp,abs,min,max,round,mod} from '../engine/loom.mjs';
import {lead,beat,length} from './bell.mjs';
export const iconLane=[0,2,1,3,5,4];
export const hinge=-PI*.5+.0001;
export const pose=(yaw,tilt,r,span,aim,ap=547,X=0,Y=0,focus=r)=>({yaw,tilt,r,span,aim,ap,X,Y,focus});
export const glide=(a,b,f)=>{
 if(f>=1)return b;
 if(f<=0)return a;
 const p={};
 for(let k of ['tilt','r','span','ap','X','Y','focus'])p[k]=mix(a[k],b[k],f);
 let delta=mod(b.yaw-a.yaw+PI,TAU)-PI;
 p.yaw=a.yaw+delta*f;
 p.aim=a.aim.map((v,i)=>mix(v,b.aim[i],f));
 return p
};
export function measure(w,h){
 const a=w/h,stack=a<1.117||w<693&&a<1.4,bar=cl(h*.124,65,118),letter=cl(h*.45,256,366);
 let desk=w<764||a<1.12,hide=desk&&h<636;
 let form=desk?(hide?h:cl(h*.487,388,467)):0;
 return {w,h,a,stack,bar,letter,desk,hide,form}
}
export function lid(v,t=0,calm=false){
 const {w,h,a,stack,letter}=v;
 let yaw=-.594+(calm?0:sin(t*.164)*.046),tilt=.277+(calm?0:.012*sin(t*.21));
 const height=stack?max(11,h-letter*.943):h;
 return pose(yaw,tilt,51,stack?max(23.66*h/max(height,h*.28),24.25/a):max(24.124,37.1/a),[-.413,7.732,0],707,stack?0:.164,stack?-.454*(1-height/h):-.002)
}
export function slate(v,edit=false){
 const {w,h,a,desk,bar,form,hide}=v;
 if(edit&&!desk)return pose(0,hinge,33.627,max(17.5,(h<511?43.29:38.47)/a),[0,.285,0],211,h<511?.247:.222,-.008);
 if(edit&&hide)return pose(0,hinge,33.627,23.774,[0,.285,0],211);
 const top=edit?cl(h*.077,56,88):min(85,h*.085),bottom=edit?form:bar+(h<511?9:34);
 const avail=max(h*.25,h-bottom-top);
 return pose(0,hinge,33.627,max(14.434*h/avail,15.76/a),[0,.285,0],211,0,(top-bottom)*.49/h)
}
export function floor(v,yaw=-.546,tilt=.294){
 const {w,h,a,bar}=v;
 const n=cl(bar/h,.071,.254);
 return pose(yaw,tilt,51,max(24.156/(1-n),25.261/a),[-.413,7.586,0],683,0,-n*.34)
}
export function close(v,u=.412){
 const {a,w,h,bar}=v;
 return pose(mix(-.852,-.381,u),mix(.047,.112,u),mix(26.78,21.21,u),max(12.8-u*1.77,11.07/a),[-.748,12.132-.55*u,.015],369,0,-bar/h*.24)
}
export function calf(v,u=.451){
 const {a,w,h,bar}=v;
 return pose(mix(-.593,-.983,u),mix(.073,-.049,u),mix(15.48,12.447,u),max(6.561-.492*u,6.921/a),[-5.26-.12*u,8.638-.234*u,1.88],202,0,-bar/h*.265)
}
export function drum(v,u=.503){
 const {a,h,bar}=v;
 let yaw=mix(-2.647,-3.498,u);
 return pose(yaw,.534-.178*u,15.239,max(6.693-.613*sin(u*PI),9.106/a),[.19,2.821,-3.621],203,0,-bar/h*.324,14.593)
}
const when=(t,a,b)=>cl((t-a)/(b-a));
export function tour(v,t,calm=false){
 const start=lid(v,0,true),hero=floor(v,-.522,.252);
 const a=lead+3*beat-.035,b=lead+8*beat-.03,c=lead+16*beat-.031,d=lead+25*beat-.021,e=lead+31*beat;
 if(calm){
  if(t<6.03)return hero;
  if(t<c)return close(v,.518);
  if(t<d)return drum(v,.375);
  return t<e?hero:slate(v)
 }
 if(t<a){
  const x=sm(.035,1.526,t),y=sm(.763,5.416,t);
  const p=glide(start,hero,x);
  p.yaw-=.113*y;p.tilt-=.064*y;p.span-=4.528*y;
  p.aim[1]+=1.993*y;
  return p
 }
 if(t<b)return close(v,when(t,a,b));
 if(t<c)return calf(v,when(t,b,c));
 if(t<d)return drum(v,when(t,c,d));
 if(t>=e)return slate(v);
 const u=when(t,d,e);
 let landscape=floor(v,-.733+.31*u,.234-.113*u);
 return turnOver(v,landscape,sm(.183,1,u))
}
export function turnOver(v,camera,u){
 const d=slate(v),p=glide(camera,d,u);
 let spare=sin(u*PI);
 p.r+=spare*3;
 p.span+=spare*4.13;
 p.aim[1]-=spare*1.991;
 return p
}
export function action(t,notes,idle,cam,calm=false){
 const q=cl(t-lead,-lead,24);
 const keys=[0,0,0,0,0,0];
 let flash=0;
 for(let j=0;j<32;j++){
  let dt=t-(lead+j*beat);
  if(dt<-.017||dt>2.48)continue;
  let key=notes[j%16];
  if(!key)continue;
  let amp=cl(exp(-dt*4.172));
  flash=max(flash,amp);
  for(let i=0;i<6;i++)if(key&(1<<i))keys[i]=max(amp,keys[i])
 }
 // Let the key start with a tip at 12 o'clock, then the barrel turns
 // when the first brass pin is about to make contact with its reed.
 const wound=sm(.025,1.22,t)*TAU*2;
 return {phase:(q+.0363)/24,now:idle,keys,flip:sm(.011,-.173,cam.tilt),wind:wound,awake:sm(.02,1.84,t),flash,calm}
}

