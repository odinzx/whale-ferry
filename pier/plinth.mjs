/* A touchable scale model of the USDZ. Geometry, crankshaft, rail clock,
 * enamel and the engraved bottom are shared with the physical edition.
 * One lens at a time. Its context is only retained while the case is open. */
import {Partition} from '../parcel/miniature.mjs';
import {standard} from '../forge/instrument.mjs';
import {PI,TAU,cl,sm,mix,min,max,mod,exp,sin,cos,hypot,abs} from '../engine/loom.mjs';
const $=id=>document.getElementById(id);
const portrait=['base','workings','underside'];
const floor=-PI*.5+.00019,roof=PI*.463;
const now=()=>performance.now()*.001;
const capture=(node,e)=>{try{node.setPointerCapture(e.pointerId)}catch{}};

const hue=(y,a)=>y+mod(a-y+PI,TAU)-PI;
export function setup(view=0){
 return [
  [-.476,.311,-.27,7.893,0,52.57,26.46,25.91,889],
  [-2.821,.494,.233,2.934,-3.116,18.09,7.82,10.64,183],
  [0,floor,0,.29,0,33.617,15.894,24.659,211],
 ][view]
}
const lens=([yaw,tilt,x,y,z,r,wide,tall,ap],ratio,zoom=1,gutter=1)=>({
 yaw,tilt,r,aim:[x,y,z],span:max(wide/gutter,tall/ratio)/zoom,ap,Y:-(1-gutter)*.38
});
export class Plinth{
 constructor(h){
  this.h=h;this.el=$('plinth');this.case=$('collection');
  this.surface=$('pedestal');this.image=$('artifact');
  this.want=-1;this.current=this.to=setup();this.zoom=this.ratio=1;
  this.points=new Map();this.time=.46;this.last=0;this.play=true;
  this.job=this.ticket=0;this.hot=false;this.disabled=false;
  this.draw=this.draw.bind(this);
  this.controls=Array.from(this.el.querySelectorAll('[data-plinth]'));
  for(const e of this.controls)e.onclick=()=>this.select(+e.dataset.plinth);
  this.case.addEventListener('close',()=>{if(!this.case.open)this.leave(true)});
  let n=this.surface;
  n.addEventListener('pointerdown',e=>this.begin(e));
  n.addEventListener('pointermove',e=>this.move(e));
  for(let name of ['pointerup','pointercancel','lostpointercapture'])n.addEventListener(name,e=>this.end(e));
  n.addEventListener('contextmenu',e=>e.preventDefault());
  n.addEventListener('wheel',e=>{
   if(!this.hot||!this.open)return;
   // With a shallow horizontal window the text has to be able to scroll.
   if(this.case.scrollHeight>this.case.clientHeight+3&&!e.ctrlKey&&!e.metaKey)return;
   e.preventDefault();
   this.dolly(-cl(e.deltaY*(e.deltaMode===1?.035:e.ctrlKey?.009:.0017),-.28,.28))
  },{passive:false});
  n.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||!this.hot||!this.open)return;
   const k=e.key,i=({ArrowLeft:-1,ArrowRight:1})[k],j=({ArrowDown:-1,ArrowUp:1})[k];
   if(i||j)this.drag(i||0,j||0,.225);
   else if(k==='+'||k==='=')this.dolly(.2);
   else if(k==='-'||k==='_')this.dolly(-.2);
   else if(k==='Home'||k==='0')this.select(this.want);
   else if(k==='Enter'||k===' ')this.switchTime();
   else return;
   e.preventDefault()
  });
  const observer=this.observer=new ResizeObserver(()=>{if(this.open&&this.hot)this.request()});observer.observe(this.el);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){this.last=0;this.request()}});
  $('still-toggle').onclick=()=>this.switchTime()
 }
 select(view,snap=false){
  let to=setup(view),first=this.want<0;
  this.want=view;this.to=to;this.ratio=1;
  this.image.src=this.h.payload.harbor.media[portrait[this.want]];
  this.image.alt=['鲸背八音匣正面','背面的滚筒和六片簧舌','底座上的回信'][this.want];
  if(this.hot)this.surface.setAttribute('aria-label',this.image.alt+'。左、右、上、下键转动，加减键缩放，空格键暂停，数字 0 复位。');
  let from=this.current.slice();
  from[0]=hue(to[0],from[0]);
  this.points.clear();
  if(snap||this.h.v.calm||first||!this.hot){this.current=to.slice();this.fly=null;this.zoom=1}
  else this.fly={at:now(),from,to,z:this.zoom};
  for(let e of this.controls)e.setAttribute('aria-pressed',String(+e.dataset.plinth===this.want));
  this.request()
 }
 switchTime(){this.play=!this.play;this.buttons();this.request()}
 buttons(){
  let e=$('still-toggle');
  e.hidden=!this.hot;
  e.title=this.play?'暂停八音匣':'让八音匣转动';
  e.setAttribute('aria-label',e.title);
  e.setAttribute('aria-pressed',String(this.play));
  this.surface.tabIndex=this.hot?0:-1;
  this.el.toggleAttribute('data-running',this.hot);
  if(this.open)$('caption').textContent=this.hot?'长约 26 厘米的静音摆件。拖动可转动，双指或滚轮可缩放。带走后用兼容 USDZ 的查看器打开。':'长约 26 厘米的静音摆件。用兼容 USDZ 的查看器打开后，能看到鲸游、火车开、齿轮转。'
 }
 begin(e){
  if(!this.hot||!this.open||e.button!==0)return;
  if(this.points.size===2)return;
  this.points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  capture(this.surface,e);
  this.el.setAttribute('data-hold','');
  if(this.points.size===2)this.gap=this.distance()
 }
 distance(){
  const [a,b]=[...this.points.values()];
  return max(12,hypot(b.x-a.x,b.y-a.y))
 }
 move(e){
  const p=this.points.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(this.points.size===2){let next=this.distance();this.dolly(Math.log(next/this.gap));this.gap=next}
  else if(dx||dy)this.drag(-dx,dy,3.74/max(200,min(this.w,this.hgt)))
 }
 end(e){
  this.points.delete(e.pointerId);
  if(!this.points.size)this.el.removeAttribute('data-hold')
 }
 dolly(z){this.interrupt();this.ratio=cl(this.ratio*exp(z),.74,2.34);this.request()}
 interrupt(){if(this.fly){this.fly=null;this.to=this.current.slice();this.ratio=this.zoom}}
 drag(i,j,s){
  this.interrupt();this.to[0]+=i*s;
  this.to[1]=cl(this.to[1]+j*s,floor,roof);this.request()
 }
 async load(){
  if(this.loading||this.hot||this.h.flat||this.disabled)return;
  const job=++this.job;
  this.loading=true;
  let film;
  try{
   const text=this.h.payload.paper;
   const key='<script id="paper" type="application/json">';
   const at=text.indexOf(key);
   if(at<0)throw Error('Paper');
   const data=JSON.parse(text.slice(at+key.length,text.indexOf('</script>',at)));
   const src=this.h.payload.harbor.media.postmark;
   const surface=new Image();surface.src=src;await surface.decode();
   if(job!==this.job||!this.open)return;
   const node=document.createElement('canvas');
   node.setAttribute('aria-hidden','true');
   node.addEventListener('webglcontextlost',e=>{
    if(this.film?.node!==node)return;
    e.preventDefault();this.fallback()
   },{once:true});
   this.surface.replaceChildren(node);
   film=this.film=new Partition(node,{paints:data.paints,ambient:data.ambient},{surface,set(){}});
   await film.load();
   if(job!==this.job||this.film!==film)return;
   film.set({score:standard()});
   this.hot=true;this.play=!this.h.v.calm;
   this.buttons();this.select(this.want,true)
  }catch(e){
   if(__DEBUG__)console.warn('In the vitrine',String(e));if(job===this.job)this.fallback()
  }finally{if(job===this.job)this.loading=false}
 }
 enter(){
  this.open=true;
  clearTimeout(this.retire);this.last=0;
  this.el.hidden=false;this.buttons();this.select(0,true);
  if(!this.hot&&!this.h.flat&&!this.disabled)this.jobTimer=setTimeout(()=>{if(this.open)this.load()},286)
 }
 release(){
  const q=this.film;
  this.job++;this.film=null;this.loading=this.hot=false;
  this.surface.replaceChildren();
  this.el.removeAttribute('data-glass');
  if(q)try{
   q.scene?.traverse(m=>{if(m.isMesh){m.geometry?.dispose();m.material?.dispose()}});
   for(let tex of Object.values(q.tex||{}))tex.dispose?.();
   const healthy=!q.gl.getContext().isContextLost();q.dispose();if(healthy)q.gl.forceContextLoss()
  }catch{}
 }
 fallback(){
  this.disabled=true;
  cancelAnimationFrame(this.ticket);this.ticket=0;
  this.release();this.buttons()
 }
 leave(close=false){
  clearTimeout(this.jobTimer);clearTimeout(this.retire);
  this.open=false;this.el.hidden=true;this.fly=null;this.points.clear();
  this.el.removeAttribute('data-hold');
  cancelAnimationFrame(this.ticket);this.ticket=0;
  if(close)this.release();
  else if(this.film||this.loading)this.retire=setTimeout(()=>{if(!this.open)this.release()},7432)
 }
 request(){
  if(this.open&&this.hot&&!this.ticket&&!document.hidden)this.ticket=requestAnimationFrame(this.draw)
 }
 draw(ms){
  this.ticket=0;
  if(!this.hot||!this.open||!this.case.open||document.hidden)return;
  const time=ms*.001;
  if(time-this.last<.030&&this.play&&!this.points.size&&!this.fly){this.request();return}
  const dt=Math.min(.080,this.last?time-this.last:0);
  this.last=time;
  if(this.play)this.time+=max(0,dt);
  let drive=false;
  if(this.fly){
   const f=this.fly,u=sm(0,1,(time-f.at)/1.395);
   this.current=f.from.map((n,k)=>mix(n,f.to[k],u));
   this.zoom=mix(f.z,1,u)*(1-.264*sin(Math.PI*u));
   if(u>=1)this.fly=null;
   drive=true
  }else{
   const speed=this.h.v.calm?1:1-exp(-min(.13,max(dt,.019))*22);
   this.current=this.current.map((v,j)=>{
    if(abs(v-this.to[j])<.0001)return this.to[j];
    drive=true;return mix(v,this.to[j],speed)
   });
   if(abs(this.zoom-this.ratio)>.0001){drive=true;this.zoom=mix(this.zoom,this.ratio,speed)}
  }
  const w=this.w=this.el.clientWidth,h=this.hgt=this.el.clientHeight;
  if(!w||!h)return;
  const film=this.film;
  try{
   if(w!==film.w||h!==film.h){
    const density=film.mobile?min(3.08,Math.sqrt(598000/(w*h))):1.473;
    film.resize(w,h,min(3.08,max(density,min(2,devicePixelRatio))))
   }
   const gutter=cl(1-($('plinth-controls').offsetHeight+12)/h,.589,.88);
   const shot=lens(this.current,w/h,this.zoom,gutter);
   const time=this.time;
   film.draw(shot,{now:time,phase:mod(time/24,1),flip:sm(-.04,-.32,shot.tilt),calm:this.h.v.calm,awake:.751});
   if(!this.el.hasAttribute('data-glass'))this.el.setAttribute('data-glass','')
  }catch(e){
   if(__DEBUG__)console.warn('Weather',e);this.fallback();return
  }
  if(this.play||drive||this.fly)this.request()
 }
}

