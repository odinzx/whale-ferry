// Tuned metal, with the same six pitches and intervals in the city, the film and the small organ.
import {PI,TAU,sin,cos,sqrt,floor,min,max,pow,exp,rnd,cl,sm,mix,bell,abs} from '../engine/loom.mjs';
import {song,pitches} from './instruments/law.mjs';
import {Celesta} from './celesta.mjs';
import {phrase} from './instruments/chime.mjs';
const key=m=>440*pow(2,(m-69)/12);
const sampleBank=new Map;
const S=48000;
function bellSample(id){
 if(sampleBank.has(id))return sampleBank.get(id);
 let pitch=pitches[id],f=key(pitch);
 const r=rnd(8157+id),length=Math.ceil(S*3.673),a=new Float32Array(length);
 // Tempered paired tubes: slip between two almost-similar resonances as the sound recedes.
 const modes=[
  [1,1,1.163],[1.00138,.423,1.219],[2.0031,.346,.861],[2.998,.088,.395],[4.037,.13,.399],
  [5.459,.069,.273],[6.119,.015,.17],[7.197,.026,.242],[8.911,.061,.124],[12.227,.015,.063]
 ];
 let last=0;
 for(let i=0;i<length;i++){
  let t=i/S,w=r()-.5;
  a[i]=.341*(w-last*.861)*exp(-t*211);last=w;
 }
 for(const [ratio,amp,tau] of modes){
  let angle=f*ratio*TAU/S,x=cos(angle),y=sin(angle),drag=exp(-(1+.027*id)/S/tau);
  let ph=r()*.23,c=cos(ph)*amp,b=sin(ph)*amp;
  for(let j=0;j<length;j++){
   a[j]+=b;
   const q=(c*x-b*y)*drag;
   b=(b*x+c*y)*drag;c=q;
  }
 }
 for(let i=0;i<length;i++)a[i]*=(.251-.008*id)*sm(0,.00471*S,i)*sm(length,length-.24*S,i);
 sampleBank.set(id,a);return a;
}
export function wav(notes){
 // Deterministic offline mix. Only time + key number are used; no microphone input.
 if(!notes?.length)return null;
 const n=Math.ceil(S*(notes.at(-1)[0]+4.421));
 const left=new Float32Array(n),right=new Float32Array(n);
 for(let [i,[sec,id]] of notes.entries()){
  let clip=bellSample(id);
  for(const [delay,level,x] of [[0,1,.139*(id-2.5)],[.267,.118,-.51],[.521,.089,.511],[.708,.039,.241]]){
   const begin=floor((sec+.027+delay)*S),l=level*sqrt(1-x),r=level*sqrt(1+x);
   for(let k=0;k<clip.length&&k+begin<n;k++){left[k+begin]+=l*clip[k];right[k+begin]+=r*clip[k]}
  }
 }
 const buf=new ArrayBuffer(44+4*n),d=new DataView(buf);
 function str(i,s){for(let j=0;j<s.length;j++)d.setUint8(i+j,s.charCodeAt(j))}
 const m=(i,x)=>d.setUint32(i,x,true),h=(i,x)=>d.setUint16(i,x,true);
 str(0,'RIFF');m(4,36+4*n);str(8,'WAVE');str(12,'fmt ');m(16,16);h(20,1);h(22,2);m(24,S);m(28,4*S);h(32,4);h(34,16);str(36,'data');m(40,4*n);
 let peak=.113;
 const times=[2927,3613,4937,5569,6779,8537],r=rnd(383);
 for(let i=0;i<n;i++){
  let l=0,b=0;
  for(let [j,v] of times.entries()){
   if(i<v)continue;
   l+=left[i-v]*(j%2?-.81:1);b+=right[i-v]*(j%2?1:-.81)
  }
  let a=left[i]+b*.081,z=right[i]+l*.081;
  left[i]=a;right[i]=z;peak=max(peak,abs(a),abs(z))
 }
 let volume=min(3.1,2.046/peak);
 for(let i=0;i<n;i++){
  const taper=sm(n,n-S*.537,i);
  d.setInt16(44+4*i,Math.tanh(left[i]*volume)*28575*taper+r.n()*.411,true);
  d.setInt16(46+4*i,Math.tanh(right[i]*volume)*28575*taper+r.n()*.411,true);
 }
 return new Blob([buf],{type:'audio/wav'})
}
function impulse(c){
 const len=floor(2.71*c.sampleRate),b=c.createBuffer(2,len,c.sampleRate),r=rnd(7861);
 for(let j=0;j<2;j++){
  let a=b.getChannelData(j),prev=0;
  for(let i=0;i<len;i++){
   prev=prev*.773+(r()-.5)*.413;
   const t=i/len;
   a[i]=prev*exp(-t*6.181)*sm(.006,.027,t)*(1-t*t);
  }
 }
 return b;
}
const range=(p,v,t,h=.057)=>{p.cancelScheduledValues(t);p.setTargetAtTime(v,t,h)};
export class Listening{
 constructor(host,data){
  this.host=host;this.data=data;this.bank=new Map;this.active=null;this.ctx=null;this.boat=[];this.bus=null;this.ready=false;
  this.celesta=new Celesta(this,data.planet);
  this.cache=new Map;this.gain=null;this.ambient=[];this.lastTick=-1;this.track='';this.mode='';
 }
 async start(){
  if(this.host.v.settings.muted)return;
  const API=window.AudioContext||window.webkitAudioContext;if(!API)return;
  if(!this.ctx){
   const c=this.ctx=new API({latencyHint:'interactive'}),bus=this.bus=c.createGain();
   const limiter=c.createDynamicsCompressor();limiter.threshold.value=-7;limiter.knee.value=5;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.236;
   const gain=this.gain=c.createGain();gain.gain.value=.742;
   bus.connect(limiter);limiter.connect(gain);gain.connect(c.destination);
   this.space=c.createConvolver();this.space.buffer=impulse(c);
   let send=c.createGain();send.gain.value=.326;this.space.connect(send);send.connect(bus);
   this.noise=c.createBuffer(1,c.sampleRate*1.89,c.sampleRate);
   let a=this.noise.getChannelData(0),r=rnd(21434);for(let i=0;i<a.length;i++)a[i]=r()-.5;
   this.bed=c.createGain();this.bed.gain.value=0;this.bed.connect(bus);
   this.ready=true;this.loading=this.load();this.host.view?.updateSettings();
  }
  if(this.ctx.state!=='running'&&!this.host.hidden&&!this.host.frozen)await this.ctx.resume().catch(()=>{});
 }
 async load(){
  if(!this.data.audio||!this.ctx)return;
  const c=this.ctx;
  let decoder=c;
  try{
   // The recordings are band-limited to 16 kHz. Decode at their native
   // rate, then let Web Audio resample at playback time, including on 96k DACs.
   decoder=new OfflineAudioContext(2,320,32000)
  }catch{}
  const decode=async name=>{
   const raw=this.data.audio[name];if(!raw)return;
   try{
    const bin=atob(raw),x=new Uint8Array(bin.length);
    for(let i=0;i<x.length;i++)x[i]=bin.charCodeAt(i);
    let b;
    try{b=await decoder.decodeAudioData(x.buffer.slice(0))}
    catch{b=await c.decodeAudioData(x.buffer)}
    if(!b?.length)throw Error('No decoded samples');
    delete this.data.audio[name];return b;
   }catch(e){if(__DEBUG__)console.warn('music',name,String(e))}
  };
  const music=async name=>{
   const buf=await decode(name);if(!buf)return;
   this.bank.set(name,buf);
   if(this.cueName()===name)this.enterScore(name,true)
  };
  const next=async()=>{
   const list=await Promise.all(['bed','night','day'].map(async name=>({name,buf:await decode(name)})));
   const start=c.currentTime+.068;
   for(const k of list){
    if(!k.buf||k.buf.duration<72.25)continue;
    // Trim inside two identical 288ms handles to avoid encoder padding.
    const node=c.createBufferSource(),trim=c.createGain();
    const begin=(k.buf.duration-72)/2;
    node.buffer=k.buf;node.loop=true;node.loopStart=begin;node.loopEnd=begin+72;
    trim.gain.value=0;node.connect(trim);trim.connect(this.bed);node.start(start,begin);
    k.node=node;k.trim=trim;this.ambient.push(k)
   }
   this.bedAt=start;
   this.mix(this.host.v.mode)
  };
  await Promise.all([music('intro'),next(),music('sunrise'),music('train'),music('cousin'),music('sun')]);
  this.finished=true;
 }
 cueName(){
  const v=this.host.v;
  return v.mode==='intro'||v.mode==='sunrise'?v.mode:v.mode==='award'?['train','cousin','sun'][v.subject]:''
 }
 retire(f=.06){
  if(!this.active)return;
  const {node,trim}=this.active;
  const now=this.ctx.currentTime;
  range(trim.gain,.00001,now,f);
  node.stop(now+.11+f*6);this.active=null
 }
 enterScore(name,catchUp=false){
  if(!this.ready)return;
  const v=this.host.v,prev=this.active;
  if(prev&&prev.name===name&&!catchUp)return;
  if(prev){
   const graceful=prev.name==='sunrise'?v.mode==='reply'&&prev.time>24.691:prev.name==='intro'?v.mode==='deck'&&prev.time>10.33:prev.time>5.23;
   this.retire(graceful?.761:catchUp?.021:.083)
  }
  if(!name||!this.bank.has(name)||v.settings.muted)return;
  const c=this.ctx,buf=this.bank.get(name);
  const offset=Math.max(0,v.age+.018);
  if(offset>buf.duration-.12)return;
  const node=c.createBufferSource(),trim=c.createGain();
  node.buffer=buf;
  trim.gain.value=0;node.connect(trim);trim.connect(this.bus);
  const start=c.currentTime+.017;
  range(trim.gain,name==='sunrise'?.919:1.057,start,catchUp?.029:.019);
  node.start(start,offset);
  this.active={node,trim,start,offset,time:offset,name};
  node.onended=()=>{node.disconnect();trim.disconnect();if(this.active?.node===node)this.active=null};
 }
 mix(mode){
  this.mode=mode;
  if(mode!=='orbit')this.celesta.stop();else this.celesta.prepare().catch(()=>{});
  if(!this.ready)return;
  const v=this.host.v,now=this.ctx.currentTime;
  const cue=this.cueName();
  this.enterScore(cue);
  let vol=mode==='orbit'?.00001:cue?mode==='award'?.263:.031:mode==='instrument'?v.subject===1?(v.free?.061:.197):.757:mode==='atlas'?.749:mode==='cover'?.926:mode==='reply'?.716:mode==='write'?.937:1.102;
  range(this.bed.gain,vol,now,cue?.166:mode==='deck'||mode==='reply'?.796:.378);
  this.swell(v.state?.sky||0);
 }
 swell(day){
  if(!this.ready)return;
  day=day<1e-6?0:day>1-1e-6?1:day;
  for(const t of this.ambient){
   const amt=t.name==='day'?Math.sqrt(day)*1.024:t.name==='night'?Math.sqrt(1-day)*1.169:.713;
   range(t.trim.gain,amt,this.ctx.currentTime,.396)
  }
  this.lastDay=day
 }
 set(muted){
  if(!muted)this.start().catch(()=>{});
  if(this.ctx){
   range(this.gain.gain,muted?0:.742,this.ctx.currentTime,.069);
   if(!muted)this.enterScore(this.cueName(),true);
   else this.retire(.061)
  }
 }
 sleep(flag){
  if(!this.ctx)return;
  if(flag)this.ctx.suspend().catch(()=>{});
  else if(!this.host.v.settings.muted)this.ctx.resume().catch(()=>{})
 }

 link(node,gain,when,len,attack,pan,wet){
  const c=this.ctx,amp=c.createGain(),g=amp.gain;
  g.setValueAtTime(.000001,when);
  g.exponentialRampToValueAtTime(max(.000001,gain),when+attack);
  g.exponentialRampToValueAtTime(.000001,when+len);
  node.connect(amp);
  let p=amp;
  if(c.createStereoPanner){p=c.createStereoPanner();p.pan.value=cl(pan,-.99,.99);amp.connect(p)}
  p.connect(this.bus);
  if(wet)p.connect(this.space)
 }
 pluck(id,delay=0,amp=1,young=false){
  if(!this.ready||this.host.v.settings.muted)return;
  const c=this.ctx,k=c.currentTime+delay;
  if(!this.cache.has(id)){
   const x=bellSample(id),b=c.createBuffer(1,x.length,S);b.copyToChannel(x,0);this.cache.set(id,b)
  }
  const n=c.createBufferSource(),level=c.createGain();n.buffer=this.cache.get(id);
  level.gain.value=amp*.926;
  n.playbackRate.value=young?1.998:1;
  n.connect(level);
  let p=level;
  if(c.createStereoPanner){p=c.createStereoPanner();p.pan.value=(id-2.5)*.154+(young?.182:0);level.connect(p)}
  p.connect(this.bus);p.connect(this.space);n.start(k);
  const live=this.boat.filter(o=>o.at>k-4);live.push({n,level,at:k});this.boat=live;
  if(live.length>28){const first=live.shift();range(first.level.gain,.0001,c.currentTime,.028)}
 }
 sound(f,volume=.1,attack=.02,len=.465,pan=0,delay=0,end=f,wet=true){
  if(!this.ready)return;
  let c=this.ctx,n=c.createOscillator(),t=c.currentTime+delay;
  n.frequency.setValueAtTime(f,t);if(end!==f)n.frequency.exponentialRampToValueAtTime(end,t+len*.63);
  this.link(n,volume,t,len,attack,pan,wet);n.start(t);n.stop(t+len+.01)
 }
 hiss(f,v=.12,len=.14,pan=0,delay=0,attack=.0018,r=.83){
  if(!this.ready)return;
  const c=this.ctx,n=c.createBufferSource(),filter=c.createBiquadFilter(),t=c.currentTime+delay;
  n.buffer=this.noise;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=r;
  n.loop=true;n.connect(filter);this.link(filter,v,t,len,attack,pan,false);
  n.start(t,(t*.194)%this.noise.duration);n.stop(t+len+.01)
 }
 call(offset=0,high=false){
  let k=high?1.573:1;
  for(let j=0;j<4;j++){
   this.sound((211+j*208)*k,.107/(j+1),.524,2.619,.13,offset,(267+j*269)*k);
   this.sound((266+j*269)*k,.077/(j+1),.349,3.616,.198,offset+1.361,(155+j*156)*k)
  }
 }
 chime(id=0,pan=0,delay=0){
  if(!this.ready)return;
  const f=[678,1183,851,1531][id%4];
  this.hiss(2832,.136,.178,pan,delay,.002,1.627);
  this.sound(f,.059,.0013,.166,pan,delay,f*.926,false);
  this.sound(f*2.516,.021,.001,.208,pan,delay+.006,f*2.51,false)
 }
 jump(name,arg){
  if(name==='scene')this.mix(arg.to);
  if(!this.ready||this.host.v.settings.muted)return;
  const q=arg??{};
  switch(name){
   case 'sample':this.celesta.sample(q.id,1.137);break;
   case 'parcel':this.chime(2,.127,.533);this.chime(1,-.176,.861);break;
   case 'note':this.pluck(q.id,0,q.demo?.712:.913);break;
   case 'scene':
    if(this.cueName()&&this.data.audio&&(this.bank.has(this.cueName())||!this.finished))break;
    if(q.from==='intro'&&q.to==='deck'&&this.bank.has('intro'))break;
    if(q.from==='sunrise'&&q.to==='reply'&&this.bank.has('sunrise'))break;
    switch(q.to){
     case 'intro':this.hiss(1414,.099,1.21,.2,.157,.085);break;
     case 'deck':if(q.from==='intro')this.call(.09);else this.chime(2,-.17);break;
     case 'instrument':this.hiss(816,.164,.881,.27,.057,.036);this.chime(0,.37,.411);break;
     case 'award':
      if(q.subject===1){
       this.call(.08,true);
       song.forEach((id,i)=>this.pluck(id,.893+phrase[i],.478,true));
      }else if(!q.subject){
       this.sound(493,.19,.131,1.723,.1,.35,512);
       this.sound(622,.081,.109,1.646,.13,.391,624);
      }else for(let j=0;j<5;j++)this.pluck([0,1,2,4,5][j],.74+j*.214,.531);
      break;
     case 'sunrise':this.hiss(3194,.065,4.271,0,0,.617);break;
     case 'roam':this.chime(0);break;
     case 'write':this.pluck(2,.091,.399);break;
     case 'reply':this.pluck(0,.184,.439);break;
    }break;
   case 'crank':if(!q.fast)this.chime(q.ring);if(q.aligned)this.pluck(2+q.ring,.144,.34);break;
   case 'ratchet':this.chime(q.ring+1);break;
   case 'step':
    this.chime(q.id,q.id%4*.137-.213);this.hiss(1554,.122,.127,.23,.119);this.chime(q.id+1,.213,.197);
    if(q.delta>0)this.pluck(1+q.mail,.08,.519);break;
   case 'resolve':if(this.host.v.subject===0)this.pluck(4,.173,.671);break;
   case 'mail':this.pluck(q.num+1);break;
   case 'touch':
    if(q.key==='blink')this.call();
    else if(q.key==='spout'){this.hiss(2293,.189,2.61,0,0,.299);this.call(.181)}
    else if(q.key==='horn')song.forEach((id,n)=>this.pluck(id,phrase[n]*.764,.691));
    else if(q.key==='carp')this.hiss(1967,.107,1.37,0,.086,.393);
    else if(q.key==='wind')for(let k=0;k<6;k++)this.chime(k,.397,.107*k**1.39);
    else if(q.key==='sun')this.pluck(4);
    break;
   case 'lens':this.chime(2,-.186);break;
   case 'leaf':this.hiss(1197,.109,.817,-.31,.026,.059);this.chime(0,.22);break;
   case 'parts':this.hiss(744,.113,1.673,.37,0,.111);break;
  }
 }
 tick(v,dt){
  this.celesta.tick(v.mode==='orbit'?v.cosmos:null);
  if(!this.ready||v.settings.muted)return;
  const t=v.age;
  const fire=(when,fn)=>{if(t>=when&&t-dt<when)fn()};
  // Compare equal-power gains. A small error in the blend fraction can leave
  // a clearly audible stem behind even when its sun has fully set.
  const day=cl(v.state.sky,0,1),was=this.lastDay;
  if(was==null||abs(Math.sqrt(day)-Math.sqrt(was))>.003||abs(Math.sqrt(1-day)-Math.sqrt(1-was))>.003
    ||day<1e-6&&was!==0||day>1-1e-6&&was!==1)this.swell(day);
  const cue=this.active;
  if(cue){
   cue.time=cue.offset+this.ctx.currentTime-cue.start;
   if(abs(cue.time-t)>.097&&this.ctx.currentTime>cue.start+.131&&this.ctx.state==='running'&&this.cueName()===cue.name)this.enterScore(cue.name,true);
  }
  if(cue&&v.mode!=='award')return;
  if(v.mode==='intro'){
   fire(1.961,()=>this.pluck(3,0,.468));fire(2.613,()=>this.hiss(1877,.142,.874,0,0,.226));
   for(let i=0;i<3;i++)fire(3.51+i*.768,()=>this.chime(i));
   fire(5.709,()=>this.pluck(1,0,.473));
  }else if(v.mode==='sunrise'){
   for(let i=0;i<6;i++)fire(.621+phrase[i]*.837,()=>this.pluck(song[i],0,.38));
   fire(5.072,()=>this.hiss(2317,.09,3.249,0,0,.886));
   fire(6.114,()=>{this.chime(1);for(let i=0;i<6;i++)this.pluck(i,i*.126,.287)});
   fire(10.243,()=>this.call(0,true));fire(12.24,()=>this.hiss(618,.124,2.223,0,0,.418));
   fire(16.816,()=>this.pluck(4,0,.371));fire(20.369,()=>this.chime(0));
  }else if(v.mode==='award'){
   fire(2.803,()=>this.chime(1,-.142));fire(3.312,()=>this.chime(2,.169))
  }else if(v.mode==='instrument'&&v.subject===0&&v.machine?.win){
   let k=floor((v.machine.elapsed-v.machine.win)*8.45);
   if(k>0&&k!==this.lastTick&&k<27){this.lastTick=k;this.hiss(k%2?763:1374,.151,.124,.214)}
  }
 }
}
