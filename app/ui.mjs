import {say} from './announce.mjs';
import {AlbumLeaves} from './cabinet.mjs';
import {PI,TAU,min,max,abs,cl,sm,exp,mix,rnd,bell} from '../engine/loom.mjs';
import {count,labels,stationKeys,locales} from './voyage.mjs';
import {glyph,emboss} from './etch.mjs';
import {units,proper} from './glyphs.mjs';
import {tones,legend,song} from './instruments/law.mjs';
import {Leads,pointAt} from './fly.mjs';
import {Marks} from './marks.mjs';
import {canvas,asPng,saveFile} from './cards.mjs';
export const $=id=>document.getElementById(id);
const all=s=>Array.from(document.querySelectorAll(s));
export const action=name=>document.querySelector('button[data-act="'+name+'"]');
const label=(b,msg)=>{if(b.querySelector('span'))b.querySelector('span').textContent=msg;else b.textContent=msg};
const flip=(el,name)=>{el.querySelector('i').innerHTML=glyph(name)};
const off=(b,disable=true)=>{b.hidden=!!disable};
const selected=(b,k)=>b.setAttribute('aria-pressed',k?'true':'false');
const show=(e,a)=>{e.hidden=!a};
const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
function tipOn(b,label){b.title=label;b.setAttribute('aria-label',label)}
export class View{
 constructor(host,data){
  this.host=host;this.v=host.v;this.marks=new Marks($('traces'));this.pins=new Leads();
  this.pages=all('.page');this.opacity=0;this.messageUntil=-1;this.timeLast=-1;this.helpEnds=0;
  this.plate=$('toy').getContext('2d');this.inkScale=2;this.beats=all('#stones u');
  this.currentPage='';this.ready=false;this.chapter=0;this.noteTime=0;this.picPage=false;this.urls=[];
  this.announceTimer=0;
  emboss();
  $('title').src=data.name;$('signature').src=data.seal;
  this.leaves=new AlbumLeaves(host);
  this.populate();
 }
 populate(){
  this.isCoarse=matchMedia('(pointer:coarse)').matches;
  if(this.isCoarse)set('gesture','单指环顾，双指缩放');
  show($('full'),!!document.fullscreenEnabled);
  this.setMeta();this.updateSettings();
  document.addEventListener('fullscreenchange',()=>{
   flip($('full'),document.fullscreenElement?'collapse':'full');
   tipOn($('full'),document.fullscreenElement?'退出全屏':'全屏')
  });
  $('words').addEventListener('input',e=>{if(!e.isComposing)this.measure()});
  $('words').addEventListener('compositionend',()=>this.measure());
  for(const d of all('dialog')){
   d.addEventListener('click',e=>{
    if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)this.close()}
   });
   d.addEventListener('cancel',e=>{e.preventDefault();this.close()})
  }
 }
 setMeta(){
  const flat=!!this.host.flat;this.host.studio?.refresh();
  this.available=flat?locales.filter(([key])=>['sea','train','post','eye','calf','horn','time','rear'].includes(key)):locales;
  $('angle').replaceChildren(...this.available.map(([id,txt])=>new Option(txt,id)));
  show($('riddlehelp'),!flat);show($('auto'),!flat);show($('parts'),!flat);show($('resetcam'),!flat);
  $('quality').disabled=flat;
  set('edition',flat?'画册版　·　静帧夜航':'');
  if(flat){
   set('gesture','点亮三个地名，打开机关');
   set('keys-help','此处为画册版。使用左右箭头可以看不同的静帧。若要自由转动、乘车和拆看，请在支持 WebGL 2 的浏览器中打开。')
  }
 }
 updateSettings(){
  const {muted,calm,quality}=this.v.settings;
  const quiet=muted||!this.host.ear.ready;
  $('sound').toggleAttribute('data-off',quiet);
  tipOn($('sound'),quiet?'打开声音 · M':'静音 · M');selected($('sound'),!quiet);
  $('volume').checked=!muted;$('calm').checked=calm;$('quality').value=quality;
  document.body.toggleAttribute('data-calm',calm);
  let p=this.v.persisted?'进度与回信保存在当前浏览器的本地存储里。':'当前浏览器阻止了本地存储，关闭后进度可能丢失。';
  if(this.host.flat)p+=' 正在使用静帧画册版。';
  else p+=' 可以调低画面细节，减轻设备负担。';
  set('available',p);
 }
 measure(){
  let box=$('words'),a=units(box.value);
  if(a.length>18)box.value=a.slice(0,18).join('');
  set('counter',min(a.length,18)+' / 18')
 }
 resize(w,h,dpr){
  this.w=w;this.h=h;this.marks.resize(w,h,dpr);
  const rect=$('die').getBoundingClientRect(),r=cl(Math.ceil(max(rect.width,rect.height)*dpr/64)*64,640,1536);
  if(r!==$('toy').width){$('toy').width=$('toy').height=r;this.inkScale=r/720}
  if(this.v.mode==='atlas')this.leaves.refresh();
  this.pins.refresh();this.clockTarget();
  this.layoutWidth=w;this.layoutHeight=h
 }
 clockTarget(){
  const x=$('second').getBoundingClientRect();
  this.hour={x:x.left+x.width/2,y:x.top+x.height/2}
 }
 setLens(){
  $('angle').value=this.v.site;
  const found=this.available.find(([k])=>k===this.v.site);
  set('angle-name',found?found[1]:'鲸背全景');
  selected($('auto'),this.v.auto);
  $('sky').value=String(Math.round(this.v.day*1000))
 }
 setStory(){
  const v=this.v;
  for(let [i,el] of all('.call').entries()){
   let done=!!(v.log.mask&(1<<i));
   el.toggleAttribute('data-done',done);
   el.setAttribute('aria-label',labels[i].name+(done?'，已点亮，重新游玩':'，打开机关'))
  }
  const n=count(v.log.mask);let allLit=n===3;
  show($('last'),allLit);show($('gesture'),!allLit);show($('advice'),!allLit);
  set('advice',['点亮三处灯火，找回六秒。','还有两盏灯，等你去点。','再点亮一盏，就到最后一秒。',''][n]);
 }
 setDevice(){
  const v=this.v,i=v.subject,a=labels[i],free=v.free,piano=free&&i===1;
  set('instrument-title',piano?'自由演奏':a.place);
  set('plot',piano?'把六个音，编成自己的曲子。':free&&i===0?'换一条路，再走一趟。':a.line);
  const alt=this.isCoarse?'在键盘上轻扫，或用手指轻点琴键。':'按 A S D J K L，或在琴键上拖动。';
  const instructions=piano?alt+' 点喇叭可以听回声。':a.instruction;
  set('instructions',instructions);
  const info=[
   '方向键选转盘，空格转动。右键反向旋转。',
   '琴键对应 A S D J K L，按空格重听。',
   '上下选择圆环，左右转动。'
  ];
  $('toy').setAttribute('aria-label',a.place+'。'+info[i]);
  show($('helper'),!piano);show($('recorder'),piano);
  selected(action('assist'),false);label(action('assist'),'请邮差帮忙');label($('retry'),free&&i===0?'换一张':'复原');
  this.defaultHint=piano&&!v.log.found&&!this.host.flat?'照纸带弹一遍，找到第二封信。':piano?'录音只记琴键，不用麦克风。':a.hint;
  if(i===1&&!piano&&this.isCoarse)this.defaultHint='弹错一个音也没关系，接着上一个音继续。';
  if(i===0&&!this.isCoarse)this.defaultHint='跟着金线找断轨。右键可以反转。';
  if(i===2&&this.isCoarse)this.defaultHint='拖动圆环，或点左右半圈。由外往内调。';
  this.hint('',0);this.updateRec();say(v);
 }
 updateRec(){
  const h=this.host,rec=h.recording,k=h.notes.length;
  const unlocked=this.v.log.found&&this.v.free&&this.v.subject===1&&!h.flat;
  show($('star-letter'),unlocked&&!rec);
  show($('feedback'),!unlocked||rec);
  if(unlocked)set('plot','惊　艳　我　一　下　？');
  selected($('rec'),rec);flip($('rec'),rec?'stop':'record');label($('rec'),rec?'停下':'录一段');
  const play=this.v.machine?.playing&&!this.v.machine?.mimic;
  $('listen').disabled=$('song-save').disabled=rec||!k;
  label($('listen'),play?'停止':'回放');flip($('listen'),play?'stop':'play');
 }
 scene(from,to){
  const v=this.v;
  this.currentPage=to;this.marks.reset();this.messageUntil=-1;
  $('tip').classList.remove('up');
  document.body.dataset.mode=to;
  if(this.host.harbor)this.host.harbor.relabel(to);
  const active=document.activeElement;
  if(active instanceof HTMLElement&&active!==document.body)active.blur();
  this.pages.forEach(p=>{
   const live=p.dataset.view.split(' ').includes(to);
   p.classList.toggle('live',live);p.inert=!live;p.setAttribute('aria-hidden',live?'false':'true')
  });
  const back=['instrument','roam','write','atlas','orbit'].includes(to);
  show($('back'),back);show($('home'),!back&&!['intro','sunrise','award'].includes(to));
  if(back)label($('back'),to==='orbit'?'回到琴边':to==='atlas'?'回到航行':to==='roam'?({cover:'回到封面',reply:'回到桌前',deck:'回到鲸背'}[v.origin]||'回到封面'):to==='instrument'&&v.returnTo==='roam'?'回到风景':'回到鲸背');
  if(this.host.harbor&&back&&to==='roam'&&v.origin==='cover')label($('back'),'回到渡口');
  show($('clock'),['deck','write','award','instrument'].includes(to)&&!v.display&&!(to==='award'&&v.free));
  $('mast').classList.toggle('film',['award','intro','sunrise'].includes(to));
  if(to==='cover'){
   label($('start'),v.log.stamped?'查看回信':v.log.awake?'继续夜航':'登鲸夜航');
   show($('again'),v.log.awake||v.log.stamped);
  }
  if(to==='deck')this.setStory();
  if(to==='instrument')this.setDevice();
  if(to==='roam')this.setLens();
  if(to==='atlas')this.leaves.prepare();
  if(to==='write'){
   $('words').value=v.log.post;this.measure();
   set('secret',v.persisted?'信只留在这台设备上。':'当前浏览器没有开启本地存储，请记得保存明信片。')
  }
  if(to==='reply')set('response','已送达，早安。');
  if(to==='intro'||to==='sunrise'||to==='award'){
   label($('skip'),to==='award'?'继续':'跳过');set('subtitle','');$('subtitle').style.opacity=0
  }
  this.timeLast=-1;this.clock();this.resize(innerWidth,innerHeight,devicePixelRatio||1);
  if(to==='roam'&&from!=='instrument'&&from!=='atlas'){
   if(this.host.flat)this.tip('点上方箭头，翻阅不同的景别。',4);
   else this.tip(this.isCoarse?'双指缩放，点上方「鲸背全景」切换视角。':'拖动环顾，滚轮靠近。试着坐上夜班车。',4.68)
  }
 }
 clock(){
  const q=this.v.seconds;
  if(q===this.timeLast)return;
  set('second',String(q%60).padStart(2,'0'));set('minute',q===60?'00':'59');set('hour',q===60?'00':'23');
  this.beats.forEach((e,i)=>e.classList.toggle('on',i<q-53));
  $('clock').setAttribute('aria-label','离明天还有'+(60-q)+'秒');
  if(this.timeLast>0&&!this.v.calm){
   $('second').classList.remove('jolt');void $('second').offsetWidth;$('second').classList.add('jolt');
  }
  this.timeLast=q;this.clockTarget()
 }
 tip(msg,life=2.841){
  set('tip',msg);this.messageUntil=this.v.now+life;$('tip').classList.toggle('up',!!msg)
 }
 hint(msg,duration=4.127){
  this.helpEnds=this.v.now+duration;
  $('feedback').classList.toggle('important',!!msg);
  set('feedback',msg||this.defaultHint||'')
 }
 tick(th,dt){
  const v=this.v,t=v.age,mode=v.mode;
  this.clock();this.pins.render(th,v,dt);
  if(v.now>=this.messageUntil)$('tip').classList.remove('up');
  if(mode==='atlas')this.leaves.mark(th);
  if(mode==='deck'){show($('straight'),v.helm.dirty&&!this.host.flat)}
  if(mode==='instrument'&&v.machine){
   const g=this.plate,k=this.inkScale;
   g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,720,720);g.lineJoin='round';g.lineCap='round';
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
   v.machine.draw(g);
   if(v.now>=this.helpEnds){this.hint('',1e9)}
  }
  this.marks.wipe();this.marks.sparks(v.now);
  if(mode==='intro'){
   let p=t<3.31?'':t<6.086?'昨夜　23:59:53':'离明天，还差七秒。';
   const q=t<6.086?sm(3.291,3.818,t)*sm(6.02,5.47,t):sm(6.13,6.83,t)*sm(10.47,9.43,t);
   set('subtitle',p);$('subtitle').style.opacity=q;
   if(!this.host.flat&&!v.calm)this.marks.period(v.letter,th)
  }
  if(mode==='award'){
   set('subtitle',labels[v.subject].post);$('subtitle').style.opacity=sm(.746,1.231,t)*sm(4.821,4.133,t);
   if(!v.free&&!v.calm)this.marks.transfer(v.subject,t,th,this.hour)
  }
  if(mode==='sunrise'){
   if(!this.host.flat&&!v.calm)this.marks.land(t,th,this.host.payload.tips);
   set('subtitle','');$('subtitle').style.opacity=0
  }
 }
 onEvent(type,a){
  const v=this.v;
  switch(type){
   case 'parcel':this.updateRec();break;
   case 'scene':this.scene(a.from,a.to);break;
   case 'lens':case 'auto':this.setLens();break;
   case 'leaf':
    this.leaves.prepare();
    if(!v.calm)$('curtain').animate([{opacity:.83,backgroundColor:'#e7ddbf'},{opacity:0,backgroundColor:'#e7ddbf'}],{duration:521,easing:'ease-out'});
    break;
   case 'assist':this.assistUI();break;
   case 'tip':this.assistUI(false);this.hint(a.message,6);break;
   case 'step':
    if(!v.assisting){
     say(v,a);
     if(v.machine.trace.arrived&&!v.machine.trace.solved)this.hint('到站了，还有信没带上。换条路经过两封信。',4.39);
     else if(a.delta>0)this.hint(a.mail===1?'第一封信接上了。':'两封信都在路上，继续接到「到」站。',2.21);
     else this.hint('',0)
    }
    break;
   case 'demo':if(v.free)this.updateRec();break;
   case 'note':
    if(!a.demo&&!v.assisting)say(v,a);
    if(a.free){this.updateRec();break}
    if(a.demo||v.assisting)break;
    if(!a.success)this.hint('上一个音还在。接下来找「'+tones[song[a.progress]]+'」。',2.921);
    else this.hint(a.progress+' / 6　'+tones[a.id],1.871);
    break;
   case 'crank':
    if(!v.assisting)say(v,a);
    if(!v.assisting)this.hint(a.aligned?'对齐了 '+a.locks+' 圈。':v.machine.activeMessage||'',a.aligned?1.879:.37);
    break;
   case 'resolve':
    this.assistUI(false);
    this.hint(['通车了。','听，这就是你最初问我的那句话。','日光从缝隙里漏了出来。'][v.subject],6.671);
    show($('helper'),false);break;
   case 'mail':this.hint(a.num===1?'第一封信，上车。':'两封信，收齐。',7);break;
  }
 }
 assistUI(hint=true){
  const b=action('assist'),on=this.v.assisting;
  label(b,on?'自己来':'请邮差帮忙');selected(b,on);
  if(hint)this.hint(on?'邮差正在帮忙，随时可以接手。':'',on?300:0)
 }
 modal(id){
  let active=document.querySelector('dialog[open]');
  if(active)active.close();
  const dialog=$(id);this.host.freeze(true);dialog.showModal();dialog.scrollTop=0;
  if(id==='book'){
   this.host.studio?.refresh();this.host.parcels?.update();this.openTab(this.chapter);this.updateSettings();
   if(!this.host.flat){
    const during=this.v.mode==='orbit';
    set('riddlehelp',during?'点圆点增减音符。一圈有十六拍，转两圈会听见不同的和声。「用我的录音」会把你在铜管琴弹过的一段铺满一圈。':'车上还有一封信。在「只看风景」里点「弹琴」，按纸带上的图案弹一遍就能拆开。明信片上的邮编也能弹。');
    set('keys-help',during?'刻谱时，左右键换拍，上下键换音，空格点亮或熄灭。按 Esc 回到星球，再按一次回到琴边。':'拖动环顾，滚轮或双指缩放。按住 Shift 拖动可以平移。数字键 1 至 3 进站，方向键移动，空格确认，Esc 返回，M 切换声音。')
   }
  }
 }
 openTab(j){
  this.chapter=j;all('.chapter').forEach((p,i)=>show(p,i===j));
  all('[data-act=chapter]').forEach((b,i)=>selected(b,i===j));
 }
 close(){
  if(this.host.harbor?.filmOn){this.host.harbor.dismiss();return}
  if(this.host.parcels?.active){this.host.parcels.leave();return}
  if(this.host.studio?.active){this.host.studio.leave();return}
  for(let d of all('dialog[open]'))d.close();
  this.host.freeze(false);
  if(this.urls.length){
   $('proof').removeAttribute('src');for(let x of this.urls)URL.revokeObjectURL(x);this.urls.length=0;
   this.previewBlob=null;this.frontBack=null;
  }
 }
 async preview(c,postcard=false,graphic=null){
  let blob=await asPng(c);
  this.previewBlob=blob;this.previewName=postcard?'鲸渡 · 夜航明信片.png':'鲸渡 · '+(this.available.find(([s])=>s===this.v.site)?.[1]||'月海')+'.png';
  const makeURL=b=>{let u=URL.createObjectURL(b);this.urls.push(u);return u};
  this.frontBack=[];this.front=false;
  if(postcard){
   for(let y of [77,1443]){
    let t=canvas(2400,1310);t.getContext('2d').drawImage(c,77,y,2400,1310,0,0,2400,1310);this.frontBack.push(makeURL(await asPng(t)))
   }
  }else this.frontBack.push(makeURL(blob));
  $('proof').src=this.frontBack[0];$('proof').alt=postcard?'夜航邮局明信片正面':'鲸背城风景照';
  show($('adjust'),postcard);label($('adjust'),'翻到背面');
  set('proof-title',postcard?'夜航邮局　·　明信片':'夜航邮局　·　风景照');
  label($('save'),postcard?'保存正反面':'保存照片');
  set('proof-legend',postcard?'一张图含正反两面，沿虚线对折。':c.width+' × '+c.height+'　·　PNG');
  if(graphic){
   this.previewName='鲸渡 · '+graphic+'.png';set('proof-title','夜航邮局　·　'+graphic);
   $('proof').alt=graphic;label($('save'),'保存图纸');
  }
  const orbital=this.v.mode==='orbit';if(orbital){this.previewName='鲸渡 · 第二封信.png';set('proof-title','夜航邮局　·　第二封信')}
  const booth=this.host.studio;
  label($('make-film'),orbital?'拍下这首曲子':'做成短片');
  show($('make-film'),(!orbital||booth?.filmSong)&&!graphic&&booth?.available&&!this.host.flat);
  this.host.parcels?.update();show($('parcel-proof'),postcard||orbital);
  this.modal('preview')
 }
 flip(){
  if(this.frontBack?.length<2)return;
  this.front=!this.front;
  $('proof').src=this.frontBack[Number(this.front)];
  $('proof').alt=this.front?'夜航邮局明信片背面':'夜航邮局明信片正面';
  label($('adjust'),this.front?'翻到正面':'翻到背面');
  if(!this.v.calm)$('proof').animate([{opacity:.51,transform:'rotateY(72deg)'},{opacity:1,transform:'none'}],{duration:416,easing:'cubic-bezier(.24,.514,.28,.995)'})
 }
 save(){if(this.previewBlob)saveFile(this.previewBlob,this.previewName)}
}
