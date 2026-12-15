/* A second, honourably small renderer for the engravings. The floating
 * point strip passed to etch.cpp has the very same vertices, interpolation
 * keys, constraints, camera and sensor gate as the motion picture. */
import fs from 'node:fs';
import {writeProof} from './proof.mjs';
import {spawnSync} from 'node:child_process';
const [tag='feature',...args]=process.argv.slice(2);
const total=fs.readFileSync('film/jobs-'+tag+'.jsonl','utf8').trim().split('\n');
const tracks=fs.readFileSync('film/track-'+tag+'.dat','utf8').trim().split('\n');
function plate(no) {
 const take=JSON.parse(total[no]),track=tracks[no].split(' ').map(Number);
 if(take.frame!==no||track[0]!==no)throw Error('Run slate.mjs on all frames first.');
 const serial=String(no).padStart(4,'0');
 const root='manual/interim';
 fs.mkdirSync(root,{recursive:true});
 const key=root+'/plan'+serial;
 const counts=writeProof(take,track,key);
 console.log(counts);
 const run=spawnSync('./manual/etch',[key,process.env.SCALE||'2'],{stdio:'inherit'});
 if(run.status!==0)throw Error('Cannot engrave '+key);
}
for(const frame of args)plate(+frame);

