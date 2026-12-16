import {PI,TAU,cos,sin,exp,abs,floor,hypot,min,max,cl,sm,mix,bell,mod} from '../engine/loom.mjs';
import {bindNight} from './nightbook.mjs';
import {Plinth} from './plinth.mjs';
import {Observatory,mount} from './observatory.mjs';
import {glyph} from '../app/etch.mjs';
import {asPng,saveFile} from '../app/cards.mjs';
import {song} from '../app/instruments/law.mjs';
const $=id=>document.getElementById(id),root=document.body;
const icon=(id,code)=>{$(id).querySelector('i').innerHTML=glyph(code)};
const title=(id,t)=>{$(id).title=t;$(id).setAttribute('aria-label',t)};
const text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
const now=()=>performance.now()/1e3;
const pad=n=>String(n).padStart(2,'0');
const angle=(date)=>date.getHours()*3600+date.getMinutes()*60+date.getSeconds()+date.getMilliseconds()*.001;
const dayNow=n=>sm(4.82,7.63,n/3600)*sm(19.37,16.82,n/3600);
const skies=['月夜','霞光','晨曦','随时间'];
const dayFor=(n,mode)=>[0,.482,1,dayNow(n)][mode];
const contents=[
 ['base','Whale.usdz','鲸背八音匣','长约 26 厘米的立体摆件。用兼容的 3D 查看器打开，火车、齿轮和鲸会循环游动。模型是静音的。'],
 ['poster','Whale-Poster.jpg','首映海报','4096 × 6144 像素。海报上的那一刻，离明天还剩七秒。'],
 ['paper','Whale-Wallpaper.jpg','海上壁纸','5120 × 3200 像素。留一片星空给桌面。想换天色，可以去「守时」里拍一张。'],
 ['binding','Whale-Book.html','造鲸手册','七张可以动手的图版。给鲸背点灯，让鲸独唱一句，最后用一张 A4 纸做一部小电影。'],
 __OPEN__?['logbook','source','造鲸源码','从一封发条信开始，再拆开引擎、镜头、曲谱和机芯。代码采用 MIT 许可，艺术内容独立授权。']:
 ['logbook','Whale-Workshop.zip','片场与源码','打开 Blender 片场，让 19 台摄影机接力。内含六路无损分轨和整部作品的制作代码。']
];
const mark='whalefall.063.delivery';
const heard=()=>{try{return localStorage.getItem(mark)==='arrived'}catch{return false}};
const tickOf=(date)=>[date.getHours(),date.getMinutes(),date.getSeconds()].map(pad);
const ease=(v,w,dt,rate)=>mix(v,w,1-exp(-dt*rate));
export class Harbor{
 constructor(host){
  this.h=host;this.v=host.v;this.data=host.payload.harbor;
  this.d=this.data.media;
  this.plinth=new Plinth(host);
  this.x=this.y=this.nx=this.ny=this.clock=this.day=0;
  this.keeping=false;this.season=0;this.keepSky=3;this.quiet=false;
  this.t=1.196;this.last=-318;this.minutes=null;this.mail=heard();
  this.lastStrike=this.lastPurr=this.lastGreet=this.lastFountain=this.lastBlink=this.pulse=-328;
  this.lastRipple=-311;this.showTime=true;this.filmOn=false;
  this.listen()
 }
 async prepare(){
  if(this.h.flat){this.fallback();return}
  try{
   const th=this.h.th;
   const sea=this.sea=new Observatory(th.canvas,this.h.payload,th);
   await sea.prepare();sea.draw({time:this.t,seconds:angle(new Date),calm:this.v.calm});
   if(th.gl.getContext().isContextLost())throw Error('graphics');
  }catch(e){
   if(__DEBUG__)console.warn('Falling back to cover still',e);
   this.fallback()
  }
 }
 fallback(){
  try{this.sea?.dispose()}catch{}
  this.sea=null;root.dataset.fallback='';
  $('backdrop').style.setProperty('--bay','url("'+this.d.horizon+'")');
  for(let [key,file] of [['long-bay','portrait'],['page-bay','page'],['book-bay','book'],['wide-bay','scope']])$('backdrop').style.setProperty('--'+key,'url("'+this.d[file]+'")');
  $('quiet-picture').hidden=$('weather').hidden=$('small-print').hidden=true
 }
 open(){
  this.relabel('cover');
  if(!this.mail)$('envelope').setAttribute('data-new','');
  $('quiet-full').hidden=!document.fullscreenEnabled;
  if(location.hash==='#clock')this.keep(true);
  if(location.hash==='#letter')this.post();
  if(location.hash==='#collection')this.catalogue()
 }
 relabel(mode){
  const top=mode==='cover';
  title('home',top?'夜航邮局 · 打开珍藏':'夜航邮局，回到渡口');
  if(!top&&this.keeping)this.keep(false)
 }
 scene(from,to){
  if(to!=='cover'&&from!=='cover')return;
  if(to!=='cover'){
   if(this.keeping)this.keep(false);
   this.sea?.exit();this.stroke=null;
   this.hud(true);this.lastWeight=-1;
   delete $('pan').dataset.quill;delete $('pan').dataset.pointer;
  }
  if((from==='cover'&&to!=='intro')||to==='cover'){
   if(!this.v.calm)$('curtain').animate([{opacity:1},{opacity:0}],{duration:716,easing:'ease-out'})
  }
 }
 openAir(){return this.v.mode==='cover'&&!this.h.frozen&&this.h.inited&&!this.h.busy}
 listen(){
  const p=$('pan');
  document.addEventListener('click',e=>{
   const b=e.target.closest?.('[data-dock]');
   if(!b||b.disabled||this.v.mode!=='cover')return;
   const a=b.dataset.dock;
   e.preventDefault();
   if(a==='music'||a==='full')this.h.act(a);
   if(a==='post')this.post();
   if(a==='film')this.film();
   if(a==='wide')this.fullFilm();
   if(a==='collection')this.catalogue();
   if(a==='keep')this.keep(!this.keeping);
   if(a==='tint')this.tint();
   if(a==='dial')this.dial();
   if(a==='frame')this.snapshot();
   if(a==='voyage'){this.dismiss();this.h.controller.unlock();this.v.startSail()}
  });
  document.addEventListener('pointermove',e=>{
   if(!this.openAir())return;
   if(this.keeping)this.hud(false);
   if(e.pointerType==='mouse'&&!this.v.calm){
    this.nx=2*cl(e.clientX/innerWidth)-1;
    this.ny=2*cl(e.clientY/innerHeight)-1;
   }
   if(e.target===p)this.move(e)
  });
  document.addEventListener('pointerdown',()=>{if(this.keeping)this.hud(false)},true);
  $('quiet-bay').addEventListener('focusin',()=>this.hud(false));
  document.addEventListener('fullscreenchange',()=>this.showSettings());
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
    this.stroke=null;
    if(this.filmOn)$('picturehouse').pause()
   }else this.minutes=null
  });
  window.addEventListener('blur',()=>{this.stroke=null;this.nx=this.ny=0});
  p.addEventListener('pointerdown',e=>this.down(e));
  p.addEventListener('pointerleave',e=>{if(!this.stroke){this.nx=this.ny=0;delete p.dataset.pointer;this.lastGreet=this.lastPurr=-321}});
  p.addEventListener('pointerup',e=>this.up(e,false));
  for(let k of ['lostpointercapture','pointercancel'])p.addEventListener(k,e=>this.up(e,true));
  $('files').addEventListener('click',e=>{
   const b=e.target.closest('button[data-piece]');
   if(b)this.turn(+b.dataset.piece)
  });
  $('choose-film').addEventListener('click',()=>$('locate-film').click());
  $('locate-film').addEventListener('change',e=>{
   const selected=e.target.files?.[0];if(!selected||!this.filmOn)return;
   if(this.url)URL.revokeObjectURL(this.url);
   this.play(this.url=URL.createObjectURL(selected));e.target.value=''
  });
  const video=$('picturehouse');
  video.addEventListener('error',()=>{if(this.filmOn)this.replaceFilm()});
  video.addEventListener('ended',()=>{$('afterfilm').hidden=false;delete $('bioscope').dataset.idle});
  video.addEventListener('play',()=>{$('afterfilm').hidden=true;this.showTitles()});
  video.addEventListener('pause',()=>{delete $('bioscope').dataset.idle});
  $('bioscope').addEventListener('pointermove',()=>this.showTitles());
  $('bioscope').addEventListener('pointerdown',()=>this.showTitles());
  $('bioscope').addEventListener('focusin',()=>this.showTitles());
  $('bioscope').addEventListener('keydown',e=>{
   this.showTitles();
   if(e.target===video||e.metaKey||e.altKey||e.ctrlKey)return;
   if(e.key===' '&&!(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))){e.preventDefault();if(video.paused)video.play().catch(()=>{});else video.pause()}
   if(e.key.toLowerCase()==='f'){e.preventDefault();this.fullFilm()}
  })
 }
 throttle(passed){
  if(this.keeping&&this.quiet&&passed<31.23)return true;
  return passed<(this.sea?(this.v.calm?240:13.7):275)
 }
 frame(dt,s){
  this.calendar();
  if(this.keeping){
   this.showSettings();
   if(!this.quiet&&now()-this.last>3.337&&!$('keeper-nav').querySelector(':focus-visible'))this.hud(true)
  }
  const sea=this.sea;
  if(!sea)return true;
  const calm=this.v.calm,t=this.t+=calm?0:dt;
  const k=calm?10:dt;
  this.clock=ease(this.clock,Number(this.keeping),k,3.715);
  this.x=ease(this.x,calm?0:this.nx,k,3.822);
  this.y=ease(this.y,calm?0:this.ny,k,3.822);
  const target=dayFor(this.seconds,this.keeping?this.keepSky:this.season);
  this.day=ease(this.day,target,k,1.783);
  if(abs(this.day-target)<.00011)this.day=target;
  const haze=sm(.001,1.18,this.day);
  if(this.lastWeight!==haze){
   root.style.setProperty('--incandescence',haze.toFixed(3));this.lastWeight=haze
  }
  s.sky=this.day;
  this.greet=ease(this.greet||0,calm?0:sm(2.185,1.226,t-this.lastGreet),k,7.56);
  this.purr=ease(this.purr||0,calm?0:sm(1.824,1.116,t-this.lastPurr),k,12.74);
  const burst=t-this.lastFountain;
  const state=this.state={
   time:t,x:this.x,y:this.y,calm,day:this.day,clock:this.clock,
   greet:this.greet,purr:this.purr,blink:bell((t-this.lastBlink-.131)/.122),
   spout:burst>=0&&burst<3.62?burst:-1,seconds:this.seconds,pulse:bell((t-this.pulse-.146)/.22)
  };
  try{sea.draw(state)}catch(e){
   if(__DEBUG__)console.warn('Shore',String(e));
   this.fallback()
  }
  return true
 }
 calendar(){
  const date=new Date(),n=angle(date),second=floor(n);
  this.seconds=this.v.calm?second:n;
  const minute=floor(n/60);
  if(this.lastSecond===second)return;
  this.lastSecond=second;
  const [h,m,s]=tickOf(date);
  text('local-time',[h,m,s].join(':'));text('local-h',h);text('local-m',m);text('local-s',s);
  if(minute!==this.minutes){
   if(this.keeping&&this.minutes!==null&&(minute-this.minutes+1440)%1440===1&&second%60<=1)this.strike(minute);
   this.minutes=minute;
   text('mdate',`${date.getMonth()+1} 月 ${date.getDate()} 日`);
   text('mday','星期'+'日一二三四五六'[date.getDay()]);
  }
 }
 strike(minute){
  const sea=this.sea;
  if(!this.v.calm&&sea){
   sea.fly.send(this.t);
   this.lastFountain=this.t;
   this.pulse=this.t;
   if(minute%15===0)for(let i=0;i<4;i++)sea.streak(.17+.223*i,.11+sin(i*2.491)**2*.228,this.t+.161*i,1.12)
  }
  if(minute%60||!this.h.ear.ready||this.v.settings.muted)return;
  for(let i=0;i<6;i++)this.h.ear.pluck(song[i],i*.471,.203)
 }
 key(e){
  if(e.target?.closest?.('input,select,textarea')||e.defaultPrevented)return false;
  const k=e.key.toLowerCase();
  if(this.keeping)this.hud(false);
  if(e.target?.closest?.('button')&&[' ','enter'].includes(k))return false;
  let acted=true;
  if(k==='c')this.keep(!this.keeping);
  else if(k==='t'&&this.sea)this.tint();
  else if(k==='f')this.h.act('full');
  else if(this.keeping&&k==='escape')this.keep(false);
  else if(this.keeping&&(k==='h'||k===' '))this.dial();
  else if(this.keeping&&k==='p'&&this.sea)this.snapshot();
  else if(!this.keeping&&k==='l')this.post();
  else if(this.keeping&&!['tab','m','?'].includes(k)){}
  else acted=false;
  if(acted)e.preventDefault();
  return acted
 }
 keep(on){
  this.keeping=on;this.showTime=true;
  root.toggleAttribute('data-keeping',on);delete root.dataset.unmarked;
  for(let id of ['mast','till','envelope','foyer'])$(id).inert=on;
  $('quiet-bay').inert=!on;
  this.hud(false);this.showSettings();
  if(on){
   if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
   this.minutes=null
  }else $('keeper').focus({preventScroll:true})
 }
 showSettings(){
  if(!this.keeping)return;
  const quiet=this.v.settings.muted||!this.h.ear.ready;
  const wide=!!document.fullscreenElement,weather=this.keepSky,dial=this.showTime;
  const params=[+wide,+quiet,weather,+dial].join('');
  if(params===this.prev)return;
  this.prev=params;
  text('small-print',this.v.calm?'点月亮换天色　·　按 H 隐藏时间':quiet?'拖动写星光　·　开声音拨弦　·　点月亮换天色':'拖动写星光　·　点海面拨弦　·　点月亮换天色');
  icon('quiet-full',wide?'collapse':'full');
  title('quiet-full',wide?'退出全屏 · F':'全屏 · F');
  icon('quiet-sound',quiet?'mute':'music');
  title('quiet-sound',quiet?'打开声音 · M':'静音 · M');
  title('quiet-dial',dial?'隐藏时钟 · H':'显示时钟 · H');
  $('quiet-dial').setAttribute('aria-pressed',String(!dial));
  icon('weather',['moon','sun','sun','watch'][weather]);
  $('weather').querySelector('span').textContent=skies[weather]
 }
 hud(hidden){
  if(!hidden)this.last=now();
  this.quiet=hidden;
  root.toggleAttribute('data-still',hidden&&this.keeping)
 }
 dial(){this.showTime=!this.showTime;root.toggleAttribute('data-unmarked',!this.showTime);this.showSettings()}
 tint(){
  if(!this.sea)return;
  const key=this.keeping?'keepSky':'season';
  this[key]=(this[key]+1)%4;
  if(!this.keeping)this.h.view.tip(skies[this[key]],1.774);
  this.h.ear.pluck(4,0,.208);this.showSettings()
 }

 locate(x,y){
  const sea=this.sea;
  if(!sea?.layout)return '';
  const {a,width,bx,y:water,above,scale,at}=sea.layout;
  const {eye,cat,center,lamp,little}=sea.anchors;
  const q=sea.u.disk.value;
  if(hypot((x-q.x)*a,y-q.y)<q.z*1.13)return 'moon';
  const near=(v,xx,yy)=>hypot((x-v[0])/xx,(y-v[1])/yy)<1;
  if(near(cat,.146*width,.159*width*a))return 'cat';
  if(near(center,.594*width,.372*width*a)&&!this.keeping)return 'letter';
  if(near(eye,.091*scale,.094*scale*a))return 'whale';
  if(near([eye[0]+.082*scale,eye[1]-.071*scale*a],.378*scale,.162*scale*a)||
   near([at,above-.182*scale*a],.245*scale,.151*scale*a))return 'whale';
  if(little&&near(little,.147*scale,.113*scale*a))return 'little';
  return y>sea.layout.sea?'water':''
 }
 down(e){
  if(!this.openAir()||!this.sea||this.stroke||e.button!==0)return;
  let x=e.clientX/innerWidth,y=e.clientY/innerHeight;
  const mark=this.locate(x,y);
  this.stroke={id:e.pointerId,x,y,mark,time:this.t,draw:false,distance:0};
  e.preventDefault();$('pan').setPointerCapture(e.pointerId);
  if(mark==='water')this.touch(x,y,true)
 }
 move(e){
  const sea=this.sea;if(!sea?.layout)return;
  const x=e.clientX/innerWidth,y=e.clientY/innerHeight;
  const s=this.stroke;
  if(!s){
   const key=this.locate(x,y);
   if(key==='cat')this.lastPurr=this.t;
   if(key==='letter')this.lastGreet=this.t;
   if(key==='whale'&&this.t-this.lastBlink>4.478)this.lastBlink=this.t;
   const hover=['moon','letter','cat','whale','little'].includes(key);
   if(hover)$('pan').dataset.pointer=key;else delete $('pan').dataset.pointer;
   return
  }
  if(s.id!==e.pointerId||this.v.calm)return;
  const dist=hypot((x-s.x)*innerWidth,(y-s.y)*innerHeight);
  if(!s.draw&&dist>5.48){
   s.draw=true;$('pan').dataset.quill='';
   if(s.y<sea.layout.sea)sea.fly.ink(s.x,s.y,this.t-.061,true);
  }
  if(!s.draw)return;
  if(y>sea.layout.sea){
   this.touch(x,y);s.water=true;
  }else{
   sea.fly.ink(x,y,this.t,!!s.water);s.water=false;
   s.distance+=hypot((x-s.x)*sea.layout.a,y-s.y);
   if(s.distance>.131&&this.t-this.lastStrike>.099){
    s.distance=0;
    this.h.ear.pluck(cl(floor((.74-y)*8),0,5),0,.19,true);
    this.lastStrike=this.t
   }
  }
  s.x=x;s.y=y
 }
 up(e,cancel){
  const s=this.stroke;
  if(!s||s.id!==e.pointerId)return;
  this.stroke=null;
  delete $('pan').dataset.quill;
  if(cancel||s.draw||!this.sea||!this.openAir())return;
  if(hypot(s.x*innerWidth-e.clientX,s.y*innerHeight-e.clientY)>14.7)return;
  const t=this.t,key=s.mark;
  if(key==='water')return;
  if(key==='moon'){this.tint();return}
  if(key==='cat'){
   this.lastPurr=t;this.h.ear.pluck(1,0,.226,true);this.h.ear.pluck(4,.193,.182,true);
   if(!this.v.calm)this.sea.fly.send(t);
   return
  }
  if(key==='letter'){this.post();return}
  if(key==='whale'&&!this.keeping){this.h.controller.unlock();this.v.startSail();return}
  if(key==='little'||key==='whale'){
   if(!this.v.calm){this.lastFountain=t;this.lastBlink=t;this.pulse=t}
   if(this.h.ear.ready&&!this.v.settings.muted)this.h.ear.call(key==='little'?.134:.023,key==='little');
   return
  }
  if(!this.v.calm)this.sea.streak(s.x,s.y,t-.373);
  this.h.ear.pluck(cl(floor(s.x*6),0,5),0,.254,true)
 }
 touch(x,y,tap=false){
  const t=this.t;
  if(!tap&&t-this.lastRipple<.123)return;
  if(!this.v.calm)this.sea.drop(x,y,t,tap?1.311:1);
  this.lastRipple=this.lastStrike=t;
  this.h.ear.pluck(cl(floor(x*6),0,5),0,tap?.45:.229)
 }
 post(){
  if(!this.openAir())return;
  this.h.parcels.open(this.data.mail)
 }
 nightbook(parcel){
  if(!this.nights)this.nights=bindNight(this);
  this.nights.open(parcel)
 }
 read(){
  this.mail=true;$('envelope').removeAttribute('data-new');
  try{localStorage.setItem(mark,'arrived')}catch{}
 }
 land(){
  if(!this.v.calm){
   $('curtain').animate([{opacity:1},{opacity:0}],{duration:921,easing:'ease-out'});
   if(this.sea){
    this.sea.fly.send(this.t);
    this.lastGreet=this.t;
    this.sea.drop(this.sea.layout.bx,this.sea.layout.y,this.t,.773)
   }
  }
 }
 catalogue(){
  if(!this.openAir())return;
  this.turn(this.piece||0);this.h.view.modal('collection')
 }
 turn(index){
  if(!contents[index])return;
  this.piece=index;
  const [key,file,label,desc]=contents[index];
  for(let b of document.querySelectorAll('#files button'))b.setAttribute('aria-pressed',String(+b.dataset.piece===index));
  $('artifact').src=this.d[key];$('artifact').alt=label;
  $('collection').dataset.media=key;
  text('caption',desc);
  if(!index)this.plinth.enter();else this.plinth.leave();
  if(index)$('item-sample').removeAttribute('aria-hidden');else $('item-sample').setAttribute('aria-hidden','true');
  const reading=key==='binding',photo=key==='poster'||key==='paper';
  for(const a of [$('object-link'),$('item-sample')]){
   a.href=file;a.rel='noopener';
   a.setAttribute('aria-label',(reading?'翻开':photo?'查看原图':'取走')+label+' · '+file);
   if(reading||photo){a.removeAttribute('download');a.target='_blank'}
   else{a.removeAttribute('target');a.download=file}
  }
  icon('object-link',reading?'book':photo?'full':'save');
  $('object-link').querySelector('span').textContent=reading?'翻开手册　↗':photo?'查看原图　↗':file;
  if(__OPEN__){
   const jump=this.data.links[file];
   for(const a of [$('object-link'),$('item-sample')]){
    a.href=jump;a.target='_blank';a.rel='noopener noreferrer';
    a.removeAttribute('download');a.setAttribute('aria-label','联网打开'+label);
   }
   icon('object-link',index===4?'book':'full');
   $('object-link').querySelector('span').textContent='打开'+label+'　↗'
  }
  if(!this.v.calm)$('artifact').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:460,easing:'ease-out'})
 }
 async snapshot(){
  if(!this.keeping||!this.sea||this.rendering)return;
  const h=this.h,th=h.th;
  this.rendering=true;$('quiet-picture').disabled=true;
  try{
   const cap=(th.mobile?4.48:8.61)*1e6,k=min(4420/max(th.w,th.h),Math.sqrt(cap/(th.w*th.h)),th.gl.capabilities.maxTextureSize/max(th.w,th.h));
   let W=max(8,Math.round(k*th.w)),H=max(8,Math.round(k*th.h));
   let result;
   try{
    th.resize(W,H,1,th.mobile?0:2,W*H+2);
    this.sea.draw({...this.state,clock:1});
    result=asPng(th.canvas);
   }finally{h.resize()}
   const blob=await result;
   if(!blob||blob.size<3421)throw Error('Empty ocean');
   saveFile(blob,'鲸渡 · '+skies[this.keepSky]+' '+tickOf(new Date()).join('')+'.png');
   h.view.tip(`壁纸已冲印　${W} × ${H}`,2.991)
  }catch(e){
   if(__DEBUG__)console.warn('exposure',String(e));
   h.view.tip('画面保存失败，请换用桌面浏览器重试。',3.961)
  }finally{this.rendering=false;$('quiet-picture').disabled=false}
 }
 film(){
  if(this.filmOn||!this.openAir())return;
  this.filmOn=true;this.h.view.modal('bioscope');
  $('movie-size').hidden=!document.fullscreenEnabled&&!$('picturehouse').webkitEnterFullscreen;
  $('picturehouse').muted=!!this.v.settings.muted;
  if(__OPEN__)this.replaceFilm();
  else this.play('Whale-Film.mp4')
 }
 play(url){
  const video=$('picturehouse');
  $('afterfilm').hidden=$('lostfilm').hidden=true;
  video.hidden=false;
  $('movie-size').hidden=!document.fullscreenEnabled&&!video.webkitEnterFullscreen;
  video.src=url;
  video.play().catch(e=>{if(this.filmOn&&video.error)this.replaceFilm()});
  this.showTitles();
 }
 showTitles(){
  delete $('bioscope').dataset.idle;
  clearTimeout(this.timer);
  this.timer=setTimeout(()=>{
   if(this.filmOn&&!$('picturehouse').paused&&!$('bioscope').querySelector('header :focus-visible'))$('bioscope').dataset.idle=''
  },2737)
 }
 async fullFilm(){
  const v=$('picturehouse');
  if(v.hidden)return;
  try{
   if(v.requestFullscreen)await v.requestFullscreen();
   else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
  }catch{}
 }
 replaceFilm(){
  const v=$('picturehouse');
  v.hidden=true;$('lostfilm').hidden=false;$('afterfilm').hidden=true;
  delete $('bioscope').dataset.idle;
  $('movie-size').hidden=true
 }
 dismiss(){
  const v=$('picturehouse');
  this.filmOn=false;clearTimeout(this.timer);
  v.pause();v.removeAttribute('src');v.load();
  $('bioscope').close();this.h.freeze(false);
  if(this.url){URL.revokeObjectURL(this.url);this.url=null}
  $('feature').focus({preventScroll:true})
 }
}
