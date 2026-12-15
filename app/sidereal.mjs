// A second cut, scored by hand on the planet's six concentric staves.
// All cameras use absolute seconds. Dragging the timeline to any frame
// should give the same result as running the projector from its start.
import {V,PI,TAU,cl,sm,mix,cos,sin,exp,min,max,mod,abs} from '../engine/loom.mjs';
import {spherical,bridge,sweep} from './helm.mjs';
import {BEAT,PERIOD,SLOTS,RADIUS,discView,aftertone,cameraAxes} from './magnet.mjs';
import {decodeBank,floatScore} from './celesta.mjs';
import {timingFor} from './negative.mjs';
import {canvas} from './cards.mjs';
import {units,makeLines} from './glyphs.mjs';
import {serif,roman} from './instruments/brass.mjs';
export const voyageTime={...timingFor(36),keys:[288,576]};
export async function orchestration(data,row){
 // The first twelve seconds introduce the question. Its resonant decay
 // crosses the first barline, into the two turns of the listener's melody.
 const bank=await decodeBank(data,voyageTime.rate);
 const {planes,S,N}=floatScore(bank,row,false),L=S*12;
 const channels=[];
 for(let ch=0;ch<2;ch++){
  const birth=bank.birth.getChannelData(ch),total=voyageTime.N,final=new Float32Array(total);
  const pad=max(0,Math.round((birth.length-S*15)*.5));
  for(let i=0;i<birth.length-pad&&i<=L+3*S;i++)final[i]=birth[i+pad]*1.347;
  for(let i=0;i<N;i++)final[i+L]+=planes[ch][i];
  for(let i=0;i<total;i++){
   const f=final[i];
   if(abs(f)>.83)final[i]=Math.sign(f)*(.83+.133*Math.tanh((abs(f)-.83)/.133))
  }
  channels.push(final)
 }
 return channels
}
export function groovePaper(el,row,time=-10){
 const g=el.getContext('2d'),w=el.width,h=el.height;
 const x=i=>w*(.066+.865*i/(SLOTS-1)),y=i=>h*(.782-.114*i);
 const path=(a,b,c,d,col,line=1.45)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.strokeStyle=col;g.lineWidth=line;g.stroke()};
 const lamp=time>=PERIOD?mod((time-PERIOD)/BEAT,16):-1;
 g.clearRect(0,0,w,h);
 for(let i=0;i<36;i++){
  g.fillStyle='#82502b77';for(let v of [9,h-15])g.fillRect(34+i*25.3,v,12,5.6)
 }
 for(let j=0;j<6;j++)path(27,y(j),w-35,y(j),'#9d65498f');
 for(let i=0;i<SLOTS;i++){
  path(x(i-.5),25,x(i-.5),h-25,i%4?'#87503341':'#87503387',i%4?1.13:2.72);
  const pulse=lamp<0?0:exp(-mod(lamp-i,16)*3.13);
  for(let j=0;j<6;j++){
   if(!(row[i]&(1<<j)))continue;
   const a=x(i),b=y(j),r=8.58+4.9*pulse;
   g.fillStyle='#fff6dd';g.beginPath();g.arc(a,b+2.9,r+.21,0,TAU);g.fill();
   g.fillStyle=pulse>.175?'#bd4422':'#173a3c';
   g.beginPath();g.arc(a,b,r,0,TAU);g.fill()
  }
 }
 path(x(15.5),25,x(15.5),h-25,'#87503387',2.72);
 if(lamp>=0){
  let p=x(lamp);
  g.fillStyle='#ad39182b';g.fillRect(p-22,23,44,h-46);
  path(p,8,p,h-8,'#b33719',3.04);
  g.fillStyle='#a9341b';g.beginPath();g.moveTo(p-13,0);g.lineTo(p+13,0);g.lineTo(p,16);g.fill()
 }
}
// A continuous move from the first question, across the ice, up over
// the pole, then back to the night ferry. The notes stay in camera space
// only for the travelling close-up, never moving on the disc itself.
export function trackDisk(w,h,t,row){
 const wide=w/h>1.36,tall=w/h<.756,a=w/h;
 const format=(p,s,l)=>tall?p:wide?l:s;
 const pulse=aftertone(t,row);
 let {s,cam,orb}=discView(w,h,t,{bump:pulse});
 orb.row=row;orb.glissando=1;
 const start=9.641,skim=17.361,crest=20.259,pole=24.342,fall=31.819;
 const slide=sm(start,skim,t),lift=sm(crest,pole,t),fly=sm(24.55,fall,t);
 const near=slide*(1-lift),map=lift*(1-fly);
 const beat=(t-12)/BEAT;
 let az=mix(orb.az,PI-beat*TAU/SLOTS,slide);
 az=mix(az,-1.211-.038*(t-24),lift);
 const azHome=-.173-.045*sin(t*.451);
 az=mix(az,azHome,fly);
 let angle=mix(orb.tilt,.387+.102*sin((t-16.17)*.569),slide);
 angle=mix(angle,1.411+.082*sin(.51*t),lift);
 angle=mix(angle,.284+.048*cos(.386*t),fly);
 let bank=mix(orb.roll,-.131+.176*cos((t-17.52)*.666),slide);
 bank=mix(bank,.125+.086*cos(t*.291),lift);
 bank=mix(bank,format(.413,.38,.322)+.026*sin(t*.233),fly);
 let dist=mix(orb.dist,8.47,near);
 const eye=cameraAxes(az,bank,angle);
 let radius=mix(orb.radius,format(.372,.491,.548)+.017*cos(.843*t),slide);
 radius=mix(radius,min(.146,.148*a)*(1+.056*cos(t*.72)),lift);
 radius=mix(radius,format(.126,.182,.206)+.0042*cos(.683*t),fly);
 const focus=format(.665,.673,.702);
 const blip=(p)=>{
  let k=mod(p,SLOTS),b=row[k],weights=0,c=0;
  for(let j=0;j<6;j++)if(b&(1<<j)){c+=RADIUS[j];weights++}
  return weights?c/weights:2.013
 };
 const i=Math.floor(beat);
 const melody=mix(blip(i),blip(i+1),sm(.163,.942,beat-i));
 const arc=2.083+.126*(melody-2.083);
 const pitch=arc*sin(angle)*dist/max(.1,dist-arc*cos(angle))*radius;
 let x=mix(orb.center[0],.5-sin(bank)*pitch/a,slide);
 let y=mix(orb.center[1],1-focus+cos(bank)*pitch,slide);
 x=mix(x,.486-.022*cos(t*.783),lift);
 y=mix(y,.506-.021*sin(t*.794),lift);
 x=mix(x,format(.522,.574,.641)+.008*sin(.41*t),fly);
 y=mix(y,format(.573,.548,.521)+.01*cos(.26*t),fly);
 Object.assign(orb,eye,{tilt:angle,roll:bank,az,dist,center:[x,y],radius});
 // The whale moves to port whilst we follow the first musical phrase.
 // It re-enters below the moon in the second phrase.
 const leave=sweep((t-10.929)/6.721);
 cam.offsetX-=leave*1.132;
 cam.offsetY+=leave*.236;
 const last=spherical([.173,1.87,.1],41.842,-.521-.114*cos(t*.244),-.091+.039*sin(t*.388),{
  ap:1.239,roll:.027*sin(t*.262),lens:format(61.7,46.72,29.16)*(1+.057*sin(.241*t+.438)),
  offsetX:format(-.034,-.113,-.236)+.017*sin(.42*t),
  offsetY:format(.183,.172,.172)+.027*cos(.47*t)
 });
 const away=bridge(cam,last,sm(19.31,24.141,t));
 if(t>=19.31){
  const trail=sweep((t-22.317)/10.19);
  const aimX=last.offsetX,aimY=last.offsetY;
  away.offsetX=mix(1.027+format(.498,.207,.057),aimX,trail);
  away.offsetY=mix(.31,aimY,trail)+.052*sin(PI*trail);
  away.lens*=.67+.33*trail;
  cam=away
 }
 s.spout=t<19?t-12.021:t-29.89;s.pupSpout=t<19?t-12.72:t-30.671;
 s.meteor=t-27.731;s.sun=.625+.375*pulse;
 s.notes=[];
 if(t>=12)for(let j=max(0,i-2);j<=i;j++){
  for(let r=0;r<6;r++){
   if(!(row[mod(j,SLOTS)]&(1<<r)))continue;
   let age=(beat-j)*BEAT;
   if(age<1.367)s.notes.push({age,id:r})
  }
 }
 return {s,cam,orb}
}
function endMark(w,h,words,press){
 const c=canvas(w,h),g=c.getContext('2d'),wide=w/h>1.39,portrait=w/h<.72;
 if(!words)return c;
 const hr=wide?h:w;
 const maxWidth=w*(wide?.361:.824);
 const size=hr*(wide?.053:portrait?.0561:.049);
 const rows=makeLines(words,wide?10:12);
 const x=w*(wide?.082:.5),y=h*(wide?.218:portrait?.148:.131);
 g.font='600 '+size+'px '+serif;g.textBaseline='middle';
 g.textAlign=wide?'left':'center';
 g.shadowColor='#031424';g.shadowBlur=.263*size;
 for(let j=0;j<rows.length;j++){
  const chars=units(rows[j]),sep=size*.122;
  let width=0;
  const pens=chars.map(ch=>{let p=width;width+=g.measureText(ch).width+sep;return p});
  width-=sep;
  const ratio=min(1,maxWidth/max(1,width));
  g.save();g.translate(x,y+(j-(rows.length-1)*.5)*size*1.542);g.scale(ratio,1);
  const field=g.createLinearGradient(0,-size*.5,0,size*.5);
  field.addColorStop(0,'#fff5d5');field.addColorStop(.619,'#f6dfb8');field.addColorStop(1,'#cca578');
  g.fillStyle=field;g.textAlign='left';
  for(let [k,ch] of chars.entries())g.fillText(ch,(wide?0:-.5*width)+pens[k],0);
  g.restore()
 }
 return c
}
export class DiscCamera{
 constructor(host,w,h,words,samples=0,row){
  this.row=row.slice();
  this.canvas=canvas(w,h);this.g=this.canvas.getContext('2d',{alpha:false});
  this.w=w;this.h=h;this.th=host.th;
  this.th.resize(w,h,1,samples,w*h+1);
  this.title=endMark(w,h,words,host.press)
 }
 draw=(t)=>{
  const {w,h,g,th}=this;
  const {s,cam}=trackDisk(w,h,t,this.row);
  th.draw(cam,s);g.drawImage(th.canvas,0,0,w,h);
  const f=sm(29.416,31.73,t);
  if(f>0){
   g.save();g.globalAlpha=f;g.drawImage(this.title,0,(1-f)*.023*h);g.restore()
  }
  const black=.78*sm(.46,-.16,t)+sm(34.931,36.131,t);
  if(black>0){
   g.fillStyle='rgba(1,5,11,'+black+')';g.fillRect(0,0,w,h);
  }
  return this.canvas
 }
}
