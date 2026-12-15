import {glyph,emboss} from '../app/etch.mjs';
import {asChars,makeTexture,address,clean,six,compose,model,valid} from './stock.mjs';
import {lead,beat,length} from './bell.mjs';
import {Box} from './musicbox.mjs';
import {Partition} from './miniature.mjs';
import {glide,action,measure,lid,slate,floor,drum,close,tour,hinge,turnOver} from './director.mjs';
import {cl,sm,min,max,mix,abs,hypot,TAU,PI,exp} from '../engine/loom.mjs';

const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const doc=document.body,text=(id,t)=>$(id).textContent=t;
const pack=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('stamp').textContent),x=>x.charCodeAt(0))));
const cargo=JSON.parse($('paper').textContent);
const embedded=pack.embedded===true&&window.parent!==window;
const author=pack.author===true;
const guest=embedded&&pack.guest===true&&!author;
let seenMessage=false,casting=false;
const stars=valid(pack.stars)&&pack.stars.some(Boolean)?pack.stars.slice():null;
const post=(kind,more={})=>{
 if(embedded)window.parent.postMessage({from:'NIGHT-063',kind,...more},'*')
};
const once=matchMedia('(prefers-reduced-motion:reduce)');
let calm=once.matches||Boolean(pack.calm),draft=author?pack.draft||{}:{};
let scoreMode=['words','whale','orbit'].includes(draft.mode)?draft.mode:stars?'orbit':'whale';
if(!stars&&scoreMode==='orbit')scoreMode='whale';
let scene=author?'author':'cover',view='tour',ready=false,note=address(pack.note);
let film,board,box,cam,manual,die=false,v=measure(innerWidth,innerHeight),slide;
let dirty=true,seekHold=false,moving=0,last=0,timer,idle=0,failed=false,seen=0,drag=new Map(),restore=false;
const key=$('keyhole'),sight=$('sight'),rail=$('seek'),textFields=['to','from','message'];
const stamp=b=>Math.floor(b/60)+':'+String(Math.floor(b)%60).padStart(2,'0');
const focus=id=>{if(id)$(id)?.focus({preventScroll:true})};
function tell(s,ms=2817){
 clearTimeout(timer);text('messageBox',s);
 $('messageBox').classList.toggle('open',!!s);
 if(s&&ms)timer=setTimeout(()=>tell(''),ms)
}
const icon=(name,icon,label)=>{
 const b=$(name);
 if(b.title===label)return;
 b.title=label;b.setAttribute('aria-label',label);
 b.querySelector('i').innerHTML=glyph(icon);
};
function monitor(flag){
 icon('toggle',flag?'pause':box.t>=length-.02?'undo':'play',flag?'暂停':box.t>=length-.02?'重听':'播放');
 icon('listen',flag?'pause':'play',flag?'暂停试听':'试听');
 icon('sound',box.mute?'mute':'music',box.mute?'开启声音':'静音');
 $('sound').setAttribute('aria-pressed',String(box.mute))
}
function sizeTitle(){
 const target=$('addressee'),heading=target.parentElement;
 target.style.removeProperty('font-size');
 const cap=heading.clientWidth-heading.querySelector('small').offsetWidth-
   parseFloat(getComputedStyle(heading).fontSize)*.49;
 const current=target.getBoundingClientRect().width;
 if(current>cap&&cap>0){
  let f=max(.19,(cap-3)/max(1,current));target.style.fontSize=f+'em'
 }
}
const punched=m=>{
 let total=0;
 for(let j=0;j<6;j++)if(m&(1<<j))total+=1+1.963*j;
 return m?Math.min(31,8+total*1.296):4.1
};
let line=[],pipes=[];
function chart(){
 line.forEach(s=>s.remove());pipes.forEach(s=>s.remove());line=[];pipes=[];
 for(let j=0;j<32;j++){
  const m=note.score[j%16],k=document.createElement('u');
  k.style.left=100*(lead+beat*j)/length+'%';k.style.height=punched(m)+'px';
  k.classList.toggle('on',!!m);$('punches').append(k);line.push(k);
  if(j<16){
   const x=k.cloneNode(true);x.style.left='';document.querySelector('.pips').append(x);pipes.push(x)
  }
 }
}
function brand(){
 const letter=model(note);
 text('sender',letter.from||'夜航邮局');text('addressee',letter.friend);
 text('recipient',letter.friend);text('signature',letter.from||'夜航邮局');
 text('inscription',letter.lines);
 if(author)document.title='鲸渡 · 写一封发条信';
 else document.title='致'+letter.friend+'的发条信 · 鲸渡';
 if(film)film.set(note);else board.set(note);
 box.tune(note.score,ready&&scene==='author');
 chart();sizeTitle();dirty=true
}
function discard(){
 slide=manual=null;drag.clear();delete doc.dataset.drag;
}
function layout(){
 doc.dataset.scene=scene;
 $('sleeve').hidden=scene!=='cover';$('compass').hidden=scene!=='play';
 $('author').hidden=scene!=='author';$('write').hidden=!author||scene==='author';
 $('shore').hidden=$('overnight').hidden=!guest;
 $('leave').hidden=!embedded;
 if(guest){doc.dataset.guest='';$('leave').setAttribute('aria-label','回到渡口');$('leave').title='回到渡口'}
 $('wide').hidden=embedded||!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
 sight.tabIndex=(scene==='play'&&!!film)?0:-1;
 key.hidden=scene!=='cover'||!film;
 monitor(box.playing);sizeTitle();label();dirty=true
}
function resize(){
 v=measure(max(1,innerWidth),max(1,innerHeight));
 if(v.w<=750&&v.h>510)v.bar=max(v.bar,115);
 if(v.h<510)v.bar=54;
 if(v.stack&&v.h<510)v.letter=v.h*.48;
 doc.style.setProperty('--bar',v.bar+'px');doc.style.setProperty('--letter',v.letter+'px');
 doc.style.setProperty('--form',v.form+'px');
 for(let k of ['stack','desk','hide'])doc.toggleAttribute('data-'+k,v[k]);
 if(film)film.resize(v.w,v.h);
 if(manual)discard();
 if(ready)layout();dirty=true
}
let prior='';
function label(){
 let target=manual?'move':view;
 if(target!==prior){
  for(const b of all('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===target));
  prior=target
 }
 $('send').hidden=scene!=='play'||!(target==='letter'||target==='tour'&&box.t>=lead+30.891*beat||manual&&manual.tilt<-1.233);
 if(guest&&!seenMessage&&!$('send').hidden){seenMessage=true;post('unseal')}
}
const hold=(n,now)=>{if(n.textContent!==now)n.textContent=now};
function indicators(t){
 const pct=(t/length)*100;
 if(scene==='play'){
  if(!seekHold)rail.value=t;
  $('punches').style.setProperty('--step',pct+'%');
  hold($('duration'),stamp(t));
  rail.setAttribute('aria-valuetext',stamp(t)+' / '+stamp(length));
  label()
 }
 const j=Math.floor((t-lead)/beat);
 if(j!==seen||dirty){
  for(let [i,m] of line.entries())m.classList.toggle('active',i===j&&j>=0);
  for(let [i,m] of pipes.entries())m.classList.toggle('active',i===j%16&&j>=0&&j<32);
  seen=j
 }
}
const clock=()=>performance.now()*.001;
function lens(t,u){
 if(scene==='cover')return lid(v,idle,calm);
 if(scene==='author')return slate(v,true);
 if(manual)return manual;
 let goal=view==='tour'?tour(v,t,calm):view==='desk'?floor(v):view==='music'?drum(v):slate(v);
 if(!slide)return goal;
 const z=sm(0,slide.duration,u-slide.at);
 if(z>=1){slide=null;return goal}
 if(slide.hinge)return turnOver(v,slide.a,z);
 return glide(slide.a,goal,z)
}
function analog(t,c){
 const mail=c.tilt<-.94,organ=scene==='play'&&(view==='music'||view==='tour'&&t>=lead+16*beat-.031&&t<lead+25*beat-.021);
 const id=mail?'plaque':organ?'cylinder':'vessel',el=$(id);
 if(doc.dataset.stock!==id)doc.dataset.stock=id;
 let w=mail?min(v.h*18.51/c.span,2.2*v.w):organ?min(v.w*1.612,(v.h-v.bar)*1.83):v.h*40.9/(scene==='cover'?c.span:floor(v).span);
 el.style.width=w.toFixed(1)+'px';el.style.left=(.5+c.X)*100+'%';el.style.top=(.5+c.Y)*100+'%';
 $('vessel').alt='鲸城的画片';$('cylinder').alt='机芯的画片'
}
function point(){
 let p=film.point('winding bow',[-1.112,0,0]),d=cl(v.h*2.616/cam.span,45,115);
 key.style.cssText='left:'+p.x+'px;top:'+p.y+'px;width:'+d+'px;height:'+d+'px'
}
function ink(reason){
 if(film)try{film.dispose()}catch{}
 film=null;doc.setAttribute('data-flat','');
 $('vessel').src=cargo.statue;$('cylinder').src=cargo.organ;
 $('plaque').append(board.surface);
 discard();layout();dirty=true;
 const about='这里用画片代替立体八音匣，仍可听曲和读信。';
 $('sight').setAttribute('aria-label',about);$('sight').removeAttribute('role');
 if(reason&&__DEBUG__)console.info('print edition',String(reason).slice(0,167));
 if(ready)tell(about,3600)
}
function render(t,u){
 cam=lens(t,u);indicators(t);
 if(film){
  try{
   film.draw(cam,action(t,note.score,idle,cam,calm));
   if(scene==='cover')point()
  }catch(e){ink(e)}
 }
 if(!film)analog(t,cam);
 dirty=false
}
let frame=0,sample=0,slow=0,dtCount=0;
function tick(at){
 if(die)return;
 frame=requestAnimationFrame(tick);
 if(document.hidden||!ready)return;
 const u=at*.001;
 const rest=!box.playing&&!slide&&!moving;
 if(!dirty&&rest&&(scene!=='cover'||calm||!film||u-last<.0411))return;
 if(!dirty&&u-last<.01156)return;
 let dt=cl(u-last,0,.094);last=u;
 if(!calm)idle+=dt;
 let t=box.tNow();
 if(box.playing&&t>=length-.003){
  box.pause();box.t=t=length;monitor(false)
 }
 render(t,u);
 if(film&&!rest&&scene==='play'&&box.playing&&!calm){
  if(sample&&at-sample>35)slow++;
  sample=at;
  if(++dtCount>72){
   if(slow>29&&(!film.factor||film.factor>.735)){
    film.factor=(film.factor||1)*.819;
    if(film.factor<.76)film.primary.samples=0;
    film.resize(v.w,v.h);dirty=true
   }
   slow=dtCount=0
  }
 }else sample=0
}
function change(which,animate=true){
 if(scene!=='play')return;
 const prev=cam;
 discard();view=which;
 if(animate&&!calm&&prev&&film){
  let b={a:prev,at:clock(),duration:.83};
  if(which==='letter'&&prev.tilt>-.6&&prev.span>15){b.duration=1.381;b.hinge=true}
  // No interpolation through the interior of the whale for macro shots.
  if(which!=='tour'&&max(prev.tilt-hinge,.001)>.005&&prev.span>13&&which!=='music')slide=b;
  else if(which==='desk'&&prev.tilt<=-1.482)slide={...b,duration:1.344}
 }
 if(which==='tour'&&box.t>=length-.03)play(0);
 label();dirty=true
}
function pause(){
 box.pause();monitor(false);dirty=true
}
function play(at=box.t){
 if(at>length-.026)at=0;
 box.play(at);monitor(true);dirty=true
}
function show(read=false){
 if(!ready)return;
 pause();scene='play';discard();view=read?'letter':'tour';box.t=read?length:0;
 layout();
 if(read)change('letter');else play(0);
 focus('toggle')
}
function toggle(){
 if(!ready)return;
 if(scene==='cover'){show();return}
 if(box.playing)pause();
 else{
  if(scene==='play'&&box.t>=length-.027&&view==='letter'){view='tour';discard()}
  if(scene==='author'&&box.t<lead)box.t=lead-.314;
  play()
 }
}
function returnTo(next){
 pause();discard();view='tour';box.t=0;scene=next;layout();
 focus(scene==='author'?'preview':'wind')
}
function quit(){
 if(embedded){pause();post('close')}
 else if(scene==='play')returnTo(author?'author':'cover')
 else if(scene==='cover'&&author)returnTo('author')
}
function setMute(m){
 box.mute=m;if(!m)box.unlock();monitor(box.playing);
 if(embedded)post('sound',{muted:m});
}
function modal(){
 if(!$('read').open){
  restore=box.playing;pause();$('read').showModal();focus('fold')
 }
}
function updateScore(){
 for(let b of all('[data-score]')){
  b.hidden=b.dataset.score==='orbit'&&!stars;
  b.setAttribute('aria-pressed',String(b.dataset.score===scoreMode))
 }
}
function fields(){
 const next=address({to:$('to').value,from:$('from').value,line:$('message').value});
 next.score=scoreMode==='whale'?six():scoreMode==='words'?compose(next.line):stars.slice();
 return next
}
function scrubText(el){
 const wrap=el.id==='message',cap=wrap?36:10;
 let raw=el.value.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000B-\u001F\u202A-\u202E\u2066-\u2069\uFEFF\u200B\u007F]/g,'');
 if(wrap)raw=raw.split('\n').map((s,i)=>s+(i<2?'\n':'')).join('').slice(0,raw.length).replace(/\n$/g,raw.endsWith('\n')?'\n':'');
 const arr=asChars(raw);
 if(arr.length>cap)raw=arr.slice(0,cap).join('');
 if(el.value!==raw){
  const a=el.selectionStart,b=el.selectionEnd;
  el.value=raw;el.setSelectionRange(min(a,raw.length),min(b,raw.length));
  if(arr.length>cap)tell(wrap?'底座能刻 36 个字。':'名字最多 10 个字。')
 }
}
function typed(){
 pause();box.t=0;
 note=fields();text('count',asChars($('message').value).length+' / 36');
 $('keep').disabled=$('preview').disabled=!note.line;
 $('cast').disabled=casting||!note.line;
 updateScore();brand();
 post('draft',{draft:{to:note.to,from:note.from,line:note.line,mode:scoreMode}})
}
function writing(){
 for(let [k,a] of [['to','to'],['from','from'],['message','line']]){
  const el=$(k);
  el.value=String(draft[a]||'');
  scrubText(el);
  el.addEventListener('compositionstart',()=>el.composing=true);
  el.addEventListener('compositionend',()=>{el.composing=false;scrubText(el);typed()});
  el.addEventListener('input',e=>{if(!el.composing&&!e.isComposing){scrubText(el);typed()}})
 }
 for(let b of all('[data-score]'))b.onclick=()=>{
  scoreMode=b.dataset.score;typed();
  if(scoreMode==='words'&&!note.line)tell('先写一句话，字就能变成旋律。');
  else{box.t=lead-.247;if(box.mute)setMute(false);play()}
 };
 if(embedded&&pack.foundry){
  $('cast').hidden=false;
  $('private').classList.add('foundry');
  text('privacy','信里有声音，摆件是静音的。');
  $('cast').onclick=()=>{
   if(!note.line||casting)return;
   pause();casting=true;$('cast').disabled=true;
   $('cast').querySelector('span').textContent='正在刻制';
   post('model',{note:address(note)})
  }
 }
 $('keep').onclick=()=>{
  if(!note.line)return;
  pause();
  if(embedded)post('seal',{note:address(note)});
  else tell('请从《鲸渡》的航海簿里保存。')
 };
 $('preview').onclick=()=>returnTo('cover');
 $('listen').onclick=()=>{
  if(!box.playing&&box.mute)setMute(false);
  toggle()
 };
 $('write').onclick=()=>returnTo('author');
 typed()
}
function controls(){
 // Audio is only ever started by the visitor.
 $('wind').onclick=()=>show();
 $('unseal').onclick=()=>show(true);
 $('toggle').onclick=toggle;
 $('leave').onclick=$('shore').onclick=quit;
 $('overnight').onclick=()=>{if(guest){pause();post('hours')}};
 $('sound').onclick=()=>setMute(!box.mute);
 $('credit').onclick=modal;$('fold').onclick=()=>$('read').close();
 $('read').addEventListener('close',()=>{if(restore)play();else dirty=true});
 $('read').onclick=e=>{if(e.target===$('read'))$('read').close()};
 $('wide').onclick=async()=>{
  try{
   if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
   else{
    const el=document.documentElement;
    await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)
   }
  }catch{tell('这个窗口不支持全屏。')}
 };
 for(let k of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(k,()=>{
  const state=document.fullscreenElement||document.webkitFullscreenElement;
  icon('wide',state?'collapse':'full',state?'退出全屏':'全屏')
 });
 for(let b of all('[data-view]'))b.onclick=()=>change(b.dataset.view);
 key.onclick=()=>show();
 // Turning the brass key with the cursor winds without requiring a button.
 let stroke=null;
 key.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  stroke={x:e.clientX,y:e.clientY};
  key.setPointerCapture(e.pointerId)
 });
 key.addEventListener('pointermove',e=>{
  if(!stroke)return;
  if(hypot(e.clientX-stroke.x,e.clientY-stroke.y)>14){stroke=null;show()}
 });
 for(let k of ['pointerup','pointercancel','lostpointercapture'])key.addEventListener(k,()=>stroke=null);
 let go=false;
 rail.oninput=()=>{
  if(!seekHold){go=box.playing;pause();seekHold=true}
  box.seek(Number(rail.value));monitor(false);dirty=true
 };
 const drop=()=>{if(seekHold){seekHold=false;if(go&&box.t<length-.022)play();else monitor(false);dirty=true}};
 rail.onchange=drop;rail.onpointercancel=drop;rail.onblur=drop;
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&box.playing)pause()});
 window.addEventListener('resize',resize);
 once.addEventListener?.('change',()=>{calm=once.matches||!!pack.calm;dirty=true});
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||$('read').open||e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
   e.preventDefault();
   if(scene==='play'||scene==='cover'&&author)returnTo(author?'author':'cover');
   else quit();return
  }
  if(e.target.matches('input,textarea'))return;
  if(e.key===' '&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)toggle();return}
  if(e.key==='Enter'&&scene==='cover'&&!e.target.closest('button')){e.preventDefault();show();return}
  if(e.key==='m'||e.key==='M'){e.preventDefault();setMute(!box.mute);return}
  if(!film||scene!=='play')return;
  const k={ArrowLeft:[.155,0],ArrowRight:[-.155,0],ArrowDown:[0,.096],ArrowUp:[0,-.096],'+':[0,0,.912],'=':[0,0,.912],'-':[0,0,1.096]}[e.key];
  if(k){e.preventDefault();move(...k)}
 });
 window.addEventListener('message',e=>{
  if(!embedded||e.source!==window.parent||e.data?.from!=='FERRY-063')return;
  const data=e.data;
  if(data.kind==='cast'||data.kind==='cast-failed'){
   casting=false;$('cast').disabled=!note.line;
   $('cast').querySelector('span').textContent='存立体摆件';
   tell(data.kind==='cast'?'字刻在底面，曲子排在滚筒上。\n可用兼容 USDZ 的查看器打开。':'摆件没能做好。请换用桌面浏览器，或保存发条信。',4490)
  }
  if(data.kind==='saved')tell('已生成发条信。请在浏览器的下载中查收。');
  if(data.kind==='failed')tell('下载没有成功。可换用桌面浏览器。');
  if(data.kind==='close')finish();
 });
 window.addEventListener('pagehide',e=>{if(!e.persisted)finish();else pause()});
 orbit()
}
function finish(){
 if(die)return;
 die=true;cancelAnimationFrame(frame);box.destroy();film?.dispose()
}
function move(yaw=0,tilt=0,zoom=1){
 if(!film||scene!=='play')return;
 if(!manual){manual={...cam};slide=null}
 manual.yaw+=yaw;
 manual.tilt=cl(manual.tilt+tilt,hinge,1.499);
 manual.span=cl(manual.span*zoom,3.135/min(1,v.a*2),55.1/min(1,v.a*2));
 if(manual.span<13&&manual.r>20)manual.ap=271;
 label();dirty=true
}
function orbit(){
 let d=0;
 const pos=e=>({x:e.clientX,y:e.clientY});
 const sep=()=>{let [a,b]=drag.values();return b?max(1,hypot(a.x-b.x,a.y-b.y)):0};
 sight.onpointerdown=e=>{
  if(!film||scene!=='play'||e.button!==0)return;
  drag.set(e.pointerId,pos(e));d=sep();doc.setAttribute('data-drag','');
  sight.setPointerCapture(e.pointerId);e.preventDefault();focus('sight')
 };
 sight.onpointermove=e=>{
  let p=drag.get(e.pointerId);if(!p)return;
  const m=pos(e);drag.set(e.pointerId,m);
  if(d){
   const now=sep();if(now)move(0,0,d/now);d=now;return
  }
  const k=3.862/min(v.w,v.h)*cl(cam.span/22,.392,1.227);
  move((p.x-m.x)*k,(m.y-p.y)*k)
 };
 for(let k of ['pointerup','pointercancel','lostpointercapture'])sight.addEventListener(k,e=>{
  drag.delete(e.pointerId);d=sep();if(!drag.size)delete doc.dataset.drag
 });
 sight.addEventListener('wheel',e=>{
  if(!film||scene!=='play'||e.ctrlKey)return;
  e.preventDefault();move(0,0,exp(cl(e.deltaY*(e.deltaMode===1?19:1)*.001443,-.241,.241)))
 },{passive:false});
 sight.ondblclick=()=>{if(scene==='play')change('desk')}
}
async function start(){
 emboss();doc.toggleAttribute('data-author',author);
 box=new Box(cargo,Boolean(pack.muted),()=>{
  if(!failed)tell('这里无法播放声音，仍可转动发条和读信。',4551);
  failed=true;box.mute=true;monitor(box.playing)
 });
 board=makeTexture();controls();resize();
 if(author)writing();else brand();
 try{
  film=new Partition($('stage'),cargo,board);await film.load();
  if(die)return;
  film.set(note);
  $('stage').addEventListener('webglcontextlost',e=>{e.preventDefault();if(film)ink('lost')})
 }catch(e){ink(e)}
 resize();layout();render(0,clock());
 ready=true;delete doc.dataset.loading;
 if(!film)tell('这里用画片代替立体八音匣，仍可听曲和读信。',3208);
 post('ready',{live:!!film});
 if(__DEBUG__)window.bench={
  get object(){return film},get music(){return box},get camera(){return cam},
  inspect(){return {v,scene,view,playing:box.playing,t:box.t,muted:box.mute,note,letter:cam.tilt<=-1.34}},
  jump(time,k='tour'){pause();discard();view=k;box.t=time;scene='play';layout();render(time,clock());dirty=true},
  stop:finish,step(){render(box.t,clock())}
 };
 frame=requestAnimationFrame(tick)
}
start().catch(e=>{
 if(__DEBUG__)console.error(e.message);
 $('load').textContent='八音匣没能打开，请换用新版浏览器。';post('error')
});
