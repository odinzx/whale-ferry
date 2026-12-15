import {$,heading,icon,hint,borrow,between,bodyStart,quiet} from './table.mjs';
import {period} from './keel.mjs';
import {prussian} from './prussian.mjs';
const stations=[[-.47,.215],[0,0],[-.087,1.525],[-1.489,.033]];
const poses=['斜侧','正侧','俯看','迎面'],modes=['传动','叠影','横切'];
const copy=[
 '金线穿过脊背，把一道波送到尾尖。试着把摆幅推到零，看鲸鳍和尾巴怎样回到原位。',
 '把一次摆尾等分成四刻，留在同一张蓝图上。头部几乎重合，尾端的四条弧线却分得很开。',
 '从鲸吻一直剖到尾端。拖动切面，看宽阔的下颌，怎样一点点收成细长的尾柄。'
];
export function current(node,id){
 node.innerHTML=`<div class="side">
  ${heading(id,'游动','一阵波<br>游过脊背')}
  <div class="side-text"><p class="copy" id="naval-copy"></p></div>
  <div class="shelf">
   <div class="tide-modes" role="group" aria-label="图版"></div>
   <div class="control-amount">
    <label id="amount-label" for="amount"></label>
    <input type="range" id="amount" min="0" max="100" value="100" step="1">
    <span class="mono" id="number-amount"></span>
   </div>
  </div>
 </div>
 <div class="art hydro">
  <div class="captions">
   <div class="tide-views" role="group" aria-label="视角"></div>
   <button class="link" id="save-whale">${icon('save')}存蓝图</button>
  </div>
  <div class="marine"><div class="corner-ticks"></div>
   <canvas id="aquarium" width="1500" height="750" role="img" aria-label="游动的三维鲸，拖动可旋转"></canvas>
  </div>
  <div class="tide-timer">
   <button id="tide-start" class="btn"></button>
   <div class="tear"><input type="range" id="period" min="0" max="1000" step="1" value="245" aria-label="游动周期"></div>
   <span id="beat-clock"></span>
   <button class="choice" id="ease-waves" aria-pressed="false">慢放</button>
  </div>
  <div class="labels motion-label">在蓝图上拖动，转动鲸身。</div>
 </div>`;
 let cv=$('aquarium'),scrub=$('period'),toggle=$('tide-start'),tempo=$('ease-waves'),amount=$('amount');
 let controls=node.querySelector('.tide-modes'),views=node.querySelector('.tide-views');
 let angle=0,speed=1,playing=!quiet.matches,frame=0,touched=null,previous=0,writable=false,anim=null;
 const rig=prussian();
 const state={yaw:stations[0][0],tilt:stations[0][1],t:period*.245,mode:0,amp:1,section:.715};
 const reflow=()=>{
  const b=cv.clientWidth;
  if(!b)return;
  let target=Math.min(2000,Math.max(850,Math.round(b*(devicePixelRatio>=1.8?1.9:1.57)/2)*2));
  if(cv.width!==target){cv.width=target;cv.height=target/2}
 };
 function update(){
  const active=state.mode===2;
  $('naval-copy').textContent=copy[state.mode];
  $('amount-label').textContent=active?'切面':'摆幅';
  const q=active?state.section:state.amp;
  amount.value=Math.round(q*100);
  amount.style.setProperty('--power',amount.value+'%');
  $('number-amount').textContent=amount.value+'%';
  toggle.innerHTML=playing?icon('pause')+'暂停':icon('play')+'游动';
  tempo.setAttribute('aria-pressed',String(speed===.25));
  for(let [j,b] of Array.from(views.children).entries())b.setAttribute('aria-pressed',String(j===angle));
  for(let [j,b] of Array.from(controls.children).entries())b.setAttribute('aria-pressed',String(j===state.mode))
 }
 function refresh(){
  if(!bodyStart(id)||!writable)return;
  rig.draw(cv,state);
  scrub.value=Math.round(1000*state.t/period);scrub.parentElement.style.setProperty('--pull',scrub.value/10+'%');
  scrub.setAttribute('aria-valuetext',state.t.toFixed(2)+' 秒');
  $('beat-clock').textContent=state.t.toFixed(2)+' / '+period.toFixed(2)+' s'
 }
 function loop(time){
  frame=0;if(!writable||!bodyStart(id))return;
  if(playing||anim){
   if(!previous||time-previous>=30.8||anim){
    if(playing&&previous)state.t=(state.t+Math.min(.135,(time-previous)/1000)*speed)%period;
    if(anim){
     let u=between((time-anim.begin)/606),q=u*u*(3-2*u);
     state.yaw=anim.from[0]+q*anim.delta[0];state.tilt=anim.from[1]+q*anim.delta[1];
     if(u>=1)anim=null
    }
    previous=time;refresh()
   }
   frame=requestAnimationFrame(loop)
  }
 }
 function wake(){
  if(!bodyStart(id))return;
  writable=true;reflow();previous=0;
  if(!frame&&(playing||anim))frame=requestAnimationFrame(loop);
  else refresh()
 }
 function suspend(){writable=false;cancelAnimationFrame(frame);frame=0;previous=0}
 function play(){
  playing=!playing;update();wake()
 }
 function rotate(i){
  angle=i;
  let [u,v]=stations[i],du=Math.atan2(Math.sin(u-state.yaw),Math.cos(u-state.yaw));
  if(!quiet.matches)anim={begin:performance.now(),from:[state.yaw,state.tilt],delta:[du,v-state.tilt]};
  else{state.yaw=u;state.tilt=v}
  update();wake()
 }
 for(let [i,s] of modes.entries()){
  let b=document.createElement('button');b.className='choice';b.textContent=s;
  b.onclick=()=>{
   state.mode=i;
   if(state.mode===2)state.amp=1;
   update();refresh()
  };
  controls.append(b)
 }
 for(let [i,s] of poses.entries()){
  let b=document.createElement('button');b.textContent=s;b.onclick=()=>rotate(i);views.append(b)
 }
 toggle.onclick=play;
 tempo.onclick=()=>{speed=speed===1?.25:1;update();if(!playing)play()};
 scrub.oninput=()=>{playing=false;state.t=+scrub.value*period/1000;update();refresh()};
 amount.oninput=()=>{
  if(state.mode===2)state.section=Number(amount.value)/100;
  else state.amp=Number(amount.value)/100;
  update();refresh()
 };
 cv.onpointerdown=e=>{
  if(touched||e.button!==0)return;
  anim=null;
  cv.setPointerCapture(e.pointerId);
  touched={x:e.clientX,y:e.clientY,yaw:state.yaw,tilt:state.tilt,id:e.pointerId};cv.classList.add('handling')
 };
 cv.onpointermove=e=>{
  if(touched?.id!==e.pointerId)return;
  const dx=(e.clientX-touched.x)/cv.clientWidth,dy=(e.clientY-touched.y)/cv.clientHeight;
  state.yaw=touched.yaw-dx*Math.PI*1.55;state.tilt=between(touched.tilt+dy*2.98,-1.56,1.56);
  angle=-1;update();if(!playing)refresh()
 };
 cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>{if(e.pointerId===touched?.id){touched=null;cv.classList.remove('handling')}};
 $('save-whale').onclick=()=>{
  const big=document.createElement('canvas'),title='鲸渡-'+modes[state.mode]+'图.png';
  big.width=4000;big.height=2000;
  rig.draw(big,state);
  big.toBlob(v=>{if(v)borrow(v,title);else hint('这张蓝图没有存下，请再试一次。')})
 };
 const resize=new ResizeObserver(()=>{if(writable){reflow();refresh()}});resize.observe(cv);
 update();
 return {show:wake,wake,hide:suspend,suspend,get angles(){return {...state}},key:e=>{
  if(e.code==='Space'&&!e.target.closest('button')){play();return true}
  return false
 }}
}
