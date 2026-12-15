import {printTune} from '../parcel/bell.mjs';
import {standard} from '../forge/instrument.mjs';
import fs from 'node:fs';
import {strict as assert} from 'node:assert';
const scores={key:standard(),burst:Array(16).fill(63),vacant:Array(16).fill(0),dotted:[1,8,4,16,0,0,8,4,16,8,4,8,20,4,1,0]};
for(let [name,score] of Object.entries(scores)){
 let t=performance.now();
 let {L,R,count,gain,peak}=printTune(score);
 let f=new Float32Array(count*2),s=0,h=0;
 for(let i=0;i<count;i++){
  s+=L[i]**2+R[i]**2;
  f[i*2]=L[i];f[2*i+1]=R[i];
  h=Math.max(h,Math.abs(L[i]),Math.abs(R[i]))
 }
 console.log(name,'ms',Math.round(performance.now()-t),'peak',h.toFixed(4),'RMS dB',(10*Math.log10(s/count/2)).toFixed(2),peak.toFixed(2),gain.toFixed(2));
 assert(h<.945&&h>.46&&L[0]===0&&R.at(-1)===0);
 if(process.argv.includes('--export'))fs.writeFileSync('music/comb-'+name+'.raw',Buffer.from(f.buffer))
}
