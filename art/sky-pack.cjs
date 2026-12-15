const sharp=require('sharp'),fs=require('fs');
(async()=>{
 for(const label of ['night','day']){
  const file='art/skydome-'+label+'.png';
  let im=sharp(file);
  console.log(await im.metadata());
  await im.clone().resize(6144).webp({quality:93,effort:5}).toFile('art/'+label+'.webp');
  await im.clone().resize(2048).jpeg({quality:95}).toFile('proof/dome-'+label+'.jpg');
  const rgb=await im.clone().raw().toBuffer();fs.writeFileSync('art/'+label+'.raw',rgb);
 }
})()
