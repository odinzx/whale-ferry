// A little editing table. Everything shares the live theatre's original
// assets. The voyage pauses while the projector borrows its render target.
import {DiscCamera,groovePaper,orchestration,voyageTime} from './sidereal.mjs';
import {FilmCamera,placards,viewBox} from './postscript.mjs';
import {assemble,pictureConfig,soundConfig,includesVideo,expose,timing,encodeSound} from './negative.mjs';
import {setting,pluck,score} from './cantilena.mjs';
import {saveFile} from './cards.mjs';
import {proper,units} from './glyphs.mjs';
import {min,max,abs,cl,sm,rnd,exp,mix,PI,TAU} from '../engine/loom.mjs';
import {serif} from './instruments/brass.mjs';
import {glyph} from './etch.mjs';
const $=id=>document.getElementById(id);
const display=(id,shown)=>{$(id).hidden=!shown};
const set=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
const pressed=(button,t)=>button.setAttribute('aria-pressed',t?'true':'false');
const pack=x=>String(x).padStart(2,'0');
const mmss=i=>pack(Math.floor(i/1440))+' ∶ '+pack(Math.floor(i/24)%60);
const seconds=i=>Math.round(i/24*10)/10;
const fulltime=i=>Math.floor(i/24)+' 秒 '+i%24+' 帧';

const example='我想把这一小片海，寄给你。';

function punch(el,notes,clock=-10){
 const g=el.getContext('2d'),w=el.width,h=el.height;
 g.clearRect(0,0,w,h);
 const r=rnd(4191);
 const n=notes.length,step=866/max(1,n),margin=58+step*.5;
 // Each column has nine possible holes, and the character is always below its note.
 const coord=(x,y)=>[margin+x*step,111-y*10.63];
 const line=(a,b,c,d,weight,color)=>{
  g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.strokeStyle=color;g.lineWidth=weight;g.stroke()
 };
 for(let j=0;j<1500;j++){g.fillStyle=j%2?'#77462415':'#fff5d22a';g.fillRect(r()*w,r()*h,1.3+r()*1.83,r()*1.4+.6)}
 const F='#77462277',K='#193d3d',R='#a14023';
 for(let j=0;j<9;j++){
  let e=coord(0,j)[1];line(37,e,w-26,e,j%2?1.18:1.5,j%2?'#7950264b':'#79432670')
 }
 for(let i=0;i<31;i++){
  let x=41+i*29.73;
  g.fillStyle=F;g.fillRect(x,10,11.6,5.4);g.fillRect(x,172,11.6,5.4)
 }
 g.textBaseline='middle';g.textAlign='center';g.font='600 33px '+serif;
 for(let i=0;i<n;i++){
  const {id,char,t}=notes[i],a=clock-t;
  const [x,y]=coord(i,id);
  const bump=a>=0?exp(-a*5.621):0;
  g.fillStyle=bump>.133?R:K;
  if(n>1&&i>0)line(x-.5*step,22,x-.5*step,118,1.21,'#71442045');
  if(bump>.014){
   g.save();g.globalAlpha=bump*.437;
   g.fillRect(x-min(step*.37,27),22,min(step*.74,54),144);g.restore()
  }
  g.fillText(char,x,145,min(42,step*.834));
  g.beginPath();g.arc(x,y,10+bump*3,0,TAU);g.fillStyle='#fff1be';g.fill();
  g.fillStyle=bump>.371?R:K;
  g.beginPath();g.arc(x,y,8.535+bump*3.94,0,TAU);g.fill()
 }
 if(clock>=0){
  let i=0;
  while(i<n-1&&clock>=notes[i+1].t)i++;
  let x=clock<notes[0].t?margin:coord(i,0)[0]+step*cl((clock-notes[i].t)/((notes[i+1]?.t??(notes[i].t+.971))-notes[i].t),0,i<n-1?1:.41);
  line(x,5,x,180,2.661,'#ad2b18');
  g.beginPath();g.moveTo(x-12,0);g.lineTo(x+12,0);g.lineTo(x,15);g.fillStyle='#b33818';g.fill()
 }
}
export class Projector{
 constructor(host){
  this.host=host;this.popup=$('projector');this.index=0;this.active=false;this.stored=null;this.source=null;
  this.available=includesVideo();this.timebase=timing;
  this.config=null;this.filmSong=false;
  if(this.available)soundConfig().then(config=>{
   this.config=config;this.filmSong=!!config;
   this.refresh()
  });
  this.frame=181;this.sound=null;this.epoch=0;
  this.shapes=Array.from(document.querySelectorAll('#shapes button'));
  $('inscription').addEventListener('input',e=>{if(!e.isComposing)this.edit()});
  $('inscription').addEventListener('compositionend',()=>this.edit());
  $('inscription').addEventListener('keydown',e=>{
   if(!e.isComposing&&e.key==='Enter'){e.preventDefault();e.currentTarget.blur();this.at(this.startFrame)}
  });
  $('screen').addEventListener('play',()=>{if(this.active)this.stop()});
  $('spool').addEventListener('input',e=>this.at(+e.target.value));
  document.addEventListener('visibilitychange',()=>{
   if(this.active&&document.hidden){this.stop();$('screen').pause()}
  });
  this.refresh();
 }
 refresh(){
  const visible=this.available&&!this.host.flat;
  const stars=this.host.v.mode==='orbit';
  display('film-invite',visible);display('film-book',visible&&(!stars||this.filmSong));
  $('film-book').querySelector('span').textContent=stars?'拍下这首曲子':'去放映室做短片';
 }
 open(){
  if(this.active||!this.available||this.host.flat||this.host.busy)return;
  const h=this.host;
  if(document.querySelector('dialog[open]'))h.view.close();
  this.active=true;this.epoch++;this.resetVideo();
  h.freeze(true);h.lock=true;
  const stars=this.stars=h.v.mode==='orbit'&&this.filmSong;
  const record=stars?this.storedDisc:this.stored;
  const prompt=stars?'你睡着以后，我找到了问号的背面。':example;
  this.raw=record?.text??(h.v.log.stamped?h.v.log.post:prompt);
  this.index=record?.shape??(h.th.mobile?1:0);
  this.timebase=stars?voyageTime:timing;
  this.row=stars?h.v.cosmos.row.slice():null;
  this.startFrame=stars?771:181;
  this.channels=null;
  this.audioConfig=this.config;this.frame=this.startFrame;this.still=null;
  this.movieClass=stars?DiscCamera:FilmCamera;
  this.popup.dataset.kind=stars?'stars':'letter';
  set('screen-title',stars?'一张星环唱片':'一封会唱的信');
  set('copy-label',stars?'片尾想留的话':'想让鲸捎去的话');
  set('strip-end',mmss(this.timebase.nFrames));
  $('spool').max=this.timebase.nFrames-1;
  $('screen').setAttribute('aria-label',this.timebase.seconds+' 秒有声短片');
  $('screen-booth').setAttribute('aria-label',stars?'星环试映':'信件试映');
  $('inscription').placeholder=stars?'留白，片尾只听音乐':'留白，就写一个「早」';
  $('retake').querySelector('span').textContent=stars?'重拍':'再写一封';
  $('rollScore').setAttribute('aria-label',stars?'试听两圈星环唱片':'试听这句话的旋律');
  $('piano-roll').setAttribute('aria-label',stars?'六个音道的星环乐谱':'从字句写成的打孔乐谱');
  $('inscription').value=this.raw;
  h.view.modal('projector');
  this.edit(true);this.phase('set');this.format(this.index,true);
  const aperture=this.epoch;
  soundConfig().then(cfg=>{
   if(this.epoch!==aperture)return;
   this.audioConfig=cfg;this.explain()
  });
 }
 explain(){
  if(this.stars){set('strip-meaning','序曲之后，星环把你的旋律转两圈。');return}
  const empty=!this.words;
  const text=empty?'留白时，鲸会唱起最初的六个音。':this.audioConfig?'换一个字，旋律也会跟着变。':'可试听字句旋律。导出使用夜航主题曲。';
  set('strip-meaning',text)
 }
 phase(which){
  this.state=which;this.popup.dataset.state=which;
  const running=which==='busy',finished=which==='ready',editable=which==='set';
  display('still',!finished);display('screen',finished);
  $('inscription').disabled=$('spool').disabled=!editable;
  this.shapes.forEach(s=>s.disabled=!editable);
  $('rollScore').disabled=running;
  display('develop',!finished);display('tear',running);display('retake',finished);display('take-film',finished);
  $('develop').disabled=!editable;
  $('develop').querySelector('span').textContent=running?'冲印中':'生成短片';
  if(editable)set('print-note','影片只在这台设备上生成。');
  if(running)set('print-note','请让放映室保持在前台，随时可以取消。');
 }
 edit(skip=false){
  if(!this.active||!skip&&this.state!=='set')return;
  let input=$('inscription'),parts=units(input.value);
  if(parts.length>18)input.value=parts.slice(0,18).join('');
  this.raw=input.value;
  this.words=proper(this.raw);
  this.notes=this.stars?null:setting(this.words);
  set('howmany',units(this.words).length+' / 18');
  this.stop();
  this.explain();
  clearTimeout(this.timer);
  if(skip)return;
  this.frame=this.startFrame;
  this.timer=setTimeout(()=>this.offer(),121)
 }
 resetVideo(){
  const screen=$('screen');
  screen.pause();screen.removeAttribute('src');screen.removeAttribute('poster');
  if(this.url){screen.load();URL.revokeObjectURL(this.url)}
  this.url=null;this.blob=null
 }
 leave(lost=false){
  if(!this.active)return;
  const h=this.host;
  this.active=false;this.epoch++;clearTimeout(this.timer);
  this.task?.abort();this.task=null;
  this.stop();this.resetVideo();this.still=null;this.popup.close();
  this[this.stars?'storedDisc':'stored']={shape:this.index,text:this.raw};
  this.channels=null;this.row=null;
  h.lock=false;
  if(!lost)h.resize();
  h.freeze(false)
 }
 format(i,first=false){
  if(!this.active||this.state!=='set'||!first&&i===this.index)return;
  this.index=i;this.popup.dataset.aspect=i;
  this.shapes.forEach((el,j)=>pressed(el,i===j));
  this.offer()
 }
 offer(){
  if(!this.active||this.state!=='set')return;
  clearTimeout(this.timer);
  let [w,h]=viewBox(this.index,true);
  try{
   this.still=new this.movieClass(this.host,w,h,this.words,this.host.th.mobile?0:4,this.row);
   this.at(this.frame);
   const dims=viewBox(this.index,this.host.th.mobile);
   set('strip-info',dims[0]+' × '+dims[1]+'　·　24 帧／秒　·　MP4');
  }catch(e){
   if(__DEBUG__)console.warn(e);
   set('strip-info','暂时无法试映。')
  }
 }
 paint(c,i){
  let v=$('still');
  if(v.width!==c.width||v.height!==c.height){v.width=c.width;v.height=c.height}
  v.getContext('2d',{alpha:false}).drawImage(c,0,0);
  const s=$('spool');s.value=i;s.setAttribute('aria-valuetext',fulltime(i));
  s.style.setProperty('--film',(i/(this.timebase.nFrames-1)*100).toFixed(3)+'%');
  set('leader',mmss(i));
 }
 at(i){
  if(!this.active||this.state!=='set'||!this.still)return;
  this.frame=i;this.paint(this.still.draw(i/24),i);
 }
 stop(){
  if(this.sound){
   const st=this.sound;this.sound=null;
   if(st.ctx.state!=='closed')st.ctx.close().catch(()=>{});
   cancelAnimationFrame(st.id);
   $('test-key').querySelector('i').innerHTML=glyph('play');
   $('test-key').querySelector('b').textContent='试听';
   $('rollScore').setAttribute('aria-label',this.stars?'试听两圈星环唱片':'试听这句话的旋律')
  }
  if(this.stars&&this.row)groovePaper($('piano-roll'),this.row);
  else if(this.notes)punch($('piano-roll'),this.notes)
 }
 getTake(){
  if(!this.channels)this.channels=orchestration(this.host.payload.planet,this.row);
  return this.channels
 }
 async playDisc(state){
  const c=state.ctx;
  const [L,R]=await this.getTake();
  if(this.sound!==state)return;
  const buf=c.createBuffer(2,L.length,48000);
  buf.copyToChannel(L,0);buf.copyToChannel(R,1);
  const node=c.createBufferSource(),gain=c.createGain();
  node.buffer=buf;node.connect(gain);gain.connect(c.destination);
  const start=c.currentTime+.037;
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(.73,start+.067);
  node.start(start,12);
  const paint=()=>{
   if(this.sound!==state)return;
   let t=c.currentTime-start+12;
   if(t>=36||c.state==='closed'){this.stop();return}
   groovePaper($('piano-roll'),this.row,t);
   state.id=requestAnimationFrame(paint)
  };
  paint()
 }
 async play(){
  if(this.sound){this.stop();return}
  if(!this.active||this.state==='busy')return;
  $('screen').pause();
  try{
   const C=window.AudioContext||window.webkitAudioContext,c=new C({latencyHint:'interactive'});
   const state=this.sound={ctx:c,id:0};
   $('test-key').querySelector('i').innerHTML=glyph('stop');
   $('test-key').querySelector('b').textContent='停止';
   $('rollScore').setAttribute('aria-label','停止试听');
   if(c.state!=='running')await c.resume();
   if(this.sound!==state)return;
   if(this.stars){await this.playDisc(state);return}
   const notes=this.notes,buffers=new Map();
   for(const n of notes){
    if(buffers.has(n.id))continue;
    const pcm=pluck(n.id);
    const b=c.createBuffer(1,pcm.length,48000);b.copyToChannel(pcm,0);buffers.set(n.id,b)
   }
   let time=c.currentTime+.054-notes[0].t,finish=notes.at(-1).t+1.97;
   const trim=c.createGain();trim.gain.value=.823;trim.connect(c.destination);
   for(let {id,t} of notes){
    for(let [offset,gain] of [[0,.731],[.292,.119],[.633,.048]]){
     const s=c.createBufferSource(),g=c.createGain();s.buffer=buffers.get(id);g.gain.value=gain;
     s.connect(g);g.connect(trim);s.start(time+t+offset)
    }
   }
   trim.gain.setValueAtTime(.823,time+finish-.737);trim.gain.linearRampToValueAtTime(0,time+finish);
   const pulse=()=>{
    if(state!==this.sound)return;
    const t=c.currentTime-time;
    if(t>=finish||c.state==='closed'){this.stop();return}
    punch($('piano-roll'),this.notes,t);state.id=requestAnimationFrame(pulse)
   };
   pulse()
  }catch{if(this.active){this.stop();set('print-note','这个窗口暂时无法试听。')}}
 }
 tear(){this.task?.abort()}
 retake(){
  if(this.state!=='ready')return;
  this.stop();this.resetVideo();this.phase('set');this.frame=this.startFrame;
  this.explain();this.offer();
  if(!this.host.th.mobile){$('inscription').focus();$('inscription').select()}
 }
 save(){
  if(!this.blob)return;
  saveFile(this.blob,(this.stars?'鲸渡 · 星环唱片 · ':'鲸渡 · 有声信笺 · ')+placards[this.index].name+'.mp4');
 }
 async develop(){
  if(!this.active||this.state!=='set')return;
  clearTimeout(this.timer);this.stop();
  this.phase('busy');this.still=null;
  $('screen').poster=$('still').toDataURL('image/jpeg',.897);
  const aperture=this.epoch,host=this.host,task=this.task=new AbortController();
  const {signal}=task;
  const verify=()=>{
   if(signal.aborted||this.epoch!==aperture||host.flat)throw new DOMException('Cancelled','AbortError')
  };
  let unsupported=false;
  try{
   set('strip-info','正在合奏配乐…');
   const cfg=await soundConfig();verify();
   let sound;
   if(this.stars){
    if(!cfg)throw Error('AAC unavailable');
    const channels=await this.getTake();verify();
    sound=await encodeSound(channels,cfg,signal)
   }else sound=await score(host.payload,this.notes,cfg,signal);
   verify();
   let file,w,h,problem=null;
   for(let pass=0;pass<2;pass++){
    [w,h]=viewBox(this.index,host.th.mobile||pass>0);
    const config=await pictureConfig(w,h,pass>0);
    verify();
    if(!config){unsupported=!problem;continue}
    try{
     const film=new this.movieClass(host,w,h,this.words,pass||host.th.mobile?0:4,this.row);
     const video=await expose(film.canvas,film.draw,config,signal,(fraction,i)=>{
      verify();
      this.paint(film.canvas,i);
      set('strip-info','第 '+(i+1)+' / '+this.timebase.nFrames+' 帧　·　'+Math.round(fraction*100)+'%');
      if(this.stars)groovePaper($('piano-roll'),this.row,i/24);
      else punch($('piano-roll'),this.notes,i/24>=this.notes[0].t&&i/24<this.notes.at(-1).t+.611?i/24:-20)
     },this.timebase);
     verify();file=assemble(video,sound,this.timebase);break;
    }catch(e){
     verify();problem=e;unsupported=false;
     if(__DEBUG__)console.warn('Pass',pass,e.message)
    }
   }
   verify();
   if(!file)throw problem||new Error('Unavailable');
   this.blob=file;
   this.url=URL.createObjectURL(file);
   this.task=null;this.phase('ready');
   const screen=$('screen');screen.muted=host.v.settings.muted;
   screen.src=this.url;screen.load();
   set('strip-info',w+' × '+h+'　·　'+this.timebase.seconds+' 秒　·　'+(file.size/1048576).toFixed(1)+' MB');
   set('print-note',this.stars?'可以先播放，再把这首曲子带走。':sound.static?'已配上夜航主题曲。点画面播放。':'可以先播放，再把这封信带走。');
   this.stop();
   // Let the reader decide when to hear the finished film.

  }catch(error){
   if(this.epoch!==aperture||!this.active)return;
   if(__DEBUG__&&error.name!=='AbortError')console.warn('Projector',error.message);
   this.task=null;this.phase('set');this.stop();this.offer();
   if(unsupported)set('print-note','这里无法编码 H.264。请用桌面版 Chrome 打开文件。');
   else if(error.name==='AbortError')set('print-note','本次冲印已取消。你的字还在。');
   else set('print-note','冲印没有完成。可以先关闭其他占用显卡的窗口。')
  }
 }
}
