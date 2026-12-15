import {PI,TAU,cos,sin,pow,sqrt,abs,min,max,hypot,round,floor,atan2,exp,gold,ivory,ink,rim,night,aqua,red,jade,brass,blued,gilt,copper,pewter,serif,roman,random,surface,print,solid,radial,linear,metal,fill,stroke,line,circ,arc,oval,poly,rectangle,form,text,pearl,screw,ring,rimmed,tickring,gear,star,rays,sun,gem,halo,wave,wear,machineGrain,scallop,envelope,sheen,icon,paint} from './brass.mjs';
import {clamp,smooth,lift,mod,rotate,straight,gearing,clockInitial,dialSteps,dialHint,twelve} from './law.mjs';
const step=TAU/twelve,cn=360,cy=371,hand=[276,202,130],span=68,disc=[319,245,171];
const dials=['外','中','内'],glows=['#ffde73','#ffcc65','#ffb563'];
const toPolar=(x,y)=>atan2(x-cn,cy-y),wrap=t=>mod(t+PI,TAU)-PI;
function outer(){
 const s=surface(),g=s.g;
 g.translate(cn,cy);
 // A brass travelling case with side detents, suspended crown and red inlaid north mark.
 for(let a of [PI*.285,PI*.715,PI*1.285,PI*1.715]){
  solid(g,()=>{
   form(g,-34,-342,68,63,16,metal(g,0,-309,44,copper),'#240f08',1.4);
   form(g,-27,-337,54,44,13,metal(g,0,-309,44,brass),'#fed38f',1.17);
   for(let k=-4;k<=4;k++)line(g,k*4,-336,k*4,-323,1.364,'#43210e')
  },0,0,a);
 }
 rimmed(g,0,-332,35,24,copper,3.16);
 rimmed(g,0,-332,32.1,26.9,brass,1.16);
 for(let i=0;i<3;i++)rectangle(g,-26,-348+6*i,52,8,linear(g,-26,0,26,0,brass),'#693716',.962,3);
 circ(g,0,5,333,'#29160e','#160d0d',2.88);
 circ(g,0,0,332,metal(g,0,0,335,copper),'#f1b56b',1.35);
 rimmed(g,0,0,327.9,310.7,brass,3.45,1.19);
 tickring(g,0,0,327,360,15,2.92,5.4,'#36160ab6',1.2);
 circ(g,0,0,322.16,null,'#371809bb',1.41);
 circ(g,0,0,319.6,null,'#fff0bece',1.68);
 circ(g,0,0,317.7,'#040d12','#7d4421',1.33);
 for(let i=0;i<12;i++){
  solid(g,()=>{
   if(i)screw(g,0,-320.5,6.175,i*2.59);
   line(g,-7,-314,0,-308,2.3,gold);line(g,7,-314,0,-308,2.3,gold)
  },0,0,i*step)
 }
 for(let r of [239.14,165.96,94.69]){
  rimmed(g,0,0,r+4,r-4,copper,1.97);
  tickring(g,0,0,r+1,144,6,2.49,4.42,'#57331f',1.125)
 }
 circ(g,0,0,97,radial(g,0,-10,109,['#773816','#2e1c17','#041620']));
 return s;
}
function satin(g,x,y,outer,inner,colors,disp=0){
 const p=linear(g,x-outer*.738,y-outer*.524,x+outer*.72,y+outer,colors);
 ring(g,x,y,outer,inner,p,'#44220e',.897);
 if(disp){
  g.save();g.clip();machineGrain(g,x,y,outer,1217,285,disp);g.restore();
 }
}
function lunar(g,x,y,r,t){
 // Lunations read from east to west across the ivory disc.
 const a=t*TAU,nightRad=cos(a);
 circ(g,x,y,r,'#061722','#ad8951',.94);
 const w=t<=.5?1:-1,u=r*.834;
 let p=[];
 for(let j=0;j<=22;j++){
  const a=PI*j/22;
  p.push([x+sin(a)*u*w,y+cos(a)*u])
 }
 for(let j=22;j>=0;j--){
  const a=PI*j/22;
  p.push([x+sin(a)*u*w*nightRad,y+cos(a)*u])
 }
 poly(g,p,'#ebd19a')
}
function engraving(g,i,rnd){
 let d=26+11*rnd(),num=4+floor(rnd()*3);
 let px=-d,py=(rnd()-.5)*29;
 for(let j=0;j<num;j++){
  const x=-d+d*2*j/(num-1),y=(rnd()-.5)*31;
  if(j)line(g,px,py,x,y,1.08,'#b89263ce');
  let l=1.39+2.512*rnd();
  if(l<2.641)pearl(g,x,y,l,gold);
  else star(g,x,y,l*1.64,'#ffd689',rnd()*.716);
  px=x;py=y
 }
}
function waves(g,j){
 for(let i=-1;i<=1;i++){
  let x=i*11.83,y=abs(i)*7+4;
  wave(g,x,y,12.4-.72*abs(i),4,'#e8bd7b');
 }
 for(let s of [-1,1])line(g,3*s,9,14*s,9,1,'#b57f42');
 star(g,0,-14,4.34,'#f6d497');
}
function dial(i){
 let r=hand[i],side=disc[i],piece=surface(side*2,side*2),g=piece.g,n=random(710+i*37);
 g.translate(side,side);
 const R=r+32,S=r-32,pal=i===1?copper:brass;
 const colors=[
  ['#132536','#245560','#103341','#0b2132','#030e16','#14394a'],
  ['#172a28','#14625f','#134843','#092c31','#041b23','#1b3d41'],
  ['#361318','#854632','#562820','#431819','#271514','#55201a']
 ][i];
 rimmed(g,0,0,R,S,pal,1.16,.187+i*.767);
 satin(g,0,0,R-5.03,S+5.03,colors,.232);
 for(let s of [-1,1]){
  circ(g,0,0,r+s*24.61,null,'#fcdf9589',.85);
  circ(g,0,0,r+s*22.94,null,'#120d07aa',.82);
 }
 tickring(g,0,0,R-6,[240,180,120][i],[5,5,5][i],1.88,3.74,'#e9b866d6',.82);
 tickring(g,0,0,S+6,[120,120,60][i],5,-1.44,-3.61,'#dca653e6',.8);
 for(let j=0;j<12;j++){
  solid(g,()=>{
   line(g,0,-r-22.12,0,-r-10.1,1.15,'#cea060');
   line(g,0,-r+22.12,0,-r+10.1,1.15,'#cea060');
   if(i===0){star(g,0,-r,5.5,'#dbb070',PI/4);for(let k of [-1,1])star(g,0,-r+k*15.96,1.9,'#ffcf89')}
   else pearl(g,0,-r,2.13);
  },0,0,(j+.5)*step)
  if(!j)continue;
  solid(g,()=>{
   if(i===0){
    lunar(g,0,-r,15.8,j/12);
    for(let s of [-1,1]){
     for(let k=0;k<12;k++){
      let x=s*(23+n()*39),y=-r-3.41+n()*26-12;
      circ(g,x,y,.257+n()*.844,rndColumn(n))
     }
     star(g,s*36,-r+3,3.85,'#ffddaccc');
     star(g,s*47,-r-6,2.67,'#f5d491de',.241);
     poly(g,[[s*55,-r-4],[s*62,-r],[s*55,-r+4]],null,'#d4ae6dc4',1.34,false)
    }
   }else if(i===1)solid(g,()=>engraving(g,j,n),0,-r);
   else solid(g,()=>waves(g,j),0,-r)
  },0,0,j*step)
 }
 // A raised golden sun on each moving bezel, not just a generic dot.
 rimmed(g,0,-r,31.2,23.1,gilt,2,.54);
 tickring(g,0,-r,29.55,36,3,2.01,3.88,'#582d14',.78);
 circ(g,0,-r,23.66,radial(g,0,-r,23.7,['#b0560e','#9e4610','#592807','#290f06'],0,-5,-6),'#552308',1.15);
 sun(g,0,-r,19.6,'#ffe39b',0);
 circ(g,0,-r,7.33,radial(g,0,-r,9,['#fff8cb','#ffc240','#ef8024'],0,-1.63,-2.14));
 sheen(g,0,-r,24,.664);
 for(let s of [-1,1]){
  let a=s*[.172,.215,.283][i];
  solid(g,()=>{
   poly(g,[[-4*s,-r-6.6],[3*s,-r],[-4*s,-r+6.6]],null,'#ffcf75',2.13,false)
  },0,0,a)
 }
 return piece;
}
function rndColumn(rnd){return rnd()>.26?'#e2f5d9af':'#b57635d6'}
function face(){
 const s=surface(214,214),g=s.g;g.translate(107,107);
 // Twelve blades, engraved on the closed face. Each actual blade slides during opening.
 rimmed(g,0,0,96,78,brass,1.17,1.953);
 tickring(g,0,0,91,60,5,1.938,5.714,'#542711',1.172);
 for(let j=0;j<12;j++)screw(g,sin(j*step)*89,-cos(j*step)*89,3.486,sin(j)*2);
 circ(g,0,0,82.12,null,'#ffe2adcc',1);
 return s;
}
function pointer(){
 const s=surface(128,86),g=s.g;g.translate(64,39);
 const pts=[[-47,-19],[-28,-28],[28,-28],[47,-19],[41,-6],[0,31],[-41,-6]];
 poly(g,pts.map(([x,y])=>[x,y+4]),'#281204be');
 poly(g,pts,metal(g,0,0,44),'#3a160c',2.12);
 poly(g,pts.map(([x,y])=>[x*.891,y*.877-.21]),'#8d2c19','#fec26e',1);
 poly(g,[[-13,-4],[0,11],[13,-4]],null,ivory,4.29,false);
 line(g,-14,-13,14,-13,2.33,'#fcc582');
 for(let a of [-1,1])screw(g,a*29,-12,5.17,.15+1.19*a);
 return s;
}
function aperture(g,t,open){
 // Drive the eight leaves from a single cam. A clipped white disc appears behind them.
 g.save();circ(g,0,0,83,'#271810');g.clip();
 const q=smooth(.042,.93,open);
 if(q>0){
  circ(g,0,0,84,radial(g,0,0,84,['#fff9ca','#ffd770','#e38d32','#7c2b0b']));
  for(let i=0;i<2;i++)rays(g,0,0,32,39,78,2-i,'#fff1a3',t*.128*(i?1:-1));
  circ(g,0,0,32,'#fff2b1','#fff58c',1.23)
 }
 for(let j=0;j<8;j++){
  solid(g,()=>{
   g.beginPath();g.moveTo(-57,-92);g.lineTo(15,-96);
   g.bezierCurveTo(6,-48,24,-34,3,0);g.lineTo(-5,6);g.lineTo(-97,-27);g.closePath();
   paint(g,linear(g,-16,-71,24,1,['#30535a','#0e2d34','#0c2228','#143640']),'#050d12',1.16);
   g.beginPath();g.moveTo(11,-85);g.bezierCurveTo(5,-49,18,-29,1,-1);stroke(g,'#d9b77582',.984);
  },sin(step*1.5*j)*q*113,-cos(step*1.5*j)*q*113,j*PI*.25+q*.853)
 }
 if(open<.39){
  g.save();g.globalAlpha*=smooth(.39,0,open);
  circ(g,0,0,65,null,'#dcab67',1.11);
  scallop(g,0,0,72,24,1.35,'#ba8654a4');
  rays(g,0,0,24,47,59,1.47,'#edc175',t*.072);
  rays(g,0,0,24,51,55,1,'#edc175',t*.072+PI/24);
  circ(g,0,0,39.48,'#0b1c24','#be995f',1.865);
  star(g,0,0,33,gold,PI/4,4,.201);
  star(g,0,0,36,ivory,0,4,.223);gem(g,0,0,11.56,'#b8431b');
  g.restore();
 }
 g.restore();
}
let parts;
function makeSet(){return {edge:outer(),dials:[0,1,2].map(dial),face:face(),pointer:pointer()}}
export class Meridian{
 constructor(emit,state={}){
  this.emit=emit;this.kind=2;this.bank=parts??=makeSet();
  this.position=[...clockInitial];
  if(state.position?.length===3&&state.position.every(a=>Number.isInteger(a)&&a>=0&&a<12)&&!straight(state.position))this.position=[...state.position];
  this.turns=[...this.position];this.visual=[...this.turns];this.from=[...this.turns];
  this.elapsed=0;this.at=-8;this.duration=.31;this.drag=null;this.hover=-1;this.ghost=-1;
  this.selection=0;this.keyboardOn=false;this.hintUntil=0;this.win=0;this.resolved=false;this.movesCount=0;this.latch=[-8,-8,-8];
 }
 save(){return {position:this.position}}
 point(x,y){
  const r=hypot(x-cn,y-cy);if(r<89||r>316)return -1;
  return r>=239?0:r>=165?1:2
 }
 begin(j){
  if(this.win||j<0||j>2)return false;
  this.ghost=-1;this.selection=j;this.keyboardOn=false;return true;
 }
 settle(j,delta,fast=false){
  if(!this.begin(j))return;
  const prev=this.position;this.at=this.elapsed;this.movesCount++;
  this.from=[...this.visual];this.duration=fast?.218:.348;
  this.position=rotate(prev,j,delta);
  this.turns=this.turns.map((a,i)=>a+gearing[j][i]*delta);
  let locks=0;
  for(let i=0;i<3;i++)if(this.position[i]===0){locks++;if(prev[i]!==0)this.latch[i]=this.elapsed+.191}
  this.emit('crank',{ring:j,delta,position:this.position,locks,fast,aligned:!this.position[j]});
  if(straight(this.position)){this.win=this.elapsed+.39;this.emit('resolve',{seconds:3.69})}
 }
 down(x,y,button=0){
  const j=this.point(x,y);
  if(!this.begin(j))return;
  this.drag={j,p:toPolar(x,y),ox:x,oy:y,da:0,step:0,active:false,direction:(x<cn?-1:1)*(button===2?-1:1)};
  this.hover=j;
 }
 move(x,y){
  this.hover=this.point(x,y);this.keyboardOn=false;
  if(!this.drag||this.win)return;
  const d=this.drag;
  if(hypot(x-cn,y-cy)<38)return;
  let b=toPolar(x,y);
  d.da+=wrap(b-d.p);d.p=b;
  if(!d.active&&hypot(d.ox-x,d.oy-y)>9.25)d.active=true;
  if(!d.active)return;
  this.ghost=-1;this.visual=this.turns.map((v,i)=>v+gearing[d.j][i]*d.da/step);
  let n=round(d.da/step);
  if(n!==d.step){
   d.step=n;this.emit('ratchet',{ring:d.j,step:n,snap:mod(this.position[d.j]+n,12)===0})
  }
 }
 up(){
  const d=this.drag;if(!d)return;
  this.drag=null;this.settle(d.j,d.active?round(d.da/step):d.direction,d.active)
 }
 leave(){this.hover=-1}
 cancel(){
  if(this.drag){this.drag=null;this.from=[...this.visual];this.at=this.elapsed;this.duration=.3}
 }
 keyboard(key){
  if(this.drag||this.win)return false;
  if(key==='ArrowUp'||key==='ArrowDown'||'123'.includes(key)){
   this.selection='123'.includes(key)?Number(key)-1:mod(this.selection+(key==='ArrowUp'?-1:1),3)
  }else if(['ArrowRight','ArrowLeft',' ','Enter'].includes(key)){
   this.settle(this.selection,key==='ArrowLeft'?-1:1)
  }else return false;
  this.keyboardOn=true;return true
 }
 hint(){
  const hint=dialHint(this.position);
  if(!hint||this.win)return;
  this.ghost=hint.id;this.selection=hint.id;this.hintUntil=this.elapsed+6.21;
  return {target:hint.id,delta:hint.delta,message:'点'+dials[hint.id]+'圈的'+(hint.delta>0?'右':'左')+'半边 '+abs(hint.delta)+' 次，把太阳送到红箭头下。'}
 }
 assist(){
  const h=dialHint(this.position);if(h&&!this.win)this.settle(h.id,h.delta>0?1:-1)
 }
 update(dt){
  const t=this.elapsed+=dt;
  if(t>this.hintUntil)this.ghost=-1;
  if(!this.drag?.active){
   let q=lift((t-this.at)/this.duration);
   for(let i=0;i<3;i++)this.visual[i]=this.from[i]+(this.turns[i]-this.from[i])*q;
  }
  if(this.win&&!this.resolved&&t>this.win+3.81){this.resolved=true;this.emit('solved',{kind:2})}
 }
 draw(g){
  const t=this.elapsed,b=this.bank,open=this.win?smooth(.135,2.347,t-this.win):0;
  print(g,b.edge);g.save();g.translate(cn,cy);
  let h=this.drag?.j??(this.keyboardOn?this.selection:this.hover);
  const active=this.ghost>=0?this.ghost:h;
  for(let j=0;j<3;j++){
   const r=hand[j],c=glows[j],a=this.visual[j]*step,tip=j===this.ghost;
   const lock=abs(wrap(a))<.026,bright=lock?1:.21;
   solid(g,()=>print(g,b.dials[j],-disc[j],-disc[j]),0,0,a);
   if(active===j&&!this.win){
    const col=tip?'#ffe481':'#a8f8da';
    g.save();g.globalAlpha*=tip?.69+.241*sin(t*7.8):.77;
    for(let l of [-31,31])circ(g,0,0,r+l,null,col,2.1);
    const dir=tip?Math.sign(dialHint(this.position)?.delta??1):0;
    for(let s of [-1,1])if(!dir||s===dir){
     solid(g,()=>{
      let y=5.2*sin(4*t);
      circ(g,s*r,0,21,ink,col,2);
      for(let k=0;k<2;k++)poly(g,[[s*r-7,y+(-9+k*9)],[s*r,y+(-3+k*9)],[s*r+7,y+(-9+k*9)]],null,col,2.8,false)
     })
    }
    g.restore()
   }
   const x=sin(a)*r,y=-cos(a)*r;
   halo(g,x,y,44,c,(.682+.157*cos(t*3.1))*bright);
   if(lock){
    const dt=t-this.latch[j];
    if(dt>=0&&dt<.83){
     g.save();g.globalAlpha*=smooth(.813,.18,dt);
     circ(g,x,y,25+dt*83,null,ivory,1.7);g.restore()
    }
    for(let v of [-1,1])star(g,x+v*36,y,6.37+1.17*sin(t*3.13),ivory,.23)
   }
  }
  aperture(g,t,open);print(g,b.face,-107,-107);
  // The fixed, red north index and the three gems must form a single ray.
  print(g,b.pointer,-64,-364);
  if(this.win){
   let q=clamp((t-this.win)/1.31);
   let end=-276+276*smooth(.09,.92,q);
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=.871*smooth(0,.21,q)*smooth(2.813,1.133,t-this.win);
   line(g,0,-303,0,end,6.9,'#ffbb555f');line(g,0,-303,0,end,2.01,'#fff6c5');halo(g,0,end,72,ivory,.84);
   g.restore();
   halo(g,0,0,162+124*open,'#ffaf39',open*.91);
   for(let n=0;n<53;n++){
    let f=clamp((open-.13+.117*sin(n*29.3))*1.056),a=n*2.397+t*.11,d=(87+232*f)*(.79+.21*sin(n*19.64));
    star(g,sin(a)*d,cos(a)*d,9.2*(.687+.271*cos(n*72))*sin(PI*f),ivory,t*.63+n)
   }
  }
  g.restore();
 }
}
