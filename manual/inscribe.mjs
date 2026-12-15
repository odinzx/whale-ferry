import {$,meta,asset,tag,icon,heading,hint,borrow,bodyStart,quiet,audio,between,lerp} from './table.mjs';
import {inks,W,H,tips,brushAt,compile,strokeNames,outline,letter} from './fibres.mjs';
import {record,plates,shoot} from './wells.mjs';
import {writer} from './lacquer.mjs';

const returnNib=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 10l6 6M3 10h11c7 0 8 5 6 10"/></svg>`;
const dismiss=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 7.1h19M7 7V3.5h10V7M5 7l1.36 13h11.28L19 7M10.2 10.7v6M13.8 10.7v6"/></svg>`;
const inkmark=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14l9-9c2.5-3 4.5-3 6.5-.5S21 8 18 11l-8 9-8 2zM4 14l6 6M12 6l5.8 5.4M3 19l2 2"/></svg>`;
function studio(cv,sheet,state,t,grab=false){
 const g=cv.getContext('2d',{willReadFrequently:cv.width===1080});
 sheet.paint(g,state,t,grab)
}
function ribbon(cv,s){
 let width=Math.round(cv.clientWidth*2);if(!width)return;
 cv.width=width;cv.height=100;
 const g=cv.getContext('2d');
 g.translate(.5,.5);
 g.lineWidth=2;
 g.strokeStyle='#5b614d79';g.beginPath();g.moveTo(0,82);g.lineTo(width,82);g.stroke();
 for(let i=0;i<=80;i++){
  const x=width*i/80;
  g.lineWidth=1;
  g.beginPath();g.moveTo(x,82);g.lineTo(x,i%5?88:95);g.stroke()
 }
 for(let {a,ink} of s.rows){
  let first=a[0].t*width/s.length;
  const colour=s.copper?'#134b4a':inks[ink][1];
  g.strokeStyle=colour;g.fillStyle=colour+'4d';g.lineWidth=1.76;g.beginPath();g.moveTo(first,82);
  for(let p of a)g.lineTo(p.t*width/s.length,Math.max(6,82-p.r*2.76));
  g.lineTo(a.at(-1).t*width/s.length,82);g.closePath();g.fill();g.stroke();
 }
}
function gifOutput(plate,s,job,stage){
 return new Promise((resolve,reject)=>{
  const c=document.createElement('canvas');c.width=1080;c.height=Math.round(c.width*H/W);
  let g=c.getContext('2d',{willReadFrequently:true}),image=()=>g.getImageData(0,0,c.width,c.height).data;
  let n=Math.ceil(s.length*20),k=0,press;
  function run(){
   try{
    if(job.aborted)return resolve(null);
    if(!press){plate.paint(g,s,s.length);press=writer(c.width,c.height,image())}
    let start=performance.now();
    do{
     plate.paint(g,s,k*.05);
     press.push(image(),k===0?27:k===n?192:5);
     k++;
    }while(k<=n&&performance.now()-start<19);
    if(k>n)resolve(press.blob());
    else{stage(Math.round(k/(n+1)*100));setTimeout(run,1)}
   }catch(e){reject(e)}
  }
  setTimeout(run,12)
 })
}

export function inscribe(node,id){
 node.innerHTML=`<div class="side">
  ${heading(id,'写早','提笔时<br>寄出一个音')}
  <div class="side-text">
   <p class="copy">「早」字刚好六笔。每写完一笔，左下角就多一位邮编。</p>
   <p class="copy">也借你一张空白的，写给你想叫醒的人。</p>
  </div>
  <div class="shelf order-ink">
   <button class="btn accent" id="write-card" disabled>${inkmark}我来写</button>
   <div class="brush-chooser" role="group" aria-label="挑墨色" hidden></div>
   <p class="labels" id="ink-tip">按住笔压曲线，慢放每一笔。</p>
  </div>
 </div>
 <div class="art scriptorium">
  <div class="captions engraving">
   <div class="mode-stroke">
    <span id="stamp-line">第十九镜</span>
    <em id="stamp-moment" class="roman">01:29.25</em>
   </div>
   <button class="link" id="back-one" hidden>${returnNib}撤笔</button>
   <button class="link" id="wipe" hidden>${dismiss}清纸</button>
   <button class="link" id="print-card" disabled>${icon('save')}存图片 <em>PNG</em></button>
   <button class="link" id="print-motion" disabled>${icon('save')}存动图 <em>GIF</em></button>
   <button class="link" id="print-sound" title="保存带笔声与音乐的短片" hidden>${icon('save')}有声片 <em>MP4</em></button>
  </div>
  <div class="desk-paper" id="vellum">
   <canvas id="rice" aria-label="电影的原信纸" width="1680" height="917"></canvas>
   <div id="margin" hidden><span id="ghost">从这里落笔</span></div>
   <div id="brush-progress" hidden>正在晾干</div>
  </div>
  <div class="chronicle">
   <button class="btn" id="quill-start" disabled>${icon('play')}重写</button>
   <div id="effort">
    <canvas aria-hidden="true" id="pressure"></canvas>
    <input type="range" id="brush-time" min="0" max="1" step=".001" value="1" aria-label="重放笔迹">
    <i id="quill"></i>
   </div>
   <span id="stroke-num"></span>
   <button id="quill-voice" aria-pressed="true" class="icon" aria-label="关闭笔声" title="关闭笔声">${icon('sound')}</button>
  </div>
 </div>`;
 const quill=$('quill'),line=$('effort'),graph=$('pressure'),bar=$('brush-time'),begin=$('quill-start');
 const board=$('rice'),field=$('margin'),inkButton=$('write-card'),colours=node.querySelector('.brush-chooser');
 const png=$('print-card'),gif=$('print-motion'),back=$('back-one'),wipe=$('wipe');
 let sheet=null,hand=false,active=null,changing=0,loop=0,start=0,moving=false,drying=null;
 let paper=outline,t=outline.length,history=[],ink=0,activeId=null,finished=0,running=0,scrap=null,stage=false,count=0;
 const bell=record(),speak=$('quill-voice'),film=$('print-sound');
 let song=!!(window.AudioContext||window.webkitAudioContext),setup=null;
 function mute(){
  speak.setAttribute('aria-pressed',String(song));
  speak.setAttribute('aria-label',speak.title=song?'关闭笔声':'打开笔声');
  if(!song)bell.hush()
 }
 mute();speak.onclick=()=>{
  song=!song;if(song&&!bell.init())song=false;
  mute();
  if(song&&moving){bell.begin(paper,t);start=performance.now()-1000*t}
 };
 plates().then(c=>{if(c){setup=c;film.hidden=false;refresh()}}).catch(()=>{});
 function refresh(){
  const writing=hand&&!moving&&!stage,free=Boolean(sheet&&!drying),empty=!paper.rows.length;
  field.hidden=!writing||!free;
  $('ghost').hidden=history.length>0;
  $('vellum').classList.toggle('blank',writing&&!history.length);
  $('stamp-line').textContent=hand?'你的信笺':'第十九镜';$('stamp-moment').hidden=hand;
  colours.hidden=!hand;back.hidden=wipe.hidden=!hand;
  back.disabled=(!history.length&&!scrap)||!free;wipe.disabled=(!history.length&&!scrap)||!free;
  wipe.innerHTML=scrap?returnNib+'还原':dismiss+'清纸';
  back.innerHTML=scrap?returnNib+'撤销清纸':returnNib+'撤笔';
  if(scrap)wipe.hidden=true;
  begin.disabled=png.disabled=gif.disabled=film.disabled=empty||!free;
  inkButton.disabled=!free;
  inkButton.innerHTML=hand?icon('loop')+'看原信':inkmark+(history.length?'接着写':'我来写');
  begin.innerHTML=moving?icon('pause')+'暂停':icon('play')+(t>0&&t<paper.length-.001?'接着看':'重放');
  bar.disabled=empty||!free;
  $('ink-tip').textContent=hand?'在虚线里写。收笔越高，音就越高。':'拖动笔压曲线，慢看每一笔。';
  for(let [j,b] of Array.from(colours.children).entries()){
   b.disabled=!free;b.setAttribute('aria-pressed',String(j===ink))
  }
 }
 function draw(grab=false){
  if(!sheet||!bodyStart(id))return;
  studio(board,sheet,paper,t,grab);
  let frac=between(t/paper.length);
  if(!grab)bar.value=String(frac);
  quill.style.left=frac*100+'%';
  const m=brushAt(paper,t);
  let n=paper.rows.filter(r=>r.a[0].t<=t).length;
  $('stroke-num').textContent=paper.rows.length?m&&!hand?tag(m.index+1)+'　'+strokeNames[m.index]:tag(n)+' / '+tag(paper.rows.length):'落笔';
  $('stamp-moment').textContent='01:'+(29.25+t).toFixed(2);
  bar.setAttribute('aria-valuetext','第 '+n+' 笔，'+t.toFixed(2)+' 秒');
 }
 function idle(end=false){
  if(!end)bell.hush();cancelAnimationFrame(loop);moving=false;refresh()
 }
 function beat(now){
  if(!moving||!bodyStart(id)){idle();return}
  t=Math.min(paper.length,(now-start)*.001);
  draw();
  if(t<paper.length)loop=requestAnimationFrame(beat);
  else{stage=false;idle(true)}
 }
 function perform(){
  if(!sheet||drying||!paper.rows.length)return;
  if(moving){idle();return}
  if(t>=paper.length-.001)t=0;
  if(song)bell.begin(paper,t);
  start=performance.now()-1000*t;
  moving=true;stage=true;refresh();draw();loop=requestAnimationFrame(beat)
 }
 begin.onclick=perform;
 bar.oninput=()=>{stage=+bar.value<.999;t=+bar.value*paper.length;idle();draw()};
 function last(){
  idle();
  paper=hand?compile(history):outline;
  t=paper.length;stage=false;count=history.reduce((n,a)=>n+a.points.length,0);
  refresh();ribbon(graph,paper);
  draw(hand&&history.length===0)
 }
 function resetTip(){
  if(activeId==null)return;
  activeId=null;cancelAnimationFrame(changing);changing=0;
  finished=performance.now();
  active=null;last();if(song&&paper.rows.length&&bodyStart(id))bell.touch(paper)
 }
 function activate(x){
  resetTip();hand=x;last()
 }
 inkButton.onclick=()=>activate(!hand);
 function nib(e){
  if(!active||!hand)return;
  let b=board.getBoundingClientRect(),x=between((e.clientX-b.left)/b.width*W,91,1772),y=between((e.clientY-b.top)/b.height*H,274,1066);
  if(y<526)x=Math.min(x,1597);
  const pen=e.pointerType==='pen'&&e.pressure>0;
  const r=pen?8+Math.sqrt(e.pressure)*28:e.pointerType==='touch'?23:19;
  let prev=active.points.at(-1);
  if(prev&&Math.hypot(prev.x-x,prev.y-y)<2.4)return;
  if(count>=5200)return;
  active.points.push({x,y,t:e.timeStamp,pen,r});count++;
  if(changing)return;
  changing=requestAnimationFrame(()=>{
   changing=0;
   if(activeId===null)return;
   paper=compile(history);t=paper.length;
   draw(true)
  })
 }
 field.onpointerdown=e=>{
  if(activeId!==null||e.button!==0||!hand)return;
  if(history.length>=96||count>=5100){hint('信纸写满了。可以存下这张，再清纸。');return}
  if(e.clientY<board.getBoundingClientRect().top+board.clientHeight*.401&&e.clientX>board.getBoundingClientRect().left+board.clientWidth*.666)return;
  e.preventDefault();
  active={ink,wait:history.length?(performance.now()-finished)*.001:.212,points:[]};
  activeId=e.pointerId;field.setPointerCapture(activeId);
  if(song)audio();scrap=null;history.push(active);$('ghost').hidden=true;
  nib(e)
 };
 field.onpointermove=e=>{
  if(e.pointerId!==activeId)return;
  let co=e.getCoalescedEvents?.();
  if(co?.length)for(let q of co)nib(q);else nib(e)
 };
 field.onpointerup=field.onpointercancel=field.onlostpointercapture=e=>{
  if(e.pointerId===activeId){if(e.type==='pointerup')nib(e);resetTip()}
 };
 for(let [i,[title,c]] of inks.entries()){
  let b=document.createElement('button');b.type='button';
  b.innerHTML='<i></i>'+title;b.style.setProperty('--inkstone',c);
  b.onclick=()=>{
   ink=i;if(stage){stage=false;t=paper.length;idle();draw()}refresh()
  };
  colours.append(b)
 }
 back.onclick=()=>{resetTip();if(scrap){history=scrap;scrap=null}else history.pop();last()};
 wipe.onclick=()=>{resetTip();if(!history.length)return;scrap=history;history=[];last()};
 const caption=()=>hand?'鲸渡-我的手书':'鲸渡-早';
 png.onclick=()=>{
  if(drying||!sheet||!paper.rows.length)return;
  const c=document.createElement('canvas'),title=caption()+'.png';
  c.width=W;c.height=H;studio(c,sheet,paper,paper.length);
  c.toBlob(b=>b?borrow(b,title):hint('请再试一次。'))
 };
 film.onclick=()=>print(true);gif.onclick=()=>print(false);
 async function print(movie){
  if(drying||!sheet||!paper.rows.length)return;
  idle();drying=new AbortController();
  let progress=$('brush-progress');progress.hidden=false;
  const name=caption()+(movie?'.mp4':'.gif');
  const job=drying;
  refresh();const notify=n=>{progress.textContent='正在晾干　'+n+'%'};
  notify(0);
  try{
   const out=movie?await shoot(setup,sheet,paper,job.signal,notify):await gifOutput(sheet,paper,job.signal,notify);
   if(out&&bodyStart(id)&&!job.signal.aborted)borrow(out,name)
  }catch{if(!job.signal.aborted)hint(movie?'这次制片没能完成。可以另存动图。':'没能制成动图，可以另存图片。')}
  finally{drying=null;progress.hidden=true;refresh()}
 };
 async function init(){
  try{sheet=await letter();last()}catch{hint('这张信纸没有取到。请重新打开手册。')}
 }
 const ro=new ResizeObserver(()=>{if(bodyStart(id))ribbon(graph,paper)});
 ro.observe(line);
 function stop(){
  resetTip();idle();drying?.abort()
 }
 refresh();init();
 return {show(){refresh();ribbon(graph,paper);draw(hand&&!history.length)},wake(){refresh();draw(hand&&!history.length)},suspend:stop,hide:stop,
  key:e=>{
   if(e.key==='Escape'&&drying){drying.abort();return true}
   if(hand&&e.key==='Escape'&&stage){last();return true}
   if(e.code==='Space'&&!e.target.closest('button')){perform();return true}
   return false
  },
  get history(){return history},get sample(){return paper},get seconds(){return t}
 }
}
