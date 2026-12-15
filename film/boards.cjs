/* Merge the two film stages without duplicating the cast. The assembly is
 * a cache used only for the native .blend. It does not touch the plates. */
const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const {paper}=require('../art/paper.cjs'),{execFileSync}=require('node:child_process');
const rostrum='film/panorama/';
function stages(){
 const play=require('./film.json'),desk=require('./studio.json');
 const sea=fs.readFileSync('film/film.bin'),room=fs.readFileSync('film/studio.bin');
 const head=desk.parts.findIndex(p=>p.name==='cabinet'),start=desk.parts[head].batches[0].p[0];
 assert.equal(head,36);
 assert.deepEqual(play.parts.slice(0,head),desk.parts.slice(0,head));
 assert.equal(Buffer.compare(sea.subarray(0,start),room.subarray(0,start)),0);
 const surplus=play.parts.length-head;
 assert.equal(surplus,43);assert.equal(desk.parts.length,42);
 for(const p of desk.parts.slice(head)){
  p.index+=surplus;
  if(p.parent>=head)p.parent+=surplus;
  for(const s of p.batches)for(const item of [s.p,s.c,s.f,...s.delta])item[0]+=sea.length-start;
  play.parts.push(p)
 }
 fs.writeFileSync('film/sets.json',JSON.stringify(play));
 fs.writeFileSync('film/sets.bin',Buffer.concat([sea,room.subarray(start)]));
}
async function lettering(){
 // Time of deposition on the return card, scaled from 88.8 to 93.8 s.
 const width=2400,height=1310,channels=3,raw={width,height,channels};
 const bytes=Buffer.alloc(width*height*channels);
 const tip=fs.readFileSync('art/dawn-time.f32');
 const code=[89.728,90.507,90.991,91.472,92.079,92.812];
 const origin=await sharp('art/card1.png').removeAlpha().raw().toBuffer();
 const keys=await sharp('art/punch.png').resize(444,64).ensureAlpha().raw().toBuffer();
 assert.equal(keys.length,444*64*4);
 const time=(x,y,t)=>{bytes[(x+y*width)*channels]=Math.round(51*Math.max(.003,Math.min(5,t-88.8)))};
 for(let v=0;v<64;v++)for(let u=0;u<444;u++){
  const x=134+u,y=1102+v,j=(x+width*y)*3,k=keys[(v*444+u)*4+3]/255;
  for(let m=0;m<3;m++)origin[j+m]=Math.round(origin[j+m]*(1-k)+[79,25,16][m]*k);
  time(x,y,code[Math.floor(u/74)]+.00141*(v-32))
 }
 for(let v=0;v<665;v++)for(let u=0;u<696;u++){
  const x=608+u,y=400+v,j=(u+v*696)*8;
  const t=tip.readFloatLE(j+4);
  if(t>89.25&&t<93.59&&u<625&&v>35)time(x,y,t)
 }
 for(let u=1180;u<1690;u++)for(let v=676;v<1040;v++){
  const r=Math.hypot(u-1285,v-874);
  if(r<=90)time(u,v,89.089+.0011*r);
  if(u>1458&&u<1667&&v>797&&v<1010)time(u,v,93.115+(u-1560)*.000151+(v-904)*.0000613);
  if(Math.hypot(u-1623,v-771)<49)bytes[(u+v*width)*3+1]=255;
 }
 await sharp(origin,{raw}).png().toFile(rostrum+'imprint.png');
 await sharp(bytes,{raw}).png().toFile(rostrum+'order.png');
 await sharp(paper(true,true)).png().toFile(rostrum+'stock.png');
}
(async()=>{
 const {frames,signs}=await import('../manual/frames.mjs');
 stages();
 fs.mkdirSync(rostrum,{recursive:true});
 fs.writeFileSync(rostrum+'contents.json',JSON.stringify({frames,signs}));
 if(!process.argv.includes('--plates-ready'))execFileSync('./film/pavilion',frames.map(String),{stdio:'inherit'});
 for(const name of ['amber','indigo',...frames.map((_,j)=>'card'+j).slice(2,16)]){
  const wide=!name.startsWith('card');
  await sharp(rostrum+name+'.png').jpeg({quality:wide?97:91,chromaSubsampling:'4:4:4'}).toFile(rostrum+name+'.jpg')
 }
 await lettering();
 // Lossless at the master sample rate. An MP3's preroll is not interpreted
 // consistently when a strip is loaded from a packed memory stream.
 fs.mkdirSync(rostrum+'Audio',{recursive:true});
 for(let j=0;j<6;j++){
  execFileSync('ffmpeg',['-nostdin','-y','-loglevel','error','-i','manual/interim/bus'+j+'.wav','-c:a','flac','-sample_fmt','s32','-compression_level','6','-map_metadata','-1',rostrum+'Audio/bus'+j+'.flac'])
 }
 console.log('Two stages, fourteen backgrounds, one field of handwriting.')
})().catch(e=>{console.error(e);process.exitCode=1});

