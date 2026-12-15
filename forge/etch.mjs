// Screen-printed and chased inscriptions, in their unwrapped aspect ratio.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {PI,TAU,sin,cos,min,max,random,solid,text,serif,roman,circ,oval,arc,line,rectangle,fill,stroke,linear,radial,star,sun,wear,icon} from '../app/instruments/brass.mjs';
const require=createRequire(import.meta.url);
const {createCanvas}=require('@napi-rs/canvas'),{glyph,compass,stamp,whaleSeal}=require('../art/paper.cjs');
const out=process.argv[2]||'forge/stage';
fs.mkdirSync(out,{recursive:true});
const gold='#edb463',brass='#d99448',ink='#081d29',ivory='#ffedbd',light='#ffdb8a',ceylon='#926033',shell='#f6e3b9';
function format(name,w,h,f){
 let c=createCanvas(w,h),g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
 f(g);
 fs.writeFileSync(out+'/'+name+'.png',c.toBuffer('image/png'))
}
const index='子丑寅卯辰巳午未申酉戌亥',notes='月云舟灯星花';
function rim(g){
 for(let [r,c,w] of [[1011,gold,5.4],[1002,gold,2.1],[984,ceylon,1.98],[925,gold,4.5],[917,gold,1.9],[824,gold,2.7],[817,gold,2.75],[795,ceylon,1.7],[758,brass,2.77],[741,brass,2.21]]){
  oval(g,0,0,r,.679*r,null,c,w)
 }
 for(let i=0;i<240;i++){
  let a=TAU*i/240;
  solid(g,()=>{
   g.scale(1,.679);g.rotate(a);
   let major=i%20===0,middle=i%5===0;
   line(g,0,-983,0,major?-930:middle?-943:-959,major?6.29:middle?4:2.01,major?ivory:gold);
  });
 }
 for(let i=0;i<24;i++){
  let t=i/24*TAU,x=870*sin(t),y=-870*cos(t)*.679,a=Math.atan2(.679*sin(t),cos(t));
  solid(g,()=>{
   if(i%2===0){
    text(g,index[i/2],0,0,42.4,ivory,'"Songti SC"',600);
    for(let k of [-1,1])circ(g,52*k,0,3.2,gold)
   }else{
    star(g,0,0,22,gold,0,4,.241);
    for(let k of [-1,1])line(g,29*k,0,63*k,0,2.18,brass)
   }
  },x,y,a)
 }
}
function lunar(g,x,y){
 solid(g,()=>{
  circ(g,0,0,128,ink,gold,2.41);
  circ(g,0,0,119,null,gold,2.2);
  for(let k=0;k<30;k++)solid(g,()=>line(g,0,-115,0,k%5?-111:-103.7,2.43,light),0,0,TAU*k/30);
  for(let k=0;k<8;k++){
   let t=k/8*TAU,x=82*sin(t),y=-82*cos(t),side=sin(t)>0;
   circ(g,x,y,14,ink,brass,1.63);
   g.beginPath();
   g.arc(x,y,13.4,-PI*.5,PI*.5,!side);
   for(let i=0;i<26;i++){
    let a=(.5-i/25)*PI;
    g.lineTo(x+(side?1:-1)*cos(t)*13.4*cos(a),y+13.4*sin(a))
   }
   fill(g,light);
  }
  icon(g,'月',0,0,47,light)
 },x,y)
}
function compassRose(g){
 const center=[-162,-44];
 // Lines from the two pivots and a route of six bright minor stars.
 solid(g,()=>{
  for(let [r,c,w] of [[165,brass,2.6],[181,light,2.4],[192,brass,1.7],[278,brass,1.5],[302,light,2.3],[348,brass,1.8],[388,brass,2.1]])circ(g,0,0,r,null,c,w);
  for(let j=0;j<72;j++)solid(g,()=>{
   line(g,0,-347,0,j%6?-333:-309,j%6?1.8:3.99,gold);
   if(!(j%6))star(g,0,-367,12.7,light)
  },0,0,j/72*TAU);
  compass(g,0,0,289,gold,ink)
 },...center);
 lunar(g,-650,-56);
 solid(g,()=>{
  circ(g,0,0,129,ink,gold,2.46);circ(g,0,0,122,null,gold,1.97);
  for(let i=0;i<60;i++)solid(g,()=>line(g,0,-110,0,i%5?-99:-84,i%5?1.87:3.59,gold),0,0,i/60*TAU);
  sun(g,0,0,43,light)
 },627,-66);
 const path=[[184,-171],[274,-134],[357,-196],[476,-104],[390,-4],[311,20],[257,156],[369,234],[508,338]];
 for(let i=0;i<path.length;i++){
  if(i)line(g,...path[i-1],...path[i],1.85,gold);
  if(i===0||i===3||i===7)star(g,...path[i],19,light);
  else circ(g,...path[i],5.71,light)
 }
 for(let i=0;i<6;i++){
  const a=(i-2.5)*.153,x=676*sin(a),y=681*cos(a)*.679;
  solid(g,()=>{
   icon(g,notes[i],0,0,18,light);
   circ(g,0,0,32,null,gold,2.26);
   text(g,'265798'[i],0,-55,25,gold,roman,600)
  },x,y,-a)
 }
}
format('Nautical',2048,1392,g=>{
 const r=random(233509);
 rectangle(g,0,0,2048,1392,radial(g,893,727,1286,['#15516a','#0f3e4a','#082d3a','#0a2430']));
 g.translate(1024,696);
 for(let i=0;i<31;i++){
  let w=sin(i*.57),c='#d0b68335';
  oval(g,0,0,466+i*19,381+i*10,null,c,1.36+i%2,i*.106);
 }
 for(let i=0;i<1854;i++){
  let t=r()*TAU,R=Math.sqrt(r())*791,x=R*sin(t),y=R*.679*cos(t),s=r()**4;
  if(s>.976)star(g,x,y,7.33,light);else circ(g,x,y,.94+s*2.98,r()<.87?'#fff1cfaa':'#ed8c37');
 }
 rim(g);compassRose(g);
 wear(g,-1024,-696,2048,1392,2327,1225,.318)
});
format('Postmark',1536,1024,g=>{
 const r=random(3163);
 rectangle(g,0,0,1536,1024,linear(g,270,719,1347,287,['#301b16','#6d3728','#4a2318','#713f29','#411f14']));
 for(let i=0;i<760;i++){
  let a=r()*1024;g.beginPath();g.moveTo(-14,a);g.quadraticCurveTo(1285,a-46*r(),1555,a+14*r());
  stroke(g,i%3?'#ffb35d11':'#1409091d',.431+2*r())
 }
 g.translate(768,512);
 for(let a of [753,744,711,616,591,518])oval(g,0,0,a,.666*a,null,gold,a===591?5.39:2.657);
 for(let i=0;i<48;i++){
  const a=TAU*i/48;
  if(i%4)star(g,664*sin(a),443*cos(a),8.6,gold,a);
  else star(g,664*sin(a),443*cos(a),18.4,shell,-a);
 }
 for(let i=0;i<150;i++){
  const a=i*TAU/150;
  line(g,693*sin(a),460*cos(a),707*sin(a),471*cos(a),1.88,brass);
 }
 text(g,'夜 航 邮 局',0,-258,41,ivory,serif,600,'center',8);
 text(g,'Nº  0 6 3    ·    2 3   5 9   5 3',0,-196,22.6,gold,roman,500,'center',3);
 for(let i=0;i<5;i++)glyph(g,'我去睡了。'[i],-300+133*i,-142+3*sin(i),129,117,.017,ivory,1.173,-.093);
 line(g,-297,15,284,15,1.96,brass);star(g,0,15,16,light);
 glyph(g,'早',-123,54,175,156,-.027,ivory,1.1,-.032);
 sun(g,94,169,24,light,.15);stamp(g,208,178,.412,light);
 text(g,'第 七 渡 口',0,273,27.37,shell,serif,600,'center',5.41)
});
format('Seal',1536,284,g=>{
 rectangle(g,0,0,1536,284,linear(g,0,0,1184,210,['#0b3346','#092631','#0e4250','#092632']));
 for(let p of [9,22])rectangle(g,p,p,1536-2*p,284-2*p,null,p>10?brass:gold,p>10?2.33:5.29,9);
 for(let k of [-1,1])star(g,768+k*299,142,25,gold);
 glyph(g,'鲸',525,39,218,212,-.053,light,1.256,-.051);
 glyph(g,'渡',780,41,217,202,.032,light,1.271,-.049);
 text(g,'夜 航 邮 局',268,145,56,shell,serif,600,'center',4);
 text(g,'Nº 063',1253,147,76,shell,roman,600,'center',7);
 for(let s of [-1,1])for(let k of [-1,1])line(g,768+s*387,142+k*78,768+s*629,142+k*78,2.57,brass);
});

// Six individual reeds as seen from behind. The matching row of lights
// on the lacquer below sits directly on the centres of the metal tongues.
format('Reeds',1536,322,g=>{
 const teal='#09232b';
 rectangle(g,0,0,1536,322,linear(g,0,0,1536,322,['#082932','#12434b','#0a2b35','#13434a','#082632']));
 for(const n of [8,16])rectangle(g,n,n,1536-2*n,322-2*n,null,n<11?gold:brass,n<11?4.18:2.83,9);
 const w=1536*.839/5.36;
 for(let i=0;i<6;i++){
  const x=768+(2.5-i)*w;
  solid(g,()=>{
   circ(g,0,0,79,teal,gold,4.24);
   circ(g,0,0,69,null,brass,2.63);
   for(let s of [-1,1]){
    star(g,s*(w*.396),0,11,gold);
    line(g,-71,s*100,-27,s*100,2.22,gold);
    line(g,71,s*100,27,s*100,2.22,gold)
   }
   icon(g,'月舟云灯花星'[i],0,-.61,47.84,light);
   text(g,'256789'[i],0,104,36,gold,roman,600);
   circ(g,0,-101,4.521,ivory)
  },x,161);
 }
 for(let j=0;j<=6;j++){
  const x=768+(j-3)*w;
  line(g,x,33,x,296,2.31,brass);
  for(let y of [59,263])circ(g,x,y,4.13,gold)
 }
});
