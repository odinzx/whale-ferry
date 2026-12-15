import {min,max,abs,cl,mod,sin,cos,PI,sm} from '../engine/loom.mjs';
import {SLOTS,BEAT,PERIOD} from './magnet.mjs';
// The clock, live playback and recorded version share the same note table.
// A stereo take has two revolutions under different harmonies.
const pad=.127,LENGTH=24;
const wet=[1.089,1.183,1.154,1.203,1.281,1.087];
const velocity=(id,n,k)=>wet[id]*(k%4===0?1.121:k%2?.937:1)*1.351/Math.sqrt(1+.43*(n-1));
const nBits=k=>k?1+nBits(k&(k-1)):0;
const midi=(chord,when,step,fn)=>{
 let n=nBits(chord),j=0;
 for(let id=0;id<6;id++)if(chord&(1<<id)){
  fn(when+(j++)*.013,id,velocity(id,n,step))
 }
};
const skip=(buf,n)=>Math.max(0,(buf.duration-n)/2);
export function floatScore({waltz,gems},score,cycle=true){
 const S=waltz.sampleRate,N=LENGTH*S,off1=Math.round(skip(waltz,24)*S),off2=Math.round((skip(gems,24)+pad)*S);
 if(gems.sampleRate!==S)throw Error('rate');
 const planes=[];
 for(let j=0;j<2;j++){
  const stem=waltz.getChannelData(j),tubes=gems.getChannelData(j);
  const ch=new Float32Array(N);
  for(let i=0;i<N;i++)ch[i]=stem[i+off1]*1.063;
  for(let k=0;k<2*SLOTS;k++){
   midi(score[k%SLOTS],k*BEAT,k,(on,id,amp)=>{
    const start=Math.round(on*S),keyStart=off2+4*S*id;
    const stop=Math.floor((4-pad-.006)*S);
    for(let i=0;i<stop;i++){
     const p=i+start;
     if(p>=N&&!cycle)break;
     ch[p>=N?p-N:p]+=tubes[keyStart+i]*amp
    }
   })
  }
  planes.push(ch)
 }
 let peak=0;
 for(let p of planes)for(let i=0;i<N;i++)peak=max(peak,abs(p[i]));
 let gain=cl(.965/max(.1,peak),.722,1.746);
 for(let p of planes)for(let i=0;i<N;i++){
  const fade=cycle?1:sm(0,.139*S,i)*sm(N-1,N-1.314*S,i);
  p[i]=Math.tanh(p[i]*gain*1.173)*.971*fade
 }
 return {planes,S,N}
}
export function discWav(bank,row){
 const {planes,S,N}=floatScore(bank,row);
 const buf=new ArrayBuffer(44+4*N),d=new DataView(buf);
 const u=(i,v)=>d.setUint32(i,v,true),s=(i,v)=>d.setUint16(i,v,true);
 const word=(i,w)=>{for(let j=0;j<w.length;j++)d.setUint8(i+j,w.charCodeAt(j))};
 word(0,'RIFF');u(4,36+4*N);word(8,'WAVEfmt ');u(16,16);s(20,1);s(22,2);
 u(24,S);u(28,S*4);s(32,4);s(34,16);word(36,'data');u(40,4*N);
 for(let i=0;i<N;i++){
  d.setInt16(44+4*i,Math.round(planes[0][i]*32766),true);
  d.setInt16(46+4*i,Math.round(planes[1][i]*32766),true)
 }
 return new Blob([buf],{type:'audio/wav'})
}
export function decodeBank(data,rate=32000){
 const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!C)return Promise.reject(Error('WebAudio unavailable'));
 const decoder=new C(2,128,rate);
 return Promise.all(['waltz','gems','birth'].map(async key=>{
  const b=atob(data[key]),x=new Uint8Array(b.length);
  for(let i=0;i<x.length;i++)x[i]=b.charCodeAt(i);
  const music=await decoder.decodeAudioData(x.buffer);
  return [key,music]
 })).then(x=>Object.fromEntries(x))
}
export class Celesta{
 constructor(ear,data){
  this.ear=ear;this.data=data;this.playing=false;this.timers=[];
  this.trim=null;this.serial=-1;this.failed=false
 }
 async prepare(){
  if(this.sounds)return this.sounds;
  if(!this.loading)this.loading=decodeBank(this.data);
  try{
   this.sounds=await this.loading;
   return this.sounds
  }catch(err){this.failed=true;throw err}
 }
 stop(fast=false){
  if(!this.trim)return;
  const c=this.ear.ctx,now=c.currentTime,d=fast?.031:.133;
  const trim=this.trim;trim.gain.cancelScheduledValues(now);
  trim.gain.setTargetAtTime(0,now,d/3.1);
  for(let b of this.timers){try{b.stop(now+d*2)}catch{}}
  this.playing=false;this.timers.length=0;this.trim=null;
  setTimeout(()=>trim.disconnect(),560)
 }
 attach(source){
  this.timers.push(source);
  source.onended=()=>{
   const i=this.timers.indexOf(source);if(i>=0)this.timers.splice(i,1);
   source.disconnect()
  }
 }
 start(o){
  this.stop(true);
  const c=this.ear.ctx;
  const t=c.currentTime+.041;
  const phase=o.time+.041;
  this.trim=c.createGain();this.trim.gain.value=0;this.trim.connect(this.ear.bus);
  this.trim.gain.setTargetAtTime(1,t,.016);
  const at=this.at=t-phase;
  if(phase<14.61){
   const a=c.createBufferSource();a.buffer=this.sounds.birth;
   a.connect(this.trim);a.start(t,phase);this.attach(a)
  }
  const b=c.createBufferSource(),vol=c.createGain();
  b.buffer=this.sounds.waltz;b.loopStart=skip(b.buffer,24);b.loopEnd=b.loopStart+LENGTH;b.loop=true;
  const when=max(t,at+PERIOD);
  b.connect(vol);vol.connect(this.trim);
  vol.gain.value=0;vol.gain.setTargetAtTime(1.063,when,phase<PERIOD?.059:.018);
  b.start(when,b.loopStart+mod(max(0,phase-PERIOD),LENGTH));this.attach(b);
  this.next=max(0,Math.ceil((phase-PERIOD-.124)/BEAT));
  this.serial=o.series;this.playing=true;
  this.cued=new Map();
 }
 sample(id,level=1.055,when=0,trim=null){
  const e=this.ear;if(!e.ready||e.host.v.settings.muted)return;
  if(!this.sounds){e.pluck(id,.012,.79);return}
  const c=e.ctx;
  let go=c.currentTime+.005,begin=when||go;
  const buf=this.sounds.gems,node=c.createBufferSource(),v=c.createGain();
  node.buffer=buf;node.connect(v);v.connect(trim||e.bus);v.gain.value=level;
  const late=max(0,go-begin);
  node.start(max(begin,go),skip(buf,24)+pad+id*4+late,max(.01,4-pad-late-.007));
  if(trim)this.attach(node);
  else node.onended=()=>{node.disconnect();v.disconnect()};
  return node
 }
 tick(o){
  const e=this.ear,c=e.ctx;
  if(!o||o.paused||!e.ready||e.host.v.settings.muted||!c){if(this.trim)this.stop(true);return}
  if(!this.sounds){
   if(!this.loading&&!this.failed)this.prepare().catch(()=>{});
   return
  }
  if(c.state!=='running')return;
  if(!this.playing||o.series!==this.serial||Math.abs(o.time-c.currentTime+this.at)>.175)this.start(o);
  const time=c.currentTime-this.at;
  if(!o.paused&&Math.abs(o.time-time)>.021){o.clock=max(0,o.clock+time-o.time);o.time=max(0,time)}
  // Schedule ahead. If the score is edited before this slot, replace just that chord.
  const queue=k=>{
   const chord=o.row[k%SLOTS],when=this.at+PERIOD+BEAT*k,sources=[];
   midi(chord,when,k,(t,id,level)=>{sources.push(this.sample(id,level,t,this.trim))});
   this.cued.set(k,{chord,when,sources})
  };
  for(let [k,p] of this.cued){
   if(p.when<c.currentTime+.014)this.cued.delete(k);
   else if(p.chord!==o.row[k%SLOTS]){
    for(let n of p.sources)n?.stop();
    queue(k)
   }
  }
  while(this.next*BEAT+PERIOD<time+.241)queue(this.next++);
 }
}
