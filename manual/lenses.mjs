import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const sharp=createRequire(import.meta.url)('sharp');
const args=process.argv.slice(2);
for(const name of args.length?args:['bridge','post','high','iris']){
 const base='manual/interim/'+name;
 execFileSync('./manual/radiance',[name]);
 for(let k=0;k<4;k++){
  const dest='manual/artwork/'+name+'-'+k+'.webp',source=base+'-'+k+'-map.png';
  const result=await sharp(source).webp({quality:96,smartSubsample:true,effort:5}).toFile(dest);
  console.log(name,k,result.width,result.height,result.size)
 }
}
