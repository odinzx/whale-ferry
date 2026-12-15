/* The ink front carries the arrival time of each printed pixel. Use the
 * original card's coverage, including capillary strokes and the dry edge. */
const fs=require('fs'),sharp=require('sharp');
const {paper}=require('../art/paper.cjs');
const out='manual/artwork/';
async function main(){
 const w=696,h=665,x0=608,y0=400;
 const page=paper(true,true);
 const printed=fs.readFileSync('art/card1.png');
 const timed=fs.readFileSync('art/dawn-time.f32');
 const path=fs.readFileSync('art/dawn-tip.txt','utf8').trim().split('\n').map(line=>line.split(' ').map(Number));
 const box={left:x0,top:y0,width:w,height:h};
 const pixels=await sharp(printed).extract(box).removeAlpha().raw().toBuffer();
 const clean=await sharp(page).extract(box).removeAlpha().raw().toBuffer();
 const field=Buffer.alloc(w*h*3);
 let n=0;
 for(let i=0;i<w*h;i++){
  const p=i*3;
  const coverage=(clean[p]+clean[p+1]-pixels[p]-pixels[p+1])/Math.max(1,clean[p]+clean[p+1]-84);
  if(coverage<.012)continue;
  const t=timed.readFloatLE(i*8+4);
  // Clear the earlier line of handwriting and the ray marks, printed separately.
  if(t>=93.6||t<89.25||i%w>618)continue;
  field[p]=Math.round(Math.min(255,(t-89.25)*70));
  field[p+1]=Math.round(Math.min(255,255*coverage));n++
 }
 await sharp(field,{raw:{width:w,height:h,channels:3}}).png({compressionLevel:9}).toFile(out+'arrival.png');
 await sharp(page).webp({quality:91,effort:5}).toFile(out+'wash.webp');
 await sharp(printed).extract({left:108,top:253,width:783,height:198}).webp({quality:95,effort:5}).toFile(out+'yesterday.webp');
 let names=[[],[],[],[],[],[]];
 for(const [t,x,y,r,j] of path)names[j].push([Math.round((t-89.25)*10000),Math.round(x*4),Math.round(y*4),Math.round(r*32)]);
 fs.writeFileSync(out+'glide.json',JSON.stringify(names));
 console.log('Timed pixels',n,'samples in each stroke',names.map(a=>a.length))
}
main().catch(e=>{console.error(e);process.exit(1)})

