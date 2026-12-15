import {$,between,tag,icon,raw,meta,heading,asset,picture,hint,bodyStart,quiet,borrow,audio} from './table.mjs';
import {displayCard} from './thumb.mjs';
export function turns(node,id){
 node.innerHTML=`<div class="side">
  ${heading(id,'手翻','让鲸游出<br>这本书')}
  <div class="side-text">
   <p class="copy">让拇指当一回放映机。把一张纸裁成二十四张小票，右边叠齐，从第一张开始翻。</p>
   <p class="copy">捻到最后，看看太阳里有什么。</p>
  </div>
  <div class="shelf">
   <button id="save-paper" class="btn accent">${icon('save')}取走手翻书</button>
   <p class="labels">A4 单面 · PDF · 1 页</p>
  </div>
 </div>
 <section class="art pocket" aria-label="口袋手翻书">
  <div class="captions"><span>口袋手翻书 <em> 63 × 32 mm</em></span><button id="leaf-speaker" class="icon" aria-label="打开纸声" aria-pressed="false">${icon('sound')}</button></div>
  <div id="open-palm">
   <canvas id="ticket" width="2265" height="1218" aria-label="24 张鲸渡小票，拖动试翻"></canvas>
   <span class="loading" id="boxload">正在叠好小票</span>
  </div>
  <div class="riffle">
   <button class="btn" id="thumb-button" disabled>${icon('play')}试翻</button>
   <div class="tear"><input type="range" id="paper-position" aria-label="页码" step="1" value="1" min="1" max="24"></div>
   <span class="leaf-no"><b id="pagenum">01</b> / 24</span>
   <button id="slower" class="icon" aria-label="慢一点" title="慢一点">${icon('minus')}</button>
   <button id="faster" class="icon" aria-label="快一点" title="快一点">${icon('plus')}</button>
  </div>
  <div class="labels" id="leaf-hint">按住小票左右拖动，也可以逐格翻看。</div>
 </section>`;
 const imgs=[],c=$('ticket'),track=$('paper-position'),button=$('thumb-button');
 let n=0,playing=false,ticking=false,request=0,now=0,ready=false,active=false,speaker=false,tempo=1;
 const speeds=[4,7,12],sound=$('leaf-speaker');
 const repaint=(f=0,r=0)=>displayCard(c,imgs,n,quiet.matches?0:f,quiet.matches?0:r);
 function chirp(){
  if(!speaker)return;
  const a=audio();if(!a)return;
  const t=a.currentTime,l=Math.floor(a.sampleRate*.047);
  const b=a.createBuffer(1,l,a.sampleRate),u=b.getChannelData(0);
  let q=0;
  for(let j=0;j<l;j++){
   let s=j/l;
   q=q*.671+(Math.random()-.5)*.45;
   u[j]=q*Math.exp(-6.28*s)*Math.min(1,s*38)*.737;
  }
  let source=a.createBufferSource(),filter=a.createBiquadFilter();
  filter.type='bandpass';filter.frequency.value=1660+365*Math.sin(n*5.43);filter.Q.value=.8;
  source.buffer=b;source.connect(filter);filter.connect(a.destination);source.start()
 }
 function choose(k,noise=true){
  k=Math.round(between(k,0,23));
  if(n!==k&&noise)chirp();n=k;
  track.value=n+1;track.setAttribute('aria-valuetext','第 '+(n+1)+' 张');
  document.getElementById('pagenum').textContent=tag(n+1);
  track.parentElement.style.setProperty('--pull',n/23*100+'%');
  repaint()
 }
 function halt(){
  playing=false;cancelAnimationFrame(request);
  button.innerHTML=n===23?icon('loop')+'重翻':icon('play')+'试翻';
  repaint()
 }
 function tick(t){
  if(!playing||!active)return;
  let u=Math.max(0,(t-now)*speeds[tempo]/1000),i=Math.floor(u);
  if(i>=23){choose(23);halt();return}
  if(i!==n)choose(i);
  let f=u-i;
  repaint(f**2*.85,.055*Math.exp(-f*4)*Math.sin(f*13.5));
  request=requestAnimationFrame(tick)
 }
 function play(){
  if(!ready)return;
  if(playing){halt();return}
  if(n===23)choose(0,false);
  now=performance.now()-1000*n/speeds[tempo];
  playing=true;button.innerHTML=icon('pause')+'停住';
  request=requestAnimationFrame(tick)
 }
 function adjust(d){
  tempo=between(tempo+d,0,2);
  if(playing)now=performance.now()-n*1000/speeds[tempo];
  $('slower').disabled=tempo===0;$('faster').disabled=tempo===2;
  $('leaf-hint').textContent=(`每秒 ${speeds[tempo]} 张　·　按住小票左右拖动，逐格翻看。`)
 }
 $('slower').onclick=()=>adjust(-1);$('faster').onclick=()=>adjust(1);
 $('save-paper').onclick=()=>borrow(asset('filmstrip'),'鲸渡 · 口袋手翻书.pdf');
 track.oninput=()=>{const k=+track.value-1;halt();choose(k);halt()};
 button.onclick=play;
 sound.hidden=!(window.AudioContext||window.webkitAudioContext);
 sound.onclick=()=>{
  speaker=!speaker;
  sound.setAttribute('aria-pressed',String(speaker));
  sound.setAttribute('aria-label',speaker?'关掉纸声':'打开纸声');
  if(speaker){audio();chirp()}
 };
 let grab=null;
 c.onpointerdown=e=>{
  if(!ready||grab!=null||e.button!==0)return;
  halt();c.setPointerCapture(e.pointerId);grab={id:e.pointerId,x:e.clientX,i:n,moved:false};
  repaint(.42)
 };
 c.onpointermove=e=>{
  if(grab?.id!==e.pointerId)return;
  let t=(grab.x-e.clientX)/c.clientWidth;
  if(Math.abs(t)>.009)grab.moved=true;
  const q=grab.i+t*28.33;
  choose(q);repaint(.22+.615*(q-Math.floor(q)))
 };
 c.onpointerup=e=>{
  if(grab?.id!==e.pointerId)return;
  if(!grab.moved)choose(n<23?n+1:0);
  grab=null;halt()
 };
 c.onpointercancel=c.onlostpointercapture=e=>{if(grab?.id===e.pointerId){grab=null;halt()}};
 adjust(0);
 Promise.all(meta.book.sheets.map(async(_,i)=>{
  imgs[i]=await picture('fold'+i);
  if(imgs[i].width!==1260||imgs[i].height!==640)throw Error('Unexpected paper size');
  if(i===0){repaint();$('boxload').hidden=true}
 })).then(()=>{ready=true;choose(0,false);button.disabled=false}).catch(()=>{$('boxload').hidden=false;$('boxload').textContent='可直接取走 PDF，在本机查看。'});
 return {show(){active=true;repaint()},hide(){active=false;halt()},suspend:halt,key(e){
  if(e.code==='Space'&&!e.target.closest('button')){play();return true}
 }}
}
