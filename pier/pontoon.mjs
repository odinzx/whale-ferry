/* A scored ticket. The only machine-readable information is the position
 * of each black punch, no metadata, text recognition or remote requests.
 * The 14 main lanes carry yyyy mm dd hh mm ss, east of UTC by eight hours.
 * The two thin tracks verify the position and the value of the holes. */
import {watches,sealTime,pad} from './watches.mjs';
import {solid,text,line,circ,arc,oval,fill,stroke,poly,rectangle,form,linear,radial,serif,roman,random,
 rimText,tickring,star,sun,rays,wear,machineGrain} from '../app/instruments/brass.mjs';
const {sin,cos,PI,min,max,floor}=Math,T=2*PI;
const W=4000,H=1860;
const ink='#143c42',paper='#f7e6bb',red='#ac3424',brown='#794528',brass='#a57637',brine='#1b5a57',slate='#0b2324';
const mono='Menlo,Consolas,monospace';
export const piece={w:W,h:H,x:339,dx:190,y:818,dy:60};
const p=i=>i===-1?145:i===14?3002:piece.x+i*piece.dx;
const row=j=>piece.y+(9-j)*piece.dy;
export const sequence=({clock,day})=>Array.from((day+clock).replace(/[.:]/g,''),Number);
const checksum=v=>[v.reduce((s,n,i)=>s+(i*3+1)*n,6)%10,v.reduce((s,n,i)=>s+(i%2?7:3)*n,3)%10];
const columns=v=>{const [a,b]=checksum(v);return [a,...v,b]};
export function parseMask(source){
 const a=source.naturalWidth||source.width,b=source.naturalHeight||source.height;
 if(!a||a<416||Math.abs(a/b-W/H)>.015)throw Error('size');
 const c=document.createElement('canvas');
 c.width=1280;c.height=Math.round(1280*H/W);
 const g=c.getContext('2d',{willReadFrequently:true});
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(source,0,0,c.width,c.height);
 const im=g.getImageData(0,0,c.width,c.height).data;
 const sample=(x,y)=>{
  let value=0,total=0;
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   let h=(Math.floor(y*c.height/H)+j)*c.width+Math.floor(x*c.width/W)+i;
   value+=.26*im[h*4]+.67*im[h*4+1]+.07*im[h*4+2];total++
  }
  return value/total
 };
 let digits=[];
 for(let i=-1;i<=14;i++){
  let line=Array.from({length:10},(_,j)=>[sample(p(i),row(j)),j]);
  line.sort((a,b)=>a[0]-b[0]);
  if(line[0][0]>99||line[1][0]-line[0][0]<56)throw Error('pitch');
  digits.push(line[0][1])
 }
 return decode(digits)
}
export function decode(digits){
 if(digits.length!==16||digits.some(x=>!Number.isInteger(x)||x<0||x>9))throw Error('time');
 const d=digits.slice(1,15);
 if(columns(d).some((n,i)=>n!==digits[i]))throw Error('checksum');
 const pick=(i,l=2)=>Number(d.slice(i,i+l).join('')),year=pick(0,4);
 const raw=Date.UTC(year,pick(4)-1,pick(6),pick(8),pick(10),pick(12))-28800000;
 const ticket=sealTime(raw);
 if(year<1000||year>9999||sequence(ticket).some((n,i)=>n!==d[i]))throw Error('calendar');
 return ticket
}
function knot(g,x,y,k=1,col=brass){
 solid(g,()=>{
  circ(g,0,0,18,null,col,2);circ(g,0,0,14,null,col,1.3);
  star(g,0,0,27,col,0,4,.22);
  circ(g,0,0,4,paper)
 },x,y,0,k)
}
function guilloche(g,x,y,R,d,cycles,col,n=7,pen=1.38){
 for(let j=0;j<n;j++){
  g.beginPath();for(let i=0;i<=2420;i++){
   const t=T*i/2420,u=t*cycles+j*T/n,p=R+d*cos(u);
   g.lineTo(x+cos(t)*p+sin(t)*d*.44*sin(u),y+sin(t)*p-cos(t)*d*.44*sin(u))
  }
  stroke(g,col,pen)
 }
}
function lines(g,y,colour,repeats=8){
 for(let j=0;j<repeats;j++){
  g.beginPath();
  for(let x=104;x<=3045;x+=1.73){
   let u=.0523*x+T*j/repeats;
   g.lineTo(x+7*sin(u),y+14.9*cos(u)+4.5*sin(x*.031-.4*j))
  }
  stroke(g,colour,1.26)
 }
}
export function tail(g,x,y,z,col){
 solid(g,()=>{
  g.beginPath();
  g.moveTo(-153,7);g.bezierCurveTo(-108,-95,17,-6,48,-13);
  g.bezierCurveTo(106,-18,121,-50,95,-64);
  g.quadraticCurveTo(76,-68,73,-109);g.quadraticCurveTo(94,-102,117,-80);
  g.bezierCurveTo(140,-105,166,-91,187,-85);
  g.quadraticCurveTo(177,-82,154,-69);g.quadraticCurveTo(143,-64,132,-65);
  g.bezierCurveTo(92,47,-18,88,-130,41);
  g.quadraticCurveTo(-137,37,-153,7);
  fill(g,col);
  circ(g,-96,-11,5.1,ink);
  g.beginPath();g.moveTo(-152,12);g.quadraticCurveTo(-100,22,-62,15);stroke(g,ink,4);
  g.beginPath();g.moveTo(-154,26);g.bezierCurveTo(-30,82,103,2,129,-78);stroke(g,ink,1.86);
  g.beginPath();g.moveTo(-52,17);g.quadraticCurveTo(-42,83,59,92);g.quadraticCurveTo(26,75,-14,21);fill(g,col);stroke(g,ink,1.76);
  for(let q of [[-118,-52],[-76,-71],[-59,-58]])circ(g,...q,3.8,col)
 },x,y,-.158,z)
}
function cancel(g,x,y,k,time){
 solid(g,()=>{
  const ox='#ba3421';
  for(let [r,w] of [[218,6],[201,3.1],[163,2.78]])circ(g,0,0,r,null,ox,w);
  tickring(g,0,0,192,96,8,6,18,ox,2.6);
  for(let sign of [-1,1]){
   star(g,sign*182,0,21,ox,0,5,.48);
   line(g,-148,sign*40,148,sign*40,3.4,ox)
  }
  for(let j=0;j<4;j++){
   g.beginPath();for(let x=145;x<=361;x+=3)g.lineTo(x,-51+j*32+sin(x/26-.14*j)*9);stroke(g,ox,4.63)
  }
  text(g,'签 收',0,-91,55,ox,serif,700,'center',6);
  text(g,time.clock,0,1,53,ox,roman,600,'center',3);
  text(g,time.day,0,91,31,ox,roman,600,'center',2.3)
 },x,y,-.216,k)
}
function cellulose(g,seed){
 const r=random(seed);
 g.fillStyle=radial(g,2020,770,2347,['#fff5da','#f5e7c5','#f0e0b9','#dbbc86'],18,-320,-414);g.fillRect(0,0,W,H);
 g.save();
 for(let i=0;i<25359;i++){
  let x=W*r(),y=H*r();
  g.fillStyle=r()>.516?'#86461e16':'#fff9dd67';g.fillRect(x,y,.7+r()**1.37*17,.41+r()*2)
 }
 g.restore();
 for(let j=0;j<2;j++){
  const c=j===0?'#905e30':'#1b504c';
  const m=j===0?48:65;
  rectangle(g,m,m,W-m*2,H-m*2,null,c,3.25)
 }
 const water='#bb8a502a';
 guilloche(g,2136,1097,495,112,53,water,9);
 guilloche(g,2136,1097,401,68,64,water,8);
 guilloche(g,2136,1097,241,56,24,water,7);
 for(let i=0;i<4;i++)circ(g,2136,1097,334*i+313,null,'#ad722823',2);
 // The stock and the two notches at the tear line are transparent,
 // so a recipient can put the print onto a different desktop.
 g.save();g.setLineDash([13,14]);line(g,3090,10,3090,H-10,2.53,'#705236');g.restore();
 for(let x of [57,3943])for(let y of [56,H-56])knot(g,x,y,1.26,ink)
}
function windowStrip(g,images){
 const w=380,y=332;
 const ox='#1c2b2d';
 rectangle(g,102,y,2943,346,ox,'#37200f',2,4);
 for(let i=0;i<75;i++){
  let x=102+2943*(i+.5)/75;
  for(let h of [y+13,y+315])rectangle(g,x-10,h,20,18,paper,null,0,4.1)
 }
 for(let i=0;i<7;i++){
  const x=p(i*2)-95;
  const [time]=watches[i];g.save();
  g.beginPath();g.rect(x+5,y+42,w-10,210);g.clip();
  g.drawImage(images[i],x+5,y+42,w-10,210);g.restore();
  rectangle(g,x+5,y+42,w-10,210,null,'#eacea145',2,1.4);
  text(g,time,x+w/2,y+282,33,paper,roman,500,'center',2.72);
  for(let j of [-1,1])line(g,x+w/2+j*160,y+282,x+w/2+j*99,y+282,1.26,'#baa476')
 }
 solid(g,()=>text(g,'底 片',0,0,38,soft,serif,600,'center',6),169,y+155,-PI/2);
 solid(g,()=>text(g,'０ ６ ３',0,0,29,soft,serif,500,'center',6),2974,y+155,PI/2)
}
const soft='#e7bb78';
function punch(g,code){
 const guards=columns(code);
 for(let j=0;j<10;j++){
  let y=row(j);
  line(g,103,y,3042,y,j%3===0?2.6:1.73,j%3===0?'#2d595485':'#8250204f');
  for(let x of [224,2931])text(g,j,x,y-16,19.3,brass,mono,500)
 }
 for(let i=-1;i<=14;i++){
  let x=p(i),guard=i===-1||i===14,active=guards[i+1];
  if(i>=0&&i<14){
   const h=x+95;
   if(i%2){
    line(g,h,766,h,1423,1.91,'#78552b6e');star(g,h,767,7.8,brass)
   }else{g.save();g.setLineDash([4,11]);line(g,h,794,h,1382,1.5,'#885a3888');g.restore()}
   text(g,code[i],x,1453,59,i>=8?red:ink,roman,500);
   if(!(i%2))line(g,x-89,1509,x+280,1509,3.5,i>=8?'#a03925cc':'#20433fc2')
  }
  for(let j=0;j<10;j++){
   const y=row(j);
   if(j!==active){
    circ(g,x,y,guard?5.4:10.8,null,'#9968316b',1.37);
    circ(g,x,y,guard?1.39:2.73,'#a868374f');continue
   }
   let r=guard?15:24.14;
   circ(g,x,y+2.93,r+1.724,'#fff8d1');
   circ(g,x,y,r+2.19,'#af8044');
   circ(g,x,y,r,radial(g,x,y,r,['#091819','#122727','#1a302c','#411709'],1,-7,-2));
   arc(g,x,y,r-1.74,.214,2.747,1.86,'#a4794b')
  }
 }
 for(let [j,u] of ['公 元','年','月','日','时','分','秒'].entries()){
  text(g,u,p(j*2)+95,1564,33,j>3?red:ink,serif,600,'center',5)
 }
 for(let j of [-1,1]){
  knot(g,j<0?145:3002,1442,.83,red);
  knot(g,j<0?145:3002,757,.73,brass)
 }
}
function stub(g,time){
 // guilloché sun, small whale and day stamp
 const m=3518;
 form(g,3141,107,745,1646,31,null,brine,5.4);
 form(g,3153,119,721,1622,24,null,brass,1.94);
 form(g,3163,129,701,570,26,ink,brine,1.2);
 g.save();g.beginPath();g.rect(3179,134,670,551);g.clip();
 for(let i=0;i<3;i++){
  guilloche(g,m,455,197-41*i,28,39,'#ebc99084',5,1.1)
 }
 circ(g,m,456,103,'#df6a34');
 for(let i=0;i<44;i++){
  let t=i*T/44;
  line(g,m+cos(t)*116,456+sin(t)*116,m+cos(t)*142,456+sin(t)*142,2.82,'#faca8193')
 }
 const r=random(333);
 for(let i=0;i<525;i++){
  let x=m-337+r()*674,y=145+r()*540;
  if((x-m)**2+(y-456)**2<24000)continue;
  circ(g,x,y,r()**4*1.81+.43,paper)
 }
 for(let j=0;j<14;j++){
  g.beginPath();for(let x=m-350;x<m+361;x+=3)g.lineTo(x,611+6.61*j+9.8*sin(x/83-.041*j)+6*cos(x/27+j*.054)+4*sin(x/18));
  stroke(g,'#e5b57ab1',1.5)
 }
 for(let j of [-1,1]){
  star(g,m+j*263,222,21,paper);
  star(g,m+j*281,471,14,gold)
 }
 g.restore();
 // The whale is printed as a paper knockout on the night sea.
 tail(g,m-5,491,1.39,paper);
 text(g,'·　夜 航 邮 局　·',m,210,38,paper,serif,600);
 text(g,'第 七 渡 口',m,782,46,ink,serif,600,'center',8);
 line(g,3241,858,3788,858,3,brass);line(g,3241,865,3788,865,1.34,brass);
 text(g,'Nº   0 6 3',m,968,118,red,roman,'italic','center',4);
 line(g,3241,1068,3788,1068,3,brass);
 cancel(g,m-37,1369,1.087,time);
 text(g,'留 存 联',m,1677,32,ink,serif,600,'center',11)
}
const gold='#dba451';
export function receipt(canvas,images,time){
 canvas.width=W;canvas.height=H;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 const code=sequence(time);
 g.imageSmoothingQuality='high';g.lineJoin='round';g.lineCap='round';
 cellulose(g,423422);
 // The postmark belongs to the actual instant of the click.
 text(g,'鲸渡',130,202,123,ink,serif,700,'left',22);
 line(g,475,142,475,256,2.8,ink);
 text(g,'夜航纪念票',525,204,63,ink,serif,600,'left',11);
 text(g,'开工',1185,152,33,brown,serif,600,'left',4);
 text(g,'2026.12.14',1301,154,37,ink,roman,500,'left',2);
 text(g,'23 : 59 : 53',1185,242,74,ink,roman,500,'left',1.33);
 const around=metallic(g);
 line(g,1667,201,2406,201,1.87,around);
 for(let i=0;i<7;i++)knot(g,1755+96*i,201,i===3?.81:.46,i===3?red:brass);
 text(g,'落印',2510,152,33,red,serif,600,'left',4);
 text(g,time.day,2624,154,37,ink,roman,500,'left',2);
 text(g,time.clock.replaceAll(':',' : '),2510,242,74,red,roman,500,'left',1.33);
 windowStrip(g,images);
 lines(g,723,'#966b3981',6);
 punch(g,code);
 line(g,107,1629,3040,1629,3,ink);line(g,107,1636,3040,1636,1.29,ink);
 text(g,'七张底片，十四个音。',124,1715,43,ink,serif,600,'left',5.4);
 text(g,'Astra',1574,1715,61,red,roman,'italic','center',2);
 text(g,'底片摄于二〇二六年十二月十五日　·　东八区',3010,1715,34,ink,serif,500,'right',4);
 stub(g,time);
 const r=random(64),px=g.getImageData(0,0,W,H),d=px.data;
 for(let j=0;j<d.length;j+=4){
  let a=(r()+r()-1)*16;
  d[j]+=a;d[j+1]+=a;d[j+2]+=a
 }
 g.putImageData(px,0,0);
 g.save();g.globalCompositeOperation='destination-out';
 for(let x of [0,W])for(let i=0;i<31;i++)circ(g,x,30+60*i,15.1,slate);
 for(let y of [0,H])circ(g,3090,y,51,slate);
 g.restore();
 return code
}
function metallic(g){return linear(g,1667,201,2406,201,['#b68345','#744830','#ac7733'])}

