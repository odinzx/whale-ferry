/*
 * Bake the support function of the moving model. The camera's near plane
 * can then be clamped in constant time, without depth readbacks. Store
 * upper support bounds by pitch and azimuth at 1/16 of a model unit.
 */
import fs from 'node:fs';
import * as T from 'three';
import {PI,TAU,sin,cos,min,max,abs,floor,sqrt,mod} from '../engine/loom.mjs';
import {currents} from '../engine/currents.mjs';
import {build} from '../engine/build.mjs';
import {nodeMatrix,pose,weights,skinKeys} from '../engine/rig.mjs';
const N=64,M=32,bins=138,pitch=.2;
const g=build(1,'all');
g.each(o=>{if(o.bend)for(let b of o.data.values())b.keys=skinKeys(o.bend,b.p)});
const safe=currents(g);
const dirs=[];
for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
 const a=i*TAU/N,b=PI*(j/M-.5);
 dirs.push([sin(a)*cos(b),sin(b),cos(a)*cos(b)])
}
const walk=(root,frame,fn)=>{
 frame={...frame,calfZ:frame.calfZ+safe(frame)};
 function run(o,parent){
  const m=parent.clone().multiply(nodeMatrix(pose(o,frame)));
  let v=m.elements,q=weights(o.bend,frame.time*(o.name==='yearling'||o.name==='young flipper'?1.187:1));
  for(let b of o.data.values()){
   let p=b.p,f=b.keys;
   for(let i=0;i<p.length;i+=3){
    let x=p[i],y=p[i+1],z=p[i+2];
    if(f){
     x=f[0][i];y=f[0][i+1];z=f[0][i+2];
     for(let k=0;k<4;k++){let d=f[k+1];x+=q[k]*d[i];y+=q[k]*d[i+1];z+=q[k]*d[i+2]}
    }
    fn(v[0]*x+v[4]*y+v[8]*z+v[12],v[1]*x+v[5]*y+v[9]*z+v[13],v[2]*x+v[6]*y+v[10]*z+v[14])
   }
  }
  for(const child of o.children)run(child,m);
 }
 run(root,new T.Matrix4());
};
const fold=(base,n,seed=0)=>{
 const upper=new Float32Array(bins*bins).fill(-1e3),lower=new Float32Array(bins*bins).fill(1e3);
 for(let i=0;i<n;i++){
  let time=i*2.419163+seed;
  walk(base,{time,distance:i*1.412,train:1,song:1,sun:1,sky:0,calfX:.836,calfZ:.829,calfLift:-.098},(x,y,z)=>{
   let a=floor(x/pitch)+bins/2,b=floor(z/pitch)+bins/2,h=a+bins*b;
   if(a<0||a>=bins||b<0||b>=bins)throw Error('Expand sampling region');
   upper[h]=max(upper[h],y);
   lower[h]=min(lower[h],y);
  })
 }
 let voxels=[];
 for(let k=0;k<upper.length;k++)if(upper[k]>-1e3)
  voxels.push([(k%bins-bins/2+.5)*pitch,lower[k],upper[k],(floor(k/bins)-bins/2+.5)*pitch]);
 let supports=dirs.map(([dx,dy,dz])=>{
  let hi=-50;
  for(let [x,b,t,z] of voxels)hi=max(hi,dx*x+dy*(dy>=0?t:b)+dz*z);
  return hi+.5*pitch*(abs(dx)+abs(dz))
 });
 let smooth=supports.map((v,k)=>{
  const i=k%N,j=floor(k/N);
  let q=(h,l)=>supports[min(M,max(0,j+h))*N+mod(i+l,N)];
  return max(v,(q(0,0)*4+q(-1,0)+q(1,0)+q(0,1)+q(0,-1)+q(-1,-1)+q(1,1)+q(-1,1)+q(1,-1))/12)
 });
 console.log({voxels:voxels.length,range:[min(...supports),max(...supports)]});
 return smooth
};
let p=fold(g,45);
const dat=p.map(v=>Math.ceil(max(0,v)*16));
if(max(...dat)>255)throw Error('Increase quantization range');
let dest="/* Generated from 45 poses by art/clearance.mjs. */\nexport const slices="+N+", bands="+M+";\nexport const hull=new Uint8Array([";
for(let i=0;i<dat.length;i+=N)dest+='\n '+dat.slice(i,i+N).join(',')+',';
dest+='\n]);\n';
fs.writeFileSync('app/support.mjs',dest);
if(process.argv.includes('check')){
 const b=fold(g,27,1.2588);
 console.log('Independent poses, largest excess',max(...b.map((v,k)=>v-p[k])));
}
