import fs from 'node:fs';
import {pose,weights} from '../engine/rig.mjs';
function posePack(parts,d){
 return parts.map(p=>{
  const {pos,rot,scl}=pose(p,d);
  return [pos,rot,scl,weights(p.bend,d.time*(p.name.includes('yearling')||p.name.includes('young')?1.187:1))];
 })
}
export {posePack};
if(process.argv[1]?.endsWith('/poses.mjs')){
 const model=process.argv[2]||'city',time=Number(process.argv[3]??3.06);
 let geom=JSON.parse(fs.readFileSync('film/'+model+'.json','utf8'));
 fs.writeFileSync('film/pose.json',JSON.stringify(posePack(geom.parts,{time})));
}
