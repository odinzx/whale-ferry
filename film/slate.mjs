import fs from 'node:fs';
import {cuts,slug,FPS,FRAMES,sceneAt} from './director.mjs';
import {posePack} from './poses.mjs';
import {nodeMatrix} from '../engine/rig.mjs';
import {V,toV,TAU,PI,cos,sin} from '../engine/loom.mjs';
let models={};
for(const file of ['studio','film'])models[file]=JSON.parse(fs.readFileSync('film/'+file+'.json')).parts;
const select=(process.argv[2]||'board'),variant=process.argv[3]||'a';
function place(parts,q){
 let mat=[],points={};
 parts.forEach((p,i)=>{
  let [pos,rot,scl]=q.poses[i],A=nodeMatrix({pos,rot,scl});
  if(p.parent>=0)A.premultiply(mat[p.parent]);
  mat.push(A);
  for(const [key,val] of Object.entries(p.tags)){
   points[key]=toV(val).applyMatrix4(A).toArray();
  }
  if(p.motion==='calf')points.calf=V(-4,0,0).applyMatrix4(A).toArray();
  if(p.motion==='swim')points.iris=V(-4.04,.232,2.178).applyMatrix4(A).toArray();
  if(p.motion==='seal')points.end=V(0,.054,0).applyMatrix4(A).toArray();
 });
 return points;
}
function slate(frame){
 let q=sceneAt(frame/FPS);q.frame=frame;
 const file=q.room?'studio':'film',parts=models[file];
 q.poses=posePack(parts,q.state);q.tags=place(parts,q);
 return q;
}
let frames=[];
switch(select){
 case 'all':for(let f=0;f<FRAMES;f++)frames.push(f);break;
 case 'board':for(let i=0;i<slug.length;i++)for(let q of [.07,.541,.951])frames.push(Math.round((cuts[i]+(cuts[i+1]-cuts[i])*q)*FPS));break;
 case 'key':for(let i=0;i<slug.length;i++)frames.push(Math.round((cuts[i]+(cuts[i+1]-cuts[i])*.5)*FPS));break;
 default:frames=select.split(',').map(v=>Math.round(parseFloat(v)*FPS));
}
const path='film/jobs-'+variant+'.jsonl';
let fd=fs.openSync(path,'w');
for(let f of frames){
 let v=slate(f);fs.writeSync(fd,JSON.stringify(v,(_,x)=>typeof x==='number'?Math.round(x*1e6)*1e-6:x)+'\n');
}
fs.closeSync(fd);console.log(path,frames.length);
