// The compositor lives in an origin-isolated frame. Exports are built from
// clean paper in this realm, never from the state of an editing window.
import {wind,readStock} from '../forge/pocket.mjs';
import {address,valid,makeTexture} from '../parcel/stock.mjs';
import {saveFile,asPng} from './cards.mjs';
const $=id=>document.getElementById(id);
const marker='%%SEVEN_SECONDS%%';
export function enclose(template,params){
 const raw=new TextEncoder().encode(JSON.stringify(params));
 let binary='';for(let i=0;i<raw.length;i++)binary+=String.fromCharCode(raw[i]);
 if(!template.includes(marker))throw Error('Missing postmark');
 return template.replace(marker,()=>btoa(binary))
}
export class Parcels{
 constructor(host){
  this.h=host;this.active=false;this.draft=null;
  window.addEventListener('message',event=>this.receive(event))
 }
 update(){
  const orbit=this.h.v.mode==='orbit';
  for(let b of [$('parcel-book'),$('parcel-proof')]){
   const song=orbit&&this.h.v.cosmos?.row.some(Boolean);
   b.querySelector('span').textContent=b.id==='parcel-book'?
    (song?'把曲子装进发条信':'写一封发条信'):
    (song?'把这首曲子刻进八音匣':'把这句话刻进八音匣')
  }
 }
 open(greeting=null){
  const h=this.h,v=h.v;
  if(this.active||h.busy||h.studio.active||!h.payload.paper)return;
  const source=document.querySelector('dialog[open]')?.id;
  this.source=source==='book'||source==='preview'?source:'';
  this.priorFocus=document.activeElement;
  if(source)$(source).close();
  this.guest=!!greeting;
  this.active=true;h.freeze(true);
  this.loaded=false;
  const f=document.createElement('iframe');
  f.title=this.guest?'鲸渡 · 致睡醒的你':'鲸渡 · 写一封发条信';
  $('dispatch').setAttribute('aria-label',f.title);
  f.setAttribute('sandbox','allow-scripts');
  f.setAttribute('referrerpolicy','no-referrer');
  f.setAttribute('allow','autoplay');
  f.id='dispatch-frame';f.tabIndex=0;
  const stars=v.mode==='orbit'?v.cosmos.row:v.log.score;
  const stamp=valid(stars)&&stars.some(Boolean)?stars.slice():null;
  const original='睡个好觉。\n等你醒了，\n我们一起去海边。';
  const draft=this.draft?{...this.draft}:{to:'',from:'',line:v.log.post||original,mode:v.mode==='orbit'&&stamp?'orbit':'words'};
  if(v.mode==='orbit'&&stamp)draft.mode='orbit';
  const params=this.guest?{author:false,guest:true,embedded:true,muted:v.settings.muted,calm:v.settings.calm,note:greeting}:{author:true,embedded:true,muted:v.settings.muted,calm:v.settings.calm,stars:stamp,draft};
  if(!this.guest)params.foundry=!!$('negatives')&&typeof DecompressionStream==='function';
  this.sound=Boolean(v.settings.muted);
  this.frame=f;
  $('transit').textContent='正在打开发条信';
  $('dispatch-cancel').hidden=false;
  $('dispatch').removeAttribute('data-sent');
  f.srcdoc=enclose(h.payload.paper,params);
  $('dispatch').append(f);
  $('dispatch').showModal();
  this.timer=setTimeout(()=>{if(!this.loaded&&this.active)$('transit').textContent='若未打开，可先返回再试。'},7421)
 }
 receive(e){
  if(!this.active||!this.frame||e.source!==this.frame.contentWindow)return;
  const s=e.data;
  if(s?.from!=='NIGHT-063')return;
  if(this.guest&&!['ready','error','close','sound','unseal','hours'].includes(s.kind))return;
  const send=(kind)=>this.frame?.contentWindow?.postMessage({from:'FERRY-063',kind},'*');
  switch(s.kind){
   case 'ready':
    if(this.loaded)return;
    this.loaded=true;clearTimeout(this.timer);
    $('dispatch').setAttribute('data-sent','');
    $('dispatch-cancel').hidden=true;
    this.frame.focus();break;
   case 'error':clearTimeout(this.timer);$('transit').textContent='发条信未能打开，请换用新版浏览器。';break;
   case 'unseal':if(this.guest)this.h.harbor?.read();break;
   case 'hours':if(this.guest&&this.loaded)this.h.harbor?.nightbook(this);break;
   case 'close':this.leave();break;
   case 'sound':this.sound=!!s.muted;break;
   case 'draft':{
    if(!s.draft||typeof s.draft!=='object')return;
    const {to,from,line}=address(s.draft);
    this.draft={to,from,line,mode:['orbit','whale','words'].includes(s.draft.mode)?s.draft.mode:'words'};
    break
   }
   case 'model':{
    if(!this.loaded||this.making||!$('negatives')||!s.note||typeof s.note!=='object')return;
    const request=address(s.note);
    if(!request.line){send('cast-failed');break}
    const current=this.frame;
    this.making=current;
    this.printModel(request,current).then(ok=>{
     if(ok&&current===this.frame)send('cast')
    }).catch(err=>{
     if(__DEBUG__)console.warn('Casting',err);
     if(current===this.frame)send('cast-failed')
    }).finally(()=>{if(this.making===current)this.making=null});
    break
   }
   case 'seal':{
    if(!this.loaded||!s.note||typeof s.note!=='object')return;
    try{
     const note=address(s.note);
     if(!note.line)return;
     const name=(note.to||'收信人').replace(/[\\/<>*:?|"#%]/g,'·');
     const output=enclose(this.h.payload.paper,{note,author:false,embedded:false});
     saveFile(new Blob([output],{type:'text/html;charset=utf-8'}),'鲸渡 · 致'+name+'的发条信.html');
     send('saved')
    }catch{send('failed')}
    break
   }
  }
 }
 async printModel(note,current){
  const proof=makeTexture();
  proof.set(note);
  const png=await asPng(proof.surface);
  if(current!==this.frame)return false;
  const photo=new Uint8Array(await png.arrayBuffer());
  const src=readStock($('negatives'));
  const sculpture=await wind(src,note.score,photo);
  if(!this.active||current!==this.frame)return false;
  const name=(note.to||'收信人').replace(/[\\/<>*:?|"#%]/g,'·');
  saveFile(sculpture,'鲸渡 · 致'+name+'的八音匣.usdz');
  return true
 }
 leave(){
  if(!this.active)return;
  const h=this.h;
  this.active=false;this.making=null;clearTimeout(this.timer);
  this.frame?.contentWindow?.postMessage({from:'FERRY-063',kind:'close'},'*');
  this.frame?.remove();this.frame=null;
  $('dispatch').close();
  // The music switch on the gift is local to the gift. Turning it on to
  // audition a song does not silently change the voyage preferences.
  if(this.source){
   $(this.source).showModal();
   if(this.priorFocus?.isConnected)this.priorFocus.focus({preventScroll:true})
  }else{
   h.freeze(false);
   if(this.priorFocus?.isConnected)this.priorFocus.focus({preventScroll:true});
   if(this.guest)this.h.harbor?.land()
  }
  this.guest=false;
  this.priorFocus=null
 }
}
