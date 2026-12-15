import {PI,TAU,cos,sin,pow,sqrt,abs,min,max,hypot,round,floor,atan2,exp,gold,ivory,ink,rim,night,aqua,red,jade,brass,blued,gilt,copper,pewter,serif,roman,random,surface,print,solid,radial,linear,metal,fill,stroke,line,circ,arc,oval,poly,rectangle,form,text,pearl,screw,ring,rimmed,tickring,gear,star,rays,sun,gem,halo,wave,wear,machineGrain,scallop,envelope,sheen,icon,paint} from './brass.mjs';
import {clamp,smooth,lift,mod,song,tones,pitches,chimeColors,legend,syllables} from './law.mjs';
export const phrase=[0,.5625,1.125,1.875,2.25,3];
const X=i=>125+94*i,T=i=>[58,115,147,168,186,212][i],H=i=>348-T(i);
const dark='#09181c',dry='#a06d42';
function stripe(g,x,y,r,h,p=brass){
 rectangle(g,x-r,y+2,2*r,h,'#21120e',null,1,h*.21);
 rectangle(g,x-r,y,2*r,h,linear(g,x-r,y,x+r,y,p),'#3f1f0d',.983,h*.21);
 line(g,x-r+3,y+1,x+r-3,y+1,1,'#fff1bc8c');
 line(g,x-r+1,y+h-1,x+r-1,y+h-1,1,'#4f260ebb');
}
function bar(g,x,y,w,h,p=brass){
 rectangle(g,x,y,w,h,linear(g,x,y,x,y+h,p),'#391e11',1,h*.371);
 line(g,x+3,y+1,x+w-3,y+1,.62,'#ffddab')
}
function pipe(id){
 const h=H(id),sheet=surface(96,h+48),g=sheet.g,n=random(453+id*37);
 g.translate(48,22);
 // Hammered copper bell with its own blown sea-glass resonator and filigree.
 let m=linear(g,-27,0,27,0,blued),p=linear(g,-32,0,32,0,brass),u=linear(g,-32,0,32,0,copper);
 rectangle(g,-27,0,54,h,m,'#49291b',1.58,12);
 rectangle(g,-23,5,46,h-11,linear(g,-22,0,22,0,['#000912ab','#0715243b','#0c101b97']),'#d9ae6566',1.06,6);
 for(let s of [-1,1]){
  stripe(g,20*s,9,2.27,h-14);
  stripe(g,24*s,5,1.17,h-15,copper)
 }
 const c=chimeColors[id];
 rectangle(g,-10,14,20,h-40,dark,'#f7c879ad',1.56,10);
 rectangle(g,-6.9,17,13.8,h-48,linear(g,-6.9,0,6.9,0,[c+'1e',c+'7e',c+'28','#081824']),null,1,6.9);
 for(let j=0;j<3;j++){
  const y=h-44-j*15.14;
  if(y<73)break;
  circ(g,0,y,4.5,'#06141a','#c6974c',1.08);
 }
 line(g,-3,36,-3,h-85,.96,'#d8f6f690');
 // Bell lip and cap. A little cutwork against the sky.
 for(let s of [-1,1]){
  g.beginPath();g.moveTo(19*s,49);g.quadraticCurveTo(s*31,24,s*37,7);g.lineTo(39*s,0);
  g.lineTo(21*s,2);g.quadraticCurveTo(22*s,28,18*s,49);paint(g,u,'#562c14',.683)
 }
 g.beginPath();g.moveTo(-38,4);g.quadraticCurveTo(-24,17,-23,43);
 g.lineTo(23,43);g.quadraticCurveTo(24,18,38,4);g.closePath();
 paint(g,p,'#652f19',1);
 oval(g,0,1,40,13,u,'#311e12',1.1);
 oval(g,0,-1,39.4,11.9,p,'#ffeaa497',1.17);
 oval(g,0,-.8,33.6,8.07,linear(g,0,-8,0,7,['#281407','#120e0e','#aa6431']),'#674322',1.3);
 arc(g,0,-1,28,PI*.471,PI*.529,1,'#d6a06266');
 for(let k=0;k<7;k++)solid(g,()=>{
  star(g,0,0,k%2?1.77:3.31,k%2?'#ffe09e':'#713613')
 },(k-3)*7,22-abs(k-3)*.86,(k-3)*-.095);
 stripe(g,0,29,28,6,copper);stripe(g,0,36,28,7.62,gilt);
 stripe(g,0,43,26,2,brass);
 stripe(g,0,h-27,27,5,copper);stripe(g,0,h-24,30,11,brass);
 stripe(g,0,h-13,34,13,copper);stripe(g,0,h-4,37,11,brass);
 for(let i=0;i<211;i++){
  let x=53*n()-26.5,y=14+(h-17)*n();
  line(g,x,y,x+1.146*n(),y+6.9*n(),.139+.52*n(),n()>.54?'#ffedb02a':'#21141040')
 }
 g.save();g.translate(0,h-11);gem(g,0,0,8.24,c);g.restore();
 return sheet;
}
function keyFace(id){
 const pad=surface(96,157),g=pad.g,r=random(id*6317+3);
 g.translate(48,3);
 const edge=(w,y,h,col,s,b=1,r=14)=>rectangle(g,-w*.5,y,w,h,col,s,b,r);
 edge(84,10,132,'#492515','#1e130a',2);
 edge(83,4,139,linear(g,0,4,0,147,['#463011','#c09353','#7c4c21','#3b1c0f']),null);
 edge(79,3,134,linear(g,-38,0,38,0,brass),'#563716',1.56);
 edge(77,3,130,linear(g,0,5,0,131,['#ab8350','#f3deb1','#fcefcb','#fbf4d5','#b88f58']),'#f7d596',.75);
 edge(70,7,121,null,'#a7804b98',.94,11);
 g.save();g.clip();
 for(let k=0;k<26;k++){
  let x=r()*71-36;
  line(g,x,7,x+r()*3-1.5,129,.19+r()*.973,r()>.514?'#8250261d':'#fffbd135')
 }
 g.restore();
 // Each key carries the exact same pictograph as its hole on the paper roll.
 const c=chimeColors[id];
 circ(g,0,53,30,metal(g,0,53,31),'#7b5527',1.3);
 circ(g,0,53,26.1,radial(g,0,53,26,['#294e53','#112831','#06181c'],0,-5,-7),'#77502d',1.08);
 icon(g,tones[id],0,53,19.44,c);
 sheen(g,0,53,26,.49);
 text(g,legend[id],0,105,21,'#593c29',roman,600);
 for(let j of [-1,1])star(g,j*20,105,2.96,dry);
 return pad;
}
function back(){
 const sheet=surface(),g=sheet.g;
 // Curved wind chest, six brass pedestals, and the chain pulling the paper tape.
 let r=random(541);
 bar(g,63,280,595,14);
 bar(g,65,304,591,8,copper);
 for(let x of [65,655]){
  stripe(g,x,270,9,92,copper);stripe(g,x,265,11,8);
  pearl(g,x,259,9);star(g,x,242,7,gold);
 }
 for(let i=0;i<6;i++){
  let x=X(i);
  for(let a of [-1,1]){
   stripe(g,x+a*29,T(i)+17,3.65,H(i)-10,brass);
   screw(g,x+a*29,286,3.44,r()*3);
   for(let k=0;k<3;k++)stripe(g,x+a*29,T(i)+31+k*8.16,4,5,gilt);
  }
 }
 for(let x of [100,620]){
  stripe(g,x,645,29,34,copper);stripe(g,x,672,33,12);
  stripe(g,x,684,28,6,copper);
 }
 const edge=(k,y,w,h,r,f,s,b)=>form(g,k,y,w,h,r,f,s,b);
 for(let j=17;j>=0;j-=3)edge(20,343+j,680,314,48,j>11?'#25110b':j>8?'#9c5329':'#472516','#2e130b',1.55);
 edge(20,340,680,314,48,linear(g,22,340,673,623,['#70351a','#ad6537','#96532c','#743a1d','#542816']),'#f3b470',1.69);
 g.save();g.clip();
 for(let j=0;j<316;j++){
  let y=r()*314+340,x=r()*530;
  g.beginPath();g.moveTo(x,y);
  g.bezierCurveTo(x+24,y-2,x+105,y+2,x+256,y-2.18);
  stroke(g,r()>.5?'#32130a36':'#ffbf7022',r()*1.52+.15)
 }
 g.restore();
 edge(28,348,664,298,43,null,metal(g,360,500,387),5);
 edge(34,355,652,284,39,'#422416','#d99848',1.13);
 edge(39,360,642,274,35,linear(g,45,357,633,613,['#183e41','#0b1f2b','#112c37']),'#301a0c',1.71);
 edge(44,365,632,264,32,null,'#e7b7689a',1.41);
 wear(g,56,376,595,237,1982,132,.69);
 for(let s of [-1,1])for(let t of [-1,1])screw(g,360+s*302,497+t*101,7.24,r()*3.38-.24);
 rectangle(g,76,474,568,145,dark,'#30170b',4,8);
 rectangle(g,75,470,570,150,null,metal(g,360,547,343),2,10);
 for(let s of [-1,1]){
  const x=360+s*302;
  gem(g,x,497,6.63,'#c7502d');
  for(let t of [-1,1]){line(g,x,497+t*16,x,497+t*68,.98,'#dea365');star(g,x,497+t*78,4.6,'#dea365')}
 }
 // Sheet music on a hand-punched vellum strip, between two opposed rollers.
 rectangle(g,83,369,554,90,linear(g,0,369,0,459,['#472312','#c7995b','#e5c98e','#f6e2b1','#e1c488','#d2a562','#663719']),'#351d11',2.014,10);
 g.save();g.clip();wear(g,85,371,550,84,2286,171,1.09);
 for(let y of [380.5,447.5]){
  line(g,85,y,637,y,1.311,'#885025c2');
  for(let j=-31;j<=31;j++)circ(g,360+j*8.6,y+(y>400?4:-4),1.45,'#432a16')
 }
 for(let i=0;i<5;i++){
  let x=X(i)+47;
  line(g,x-9,414,x+5,414,1.52,'#704422c9');
  poly(g,[[x+3,409],[x+10,414],[x+3,419]],'#704422ca')
 }
 g.restore();
 for(let x of [84,636]){
  stripe(g,x,366,11,94,copper);
  stripe(g,x,371,11.6,86);
  stripe(g,x,367,14,9,gilt);stripe(g,x,452,14,9,brass);
  for(let j=0;j<7;j++)line(g,x-8.6,388+j*8.51,x+8.6,388+j*8.51,.827,'#452814a6')
 }
 return sheet;
}
function medallion(){
 const p=surface(314,175),g=p.g;g.translate(152,85);
 // A miniature of the speaking trumpet on board.
 circ(g,0,0,58,radial(g,0,-6,64,['#393325','#182a2c','#06171f']));
 rimmed(g,0,0,66,56,brass,2.3);
 tickring(g,0,0,54,72,6,2.91,6.63,'#c48f56d0',1.06);
 circ(g,0,0,46,null,'#a97e47',1.342);scallop(g,0,0,44,18,1.12,'#9472429e');
 solid(g,()=>{
  let w=metal(g,0,0,32,gilt,-1.17);
  g.beginPath();g.moveTo(-16,-6);g.bezierCurveTo(-2,-6,11,-13,15,-22);g.lineTo(15,22);g.bezierCurveTo(7,10,-2,6,-16,6);g.closePath();paint(g,w,'#99592c',1.15);
  stripe(g,-17,-8,5.72,16,brass);
  oval(g,16,0,6.74,23,linear(g,10,0,24,0,copper),'#ffda90',2.61);
  oval(g,17,0,3.58,18,'#331e15');
  for(let s=0;s<2;s++)arc(g,8,0,19+s*5,-.457,.457,1.78,ivory)
 },-5,-4,-.352);
 sheen(g,0,0,56,.61);
 for(let a of [-1,1]){
  for(let j=0;j<8;j++){
   const x=a*(78+j*7.6),l=5+17.9*abs(sin(j*1.397))*sin(PI*(j+1)/9);
   line(g,x,-l,x,l,1.31,'#dca462')
  }
  star(g,a*144,0,6.52,gold)
 }
 return p;
}
const makeSet=()=>({box:back(),keys:tones.map((_,i)=>keyFace(i)),pipes:tones.map((_,i)=>pipe(i)),speaker:medallion()});
let set;
const near=(x,y,a,b,r)=>hypot(x-a,y-b)<r;
export class Chimes{
 constructor(emit,state={}){
  this.emit=emit;this.bank=set??=makeSet();this.kind=1;
  this.free=!!state.free;this.elapsed=0;this.win=0;this.resolved=false;
  this.good=Number.isInteger(state.progress)&&state.progress>=0&&state.progress<6&&!this.free?state.progress:0;
  this.pressed=-1;this.hover=-1;this.ghost=-1;this.hintUntil=0;
  this.strike=tones.map(()=>-9);this.hit=tones.map(()=>-9);
  this.error=-9;this.bad=-1;this.air=[];this.next=0;this.listen=-1;this.cursor=-1;
  this.pulse=0;this.memo=[];this.playing=false;this.stopAt=0;
  if(!this.free)this.repeat(.727);
 }
 save(){return {progress:this.good}}
 point(x,y){
  let i=round((x-125)/94);
  if(near(x,y,507,87,64)||x>=73&&x<=647&&y>=366&&y<465)return 6;
  if(i<0||i>5)return -1;
  if((y>=465&&y<622)||(y>=T(i)-14&&y<354&&abs(x-X(i))<42))return i;
  return -1;
 }
 down(x,y){
  const id=this.point(x,y);
  if(id===6){this.repeat();return}
  if(id<0)return;
  this.pressed=id;this.play(id)
 }
 up(){this.pressed=-1}
 move(x,y){
  this.hover=this.point(x,y);
  if(this.pressed!==-1&&this.hover>=0&&this.hover<6&&this.hover!==this.pressed){
   this.pressed=this.hover;this.play(this.hover)
  }
 }
 leave(){this.hover=-1;this.up()}
 keyboard(key){
  let id=legend.indexOf(key.toUpperCase());
  if(id<0&&key.length===1)id='256789'.indexOf(key);
  if(key===' '||key==='Enter'){this.repeat();return true}
  if(id<0||key.length!==1)return false;
  this.play(id);return true;
 }
 hint(){
  if(this.win||this.free)return;
  this.ghost=song[this.good];this.hintUntil=this.elapsed+4.7;
  return {target:this.ghost,message:'第 '+(this.good+1)+' 音是「'+tones[this.ghost]+'」，按亮起的琴键 '+legend[this.ghost]+'。'}
 }
 assist(){if(!this.win&&!this.free)this.play(song[this.good])}
 repeat(wait=.14,melody=null){
  if(this.win)return;
  this.air=melody?.length?melody.map(q=>[...q]):song.map((id,j)=>[phrase[j],id]);
  this.next=0;this.listen=this.elapsed+wait;this.stopAt=this.listen+this.air.at(-1)[0]+.82;
  this.cursor=-1;this.playing=true;this.mimic=!melody?.length;
  if(this.elapsed>0)this.emit('demo',{active:true,custom:!this.mimic})
 }
 stop(){
  this.next=0;this.listen=-1;this.cursor=-1;
  const was=this.playing;this.playing=false;
  if(was)this.emit('demo',{active:false,custom:!this.mimic});
 }
 play(id,demo=false){
  if(this.win||id<0||id>=6)return;
  const now=this.elapsed;
  if(!demo&&this.playing)this.stop();
  this.ghost=-1;this.strike[id]=now;
  let success=null;
  if(!demo){
   if(!this.free){
    success=song[this.good]===id;
    if(success){this.hit[this.good]=now;this.good++}
    else{this.bad=id;this.error=now}
   }else{
    this.memo.push(id);
    if(this.memo.length>6)this.memo.shift()
   }
  }
  this.emit('note',{id,tone:tones[id],pitch:pitches[id],success,demo,progress:this.good,time:now,free:this.free});
  if(this.good===6&&!this.win){
   this.win=now+.074;this.emit('resolve',{seconds:3.9})
  }
 }
 update(dt){
  this.elapsed+=dt;const t=this.elapsed;
  if(t>this.hintUntil)this.ghost=-1;
  if(this.playing){
   while(this.next<this.air.length&&this.air[this.next][0]<=t-this.listen){
    const id=this.air[this.next][1];this.cursor=this.mimic?this.next:-1;
    this.next++;this.play(id,true)
   }
   if(t>=this.stopAt)this.stop()
  }
  this.pulse=Math.max(0,...this.strike.map(v=>exp((v-t)*5)));
  if(this.win&&!this.resolved&&t>this.win+4.21){this.resolved=true;this.emit('solved',{kind:this.kind})}
 }
 draw(g){
  let t=this.elapsed,{box,pipes,keys,speaker}=this.bank;
  let done=this.win?t-this.win:-1;
  print(g,speaker,355,2);
  const hum=this.playing?.5+.3*sin(5*t):this.hover===6?.71:.084;
  halo(g,507,87,71,'#ffb436',hum*.58+.14*this.pulse);
  if(this.playing||this.hover===6)circ(g,507,87,65.8,null,'#fff2bf',1.41);
  for(let i=0;i<3;i++){
   const q=mod(t*.697+i*.333,1),r=65+q*41;
   if(this.playing||this.pulse>.29){
    g.save();g.globalAlpha*=sin(q*PI)*(this.playing?.39:this.pulse*.31);
    for(let a of [0,PI])arc(g,507,87,r,a-.416,a+.416,1.69,ivory);
    g.restore();
   }
  }
  print(g,box);
  for(let i=0;i<6;i++){
   const x=X(i),y=T(i),h=H(i),c=chimeColors[i],age=t-this.strike[i],on=this.pressed===i;
   const b=exp(-age*4.38),dy=b*11.13*sin(age*22),p=age<.098?smooth(0,.076,age):on?1:exp(-5*(age-.098));
   const bad=this.bad===i&&t-this.error<.33;
   const tip=this.ghost===i,hold=(this.hover===i&&!this.win)||tip;
   solid(g,()=>print(g,pipes[i],-48,-h-22),x,348,b*.029*sin(age*39),1-dy/h);
   const top=y+dy;
   if(b>.004||tip){
    g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=min(.817,b*1.04+(tip?.31:0));
    rectangle(g,x-6.3,top+51,12.6,h-89-dy,c+'b1',null,1,6);
    oval(g,x,top,33,6.73,c);g.restore();
    halo(g,x,top,71,c,b*.772+(tip?.23:0));
    for(let j=0;j<3;j++){
     let f=clamp(age*.884-j*.116);if(f<=0||f>=1)continue;
     g.save();g.globalAlpha*=sin(PI*f)*.696;
     oval(g,x,top-75*f,22+20*f,(22+22*f)*.29,null,c,1.456);g.restore();
    }
    for(let j=0;j<7;j++){
     let f=clamp((age-j*.045)*1.214);
     star(g,x+sin(j*613+f)*26.3*f,top-102*f,5.33*sin(PI*f),ivory,.53*j+2*f)
    }
   }
   let py=468+p*8.5;
   print(g,keys[i],x-48+(bad?3*sin((t-this.error)*59):0),py);
   if(this.free)text(g,'256789'[i],x,py+15.5,14.63,'#744522',roman,600);
   if(hold||b>.005){
    g.save();g.globalAlpha*=min(.94,b+(hold?.753:0));let d=bad?'#f64f36':tip?'#fff2a1':c;
    rectangle(g,x-39.5,py+5,79,132,null,d,3.41,13);
    halo(g,x,py+56,52,d,.43);g.restore()
   }
  }
  let progress=this.good;
  if(this.riddle){
   for(let z=1;z<=this.memo.length;z++)if(this.memo.slice(-z).every((k,j)=>k===song[j]))progress=z;
  }
  for(let i=0;i<6;i++){
   const x=X(i),y=414,curr=this.cursor===i,ok=i<progress;
   let id=this.free&&!this.riddle&&this.memo.length&&this.cursor<0?(this.memo[i]??-1):song[i];
   const bounce=exp((this.hit[i]-t)*4.69),f=curr?.701+.271*sin(t*7):ok?1:0;
   if(i===this.good&&!this.free&&!this.playing){
    const j=clamp((t-this.error)/.4);
    const tint=j<1?'#b83317':'#60290f';
    poly(g,[[x-8,375.3],[x+8,375.3],[x,383.6+1.88*sin(t*6)]],tint);
    poly(g,[[x-7,452.6],[x+7,452.6],[x,444.3-1.88*sin(t*6)]],tint)
   }
   const rot=clamp((done-.218-i*.157)/.376),show=rot>.5;
   solid(g,()=>{
    g.scale(1,abs(cos(PI*rot)));
    circ(g,0,0,25.88,ok||curr?'#102d31':'#dbbd886b',ok?'#a87021':'#995524',1.51);
    circ(g,0,0,22.38,null,ok||curr?'#deb358':'#78442761',.874);
    if(show||this.riddle&&progress===6){
     text(g,syllables[id],id===4?4.5:0,1,27.7,ivory,serif,600);
    }else if(id>=0)icon(g,tones[id],0,0,17.75,ok||curr?chimeColors[id]:'#412511');
    else star(g,0,0,3.13,'#87522f')
   },x,y,0,1+.2*bounce*sin((t-this.hit[i])*17.83));
   if(f)halo(g,x,y,46,curr?chimeColors[id]??gold:'#ffcf60',.193*f+.168*bounce)
  }
 }
}
