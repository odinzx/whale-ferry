/* Second seven seconds. The answer belongs to the current ticket, is
 * retained if the user steps back to the photo, and lives in RAM only. */
import {wrapped} from './done.mjs';
import {sealTime} from './watches.mjs';
import {slot,stave,zero,keys,strokes,replyBox,top,isVerse,example,words} from './paperfold.mjs';
import {composeA4,drawMusic,printA4} from './houseprint.mjs';
import {pressKey,beat,offset,duration,answerPair,master,rate} from './sleeper.mjs';
import {glyph} from '../app/etch.mjs';
import {saveFile} from '../app/cards.mjs';
import {piece} from './pontoon.mjs';
const {max,min,round,floor,abs}=Math;
const $=k=>document.getElementById(k);
const icon=k=>'<i aria-hidden="true">'+glyph(k)+'</i>';
const label=(k,text)=>{let b=$(k);if(b.textContent!==text)b.textContent=text};
const pad=q=>String(q).padStart(2,'0');
const preview=example;
const lens='<svg viewBox="0 0 24 24"><path d="M2 2h20v20H2ZM6 2v20m6-20v20m6-20v20M2 8h20M2 16h20" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
export const panel=() => `
 <section id="return-display" aria-label="纸上回信" hidden>
  <div id="rt-room">
   <div class="rt-left">
    <button id="rt-press" title="放大整张信纸" aria-label="看整张信纸">
     <canvas id="rt-print" width="20" height="28"></canvas>
     <i>${glyph('full')}</i>
    </button>
    <p>一张纸　·　两段七秒</p>
   </div>
   <div id="rt-desk">
    <div class="rt-heading">
     <div><small>夜航邮局　<i>№ 063</i></small><h2>纸上回信</h2></div>
     <button id="rt-see">${icon('full')}看信纸</button>
     <div class="rt-time"><time id="rt-date"></time><time id="rt-hour"></time></div>
    </div>
    <p id="rt-help">前七秒，鲸唱出你的时间。后七秒，点圆圈回给它。<br>从左到右，一列一拍。可以和弦，也可以留白。</p>
    <div class="rt-tools">
     <button id="rt-seed">${icon('star')}试填一曲</button>
     <button id="rt-undo" disabled aria-label="撤销上次落笔" title="撤销">${icon('undo')}<span>撤销</span></button>
     <button id="rt-clear" disabled>清空</button>
     <span id="rt-tally"></span>
     <button id="rt-size" aria-label="放大谱格" title="放大谱格" aria-pressed="false"><i>${lens}</i>放大</button>
     <button id="rt-only">${icon('song')}只听回信</button>
    </div>
    <div id="rt-frame">
     <div id="rt-clip">
      <canvas id="rt-keys" tabindex="0" role="application" aria-label="十四拍，十行音。方向键移动，空格点音，数字键填音后前进，删除键清空一列。" aria-describedby="rt-help" width="48" height="24"></canvas>
     </div>
    </div>
    <div class="rt-readout" id="rt-head">
     <button id="rt-turn">${icon('flip')}<span>后七拍</span></button>
     <span id="rt-mark" role="status">点一下，再点一下擦掉</span>
     <span class="rt-grow"></span>
     <span class="rt-pulses" id="rt-beats" aria-hidden="true"></span>
     <time id="rt-tt">00″</time>
    </div>
    <p id="rt-note">也可以存下信纸，用深色笔涂实圆圈。拍下整页，点「验票」读回照片。</p>
   </div>
  </div>
  <div class="rt-foot">
   <button id="rt-go" class="topaz">${icon('play')}<span>听一来一回</span><small>14″</small></button>
   <button id="rt-pdf" title="存单面 A4 信纸">${icon('save')}<span>存信纸</span><small>A4 · PDF</small></button>
   <button id="rt-wav">${icon('song')}存乐声<small>WAV</small></button>
  </div>
  <p id="rt-reader" class="rt-hidden" aria-live="polite"></p>
 </section>`;
export function replyDesk({stock,voice,magnify,tell,title}){
 const art=$('rt-keys'),print=$('rt-print'),room=$('return-display'),enlarge=$('rt-size');
 const board=$('rt-frame'),cover=$('rt-press'),go=$('rt-go'),only=$('rt-only'),pulses=$('rt-beats');
 let session=0,key='',ticket,callTrack,mask=zero(),marks=0,stack=[],duet=null,sounding=null,zeroAt=0,skip=0,clock=null;
 let weak=[],fit=false,side=false,cursor=null,shot=-1,previous=-8,lastTime=-1,painting=null,oldTime=-1,read='',paperLarge=null,slowKey=-1;
 const finishing=sealTime(wrapped);
 const handover=()=>isVerse(mask)&&wrapped&&ticket.day===finishing.day&&ticket.clock===finishing.clock;
 for(let i=0;i<28;i++)pulses.append(document.createElement('b'));
 const keyFocus=()=>art.matches(':focus-visible')||slowKey>=0;
 function dart(extra=false){
  if(!cursor)return;
  const [i,j]=cursor;
  let x='第 '+(i+1)+' 拍　'+j+'　'+keys[j]+(mask[i]&1<<j?'　已填':'　空');
  if(extra)x+='　共 '+marks+' 个音';
  label('rt-reader',x)
 }
 function sizes(){
  room.toggleAttribute('data-detail',fit);
  board.toggleAttribute('data-back',side);
  label('rt-turn',side?'前七拍':'后七拍');
  enlarge.setAttribute('aria-pressed',String(fit));enlarge.setAttribute('aria-label',fit?'看全部谱格':'放大谱格');
  if(fit){enlarge.innerHTML=icon('collapse')+'全谱';enlarge.title='看全部谱格'}
  else{enlarge.innerHTML=icon('full')+'放大';enlarge.title='放大谱格'}
 }
 function showSide(i){
  if(!fit||side===(i>=7))return;
  side=i>=7;sizes()
 }
 function paint(){
  drawMusic(art,mask,shot,keyFocus()?cursor:null,9)
 }
 function photocopy(){
  if(!ticket)return;
  composeA4(print,stock,mask,4);
  marks=strokes(mask);
  $('rt-tally').textContent=marks+' 个音';
  $('rt-undo').disabled=!stack.length;$('rt-clear').disabled=marks===0;
  $('rt-seed').disabled=String(mask)===String(preview);
  $('rt-wav').disabled=only.disabled=!marks;
  go.disabled=!marks;
  let num=weak.length;
  read=read||(marks?'回信有 '+marks+' 个音。':'点一下留音，再点一下擦掉。');
  label('rt-mark',num?'有 '+num+' 处笔色浅，请核对。':read);
  label('rt-help',handover()?'这是最后一张底片拍完的时刻。先听时间，再听我写给你的七个字。':'前七秒，鲸唱出你的时间。后七秒，点圆圈回给它。\n从左到右，一列一拍。可以和弦，也可以留白。');
  label('rt-note',isVerse(mask)?'你问「惊艳我一下？」　我答「给你，第一束光」。':marks?'存下的信纸也能用「验票」打开。想用笔写，清空后再存空白信纸。':'也可以存下信纸，用深色笔涂实圆圈。拍下整页，点「验票」读回照片。')
 }
 function resetTime(){
  shot=-1;previous=-8;lastTime=-1;
  label('rt-tt','00″');label('rt-mark',read);
  for(let b of pulses.children)b.className=''
 }
 function halt(){
  if(!sounding)return;
  let player=sounding;sounding=null;player.onended=null;
  try{player.stop()}catch{}player.disconnect();
  if(ticket){
   resetTime();photocopy();paint();
  }
  go.innerHTML=icon('play')+'<span>听一来一回</span><small>14″</small>';only.innerHTML=icon('song')+'只听回信'
 }
 function change(next,remember=true,clear=true){
  halt();painting=null;weak=[];duet=null;
  if(remember&&String(next)!==String(mask))history();
  if(clear)read='';
  mask=next.slice();resetTime();photocopy();paint()
 }
 function history(){stack.push(mask.slice());if(stack.length>128)stack.shift()}
 function undo(){
  if(!stack.length)return;
  change(stack.pop(),false)
 }
 function show(t,opening,incoming=null){
  session++;ticket=t;callTrack=opening;cursor=null;slowKey=-1;
  if(key!==t.code.join('')||incoming){
   key=t.code.join('');mask=incoming?.mask.slice()||zero();stack=[];duet=null;weak=incoming?.weak||[];
   read=handover()?'夜班交接　·　最后一张票':incoming?'读到了 '+strokes(mask)+' 个音。请核对谱面。':'';
   fit=false;side=false
  }
  $('rt-date').textContent=t.day;$('rt-hour').textContent=t.clock;
  resetTime();sizes();photocopy();paint();
  (cover.offsetWidth?cover:$('rt-see')).focus({preventScroll:true})
 }
 function hide(forget=false){
  session++;halt();painting=null;cursor=null;
  if(forget){
   key='';ticket=null;mask=zero();stack=[];duet=callTrack=null;weak=[];
   art.height=art.width=print.height=print.width=8;
   if(paperLarge){paperLarge.width=paperLarge.height=1;paperLarge=null}
  }
 }
 function makeTrack(){if(!duet)duet=answerPair(callTrack,ticket.code,mask);return duet}
 function play(second=false){
  if(!ticket||!marks||room.hidden)return;
  if(sounding){
   const same=second===(skip!==0);halt();if(same)return
  }
  const ctx=voice(true);
  if(!ctx){tell('听不到时，可以直接存乐声。');return}
  const take=makeTrack(),length=take[0].length;
  const pair=ctx.createBuffer(2,length,rate);
  pair.copyToChannel(take[0],0);pair.copyToChannel(take[1],1);
  const source=sounding=ctx.createBufferSource();source.buffer=pair;source.connect(ctx.destination);
  skip=second?duration:0;clock=ctx;
  zeroAt=ctx.currentTime+.071-skip;
  source.onended=()=>{if(sounding===source)halt()};source.start(zeroAt+skip,skip);
  (second?only:go).innerHTML=icon('stop')+(second?'停下回信':'停止');
  previous=-9;art.blur();slowKey=-1;
 }
 function tick(){
  if(!sounding)return;
  const t=max(skip,clock.currentTime-zeroAt),echo=t>=duration;
  let pos=t-(echo?duration:0),i=floor((pos-offset)/beat+.009);
  let beatNow=i>=0&&i<14?i:-1;
  const k=beatNow+(echo?16:0);
  if(k!==previous){
   previous=k;shot=echo?beatNow:-1;
   const where=beatNow<0?'':('　·　'+(echo&&isVerse(mask)?words[beatNow]:pad(beatNow+1)));
   label('rt-mark',(echo?(handover()?'Astra 的回信':'你在回信'):'鲸在唱时间')+where);
   if(echo&&shot>=0)showSide(shot);
   paint();
   const spot=(echo?14:0)+min(13,i);
   for(let [ix,d] of Array.from(pulses.children).entries())d.className=ix<spot?'past':ix===spot?'now':'';
   composeA4(print,stock,mask,4);
   if(beatNow>=0){
    const g=print.getContext('2d');g.save();g.scale(4,4);
    const ring=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle='#cd4d19';g.strokeStyle='#fff2bc';g.lineWidth=.42;g.fill();g.stroke()};
    if(!echo){
     let x=top.x+(piece.x+piece.dx*i)/piece.w*top.w;
     let y=top.y+(piece.y+piece.dy*(9-ticket.code[i]))/piece.h*top.h;
     ring(x,y,2.35)
    }else{
     for(let j=0;j<10;j++)if(mask[i]&1<<j)ring(...slot(i,j),2.59)
    }
    g.restore()
   }
  }
  if(lastTime!==floor(t)){lastTime=floor(t);label('rt-tt',pad(lastTime)+'″')}
 }
 function locate(x,y){
  const b=art.getBoundingClientRect(),a=replyBox;
  let u=a.x+(x-b.left)*a.w/b.width,v=a.y+(y-b.top)*a.h/b.height;
  let i=round((u-stave.x)/stave.dx),j=9-round((v-stave.y)/stave.dy);
  return i>=0&&i<14&&j>=0&&j<10?[i,j]:null
 }
 function apply(i,j,on=true){
  const key=1<<j;
  if(Boolean(mask[i]&key)===on)return;
  mask[i]^=key;duet=null;weak=[];read='';
  if(on)pressKey(voice(),j);
  marks=strokes(mask);label('rt-tally',marks+' 个音');
  label('rt-mark','第 '+(i+1)+' 拍　·　'+keys[j]+'　'+(on?'落笔':'擦除'));
  paint()
 }
 art.onpointerdown=e=>{
  if(e.button!==0||painting)return;
  const p=locate(e.clientX,e.clientY);if(!p)return;
  e.preventDefault();art.setPointerCapture(e.pointerId);art.focus({preventScroll:true});
  halt();history();cursor=p;slowKey=-1;
  painting={id:e.pointerId,on:!(mask[p[0]]&1<<p[1])};
  apply(...p,painting.on)
 };
 art.onpointermove=e=>{
  if(!painting||painting.id!==e.pointerId)return;
  let p=locate(e.clientX,e.clientY);if(!p)return;
  cursor=p;apply(...p,painting.on)
 };
 const lift=e=>{
  if(!painting||painting.id!==e.pointerId)return;
  painting=null;photocopy();paint()
 };
 art.onpointerup=art.onlostpointercapture=art.onpointercancel=lift;
 art.onfocus=()=>{if(!cursor)cursor=[side&&fit?7:0,4];if(art.matches(':focus-visible')){dart();paint()}};
 art.onblur=()=>{slowKey=-1;if(ticket)paint()};
 art.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||!ticket)return;
  let [x,y]=cursor||[0,4];
  const k=e.key;
  if(k==='ArrowLeft'||k==='ArrowRight')x+=k==='ArrowLeft'?-1:1;
  else if(k==='ArrowDown'||k==='ArrowUp')y+=k==='ArrowUp'?1:-1;
  else if(k==='Home')x=0;else if(k==='End')x=13;
  else if(k===' '||k==='Enter'){
   halt();history();apply(x,y,!(mask[x]&1<<y));photocopy()
  }else if(/^[0-9]$/.test(k)){
   y=+k;let a=mask.slice();a[x]=1<<y;change(a);pressKey(voice(),y);x++
  }else if(k==='Backspace'||k==='Delete'){
   let a=mask.slice();a[x]=0;change(a)
  }else return;
  halt();e.preventDefault();e.stopPropagation();
  cursor=[min(13,max(0,x)),min(9,max(0,y))];slowKey=cursor[0];
  showSide(cursor[0]);paint();dart(true)
 };
 function full(){
  if(!ticket)return;
  halt();
  if(!paperLarge)paperLarge=document.createElement('canvas');
  composeA4(paperLarge,stock,mask,11);
  magnify.show(paperLarge,'纸上回信　·　A4')
 }
 cover.onclick=$('rt-see').onclick=full;
 $('rt-undo').onclick=undo;
 $('rt-clear').onclick=()=>{change(zero());side=false;sizes()};
 $('rt-seed').onclick=()=>{change(preview);side=false;sizes();play(true)};
 enlarge.onclick=()=>{fit=!fit;side=false;cursor=null;sizes();paint()};
 $('rt-turn').onclick=()=>{side=!side;sizes();cursor=null;paint()};
 go.onclick=()=>play(false);only.onclick=()=>play(true);
 $('rt-pdf').onclick=async()=>{
  const v=session,button=$('rt-pdf'),active=strokes(mask),name=title();
  button.disabled=true;button.querySelector('span').textContent='排印中';
  try{
   await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
   if(v!==session)return;
   const doc=await printA4(stock,mask.slice());
   if(v===session){
    saveFile(doc,name+(active?' · 纸上回信':' · 空白信纸')+'.pdf');
    tell(active?'A4 回信已排好。可用「验票」读回 PDF 或纸面照片。':'信纸已排好。A4 单面，黑白或彩色均可。')
   }
  }catch(e){tell('没能生成信纸，请在电脑上再试。')}
  finally{button.disabled=false;button.querySelector('span').textContent='存信纸'}
 };
 $('rt-wav').onclick=()=>{if(marks)saveFile(master(makeTrack()),title()+' · 一来一回.wav')};
 return {show,hide,tick,halt,play,undo}
}
