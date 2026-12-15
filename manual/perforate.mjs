// A fretboard is also a clock. The x coordinates preserve the composer's
// timing. Even the last pair of holes, .75 s apart, has a different spacing.
import {pitch} from './temper.mjs';
const ink='#153f40',rule='#35625f',red='#aa3921',gold='#ad7541',cream='#fff5db';
const song='"Songti SC","STSong","Source Han Serif SC","Noto Serif CJK SC","SimSun",serif',roman='Baskerville, "Times New Roman",serif';
const gap=69,top=281,base=top+8*gap,TAU=2*Math.PI;
export const paper={w:2380,h:1140};
export function plate(a){
 let n=a.length,dx=Math.max(.001,a.at(-1).t);
 return a.map((o,i)=>({...o,x:1280+(o.t/dx-.5)*Math.min(1778,(n-1)*510),y:base-o.id*gap}))
}
function stroke(g,poly,c,t=2){
 g.beginPath();g.strokeStyle=c;g.lineWidth=t;
 for(let [x,y] of poly)g.lineTo(x,y);
 g.stroke()
}
function label(g,s,x,y,style,c=ink,max=2000,align='center'){
 g.font=style;g.textAlign=align;g.fillStyle=c;g.textBaseline='middle';g.fillText(s,x,y,max)
}
function disc(g,x,y,r,colour,line='',w=1){
 g.beginPath();g.arc(x,y,r,0,TAU);
 if(colour){g.fillStyle=colour;g.fill()}
 if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke()}
}
function dial(g,x,y,dir){
 g.save();g.translate(x,y);g.scale(dir,1);
 g.fillStyle=gold;
 g.beginPath();
 g.moveTo(-15,0);g.lineTo(18,-17);g.lineTo(11,0);g.lineTo(18,17);g.closePath();g.fill();
 g.restore()
}
function tide(g){
 // Guilloche. At each successive turn the shallow wave shifts frequency.
 const {w,h}=paper;
 const points=(y,phase,n,t,k)=>Array.from({length:n+1},(_,j)=>{
  let x=j/n,b=x*TAU;
  return [x*w,y+Math.cos(b*2.5+t*.023)*101+Math.sin(b*6.7-phase)*47+Math.sin(b*9+phase)*k]
 });
 g.save();g.beginPath();g.rect(276,232,w-387,644);g.clip();
 for(let turn=0;turn<=140;turn++){
  const c=turn/140;let poly=points(328+460*c,Math.PI*c*1.36,605,turn,17);
  stroke(g,poly,turn%9?'#174e4911':'#28585723',turn%9?1.38:1.6)
 }
 g.translate(1543,672);
 for(let i=0;i<92;i++){
  let path=[];const t=i*.14;
  for(let j=0;j<=484;j++){
   const a=j/484*TAU,r=(165+i*.797)*(1+.154*Math.cos(a*17)*Math.cos(t)+.078*Math.sin(a*17)*Math.sin(t)+.036*Math.cos(a*5+t));
   path.push([r*Math.cos(a),r*Math.sin(a)])
  }
  stroke(g,path,'#b0502614',1.38)
 }
 g.restore()
}
export function perforate(canvas,keys,icon,imprint,texture){
 const {w,h}=paper;
 canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 let shade=g.createLinearGradient(0,0,w,h);
 for(let [t,c] of [[0,'#f1deb2'],[.088,'#fff2ce'],[.42,'#fef7dd'],[.69,'#fff4d4'],[.893,'#ffefc7'],[1,'#e8cd97']])shade.addColorStop(t,c);
 g.fillStyle=shade;g.fillRect(0,0,w,h);
 tide(g);
 g.save();g.globalAlpha=.12;
 for(let y of [193,921]){
  g.strokeStyle=gold;g.lineWidth=1;
  for(let j=0;j<6;j++)stroke(g,[[110,y+j],[w-110,y+j]],'#a56825',1.1)
 }
 g.restore();
 const cuts=54;
 for(let j=0;j<cuts;j++){
  const x=47+(w-94)*j/(cuts-1);
  for(let y of [43,h-43]){
   disc(g,x,y+1.5,11,'#fff9deda','#886b43a0',.9);
   disc(g,x,y-2.2,10.7,'#b18a55','#77572e',.8);
   disc(g,x,y,9.6,'#413b2b')
  }
 }
 for(let yy of [79,85,h-85,h-79])stroke(g,[[23,yy],[w-23,yy]],'#8b6339bd',yy===79||yy===h-79?2.1:1.2);
 label(g,'Nº  063',158,145,'italic 43px '+roman,ink);
 label(g,'夜  航  邮  局',161,952,'600 25px '+song,ink,183);
 label(g,'M U S I C    R O L L',161,1003,'26px '+roman,ink,177);
 g.strokeStyle=ink;g.lineWidth=1.57;g.strokeRect(67,231,181,646);
 g.strokeRect(73,237,169,634);
 g.drawImage(icon,91,252,132,78);
 for(let [i,s] of ['鲸','渡'].entries())label(g,s,157,427+i*114,'600 92px '+song);
 stroke(g,[[103,621],[212,621]],gold,1.85);
 label(g,'九  音',158,682,'500 39px '+song,ink,133);
 label(g,'纸  带',158,747,'500 39px '+song,ink,133);
 dial(g,139,823,1);dial(g,172,823,-1);
 g.drawImage(imprint,w-98,h/2-52,78,90);
 for(let j=0;j<9;j++){
  const y=base-j*gap;
  label(g,pitch[j],316,y,'italic 39px '+roman,ink,88);
  stroke(g,[[375,y],[w-122,y]],j===2||j===7?'#274e4e9c':'#274e4e70',j===4?2.6:1.6);
  disc(g,w-121,y,4.1,ink)
 }
 let left=keys[0].x,right=keys.at(-1).x;
 if(right>left)for(let j=0;j<=32;j++){
  let x=left+(right-left)*j/32,l=j%4?8:17;
  stroke(g,[[x,897-l],[x,897]],j%4?'#a7834d99':gold,1.9);
  if(j%4===0){g.setLineDash([6,10]);stroke(g,[[x,235],[x,864]],'#554b271f',1.67);g.setLineDash([])}
 }
 g.save();g.setLineDash([8,13]);stroke(g,keys.map(o=>[o.x,o.y]),'#b6472cac',2.8);g.restore();
 for(const o of keys){
  let {x,y,char,id}=o;
  label(g,char===' '?'␣':char,x,150,'600 73px '+song,ink,122);
  stroke(g,[[x,207],[x,912]],'#9a69294a',2.11);
  for(let r=0;r<9;r++){
   const yy=base-r*gap;
   if(r!==id)disc(g,x,yy,5.7,'#6582779a');
  }
  disc(g,x,y,36,null,red,1.9);
  disc(g,x,y,28.7,'#8e2e1c');
  disc(g,x,y+1.45,26.1,'#b54425');
  disc(g,x,y,17,'#ee9860');
  disc(g,x,y-2.25,16.3,'#3f2f23');
  disc(g,x,y,14,'#22332e');
  const z=989;
  g.fillStyle='#fff1cf82';g.fillRect(x-37,z-39,74,78);g.strokeStyle=red;g.lineWidth=2.24;g.strokeRect(x-37,z-39,74,78);
  label(g,id+1,x,z+4,'51px '+roman,red)
 }
 for(let x of [22,w-22]){
  g.save();g.translate(x,h/2);g.rotate(Math.PI/2);
  for(let j=-13;j<=13;j++)for(let u of [-1,1])stroke(g,[[j*32+u*11,-3],[j*32,2]],'#ad835092',1.65);
  g.restore();
 }
 if(texture?.complete&&texture.naturalWidth){
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.14;g.fillStyle=g.createPattern(texture,'repeat');g.fillRect(0,0,w,h);g.restore()
 }
 const l=g.createLinearGradient(0,0,w,0);
 for(let [p,c] of [[0,'#43210c50'],[.033,'#43210c00'],[.059,'#fff8df18'],[.923,'#fff8df00'],[.984,'#43210c0c'],[1,'#43210c4d']])l.addColorStop(p,c);
 g.fillStyle=l;g.fillRect(0,0,w,h);
}
