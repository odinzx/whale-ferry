import {Harbor} from '../pier/harbor.mjs';
import {Starbook} from './starbook.mjs';
import {Parcels} from './parcels.mjs';
import {Projector} from './projector.mjs';
import {printCamera} from './plates.mjs';
import {labelPlate} from './cabinet.mjs';
import {min,max,cl,sm,exp,mix,mod} from '../engine/loom.mjs';
import {Theatre} from './theatre.mjs';
import {Album} from './album.mjs';
import {Voyage,preferences,persistPreferences} from './voyage.mjs';
import {View,$,action} from './ui.mjs';
import {canvas,asPng,Letterpress,saveFile} from './cards.mjs';
import {Listening,wav} from './listen.mjs';
import {Commands} from './controls.mjs';
import {cover} from './helm.mjs';
import {song,legend} from './instruments/law.mjs';
const byId=$;
function newScreen(){
 const old=$('world'),n=document.createElement('canvas');n.id='world';old.replaceWith(n);return n;
}
class NightShift{
 constructor(payload){
  this.payload=payload;this.flat=__DEBUG__&&location.hash==='#album';
  this.v=new Voyage((name,data)=>this.event(name,data),preferences());
  this.now=performance.now();this.hold=false;this.frozen=false;this.inited=false;this.lock=false;
  this.recording=false;this.notes=[];this.opening=0;this.easter=[];this.hidden=false;
  this.ear=new Listening(this,payload);this.press=new Letterpress();this.view=new View(this,payload);this.studio=new Projector(this);this.parcels=new Parcels(this);this.stars=new Starbook(this);
  this.ratio=1;this.recent=[];this.limit=0;this.nextCheck=1.2;this.slow=0;this.busy=false;
  this.tick=this.tick.bind(this);
  if(payload.harbor)this.harbor=new Harbor(this);
 }
 async init(){
  const images=this.press.load(this.payload);
  const fallback=$('safe-start');let timer=setTimeout(()=>{fallback.hidden=false;$('load-text').textContent='正在准备夜航'},8200);
  let bypass;
  const signal=new Promise(ok=>bypass=ok);
  fallback.addEventListener('click',()=>bypass(null),{once:true});
  if(!this.flat)try{
   const candidate=await Promise.race([new Theatre($('world'),this.payload).prepare(),signal]);
   if(candidate){
    this.th=candidate;this.resize();
    let bad='';
    this.th.gl.debug.onShaderError=(gl,program,vs,fs)=>{
     bad=(gl.getProgramInfoLog(program)||'')+' '+(gl.getShaderInfoLog(vs)||'')+' '+(gl.getShaderInfoLog(fs)||'');
     if(__DEBUG__)console.error('Shader',bad);
    };
    const stage=this.v.step(0,innerWidth/innerHeight);
    this.th.draw(stage.cam,stage.s);
    if(bad||this.th.gl.getContext().isContextLost())throw Error('graphics');
   }else this.flat=true;
  }catch(err){if(__DEBUG__)console.warn('Trying still edition.',String(err));this.flat=true}
  await images;
  if(this.flat)await this.useAlbum(false);
  else{
   this.th.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.useAlbum(true)},{once:true});
   this.press.compose(this.v.log.post);this.press.attach(this.th)
  }
  if(this.harbor)await this.harbor.prepare();
  clearTimeout(timer);fallback.hidden=true;
  this.controller=new Commands(this);
  this.view.scene('','cover');this.resize();this.frame(0);
  this.inited=true;document.body.removeAttribute('data-loading');
  window.addEventListener('resize',()=>this.resize());
  window.visualViewport?.addEventListener('resize',()=>{
   if(this.view.w!==innerWidth||this.view.h!==innerHeight)this.resize()
  });
  document.addEventListener('visibilitychange',()=>{
   this.hidden=document.hidden;this.ear.sleep(this.hidden||this.frozen);this.now=performance.now();
   if(!document.hidden)this.frame(0)
  });
  this.harbor?.open();
  window.addEventListener('pagehide',()=>this.v.saveMachine());
  this.now=performance.now();
  requestAnimationFrame(this.tick);
  return this;
 }
 async useAlbum(resume){
  if(this.switching)return;
  if(this.studio?.active)this.studio.leave(true);
  this.switching=true;this.flat=this.v.flat=true;this.lock=true;
  if(resume)document.body.setAttribute('data-loading','');
  const canvas=newScreen();this.th=await new Album(canvas,this.payload,this.v).prepare();
  this.press.compose(this.v.log.post);this.press.attach(this.th);
  this.harbor?.fallback();
  this.view.setMeta();this.v.auto=false;this.v.site='sea';
  if(this.v.mode==='atlas')this.v.fold();
  if(this.v.mode==='orbit')this.v.enter(1);
  if(this.v.mode==='instrument'&&this.v.subject===1){this.v.machine.riddle=false;this.view.setDevice()}
  this.resize();this.lock=false;this.switching=false;
  if(resume){
   this.view.setLens();document.body.removeAttribute('data-loading');
   this.view.tip('已保留进度，切换到静帧画册版。',4.79)
  }
 }
 event(name,data){
  if(name==='scene'){
   if(this.recording)this.record(false,true);
   this.controller?.reset();this.easter=[];
   this.harbor?.scene(data.from,data.to);
   if(['intro','atlas','orbit'].includes(data.to)||data.from==='orbit'||data.to==='reply'&&data.from!=='sunrise'||data.from==='atlas'||data.to==='cover'&&['reply','sunrise'].includes(data.from)||data.to==='roam'&&data.from==='reply'){
    if(!this.v.calm)$('curtain').animate([{opacity:1},{opacity:0}],{duration:830,easing:'ease-out'})
   }
  }
  if(name==='clean'){this.press.compose('');this.studio.stored=this.studio.storedDisc=null}
  if(name==='letter'){this.press.compose(data.words);this.studio.stored=null}
  if(name==='note'&&data.free&&!data.demo){
   if(this.recording){
    if(!this.notes.length)this.head=data.time;
    const after=data.time-this.head;
    if(after>60||this.notes.length>=180)this.stopMusic('一段录音已满，先把这一段存下来。');
    else{
     this.notes.push([after,data.id]);
     this.view.hint('正在记谱　第 '+this.notes.length+' 音　·　'+data.tone,90)
    }
   }
   this.easter.push(data.id);if(this.easter.length>6)this.easter.shift();
   if(song.every((p,i)=>this.easter[i]===p)){
    if(!this.flat)this.v.discover();
    else this.view.hint('惊 艳 我 一 下 ？　　你找到了最初的六个音。',7.406);
    this.v.flick('wind')
   }
  }
  if(name==='touch'&&data.key==='wind'&&this.v.mode==='roam')this.view.tip('风车多转了一圈。',1.616);
  if(name==='scene'&&data.to==='orbit')this.stars.enter();
  if(name==='console')this.stars.refresh();
  this.view.onEvent(name,data);this.ear.jump(name,data)
 }
 stopMusic(text){this.recording=false;this.view.updateRec();this.view.hint(text||'已经记下 '+this.notes.length+' 个音。',4.77)}
 record(start,silent=false){
  if(start){
   this.v.machine?.stop();this.notes=[];this.recording=true;
   this.view.hint('从你弹的第一个音开始。',90);this.view.updateRec()
  }else if(silent){this.recording=false}
  else this.stopMusic(this.notes.length?'记下了 '+this.notes.length+' 个音，可以回放或存为音乐。':'还没有记下音符。')
 }
 freeze(k){
  this.frozen=k;this.ear.sleep(k||document.hidden);
  this.now=performance.now();this.controller?.reset()
 }
 pref(key,value){
  this.v.settings[key]=value;persistPreferences(this.v.settings);this.view.updateSettings();
  if(key==='muted')this.ear.set(value);
  if(key==='quality'){this.ratio=1;this.slow=0;this.nextCheck=this.v.now+4}
 }
 async act(act,option){
  const ui=this.view,v=this.v;
  if(act.startsWith('o-')){if(v.mode==='orbit')await this.stars.action(act.slice(2));return}
  switch(act){
   case 'orbit':if(!this.flat)v.universe();break;
   case 'parcel':this.parcels.open();break;
   case 'movie':this.studio.open();break;
   case 'tone-test':this.studio.play();break;
   case 'film-size':this.studio.format(+option);break;
   case 'develop':await this.studio.develop();break;
   case 'take-film':this.studio.save();break;
   case 'tear':this.studio.tear();break;
   case 'retake':this.studio.retake();break;
   case 'music':this.pref('muted',this.ear.ready&&!v.settings.muted);break;
   case 'help':ui.modal('book');break;
   case 'full':{
    try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()}
    catch{ui.tip('这个窗口暂时无法全屏。')}
    break;
   }
   case 'home':if(v.mode!=='cover')v.home();else this.harbor?.catalogue();break;
   case 'back':
    if(v.mode==='orbit'){if(v.cosmos.editing)v.cosmos.flip();else v.enter(1)}
    else if(v.mode==='atlas')v.fold();
    else if(v.mode==='instrument')v.exitDevice();
    else if(v.mode==='write')v.deck(true);
    else if(v.mode==='roam')v.returnFromRoam();
    else v.home();
    break;
   case 'close':ui.close();break;
   case 'chapter':ui.openTab(+option);break;
   case 'reset':ui.modal('confirm');break;
   case 'restart':ui.close();this.parcels.draft=null;v.reset();break;
   case 'play':v.startSail();break;
   case 'skip':v.skip();break;
   case 'station':v.enter(+option);break;
   case 'roam':v.roam();break;
   case 'restore':v.restore();break;
   case 'hint':v.clue();break;
   case 'assist':v.assist();break;
   case 'retry':if(!v.machine?.win)v.enter(v.subject,{clear:true});break;
   case 'write':v.write();break;
   case 'repeat':v.readAgain();break;
   case 'previous':case 'next':{
    const a=ui.available;let j=a.findIndex(([k])=>k===v.site);
    v.view(a[mod(j+(act==='next'?1:-1),a.length)][0]);break;
   }
   case 'moon':case 'sun':v.day=act==='sun'?1:0;ui.setLens();break;
   case 'auto':v.setAuto(!v.auto);break;
   case 'parts':if(!this.flat)v.explode();break;
   case 'layer':v.leaf(+option);break;
   case 'prev-leaf':case 'next-leaf':v.leaf(1+mod(v.specimen.n-1+(act==='prev-leaf'?-1:1),4));break;
   case 'pigment':v.specimen.paint=3-v.specimen.paint;ui.leaves.tools();this.ear.chime(1);break;
   case 'wheel':v.specimen.spin=!v.specimen.spin;ui.leaves.tools();this.ear.chime(3);break;
   case 'rewind':v.resetLeaf();break;
   case 'print':if(v.mode==='atlas')await this.capture(false);break;
   case 'piano':v.enter(1);break;
   case 'record':this.record(!this.recording);break;
   case 'listen':
    if(v.machine.playing&&!v.machine.mimic){v.machine.stop();ui.hint('回放已停止。',3)}
    else{v.machine.repeat(.117,this.notes);ui.hint('听听你刚才弹的旋律。',3)}
    ui.updateRec();break;
   case 'listen-save':
    if(this.notes.length)saveFile(wav(this.notes),'鲸渡 · 我的回音.wav');
    break;
   case 'shot':case 'postcard':await this.capture(act==='postcard');break;
   case 'flip':ui.flip();break;
   case 'save':ui.save();break;
  }
 }
 resize(){
  if(this.studio?.active)return;
  const w=innerWidth,h=innerHeight,dpr=devicePixelRatio||1;
  const q=this.v.settings.quality;
  let samples=q==='light'||this.slow>1||this.th.mobile?0:4,cap=q==='fine'?4090000:q==='light'?1024000:this.th.mobile?1361000:2449000;
  const factor=q==='fine'?max(1.238,dpr):q==='auto'?dpr*this.ratio:min(1,dpr);
  if(q==='auto')cap*=this.ratio;
  this.quality={factor,samples,cap};
  this.v.screenH=h;this.v.flat=this.flat;
  this.th.resize(w,h,factor,samples,cap);this.v.resize(w/h);this.view.resize(w,h,dpr);
  this.recent=[];this.nextCheck=this.v.now+3.1;
  if(this.inited&&!this.lock)this.frame(0);
 }
 async capture(postcard){
  if(this.busy||this.frozen)return;
  this.busy=true;this.lock=true;
  const th=this.th,v=this.v;
  try{
   let picture,graphic;
   if(v.mode==='atlas'&&!this.flat){
    const w=th.mobile?2460:3600,h=th.mobile?1504:2200;
    const {cam,s}=v.specimen.scene(w/h,true,true);
    picture=canvas(w,h);th.resize(w,h,1,th.mobile?0:4,w*h+16);th.draw(printCamera(th,cam,s),s);
    picture.getContext('2d').drawImage(th.canvas,0,0,w,h);
    labelPlate(th,picture,v.specimen,$('folio-seal'));
    graphic=v.specimen.desc.name+' · '+(v.specimen.paint===1?'线刻':'设色');
   }else if(this.flat){
    if(postcard)picture=th.photos.front;
    else{picture=canvas(th.canvas.width,th.canvas.height);picture.getContext('2d').drawImage(th.canvas,0,0)}
   }else{
    const a=postcard?2400/1310:innerWidth/innerHeight;
    const power=min(3680/Math.max(1,a),Math.sqrt((th.mobile?4110000:7680000)/a));
    const w=postcard?2880:Math.round(power*a),h=postcard?1572:Math.round(power);
    let s={...v.state},cam={...v.cam};
    if(postcard){
     s={time:5.784,train:1,song:1,sun:.516,sky:.031,room:0,energy:1.063,
      calfZ:.911,calfX:1.021,calfLift:-.087,fish:4.24,spout:1.385,pupSpout:.802,
      distance:2.17,meteor:.763};
     cam=cover(a,s);s.luna=[.69,.098,.039];cam.offsetX=.0772;cam.offsetY=-.011;
    }
    picture=canvas(w,h);th.resize(w,h,1,th.mobile?0:4,w*h+64);th.draw(cam,s);
    picture.getContext('2d').drawImage(th.canvas,0,0,w,h);
   }
   const clean=postcard?this.press.sheet(picture):picture;
   this.lock=false;this.resize();this.freeze(true);
   await this.view.preview(clean,postcard,graphic);
  }catch(e){
   if(__DEBUG__)console.error('Photo',e);
   this.freeze(false);this.view.tip('保存没有完成，请切到轻量画面后再试。',5);
  }finally{if(this.lock){this.lock=false;this.resize()}this.busy=false}
 }
 frame(dt){
  if(this.lock)return;
  const out=this.v.step(dt);
  if(this.recording&&this.notes.length&&this.v.machine?.elapsed-this.head>=60)this.stopMusic('一段录音已满，可以回放或存为音乐。');
  if(!this.harbor||this.v.mode!=='cover'||!this.harbor.frame(dt,out.s))this.th.draw(out.cam,out.s);
  this.view.tick(this.th,dt);
  if(this.v.mode==='orbit')this.stars.draw(this.th);
  this.ear.tick(this.v,dt)
 }
 qualityCheck(ms){
  if(this.flat||this.v.settings.quality!=='auto'||this.v.now<this.nextCheck||!['cover','deck','roam','orbit'].includes(this.v.mode))return;
  this.recent.push(ms);
  if(this.recent.length<72)return;
  this.recent.sort((x,y)=>x-y);
  const mid=this.recent[35];
  if(mid>34.2&&this.slow<2){
   this.ratio*=.827;this.slow++;this.resize()
  }
  this.nextCheck=this.v.now+6.72;this.recent=[]
 }
 tick(ms){
  requestAnimationFrame(this.tick);
  const passed=max(0,ms-this.now);
  if(this.frozen||this.hidden||this.hold||this.lock){this.now=ms;return}
  if(this.harbor&&this.v.mode==='cover'&&this.harbor.throttle(passed))return;
  if((this.flat||this.v.calm)&&passed<29.61)return;
  this.now=ms;this.qualityCheck(passed);this.frame(cl(passed/1e3,0,.091))
 }
}
const el=$('cargo'),data=JSON.parse(el.textContent);el.remove();
const port=new NightShift(data);
let launch=port.init().catch(e=>{
 $('load-text').textContent='画面没有载入，请用新版浏览器重新打开。';
 if(__DEBUG__)console.error(e);
});
if(__DEBUG__){window.nightshift=port;window.prepared=launch}
