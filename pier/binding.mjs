/* Cloth over boards. The blue drawing printed on the front is the same
 * articulated wire drawing the reader can turn over on plate two. */
import {geometry,model,project,orient} from '../manual/keel.mjs';
import {rnd,sm} from '../engine/loom.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),{createCanvas}=require('@napi-rs/canvas');
const {text}=require('../art/paper.cjs'),sharp=require('sharp');
const W=1180,H=1530,col=635,r=rnd(52637),{min,max,pow,exp,sin,cos,PI,hypot,floor}=Math,T=2*PI;
const c=createCanvas(W,H),g=c.getContext('2d');
const foil='#ff0000',cool='#00ff00',copper='#0000ff',ground='black';
function fill(col){g.fillStyle=col;g.fill()}
function line(w=2,col=foil){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function arc(x,y,r,w=0,col=foil,a=0,b=T){
 g.beginPath();g.arc(x,y,r,a,b);if(w)line(w,col);else fill(col)
}
function rule(x,y,X,Y,w=2,col=foil){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);line(w,col)
}
function star(x,y,w,h=w*1.31,col=foil){
 g.beginPath();g.moveTo(x,y+h);
 for(let [u,v] of [[-1,0],[0,-1],[1,0],[0,1]])g.quadraticCurveTo(x,y,x+w*u,y+h*v);
 fill(col)
}
function box(x,y,w,h,r,weight,color){
 g.beginPath();g.roundRect(x,y,w,h,r);if(weight)line(weight,color);else fill(color)
}
g.fillStyle='black';g.fillRect(0,0,W,H);
g.lineJoin=g.lineCap='round';
// Window. The seven rings are registered on one pole.
const cx=641,cy=804;
for(let [i,rad] of [148,217,252,292,343,377,383].entries()){
 arc(cx,cy,rad,i===4?2.9:1.5,i%2?'#6d0000':'#b40000')
}
for(let j=0;j<120;j++){
 let a=T*j/120,d=j%15===0?38:j%5===0?19:9;
 rule(cx+cos(a)*385,cy+sin(a)*385,cx+cos(a)*(385-d),cy+sin(a)*(385-d),j%15?1.7:3.3,j%5?'#c60000':foil)
}
for(let s of [-1,1]){
 star(cx+s*383,cy,18,25);star(cx,cy+s*383,15,25);
}
for(let i=0;i<226;i++){
 const x=196+857*r(),y=406+820*r();
 if(hypot(x-cx,y-cy)<69)continue;
 const a=r();if(a<.16)star(x,y,4+r()*5,6+r()*9);else arc(x,y,1.01+r()**3*2.73)
}
arc(495,662,108,0,ground);
arc(495,662,102,2.4,foil);
arc(495,662,91,0,copper);
for(let i=0;i<42;i++){
 let a=i*T/42;
 if(i>0&&i<=21)continue;
 let R=i%3===0?143:124;
 rule(495+cos(a)*110,662+sin(a)*110,495+cos(a)*R,662+sin(a)*R,2.3,foil)
}
// Waves on the edge of the cloth.
g.save();
g.beginPath();g.rect(170,1030,928,186);g.clip();
for(let j=0;j<14;j++){
 g.beginPath();
 for(let k=164;k<=1101;k++){
  const u=sm(569,1078,k);
  const y=1124+7*j+20*sin(k*.009+j*.062)+12.1*cos(k*.0167+j*.016)+11.7*cos(k*.041-j*.159)*u-17.5*u;
  g.lineTo(k,y)
 }
 line(j%3?1.7:3,j%3?'#770000':'#c30000')
}
g.restore();
// Copperplate wireframe. The nearer wing is printed over the tail.
g.save();g.translate(614,820);g.rotate(-.326);
const sea=project(model(geometry()),1.35,orient(.012,.407),.743);
for(let q of [sea[2],sea[0],sea[1]]){
 const point=i=>[q.xyz[i*3]*47,q.xyz[i*3+1]*47];
 for(let layer of q.layers){
  const z=layer.cage;
  g.beginPath();
  for(let i=0;i<z.length;i+=4){
   let p=point(z[i]),a=point(z[i+1]),b=point(z[i+2]);
   if((a[0]-p[0])*(b[1]-p[1])<(b[0]-p[0])*(a[1]-p[1]))continue;
   g.moveTo(...p);g.lineTo(...a);g.lineTo(...b);g.lineTo(...point(z[i+3]));g.closePath()
  }
  line(7,ground);fill(ground);
  for(let [k,l] of layer.lines.entries()){
   g.beginPath();for(let i of l)g.lineTo(...point(i));
   line(k%3?1.63:2.62,k%3?'#009d00':cool)
  }
  for(let [k,l] of layer.ribs.entries()){
   g.beginPath();for(let i of l)g.lineTo(...point(i));
   line(1.66,k%3?'#008c00':'#00c400')
  }
 }
 for(let p of q.l){
  if(p.kind==='throat'||p.kind==='lip')continue;
  g.beginPath();for(let i of p.ids)g.lineTo(...point(i));
  if(p.kind==='axis')line(9,ground);
  line(p.kind==='trim'?2.6:4.1,foil);
 }
 for(let p of q.pins){
  if(p.kind==='eye'&&p.s>0){
   arc(...point(p.i),13,0,ground);arc(...point(p.i),9,3,foil);
   arc(...point(p.i),3,0,foil)
  }else if(p.kind==='spot'&&p.s>0&&p.size>.625){
   arc(...point(p.i),1.5+2*p.size,0,foil)
  }
 }
}
g.restore();
// Turned corners, two rules, title, colophon.
for(let [d,w] of [[49,4],[62,1.8]]){
 box(86+d,d,W-86-2*d,H-2*d,5,w,foil)
}
for(let i=0;i<2;i++)for(let j=0;j<2;j++){
 g.save();g.translate(i?W-55:141,j?H-55:55);g.scale(i?-1:1,j?-1:1);
 box(-9,-9,99,99,2,0,ground);
 for(let k=0;k<2;k++){
  const f=k*13,R=44+f,a=Math.asin(f/R);
  g.beginPath();g.moveTo(110,-6+f);g.lineTo(-6+R*Math.cos(a),-6+f);
  g.arc(-6,-6,R,a,PI*.5-a);g.lineTo(-6+f,110);line(k?1.8:4)
 }
 star(44,45,12.5,16);
 g.restore()
}
const song='"Songti SC","STSong",serif',type='Baskerville,serif';
text(g,'夜航邮局',col,158,'bold 38px '+song,foil,'center',19);
for(let d of [-1,1]){
 rule(col+d*144,157,col+d*327,157,2);
 star(col+d*344,157,9,12)
}
text(g,'造鲸手册',col,289,'bold 132px '+song,foil,'center',44);
rule(193,1216,1074,1216,2);
text(g,'七 张 图 版',col,1301,'bold 43px '+song,foil,'center',7);
for(let x of [456,814])star(x,1300,9,12);
text(g,'Nº 063',col,1392,'italic 43px '+type,foil,'center',7);
for(let d of [-1,1])rule(col+d*109,1394,col+d*277,1394,2);
// Spine bands.
for(let y of [89,103,127,141,1391,1405,1429,1443])rule(0,y,76,y,y%3===1?4:2.6);
for(let y of [184,763,1348])star(43,y,15,21);
const sheet=g.getImageData(0,0,W,H),bits=sheet.data;
const R=new Float32Array(W*H),height=new Float32Array(W*H);
const smooth=x=>exp(-x*x);
for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
 const k=i*4,grain=r()-.5,u=T*(.2831*x+.09*sin(.134*y)+.216*grain),v=T*(.299*y+.15*sin(.044*x));
 R[i]=sin(u)*.365+sin(v)*.416+cos(.5*u)*cos(.5*v)*.346+grain;
 height[i]=max(bits[k],bits[k+1],bits[k+2])/255
}
const row=new Float32Array(H),warp=new Float32Array(W);row.forEach((_,j)=>row[j]=r()-.5);warp.forEach((_,j)=>warp[j]=r()-.5);
for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
 let sky=1-.143*y/H-.095*x/W+.152*cos(x*.00443+y*.00263-1.9);
 const edge=min(x,W-x,y,H-y),ribs=R[i];
 let sh=.92+.138*ribs+.031*(row[y]+warp[x])+.081*(r()-.5);
 const left=1+.44*smooth((x-33)/17)-.53*smooth((x-4)/16)-.53*smooth((x-83)/12)+.272*smooth((x-103)/8)+.17*smooth((x-66)/8);
 const glint=(.58*smooth((x-37)/11)+.6*smooth((x-98)/5)+.183*smooth((x-70)/5))*(1-.42*y/H);
 let base=sky*sh*left;
 const k=i*4,l=height[i],metal=((height[i-1]||0)+(height[i-W]||0)-(height[i+1]||0)-(height[i+W]||0))*.5;
 const high=smooth((y+.86*x-864)/148)+.715*smooth((y+.86*x-1873)/201);
 const lit=.834+.273*high+.112*sin(y*.0115+x*.0038)+.055*ribs+.16*metal;
 const edge0=(.671*smooth((y-4)/3)+.75*smooth((x-3)/4)-.455*smooth((x-W+7)/4)-.575*smooth((y-H+7)/4));
 const a=bits[k]/255,b=bits[k+1]/255,d=bits[k+2]/255;
 const q=51*glint+44*edge0+3.5*(r()-.5)+18*metal;
 const shade=q*(1-l);
 let sparkle=high*a*19;
 bits[k]=(12*base+2)*(1-l)+shade+lit*(254*a+156*b+227*d)+sparkle;
 bits[k+1]=(69*base+3)*(1-l)+shade+lit*(208*a+228*b+91*d)+sparkle;
 bits[k+2]=(76*base+6)*(1-l)+shade+lit*(119*a+221*b+46*d)+sparkle*2.7;
 bits[k+3]=255
}
g.putImageData(sheet,0,0);
// Edge of the page block, endpapers, a linen ribbon and the front board.
const page=createCanvas(W+105,H+217),p=page.getContext('2d');
p.translate(30,35);p.transform(.997,-.029,.019,.987,0,43);
p.lineJoin='round';
function board(x,y,w,h,r,col){
 p.fillStyle=col;p.beginPath();p.roundRect(x,y,w,h,r);p.fill()
}
for(let z=0;z<12;z++)board(18,59-z,W,H,22,z===11?'#174040':'#0a282b');
for(let z=0;z<102;z++){
 let x=19-z*.185,y=58-z*.469;
 let a=Math.max(0,Math.min(1,.65+.4*r()-.62*smooth((z-93)/14)-.44*smooth(z/12)));
 board(x+31,y+12,W-43+r()*3,H-25+r()*3,12,'rgb('+floor(93+167*a)+' '+floor(66+165*a)+' '+floor(39+138*a)+')')
}
p.save();p.translate(834,H+21);p.rotate(-.067);
let grad=p.createLinearGradient(0,0,93,0);
for(let [f,k] of [[0,'#631715'],[.07,'#ab3620'],[.31,'#df5931'],[.58,'#b43922'],[.85,'#a0291d'],[.98,'#db4b2e'],[1,'#781e13']])grad.addColorStop(f,k);
p.fillStyle=grad;p.beginPath();p.moveTo(0,-28);p.lineTo(93,-28);p.lineTo(93,91);p.lineTo(47,64);p.lineTo(0,91);p.closePath();p.fill();
p.fillStyle='#56100547';for(let y=1;y<63;y+=2)p.fillRect(0,y,93,.71);
p.restore();
for(let j=0;j<18;j++)board(1.5,.74*(18-j),W,H,19,j>11?'#123537':'#091f22');
p.beginPath();p.roundRect(0,0,W,H,19);p.clip();p.drawImage(c,0,0);
fs.mkdirSync('pier/media',{recursive:true});
await sharp(page.toBuffer('image/png')).resize(1080).webp({quality:90,effort:5}).toFile('pier/media/binding.webp')

