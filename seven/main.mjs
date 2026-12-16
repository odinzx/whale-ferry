import {notes,letters,tidy,music,master,readLink,pageLink,offset,beat,count,rate,duration} from './score.mjs';
import {drawCard,readCard} from './card.mjs';
import {night} from './sky.mjs';

const $ = name => document.getElementById(name);
const input = $('wish'), play = $('listen'), print = $('print');
const english = {
  voyage:'Board the ferry',post:'NIGHT POST',title:'Seven Seconds',sub:'给世界七秒',
  question:'Seven seconds before midnight.<br>What world would you make?',
  wish:'Write a line and hear it play',listen:'Play 7s',save:'Print a ticket',
  read:'Play a ticket',how:'How it works',route:'Tonight',tomorrow:'Tomorrow',
  drag:'Drop your ticket here',howTitle:'A picture that sings',
  howOne:'Write up to 14 characters. Each strikes a tine. Print the ticket and send the picture to someone you miss.',
  howTwo:'Use “Play a ticket” or drop a saved picture here. Only the holes along the bottom are read. Keep the edges intact. The words are for human eyes.',
  privacy:'Your picture and text stay on this device. If you copy a link, it includes your words. Anyone with the link can read them. Keep private details out.',
  history:'Work on Whale Ferry began at 23:59:53. That night, a whale carried a sleeping city into tomorrow. These seven seconds are yours.',
  join:'Join Seven Seconds',ready:'Your ticket',png:'Save picture',wav:'Save WAV',link:'Copy link with text',
  tip:'Send the full picture. Your friend can play it here. You can also press and hold to save.'
};
const chinese=Object.fromEntries([...document.querySelectorAll('[data-t]')].map(el=>[el.dataset.t,el.innerHTML]));
let en=new URLSearchParams(location.search).get('lang')==='en';
const say=(zh,eng)=>en?eng:zh;
const sample=()=>say('愿每一扇窗，都等得到清晨','Here comes day');
const rows=Array.from({length:count},()=> $('strip').appendChild(document.createElement('i')));
const seconds=Array.from({length:7},()=> $('progress').appendChild(document.createElement('i')));
let piece=null, imported=false, untouched=true, track=null, speaker, source=null, began=0, frame=0, current=-1;
let toast=0, previewURL, pngBlob, redraw, revision=0;
const elapsed=()=>source ? Math.max(0,speaker.currentTime-began) : -1;
function status(message='',ms=4800){
  clearTimeout(toast);$('status').textContent=message;
  if(message && ms) toast=setTimeout(()=>status(),ms);
}
function translate(){
  document.documentElement.lang=en?'en':'zh-CN';
  for(const el of document.querySelectorAll('[data-t]')) {
    // Only compile-time labels contain markup. User input always stays text.
    el.innerHTML=(en?english:chinese)[el.dataset.t];
  }
  $('locale').lang=en?'zh-CN':'en';
  $('locale').textContent=say('EN','中');
  for(const b of document.querySelectorAll('.close'))b.setAttribute('aria-label',say('关闭','Close'));
  $('edit').setAttribute('aria-label',say('重写一句话','Write a new line'));
  $('proof').alt=say('一张可以读出七秒旋律的船票','Playable seven-second ticket');
  $('manual').setAttribute('aria-label',say('分享链接','Share link'));
  input.placeholder=say('写一句话…','Write a line…');
  if (untouched) input.value=sample();
  if (imported) input.value=say('一封无字的回信','A wordless song');
  render();
}
function time(t) {
  const step=t<0?-1:Math.floor((t-offset)/beat);
  if(current!==step) {
    rows.forEach((s,i)=>{s.classList.toggle('struck',i<=step);s.classList.toggle('now',i===step)});
    current=step;
  }
  seconds.forEach((s,i)=>s.classList.toggle('pass',t>i));
  const whole=Math.max(0,Math.floor(t));
  $('time').textContent=whole>=7?'00:00:00':'23:59:'+String(53+whole);
}
function label(){
  play.querySelector('use').setAttribute('href',source?'#stop':'#play');
  play.querySelector('span').textContent=source?say('停止','Stop'):say('听这七秒','Play 7s');
  play.setAttribute('aria-pressed',String(!!source));
}
function stop(done=false) {
  const node=source;source=null;
  if(node){node.onended=null;node.stop();node.disconnect()}
  cancelAnimationFrame(frame);
  time(done?duration:-1);label();redraw?.();
}
function render(){
  revision++;
  stop();status();track=null;
  if(!imported) {
    try {piece=notes(input.value)}
    catch {piece=null;if(tidy(input.value))status(say('最多写 14 个字','Use up to 14 characters'),0)}
  }
  input.readOnly=imported;
  const len=letters(tidy(input.value)).length;
  $('length').textContent=imported?'07″':len+' / 14';
  document.querySelector('label[for=wish]').textContent=imported?say('从船票读回了这段旋律','Melody recovered from a ticket'):say(chinese.wish,english.wish);
  input.style.fontSize='';
  const size=parseFloat(getComputedStyle(input).fontSize);
  if(input.clientWidth&&input.scrollWidth>input.clientWidth+2)input.style.fontSize=Math.max(16,size*input.clientWidth/(input.scrollWidth+4))+'px';
  rows.forEach((s,i)=>{
    const k=piece?.keys[i]||0;
    s.style.setProperty('--y',((9-k)*100/9)+'%');
    s.classList.toggle('rest',!k);
  });
  play.disabled=print.disabled=!piece;
  $('edit').title=imported?say('写一封回信','Write back'):say('改写这句','Edit this line');
}
function receive(value) {
  if(!value) return;
  untouched=false;imported=!value.text;piece=value;
  input.value=value.text||say('一封无字的回信','A wordless song');
  render();
}
function openHash(){
  try {
    const gift=readLink(location.hash);
    if(gift)receive(gift);
    else {untouched=true;imported=false;input.value=sample();render()}
  }catch{
    status(say('链接不完整，可以自己写一句。','Incomplete link. Try writing a line.'));
  }
}
function listenTick(){
  if(!source)return;
  time(elapsed());
  frame=requestAnimationFrame(listenTick);
}
function audio(){return track ||= music(piece.keys)}
async function listen(){
  if(!piece)return;
  if(source){stop();return}
  status();
  const id=++revision;
  try {
    speaker ||= new (window.AudioContext||window.webkitAudioContext)();
    const ready=speaker.resume();
    const channels=audio();
    await ready;
    if(id!==revision)return;
    if(speaker.state!=='running')throw Error('audio');
    const b=speaker.createBuffer(2,rate*duration,rate);
    b.copyToChannel(channels[0],0);b.copyToChannel(channels[1],1);
    const node=speaker.createBufferSource();
    node.buffer=b;node.connect(speaker.destination);
    node.onended=()=>{if(source===node)stop(true)};
    source=node;began=speaker.currentTime+.035;
    node.start(began);label();listenTick();redraw?.();
  }catch{
    stop();status(say('请在船票里下载 WAV 试听。','Print a ticket to save the WAV instead.'));
  }
}
function download(blob,ext) {
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download='Whale-Ferry-'+piece.keys.join('')+'.'+ext;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
async function stamp(){
  if (!piece || print.disabled)return;
  const id=++revision;
  print.disabled=true;
  try {
    const sea=$('sea');
    await sea.decode();
    if(id!==revision)return;
    const card=drawCard(document.createElement('canvas'),sea,piece,en);
    const png=await new Promise(resolve=>card.toBlob(resolve,'image/png'));
    if(id!==revision)return;
    if(!png)throw Error('png');
    pngBlob=png;
    $('proof').src=previewURL=URL.createObjectURL(pngBlob);
    $('manual').hidden=true;
    $('copy').textContent=piece.text?say(chinese.link,english.link):say('复制旋律链接','Copy melody link');
    $('info').textContent=say(chinese.tip,english.tip);
    $('gift').showModal();
  }catch{
    status(say('冲印未完成，请重试。','Printing failed. Please try again.'));
  }finally{print.disabled=!piece}
}
async function copy(){
  const url=pageLink(piece,en);
  try{
    await navigator.clipboard.writeText(url);
    $('info').textContent=piece.text?say('链接已复制，收到的人能读到原文。','Link copied, including your text.'):say('已复制，只带旋律。','Copied. Melody only.');
  }catch{
    const field=$('manual');field.value=url;field.hidden=false;field.focus();field.select();
    $('info').textContent=say('请长按或用快捷键复制上方链接。','Copy the selected link above.');
  }
}
async function read(file){
  if(!file)return;
  const id=++revision;
  let url;
  try{
    if(file.size>16*1024**2||!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('size');
    const img=new Image();
    img.src=url=URL.createObjectURL(file);
    await img.decode();
    if(id!==revision)return;
    if(img.naturalWidth*img.naturalHeight>24000000)throw Error('size');
    receive(readCard(img));play.focus({preventScroll:true});
    status(say('已读回旋律。按「听这七秒」播放。','Ticket read. Press Play to listen.'));
  }catch{
    if(id===revision)status(say('没认出票孔，请用未裁剪的完整船票。','Use an uncropped Seven Seconds ticket.'));
  }finally{if(url)URL.revokeObjectURL(url)}
}
$('locale').onclick=()=>{en=!en;translate()};
$('edit').onclick=()=>{
  if(imported||untouched){imported=untouched=false;input.value='';render()}
  input.focus();input.select();
};
input.addEventListener('focus',()=>{if(untouched)input.select()});
input.addEventListener('input',e=>{untouched=false;if(!e.isComposing)render()});
input.addEventListener('compositionend',()=>{untouched=false;render()});
input.addEventListener('keydown',e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();input.blur();listen()}});
$('how').onclick=()=>$('about').showModal();
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom))dialog.close();
  });
}
$('gift').addEventListener('close',()=>{
  if(previewURL)URL.revokeObjectURL(previewURL);
  $('proof').removeAttribute('src');pngBlob=previewURL=null;
});
play.onclick=listen;print.onclick=stamp;
$('png').onclick=()=>{if(pngBlob)download(pngBlob,'png')};
$('wav').onclick=()=>download(master(audio()),'wav');
$('copy').onclick=copy;
$('upload').onclick=()=>$('file').click();
$('file').onchange=e=>{read(e.target.files[0]);e.target.value=''};
const overlay=document.querySelector('.drop');
window.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files'))return;
  e.preventDefault();
  if(!document.querySelector('dialog[open]'))overlay.hidden=false;
});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)overlay.hidden=true});
window.addEventListener('drop',e=>{
  e.preventDefault();overlay.hidden=true;
  if(!document.querySelector('dialog[open]'))read(e.dataTransfer.files[0]);
});
window.addEventListener('hashchange',()=>{document.querySelector('dialog[open]')?.close();openHash()});
window.addEventListener('pagehide',()=>{revision++;stop()});
translate();openHash();
redraw=night($('sky'),()=>({elapsed:elapsed(),keys:piece?.keys,captions:piece?.captions}));
