import {PI,TAU,cos,sin,pow,sqrt,abs,min,max,hypot,round,floor,atan2,exp,gold,ivory,ink,rim,night,aqua,red,jade,brass,blued,gilt,copper,pewter,serif,roman,random,surface,print,solid,radial,linear,metal,fill,stroke,line,circ,arc,oval,poly,rectangle,form,text,pearl,screw,ring,rimmed,tickring,gear,star,rays,sun,gem,halo,wave,wear,machineGrain,scallop,envelope,sheen} from './brass.mjs';
import {clamp,smooth,lift,mod,makeTrack,extraTracks,follow,railHint,railPath} from './law.mjs';
const space=132,ox=162,oy=158;
const center=i=>[ox+(i%4)*space,oy+Math.floor(i/4)*space];
function frame(){
 const plate=surface(),g=plate.g;
 const edge=(k,col,s,w,y=0)=>form(g,36+k,12+k+y,648-2*k,679-2*k,58-k*.386,col,s,w);
 for(let i=12;i>=0;i-=2)edge(0,i>8?'#211211':i>4?metal(g,360,385,368,copper):'#39201a','#281314',1,i);
 edge(0,linear(g,72,37,650,688,['#60311e','#a5592d','#6e331d','#8c5332','#331714']),'#d0894e',2);
 g.save();g.clip();
 let r=random(1942);
 for(let i=0;i<383;i++){
  let x=653*r()+33,y=646*r()+19;
  g.beginPath();g.moveTo(x,y);
  g.bezierCurveTo(x+4+r()*9,y+46,x-8,y+156,x+4,y+360);
  stroke(g,r()>.46?'#ffd39516':'#32140036',.36+r()*1.78)
 }
 g.restore();
 edge(6,null,metal(g,360,360,457,brass,.637),5);
 edge(11,null,'#371b0d',1);
 edge(15,null,'#d39052',1.31);
 edge(21,metal(g,359,352,422,brass,.763),'#341906',2);
 edge(25,linear(g,150,37,523,652,['#184144','#102d36','#081e27','#0a2832']),'#fdce80',1);
 edge(31,null,'#082027',2);
 edge(36,null,'#b98c50',.78);
 wear(g,75,54,572,602,5287,6271,.79);
 for(let j of [-1,1])for(let i of [-1,1]){
  const x=360+i*279,y=352+j*296;
  screw(g,x,y,9.11,.156+i*.42+j*1.25);
  solid(g,()=>{
   for(let k=0;k<5;k++){
    let u=k*9.49;
    line(g,-u,-u-6,-u+4,-u-14,1.12,'#f8d49d79')
   }
  },x-i*17,y-j*11,(i*j<0?1:0)*PI/2+(j<0?PI:0));
 }
 // The millwork and the sliding brass strip touch the rail bed only at its perimeter.
 form(g,87,81,546,550,14,'#100e0b','#be8752',3.1);
 form(g,91,85,538,542,12,'#081822','#2f5861',1.5);
 form(g,97,93,526,526,12,linear(g,0,0,0,612,['#0f2a31','#12343d','#07141d']),'#6a5d3c',1.15);
 // Enamel head plate, and the number of the night service.
 for(let s of [-1,1]){
  line(g,360+s*123,61,360+s*228,61,1.13,'#b97c42');
  star(g,360+s*235,61,4.8,gold);
  for(let j=0;j<4;j++)pearl(g,360+s*(126+j*7.7),61,1.57,gold);
 }
 text(g,'夜 航 铁 道',360,61.6,21,ivory,serif,600,'center',5.85);
 for(let q of [1,2,3]){
  const x=ox+(q-.5)*space;
  line(g,x,92,x,620,1.17,'#654621');line(g,96,x-4,624,x-4,1.17,'#694729');
  for(let k=1;k<=3;k++)screw(g,x,oy+(k-.5)*space,5.4,r()*3.432)
 }
 // The little piles give each dial its own dark socket.
 for(let j=0;j<16;j++){
  const [x,y]=center(j);circ(g,x,y+3,65,'#060d13','#955f33',1.69);circ(g,x,y,64,'#040f15','#040a0d',2);
  arc(g,x,y+2,65,-.05,PI*.832,1.19,'#ebba7c91');
 }
 for(let v of [-1,1]){
  for(let j=-1;j<=1;j++){
   let y=354+j*97;
   if(j===-1||j===1){star(g,360+v*284,y,5.49,gold,PI/4);continue}
   line(g,360+v*284,y-71,360+v*284,y+71,1.11,'#d39c5d');
   circ(g,360+v*284,y,6.93,night,'#d39c5d',1.03);
   pearl(g,360+v*284,y,3.84);
  }
 }
 for(let end of [0,1]){
  const x=end?643:77,y=end?oy:oy+3*space;
  form(g,x-31,y-26,62,52,12,'#13242c','#47311e',3);
  form(g,x-31,y-26,62,52,12,null,metal(g,x,y,38),2.1);
  for(let a of [-1,1]){
   line(g,x-17,y+10*a,x+17,y+10*a,5,'#020a0c');line(g,x-17,y+10*a,x+17,y+10*a,3.2,gold)
  }
  for(let i=0;i<2;i++)poly(g,[[x-14+13*i,y-6],[x-6+13*i,y],[x-14+13*i,y+6]],null,ivory,3,false);
  text(g,end?'到':'发',x-1,y+(end?46:-43),17,ivory,serif,600)
 }
 for(let k=0;k<5;k++){
  for(let s of [-1,1])line(g,360+s*(199+k*8),648,360+s*(199+k*8),655,k%4===0?2:1,'#b08856');
 }
 for(let s of [-1,1])gem(g,360+266*s,652,7.16,'#bf4a23');
 text(g,'Nº  063',200,651.3,15,gold,roman,500,'center',1);
 for(let s of [-1,1]){line(g,360+88*s,651,360+111*s,651,1.22,'#d4a263');star(g,360+115*s,651,3.64,gold)}
 return plate;
}
function turntable(){
 const plate=surface(140,140),g=plate.g;
 g.translate(70,70);circ(g,0,3,63,'#030a0b');
 rimmed(g,0,0,62.16,57.2,brass,2,.91);
 circ(g,0,0,57.31,radial(g,0,0,58,['#26535a','#12353c','#092025','#04151b'],0,-11,-14));
 machineGrain(g,0,0,56,113,719,.207);
 circ(g,0,0,53.26,null,'#c49a5b7a',.83);
 tickring(g,0,0,55.129,64,8,1.66,4.7,'#dcb67783',.92);
 for(let m=0;m<4;m++){
  let a=m*PI*.5+PI*.25;
  pearl(g,48.5*sin(a),48.5*cos(a),2.39,'#b5793f');
 }
 sheen(g,0,0,58,.368);
 return plate
}
function track(bend,lit){
 const plate=surface(156,156),g=plate.g;
 g.translate(78,78);
 const sample=(t,d=0)=>bend?[66-(66-d)*cos(t*PI*.5),-66+(66-d)*sin(t*PI*.5)]:[d,-66+132*t];
 const path=(offset,w,col,y=0)=>{
  let lineUp=[];for(let i=0;i<=32;i++){let p=sample(i/32,offset);p[1]+=y;lineUp.push(p)}
  let old=g.lineCap;g.lineCap='butt';poly(g,lineUp,null,col,w,false);g.lineCap=old;
 };
 path(0,39,'#03090c',3.88);path(0,39,'#07161d');path(0,35.4,'#281c15');
 if(lit){path(0,45,'#fe9d4614');path(0,36,'#ffa53e2a');}
 const n=bend?9:11,noise=random(701);
 for(let i=0;i<n;i++){
  const u=(i+.5)/n;
  let a=sample(u,-16.23),b=sample(u,16.23);
  line(g,a[0],a[1]+1.19,b[0],b[1]+1.19,7.22,'#080f13');
  line(g,...a,...b,6.47,noise()>.584?'#94643c':'#754424');
  line(g,...a,...b,.76,'#e8ba7d60');
  for(let t of [-13.3,13.3])circ(g,...sample(u,t),.883,lit?'#fae4a2':'#b38455');
 }
 for(let s of [-1,1]){
  path(s*9.42,6.85,'#170e08',1.8);path(s*9.42,5.341,lit?'#d18a31':'#30454a');
  path(s*9.42,3.451,lit?'#ffcd6f':'#9ab2ac');path(s*9.42-.667,1.01,lit?'#fff7ca':'#e4e7cd');
 }
 if(lit){path(0,11,'#ffbf3b78');path(0,5.32,'#ffcf5ca8');path(0,1.773,'#fff6c9')}
 return plate;
}
function carriage(main){
 const part=surface(64,44,3),g=part.g;
 g.translate(32,22);
 rectangle(g,-24,-13,48,30,'#070b0d9f',null,1,7);
 rectangle(g,-23,-14,46,28,'#3d2314','#e1a050',1.67,4);
 for(let s of [-1,1]){
  rectangle(g,-21,10*s-2,42,4,'#ffcf72');
  for(let j=0;j<5;j++)rectangle(g,-18+j*8,10*s-2,2.2,4,'#5b4127')
 }
 if(main){
  rectangle(g,-22,-11,18,22,'#135659','#fff2bc',1,2);
  rectangle(g,-6,-8,24,16,linear(g,0,-8,0,8,['#792512','#e67a3c','#c13915','#5e1a08']),'#5d3a28',1);
  for(let i=0;i<3;i++)line(g,-3+i*8,-7,-3+i*8,7,1.77,'#f9bd6f');
  pearl(g,10,0,6,gold);circ(g,10,0,4,ink);
  pearl(g,23,0,5,ivory);halo(g,23,0,15,'#ffcc63',.66);
 }else{
  rectangle(g,-22,-9,44,18,linear(g,0,-9,0,9,['#14353b','#42716e','#163d46','#08191f']),'#ac6331',1,3);
  for(let i=-2;i<=2;i++)line(g,i*6,-6,i*6,6,.784,'#e4deab96');
 }
 return part;
}
let sprites;
function create(){
 const rack={frame:frame(),dial:turntable(),hot:[track(false,true),track(true,true)],cold:[track(false,false),track(true,false)],loco:carriage(true),tram:carriage(false)};
 return rack;
}
export class Rails{
 constructor(emit,settings={}){
  this.emit=emit;this.bank=sprites??=create();
  this.kind=0;this.round=settings.round??0;
  const variant=this.round?extraTracks():null;
  this.board=variant?variant[mod(this.round*29+14,variant.length)]:makeTrack();
  this.turns=this.board.tiles.map(t=>t.initial);
  if(settings.turns?.length===16&&settings.turns.every(k=>Number.isInteger(k)&&Math.abs(k)<1e5))this.turns=[...settings.turns];
  this.trace=follow(this.board,this.turns);
  if(this.trace.solved){this.turns=this.board.tiles.map(t=>t.initial);this.trace=follow(this.board,this.turns)}
  this.path=railPath(this.trace.walk);
  this.moves=this.board.tiles.map((v,i)=>({at:-6,from:this.turns[i],to:this.turns[i]}));
  this.outline=this.board.tiles.map((v,i)=>this.trace.lit.includes(i)?1:0);
  this.elapsed=0;this.movesCount=0;this.hover=-1;this.ghost=-1;this.hintUntil=0;this.win=0;this.resolved=false;this.treasure=0;this.journey=null;
 }
 save(){return {round:this.round,turns:this.turns}}
 point(x,y){
  let a=round((x-ox)/space),b=round((y-oy)/space);
  if(a<0||a>3||b<0||b>3)return -1;
  return b*4+a;
 }
 angle(id){let q=this.moves[id];return (q.from+(q.to-q.from)*lift((this.elapsed-q.at)/.321))*PI*.5}
 turn(id,delta=1){
  const k=this.board.tiles[id];if(!k||k.idle||this.win)return;
  const from=this.angle(id)/(PI*.5);
  this.turns[id]+=delta;
  this.moves[id]={at:this.elapsed,from,to:this.turns[id]};
  const last=this.trace;this.trace=follow(this.board,this.turns);
  this.path=railPath(this.trace.walk);
  this.ghost=-1;this.movesCount++;
  this.emit('step',{id,turns:this.turns,powered:this.trace.lit.length,gain:this.trace.lit.length-last.lit.length,mail:this.trace.seen,delta:this.trace.seen-last.seen});
  if(this.trace.solved){
   this.win=this.elapsed+.412;
   this.journey=this.path;
   this.emit('resolve',{seconds:3.69});
  }
 }
 down(x,y,button){this.turn(this.point(x,y),button===2?-1:1)}
 move(x,y){this.hover=this.point(x,y)}
 leave(){this.hover=-1}
 up(){}
 hint(){
  const h=railHint(this.board,this.turns);if(!h)return null;
  this.ghost=h.id;this.hintUntil=this.elapsed+4.62;
  return {target:h.id,delta:mod(h.delta,4),message:'点发光的转盘 '+mod(h.delta,4)+' 次，让金线再往前走。'};
 }
 assist(){
  const k=railHint(this.board,this.turns);
  if(k)this.turn(k.id,k.delta);
 }
 keyboard(key){
  if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(key)){
   let old=this.hover<0?12:this.hover;
   let row=floor(old/4),col=old%4;
   row=mod(row+Number(key==='ArrowDown')-Number(key==='ArrowUp'),4);
   col=mod(col+Number(key==='ArrowRight')-Number(key==='ArrowLeft'),4);
   this.hover=col+4*row;return true;
  }else if(key==='Enter'||key===' '){this.turn(this.hover<0?this.trace.next:this.hover);return true}
  return false;
 }
 update(dt){
  this.elapsed+=dt;let t=this.elapsed;
  if(t>this.hintUntil)this.ghost=-1;
  for(let i=0;i<16;i++){
   const target=this.trace.lit.includes(i)?1:0;
   let begin=target?this.trace.lit.indexOf(i)*.006:0;
   if(t-this.moves[i].at>=.119+begin)this.outline[i]+=(target-this.outline[i])*(1-exp(-dt*16.1));
  }
  if(this.win){
   this.phase=clamp((t-this.win)/3.454);
   const q=this.phase;
   this.station=(q*.7+.3*smooth(0,1,q))*(this.journey.dist+1.542)-.314;
   const num=this.journey.pickup.filter(p=>this.station>=p.dist).length;
   if(num!==this.treasure){this.treasure=num;this.emit('mail',{num})}
   if(!this.resolved&&t>this.win+3.781){this.resolved=true;this.emit('solved',{kind:0})}
  }
 }
 draw(g){
  const t=this.elapsed,b=this.bank;
  print(g,b.frame);
  const field=this.board.tiles;
  for(let v of field){
   const i=v.id,[x,y]=center(i),a=this.angle(i),lit=this.outline[i],chosen=this.hover===i&&!this.win,tip=this.ghost===i;
   if(v.idle){
    circ(g,x,y,62.37,radial(g,x,y,62,['#764022','#2a2014','#0e1419']));
    rimmed(g,x,y,61.9,55.4,copper,1.66);
    gear(g,x-13,y+13,35,20,t*.125);gear(g,x+21,y-19,24,14,.36-t*.17857,gilt);gear(g,x-23,y-23,13.38,9,.31-t*.274,brass);
    tickring(g,x,y,53.74,48,4,2.63,4.664,'#f5d38a93',.827);
    sheen(g,x,y,55.4,.66);continue;
   }
   print(g,b.dial,x-70,y-70);
   solid(g,()=>{
    if(lit<.976)print(g,b.cold[+v.bend],-78,-78);
    if(lit>.016){
     g.save();g.globalAlpha*=lit;print(g,b.hot[+v.bend],-78,-78);g.restore()
    }
   },x,y,a);
   if(v.mail){
    const already=this.win&&this.journey.pickup.find(o=>o.id===i)?.dist<=this.station;
    let a0=v.bend?a+PI*1.25:a+PI*.5,arm=v.bend?28:39,bx=x+arm*sin(a0),by=y-arm*cos(a0);
    if(!already){
     halo(g,bx,by,34,'#ff8d16',.159+.15*lit);
     circ(g,bx,by,21,lit?'#8b3c1a':'#793121','#bd844b',1.5);
     envelope(g,bx,by,15,-.107+.095*sin(t*2+i),lit>.9)
    }else{
     halo(g,bx,by,25,aqua,.31);star(g,bx,by,9,ivory,.2,4)
    }
   }
   const pulse=chosen?.81:.43+.26*cos(t*6);
   if(chosen||tip){
    g.save();g.globalAlpha*=pulse;
    const color=tip?'#ffe78c':'#99f3dc';
    circ(g,x,y,62.72,null,color,3.143);
    circ(g,x,y,55.7,null,color,1.155);
    halo(g,x,y,67,color,.136);g.restore();
   }
  }
  let run=this.win&&t>=this.win;
  if(!run&&!this.win){
   let path=this.path,p=path.point(max(0,path.dist-.079));
   let x=ox+space*p[0],y=oy+space*p[1];
   halo(g,x,y,22+3*sin(t*5.3),'#ff981e',.72);circ(g,x,y,3.54,ivory)
  }
  let count=this.win?this.treasure:this.trace.seen;
  for(let i=0;i<2;i++){
   const x=339+42*i,y=651;
   rectangle(g,x-17,y-14,34,28,'#030e14','#8e6738',1.24,6);
   g.save();g.globalAlpha=i<count?1:.318;envelope(g,x,y,11.97,0,i<count);g.restore()
  }
  text(g,count+' / 2',515,652,17,ivory,roman,500,'center',2);
  if(run){
   const d=this.station,j=this.journey;
   for(let car=3;car>=0;car--){
    const v=d-.381*car;
    if(v<0||v>j.dist)continue;
    const k=j.pose(v);
    let fx=smooth(0,.15,v)*smooth(j.dist,j.dist-.15,v);
    solid(g,()=>print(g,car?b.tram:b.loco,-32,-22),ox+space*k.x,oy+space*k.y,k.angle,fx);
   }
   for(let [i,mail] of j.pickup.entries()){
    let a=d-mail.dist;if(a<0||a>1.831)continue;
    let v=clamp(a/1.831),k=smooth(0,1,v),[x,y]=center(mail.id),s=sin(PI*v);
    envelope(g,x*(1-k)+(339+i*42)*k+54*s,y*(1-k)+651*k-166*s,16+14*s,-.324*s,true)
   }
  }
 }
}
