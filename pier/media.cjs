// Cache the non-WebGL plates and the keepsake images in the local catalogue.
// Optional: rebuilding the self-contained HTML only requires these cached plates.
const sharp=require('sharp'),fs=require('fs');
(async()=>{
 fs.mkdirSync('pier/media',{recursive:true});
 for(let [out,file,w,q] of [
 ['horizon','proof/harbor-restore.png',1920,88],['portrait','proof/harbor-upright.png',940,86],
 ['page','proof/harbor-intermediate.png',1136,85],['book','proof/harbor-portrait.png',1390,85],['scope','proof/harbor-scope.png',1884,84],
 ['poster','output/Whale-Poster.jpg',760,86],['paper','output/Whale-Wallpaper.jpg',1220,83],
 ['base','proof/turnery-0.png',1032,87],['workings','proof/turnery-1.png',1032,86],['underside','proof/turnery-2.png',1032,84],['postmark','forge/stage/Postmark.png',1314,91],['logbook','output/cine/Spool.png',1460,90]
 ]){
  if(process.argv[2]==='spool'&&out!=='logbook')continue;
  if(process.argv[2]==='case'&&!['base','workings','underside','postmark'].includes(out))continue;
  await sharp(file).resize({width:w}).webp({quality:q,effort:5}).toFile('pier/media/'+out+'.webp')
 }
})().catch(e=>{console.error(e);process.exit(1)})
