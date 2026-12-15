import {$,meta,asset,heading,icon,tag,hint,borrow,bodyStart,between,lerp,quiet,audio} from './table.mjs';
import {stems,align,loadDesk,play,fold,rate,seconds,blank,span,stamps,sample} from './echoes.mjs';
import {wave} from './temper.mjs';
import {unspool,soundConfig,fit} from './restripe.mjs';

const tick=t=>tag(Math.floor(t/60))+':'+tag(Math.floor(t%60));
const ledge=[...new Array(9)].map((_,k)=>`<span>${tick(12*k)}</span>`).join('');
const pen=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 13L16.5 2.5c2-2 6.6 2.6 4.5 4.6L10.5 17.5 3 20.6Z"/><path d="M6 13l4.5 4.5M14 5l4.6 4.6M2 22h20"/></svg>`;
const cue=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v14M19 5L8 12l11 7z"/></svg>`;
const revert=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 10l6 6M3 10h11c7 0 8 5 6 10"/></svg>`;
function pictureStrip(){
 return `<div class="mix-preview">
  <button id="monitor" aria-label="放大当前画面"><img id="guide-frame" alt=""><video hidden id="monitor-film" muted playsinline preload="metadata"></video><i>${icon('wide')}</i></button>
  <div class="take-label captions"><span id="guide-cut"></span><button id="choose-film" class="link">${icon('plus')}装入正片</button></div>
  <input type="file" id="local-film" accept=".mp4,video/mp4" hidden>
 </div>`
}
function render(c,i,x,changing){
 const ratio=Math.min(2,Math.max(1,devicePixelRatio)),w=Math.round(ratio*c.clientWidth),h=Math.round(ratio*c.clientHeight);
 if(!w||!h)return;
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const g=c.getContext('2d');g.clearRect(0,0,w,h);
 let y=h*.5,a=meta.waves[i];
 g.save();g.strokeStyle=stems[i][3];g.lineWidth=1;g.globalAlpha=.43;
 g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();g.restore();
 // Integrate the stems over each output pixel. The fainter edge is peak,
 // the darker centre the average level in that time interval.
 for(let k=0;k<w;k++){
  let l=Math.floor(k*a.length/w),r=Math.ceil((k+1)*a.length/w);
  let p=0,m=0;
  for(let j=l;j<r;j++){p=Math.max(p,a[j]);m+=a[j]}
  m/=(r-l);const t=k*seconds/w,level=sample(x,t),z=h*.44/231;
  g.fillStyle=stems[i][3];
  let length=(v)=>v*z*(v>=20?1:1.1);
  g.globalAlpha=.24;g.fillRect(k,y-length(p),1,2*length(p));
  g.globalAlpha=.89;g.fillRect(k,y-length(m)*level,1,2*length(m)*level)
 }
 g.globalAlpha=1;
 if(changing||x.some(v=>v<1)){
  const pad=h*.108,C=h-2*pad;
  g.save();g.strokeStyle='#b84824';g.lineWidth=ratio*1.55;
  g.beginPath();for(let j=0;j<=span;j++)g.lineTo(j*w/span,pad+C*(1-x[j]));
  g.stroke();g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle='#cc882218';g.fill();g.restore();
 }
}
const squares=v=>Math.round(v*v/100);
export function orchestra(node,id){
 node.innerHTML=`<div class="side">
  ${heading(id,'分轨','让鲸<br>独唱一句')}
  <div class="side-text">
   <p class="copy">点「鲸声」听小鲸独唱。它唱的最后一个音，就是你的问号。再点一次，乐队回来。</p>
  </div>
  <div class="shelf" id="scope">${pictureStrip()}</div>
 </div>
 <div class="art mixing">
  <div class="deskrow captions">
   <button id="cue-head" class="icon" title="回到开头" aria-label="回到开头">${cue}</button>
   <button id="cue-play" class="btn accent">${icon('play')}播放</button>
   <div id="elapsed"><b id="counter">00:00</b><span> / 01:36</span></div>
   <i></i>
   <button class="link" id="write-level" aria-pressed="false">${pen}音量笔</button>
   <button class="icon" id="erase-level" aria-label="撤回上一笔" title="撤回上一笔" disabled>${revert}</button>
   <button class="link" id="reset-desk">${icon('loop')}复原</button>
  </div>
  <div class="tape-desk">
   <div class="ruler"><small>独听</small><div id="measure">${ledge}
    <input type="range" id="shuttle" aria-label="定位到时间" min="0" max="96" step=".25" value="0"></div>
    <small>推子</small></div>
   <div id="staves" role="group" aria-label="六路录音"></div>
   <div class="bar-line" aria-hidden="true"><div id="baton"></div></div>
  </div>
  <div id="mix-note" class="labels" aria-live="polite"></div>
  <div class="desk-end captions">
   <div class="listening">
    <button class="link" id="orchestrate">只留配乐</button>
    <button class="link" id="effects">只留环境</button>
   </div>
   <button class="link" id="mix-film" hidden>${icon('save')}存新片 <em>MP4</em></button>
   <button class="link" id="mix-wave">${icon('save')}存混音 <em>WAV</em></button>
  </div>
 </div>
 <div id="big-screen" hidden></div>`;
 const row=$('staves'),needle=$('baton'),master=$('shuttle'),monitor=$('monitor'),mov=$('monitor-film'),card=$('guide-frame');
 const playBt=$('cue-play'),gain=[],solo=[],film=$('choose-film'),print=$('mix-film'),copy=$('mix-wave'),reset=$('reset-desk');
 let ready=null,pos=0,listen=null,pulse=0,waiting=false,remember=0,rev=0,busy=false,dragging=false,resume=false,ink=false;
 let voices=[],shape=stems.map(blank),h=stems.map(()=>100),alone=-1,old=[],last=-1,expanded=false,files=null,fileurl=null,canMux=false;
 let ctl=null,stills=true,reseat=0,retry=false;
 const urls=meta.frames.map(k=>asset('thumb'+k.serial));
 const cache=new Set();
 function strip(){
  const choice=meta.frames.findIndex(m=>m.end>pos*24),j=choice<0?meta.frames.length-1:choice;
  if(last!==j){
   last=j;
   const f=meta.frames[j],src=asset('frame'+f.serial);
   card.src=src;card.alt='第 '+tag(j+1)+' 镜 · '+f.title;
   $('guide-cut').innerHTML=`<em>${tag(j+1)}</em> ${f.title}`;
  }
  if(files){
   if(!listen){
    if(Math.abs(mov.currentTime-pos)>.024)mov.currentTime=pos
   }else if(!mov.seeking){
    let gap=mov.currentTime-pos;
    if(Math.abs(gap)>.14){mov.currentTime=pos;mov.playbackRate=1}
    else mov.playbackRate=Math.abs(gap)<.018?1:between(1-.67*gap,.932,1.068)
   }
  }
  needle.style.left=100*pos/seconds+'%';$('counter').textContent=tick(pos);
  if(!dragging)master.value=String(pos);
  master.setAttribute('aria-valuetext',tick(pos));
 }
 function levels(){return h.map((v,i)=>alone<0||alone===i?v*v*.0001:0)}
 function note(){
  let message=ink?'按住波形画音量，上沿最响，下沿静音。刻度尺仍可拖动。':alone<0?'点波形定位，拉动推子调整音量。音量笔可以画出渐强和渐弱。':stems[alone][1]+'。再点「'+stems[alone][0]+'」回到合奏。';
  if(files&&!canMux)message='已装片。此浏览器可试听和保存 WAV，另存影片需要 AAC 编码支持。';
  $('mix-note').textContent=message;
  $('write-level').setAttribute('aria-pressed',String(ink));
  $('erase-level').disabled=!old.length;
  row.classList.toggle('edit-level',ink);
 }
 function volume(){
  let v=levels();
  for(let i=0;i<6;i++){
   let percent=squares(h[i])+'%',b=solo[i],s=gain[i];
   b.setAttribute('aria-pressed',String(alone===i));
   b.parentElement.classList.toggle('down',alone!==-1&&alone!==i);
   s.value=h[i];s.style.setProperty('--g',h[i]*100/120+'%');
   s.setAttribute('aria-valuetext',percent);
   s.parentElement.lastElementChild.textContent=percent;
   s.parentElement.parentElement.style.setProperty('--mixed',h[i]===0?.13:Math.min(1,.483+v[i]*.535));
  }
  listen?.faders(v);note()
 }
 function paint(i=-1){for(let k=0;k<6;k++)if(k===i||i<0)render(voices[k],k,shape[k],ink)}
 function transport(){
  playBt.innerHTML=waiting?icon('sound')+'载入':listen?icon('pause')+'暂停':icon(pos>=seconds?'loop':'play')+(pos>=seconds?'重播':'播放');
  playBt.setAttribute('aria-pressed',String(Boolean(listen)));
 }
 function stop(end=false){
  rev++;waiting=false;cancelAnimationFrame(pulse);
  if(listen){pos=listen.at();listen.stop();listen=null}
  if(end)pos=seconds;
  if(files)mov.pause();
  transport();strip()
 }
 function meter(){
  if(!listen)return;
  if(!bodyStart(id)){stop();return}
  pos=listen.at();
  if(pos>=seconds){stop(true);return}
  strip();pulse=requestAnimationFrame(meter)
 }
 function assure(){
  clearTimeout(remember);
  if(!ready){
   ready=loadDesk().catch(e=>{ready=null;throw e})
  }
  return ready
 }
 async function start(){
  if(listen||waiting||!bodyStart(id))return;
  let ctx=audio();if(!ctx){hint('这个浏览器不能分轨播放。可以试试存为 WAV。');return}
  if(pos>seconds-.06)pos=0;
  const so=++rev;
  waiting=true;transport();
  if(files){
   mov.muted=true;mov.currentTime=pos;
   mov.play().catch(()=>{});
  }
  try{
   const reel=await assure();
   if(so!==rev||!bodyStart(id))return;
   if(ctx.state==='suspended')await ctx.resume();
   if(so!==rev||!bodyStart(id))return;
   if(files){
    mov.currentTime=pos;mov.playbackRate=1;
    if(mov.paused)mov.play().catch(()=>{hint('画面暂时不能播放。')})
   }
   waiting=false;listen=play(ctx,reel,pos,levels(),shape);
   transport();meter()
  }catch{
   if(so===rev){stop();hint('当前浏览器没能同时装下六轨录音，请在电脑上重试。')}
  }
 }
 function toggle(){listen||waiting?stop():start()}
 function seek(n,run){
  stop();pos=between(n,0,seconds);strip();transport();
  if(run&&pos<seconds)start()
 }
 function hush(i){
  let reset=alone===i;
  alone=reset?-1:i;
  volume();
  if(!reset){
   const t=stems[i][2];
   seek(t,false);start()
  }
 }
 function cancel(){stop();if(ctl)ctl.abort();resume=false;dragging=false}
 function changeMode(k){
  ink=!!k;note();paint()
 }
 function snapshot(i){
  if(old.length>=36)old.shift();
  old.push([i,shape[i].slice()]);note()
 }
 function changed(i){
  paint(i);listen?.curve(i,shape[i]);
 }
 function leftAt(el,e){
  const r=el.getBoundingClientRect();
  return between((e.clientX-r.left)/r.width)
 }
 function beginDrag(){dragging=true;resume=!!listen||waiting;stop()}
 function scrub(t){pos=t;strip();transport()}
 function complete(){dragging=false;strip();if(resume&&pos<seconds&&bodyStart(id))start();resume=false}
 function fillCurve(i,cv){
  let ptr=null,prev=0,len=0,pencil=null;
  function stroke(e){
   let u=leftAt(cv,e);
   if(pencil){
    const r=cv.getBoundingClientRect();
    let s=Math.round(u*span),target=between(1-((e.clientY-r.top)/r.height-.108)/.784);
    if(!len){prev=s;len=1}
    const base=shape[i][prev];
    for(let j=Math.min(prev,s);j<=Math.max(prev,s);j++)shape[i][j]=prev===s?target:lerp(base,target,(j-prev)/(s-prev));
    prev=s;changed(i)
   }else scrub(u*seconds)
  }
  function done(e){
   if(e.pointerId!==ptr)return;
   ptr=null;
   if(!pencil)complete();else note();
  }
  cv.onpointerdown=e=>{
   if(ptr!==null||e.button!==0)return;
   pencil=ink;
   ptr=e.pointerId;cv.setPointerCapture(ptr);len=0;
   if(pencil)snapshot(i);else beginDrag();
   stroke(e)
  };
  cv.onpointermove=e=>{if(e.pointerId===ptr)stroke(e)};
  cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=done;
 }
 for(let [i,[name,label]] of stems.entries()){
  let sheet=document.createElement('div');sheet.className='staff';sheet.style.setProperty('--sound',stems[i][3]);
  sheet.innerHTML=`<button class="isolate" title="单听${label}" aria-label="单听${name}"><em>${tag(i+1)}</em><b>${name}</b></button>
   <canvas aria-label="${name}的响度变化"></canvas>
   <div class="trim"><input type="range" min="0" max="120" value="100" step="1" aria-label="${name}的音量"><i class="mono">100%</i></div>`;
  const b=sheet.querySelector('button'),c=sheet.querySelector('canvas'),s=sheet.querySelector('input');
  b.onclick=()=>hush(i);
  s.oninput=()=>{
   if(alone>=0&&alone!==i)alone=-1;
   h[i]=+s.value;volume()
  };
  s.ondblclick=()=>{h[i]=100;volume()};
  solo.push(b);gain.push(s);voices.push(c);row.append(sheet);
  fillCurve(i,c)
 }
 playBt.onclick=toggle;
 $('cue-head').onclick=()=>seek(0,listen||waiting);
 $('write-level').onclick=()=>changeMode(!ink);
 $('erase-level').onclick=()=>{
  if(!old.length)return;
  let [i,x]=old.pop();shape[i]=x;changed(i);note()
 };
 reset.onclick=()=>{
  alone=-1;h.fill(100);shape=stems.map(blank);old.length=0;
  for(let i=0;i<6;i++)listen?.curve(i,shape[i]);
  volume();changeMode(false)
 };
 function group(music){
  alone=-1;h=h.map((_,i)=>(i<2)===music?100:0);volume()
 }
 $('orchestrate').onclick=()=>group(true);$('effects').onclick=()=>group(false);
 master.onpointerdown=beginDrag;
 master.oninput=()=>{
  if(!dragging){seek(+master.value,listen||waiting);return}
  scrub(+master.value)
 };
 master.onpointerup=master.onpointercancel=master.onlostpointercapture=()=>{if(dragging)complete()};
 function enlarge(){
  expanded=!expanded;
  document.body.classList.toggle('viewing-mix',expanded);
  node.classList.toggle('monitor-up',expanded);
  monitor.querySelector('i').innerHTML=icon(expanded?'shrink':'wide');
  monitor.setAttribute('aria-label',expanded?'还原播放器':'放大当前画面');
  $('big-screen').hidden=!expanded;
  monitor.focus({preventScroll:true})
 }
 monitor.onclick=enlarge;$('big-screen').onclick=enlarge;
 function unload(){
  if(!files)return;
  stop();files=null;
  URL.revokeObjectURL(fileurl);fileurl=null;
  mov.removeAttribute('src');mov.load();
  card.hidden=false;mov.hidden=true;film.innerHTML=icon('plus')+'装入正片';print.hidden=true;
  note()
 }
 film.onclick=()=>{
  if(files){unload();return}
  stop();$('local-film').value='';
  $('local-film').click()
 };
 film.title='选择和主作放在一起的 Whale-Film.mp4，离线试配声音';
 $('local-film').onchange=async e=>{
  const file=e.target.files?.[0];if(!file)return;
  film.disabled=true;
  try{
   const clip=await unspool(file);canMux=!!(await soundConfig());
   if(!bodyStart(id))return;
   fileurl=URL.createObjectURL(file);
   mov.src=fileurl;mov.muted=true;
   await new Promise((ok,bad)=>{
    const q=setTimeout(()=>bad(Error('no stream')),7600);
    mov.onloadedmetadata=()=>{clearTimeout(q);ok()};
    mov.onerror=()=>{clearTimeout(q);bad(Error('no codec'))}
   });
   if(Math.abs(mov.duration-96)>.09||mov.videoWidth!==2048||mov.videoHeight!==928)throw Error('Wrong film');
   files=clip;mov.currentTime=pos;
   mov.hidden=false;card.hidden=true;
   film.innerHTML=icon('close')+'取下正片';
   print.hidden=!canMux;
   note();strip();
   if(bodyStart(id))hint(canMux?'影片已就位。存新片时，只换声音，保留全部原画。':'影片已就位，混音可以另存为 WAV。')
  }catch{
   if(fileurl)URL.revokeObjectURL(fileurl);fileurl=null;mov.removeAttribute('src');
   hint('请选择随作品附上的 Whale-Film.mp4 原片。')
  }finally{film.disabled=false}
 };
 function lock(v){
  busy=v;
  film.disabled=copy.disabled=reset.disabled=print.disabled=v;
  for(let el of node.querySelectorAll('.staff button,.trim input,#orchestrate,#effects,#write-level'))el.disabled=v;
  row.classList.toggle('baking',v);
  $('erase-level').disabled=v||!old.length
 }
 async function save(motion){
  if(busy)return;
  const v=levels(),clip=files,lines=shape.map(x=>x.slice());
  if(!v.some(k=>k)){hint('推子全关着。请留下一层声音。');return}
  stop();
  const op=motion?print:copy,html=op.innerHTML;
  ctl=new AbortController;
  let signal=ctl.signal;
  try{
   lock(true);
   op.innerHTML=icon('gain')+(motion?'配片中':'混音中');
   const reels=await assure();if(signal.aborted)return;
   const mixed=fold(reels,v,lines);
   const payload=motion?await fit(clip,mixed,rate,signal):wave(...mixed,rate);
   if(signal.aborted||!bodyStart(id))return;
   const suffix=alone>=0?stems[alone][0]:'新混音';
   borrow(payload,'鲸渡-'+suffix+(motion?'.mp4':'.wav'))
  }catch(err){
   if(!signal.aborted)hint(err.message==='Silence'?'没有留下声音，请检查音量笔和推子。':motion?'没能装配新片。可以试试存为 WAV。':'没能存下混音，建议在电脑上重试。')
  }finally{
   op.innerHTML=html;lock(false);ctl=null
  }
 }
 copy.onclick=()=>save(false);print.onclick=()=>save(true);
 const ro=new ResizeObserver(()=>{if(bodyStart(id))paint()});
 ro.observe(row);
 volume();transport();
 return {
  show(){clearTimeout(remember);strip();paint()},
  hide(){
   cancel();if(expanded)enlarge();
   remember=setTimeout(()=>{if(!bodyStart(id))ready=null},37016)
  },
  suspend:cancel,
  wake:()=>{if(bodyStart(id)){strip();paint()}},
  key:e=>{
   if(expanded&&e.key==='Escape'){enlarge();return true}
   if(e.code==='Space'&&(!e.target.closest('button')||expanded)){toggle();return true}
   if(e.key==='Escape'&&ink){changeMode(false);return true}
   if(e.key==='Escape'&&(listen||waiting)){stop();return true}
   return false
  },
  get time(){return pos},get status(){return Boolean(listen)},get loaded(){return Boolean(files)},
  get marks(){return ready?.then(a=>a.map(b=>[b.record.length,b.lag,b.confidence]))},
  get curves(){return shape},get level(){return levels()},
 }
}
