/* Colour separation for the 063 take-up spool. Requires the press
 * prints recovered from the book with npm run unpack. */
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {text,stamp,glyph,whaleSeal}=require('../art/paper.cjs');
const fs=require('fs'),sharp=require('sharp');
const dst='output/cine/';
fs.mkdirSync(dst,{recursive:true});
const W=2048,r=1024,u=W/2,s=2*Math.PI;
const {cos,sin,pow}=Math;
let random=63487;
const rng=()=>((random=Math.imul(1664525,random)+1013904223)>>>0)/4294967296;
const br='#472c20',deep='#112d33',ink='#173332',red='#bc4027',slate='#277477',pine='#135257',line='#997448';
function stock(){
 const can=createCanvas(W,W),g=can.getContext('2d');
 const grad=g.createRadialGradient(u,u,200,u-130,u-80,1240);
 for(let [v,col] of [[0,'#f6eed5'],[.5,'#eddab0'],[1,'#dfbc81']])grad.addColorStop(v,col);
 g.fillStyle=grad;g.fillRect(0,0,W,W);
 g.translate(u,u);
 function circ(x,y,r,col,w=0){
  g.beginPath();g.arc(x,y,r,0,s);if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  else{g.fillStyle=col;g.fill()}
 }
 function rule(x,y,u,v,col=ink,w=4){
  g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 circ(0,0,920,deep,90);circ(0,0,985,deep,7);
 for(let R of [823,834,862])circ(0,0,R,line,R===834?7:4);
 circ(0,0,884,'#f5c57d',3);
 for(let j=0;j<240;j++){
  g.save();g.rotate(j*s/240);rule(0,-933,0,-933-(j%5?14:28),'#ffe2a2',j%5?2.1:5);g.restore()
 }
 function type(s,y,size,f,t=0,style='bold',x=0,face='"Songti SC"'){
  text(g,s,x,y,style+' '+size+'px '+face,f,'center',t)
 }
 type('夜航邮局',-668,86,deep,18);
 rule(-442,-576,442,-576,red,7);
 for(let k of [-1,1])circ(k*447,-576,11,red);
 glyph(g,'鲸',-465,-573,442,389,-.02,deep,1.145,-.046);
 glyph(g,'渡',-4,-573,426,385,.016,deep,1.175,-.052);
 stamp(g,487,-246,.755,red,true);
 type('№',-22,127,pine,3,'italic',-436,'Baskerville');type('063',-19,167,deep,7,'400',415,'Baskerville');
 for(let i of [-1,1]){
  for(let j of [-1,1])rule(280*i,138*j,531*i,138*j,line,4)
 }
 circ(0,0,204,line,5);circ(0,0,172,ink,4);
 type('原版底片',292,86,deep,31);
 type('1′ 36″     /    2 304',437,90,deep,4,'400',0,'Baskerville');
 for(let j=0;j<4;j++)rule(-530+50*j,504+14*j,530-50*j,504+14*j,line,3.5);
 circ(0,654,80,red);whaleSeal(g,1,684,.78,ink);
 for(let j of [-1,1]){
  g.save();g.rotate(j*s*.25);
  type(j===1?'SEVEN SECONDS':'NOCTURNE',-694,47,red,7,'bold',0,'Baskerville');
  for(let k of [-1,1]){rule(316*k,-670,390*k,-670,line,4);circ(k*399,-670,8,line)}g.restore()
 }
 g.globalAlpha=.17;
 for(let i=0;i<52840;i++){
  let x=rng()*2048-u,y=rng()*2048-u,d=rng();
  rule(x,y,x+d*13,y+4*d*(rng()-.5),rng()>.56?'#815829':'#fffce5',rng()*2.4)
 }
 g.globalAlpha=1;
 let image=g.getImageData(0,0,W,W);
 for(let i=0;i<image.data.length;i+=4){
  let d=image.data[i+1],f=(rng()+rng()-1)*28;
  for(let j=0;j<3;j++)image.data[i+j]+=f+(d<151&&rng()<.012?63:0)
 }
 g.resetTransform();g.putImageData(image,0,0);fs.writeFileSync(dst+'ticket.png',can.toBuffer('image/png'))
}
async function spool(){
 const w=712,h=466,count=8,c=createCanvas(w*count,h),g=c.getContext('2d'),list=['1309','0469','1111','0407','0825','1438','1541','0989'];
 g.fillStyle='#170f10';g.fillRect(0,0,count*w,h);
 for(let [i,n] of list.entries()){
  g.save();g.translate(w*i,0);
  const frame=await loadImage(await sharp('manual/artwork/frame'+n+'.webp').resize(w-18).modulate({saturation:1.14,brightness:1.22}).png().toBuffer());
  for(let s of [1,-1]){
   let y=h*.5+s*169;g.fillStyle='#8d5535';g.fillRect(0,y,w,1.8);
   g.fillStyle='#bc8140';g.fillRect(0,h*.5+s*225,w,2.4)
  }
  g.save();g.translate(9,74);g.beginPath();g.roundRect(0,0,w-18,318,10);g.clip();g.drawImage(frame,0,0,w-18,318);g.restore();
  for(let j=0;j<7;j++){
   for(let y of [34,h-34]){
    let x=w*(j+.5)/7;
    g.globalCompositeOperation='destination-out';g.fillStyle='black';g.beginPath();g.roundRect(x-26,y-19,52,38,8);g.fill();g.globalCompositeOperation='source-over'
   }
  }
  text(g,'063',w/7,32,'bold 19px Menlo','#fdb868','center');
  text(g,n,w*6/7,h-32,'bold 18px Menlo','#fdb868','center');
  for(let [a,b] of [[2.81,33],[4.81,33],[2.81,h-34]]){g.fillStyle='#c6884a';g.fillRect(w*a/7,b-3,35,6)}
  g.restore()
 }
 fs.writeFileSync(dst+'print.png',c.toBuffer('image/png'))
}
stock();spool().catch(e=>{console.error(e);process.exitCode=1})

