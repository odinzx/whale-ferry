// Single precision except the inverse bind in the compositor. Column-major
// Three matrices are row-major USD matrices with no transpose required.
import fs from 'node:fs';
import * as T from 'three';
import {V,graphic,max,min,cl,cos,sin,exp} from '../engine/loom.mjs';
import {clockwork,measures} from './instrument.mjs';
import {bind,fps,seconds,evaluate} from './links.mjs';
const lathe=process.argv.includes('--lathe');
const root=clockwork(lathe?'lathe':false),prefix=process.argv[2]||'forge/stage';
const check=process.argv.includes('--check');
const data=bind(root);
if(check)evaluate(root,19);
let {nodes,joints,world}=data,scale=measures.scale,jc=joints.length;
fs.mkdirSync(prefix,{recursive:true});
const source=JSON.parse(fs.readFileSync('art/stage.json')),sun=fs.readFileSync('art/light.bin');
const start=world(0),end=world(1);
for(let i=0;i<jc;i++)for(let p=0;p<16;p++){
 if(Math.abs(start.global[i].elements[p]-end.global[i].elements[p])>1e-6)throw Error('Seam at joint '+i)
}
const out=fs.openSync(prefix+'/object.bin','w');
let cursor=0;
const write=a=>{
 const bits=Buffer.from(a.buffer,a.byteOffset,a.byteLength);
 const off=cursor;cursor+=bits.length;fs.writeSync(out,bits);return off
};
const info={joints:[],chunks:[],fps,seconds,scale,measures,n:0,triangles:0};
const begin=performance.now();
for(let j of joints)info.joints.push({path:j.path,leaf:j.name,parent:j.parent});
function emit(list,prev){
 const result=new Float32Array(jc*10);
 for(let i=0;i<jc;i++){
  let {pos,rot,scl}=list[i];
  const k=i*10,q=new T.Quaternion().setFromEuler(new T.Euler(...rot)).toArray();
  if(prev){
   let d=0;for(let z=0;z<4;z++)d+=q[z]*prev[k+3+z];
   if(d<0)for(let z=0;z<4;z++)q[z]=-q[z]
  }
  result.set(pos.map(x=>x*scale),k);result.set(q,k+3);result.set(scl,k+7)
 }
 write(result);return result
}
emit(data.bind.local);
let prev;
for(let i=0;i<=seconds*fps;i++)prev=emit(world(i/(seconds*fps)).local,prev);
let original=0;
const point=V(),shade=V();
for(let [o,j] of nodes){
 let mat=data.bind.global[j.ordinal],normalMatrix=new T.Matrix3().getNormalMatrix(mat);
 for(let [key,b] of o.data){
  const item={name:o.name,key,node:j.ordinal,count:b.n,base:j.plinth,indexCount:b.i};
  if(o.lathe?.[key])item.slides=o.lathe[key];
  const normals=graphic(b).attributes.normal.array;
  const values=new Float32Array(18*b.n),faces=Uint32Array.from(b.f);
  if(!j.plinth){
   const [tag,k,offset,c]=source.batches[info.chunks.length];
   if(offset!==info.n||c!==b.n||o.name!==tag||key!==k)throw Error('Stale light bake');
   original+=b.n;
  }
  for(let i=0;i<b.n;i++){
   let a=3*i,n=18*i;
   point.fromArray(b.p,a);shade.fromArray(normals,a);
   if(!shade.lengthSq())shade.set(0,1,0);
   shade.applyNormalMatrix(normalMatrix);
   const [j0,j1,w]=data.pair(j,point.x,point.z);
   values.set(b.p.subarray(a,a+3),n+14);
   point.applyMatrix4(mat);
   const s=4*(info.n+i);
   values.set([point.x*scale,point.y*scale,point.z*scale,shade.x,shade.y,shade.z],n);
   values.set(b.c.subarray(a,a+3),n+6);
   if(!j.plinth)values.set([sun[s]/255,sun[s+1]/255,sun[s+2]/255,sun[s+3]/255],n+9);
   else{
    const ao=cl(.834+.152*shade.y-.37*exp(-Math.abs(point.y-measures.deck)*9)+.067*cos(point.x*3.56));
    values.set([ao,0,0,0],n+9)
   }
   // The second joint is always adjacent. Store both so importers can swap
   // the order when exporting skin weights greatest first.
   values[n+13]=w;values[n+17]=j0+j1*256;
  }
  if(!values.every(Number.isFinite))throw Error('Nonfinite vertex '+key);
  item.offset=write(values);item.tris=write(faces);
  info.chunks.push(item);info.n+=b.n;info.triangles+=faces.length/3
 }
}
fs.closeSync(out);
fs.writeFileSync(prefix+'/rig.json',JSON.stringify(info,null,1));
console.log('Exported',original,info.n,info.triangles,jc,info.chunks.length,cursor,Math.round(performance.now()-begin)+'ms');
