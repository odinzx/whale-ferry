import {$,asset,meta,tag,heading,icon,picture,hint,borrow,bodyStart,quiet} from './table.mjs';
import {station} from './darkroom.mjs';
const styles=[
 ['夜航',[.138,.132,.753,1.293]],
 ['晨雾',[.561,1.443,.124,.494]],
 ['余晖',[.325,.723,.634,1.268]],
 ['灯市',[.023,.015,.093,1.726]]
];
const names=['天光','夕照','月光','灯火'];
const areas=['bridge','post','high','iris'];
const labels=['全身','站台','屋脊','鲸眼'];
export function lamps(node,id){
 node.innerHTML=`<div class="side">
  ${heading(id,'点灯','把月亮<br>关一会儿')}
  <div class="side-text">
   <p class="copy">每个机位都拍了四遍，每遍只开一组灯。点灯名，单看它照亮的地方。拖动滑杆，把光重新混在一起。</p>
  </div>
  <div id="lighting" class="shelf" role="group" aria-label="四组灯光"></div>
 </div>
 <div class="art exposure-table">
  <div class="captions">
   <div class="lamp-cuts" role="group" aria-label="切换机位"></div>
   <button id="shoot" class="link">${icon('save')}<span>存照片</span></button>
  </div>
  <div class="printed" id="light-view"><div class="corner-ticks"></div><canvas id="softbox" width="1280" height="720" role="img" aria-label="鲸渡微缩摄影棚"></canvas><span id="bring">调取底片</span></div>
  <div class="gauges">
   <label>调光</label>
   <div class="lamp-marks" role="group" aria-label="灯光谱"></div>
   <span class="resolution roman">2560 × 1440</span>
  </div>
 </div>`;
 let ctrl=null,cv=$('softbox'),view=0,preset=2,solo=-1,ready=false,visible=false,mat=null,forced=false;
 let vals=styles[preset][1].slice(),actual=vals.slice(),busy=false,frame=0,token=0;
 const cuts=node.querySelector('.lamp-cuts'),marks=node.querySelector('.lamp-marks');
 const gains=[],lamps=[],refs=[];
 function fallback(){
  forced=true;
  const copy=cv.cloneNode(false);cv.replaceWith(copy);cv=copy;
  if(ctrl)ctrl.close();ctrl=station(cv,true);
 }
 function ensure(){
  if(!ctrl){
   try{ctrl=station(cv,forced)}catch{fallback()}
   if(ctrl.gl)cv.onwebglcontextlost=e=>{
    e.preventDefault();fallback();
    if(mat&&visible){ctrl.mount(mat);paint()}
   };
  }
 }
 function paint(){
  if(!visible||!ready)return;
  ctrl.draw(actual,ctrl.gl?(innerWidth>1180?2032:1520):(innerWidth>680?992:688))
 }
 function highlight(){
  for(let [k,b] of Array.from(marks.children).entries())b.setAttribute('aria-pressed',String(k===preset&&solo<0));
  for(let [k,b] of Array.from(cuts.children).entries())b.setAttribute('aria-pressed',String(k===view));
  for(let i=0;i<4;i++){
   let v=solo<0?vals[i]:i===solo?1:0;
   const q=Math.round(Math.sqrt(v*.5)*1000);
   if(+gains[i].value!==q)gains[i].value=q;
   gains[i].style.setProperty('--power',q*.1+'%');
   gains[i].setAttribute('aria-valuetext',Math.round(v*100)+'%');
   refs[i].textContent=Math.round(v*100)+'%';
   lamps[i].setAttribute('aria-pressed',String(i===solo));
   gains[i].closest('.lamp-row').classList.toggle('unlit',solo>=0&&i!==solo)
  }
 }
 function newLight(instant=false){
  highlight();
  const target=solo<0?vals.slice():names.map((k,i)=>Number(i===solo));
  cancelAnimationFrame(frame);
  if(instant||quiet.matches||!ctrl?.gl||!ready){
   actual=target;paint();return;
  }
  const prev=actual.slice(),t0=performance.now();
  function fade(t){
   const u=Math.min(1,Math.max(0,(t-t0)/486)),x=u*u*(3-2*u);
   actual=prev.map((v,i)=>v+(target[i]-v)*x);
   paint();if(u<1)frame=requestAnimationFrame(fade)
  }
  frame=requestAnimationFrame(fade)
 }
 async function setView(i){
  if(view===i&&ready)return;
  ready=false;view=i;highlight();const job=++token;
  $('shoot').disabled=true;$('bring').hidden=false;
  const key=areas[i];
  try{
   const pack=await Promise.all(names.map((_,j)=>picture(key+'-'+j)));
   if(token!==job||!visible)return;
   mat=pack;
   ensure();try{ctrl.mount(pack)}catch{fallback();ctrl.mount(pack)}
   ready=true;paint();
   $('softbox').setAttribute('aria-label',labels[i]+'，四组光源的微缩摄影');
   $('softbox').dataset.camera=key;
   $('bring').hidden=true;$('shoot').disabled=false;
  }catch(e){if(__TRIAL__)console.error(e);$('bring').textContent='底片读取失败，试试切换机位。'}
 }
 for(let [i,label] of labels.entries()){
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>setView(i);cuts.append(b)
 }
 for(let [i,[key]] of styles.entries()){
  const b=document.createElement('button');b.textContent=key;b.className='choice';
  b.onclick=()=>{preset=i;solo=-1;vals=styles[i][1].slice();newLight()};
  marks.append(b)
 }
 for(let [i,name] of names.entries()){
  const row=document.createElement('div');
  row.className='lamp-row';row.dataset.ground=String(i);
  row.style.setProperty('--shaft',['#a78657','#c4592c','#2f7984','#be741e'][i]);
  row.innerHTML=`<button title="单看${name}" aria-label="单看${name}"><i></i><span>${name}</span></button><input type="range" aria-label="${name}亮度" min="0" max="1000" step="1"><span class="mono"></span>`;
  const input=row.querySelector('input'),toggle=row.firstElementChild;
  input.oninput=()=>{
   if(solo>=0)vals=names.map((k,j)=>Number(j===solo));
   solo=-1;preset=-1;vals[i]=2*(+input.value/1000)**2;newLight(true)
  };
  toggle.onclick=()=>{solo=solo===i?-1:i;newLight()};
  gains.push(input);refs.push(row.lastElementChild);lamps.push(toggle);$('lighting').append(row)
 }
 $('shoot').onclick=async()=>{
  if(!ready||busy)return;
  busy=true;const button=$('shoot'),name='鲸渡 · '+labels[view]+' · '+(solo>=0?names[solo]:preset<0?'我的灯光':styles[preset][0])+'.png';
  button.disabled=true;
  try{
   cancelAnimationFrame(frame);newLight(true);ctrl.draw(actual,2560);
   const out=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
   if(!out)throw Error('No print');
   borrow(out,name);if(visible)hint('照片已备好　2560 × 1440',2000)
  }catch(e){hint('这一次没有洗出照片，请再试一次。')}
  finally{busy=false;button.disabled=!ready;paint()}
 };
 function tidy(){
  visible=false;token++;cancelAnimationFrame(frame);ready=false;mat=null;
  if(ctrl){ctrl.close();ctrl=null}
  cv.width=320;cv.height=180;
 }
 return {
  show(){visible=true;setView(view);newLight(true)},
  hide:tidy,
  suspend(){cancelAnimationFrame(frame)},
  wake(){if(visible)newLight(true)}
 }
}

