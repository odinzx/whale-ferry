// Printing plates. The same pressure strokes occur on the loading card,
// the projector title and the enamel badge on the automaton.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),sharp=require('sharp'),path=require('node:path');
const {glyph}=require('../art/brush.cjs');
const {sin,cos,min,max,PI,atan2,floor,round}=Math,T=2*PI;
const [source='proof/bay4.png',name='proof/foil1.jpg',trial='one',n=0]=process.argv.slice(2);
const subtle='#e7c794',wa='#ffe1a7',brass='#dfb170',ivory='#fff0cb',heading='600 34px "Songti SC"',roman='Baskerville';
const stroke=(g,d,c,w=1)=>{g.beginPath();for(let [x,y] of d)g.lineTo(x,y);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const circle=(g,x,y,r,c,w=1.7,a=0,b=T)=>{g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
const fill=(g,x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,T);g.fillStyle=c;g.fill()};
function rng(x){return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x*2.3283064365386963e-10}}
function label(g,s,x,y,f,color,spacing=0,alignment=.5){
 g.font=f;g.textAlign='left';g.textBaseline='middle';g.fillStyle=color;
 const a=[...s],l=a.map(x=>g.measureText(x).width);
 x-=alignment*(l.reduce((a,b)=>a+b,0)+(l.length-1)*spacing);
 for(let i=0;i<a.length;i++){g.fillText(a[i],x,y);x+=l[i]+spacing}
}
function lines(g,s,x,y,fs,advance,color){
 const chars=[...s];let base=y;
 for(let a of chars){
  let end=a==='。';
  label(g,a,x+(end?fs*.35:0),base,(end?'400':'600')+' '+fs+'px "Songti SC"',color);
  base+=advance
 }
}
function mark(g,x,y,d,c,turn=0){
 g.save();g.translate(x,y);g.rotate(turn);
 g.beginPath();g.moveTo(0,-d);
 for(let i=0;i<4;i++){
  let a=i*PI/2,b=a-PI/4;
  g.quadraticCurveTo(d*.154*cos(b),d*.154*sin(b),d*cos(a),d*sin(a))
 }
 g.closePath();g.fillStyle=c;g.fill();g.restore()
}
function moon(g,W,H,phase){
 // Short marks every second. The seven open stations represent the
 // seven remaining seconds in the original watch's revolution.
 let X=.724*W,Y=.202*H,R=.158*W;
 g.save();g.translate(X,Y);
 let ix=1;
 const sun='#ffe0a5';
 for(let i=0;i<120;i++){
  const a=i*T/120;
  let x=sin(a),y=-cos(a),pole=i%10===0,k=i%2===0;
  if(phase===1&&i>36&&i<96)continue;
  if(phase===2&&i>49&&i<85)continue;
  if(i>=106&&k){
   mark(g,x*(R+33),y*(R+33),i===106?17:8,wa,a);
   if(i===106)circle(g,x*(R+33),y*(R+33),23,wa,1.3);
  }else{
   let lo=R+21,hi=lo+(pole?26:k?13:6);
   stroke(g,[[x*lo,y*lo],[x*hi,y*hi]],k?'#f5d29cbb':'#fae2b988',pole?3.2:k?1.993:1.6);
   if(pole)fill(g,x*(hi+13),y*(hi+13),3.34,ivory)
  }
 }
 circle(g,0,0,R+12,'#e7c7868b',1.5,-T*.492,T*.118);
 circle(g,0,0,R+72,'#faeabd75',1.3,-T*.36,-T*.147);
 circle(g,0,0,R+83,'#ffedb796',1.6,-T*.329,-T*.174);
 g.restore()
}
function etch(g,n,w,h,turn,key,x,y,serif){
 let canvas=createCanvas(Math.ceil(w)+55,Math.ceil(h)+55),ctx=canvas.getContext('2d');
 const r=rng(8317+n);
 ctx.save();ctx.translate(23,24);
 let base=ctx.createLinearGradient(w*.096,0,w*.733,h);
 base.addColorStop(0,'#ffeab7');base.addColorStop(.189,'#ffe9b4');base.addColorStop(.353,'#fff0c0');
 base.addColorStop(.517,'#fbd78f');base.addColorStop(.713,'#ffe7b5');base.addColorStop(1,'#eabc78');
 glyph(ctx,key,0,0,w,h,turn,base,n?1.071:1.04,n?-.046:-.063);ctx.restore();
 ctx.globalCompositeOperation='source-in';ctx.fillStyle=base;ctx.fillRect(0,0,w+59,h+59);
 ctx.globalCompositeOperation='source-atop';
 for(let i=0;i<62873;i++){
  let x=w*r()+22,y=h*r()+25;
  ctx.fillStyle=i%2?'#e4781438':'#ffffe143';
  ctx.fillRect(x,y,.42+r()*1.9,.316+3.7*r()**4)
 }
 ctx.globalCompositeOperation='destination-out';
 for(let i=0;i<2375;i++){
  let x=w*r()+22,y=h*r()+25;
  stroke(ctx,[[x,y],[x-3.63*r(),y+r()**3*12.6]],'#121729a8',.13+r()**4*1.586);
 }
 g.save();
 g.shadowColor='#020607db';g.shadowBlur=11;g.shadowOffsetX=1;g.shadowOffsetY=4;
 g.drawImage(canvas,x-23,y-24);
 g.restore()
}
async function main(){
 const im=await loadImage(source),seal=await loadImage('art/red.png');
 const w=im.width,h=im.height;
 if(w/h>.993)throw Error('Vertical print expected');
 const W=2400,H=W*h/w;
 let root=createCanvas(w,h),g=root.getContext('2d');
 g.imageSmoothingQuality='high';g.drawImage(im,0,0);g.save();g.scale(w/W,w/W);
 if(['one','three'].includes(trial))moon(g,W,H,trial==='one'?1:2);
 const u=trial==='two'?455:419;
 let xx=trial==='two'?172:187,yy=trial==='two'?199:213;
 etch(g,0,u,.984*u,-.052,'鲸',xx+13,yy);etch(g,1,u*1.025,1.047*u,.017,'渡',xx-1,yy+1.021*u);
 g.save();g.translate(xx+u*1.076,yy+u*1.935);g.rotate(-.117);g.drawImage(seal,-34,-39,68,79);g.restore();
 let k=xx+u+152,fo=42.6,b=yy+u*.23;
 g.shadowColor='#061528';g.shadowBlur=8;
 lines(g,'你去睡了。',k,b,fo,fo*1.49,ivory);
 lines(g,'鲸来接班。',k-fo*1.917,b+fo*2.261,fo,fo*1.49,ivory);
 g.shadowBlur=0;
 const foot=H-169,start=183;
 if(trial==='one'||trial==='two'){
  let grad=g.createLinearGradient(0,H,0,H-567);
  grad.addColorStop(0,'#000713be');grad.addColorStop(1,'#06111b00');
  g.fillStyle=grad;g.fillRect(0,H-570,W,570);
  label(g,'夜航邮局',start,foot,'600 34px "Songti SC"',ivory,13,0);
  stroke(g,[[start+219,foot-17],[start+219,foot+15]],'#f1cd86aa',1.6);
  label(g,'Nº  063',start+262,foot,'italic 39px '+roman,wa,4.25,0);
  label(g,'23 : 59 : 53',W-start,foot,'40px '+roman,ivory,6.117,1);
  const center=W/2;
  const y=foot-2;
  for(let j=-3;j<=3;j++){
   let x=center+j*47;
   if(j===0)mark(g,x,y,18,wa);else circle(g,x,y,3.9+j*.139,subtle,2.119)
  }
  for(let s of [-1,1]){
   let grad=g.createLinearGradient(center+192*s,y,center+482*s,y);
   grad.addColorStop(0,'#f8d491a8');grad.addColorStop(1,'#f8d49100');
   stroke(g,[[center+192*s,y],[center+482*s,y]],grad,1.731)
  }
 }
 g.restore();
 let encoded=sharp(await root.encode('png')).withMetadata({density:300});
 if(name.endsWith('.jpg'))encoded=encoded.jpeg({quality:w<1500?94:96,mozjpeg:true,chromaSubsampling:'4:4:4'});
 else encoded=encoded.png({compressionLevel:8});
 await encoded.toFile(name);console.log(name,w,h,'px',fs.statSync(name).size)
}
main().catch(e=>{console.error(e.stack);process.exit(1)})
