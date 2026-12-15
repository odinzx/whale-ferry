/* The smaller whale passes under the near flipper. Check the actual triangles
 * throughout the cut at the shot resolution. The number reported is a
 * conservative lower bound, a zero result needs narrow-phase inspection.
 */
import {currents} from '../engine/currents.mjs';
import {build} from '../engine/build.mjs';
import fs from 'node:fs';
import {Vector3,Ray} from 'three';
import {nodeMatrix} from '../engine/rig.mjs';
import {posePack} from '../film/poses.mjs';
import {min,max} from '../engine/loom.mjs';
import assert from 'node:assert/strict';
const opts=process.argv.slice(2);
const refit=(b)=>{
 if(!b.leaf){
  let a=b.a,c=b.b;refit(a);refit(c);
  b.x=min(a.x,c.x);b.y=min(a.y,c.y);b.z=min(a.z,c.z);
  b.X=max(a.X,c.X);b.Y=max(a.Y,c.Y);b.Z=max(a.Z,c.Z);return
 }
 const p=b.target;
 let x=1e7,y=1e7,z=1e7,X=-1e7,Y=-1e7,Z=-1e7;
 for(let k=0;k<b.indices.length;k++){
  const n=b.indices[k]*3;
  x=min(x,p[n]);y=min(y,p[n+1]);z=min(z,p[n+2]);
  X=max(X,p[n]);Y=max(Y,p[n+1]);Z=max(Z,p[n+2])
 }
 b.x=x;b.y=y;b.z=z;b.X=X;b.Y=Y;b.Z=Z
};
function tree(p,idx,count){
 let b={target:p,indices:idx,x:0,y:0,z:0,X:0,Y:0,Z:0,a:null,b:null,leaf:true,count};
 refit(b);
 if(count<=4)return b;
 const dx=b.X-b.x,dy=b.Y-b.y,dz=b.Z-b.z;
 const axis=dx>=dy&&dx>=dz?0:dy>=dz?1:2;
 const d=Array.from({length:count},(_,i)=>{
  const j=3*i,u=idx[j],v=idx[j+1],w=idx[j+2];
  return [p[3*u+axis]+p[3*v+axis]+p[3*w+axis],u,v,w]
 });
 d.sort((f,g)=>f[0]-g[0]);
 const half=count>>1,sorted=new Uint32Array(3*count);
 for(let i=0;i<count;i++)sorted.set(d[i].slice(1),3*i);
 b.leaf=false;
 b.a=tree(p,sorted.subarray(0,3*half),half);
 b.b=tree(p,sorted.subarray(3*half),count-half);
 return b
}
function soup(buf,p){
 const floats=([o,length])=>new Float32Array(buf.buffer,buf.byteOffset+o,length);
 return p.batches.map(batch=>{
  let [o,n]=batch.f;
  const idx=new Uint32Array(buf.buffer,buf.byteOffset+o,n);
  const base=floats(batch.p),delta=batch.delta.map(floats);
  let out=base.slice(),root=tree(out,idx,n/3);
  return {key:p.name+'/'+batch.material,index:p.index,parent:p.parent,root,base,delta,out}
 })
}
function update(pack,poses){
 const matrix=i=>{
  const [pos,rot,scl]=poses[i];
  return nodeMatrix({pos,rot,scl})
 };
 const e=matrix(pack.parent).multiply(matrix(pack.index)).elements;
 const [a,b,c,d]=poses[pack.index][3];
 const {base:p,delta:[A,B,C,D],out:u}=pack;
 for(let k=0;k<u.length;k+=3){
  const i=k+1,j=k+2;
  const x=p[k]+a*A[k]+b*B[k]+c*C[k]+d*D[k];
  const y=p[i]+a*A[i]+b*B[i]+c*C[i]+d*D[i];
  const z=p[j]+a*A[j]+b*B[j]+c*C[j]+d*D[j];
  u[k]=e[0]*x+e[4]*y+e[8]*z+e[12];
  u[i]=e[1]*x+e[5]*y+e[9]*z+e[13];
  u[j]=e[2]*x+e[6]*y+e[10]*z+e[14];
 }
 refit(pack.root)
}
const gap=(a,b)=>{
 let x=max(0,a.x-b.X,b.x-a.X),y=max(0,a.y-b.Y,b.y-a.Y),z=max(0,a.z-b.Z,b.z-a.Z);
 return x*x+y*y+z*z
};
const tA=new Vector3(),tB=new Vector3(),tC=new Vector3(),out=new Vector3(),line=new Ray();
function pierces(a,b){
 let A=a.target,B=b.target;
 let u=a.indices,v=b.indices;
 for(let k=0;k<v.length;k+=3){
  tA.fromArray(B,3*v[k]);tB.fromArray(B,3*v[k+1]);tC.fromArray(B,3*v[k+2]);
  for(let i=0;i<u.length;i++){
   let j=(i%3===2?i-2:i+1);
   line.origin.fromArray(A,3*u[i]);line.direction.fromArray(A,3*u[j]).sub(line.origin);
   if(line.intersectTriangle(tA,tB,tC,false,out)&&out.distanceToSquared(line.origin)<line.direction.lengthSq())return true
  }
 }
 return false
}
let exact=false;
function compare(a,b,limit){
 let lower=gap(a,b);
 if(lower>=limit)return limit;
 if(a.leaf&&b.leaf){
  if(exact&&lower===0&&!pierces(a,b)&&!pierces(b,a))return Math.min(limit,1e-8);
  return lower
 }
 if(b.leaf||!a.leaf&&a.count>b.count)[a,b]=[b,a];
 let g=b.a,h=b.b;
 if(gap(a,g)>gap(a,h))[g,h]=[h,g];
 return compare(a,h,compare(a,g,limit))
}
const jobs=fs.readFileSync('film/jobs-'+(process.env.REEL||'feature')+'.jsonl','utf8').trim().split('\n').map(JSON.parse);
for(let key of opts.length?opts:['film','studio']){
 const tag=key==='film'||key==='portrait'?'film':'studio',data=JSON.parse(fs.readFileSync('film/'+tag+'.json','utf8')),bin=fs.readFileSync('film/'+tag+'.bin');
 const adult=data.parts.filter(o=>o.name==='flipper 1').flatMap(p=>soup(bin,p));
 const pup=data.parts.filter(o=>o.name==='yearling'||o.name==='young flipper').flatMap(p=>soup(bin,p));
 let source=key==='film'?jobs.filter(r=>!r.room&&r.t>=48):jobs.filter(r=>r.room&&r.t>=78);
 if(key==='portrait'){
  const path=process.env.TIDE||'tide/models';
  const subject=JSON.parse(fs.readFileSync(path+'/whale3.json','utf8'));
  source=[{name:key,frame:3,poses:subject.pose}]
 }
 if(key==='pier'||key==='live'||key==='reunion'||key==='dome'){
  const safe=currents(build(1));
  const numbers=key==='pier'?{calfX:.538,calfLift:-1.677,calfZ:-.071,calfRoll:.071}:key==='reunion'?{calfX:.836,calfZ:.829,calfLift:.29,calfRoll:.538}:key==='dome'?{calfX:.576,calfZ:-.201,calfLift:-.21}:{calfX:.836,calfZ:.829,calfLift:-.098};
  source=Array.from({length:24*80},(_,frame)=>{
   const state={...numbers,time:frame/24,song:1,sky:0,train:1,sun:.3};
   if(process.env.NORMAL!=='old')state.calfZ+=safe(state);
   return {frame,name:key,poses:posePack(data.parts,state)}
  })
 }
 let lo=1e9,record,notes={},suspect=[],touches=[],lowest=[1e5],widest=[0];
 const dz=+(process.env.SHIFT||0);
 const lift=+(process.env.LIFT||0);
 const dx=+(process.env.HORIZONTAL||0);
 for(let row of source){
  row.poses[pup[0].parent][0][2]+=dz;
  row.poses[pup[0].parent][0][1]+=lift;
  row.poses[pup[0].parent][0][0]+=dx;
  for(let p of adult)update(p,row.poses);
  for(let p of pup)update(p,row.poses);
  for(let p of pup){
   let r=p.root;
   if(r.y<lowest[0])lowest=[r.y,row.frame];
   let span=Math.hypot(Math.max(-r.x,r.X),Math.max(-r.z,r.Z));
   if(span>widest[0])widest=[span,row.frame]
  }
  let best=1e7,kind;
  for(let a of adult)for(let b of pup){
   let x=compare(a.root,b.root,best);
   if(x<best){best=x;kind=[a.key,b.key]}
  }
  best=Math.sqrt(best);
  if(best<.006)suspect.push(row.frame);
  if(best===0){
   exact=true;
   search:for(let a of adult)for(let b of pup)if(compare(a.root,b.root,1e-8)===0){
    touches.push(row.frame);break search
   }
   exact=false
  }
  if((notes[row.name]?.[1]??1e6)>best)notes[row.name]=[row.frame,best];
  if(lo>best){lo=best;record=[row.frame,...kind]}
 }
 assert(record&&Number.isFinite(lo));
 if(touches.length)process.exitCode=1;
 const spans=ids=>{const sets=[];for(let i of ids){if(sets.length&&sets.at(-1)[1]===i-1)sets.at(-1)[1]=i;else sets.push([i,i])}return sets};
 console.log(key,source.length,lo,record,JSON.stringify({dz,dx,lift,lowest,widest,proximity:spans(suspect),intersections:spans(touches)}))
}
