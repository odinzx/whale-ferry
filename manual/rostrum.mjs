/* Step behind the camera. The negative is projected into a second viewport
 * as the user walks the same scene and the shutter advances. */
import {Survey} from './witness.mjs';
import {sceneAt} from '../film/director.mjs';
import {$,icon,meta,tag,hint,audio,between,borrow} from './table.mjs';
import {play,blank,loadDesk} from './echoes.mjs';
import {slate} from './slate.mjs';
const film=meta.frames;
const timecode=n=>[Math.floor(n/1440),Math.floor(n/24)%60,n%24].map(tag).join('∶');
const tick=()=>performance.now()*.001;
const seek=(n)=>Math.round(between(n,0,2303));
const glyph=d=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const silent=glyph('M11 4 5.5 9H2v6h3.5l5.5 5Zm5 5 6 6m0-6-6 6');
const set=(k,value)=>{let b=$(k);if(b.textContent!==value)b.textContent=value};
const press=(e,y)=>e.setAttribute('aria-pressed',String(!!y));
function mark(button,label,glyph){
 button.title=label;button.setAttribute('aria-label',label);button.innerHTML=glyph
}
export function rostrum(index,returnTo){
 let shell=document.createElement('dialog');shell.id='rostrum';
 shell.setAttribute('aria-label','鲸渡 · 镜头背后');
 shell.innerHTML=`
  <div class="filmgate">
   <header class="script-top">
    <button id="walk-home" class="link" aria-label="回到书页" autofocus>${icon('prev')}<span>回到书页</span></button>
    <h2>镜头背后</h2><small>鲸渡　·　摄影棚</small>
    <button id="plan-paper" class="link">${icon('save')}<span>存场记图</span></button>
    <button id="call-sound" class="icon" title="关声音">${icon('sound')}</button>
   </header>
   <div class="trackbody">
    <div id="studio-board">
     <canvas id="birdseye" tabindex="0" aria-label="片场视图，拖动旋转，滚轮缩放"></canvas>
     <div class="boardhead">
      <div class="bearing"><i></i>片场 <small>3D</small></div>
      <nav id="who-watches" aria-label="查看片场">
       <button data-view="0" aria-pressed="true">斜侧</button><button data-view="1" aria-pressed="false">俯瞰</button><button data-view="2" aria-pressed="false">近看</button>
       <button id="pose-reset" title="恢复视角" aria-label="恢复视角">${icon('turn')}</button>
      </nav>
     </div>
     <div id="boardfoot"><div class="map-legend"><i></i><span>取景范围</span><i></i><span>焦点</span></div><span id="wheel-help">拖动环顾　·　滚动缩放</span></div>
    </div>
    <aside class="camera-panel">
     <div class="panel-frame">
      <div class="panel-top"><label>取景窗</label><button class="link" id="swap-focus" aria-label="放大取景窗">${icon('wide')}</button></div>
      <div class="vf-body"><canvas id="finderscreen"></canvas><i class="corner-ticks"></i></div>
     </div>
     <div id="focal-note">
      <div class="shot-title"><em id="sl-number">08</em><span id="sl-title">鲸渡</span></div>
      <div class="focal-stats">
       <div><span>焦距</span><b id="sl-focal"></b><sup>mm</sup></div>
       <div><span>虚拟光圈</span><b id="sl-iris"></b></div>
      </div>
      <div class="focus-control">
       <div class="sl-modes" role="group" aria-label="镜头实验">
        <button data-lens="0" aria-pressed="false">原地变焦</button>
        <button data-lens="1" aria-pressed="true">推轨变焦</button>
        <button id="sl-home" title="恢复原片镜头">还原</button>
       </div>
       <input id="fl-ratio" type="range" min="-100" max="100" step="1" value="0" aria-label="变焦比例">
       <div class="fl-notes"><span id="fl-low"></span><span id="fl-current"></span><span id="fl-high"></span></div>
      </div>
      <p class="lens-instruction" id="fl-message"></p>
     </div>
    </aside>
   </div>
   <div id="crank">
    <div class="studio-actions">
     <button class="icon" id="sl-zero" title="回到开头" aria-label="回到开头">${glyph('M5 4v16M19 5 8 12l11 7Z')}</button>
     <button class="icon" id="sl-last" title="上一镜" aria-label="上一镜">${icon('prev')}</button>
     <button class="icon" id="sl-run" title="播放" aria-label="播放">${icon('play')}</button>
     <button class="icon" id="sl-next" title="下一镜" aria-label="下一镜">${icon('next')}</button>
     <time id="sl-time"></time><span id="sl-frame"></span>
     <button class="link" id="sl-repeat" aria-pressed="false" title="只循环当前镜头">${icon('loop')}<span>单镜循环</span></button>
    </div>
    <div class="rail-column">
     <div id="scene-faces" role="group" aria-label="选择一个镜头"></div>
     <input id="sl-timeline" type="range" min="0" max="2303" value="825" aria-label="拍摄画格">
    </div>
   </div>
  </div>
  <div id="stage-curtain"><button id="studio-cancel" class="link">${icon('prev')}<span>回到书页</span></button><span role="status">正在搭景</span></div><div id="studio-alert" role="status" hidden></div>
 `;
 document.body.append(shell);
 let live=false,glass=null,active=-1,n=825,ratio=0,follow=true,muted=false,solo=false;
 let running=false,music=null,origin,time,dirty=true,stamp=0,timer=0,openId=0,exposing=false,waiting=false;
 const gate=shell.querySelector('.filmgate');
 const a=$('birdseye'),b=$('finderscreen'),hold=$('stage-curtain'),run=$('sl-run'),bar=$('sl-timeline'),rotor=$('fl-ratio'),dur=$('sl-time');
 a.setAttribute('role','img');b.setAttribute('role','img');b.setAttribute('aria-label','摄影机里的实时预演');
 const note=(s,d=2500)=>{const p=$('studio-alert');p.hidden=false;set(p.id,s);clearTimeout(timer);timer=setTimeout(()=>{p.hidden=true},d)};
 const again=()=>{dirty=true};
 const w=()=>$('who-watches').querySelectorAll('[data-view]');
 const settings=()=>{
  press($('sl-repeat'),solo);press($('call-sound'),!muted);
  mark($('call-sound'),muted?'打开声音':'关闭声音',muted?silent:icon('sound'));
  mark(run,running||waiting?'暂停':'播放',icon(running||waiting?'pause':'play'));
  for(let btn of shell.querySelectorAll('[data-lens]'))press(btn,!!Number(btn.dataset.lens)===follow);
  if(glass)for(let btn of w())press(btn,Number(btn.dataset.view)===glass.view);
  set('fl-message',follow?'向右推，摄影机后退，焦距变长。取景中心的大小保持不变，留意前景和背景之间的距离。':'摄影机留在原处。向右推到长焦，画面收窄，远处的细节就放大了。')
 };
 const freeze=()=>{
  running=false;waiting=false;++stamp;shell.removeAttribute('data-pending');music?.stop();music=null;settings()
 };
 const playAt=async()=>{
  freeze();
  if(!live||document.hidden)return;
  if(n>=(solo?film[active].end:2304)-1)n=solo?film[active].start:0;
  const ctx=muted?null:audio(),id=stamp;
  if(ctx){
   waiting=true;settings();shell.toggleAttribute('data-pending',true);
   try{
    const films=await loadDesk();
    if(id!==stamp||!live)return;
    if(ctx.state==='suspended')await ctx.resume();
    if(id!==stamp||!live)return;
    music=play(ctx,films,n/24,Array(6).fill(1),films.map(blank))
   }catch(e){
    if(id!==stamp||!live)return;
    muted=true;note('声音尚未就绪，可以先看画面。')
   }finally{if(id===stamp)shell.removeAttribute('data-pending')}
  }
  waiting=false;running=true;origin=n/24;time=tick();settings();again()
 };
 const updateLens=()=>{
  const q=glass.readout;
  set('sl-focal',q.f.toFixed(1));set('sl-iris','ƒ '+q.ap.toFixed(2));
  set('fl-low',(q.base*limit(-100)).toFixed(0)+' mm');
  set('fl-high',(q.base*limit(100)).toFixed(0)+' mm');
  set('fl-current',Math.round(glass.ratio*100)+'%');
  rotor.setAttribute('aria-valuetext',q.f.toFixed(1)+' 毫米');
  $('sl-home').disabled=ratio===0;
  if(ratio===0)$('sl-home').removeAttribute('data-on');else $('sl-home').dataset.on=''
 };
 const onSet=i=>{
  active=i;let info=film[i];
  set('sl-title',info.title);set('sl-number',tag(i+1));
  shell.dataset.take=String(i+1);
  $('sl-last').disabled=i===0;$('sl-next').disabled=i===18;
  const buttons=$('scene-faces').children;
  for(let k=0;k<buttons.length;k++)press(buttons[k],k===i);
  const faces=$('scene-faces');
  if(faces.scrollWidth>faces.clientWidth){let k=buttons[i],r=faces.getBoundingClientRect(),w=k.getBoundingClientRect();faces.scrollLeft+=w.left-r.left+(w.width-r.width)/2}
  if(glass)glass.reset();settings()
 };
 function limit(n){
  const low=follow?[.72,.69,.75,.74,.673,.68,.66,.52,.58,.68,.71,.77,.56,.72,.59,.52,.58,.71,.64][Math.max(0,active)]:.51;
  return n<0?Math.pow(low,-n*.01):Math.pow(follow?1.585:2.127,n*.01)
 }
 function redraw(){
  if(!live||exposing)return;
  const i=sceneAt(n/24).id;
  if(i!==active)onSet(i);
  glass.ratio=limit(ratio);glass.dolly=follow;
  glass.draw(n);
  dur.textContent=timecode(n);set('sl-frame','№ '+String(n).padStart(4,'0'));
  bar.value=n;
  bar.setAttribute('aria-valuetext','第 '+(active+1)+' 镜，第 '+n+' 帧');
  bar.style.setProperty('--passed',100*n/2303+'%');
  updateLens();dirty=false
 }
 let raf=0;
 function frame(){
  if(!live)return;
  if(running&&!exposing){
   let pos=music?music.at():origin+tick()-time;
   const cap=solo?film[active].end:2304;
   const current=Math.floor(pos*24+.0001);
   if(current>=cap){
    if(solo){n=film[active].start;again();playAt()}
    else{n=2303;freeze();again()}
   }else if(n!==current){n=current;again()}
  }
  if(dirty)redraw();
  raf=requestAnimationFrame(frame)
 }
 function hop(j,jump=false){
  const resume=running||waiting;
  freeze();if(jump){rotor.value=ratio=0;glass?.reset()}
  n=seek(j);again();redraw();
  if(resume&&n<2303)playAt()
 }
 function go(m){if(m>=0&&m<19)hop(running?film[m].start:film[m].frame,true)}
 const changeSize=()=>{
  if(!live||exposing)return;
  glass.resize();again()
 };
 function swap(){
  if(!live)return;
  const full=shell.toggleAttribute('data-through');
  mark($('swap-focus'),full?'缩小取景窗':'放大取景窗',icon(full?'shrink':'wide'));
  changeSize()
 }
 const watch=new ResizeObserver(changeSize);
 watch.observe(a);watch.observe(b);
 function spare(){
  if(!glass)return;
  let p=glass;glass=null;
  try{p.destroy()}catch{}
 }
 function close(){
  if(!shell.open)return;
  fingers.clear();dragging=false;resume=false;
  const old=active;openId++;live=false;freeze();
  cancelAnimationFrame(raf);raf=0;
  shell.close();spare();document.documentElement.classList.remove('in-studio');
  shell.removeAttribute('data-through');mark($('swap-focus'),'放大取景窗',icon('wide'));
  if(old>=0&&old!==index())returnTo(old);
  $('walk-in').focus({preventScroll:true});
 }
 const lost=()=>{
  close();
  hint('这个浏览器暂时打不开立体片场，仍可以在书页对照三层底片。',4918)
 };
 async function enter(){
  if(shell.open)return;
  const version=++openId;
  hold.hidden=false;gate.inert=true;$('studio-alert').hidden=true;
  document.documentElement.classList.add('in-studio');shell.showModal();
  active=-1;rotor.value=ratio=0;follow=true;solo=false;
  n=film[index()].frame;onSet(index());
  let inst;
  try{
   $('studio-cancel').focus({preventScroll:true});
   await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
   if(version!==openId)return;
   inst=new Survey(a,b);
   inst.canvas.addEventListener('webglcontextlost',e=>{
    if(shell.open&&version===openId){e.preventDefault();lost()}
   });
   // Keep a loading instance separate from the live stage. Closing it may
   // run while textures decode, or just as another stage is being built.
   await inst.prepare(()=>version===openId);
   if(version!==openId){inst.destroy();return}
   if(inst.th.gl.getContext().isContextLost())throw Error('Context lost during setup');
   glass=inst;live=true;dirty=true;settings();frame();hold.hidden=true;
   gate.inert=false;$('walk-home').focus({preventScroll:true});
   $('wheel-help').textContent=inst.th.mobile?'拖动环顾　·　双指缩放':'拖动环顾　·　滚动缩放'
  }catch(e){
   if(__TRIAL__)console.warn(e);
   if(version===openId)lost();
   try{inst?.destroy()}catch{}
  }
 }
 $('walk-in').onclick=enter;
 $('walk-home').onclick=$('studio-cancel').onclick=close;
 shell.addEventListener('cancel',e=>{e.preventDefault();if(shell.hasAttribute('data-through'))swap();else close()});
 $('swap-focus').onclick=swap;
 run.onclick=()=>{if(running||waiting)freeze();else playAt()};
 $('sl-zero').onclick=()=>{solo=false;hop(0,true);settings()};
 $('sl-last').onclick=()=>go(active-1);$('sl-next').onclick=()=>go(active+1);
 $('sl-repeat').onclick=()=>{solo=!solo;settings()};
 $('call-sound').onclick=()=>{
  muted=!muted;settings();
  if(waiting||running)playAt()
 };
 const faces=$('scene-faces');
 for(let [i,shot] of film.entries()){
  let key=document.createElement('button');key.title='第 '+tag(i+1)+' 镜 · '+shot.title;
  key.setAttribute('aria-label',key.title);key.textContent=tag(i+1);key.onclick=()=>go(i);faces.append(key)
 }
 let dragging=false,resume=false;
 function commit(){
  if(!dragging)return;
  dragging=false;if(resume)playAt()
 }
 bar.onpointerdown=e=>{if(!live)return;bar.setPointerCapture(e.pointerId);dragging=true;resume=running||waiting;freeze()};
 bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=commit;
 bar.oninput=()=>{if(dragging){n=seek(+bar.value);again()}else hop(+bar.value)};
 for(let b of w()){
  b.onclick=()=>{if(!live)return;glass.aim(+b.dataset.view);settings();again()}
 }
 $('pose-reset').onclick=()=>{if(live){glass.reset();settings();again()}};
 rotor.oninput=()=>{ratio=Number(rotor.value);again()};
 for(let b of shell.querySelectorAll('[data-lens]'))b.onclick=()=>{follow=!!Number(b.dataset.lens);settings();again()};
 $('sl-home').onclick=()=>{rotor.value=ratio=0;again()};
 shell.onkeydown=e=>{
  if(!live||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.target instanceof HTMLInputElement&&e.key!==' ')return;
  if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible')&&e.target.id!=='walk-home')return;
  if(e.key===' ')run.click();
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){freeze();hop(n+(e.key==='ArrowRight'?1:-1))}
  else if(e.key==='['||e.key===']')go(active+(e.key===']'?1:-1));
  else if(e.key==='Home'||e.key==='End'){freeze();hop(e.key==='Home'?0:2303,true)}
  else if(e.key==='='||e.key==='-'){glass.approach(e.key==='='?1.16:1/1.16);again()}
  else if(e.key.toLowerCase()==='f')swap();
  else if(e.key.toLowerCase()==='m')$('call-sound').click();
  else return;
  e.preventDefault();e.stopPropagation()
 };
 let fingers=new Map;
 a.oncontextmenu=e=>e.preventDefault();
 a.onpointerdown=e=>{
  if(!live)return;
  e.preventDefault();a.setPointerCapture(e.pointerId);a.focus({preventScroll:true});
  fingers.set(e.pointerId,[e.clientX,e.clientY,e.shiftKey||e.button>0])
 };
 a.onpointerup=a.onlostpointercapture=a.onpointercancel=e=>fingers.delete(e.pointerId);
 a.onpointermove=e=>{
  if(!live||!fingers.has(e.pointerId))return;
  const [x,y,pan]=fingers.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
  fingers.set(e.pointerId,[e.clientX,e.clientY,pan]);
  if(fingers.size===1){if(pan)glass.drag(dx,dy);else glass.spin(dx,dy)}
  else if(fingers.size===2){
   const [u,v]=Array.from(fingers.entries()).find(([k])=>k!==e.pointerId)[1];
   const zoom=Math.max(3,Math.hypot(e.clientX-u,e.clientY-v))/Math.max(3,Math.hypot(x-u,y-v));
   glass.approach(zoom);glass.drag(dx*.5,dy*.5)
  }
  again()
 };
 a.addEventListener('wheel',e=>{
  if(!live)return;
  e.preventDefault();glass.approach(Math.exp(between(-e.deltaY*(e.ctrlKey?.009:.00158),-.41,.41)));again()
 },{passive:false});
 $('plan-paper').onclick=async()=>{
  if(exposing||!live)return;
  freeze();exposing=true;$('plan-paper').disabled=true;
  try{
   const code=n,id=active,version=openId;
   const picture=await slate(glass,code,film[id],follow,timecode(code));
   if(live&&version===openId){borrow(picture,'鲸渡 · 场记 '+tag(id+1)+' · '+String(code).padStart(4,'0')+'.png');note('场记图已备好　·　3400 × 2200')}
  }catch(e){note('场记图没能印好，试试在电脑上打开。');if(__TRIAL__)console.warn(e)}
  finally{exposing=false;$('plan-paper').disabled=false;changeSize()}
 };
 return {close,suspend(){if(live){freeze();fingers.clear()}}}
}
