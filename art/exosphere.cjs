const sharp=require('sharp');
(async()=>{
 for(let name of ['jove','ether']){
  let a=await sharp('art/'+name+'.png').resize(name==='jove'?2560:3072).webp({quality:name==='jove'?78:84,effort:5,smartSubsample:true}).toFile('art/'+name+'.webp');
  console.log(name,a.width,a.height,a.size);
 }
})()
