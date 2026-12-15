import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const count=6,fsamp=48000,duration=96;
let data=[];
for(let i=0;i<count;i++){
 let key='bus'+i,src=`manual/interim/${key}.wav`;
 const f=fs.readFileSync(src);
 if(f.length!==44+fsamp*6*duration||f.readInt16LE(22)!==2||f.readUInt32LE(24)!==48000)throw Error('Invalid stems');
 let length=fsamp/32;
 let v=[];
 for(let j=0;j<duration*32;j++){
  let sum=0;
  for(let s=j*length;s<(j+1)*length;s++){
   let l=f.readIntLE(44+s*6,3),r=f.readIntLE(47+s*6,3);
   sum+=l*l+r*r;
  }
  v.push(Math.round(255*Math.min(1,(Math.sqrt(.5*sum/length)/8388608*2.83)**.512)));
 }
 data.push(v);
 const freq=i<2||i===5?'112k':'96k';
 execFileSync('ffmpeg',['-y','-v','error','-i',src,'-ar','32000','-map_metadata','-1','-c:a','libmp3lame','-b:a',freq,'-write_xing','1','manual/artwork/'+key+'.mp3'])
}
fs.writeFileSync('manual/artwork/waves.json',JSON.stringify(data));
console.log('Waveform blocks',data.map(d=>d.length))
