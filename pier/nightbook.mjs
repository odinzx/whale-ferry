/* Seven actual exposures from the night shift, in the lid of the first
 * music box. The carousel is deliberately absent from a recipient's letter.
 * No access to the network, camera, clipboard, accounts or saved games. */
import {wrapped} from './done.mjs';
import {example} from './paperfold.mjs';
import {replyDesk,panel} from './return.mjs';
import {readPage} from './photometry.mjs';
import {pageImage} from './houseprint.mjs';
import {magnifier} from './loupe.mjs';
import {carousel,notch} from './carrousel.mjs';
import {watches,pad,sealTime} from './watches.mjs';
import {receipt,sequence,parseMask,piece} from './pontoon.mjs';
import {cutDisc,master,pickup,offset,beat,rate,duration} from './sleeper.mjs';
import {asPng,saveFile,pic} from '../app/cards.mjs';
import {glyph} from '../app/etch.mjs';
const icon=k=>'<i aria-hidden="true">'+glyph(k)+'</i>';
const {sin,cos,atan2,abs,round,min,max,floor,exp,hypot}=Math;
const $=id=>document.getElementById(id);
const wrap=i=>((i%7)+7)%7;
const now=()=>performance.now()/1000;
function set(id,s){const q=$(id);if(q.textContent!==s)q.textContent=s}
function flip(id,k){
 const node=$(id).querySelector('i');if(node.dataset.display===k)return;
 node.dataset.display=k;node.innerHTML=glyph(k)
}
function signed(s){return s?.replaceAll(':','').replaceAll('.','')||''}
function button(name,id){let q=$(id);q.title=name;q.setAttribute('aria-label',name)}
const finish=sealTime(wrapped);
const doc=() => `
 <div id="shift-room">
 <div class="callboard">
  <button id="nb-home" autofocus>${icon('left')}<span>回到信里</span></button>
  <div class="nb-mark"><span>夜航邮局</span><small>暗房　/　063</small></div>
  <div class="intake">
   <button id="slot" aria-label="验票，从票上的孔读回音乐" title="放入夜航票、回信 PDF 或拍下的整张信纸">${icon('film')}验票</button>
   <button id="nb-voice" aria-label="关声音">${icon('music')}</button>
  </div>
 </div>
 <div id="night-display">
  <div class="hand-crank">
   <canvas id="basket" role="slider" aria-label="转动放映盘" aria-valuemin="1" aria-valuemax="7" tabindex="0"></canvas>
   <div class="dial-prompt"><span>转动片盘</span><s></s><span>一小时，一张试片</span></div>
  </div>
  <div class="half-light">
   <div class="slide-meta"><time>2026.12.15</time><em></em><span id="teller"></span><small>№ <b id="nb-index"></b>　/　07</small></div>
   <div id="lens-door"><div id="lantern-lens" role="group" aria-label="试片">
    <img id="nb-im" alt="" draggable="false"><div id="nb-reflection"></div><button id="lo-open" title="单看这张试片" aria-label="单看这张试片">${icon('full')}</button>
   </div></div>
   <div id="nb-copy" aria-live="polite" aria-atomic="true"><h2 id="nb-face"></h2><p id="nb-body"></p></div>
   <div class="nb-advance">
    <button id="nb-prev" aria-label="上一张">${icon('left')}</button>
    <div id="nb-pins"></div>
    <button id="nb-next" aria-label="下一张">${icon('right')}</button>
    <button id="nb-run" title="自动换片">${icon('play')}<span>连放</span></button>
   </div>
  </div>
 </div>
 <div id="footage">
  <span>23∶59∶53　开工</span>
  <button id="nb-stamp" class="topaz">${icon('watch')}<span>把此刻印成票</span></button>
  <button id="end-shift" title="最后一张底片，${finish.clock}　·　收下 Astra 的回信" aria-label="听最后一张票，Astra 的纸上回信">${icon('mail')}<span>最后一张票</span><time>${finish.clock}</time>${icon('right')}</button>
 </div>
 <div id="print-display" hidden>
  <div class="tonight">
   <small id="nb-place">夜航邮局</small>
   <h2 id="nb-head">时间有了声音</h2>
   <p>年、月、日，时、分、秒。<span>十四个数，十四个音。</span></p>
  </div>
  <div id="pocket" tabindex="0" role="button" aria-label="放大票面" title="放大看票面">
   <canvas id="nb-card" width="16" height="8"></canvas>
   <div class="lo-tag">${icon('full')}</div><div id="nb-scanner" hidden><b></b><i></i></div>
  </div>
  <div class="punch-buttons">
   <button id="nb-hear" class="topaz">${icon('play')}<span>听这七秒</span></button>
   <button id="nb-png">${icon('save')}存票面<small>PNG</small></button>
   <button id="nb-wave">${icon('song')}存乐声<small>WAV</small></button>
   <button id="nb-duet" title="在纸上涂点，让鲸唱出你的回信">${icon('pen')}纸上回信${icon('right')}</button>
  </div>
  <div class="passage"><p id="nb-pass">把存下的票放回「验票」。即使改过文件名，孔眼也记得旋律。</p></div>
 </div>
 ${panel()}
 <div id="nb-prepare" role="status">把七张底片放进去</div>
 <div id="nb-curtain" hidden>松开手，读这张票</div>
 <div id="nb-alert" role="status" hidden></div>
 <input id="nb-file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" hidden>
 </div>
`;
export function bindNight(harbor){
 const d=document.createElement('dialog');d.id='nightbook';
 d.setAttribute('aria-label','这一夜 · 七张底片和一张夜航票');
 d.innerHTML=doc();document.body.append(d);
 const disc=$('basket'),face=$('nb-im'),pins=$('nb-pins'),sheet=$('nb-card'),slot=$('nb-file');
 const upper=$('night-display'),under=$('print-display'),prepare=$('nb-prepare');
 const calm=()=>harbor.v.calm,magnify=magnifier();
 let n=-1,z=0,aim=0,dirty=true,future=0,auto=false,prev=0,raf=0,finger=null;
 let packet,photos=null,instrument=null,build=null,version=0,warning=0;
 let source=null,ctx,sound=true,ticket=null,song=null,linear=0,ready=false;
 let foot=0,mode='slide',flying=null,serial=0,printing=false;
 const note=(s,ms=3760)=>{
  clearTimeout(warning);set('nb-alert',s);$('nb-alert').hidden=false;
  warning=setTimeout(()=>{$('nb-alert').hidden=true},ms)
 };
 const reply=replyDesk({stock:sheet,magnify,tell:note,title:storyName,voice});
 function voice(force=false){
  if(force&&!sound){sound=true;switchUI()}
  if(!sound)return null;
  try{
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
   return ctx
  }catch{return null}
 }
 function switchUI(){
  flip('nb-voice',sound?'music':'mute');
  button(sound?'关闭声音':'打开声音','nb-voice');
  setNode($('nb-run').querySelector('span'),auto?'停住':'连放');flip('nb-run',auto?'pause':'play');
  $('nb-run').setAttribute('aria-pressed',String(auto));
  let on=!!source;flip('nb-hear',on?'stop':'play');
  setNode($('nb-hear').querySelector('span'),on?'停止':'听这七秒');
  setNode($('nb-home').querySelector('span'),mode==='write'?'回到票面':mode==='print'?'回到放映盘':'回到信里')
 }
 function setNode(node,v){if(node.textContent!==v)node.textContent=v}
 function halt(){
  if(source){let q=source;source=null;q.onended=null;try{q.stop()}catch{};q.disconnect()}
  $('nb-scanner').hidden=true;switchUI()
 }
 function soundOn(){
  sound=!sound;
  if(!sound){halt();reply.halt();ctx?.suspend().catch(()=>{})}
  else{let c=voice();if(c)pickup(c,n>=0?n:0)}
  switchUI()
 }
 function play(){
  halt();if(!ticket||!song)return;
  if(!sound)sound=true;
  const c=voice();if(!c){note('此处打不开声音，可以把乐声另存为 WAV。');return}
  const b=c.createBuffer(2,rate*duration,rate);
  b.copyToChannel(song[0],0);b.copyToChannel(song[1],1);
  const out=c.createBufferSource();out.buffer=b;out.connect(c.destination);
  source=out;const o=linear=c.currentTime+.098;out.start(o);
  out.onended=()=>{if(out===source)halt()};switchUI()
 }
 function scan(t){
  const m=$('nb-scanner');
  const q=(t-offset)/beat,k=Math.floor(q+.011);
  if(k<0||k>=14){m.hidden=true;return}
  m.hidden=false;
  const x=piece.x+piece.dx*(calm()?k:q);
  m.style.left=100*x/piece.w+'%';
  const dot=m.querySelector('i');
  const pitch=ticket.code[k];
  dot.style.top=100*(piece.y+(9-pitch)*piece.dy)/piece.h+'%';
  if(calm()){dot.style.transform='translate(-50%,-50%)';m.querySelector('b').hidden=true}
  else{
   m.querySelector('b').hidden=false;
   dot.style.transform='translate(-50%,-50%) translateX('+ ((k-q)*piece.dx*sheet.clientWidth/piece.w).toFixed(3)+'px) scale('+(1+max(0,.8-2.8*(q-k))).toFixed(3)+')'
  }
 }
 function cancelRotation(){auto=false;switchUI()}
 function updateSlide(q,jump=false){
  if(q===n||!photos)return;
  const prior=n;n=q;
  const [stamp,title,story,alt]=watches[n];
  set('nb-index',pad(n+1));set('teller',stamp);set('nb-face',title);set('nb-body',story);
  face.src=photos[n].src;face.alt=alt;$('lantern-lens').setAttribute('aria-label',stamp+'　'+alt);
  disc.setAttribute('aria-valuenow',n+1);disc.setAttribute('aria-valuetext',stamp+'　'+title);
  for(let [i,x] of Array.from(pins.children).entries())x.setAttribute('aria-pressed',String(i===n));
  if(!jump&&prior>=0){
   const moving=(n-prior+7)%7<4?1:-1;
   if(!calm()){
    face.getAnimations().forEach(a=>a.cancel());
    face.animate([{transform:'translateY('+(moving*18)+'%)',filter:'brightness(.06)'},{transform:'translateY(0)',filter:'brightness(1.08)',offset:.72},{filter:'brightness(1)'}],{duration:328,easing:'cubic-bezier(.15,.8,.28,1)'});
    const para=$('nb-copy');para.getAnimations().forEach(a=>a.cancel());
    para.animate([{opacity:.04,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:354})
   }
   let c=voice();if(c)pickup(c,n)
  }
 }
 function change(step,hand=true){
  if(!ready||mode!=='slide')return;
  finger=null;
  d.removeAttribute('data-taken');if(hand){cancelRotation();voice()}
  aim=round(aim)+step;
  if(calm())z=aim;
  dirty=true;future=now()+7.307
 }
 function choose(i){change(wrap(i-round(aim)+3)-3)}
 function cycle(){
  auto=!auto;voice();switchUI();
  if(auto){
   if(n===6)change(1,false);
   future=now()+6.737
  }
 }
 function clock(){
  if(!d.open)return;
  const t=now(),dt=min(.11,t-prev);prev=t;
  if(ready&&mode==='slide'){
   if(auto&&t>=future&&!finger){
    if(n===6)cancelRotation();else change(1,false)
   }
   if(z!==aim&&!finger){
    if(abs(aim-z)<.00047)z=aim;
    else z+=(aim-z)*(1-exp(-dt*11.38));
    dirty=true
   }
   if(dirty){
    updateSlide(wrap(round(z)));instrument.draw(z);dirty=false
   }
  }
  if(source)scan(ctx.currentTime-linear);
  if(mode==='write')reply.tick();
  raf=requestAnimationFrame(clock)
 }
 function scene(which){
  $('nb-alert').hidden=true;
  mode=which;d.dataset.phase=mode;
  upper.hidden=$('footage').hidden=which!=='slide';
  under.hidden=which!=='print';
  $('return-display').hidden=which!=='write';
  switchUI();d.scrollTop=0;$('shift-room').scrollTop=0
 }
 function suspend(){
  finger=flying=null;d.removeAttribute('data-taken');halt();reply.halt();cancelRotation();aim=round(aim);
  if(d.open&&ctx)ctx.suspend().catch(()=>{})
 }
 function close(){
  if(!d.open)return;
  version++;serial++;suspend();magnify.close();reply.hide(true);ready=false;cancelAnimationFrame(raf);d.close();
  if(packet?.frame&&packet.active)packet.frame.focus({preventScroll:true});
  packet=null;song=null;ticket=null;sheet.width=16;sheet.height=8;
  prepare.hidden=$('nb-alert').hidden=$('nb-curtain').hidden=true;
 }
 function back(){
  if(printing){serial++;prepare.hidden=true}
  if(mode==='write'){reply.hide();scene('print');$('nb-duet').focus({preventScroll:true})}
  else if(mode==='print'){halt();scene('slide');dirty=true;$('nb-stamp').focus({preventScroll:true})}
  else close()
 }
 function storyName(){return '鲸渡 · '+signed(ticket.day)+' · '+signed(ticket.clock)}
 function answering(incoming=null){
  if(!ticket)return;
  halt();reply.halt();scene('write');reply.show(ticket,song,incoming)
 }
 async function stamp(saved=null,incoming=null){
  if(!ready||printing)return;
  const id=++serial;
  let data=saved||sealTime(Date.now());
  $('nb-alert').hidden=true;
  cancelRotation();halt();reply.halt();voice();
  printing=true;prepare.hidden=false;set('nb-prepare',saved?'正在读孔':'正在压印');
  try{
   await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
   if(!d.open||serial!==id)return;
   // The sound is taken back off the printed marks, even for a fresh print.
   const candidate=document.createElement('canvas');
   let digits=receipt(candidate,photos,data);
   const readback=parseMask(candidate);
   const code=sequence(readback);
   if(code.join('')!==digits.join(''))throw Error('register');
   song=cutDisc(code);ticket={...readback,code};
   sheet.width=candidate.width;sheet.height=candidate.height;sheet.getContext('2d').drawImage(candidate,0,0);
   candidate.height=candidate.width=1;
   set('nb-head',saved?'认出这张票了':'时间有了声音');
   set('nb-place',data.day+'　·　'+data.clock+'　东八区');
   set('nb-pass',saved?'从票面读到了十四个音。再听一遍，那一秒还在。':'以后点「验票」，选回存下的图片。即使换了文件名，孔眼也记得旋律。');
   sheet.setAttribute('aria-label',data.day+' '+data.clock+'　七张试片的夜航纪念票');
   if(incoming){
    answering(incoming);
    if(sound&&incoming.mask.some(Boolean)&&!incoming.weak.length)reply.play();
    return
   }
   scene('print');$('nb-hear').focus({preventScroll:true});
   if(!calm())$('pocket').animate([
     {opacity:0,transform:'perspective(1600px) translateY(-8%) rotateX(6deg) scale(1.047)'},
     {opacity:1,transform:'perspective(1600px) translateY(.7%) scale(.989)',offset:.65},
     {transform:'none'}],{duration:608,easing:'cubic-bezier(.18,.64,.25,1)'});
   if(sound)play();
  }catch(e){
   if(__DEBUG__)console.warn('Ticket print',e);
   if(serial===id)note('没能印好，可以在电脑浏览器里再试。')
  }finally{
   printing=false;if(serial===id)prepare.hidden=true
  }
 }
 async function verify(file){
  if(!file||printing||!ready)return;
  const v=++serial;
  try{
   const isPage=file.type==='application/pdf';
   if((!isPage&&!/^image\/(png|jpeg|webp)$/.test(file.type))||file.size>40*1024*1024)throw Error('image');
   const url=URL.createObjectURL(isPage?await pageImage(file):file);
   let im;
   try{im=await pic(url)}finally{URL.revokeObjectURL(url)}
   if(v!==serial||!d.open)return;
   let parsed,mail=null;
   try{parsed=parseMask(im)}
   catch{
    mail=readPage(im);parsed=mail.time;
   }
   await stamp(parsed,mail)
  }catch(err){
   if(v===serial&&d.open)note(err.message==='PDF'?'请放入这里生成的 A4 信纸原件，或一张整页照片。':'没看清完整的孔眼。请用整张票，或拍清回信上六个靶心。',5082)
  }
 }
 function point(e){
  let b=disc.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
  return {a:atan2(x,-y),r:hypot(x,y),x:e.clientX,y:e.clientY}
 }
 disc.onpointerdown=e=>{
  if(finger||!ready||e.button>0)return;
  e.preventDefault();disc.setPointerCapture(e.pointerId);
  const p=point(e);cancelRotation();voice();
  finger={...p,id:e.pointerId,begin:z,mark:p.a,travel:0,v:0,last:now()};
  d.toggleAttribute('data-taken',true)
 };
 disc.onpointermove=e=>{
  let q=finger;if(!q||e.pointerId!==q.id)return;
  let p=point(e);if(q.r<.115||p.r<.06)return;
  let a=atan2(sin(p.a-q.a),cos(p.a-q.a)),t=now(),velocity=-a/notch/max(t-q.last,.009);
  q.travel+=abs(a);q.a=p.a;q.last=t;
  q.v=.49*q.v+.51*velocity;
  z-=a/notch;aim=z;dirty=true
 };
 const lift=e=>{
  d.removeAttribute('data-taken');
  let q=finger;if(!q||e.pointerId!==q.id)return;
  let p=point(e);finger=null;
  if(e.type==='pointerup'&&q.travel<.059&&hypot(q.x-p.x,q.y-p.y)<14){
   if(q.r<.206)change(1);else choose(wrap(round(q.mark/notch+z)))
  }else{
   const extra=now()-q.last<.107&&e.type==='pointerup'?min(1.48,max(-1.48,q.v*.077)):0;
   aim=round(z+extra);dirty=true;
   if(calm())z=aim
  }
 };
 disc.onlostpointercapture=disc.onpointerup=disc.onpointercancel=lift;
 disc.addEventListener('wheel',e=>{
  if(!ready||e.ctrlKey||!e.deltaY)return;e.preventDefault();
  let t=now();if(t-foot>.313&&Math.abs(e.deltaY)>2){foot=t;change(Math.sign(e.deltaY))}
 },{passive:false});
 const view=$('lantern-lens');
 view.onpointerdown=e=>{if(e.button>0||e.target.closest('button'))return;view.setPointerCapture(e.pointerId);flying=[e.clientX,e.clientY,e.pointerId]};
 view.onpointerup=e=>{
  if(!flying||e.pointerId!==flying[2])return;
  const du=e.clientX-flying[0],dv=e.clientY-flying[1];
  if(abs(dv)<33)change(du>23?-1:1);
  flying=null
 };
 view.onpointercancel=()=>{flying=null};
 $('lo-open').onclick=()=>{
  if(!ready)return;
  cancelRotation();magnify.show(photos[n],watches[n][0]+'　'+watches[n][1])
 };
 $('pocket').onclick=()=>{if(ticket)magnify.show(sheet,'夜航纪念票',innerWidth<708?2.4:1)};
 $('pocket').onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();$('pocket').click()}
 };
 for(let [j,item] of watches.entries()){
  let b=document.createElement('button');b.title=item[0]+' · '+item[1];
  b.setAttribute('aria-label',b.title);b.onclick=()=>choose(j);pins.append(b)
 }
 $('nb-prev').onclick=()=>change(-1);$('nb-next').onclick=()=>change(1);
 $('nb-run').onclick=cycle;$('nb-home').onclick=back;
 $('end-shift').onclick=()=>{if(wrapped)stamp(finish,{time:finish,mask:example,weak:[]})};
 $('nb-duet').onclick=()=>answering();
 $('nb-stamp').onclick=()=>stamp();$('nb-voice').onclick=soundOn;
 $('nb-hear').onclick=()=>{if(source)halt();else play()};
 $('nb-png').onclick=async()=>{
  if(!ticket)return;
  const ver=serial,name=storyName();
  try{const blob=await asPng(sheet);if(ver===serial)saveFile(blob,name+'.png')}
  catch{note('这台设备没能存下票面。')}
 };
 $('nb-wave').onclick=()=>{if(ticket&&song)saveFile(master(song),storyName()+'.wav')};
 $('slot').onclick=()=>{if(!ready||printing)return;cancelRotation();halt();reply.halt();voice();slot.value='';slot.click()};
 slot.onchange=()=>verify(slot.files?.[0]);
 d.ondragover=e=>{
  if(!e.dataTransfer?.types?.includes('Files'))return;
  e.preventDefault();e.dataTransfer.dropEffect='copy';$('nb-curtain').hidden=false
 };
 d.ondragleave=e=>{if(!d.contains(e.relatedTarget))$('nb-curtain').hidden=true};
 d.ondrop=e=>{
  e.preventDefault();$('nb-curtain').hidden=true;
  let file=e.dataTransfer?.files?.[0];if(file)verify(file)
 };
 d.addEventListener('cancel',e=>{e.preventDefault();back()});
 d.onkeydown=e=>{
  if(!ready||e.defaultPrevented)return;
  if(mode==='write'&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
   e.preventDefault();e.stopPropagation();reply.undo();return
  }
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
  if(e.key.toLowerCase()==='m')soundOn();
  else if(e.key===' '){if(mode==='print')$('nb-hear').click();else if(mode==='write')reply.play();else cycle()}
  else if(mode!=='slide')return;
  else if(e.key==='ArrowRight'||e.key==='ArrowDown')change(1);
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')change(-1);
  else if(e.key==='End')choose(6);
  else if(e.key==='Home')choose(0);
  else if(/^[1-7]$/.test(e.key))choose(+e.key-1);
  else return;
  e.preventDefault();e.stopPropagation()
 };
 new ResizeObserver(()=>{dirty=true}).observe(disc);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&d.open)suspend()});
 async function open(parcel){
  if(d.open||!parcel.guest||!parcel.active)return;
  const v=++version;
  packet=parcel;sound=!packet.sound;
  upper.inert=true;
  auto=false;dirty=true;aim=z=0;n=-1;prev=now();finger=null;ready=false;
  d.scrollTop=0;
  d.removeAttribute('data-taken');
  prepare.hidden=false;set('nb-prepare','把七张底片放进去');scene('slide');
  d.showModal();
  try{
   if(!build)build=Promise.all(watches.map((q,i)=>pic(harbor.d['hour'+i])));
   photos=await build;
   if(v!==version)return;
   if(!instrument)instrument=carousel(disc,photos);
   updateSlide(0,true);instrument.draw(0);dirty=false;
   upper.inert=false;prepare.hidden=true;ready=true;clock()
  }catch(err){
   build=null;if(v!==version)return;prepare.hidden=true;
   note('这卷底片没有装好，请回到信里再试一次。');
   if(__DEBUG__)console.warn(err)
  }
 }
 return {open,close}
}

