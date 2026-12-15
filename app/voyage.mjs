import {Constellation,validScore} from './magnet.mjs';
import {Specimen,drawers} from './specimen.mjs';
import {V,cl,sm,exp,max,min,bell,mod,mix,abs,sin,cos,PI,TAU} from '../engine/loom.mjs';
import * as H from './helm.mjs';
import {Rails} from './instruments/rail.mjs';
import {Chimes,phrase} from './instruments/chime.mjs';
import {Meridian} from './instruments/meridian.mjs';
import {song,tones,clockInitial} from './instruments/law.mjs';
import {proper} from './glyphs.mjs';
const MARK='whalefall.063.log.v1',PREF='whalefall.063.pref.v1';
const edge=[Rails,Chimes,Meridian];
export const count=mask=>Number(!!(mask&1))+Number(!!(mask&2))+Number(!!(mask&4));
const empty=()=>({mask:0,stages:[null,null,null],awake:false,post:'',stamped:false,deck:0,found:false,score:null});
function read(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function save(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true}catch{return false}}
export function openLog(){
 const a=read(MARK),out=empty();
 if(a.mask>=0&&a.mask<=7&&Number.isInteger(a.mask))out.mask=a.mask;
 out.awake=!!a.awake||!!out.mask;out.stamped=!!a.stamped&&out.mask===7;
 if(out.stamped)out.post=proper(a.post);
 if(Array.isArray(a.stages)&&a.stages.length===3){
  if(Array.isArray(a.stages[0]?.turns)&&a.stages[0].turns.length===16&&a.stages[0].turns.every(Number.isSafeInteger))out.stages[0]={turns:a.stages[0].turns};
  if(Number.isInteger(a.stages[1]?.progress))out.stages[1]={progress:a.stages[1].progress};
  if(Array.isArray(a.stages[2]?.position)&&a.stages[2].position.length===3&&a.stages[2].position.every(Number.isSafeInteger))out.stages[2]={position:a.stages[2].position};
 }
 out.found=!!a.found;
 if(validScore(a.score))out.score=a.score.slice();
 if(Number.isInteger(a.deck))out.deck=mod(a.deck,128);
 return out;
}
export function preferences(){
 const pref=read(PREF);
 return {muted:!!pref.muted,calm:typeof pref.calm==='boolean'?pref.calm:matchMedia('(prefers-reduced-motion: reduce)').matches,quality:['auto','light','fine'].includes(pref.quality)?pref.quality:'auto'};
}
export const persistPreferences=data=>save(PREF,data);
export const stationKeys=['station','horn','solar'];
export const labels=[
 {name:'夜班车',place:'夜航铁道',line:'两封信还留在站台上。',instruction:'点转盘接通铁轨，从「发」到「到」，沿途要捎上两封信。',hint:'金线从发车口亮起，旋转相邻的转盘。',post:'两封信，都赶上了头班车。',short:'通车'},
 {name:'回声塔',place:'回声铜管',line:'云下面，有谁在等一句回音。',instruction:'照着纸带上的图案，从左到右弹出六个音。点喇叭可以再听一次。',hint:'琴键可以点，也可以按 A S D J K L。',post:'听见了。是一头小鲸。',short:'相逢'},
 {name:'日轮',place:'子夜天文钟',line:'天亮以前，得先把太阳装好。',instruction:'把三颗太阳都转到红箭头下。外圈会带动相邻的内圈反转。',hint:'拖动圆环，或点左右半圈。由外向内试试。',post:'太阳装好了，还差一声报时。',short:'点灯'}
];
export const locales=[
 ['sea','鲸背全景'],['ride','坐上夜班车'],['train','追火车'],['post','第七渡口'],['eye','鲸的眼睛'],['calf','小鲸'],['horn','回声塔'],['city','屋檐之间'],['wind','风车'],['time','天文钟'],['bird','俯瞰'],['rear','背面']
];
const full=(code,i)=>Boolean(code&(1<<i));
export class Voyage{
 constructor(emit,prefs,log=openLog()){
  this.emit=emit;this.settings=prefs;this.log=log;
  this.prev='';this.mode='cover';this.now=0;this.sea=2.217;this.age=0;this.aspect=1.6;
  this.persisted=true;this.subject=-1;this.auto=false;this.wait=0;this.free=false;
  this.helm=new H.Rudder();this.mouse={x:0,y:0};this.sway={x:0,y:0};
  this.transition=null;this.breaker=0;this.cue=0;
  this.distance=1.474;this.speed=1.017;this.noteList=[];this.eyeAt=-15;this.spoutAt=-15;this.wind=0;this.whirl=0;
  this.crank=0;this.fishAt=-28;this.cometAt=-13;this.sunAt=-18;
  this.day=0;this.light=0;
  this.cosmos=new Constellation(this);this.specimen=new Specimen();this.site='sea';this.origin='cover';this.ready=false;
  this.machine=null;this.lastMask=0;this.handoff=-1;this.letter=null;
  this.step(0,1.6);
 }
 get calm(){return this.settings.calm}
 get open(){return this.mode==='deck'||this.mode==='roam'}
 get display(){return this.mode==='roam'||this.mode==='instrument'&&this.returnTo==='roam'}
 get mask(){
  if(this.mode==='cover')return 0;
  if(this.display)return 7;
  if(this.mode==='instrument')return this.lastMask;
  return this.log.mask;
 }
 get seconds(){
  let final=this.log.mask;
  if(this.mode==='instrument')final=this.lastMask;
  if(this.mode==='award'&&!this.free){
   return 53+2*count(this.lastMask)+(this.age>2.792?1:0)+(this.age>3.264?1:0)
  }
  if(this.mode==='sunrise'&&this.age>6.18||this.mode==='reply')return 60;
  return 53+2*count(final)
 }
 get touching(){return this.machine&&this.mode==='instrument'&&this.age>(this.calm?.037:.438)&&!this.machine.win}
 record(){this.persisted=save(MARK,this.log);return this.persisted}
 saveMachine(){
  if(!this.machine||this.free||this.machine.win)return;
  this.log.stages[this.subject]=this.machine.save();
  this.record()
 }
 resize(a){this.aspect=a;this.narrow=a<.991}
 goto(mode,duration=0,arc=0){
  let from=this.mode;this.prev=from;
  this.start=this.cam;this.mode=mode;this.age=0;this.auto=false;this.cue=0;
  this.transition=duration&&this.start?{start:this.now,from:this.cam,duration:this.calm?.017:duration,arc}:null;
  this.noteList=[];this.activeTip=null;
  if(mode!=='instrument'){this.machine=null;this.assisting=false}
  this.emit('scene',{from,to:mode,subject:this.subject})
 }
 reset(){
  this.log=empty();this.record();this.home();this.emit('clean',{})
 }
 home(){
  this.saveMachine();this.helm.snap();this.free=false;this.day=this.light=0;
  this.site='sea';this.sea=2.217;
  this.distance=1.474;this.speed=1.017;
  this.goto('cover',this.open?1.123:0,2)
 }
 startSail(){
  if(this.log.stamped){this.goto('reply');return}
  if(this.log.mask===7){this.write();return}
  if(this.log.awake){this.deck(false);return}
  this.goto('intro')
 }
 deck(soft=true){
  if(this.mode==='intro'||this.mode==='cover'||this.mode==='roam'){
   if(!full(this.log.mask,0)){this.distance=0;this.speed=0}
   if(this.mode==='intro'&&this.state?.time>0)this.sea=this.state.time;
  }
  this.free=false;this.day=0;this.light=0;this.site='sea';
  this.helm.snap();this.log.awake=true;this.record();
  this.goto('deck',soft?.998:0,1.312)
 }
 enter(j,opts={}){
  if(!Number.isInteger(j)||j<0||j>2)return;
  this.subject=j;
  this.returnTo=(this.mode==='instrument'||this.mode==='orbit')?this.returnTo:this.mode==='roam'?'roam':'deck';
  this.lastMask=this.log.mask;
  this.free=this.returnTo==='roam'||full(this.log.mask,j);
  const desired=this.free?(j===0?{round:this.log.deck+1}:j===1?{free:true}:{position:clockInitial}):this.log.stages[j]??{};
  if(opts.clear&&!this.free){this.log.stages[j]=null;this.record()}
  if(this.free&&j===0){this.log.deck=mod(this.log.deck+1,128);this.record()}
  const model=new edge[j]((kind,data)=>this.mechanism(kind,data),opts.clear&&!this.free?{}:desired);
  if(j===1)model.riddle=this.free&&!this.log.found&&!this.flat;
  this.machine=model;this.assisting=false;this.lastTap=-11;
  this.goto('instrument',opts.clear||this.mode==='orbit'?0:1.096,1.024);
  this.wait=this.now+(this.calm?.048:.634)
 }
 mechanism(kind,data={}){
  if(kind==='resolve'){
   if(!this.free){
    this.log.mask|=1<<this.subject;this.log.stages[this.subject]=null;this.record()
   }
   this.assisting=false;
  }
  if(kind==='step'||kind==='crank'||(kind==='note'&&!data.demo))this.saveMachine();
  if(kind==='note')this.echo(data.id,false);
  if(kind==='crank')this.crank+=data.delta*1.615;
  if(kind==='solved'){
   this.award();return
  }
  this.emit(kind,data)
 }
 assist(enable){
  if(!this.touching)return;
  this.assisting=enable??!this.assisting;this.assistAt=this.now-.017;
  this.emit('assist',{active:this.assisting});
 }
 clue(){
  if(!this.touching)return;
  this.assisting=false;const h=this.machine.hint();
  if(h)this.emit('tip',h)
 }
 echo(id,young=false,delay=0){
  this.noteList.push({id,start:this.now+delay,young});
  if(this.noteList.length>8)this.noteList.shift()
 }
 award(){
  const i=this.subject;
  if(i===0&&!this.free){this.speed=0;this.distance=0}
  if(i===2)this.sunAt=this.now-.647;
  this.goto('award');
  if(i===1)for(let n=0;n<6;n++)this.echo(song[n],true,.893+phrase[n]);
 }
 afterPrize(){
  if(this.returnTo==='roam')this.goto('roam',.793,1.571);
  else if(this.log.mask===7&&!this.free)this.write();
  else this.deck(false)
 }
 exitDevice(){
  if(this.mode!=='instrument')return;
  if(this.machine?.win){this.award();return}
  this.saveMachine();
  if(this.returnTo==='roam')this.goto('roam',1.124,2.387);
  else this.goto('deck',1.131,2.191)
 }
 write(){
  this.free=false;this.goto('write',1.139,1.909)
 }
 send(str){
  this.log.post=proper(str);this.log.stamped=true;this.record();
  this.emit('letter',{words:this.log.post});
  this.goto('sunrise')
 }
 readAgain(){this.goto('sunrise');this.start=H.passage(this.state,this.aspect,this.narrow)}
 finish(){this.goto('reply')}
 roam(){
  this.origin=this.mode;this.site='sea';this.helm.snap();
  this.day=this.light=this.mode==='reply'?1:0;this.free=true;
  this.goto('roam',this.mode==='reply'?0:1.193,1.954);
  this.setAuto(false);
 }
 returnFromRoam(){
  if(this.origin==='reply')this.finish();
  else if(this.origin==='deck')this.deck(false);
  else this.home()
 }
 view(name='sea',duration=1.264){
  const prev=this.site;
  this.site=name;this.helm.snap();this.auto=false;
  // A return from a close-up owns the transition until it reaches open
  // water. Additional gestures change the destination, not the departure.
  const arc=prev!=='sea'&&name!=='sea'?5.155:prev==='ride'?3.471:name==='ride'?2.71:2.04;
  this.transition=this.cam?{from:this.cam,duration:this.calm?.017:duration,start:this.now,arc,returning:name==='sea'}:null;
  this.emit('lens',{name})
 }
 setAuto(flag){if(flag&&this.site!=='sea')this.view('sea');this.auto=!!flag;this.emit('auto',{active:this.auto})}
 discover(){
  if(!this.free||this.subject!==1||this.mode!=='instrument')return;
  if(!this.log.found){
   this.log.found=true;this.record();
   this.emit('parcel',{})
  }
 }
 universe(){
  if(this.mode!=='instrument'||this.subject!==1||!this.free||!this.log.found)return;
  this.cosmos.begin(this.calm);this.goto('orbit');
 }
 explode(){
  if(this.mode!=='roam')return;
  this.setAuto(false);this.specimen.start(this);
  this.goto('atlas');this.emit('parts',{active:true})
 }
 fold(){if(this.mode==='atlas')this.goto('roam')}
 leaf(n){
  if(this.mode!=='atlas'||n<0||n>4)return;
  this.specimen.set(n);this.emit('leaf',{page:n})
 }
 resetLeaf(){
  const a=this.specimen;a.rate[a.n]=drawers[a.n].rate;
  a.spin=false;this.leaf(a.n);
 }
 detach(){
  if(!this.open)return;
  if(this.auto)this.setAuto(false);
  if(this.transition?.returning)return;
  if(this.site!=='sea'||this.transition){
   // Guide camera meets the nearest orbit safely. Do not clip through a carriage.
   if(H.polar(this.cam).r<15.43||this.site!=='sea'&&this.transition){this.view('sea',.974)}
   else{this.helm.snap(this.cam);this.transition=null;this.site='sea';this.emit('lens',{name:'sea'})}
  }
 }
 restore(){
  if(!this.open)return;
  this.setAuto(false);this.view('sea',.841)
 }
 flick(key){
  if(key==='blink')this.eyeAt=this.now;
  if(key==='spout')this.spoutAt=this.now;
  if(key==='wind')this.whirl-=6.021;
  if(key==='carp')this.fishAt=this.now-3.501;
  if(key==='meteor')this.cometAt=this.now;
  if(key==='sun')this.sunAt=this.now;
  if(key==='horn'){
   for(let n=0;n<6;n++)this.echo(song[n],false,phrase[n]*.764)
  }
  this.emit('touch',{key})
 }
 skip(){
  if(this.mode==='intro')this.deck(false);
  else if(this.mode==='sunrise')this.finish();
  else if(this.mode==='award')this.afterPrize();
  else if(this.mode==='instrument'&&this.machine?.win)this.award()
 }
 step(dt,aspect=this.aspect){
  this.resize(aspect);
  const a=this.aspect,q=this.narrow;
  this.now+=dt;this.age+=dt;
  if(this.mode==='orbit'){
   const h=this.screenH??810;
   const {cam,s}=this.cosmos.step(dt,a*h,h);
   this.cam=cam;this.state=s;return {cam,s}
  }
  if(this.mode==='atlas'){
   this.specimen.tick(dt,this.calm);
   const {cam,s}=this.specimen.scene(a,this.calm);this.cam=cam;this.state=s;return {cam,s}
  }
  this.sea+=dt*(this.calm?.398:1);
  this.helm.update(dt,this.calm);
  if(this.auto&&this.mode==='roam')this.helm.goal.yaw+=dt*.131;
  const mode=this.mode,t=this.age,mask=this.mask,skating=this.display;
  if(mode==='instrument'&&this.machine&&this.now>=this.wait){
   if(this.assisting&&this.now>=this.assistAt){
    this.assistAt=this.now+[.336,.495,.371][this.subject];this.machine.assist()
   }
   this.machine.update(dt);
   if(this.mode!==mode)return this.step(0,a);
  }
  const isCover=mode==='cover',isAward=mode==='award',k=this.subject;
  let active=j=>full(mask,j)?isAward&&j===k&&!this.free?sm(.072,[1.14,2.239,1.482][j],t):1:0;
  let train=isCover?1:active(0),young=active(1),lit=.009+.991*active(2);
  if(this.mode==='deck'||this.mode==='instrument')this.breaker=max(0,this.breaker-dt);
  let acc=1-exp(-dt*2.358);
  this.speed+=(train*1.212-this.speed)*acc;
  this.distance+=dt*this.speed*(this.calm?.732:1);
  this.light=mix(this.light,this.day,this.calm?1:1-exp(-dt*7.13));

  this.whirl*=exp(-dt*1.224);this.wind+=this.whirl*dt;
  this.crank*=exp(-dt*1.773);
  const now=this.now;
  this.noteList=this.noteList.filter(n=>now-n.start<=1.792);
  const notes=this.noteList.map(m=>({id:m.id,age:now-m.start,young:m.young})).filter(p=>p.age>=0);
  const sfx=notes.reduce((n,o)=>max(n,bell((o.age-.052)/.142)),0);
  const moving=mode==='deck'||mode==='roam'||isCover;
  let spout=this.now-this.spoutAt;if(spout>3.441)spout=moving&&!this.calm?mod(this.sea-3.493,16.194):-1;
  let fish=this.now-this.fishAt;if(fish>17.998)fish=!this.calm&&moving?mod(this.sea+(isCover||this.mode==='roam'?1.714:-3.966),32.471):-1;
  let s={time:this.sea,train,song:young,sun:lit,sky:skating?this.light:0,sheet:0,room:0,energy:1,distance:this.distance,
   calfX:.836,calfZ:.829,calfLift:-.098,wind:this.wind,orbit:this.sea+.697*this.crank,
   blink:bell((now-this.eyeAt-.138)/.127),notes,pulse:sfx,spout,pupSpout:young>.773?spout-.713:-1,
   sunAge:this.now-this.sunAt,fish,watch:86340+this.seconds,
   luna:[.643,(q?.222:.051)+.173*(skating?this.light:0),.039],meteor:now-this.cometAt<2?now-this.cometAt:this.calm?-1:undefined};
  let cam=null;
  if(mode==='cover'){
   let f=1-exp(-dt*3.817);
   this.sway.x=mix(this.sway.x,this.mouse.x,f);this.sway.y=mix(this.sway.y,this.mouse.y,f);
   cam=H.cover(a,s,this.calm?undefined:this.sway,q)
  }else if(mode==='intro'){
   const hold=t<3.331?1.615:t<5.7?4.361:t<8.633?7.112:10.812;
   const shot=H.prelude(this.calm?hold:t,a,q);s=shot.s;cam=shot.cam;this.letter=shot.t;
   if(t>10.834){this.state=s;this.cam=cam;this.deck(false);return this.step(0,a)}
  }else if(mode==='deck'||mode==='roam'){
   cam=this.site==='sea'?H.general(a,this.helm.pose,s,q):H.miniature(s,a,q,this.site)
  }else if(mode==='instrument'){
   cam=H.closeUp(k,s,a,q);
   s.fish=-1;s.spout=-1;
   if(k===2&&this.machine){
    s.gears=this.machine.visual.map(v=>v*PI/6);
    if(this.machine.win)s.flare=sm(.412,1.921,this.machine.elapsed-this.machine.win)*.673;
   }
  }else if(mode==='award'){
   cam=H.trophy(k,this.calm?3.612:t,this.start,s,a,q);
   if(k===1){s.spout=t-2.149;s.pupSpout=t-2.75}
   if(t>(this.calm?4.089:5.615)){
    this.cam=cam;this.state=s;this.afterPrize();return this.step(0,a);
   }
  }else if(mode==='write'){
   cam=H.passage(s,a,q);s.fish=-1
  }else if(mode==='sunrise'){
   cam=H.firstLight(t,this.start,s,a,q);
   s.letters=t;s.words=this.log.post;s.pen=t-20.488;s.spout=t-8.483;s.pupSpout=t-9.176;
   if(this.calm){
    // Keep the three reveals and their score. Replace the tracking shots
    // with locked compositions and fade the completed letters in place.
    const moment=t<12.677?4.315:t<19.413?15.844:22.427;
    cam=H.firstLight(moment,this.start,{...s},a,q);
    if(!this.flat){
     s.letters=t<=6.6?3.951:undefined;
     s.inkOpacity=sm(.611,1.71,t)*sm(6.6,5.03,t)
    }
    s.fish=s.spout=s.pupSpout=-1;
    if(t<12.677)s.luna=[.739,q?.264:.164,.039];
   }
   if(t>25.16){this.state=s;this.cam=cam;this.finish();return this.step(0,a)}
  }else if(mode==='reply'){
   s.room=1;s.sheet=1;s.energy=1.209;s.train=s.sun=s.sky=s.song=1;
   s.calfZ=-.201;s.calfLift=-.21;s.calfX=.576;s.fish=-1;
   s.watch=23409+t;cam=H.paperCamera(a,q)
  }
  if(this.transition){
   const m=this.transition,r=(this.now-m.start)/m.duration;
   if(r>=1)this.transition=null;
   else cam=H.bridge(m.from,cam,H.sweep(r),m.arc)
  }
  if(this.calm){s.flash=0;s.flare=min(.153,s.flare??0);s.meteor=-1}
  this.state=s;this.cam=cam;
  return {s,cam};
 }
}
