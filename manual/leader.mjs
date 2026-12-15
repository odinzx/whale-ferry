// Short alignment marks anchor each decoded layer independently. MP3
// priming may be kept or cut differently by different playback engines.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const root='manual/artwork/',waves=JSON.parse(fs.readFileSync(root+'waves.json'));
const marks=waves.map((v,i)=>{
 const at=v.indexOf(Math.max(...v))*1000;
 const f=execFileSync('ffmpeg',['-nostdin','-v','error','-i',root+'bus'+i+'.mp3','-af','pan=mono|c0=c0','-ar','32000','-f','f32le','-'],{maxBuffer:15000000});
 if(f.length!==4*32000*96)throw Error('Faulty gapless ref '+i);
 const a=Array.from({length:1243},(_,j)=>f.readFloatLE(4*(at+j)));
 const m=Math.max(...a.map(Math.abs));
 if(!m)throw Error('Missing reference sound');
 return {at,w:a.map(x=>Math.round(127*x/m))}
});
fs.writeFileSync(root+'leader.json',JSON.stringify(marks));
