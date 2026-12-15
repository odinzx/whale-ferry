/* Render copy and grid. Working proofs may contain stand-ins.
 * Only a plate-by-plate verified manifest may be used for binding. */
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {frames,serial,signs} from './frames.mjs';
import {cuts,slug} from '../film/director.mjs';
const sharp=createRequire(import.meta.url)('sharp');
const [track='feature',folder='plates',mode='press']=process.argv.slice(2);
const draft=mode==='proof';
const final='manual/artwork',inbox='manual/interim',cache='manual/contact';
for(let dir of [final,inbox,cache])fs.mkdirSync(dir,{recursive:true});
const clean=k=>inbox+'/sample'+serial(k)+'.png';
const stamp=k=>inbox+'/plan'+serial(k);
const exists=f=>fs.existsSync(f);
const absent=frames.filter(k=>!exists(stamp(k)+'-ink.png'));
if(absent.length)execFileSync(process.execPath,['manual/project.mjs',track,...absent.map(String)],{stdio:'inherit'});
const photos=frames.filter(k=>exists('film/'+folder+'/neg'+serial(k)+'.png'));
if(photos.length!==frames.length&&!draft)throw Error('Need chosen negatives for '+frames.filter(k=>!photos.includes(k)));
if(photos.length)execFileSync('./film/develop',['-in','film/'+folder,'-track',track,'-a','0','-b','2303','-frames',photos.join(','),'-out',inbox,'-name','sample','-strict','1','-t','3'],{stdio:'inherit'});
let log=[];
for(let [index,k] of frames.entries()){
 const a=stamp(k),src='film/'+folder+'/neg'+serial(k)+'.png',have=photos.includes(k);
 const scene=have?clean(k):a+'-blue.png';
 if(have){
  const meta=await sharp(src).metadata();
  if(meta.width!==2048||meta.height!==928)throw Error('Optical gate mismatch');
 }
 const key=serial(k);
 const card=JSON.parse(fs.readFileSync(a+'.json'));
 if(card.frame!==k||card.name!==slug[index])throw Error('Wrong cut '+k);
 const data={...card,serial:key,title:signs[index],start:cuts[index]*24,end:cuts[index+1]*24,src:have?folder:null};
 const scale=1664,thumb=312;
 for(const [tag,source,width,q] of [
  ['plan',a+'-ink.png',scale,90],['cast',have?src:a+'-blue.png',scale,86],
  ['frame',scene,scale,88],['thumb',scene,thumb,77]
 ]){
  const dest=final+'/'+tag+key+'.webp';
  await sharp(source).flatten({background:'#29363a'}).resize(width).webp({quality:q,effort:4,smartSubsample:true}).toFile(dest);
 }
 log.push(data);console.log(k,data.title,have,card.name)
}
if(log.length!==19)throw Error('Wrong number of shots');
fs.writeFileSync(final+'/frames.json',JSON.stringify({track,draft,log}));

