import {say} from './announce.mjs';
import {min,max,abs,hypot,cl} from '../engine/loom.mjs';
import {pickLeaf} from './plates.mjs';
import {pointAt} from './fly.mjs';
import {stationKeys} from './voyage.mjs';
import {$} from './ui.mjs';
const time=()=>performance.now()/1000;
const inside=(v,node)=>node?.closest?.(v)!=null;
const toyPoint=(e)=>{
 const b=$('toy').getBoundingClientRect();
 return [(e.clientX-b.left)*720/b.width,(e.clientY-b.top)*720/b.height]
};
export class Commands{
 constructor(host){
  this.host=host;this.pointers=new Map();this.toyHeld=null;this.gesture=null;this.setup()
 }
 unlock(){this.host.ear.start().catch(()=>{})}
 setup(){
  const h=this.host,v=h.v;
  document.addEventListener('click',e=>{
   const b=e.target.closest?.('button[data-act]');if(!b||b.disabled)return;
   const a=b.dataset.act;
   if(!(a==='home'&&h.harbor&&v.mode==='cover')&&!['music','help','close','chapter','reset','full','restart','parcel','movie','tone-test','develop','take-film','tear','film-size','retake'].includes(a))this.unlock();
   e.preventDefault();
   h.act(a,b.dataset.id);
  });
  $('mail').addEventListener('submit',e=>{
   e.preventDefault();this.unlock();$('words').blur();v.send($('words').value)
  });
  $('quality').addEventListener('change',()=>{h.pref('quality',$('quality').value);h.resize()});
  $('calm').addEventListener('change',()=>h.pref('calm',$('calm').checked));
  $('volume').addEventListener('change',()=>h.pref('muted',!$('volume').checked));
  $('angle').addEventListener('change',e=>{this.unlock();v.view(e.target.value);e.target.blur()});
  $('sky').addEventListener('input',e=>{v.day=Number(e.target.value)/1000});
  $('sky').addEventListener('change',e=>e.target.blur());
  document.addEventListener('keydown',e=>this.key(e));
  const canvas=$('toy'),stage=$('pan');
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
   if(!v.touching||h.frozen)return;
   e.preventDefault();this.unlock();canvas.focus({preventScroll:true});
   if(v.assisting)v.assist(false);
   if(this.toyHeld!==null&&v.subject!==1)return;
   if(e.button!==0&&e.button!==2)return;
   this.toyHeld=e.pointerId;canvas.setPointerCapture(e.pointerId);
   let [x,y]=toyPoint(e);v.machine.move(x,y);v.machine.down(x,y,e.button);
  });
  canvas.addEventListener('pointermove',e=>{
   if(!v.touching)return;
   const [x,y]=toyPoint(e);v.machine.move(x,y);
   const pt=v.machine.point(x,y);
   canvas.style.cursor=pt===-1||v.subject===0&&v.machine.board.tiles[pt]?.idle?'default':v.subject===2?(v.machine.drag?'grabbing':'grab'):'pointer';
  });
  canvas.addEventListener('pointerleave',e=>{if(!this.toyHeld)v.machine?.leave()});
  const end=(e,cancelled)=>{
   if(this.toyHeld!==e.pointerId)return;
   const m=v.machine;
   if(cancelled&&m?.cancel)m.cancel();else m?.up();
   if(e.pointerType!=='mouse')m?.leave();this.toyHeld=null;
   if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
  };
  canvas.addEventListener('pointerup',e=>end(e,false));
  canvas.addEventListener('pointercancel',e=>end(e,true));
  canvas.addEventListener('lostpointercapture',e=>end(e,true));
  stage.addEventListener('pointerdown',e=>this.down(e));
  stage.addEventListener('contextmenu',e=>e.preventDefault());
  stage.addEventListener('pointermove',e=>this.move(e));
  stage.addEventListener('pointerup',e=>this.up(e));
  stage.addEventListener('pointercancel',e=>this.up(e,true));
  stage.addEventListener('lostpointercapture',e=>this.up(e,true));
  stage.addEventListener('pointerleave',()=>{v.mouse.x=v.mouse.y=0;stage.removeAttribute('data-hit')});
  stage.addEventListener('wheel',e=>{
   if(v.mode==='atlas'&&!h.frozen){e.preventDefault();v.specimen.dolly(cl((e.ctrlKey?.009:.00127)*e.deltaY,-.277,.277));return}
   if(!v.open||h.flat||h.frozen)return;
   e.preventDefault();
   if(v.site!=='sea'){v.restore();return}
   const delta=cl(e.deltaY*(e.deltaMode===1?.0375:e.ctrlKey?.0113:.00153),-.32,.32);
   const x=e.clientX,y=e.clientY,t=time();
   if(!this.zoom||hypot(x-this.zoom.x,y-this.zoom.y)>43||t-this.zoom.at>.247){
    this.zoom={x,y,at:t,point:delta<0&&!v.transition?h.th.pick(x,y):null}
   }
   this.zoom.at=t;
   v.detach();v.helm.dolly(delta,null,this.zoom.point)
  },{passive:false});
  window.addEventListener('blur',()=>this.reset());
 }
 reset(){
  this.pointers.clear();this.zoom=null;this.toyHeld=null;this.gesture=null;
  this.host.v.specimen.release();this.host.v.helm.release();this.host.v.machine?.cancel?.();
  $('pan').removeAttribute('data-pull');
 }
 down(e){
  const h=this.host,v=h.v;if((!v.open&&v.mode!=='atlas')||h.frozen||h.flat)return;
  e.preventDefault();this.unlock();
  if(document.activeElement?.blur)document.activeElement.blur();
  $('pan').setPointerCapture(e.pointerId);
  this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(this.pointers.size===1){
   this.gesture={ox:e.clientX,oy:e.clientY,time:time(),pan:e.shiftKey||e.button>0,button:e.button,moving:false,blocked:false};
  }else if(this.pointers.size===2){
   const [a,b]=this.pointers.values();this.gesture.blocked=true;
   this.gesture.span=hypot(a.x-b.x,a.y-b.y);this.gesture.moving=true;
   this.gesture.mid=[(a.x+b.x)*.5,(a.y+b.y)*.5]
  }
 }
 move(e){
  const h=this.host,v=h.v,stage=$('pan');
  if(v.mode==='cover'){v.mouse.x=e.clientX/innerWidth*2-1;v.mouse.y=e.clientY/innerHeight*2-1;return}
  if((!v.open&&v.mode!=='atlas')||h.frozen||h.flat)return;
  const last=this.pointers.get(e.pointerId),g=this.gesture;
  if(!last||!g){stage.toggleAttribute('data-hit',v.mode!=='atlas'&&!!pointAt(h.th,v,e.clientX,e.clientY));return}
  this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(this.pointers.size===1){
   if(g.blocked)return;
   if(!g.moving&&hypot(g.ox-e.clientX,g.oy-e.clientY)<4.77)return;
   g.moving=true;v.detach();
   const dx=e.clientX-last.x,dy=e.clientY-last.y;
   if(v.mode==='atlas'){
    const t=2.63/Math.min(innerWidth,innerHeight);
    v.specimen.look(-dx*t,dy*t*.84);stage.toggleAttribute('data-pull',true);return
   }
   if(g.pan)v.helm.pan(dx,dy,innerWidth,innerHeight);
   else v.helm.look(dx,dy,innerWidth,innerHeight);
   stage.toggleAttribute('data-pull',true)
  }else if(this.pointers.size===2){
   if(g.span==null)return;
   const [a,b]=this.pointers.values(),d=hypot(a.x-b.x,a.y-b.y);
   if(v.mode==='atlas'){v.specimen.dolly(Math.log(max(2,g.span)/max(2,d)));g.span=d;return}
   v.detach();v.helm.dolly(Math.log(max(2,g.span)/max(2,d)));
   let xy=[(a.x+b.x)*.5,(a.y+b.y)*.5];
   v.helm.pan(xy[0]-g.mid[0],xy[1]-g.mid[1],innerWidth,innerHeight);
   g.span=d;g.mid=xy
  }
 }
 up(e,cancel=false){
  const h=this.host,v=h.v,g=this.gesture;
  if(!this.pointers.has(e.pointerId))return;
  this.pointers.delete(e.pointerId);
  if(!this.pointers.size){
   if(!cancel&&g&&!g.moving&&!g.blocked&&g.button===0){
    if(v.open)this.tap(pointAt(h.th,v,e.clientX,e.clientY),e.clientX,e.clientY);
    else if(v.mode==='atlas'&&!v.specimen.n){
     let leaf=pickLeaf(h.th,e.clientX,e.clientY);
     if(leaf)v.leaf(leaf)
    }
   }
   this.gesture=null;v.specimen.release();v.helm.release();$('pan').removeAttribute('data-pull')
  }
 }
 tap(key,x,y){
  const h=this.host,v=h.v;
  if(v.mode==='deck'&&stationKeys.includes(key)){v.enter(stationKeys.indexOf(key));return}
  if(!v.calm)h.view.marks.spark(x,y,v.now,key?'#ffe3a2':'#7eddff',key?1:.621);
  if(!key)return;
  const task=({mill:'wind',vent:'spout',eye:'blink',headlamp:'carp',horn:'horn',solar:'sun',
   little:'spout',fluke:'carp',town:'meteor',station:'carp',pagoda:'meteor'})[key];
  if(task)v.flick(task);
 }
 key(e){
  const h=this.host,v=h.v,k=e.key;
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||h.frozen)return;
  if(v.mode==='cover'&&h.harbor?.key(e))return;
  if(inside('input,select,textarea,[contenteditable]',e.target)){
   if(k==='Escape')e.target.blur();return;
  }
  if(inside('button',e.target)&&(k===' '||k==='Enter'))return;
  if(e.repeat&&v.mode==='instrument'&&!k.startsWith('Arrow'))return;
  if(k.toLowerCase()==='m'){e.preventDefault();h.act('music');return}
  if(k==='?'){e.preventDefault();h.act('help');return}
  if(k==='Escape'){
   e.preventDefault();
   if(v.mode==='atlas'&&v.specimen.n)v.leaf(0);
   else if(['sunrise','award','intro'].includes(v.mode))v.skip();
   else if(v.mode!=='cover')h.act('back');
   return
  }
  if(k==='Tab')return;
  if(k.length===1||k==='Enter'||k.startsWith('Arrow'))this.unlock();
  if(v.mode==='orbit'){if(h.stars.key(k))e.preventDefault();return}
  if(v.mode==='instrument'){
   if(v.machine?.win){if(k===' '||k==='Enter')v.skip();return}
   if(!v.touching)return;
   if(v.assisting)v.assist(false);
   if(v.machine.keyboard(k)){
    e.preventDefault();
    if(k.startsWith('Arrow')||v.subject===2&&/^[123]$/.test(k))say(v)
   }
   return
  }
  if(v.mode==='atlas'){
   const a=v.specimen;
   if(k.length===1&&/^[0-4]$/.test(k))v.leaf(+k);
   else if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){
    a.look(k==='ArrowLeft'?-.141:k==='ArrowRight'?.141:0,k==='ArrowUp'?.111:k==='ArrowDown'?-.111:0);a.release();a.speed=0;
   }else if(k==='+'||k==='='||k==='-')a.dolly(k==='-'?.127:-.127);
   else if(k===' ')h.act('wheel');
   else if(k.toLowerCase()==='p')h.act('print');
   else if(k.toLowerCase()==='c')h.act('pigment');
   else return;
   e.preventDefault();return
  }
  if(v.open){
   if(v.mode==='deck'&&['1','2','3'].includes(k)){v.enter(+k-1);return}
   if(k==='0'){v.restore();return}
   if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(k)){
    e.preventDefault();
    if(v.mode==='roam'&&h.flat){h.act(k==='ArrowLeft'?'previous':'next');return}
    v.detach();v.helm.dirty=true;
    let g=v.helm.goal;
    if(k==='ArrowUp'||k==='ArrowDown')g.pitch=cl(g.pitch+(k==='ArrowUp'?.079:-.079),-1.119,1.31);
    else g.yaw+=k==='ArrowLeft'?-.113:.113;
    return
   }
   if(k==='+'||k==='-'||k==='='){if(h.flat)return;v.detach();v.helm.dolly(k==='-'?.137:-.137)}
   if(k===' '&&v.mode==='roam'&&!h.flat){e.preventDefault();v.setAuto(!v.auto)}
   if(k.toLowerCase()==='p'&&v.mode==='roam')h.act('shot');
   return
  }
  if(k===' '||k==='Enter'){
   e.preventDefault();
   if(v.mode==='cover')v.startSail();
   else if(v.mode==='write')$('words').focus();
   else if(v.mode==='reply')h.act('postcard');
   else v.skip()
  }
 }
}
