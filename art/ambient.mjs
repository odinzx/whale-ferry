/* Pass a neutral pose and disjoint visibility layers to the baker. 
 * The output order is the same deterministic order used by the browser.
 */
import fs from 'node:fs';
import * as T from 'three';
import {build} from '../engine/build.mjs';
import {partSwatch} from '../app/pigment.mjs';
import {pose,weights,nodeMatrix} from '../engine/rig.mjs';
import {V,graphic,paints} from '../engine/loom.mjs';
let q=Number(process.argv[2]??1),root=build(q,'studio');
let fd=fs.openSync('art/stage.bin','w'),info={count:0,batches:[]};
function write(a){fs.writeSync(fd,Buffer.from(a.buffer,a.byteOffset,a.byteLength))}
const data={time:0,sky:1,sun:0,train:0,song:1};
function emit(o,parent,layer,isSwing=false){
 let M=nodeMatrix(pose(o,data)).premultiply(parent),nmat=new T.Matrix3().getNormalMatrix(M);
 if(o.motion==='swim')layer=1;
 if(o.motion==='train')layer=2;
 if(o.motion==='calf')layer=4;
 if(o.name==='cabinet')layer=8;
 if(o.motion==='gimbal'||o.motion==='wind')layer=16;
 for(let [key,b] of o.data){
  const source=graphic(b),ws=source.attributes.position.clone().applyMatrix4(M).array;
  const nm=source.attributes.normal.applyNormalMatrix(nmat).array;
  const idx=Uint32Array.from(b.f);
  let cast=layer,recv=layer;
  if(layer===1&&o.name.startsWith('flipper'))cast=32;
  if(layer===2||layer===16)recv|=1;
  if([8].includes(layer))recv=8;
  if(o.motion==='blink'||key==='crystal'||o.motion==='hands'||o.motion==='seal')cast=0;
  // Light transport bands for the permanent lanterns, railway and sun.
  let band=({glaze:1,candle:1,star:1,wick:2,tide:3,flame:4,window:5})[key]??0;
  const NV=ws.length/3,NT=idx.length/3;
  const mode=partSwatch(key);
  write(new Uint32Array([NV,NT,cast,recv,band,mode]));
  write(ws);write(nm);write(idx);
  info.batches.push([o.name,key,info.count,NV,NT,cast,recv,band]);info.count+=NV;source.dispose();
 }
 o.children.forEach(p=>emit(p,M,layer));
}
emit(root,new T.Matrix4(),1);fs.closeSync(fd);
fs.writeFileSync('art/stage.json',JSON.stringify(info));
console.log(root.stats(),info.count);
