import {$,tag,meta,icon,heading,picture,asset,between,quiet} from './table.mjs';
import {rostrum} from './rostrum.mjs';
const words=[
 '笔刚搁下，纸上还印着「我去睡了」。摄像机向后退，最后那个句号却先离开了纸。',
 '开工时是 23:59:53。让表针先走完这七秒，整部片子都在替这七秒留时间。',
 '鲸的眼睛很小。一圈铜、一颗深色玻璃珠，再添一点倒影，就够它从黑暗里看过来。',
 '鲸背城只有两个邮差。一个把信举高，另一个提灯照着它。小得看不清的地方，也让他们认真上班。',
 '一台车头，四节车厢。给每节车厢找到铁轨上的切线，拐弯时，最后一节才不会抄近路。',
 '檐铃、风车、屋顶各有自己的节奏。抬头的这几秒，整座城从镜头上方走过。',
 '铜管借了鲸的肺。先让光在喇叭口里亮起，再让笛声把画面推向远处。',
 '在第八个镜头，才第一次看清整头鲸。灯从窗口照出来。把夜色推开，线稿里还藏着一队纸鱼。',
 '鲸翻过身去。那一小群纸鱼就借着它掀起的风，替镜头指出了下一站。',
 '这一次，喇叭把你的第一句话吹成了六个音。换到「分轨」，可以把这声呼唤单独留下。',
 '小鲸的回答稍稍落后，像隔着水听见了熟悉的声音。它一路循着六个音符追上来。',
 '胸鳍扫过的地方要留一条水道。初稿里它们离得太近，为这次擦肩，后来又拍了一遍。',
 '它们各游各的。有时错开半拍，有时又在同一瞬间抬起尾巴。',
 '三道环依次让开视线。越靠近那个小太阳，越能看见周围奔跑的齿轮。',
 '中心的亮点已经撑满画面。再退回来，背上的每户人家都沾到了一点晨光。',
 '纸鱼往天边游去。现在两头鲸可以慢一点了，清晨会自己走完余下的路。',
 '画面里第一次出现窗格。退远一点，才知道刚刚那么大的一片海，盛在多小的玻璃罩里。',
 '茶还放在杯子里。顺着桌面滑向信纸，会发现昨晚不见的那个句号也回来了。',
 '留一张空纸给清晨。六个笔画，六次落音，最后再借回那枚句号，给它添几根光芒。'
];

export function develop(node,id){
 const stack=meta.frames;
 let index=7,layer='plan',serial=0;
 node.innerHTML=`<div class="side">
  ${heading(id,'显影','把夜色<br>推开一半')}
  <div class="side-text"><div class="measured"><b id="shot"></b><span id="timing"></span></div>
   <p class="copy" id="camera-note" aria-live="polite"></p></div>
  <div class="shelf">
   <p class="slide-instruction">${icon('reveal')} 拖动金环，对照成片</p>
   <div id="compare" role="group" aria-label="底层画面"><button class="choice" data-mode="plan" aria-pressed="true">线稿</button><button class="choice" data-mode="cast" aria-pressed="false">底片</button></div>
  </div>
 </div>
 <div class="art camera">
  <div class="captions">
   <span class="folio-meta" id="gate"></span>
   <div class="viewbar">
    <button id="walk-in" class="link"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6.1" cy="6.4" r="3.31"/><circle cx="13.4" cy="6.4" r="3.31"/><path d="M1.7 11h14.6v9H1.7zm14.6 3.1 5.9-2.64v8.1l-5.9-2.66"/></svg>走进片场</button>
    <span id="lens"></span>
    <button id="expand" class="icon" title="放大图版" aria-label="放大图版">${icon('wide')}</button>
   </div>
  </div>
  <figure id="easel" class="printed">
   <div class="corner-ticks"></div>
   <div class="exposure" id="pixels"><img id="camera-under" alt=""><img id="camera-over" alt=""></div>
   <div class="cleave" aria-hidden="true"><span>${icon('reveal')}</span></div>
   <input type="range" min="0" max="1000" id="reveal" value="574" aria-label="调整成片的覆盖范围">
  </figure>
  <div class="perforation">
   <button class="icon" id="rewind" aria-label="前一镜">${icon('prev')}</button>
   <div id="cuts" role="group" aria-label="十九个镜头"></div>
   <button class="icon" id="forward" aria-label="后一镜">${icon('next')}</button>
  </div>
  <div id="camera-legend"><span>成片</span><span class="index-note">选取画格 · <b class="roman">19</b> 镜</span><span id="right-label">线稿</span></div>
 </div>`;
 const list=$('cuts'),rail=$('reveal');
 function zoom(on){
  document.body.classList.toggle('enlarged',on);
  let b=$('expand');b.innerHTML=icon(on?'shrink':'wide');b.setAttribute('aria-label',b.title=on?'缩回图版':'放大图版');
  if(on)window.scrollTo(0,0);
  requestAnimationFrame(()=>center(false))
 }
 function center(animate=true){
  const b=list.children[index];
  if(!b||!list.clientWidth)return;
  const x=b.offsetLeft+(b.offsetWidth-list.clientWidth)/2;
  list.scrollTo({left:x,behavior:animate&&!quiet.matches?'smooth':'instant'});
 }
 function split(n=Number(rail.value)){
  rail.value=n;
  $('easel').style.setProperty('--slice',n/10+'%');
  rail.setAttribute('aria-valuetext','成片 '+Math.round(n/10)+'%')
 }
 const seq=t=>[Math.floor(t/1440),Math.floor(t/24)%60,t%24].map(tag).join('∶');
 async function print(n,animate=true){
  index=Math.round(between(n,0,18));const q=stack[index],token=++serial;
  $('gate').innerHTML=`<strong>${tag(index+1)}</strong><i></i><span>${q.title}</span>`;
  $('shot').textContent='第 '+tag(index+1)+' 镜';
  $('timing').textContent=seq(q.frame);
  $('camera-note').textContent=words[index];
  $('lens').innerHTML=`<span class="mono">${q.serial}</span>　<i></i>　<span class="roman">${q.lens.toFixed(1)} mm</span>`;
  $('rewind').disabled=index===0;$('forward').disabled=index===18;
  Array.from(list.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  center(animate);
  const [low,top]=await Promise.all([picture(layer+q.serial),picture('frame'+q.serial)]);
  if(serial!==token)return;
  top.alt=q.title+'，成片';top.id='camera-over';
  low.alt=q.title+'，'+(layer==='plan'?'网格线稿':'原始底片');low.id='camera-under';
  $('pixels').replaceChildren(low,top);
  $('easel').dataset.frame=q.serial;
 }
 for(let [i,f] of stack.entries()){
  const b=document.createElement('button');b.title=tag(i+1)+' · '+f.title;
  b.setAttribute('aria-label',b.title);b.innerHTML=`<img alt="" src="${asset('thumb'+f.serial)}"><span>${tag(i+1)}</span>`;
  b.addEventListener('click',()=>print(i));list.append(b)
 }
 rail.addEventListener('input',()=>split());
 rail.addEventListener('dblclick',()=>split(500));
 list.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&list.scrollWidth>list.clientWidth){const was=list.scrollLeft;list.scrollLeft+=e.deltaY*(e.deltaMode===1?12:1);if(was!==list.scrollLeft)e.preventDefault()}},{passive:false});
 $('compare').addEventListener('click',e=>{
  let button=e.target.closest('[data-mode]');if(!button)return;
  layer=button.dataset.mode;
  Array.from($('compare').children).forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('right-label').textContent=button.textContent;
  if(rail.value>850)split(492);
  print(index,false)
 });
 $('rewind').onclick=()=>print(index-1);$('forward').onclick=()=>print(index+1);
 $('expand').onclick=()=>zoom(!document.body.classList.contains('enlarged'));
 new ResizeObserver(()=>center(false)).observe(list);
 const studio=rostrum(()=>index,n=>print(n,false));
 split();print(index,false);
 return {
  show(){center(false)},
  hide(){studio.close();zoom(false)},
  suspend(){studio.suspend()},
  key(e){
   if(document.body.classList.contains('enlarged')){
    if(e.key==='Escape'){zoom(false);return true}
    if(['ArrowLeft','ArrowRight'].includes(e.key)){print(index+(e.key==='ArrowLeft'?-1:1));return true}
   }
  }
 };
}

