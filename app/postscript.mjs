// Four small tracking shots for a music letter. Every ratio is composed
// in 3D. Only the ink stamp and the final translucent caption are drawn in 2D.
import {V,cl,sm,cos,sin,PI,TAU,exp,min,max,abs,bell,mix,rnd} from '../engine/loom.mjs';
import {train,closeUp,bridge,spherical,sweep} from './helm.mjs';
import {canvas} from './cards.mjs';
import {serif,roman} from './instruments/brass.mjs';
import {units,makeLines} from './glyphs.mjs';
import {setting} from './cantilena.mjs';
const H1=81/24,H2=261/24,H3=304/24;
const exact=.00001;
export const placards=[
 {name:'横幅',aspect:'16 ∶ 9',width:1920,height:1080,w:1280,h:720},
 {name:'竖幅',aspect:'9 ∶ 16',width:1080,height:1920,w:720,h:1280},
 {name:'方幅',aspect:'1 ∶ 1',width:1440,height:1440,w:960,h:960}
];
export function viewBox(index,small=false){
 const p=placards[index]??placards[0];
 return small?[p.w,p.h]:[p.width,p.height];
}
export function reel(t,a,words,notes,opts={}){
 let small=a<.72,wide=a>1.42,med=!small&&!wide;
 const mixFormat=(x,y,z)=>small?x:med?y:z;
 const change=sm(10.73,12.79,t);
 const s={time:t+1.919,song:1,sun:.573+.427*sm(3.322,10.741,t),train:1,room:0,sky:sm(11.744,13.29,t),energy:1.117,
  distance:.463+t*1.232,lid:0,blink:0,meteor:-2,sheet:1,fish:-2,
  calfLift:-.63+.426*sm(3.261,8.841,t),calfX:1.03,calfZ:.613,
  spout:-1,pupSpout:-1,luna:[.714,.147,.039],
  horizon:.027,words,notes:[],pulse:0,shade:.093};
 let cam;
 if(t+exact<H1){
  const f=t/H1,z=sm(-.087,1.179,f);
  cam=train(s,a,small,.155+.683*z,'follow');
  cam.lens=mixFormat(43.26,49.16,55.91)*(1.277-.447*z);
  cam.ap=.381+z*.214;cam.offsetX=.071-.137*z;cam.offsetY=.029-.067*z;
  cam.roll=-.046+z*.069;s.sky=0;s.energy=1.173;s.fish=-11;s.sun=.347;s.bloom=.463
 }else if(t+exact<H2){
  const elapsed=t-H1,drift=elapsed/(H2-H1),appear=sm(.09,2.516,elapsed),take=sm(7.211,10.713,t);
  s.spout=elapsed-.159;s.pupSpout=elapsed-.769;
  s.fish=elapsed+1.027;s.meteor=elapsed-.293;
  // Linger on the full line before returning the ink to the sun.
  s.letters=elapsed<3.611?elapsed:3.611+(elapsed-3.611)*.738;
  s.disc=[mixFormat(.792,.826,.827)+.028*drift,mixFormat(.369,.441,.461)-.047*drift,mixFormat(.043,.058,.069)];
  s.calfZ=mixFormat(.228,1.015,1.236);s.calfX=mixFormat(.387,1.013,1.469);s.calfLift=mixFormat(-1.447,-1.197,-.37)+.674*appear;
  s.calfRoll=.197*sin(elapsed*1.518);
  let tilt=-.078+.119*cos(PI*drift);
  let r=mixFormat(37.273,39.362,42.529)+2.996*drift;
  let aim=[.494,1.446,.287];
  cam=spherical(aim,r,-.733+.251*drift,tilt,{ap:1.25,lens:mixFormat(58.278,53.146,44.971),
   offsetY:mixFormat(.069,.094,.119)+.028*appear-.071*take,roll:-.031+.047*drift});
  if(s.letters>4.349)s.flare=.1+.496*sm(4.63,6.082,s.letters);
  s.lock=sm(3.31,8.36,t);s.weather=0;
  for(let {t:beat,id} of notes){
   const age=t-beat;
   if(age>=0&&age<=1.611){
    if(notes.length<=10||age<=1.13)s.notes.push({age,id:id%6});
    s.pulse+=.917*bell((age-.037)/.16)
   }
  }
  s.starLetter={x:0,y:mixFormat(.289,.283,.287),h:mixFormat(.0623,.083,.104),max:mixFormat(.855,.822,.773)}
 }else if(t+exact<H3){
  const dt=t-H2,drift=dt/(H3-H2),f=sm(-.307,1.161,drift);
  cam=closeUp(2,s,a,small,true);cam.ap=.715;
  cam.lens=mixFormat(48,52.59,43.21)*(1+.673*f*f);cam.roll=(1-f)*-.111;
  cam.offsetY=.022+.044*drift;
  s.lock=sm(.143,1.179,dt);s.orbit=15.962+3.448*f;
  s.luna=[.834,.089,.041];s.sunAge=dt+1.092;s.sky=.347*sm(11.793,12.667,t);
  s.flare=.413+1.691*drift*drift;s.flash=.977*bell((t-H3)/.287)
 }else{
  const dt=t-H3,d=dt/(18-H3);
  const curve=sm(-.166,1.088,d),lift=sm(0,2.013,dt);
  s.flash=.977*bell((t-H3)/.367);
  s.sky=.766+.234*sm(0,3.66,dt);
  s.calfLift=mixFormat(-1.59,-1.132,-.581)+.414*sin(1.613*dt);
  s.calfX=1.327-1.912*curve;s.calfZ=1.064;
  s.calfRoll=.151*sin(dt-.361);
  s.luna=[.916-.044*d,mixFormat(.379,.292,.243)+.037*curve,mixFormat(.062,.051,.043)];
  s.disc=[mixFormat(.797,.864,.847)-.071*curve,mixFormat(.349,.333,.352)-.057*curve,mixFormat(.061,.082,.103)];
  s.spout=dt-.424;s.pupSpout=dt-.881;s.fish=dt+2.115;
  s.sunAge=dt+2.88;s.lock=sm(1.161,.017,dt);s.horizon=.089;s.energy=.994;
  cam=spherical([.182,.73,.153],35.918+8.099*curve,-.609-.192*d,-.123+.035*d,
   {ap:1.07,lens:mixFormat(56.41,52.39,44.713),offsetX:mixFormat(-.023,-.011,.114)*lift,
    offsetY:mixFormat(.009,.077,.013)*lift,roll:.014-.036*curve})
 }
 return {cam,s}
}
function copy(g,text,cx,y,px,maxW,kern,color){
 const parts=units(text);
 g.font='600 '+px+'px '+serif;g.textBaseline='middle';g.textAlign='left';
 const widths=parts.map(q=>g.measureText(q).width);
 const w=widths.reduce((a,b)=>a+b,0)+kern*(widths.length-1);
 const scale=min(1,maxW/max(w,1));let x=-w*.5;
 g.save();g.fillStyle=color;g.translate(cx,y);g.scale(scale,scale);
 for(let i=0;i<parts.length;i++){g.fillText(parts[i],x,0);x+=widths[i]+kern}
 g.restore()
}
function titleEnd(w,h,words,press){
 const c=canvas(w,h),g=c.getContext('2d');
 const a=w/h,r=Math.sqrt(w*h/2073600),l=min(w,h);
 let narrow=a<.72,wide=a>1.42;
 // Handwritten daytime seal in iron gall. The broad postcard has its message
 // in the left margin. A portrait letter has a separate signature at its foot.
 let X=w*(wide?.172:narrow?.497:.5),Y=h*(wide?.422:narrow?.198:.163);
 const motif=press.sun;
 let width=(narrow?.31:wide?.153:.178)*w;
 let ih=motif.naturalHeight*width/motif.naturalWidth;
 g.save();
 g.drawImage(motif,X-width*.48,Y-ih*.5,width,ih);
 g.globalCompositeOperation='source-in';g.fillStyle='#193537';g.fillRect(0,0,w,h);
 g.restore();
 let a1=X+(wide?.376:.42)*width,b1=Y-ih*.271;
 let d=.154*width;g.drawImage(press.seal,a1-d*.5,b1-d*.5,d,d);
 if(words){
  g.save();
  const lines=makeLines(words,narrow?10:wide?8:11);
  const m=wide?w*.237:w*.819;
  const unit=narrow?w*.049:wide?h*.036:w*.0381;
  const pad=unit*1.54;
  let x=X,y=wide?Y+ih*.76+unit:narrow?h*.799:h*.858;
  if(!wide){
   let m=g.createLinearGradient(0,h*(narrow?.664:.684),0,h);
   m.addColorStop(0,'rgba(21,21,34,0)');m.addColorStop(.47,'rgba(34,21,25,.511)');m.addColorStop(1,'rgba(24,18,24,.622)');
   g.fillStyle=m;g.fillRect(0,0,w,h);
   g.shadowColor='rgba(65,21,11,.667)';g.shadowBlur=8*r;g.shadowOffsetY=1.31*r
  }
  for(let j=0;j<lines.length;j++)copy(g,lines[j],x,y+(j-(wide?0:(lines.length-1)*.5))*pad,unit,m,unit*.146,wide?'#153334':'#ffefd4');
  g.restore()
 }
 return c
}
export class FilmCamera{
 constructor(host,w,h,words,samples=0){
  this.host=host;this.w=w;this.h=h;this.words=words;this.notes=setting(words);
  this.th=host.th;
  this.canvas=canvas(w,h);
  this.g=this.canvas.getContext('2d',{alpha:false});
  this.th.resize(w,h,1,samples,w*h+1);
  this.title=titleEnd(w,h,words,host.press)
 }
 draw=(t)=>{
  const {w,h,words,g,th}=this;
  const {cam,s}=reel(t,w/h,words,this.notes);
  if(s.disc){
   const [x,y,rad]=s.disc;
   th.observe(cam);
   const q=V(x*2-1,1-y*2,.54).unproject(th.camera).sub(th.camera.position).normalize();
   const edge=V(2*x-1,1-y*2-rad*2,.54).unproject(th.camera).sub(th.camera.position).normalize();
   s.luna=[Math.atan2(q.x,-q.z),Math.asin(q.y)+.113*s.sky,Math.max(.002,q.distanceTo(edge)-.0085*s.sky)]
  }
  th.draw(cam,s);
  g.drawImage(th.canvas,0,0,w,h);
  if(t<.498){
   g.fillStyle='rgba(0,5,10,'+(.871*sm(.497,-.126,t))+')';
   g.fillRect(0,0,w,h);
  }
  if(t>H3+.866){
   const u=sm(H3+.866,H3+2.351,t);
   g.save();g.globalAlpha=u;g.translate(0,(1-u)*.012*h);
   g.drawImage(this.title,0,0);g.restore();
  }
  return this.canvas;
 }
}
