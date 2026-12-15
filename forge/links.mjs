import * as T from 'three';
import {PI,TAU,mod,cos,sin,sm,cl,mix,min,max,abs,round,bell,V,toV} from '../engine/loom.mjs';
import {nodeMatrix,deform} from '../engine/rig.mjs';
import {trainPose,loopLength} from '../engine/rail.mjs';
import {berth,arbors,chord} from './instrument.mjs';
export const seconds=24;
export const fps=30;
export const trainStart=8.269;
const v000=[0,0,0],v111=[1,1,1];
function pivot(o,small,phase){
 const p=arbors[small?1:0],loc=berth[small?'small':'big'],cy=small?-2.044:-1.99;
 const h=small?.196*sin(phase-.63):.258*sin(phase-.58)+.065*sin(phase/3);
 let rot=small?[.094*sin(phase+.13),.166*cos(.5*phase+.232),.136*sin(phase+.483)]:[.031*sin(phase-.341),.052*cos(phase/3+.671),.055*sin(phase+.312)];
 const center=V(p[0],loc[1]+cy*o.scl[1]+h,p[1]);
 const shift=V(p[0]-loc[0],cy*o.scl[1],p[1]-loc[2]).applyEuler(new T.Euler(...rot));
 return {pos:center.sub(shift).toArray(),scl:o.scl,rot}
}
export function motion(o,turn,notes=null){
 let t=turn*TAU,p=o.params;
 let pos=o.pos.slice(),rot=o.rot.slice(),scl=o.scl.slice();
 switch(o.motion){
 case 'swim':return pivot(o,false,3*t+1.893);
 case 'calf':return pivot(o,true,4*t+2.313);
 case 'blink':{
  let n=turn*seconds;
  let e=bell((n-5.68)/.127)+bell((n-12.761)/.164)+bell((n-22.657)/.112);
  scl[1]*=max(.003,e);scl[0]*=.963+.037*e;scl[2]*=.121+.879*e;
  pos[2]-=Math.sign(pos[2])*.166*(1-e)**2;pos[1]+=.179*(1-e);break
 }
 case 'train':return {...trainPose(loopLength*turn+trainStart-p.car*.629),scl};
 case 'greet':rot[1]+=.183*sin(t*6+p.n*2)-.23;rot[0]+=.088*sin(t*8+p.n);break;
 case 'waving':rot[2]+=(p.n?.14:.681)+.163*sin(t*22+p.n*.931);rot[0]+=.088*sin(t*11);break;
 case 'crank':{
  let theta=-t*round(loopLength/(TAU*.063))+.597*p.s;
  pos[0]+=.021*cos(theta);pos[1]+=.021*sin(theta);break
 }
 case 'wind':rot[2]-=2*t+.105*sin(3*t);break;
 case 'gimbal':rot[p.axis]+=t*Math.sign(p.speed)+.16*sin(2*t);break;
 case 'spin':{
  const a=round(p.speed*seconds/TAU),s=p.axis??2;
  rot[s]+=a?a*t:p.speed*2.913*sin(t);break
 }
 case 'sway':rot[p.axis??0]+=(p.amp||.09)*sin(t*round((p.speed||.93)*seconds/TAU)+(p.phase||0));break;
 case 'sweep':rot[p.axis]+=p.turns*t;break;
 case 'pluck':{
  rot[0]-=pluckBend(2*t,p.lane,notes);
  break;
 }
 }
 return {pos,rot,scl}
}
export function pluckBend(angle,lane,notes){
 // A real turnover. After its pin slips under the tip, a tongue rings freely.
 const struck=a=>{
  if(a<-.36||a>.348)return 0;
  if(a<.019)return cl((.812*cos(a)-.762)/(1.104+.77*sin(a)),0,.061);
  const delay=(a-.019)*seconds/(TAU*2);
  return .044*cos(delay*41.47)*Math.exp(-delay*12.193)
 };
 if(!notes)return struck(chord(angle,lane));
 let v=0;
 for(let i=0;i<16;i++)if(notes[i]&(1<<lane))v+=struck(mod(angle-TAU*i/16+PI,TAU)-PI);
 return v
}
export const spinT=(bend,small,t)=>(small?4*TAU*t+2.313:3*TAU*t+1.893)+(bend==='spine'?0:.59+(bend==='wing1'?.062:-.062));
function ringPose(key,t){
 // A spine section carries an orthonormal frame. Recover its rotation
 // directly from the deformer used in the film, then solve translation.
 let {bend,small,place}=key;
 let h=spinT(bend,small,t);
 let rot,pos;
 if(bend==='spine'){
  const x=place,z=deform(bend,x,0,0,h),y=deform(bend,x,1,0,h);
  const a=Math.atan2(z[0]-y[0],y[1]-z[1]);
  rot=[0,0,a];pos=[z[0]-x*cos(a),z[1]-x*sin(a),z[2]]
 }else{
  const z=place*(bend==='wing1'?1:-1),y=deform(bend,0,0,z,h),l=place-1.856;
  const a=-Math.sign(z)*(.099+.075*l)*sin(h-.48*l)*sm(0,1,l);
  rot=[a,0,0];pos=[y[0],y[1]+z*sin(a),y[2]-z*cos(a)]
 }
 return {pos,rot,scl:v111}
}
export function bind(root){
 const joints=[],nodes=new Map();
 function add(name,parent,attrs){
  let ordinal=joints.length,k=String(ordinal).padStart(3,'0'),leaf=name.replaceAll('-','_m').replaceAll(' ','_')+'_'+k;
  const path=parent>=0?joints[parent].path+'/'+leaf:leaf;
  const j={name,ordinal,path,parent,links:null,...attrs};
  joints.push(j);return j
 }
 function visit(o,parent,small=false,plinth=false){
  if(o.motion==='calf')small=true;
  if(o.name==='rosewood')plinth=true;
  const host=o.host?nodes.get(o.host).ordinal:parent;
  const j=add(o.name,host,{o,small,plinth});
  nodes.set(o,j);
  if(o.bend){
   const spine=o.bend==='spine';
   const spaces=spine?[2.655,3.434,4.28,5.025,5.76,6.34,6.91,7.52,8.081,8.484,8.854,9.237,9.51,10.379,11.53]
                     :[1.856,2.162,2.498,2.881,3.389,3.981,4.507,5.231,5.969];
   j.links=[j.ordinal];
   for(let x of spaces.slice(1))j.links.push(add((spine?'Tail':o.bend==='wing1'?'Pectoral_R':'Pectoral_L'),j.ordinal,{place:x,bend:o.bend,small}).ordinal);
   j.spaces=spaces
  }
  for(const c of o.children)visit(c,j.ordinal,small,plinth)
 }
 visit(root,-1);
 function world(t,rest=false){
  const local=[],global=[];
  for(const j of joints){
   const obj=j.o?motion(j.o,t):rest?{pos:v000,rot:v000,scl:v111}:ringPose(j,t);
   const m=nodeMatrix(obj);
   local.push(obj);global.push(j.parent<0?m:m.premultiply(global[j.parent]));
  }
  return {local,global}
 }
 const bind=world(0,true);
 function pair(j,x,z){
  if(!j.links)return [j.ordinal,j.ordinal,0];
  const p=j.o.bend==='spine'?x:abs(z),q=j.spaces;
  if(p<=q[0])return [j.ordinal,j.ordinal,0];
  let ix=1;while(ix<q.length-1&&p>q[ix])ix++;
  let w=cl((p-q[ix-1])/(q[ix]-q[ix-1]));
  if(w>.5)return [j.links[ix],j.links[ix-1],1-w];
  else return [j.links[ix-1],j.links[ix],w]
 }
 return {joints,nodes,world,bind,pair};
}
export function evaluate(root,stride=13){
 let rig=bind(root),err=0,n=0,cost=0,ferry;
 for(let u=0;u<1;u+=.03){
  const {global}=rig.world(u);
  for(const [o,j] of rig.nodes){
   if(!o.bend)continue;
   const local=global[j.ordinal].clone().invert(),links=j.links.map(i=>global[i].clone().premultiply(local));
   const h=spinT(o.bend,j.small,u);
   for(const [key,b] of o.data){
    for(let i=0;i<b.n;i+=stride){
     let p=V().fromArray(b.p,i*3),[a,c,w]=rig.pair(j,p.x,p.z);
     let goal=toV(deform(o.bend,p.x,p.y,p.z,h));
     let got=p.clone().applyMatrix4(links[j.links.indexOf(a)]).lerp(p.applyMatrix4(links[j.links.indexOf(c)]),w);
     let d=got.distanceTo(goal);
     if(d>err){err=d;ferry=[o.name,key,i,u]}
     n++;cost+=d*d
    }
   }
  }
 }
 console.log({n,err,rms:sqrt(cost/n),ferry})
}
function sqrt(q){return Math.sqrt(q)}
