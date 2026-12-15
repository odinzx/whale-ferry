import {$,asset,tag,heading,icon,hint,borrow,bodyStart,quiet,between,lerp,audio} from './table.mjs';
import {clean,letterpress,original,rate,pluck,printVoices,midi,wave} from './temper.mjs';
import {paper,plate,perforate} from './perforate.mjs';

export function carillon(node,id){
 node.innerHTML=`<div class="side">
  ${heading(id,'排谱','每个字<br>都有音高')}
  <div class="side-text"><p class="copy">从「惊」到问号，六个字凑成一行邮编。把每个字的编码除以九，余数加一，就是簧片的号码。</p></div>
  <div class="set-line shelf">
   <div class="captions"><label for="lyric">换一句话</label><small class="labels" id="tally"></small></div>
   <input type="text" id="lyric" spellcheck="false" autocomplete="off" value="${original}" maxlength="220" placeholder="写下十二个字以内">
   <div class="bar">
     <button class="btn accent" id="hear-type"></button>
     <button class="link" id="restore">${icon('loop')}原句</button>
   </div>
  </div>
 </div>
 <div class="art punch-room">
  <div class="captions strut"><span class="type-title">手摇纸带 <em class="roman" id="postcode"></em></span>
   <span class="instruction labels">点一个字，听它的声音</span>
  </div>
  <div id="roll">
   <canvas id="punch" aria-label="数字对应音高，孔位间隔对应时间"></canvas>
   <div id="picks"></div>
   <span id="needle"><i></i></span><i id="hammer"></i>
  </div>
  <div class="reading">
   <span class="reading-glyph" id="read-char"></span>
   <div class="arithmetic"><div><small class="labels">首个码点</small><b id="read-hex"></b></div>
    <s></s><div class="divide"><small class="labels">除以九</small><span id="quotient"></span></div>
    <s></s><div><small class="labels">簧片</small><span id="index-pitch"></span></div>
   </div>
   <span id="read-note"></span>
  </div>
  <div class="captions formats">
   <span class="labels">带走这句话</span>
   <button class="link" id="cut-wave" title="由这张纸带奏出的双声道波形">${icon('save')}声音 <em>WAV</em></button>
   <button class="link" id="cut-midi" title="含每个字和准确时值的 MIDI 乐曲">${icon('save')}乐谱 <em>MIDI</em></button>
   <button class="link" id="cut-card" title="整张纸带的高清原图">${icon('save')}纸带 <em>PNG</em></button>
  </div>
 </div>`;
 let text=$('lyric'),plateau=$('punch'),picks=$('picks'),needle=$('needle'),hammer=$('hammer');
 let lyric='',keys=[],playing=null,started=0,active=-1,clip=null,clock=0,printing=0,composing=false,last=0,struck=new Set,waiting=0;
 let texture=new Image();
 const base=getComputedStyle(document.body,':before').backgroundImage;
 if(base?.startsWith('url('))texture.src=base.slice(4,-1).replace(/^["']|["']$/g,'');
 function paint(){
  cancelAnimationFrame(printing);printing=0;
  if(!keys.length||!$('whale').naturalWidth||!$('seal').naturalWidth)return;
  perforate(plateau,keys,$('whale'),$('seal'),texture);
 }
 async function stock(){
  await Promise.allSettled([$('whale').decode(),$('seal').decode(),texture.decode(),document.fonts.ready]);
  paint()
 }
 const pc=(x,y=paper.w)=>100*x/y+'%';
 function read(i){
  const o=keys[i];if(!o||i===active)return;
  active=i;const {cp,id,char,x,y,name}=o;
  $('read-char').textContent=char===' '?'␣':char;
  $('read-hex').textContent='U+'+cp.toString(16).toUpperCase().padStart(4,'0');
  $('quotient').innerHTML=`<b>${cp} ÷ 9</b> <small>余</small> <b class="red">${id}</b>`;
  $('index-pitch').innerHTML=`<b>${id}</b> + 1 = <b class="red">${id+1}</b>`;
  $('read-note').textContent=name;
  hammer.style.left=pc(x);hammer.style.top=pc(y,paper.h);
  for(let [j,b] of Array.from(picks.children).entries())b.setAttribute('aria-pressed',String(j===i));
 }
 function point(x){needle.style.left=pc(x)}
 function glow(i){
  const o=keys[i];if(!o)return;
  read(i);
  clearTimeout(last);hammer.classList.remove('ring');void hammer.offsetWidth;hammer.classList.add('ring');
  last=setTimeout(()=>hammer.classList.remove('ring'),552);
 }
 function label(){
  $('hear-type').innerHTML=playing?icon('pause')+'停下':icon('play')+'听整句';
 }
 function stop(){
  cancelAnimationFrame(clock);
  for(const key of struck){
   let t=key.a.currentTime;
   key.g.gain.cancelScheduledValues(t);key.g.gain.setTargetAtTime(0,t,.013);
   try{key.s.stop(t+.093)}catch{}
  }
  struck.clear();
  if(playing){playing=null;label()}
  needle.classList.remove('sweeping');clearTimeout(waiting);
  if(keys[active])point(keys[active].x);
 }
 function reader(){
  if(!playing)return;
  if(!bodyStart(id)){stop();return}
  let t=playing.a.currentTime-started-.12;
  let k=0;
  while(k+1<keys.length&&t>=keys[k+1].t-.009)k++;
  const a=keys[k],b=keys[k+1];
  if(t>=-.009&&k!==active)glow(k);
  point(t<0?a.x+Math.max(-68,t*419):b?lerp(a.x,b.x,between((t-a.t)/(b.t-a.t))):a.x+between((t-a.t)*1.61)*88);
  if(t<keys.at(-1).t+1.631)clock=requestAnimationFrame(reader);
  else{playing=null;needle.classList.remove('sweeping');label()}
 }
 function sound(a,ch,volume){
  let b=a.createBuffer(ch.length,ch[0].length,rate);
  ch.forEach((v,i)=>b.copyToChannel(v,i));
  const s=a.createBufferSource(),g=a.createGain(),key={s,g,a};g.gain.value=volume;s.buffer=b;
  s.connect(g).connect(a.destination);s.onended=()=>{s.disconnect();g.disconnect();struck.delete(key)};
  struck.add(key);started=a.currentTime+.022;s.start(started);
  return key
 }
 function buffer(){return clip||(clip=printVoices(keys))}
 function noSound(){hint('这里没法现场演奏，可以把声音存成 WAV 收听。')}
 function run(){
  const pause=playing;stop();
  if(pause)return;
  const a=audio();if(!a){noSound();return}
  playing=sound(a,buffer(),.86);label();active=-1;
  needle.classList.add('sweeping');reader()
 }
 function one(i){
  stop();point(keys[i].x);glow(i);
  const a=audio();if(!a){noSound();return}
  sound(a,[pluck(keys[i].id)],.72);
 }
 function typeset(){
  const s=clean(text.value),v=s||original;
  $('tally').textContent=s?tag(letterpress(s).length)+' / 12':'示例';
  $('restore').disabled=text.value===original;
  if(v===lyric)return;
  stop();lyric=v;clip=null;active=-1;
  keys=plate(letterpress(v));
  $('postcode').textContent=keys.map(k=>k.id+1).join('');
  picks.replaceChildren();
  for(let [i,o] of keys.entries()){
   const b=document.createElement('button');
   let l=i?(o.x+keys[i-1].x)*.5:o.x-100,r=i===keys.length-1?o.x+110:(o.x+keys[i+1].x)*.5;
   b.style.left=pc(l);b.style.width=pc(r-l);b.style.setProperty('--slot',pc(o.x-l,r-l));
   b.setAttribute('aria-label',o.char+'，第'+(o.id+1)+'根簧片，'+o.name);
   b.onclick=()=>one(i);picks.append(b)
  }
  read(0);point(keys[0].x);
  if(!printing)printing=requestAnimationFrame(paint)
 }
 function entry(){
  if(composing)return;
  const value=clean(text.value);
  if(text.value.trim()!==value)text.value=value;
  typeset();
 }
 text.addEventListener('compositionstart',()=>{composing=true});
 text.addEventListener('compositionend',()=>{composing=false;entry()});
 text.oninput=entry;
 text.addEventListener('keydown',e=>{if(!e.isComposing&&!composing&&e.key==='Enter'){e.preventDefault();entry();text.blur();run()}});
 text.addEventListener('blur',()=>{if(!composing){text.value=clean(text.value)||original;typeset()}});
 $('hear-type').onclick=run;
 $('restore').onclick=()=>{text.value=original;typeset()};
 const name=()=>`夜航邮局-${keys.map(o=>o.id+1).join('')}`;
 $('cut-wave').onclick=()=>borrow(wave(...buffer()),name()+'.wav');
 $('cut-midi').onclick=()=>borrow(midi(keys),name()+'.mid');
 $('cut-card').onclick=()=>{
  paint();const title=name()+'.png';
  plateau.toBlob(b=>{if(b)borrow(b,title);else hint('纸带没有印好，请再试一次。')})
 };
 label();typeset();stock();
 return {hide:stop,suspend:stop,key:e=>{
  if(e.code==='Space'&&!e.target.closest('button')){run();return true}
  if(e.key==='Escape'&&playing){stop();return true}
  return false
 },get keys(){return keys},get playing(){return !!playing}}
}
