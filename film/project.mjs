/* Companion camera for the visual effects stage. 
 * Write an uncompressed track, including stationary points just outside the optical gate.
 */
import fs from 'node:fs';
import {Y,V,toV,sin,cos,TAU,PI} from '../engine/loom.mjs';
const [tag='feature']=process.argv.slice(2);
let rows=fs.readFileSync('film/jobs-'+tag+'.jsonl','utf8').trim().split('\n').map(JSON.parse);
const emitters=['period','end','iris','vent','solar','horn','station','funnel','headlamp','calf','clock','pagoda',
 'chimney-3.19','chimney-2.628','chimney1.826','chimney2.366','chimney3.943','swift'];
const file='film/track-'+tag+'.dat',rout=fs.openSync(file,'w');
function run(q){
 const c=q.cam,F=toV(c.a).sub(toV(c.p)).normalize(),R=F.clone().cross(Y).normalize(),U=R.clone().cross(F).normalize();
 const right=R.clone().multiplyScalar(cos(c.roll)).addScaledVector(U,sin(c.roll));
 const up=U.clone().multiplyScalar(cos(c.roll)).addScaledVector(R,-sin(c.roll));
 const data=q.state;
 const optical=[q.frame,q.id,q.t,q.u,Number(q.room),data.sky,data.sun,data.song,data.train,c.f/36,c.ap,toV(c.focus).distanceTo(toV(c.p))];
 const xyz=[c.p,F.toArray(),right.toArray(),up.toArray(),...emitters.map(k=>q.tags[k]??[0,0,0])].flat();
 const args=optical.concat(xyz);
 if(args.length!==78 || args.some(x=>typeof x!=='number'||!Number.isFinite(x)))throw Error('bad projection at '+q.frame);
 fs.writeSync(rout,args.join(' ')+'\n');
}
for(const q of rows)run(q);
fs.closeSync(rout);
console.log(file,rows.length,'frames');
