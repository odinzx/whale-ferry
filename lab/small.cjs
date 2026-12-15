// Reduced textures for the live model. The large plates remain untouched.
const sharp=require('sharp');
const targets={
  paper:[['card0',1536,94],['card1',1536,94],['chart',1536,94],['dial',570,94]],
  moon:[['moon',934,92]],desk:[['deskAO',1280,90,4,.72]]
};
(async()=>{
 for(let [name,width,quality,effort=4,blur=0] of targets[process.argv[2]]){
  let file='art/'+name;
  const src=sharp(file+'.png').resize(width);
  if(blur)src.blur(blur);
  const info=await src.webp({quality,effort}).toFile(file+'.webp');
  console.log(file,info.width,info.height,info.size)
 }
})().catch(e=>{console.error(e);process.exit(1)})
