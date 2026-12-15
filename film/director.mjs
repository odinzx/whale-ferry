/* Seven seconds until midnight. Score at 80 bpm, in eight-beat movements. */
import {V,toV,sm,cl,min,max,lerp,mix,sin,cos,PI,exp,abs,TAU,mod} from '../engine/loom.mjs';
import {nodeMatrix,pose} from '../engine/rig.mjs';
import {tieAt} from '../engine/rail.mjs';
export const FPS=24,END=96,FRAMES=FPS*END;
const cuts=[0,4.5,9,13.5,17.25,23.25,27,30,39,44.25,48,51.75,57,61.5,66,72,78,85.5,89.25,96];
const slug=['message','hours','iris','mechanism','train','arcade','horn','voyage','shoal','cry','reply','pup','twins','meridian','kindle','sunrise','cabinet','desk','morning'];
export function filmState(t){
 const a=sm(15.18,18.87,t),b=sm(47.89,50.847,t),x=cl(t-17.27,0,1.647);
 const distance=(x*x/3.294+max(0,t-18.917))*1.298;
 const clock=sm(62.25,66.5,t),sky=sm(67.05,73.6,t);
 const k=sm(77.944,82.4,t);
 const tick=max(0,t-1.92),tickPhase=tick%1;
 const watch=86393+min(7,Math.floor(tick)-1+sm(0,.073,tickPhase)+.034*sm(.071,.109,tickPhase)*sm(.22,.121,tickPhase));
 const second=max(86393,watch);
 let state={time:t-7.13,dispatch:sm(15.33,16.591,t),watch:second,train:a,song:b,sun:.005+.995*clock,sky,lid:1-sm(9.362,9.977,t),distance,
  orbit:t*.9+clock*9.66,lock:sm(63.77,65.946,t)*(1-sm(67.641,72.814,t)),
  fish:t<57?t-32.7:t-61.31,
  calfX: -1.137*sm(51.331,59.424,t)+2.139*sm(59.4,71,t)-.635*k,
  calfZ: .508*(1-sm(53,60,t))-.795*k,
  calfLift:.257+.741*sm(50.04,55.01,t)-1.532*sm(55.13,59.717,t)+.588*sm(66,74.7,t)+.26*k,
  calfRoll:sin(sm(52.374,57.038,t)*PI)*.64,energy:1};
 // As the mother rolls to starboard, keep the calf in its own current.
 // The small counter-travel in x keeps the close-up on the same axis.
 const meet=sm(51.75,52.284,t)*sm(61.5,59.389,t);
 const sail=sm(66,68.291,t);
 if(meet+sail>.0){
  const into=sm(77.613,83.207,t),step=state.time*.918;
  const starboard=.69*sin(step*.52);
  const here=6.182+state.calfZ+starboard;
  const lane=7.363+.334*sin(step*.49+1.714)+.081*cos(step*.813);
  const shift=(lane-here)*(meet+sail);
  state.calfZ+=shift;
  state.calfX-=shift*(.422*meet+(.227-.107*into)*sail);
  state.calfLift+=shift*(.067*into-.042*meet-.023*sail);
 }
 if(t<13.5)state.energy=.548+.452*sm(9.49,12.85,t);
 if(t>=78){state.sky=1;state.watch=6*3600+30*60+t-78;}
 return state;
}
const soft=(u,t=.51)=>mix(u,sm(0,1,u),t);
export function sceneAt(t){
 let id=0;
 while(id<cuts.length-2&&cuts[id+1]<=t)id++;
 const start=cuts[id],end=cuts[id+1],u=cl((t-start)/(end-start)),q=soft(u),name=slug[id];
 const data=filmState(t);
 let C,T,f,ap,dof,roll=0;
 const L=(a,b,z=q)=>lerp(a,b,z),F=(a,b,z=q)=>mix(a,b,z);
 function set(c,a,lens,aperture=.34,focus=null,r=0){
  C=toV(c);T=toV(a);f=lens;ap=aperture;dof=toV(focus??a);roll=r;
 }
 const rootAnim=pose({motion:'swim',pos:[0,0,0],scl:[1,1,1],rot:[0,0,0],params:{}},data);
 const root=nodeMatrix(rootAnim),ws=p=>toV(p).applyMatrix4(root);
 const body=(c,a,lens,ap=.36,focus=null,r=0)=>{
  set(ws(c),ws(a),lens,ap,ws(focus??a),r-rootAnim.rot[2]*.49)
 };
 const visible=key=>t>=key[0]&&t<key[1];
 switch(id){
 case 0:{
  let z=1-(1-soft(u,.686))**3.79,z1=soft(u,.82);
  set(L([.17,2.2,23.891],[-3.175,16.261,30.81],z),L([.615,-7.532,20.063],[-2.073,-7.533,19.283],z),F(55.7,40.1,z),F(.174,.105,z1),
      L([1.844,-7.524,20.02],[-2.72,-7.513,19.24],sm(.16,.9,u)),F(.033,-.027,z));break;
 }
 case 1:{
  set(L([-20.48,6.79,20.326],[-18.131,3.561,18.624]),L([-15.483,-6.699,14.584],[-15.489,-6.698,14.165]),F(54,62),.219,[-15.169,-6.501,14.624],F(-.03,-.105));
  break;
 }
 case 2:{
  body(L([-5.661,.845,4.873],[-8.482,1.441,10.016],u*u),L([-4.05,.219,1.991],[-4.735,.137,1.58]),F(72,62),.454,[-4.03,.197,2.15],F(.081,-.023));break;
 }
 case 3:{
  body(L([4.614,3.329,5.331],[3.591,2.576,4.136]),L([2.927,3.09,1.361],[2.694,2.386,1.531],sm(.038,.795,u)),F(68,65),.668,L([2.952,3.081,1.471],[2.722,2.362,1.514],sm(.188,.728,u)),-.035);break;
 }
 case 4:{
  const d=data.distance+3.02,p=tieAt(d);
  const follow=V(-2.414+u*3.06,1.242-.54*u,4.711+.758*u);
  const a=p.clone().add(V(.472,.349,0));a.x+=.238*sin(u*PI);
  body(a.clone().add(follow),a,49+.58*u,.58,p.clone().add(V(0,.214,0)),.019*cos(u*PI));break;
 }
 case 5:{
  body(L([-6.026,2.492,7.118],[.305,4.64,8.561]),L([-1.103,2.864,.961],[-.254,4.35,.367]),49.7,.49,L([-1.281,2.623,1.488],[0,4.106,.54]),F(-.017,.008));break;
 }
 case 6:{
  body(L([-9.822,4.06,3.891],[-11.64,5.143,5.649]),L([-3.94,3.447,.607],[-3.331,3.761,.295]),F(73,63),.398,[-3.935,3.586,.739],-.072);break;
 }
 case 7:{
  const angle=F(.782,.369),radius=F(46.7,40.82),aim=F(-3.77,-3.277);
  set([aim-radius*sin(angle),F(-6.91,2.591),radius*cos(angle)],[aim,1.942,0],F(43.3,44.1),.399,[.13,1.16,.32],F(-.039,.021));break;
 }
 case 8:{
  set(L([18.99,22.123,13.109],[6.435,26.893,23.761]),L([1.682,1.291,-1.356],[-.452,1.2,.147]),F(32.5,36.2),.334,null,F(.182,-.098));break;
 }
 case 9:{
  body(L([-6.794,4.341,5.055],[-8.083,3.991,5.991]),L([-4.026,3.774,.628],[-3.917,3.691,.769]),F(72,64),.773,[-4.091,3.752,.736],F(-.042,.009));break;
 }
 case 10:{
  const rise=sm(48.78,51.54,t);
  const aim=L([.23,-4.476,7.411],[.597,-1.473,7.123],rise);
  const lens=F(42.25,51.384);
  set(L([4.337,1.233,21.612],[-1.782,1.602,21.047]),aim,lens,.649,aim,.049*cos(PI*u));break;
 }
 case 11:{
  set(L([-8.366,-1.125,15.012],[-5.135,-2.931,21.432]),L([.724,-1.963,6.741],[.31,-1.462,4.71]),F(55.849,41.59),.592,[.08,-1.931,6.65],F(-.14,-.007));break;
 }
 case 12:{
  set(L([-22.316,-5.41,31.667],[-16.487,-4.127,35.127]),L([-.19,1.287,.077],[.512,1.236,.544]),F(38.9,40.4),.381,null,F(.072,.028));break;
 }
 case 13:{
  body(L([-5.014,4.712,10.188],[-1.136,5.804,5.396]),[.147,5.676,-.127],F(49.111,53.841),.487,[.147,5.676,.034],F(-.114,.012));break;
 }
 case 14:{
  const v=sm(0,1,u);
  body(L([-1.136,5.804,5.396],[-15.33,4.362,37.918],v),L([.147,5.676,-.127],[-.392,1.372,.926],v),F(53.841,40,v),.418,null,F(.012,.033));break;
 }
 case 15:{
  const a=F(.982,.338);
  set([-45.2*sin(a),F(-6.125,5.62),45.2*cos(a)],[.031,1.378,.281],F(39.68,43.064),.32,null,F(.08,-.026));break;
 }
 case 16:{
  let c=F(.338,.082),r=F(45.2,81.645,soft(u,.871));
  set([-r*sin(c),F(5.62,17.29),r*cos(c)],L([.031,1.378,.281],[0,2.216,2.986]),F(43.064,44.1),F(.0227,.0127,sm(.01,.81,u)),[-1.447,1.837,1.684],F(-.026,.012));break;
 }
 case 17:{
  set(L([-12.211,14.971,53.192],[-7.417,16.107,42.981]),L([-.461,-3.956,7.832],[-1.799,-5.921,16.672],sm(.02,1,u)),F(54.338,57.64),F(.038,.082),L([-1.94,-1.912,1.667],[-1.672,-7.485,19.144],sm(.081,.953,u)),-.026);break;
 }
 case 18:{
  set(L([-4.583,15.247,30.914],[-3.647,12.461,28.019]),L([-1.986,-7.503,19.372],[-2.914,-7.522,20.096]),F(42.78,53.121),F(.161,.125),[-2.324,-7.528,20.521],F(.019,-.017));break;
 }
 }
 return {t,id,name,u,room:id<2||id>=16,state:data,cam:{p:C.toArray(),a:T.toArray(),f,ap,focus:dof.toArray(),roll}};
}
const pow3=u=>u*u*u;
export {cuts,slug};
