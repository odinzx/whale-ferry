// A second, cyclic performance. The railway completes precisely one lap.
import {writeProof} from './proof.mjs';
import {V,Y,TAU,sin,cos,mod} from '../engine/loom.mjs';
import {posePack} from '../film/poses.mjs';
import {loopLength} from '../engine/rail.mjs';
import {weights} from '../engine/rig.mjs';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const {parts}=JSON.parse(fs.readFileSync('film/film.json'));
export const root='manual/interim',N=24;
fs.mkdirSync(root,{recursive:true});
function poseFor(i){
 const u=i/N,t=u*TAU-.66,time=t/.918;
 const poses=posePack(parts,{time,sun:1,train:1,song:1,fish:-20,distance:loopLength*u+7.19,orbit:t*1.49});
 for(const part of parts){
  const index=part.index,p=part.params,pose=poses[index];
  let [position,rotation]=pose;
  if(part.motion==='swim'){
   position[0]=.546*cos(t+.9);
   position[1]=.097+.493*sin(t-.64);
   rotation[0]=.072*sin(t-.53);
   rotation[1]=.109*sin(t+.92);
   rotation[2]=.108*sin(t+.38)
  }else if(part.motion==='calf'){
   position[0]=5.532+.83*cos(t-.15);
   position[1]=-2.27+.766*sin(t*2+1.677)+.14*sin(t+.3);
   position[2]=4.593+.293*sin(t+1.865);
   rotation[0]=.186*sin(t*2-.22);
   rotation[1]=.176*sin(t-.21);
   rotation[2]=.332*sin(t*2+3.23);
   pose[2]=part.scl.map(x=>x*1.18);
  }else if(part.name.startsWith('young')||part.name==='yearling'){
   if(part.bend)pose[3]=weights(part.bend,(t*2+.81)/.918)
  }else if(part.motion==='wind')rotation[2]=part.rot[2]-t;
  else if(part.motion==='spin')rotation[p.axis??2]=part.rot[p.axis??2]+t*Math.sign(p.speed);
  else if(part.motion==='gimbal')rotation[p.axis]=part.rot[p.axis]+Math.sin(t+.27*index)*1.46;
  else if(part.motion==='sway')rotation[p.axis??0]=part.rot[p.axis??0]+.135*sin(t+p.phase||0);
 }
 return poses;
}
function board(i) {
 const C=V(-10.05,5.07,27.44),F=V(.476,1.23,.188).sub(C).normalize();
 const R=F.clone().cross(Y).normalize(),U=R.clone().cross(F).normalize();
 const lens=35.8;
 const track=[i,0,0,0,0,0,0,0,0,lens/36,0,0,...C.toArray(),...F.toArray(),...R.toArray(),...U.toArray()];
 const take={frame:i,name:'flipping',room:false,poses:poseFor(i)};
 const key=root+'/flip'+String(i).padStart(2,'0');
 const counts=writeProof(take,track,key,true);
 const q=spawnSync('./manual/stipple',[key,process.env.SCALE||'2'],{stdio:'inherit'});
 if(q.status!==0)throw Error('No frame for page '+(i+1));
 // These binary strips can be recreated from the same unmodified source mesh.
 fs.unlinkSync(key+'.dat');
}
const selection=process.argv.slice(2);
for(let i of selection.length?selection.map(Number):Array.from({length:N},(_,i)=>i))board(i)

