import fs from 'node:fs';
import {paints} from '../engine/loom.mjs';
import {pose,skinKeys,weights} from '../engine/rig.mjs';
import {build} from '../engine/build.mjs';
function send(what,quality=1.35){
 let start=performance.now(),root=build(quality,what);console.log(root.stats());
 const fd=fs.openSync('film/'+what+'.bin','w');
 let offset=0;
 function raw(data){
  let res=[offset,data.length];offset+=data.byteLength;
  fs.writeSync(fd,Buffer.from(data.buffer,data.byteOffset,data.byteLength));return res;
 }
 let parts=[];
 function traverse(o,parent){
  let index=parts.length;
  const {name,pos,rot,scl,motion,params,bend,lights,tags}=o;
  const out={index,parent,name,pos,rot,scl,motion,params,bend,lights,tags,batches:[]};parts.push(out);
  for(let [material,b] of o.data){
   let maps=bend?skinKeys(bend,b.p):[b.p];
   out.batches.push({material,p:raw(maps[0]),c:raw(b.c),f:raw(Uint32Array.from(b.f)),delta:maps.slice(1).map(x=>raw(x))})
  }
  for(let c of o.children)traverse(c,index);
 }
 traverse(root,-1);
 const result={paints,parts,what,quality};
 fs.closeSync(fd);fs.writeFileSync('film/'+what+'.json',JSON.stringify(result));
 console.log('geometry written',round(offset/1048576)+' MB, '+round(performance.now()-start)+'ms');
 function round(n){return Math.round(n*10)/10}
}
send(process.argv[2]||'whale',Number(process.argv[3]||1.65));
