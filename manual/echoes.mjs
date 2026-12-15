/* Six dry+room buses, a linked session. All buffer offsets are measured
 * at the recording rate, all transport controls in seconds. */
import {raw,meta,between,lerp} from './table.mjs';
export const rate=32000,seconds=96,stamps=10,span=seconds*stamps;
export const blank=()=>new Float32Array(span+1).fill(1);
export const sample=(v,t)=>{const x=between(t*stamps,0,span),i=Math.floor(x);return i>=span?v[span]:lerp(v[i],v[i+1],x-i)};
export const stems=[
 ['琴音','钢琴、拨弦、钟管、鼓',44.014,'#1b5952'],
 ['乐队','弦乐、管乐与人声织体',69.814,'#266880'],
 ['机芯','铅笔、怀表、齿轮',61.28,'#96522a'],
 ['汽笛','小火车、喷泉与海浪',17.092,'#b04824'],
 ['风声','穿堂风、鸟鸣',82.86,'#587155'],
 ['鲸声','鲸妈妈和幼鲸的呼唤',47.82,'#3a4874']
];
export function align(record,idx){
 const data=record.getChannelData(0),{at,w}=meta.leader[idx],span=w.length;
 let total=0,best=-1,lag=0;
 for(let v of w)total+=v*v;
 const hi=Math.min(3712,data.length-at-span);
 for(let delta=-256;delta<=hi;delta++){
  let s=0,t=0,k=at+delta;
  for(let j=0;j<span;j++){const a=data[k+j];s+=a*w[j];t+=a*a}
  const ratio=s/Math.sqrt(t*total+1e-27);
  if(ratio>best){best=ratio;lag=delta}
 }
 if(best<.866||record.sampleRate!==rate||record.numberOfChannels!==2||record.length-lag<rate*seconds-2000)throw Error('Reel could not be aligned');
 return {record,lag,confidence:best}
}
let decoding;
export function loadDesk(){
 if(!decoding)decoding=decodeTracks().catch(e=>{decoding=null;throw e});
 return decoding
}
async function decodeTracks(){
 const Core=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!Core)throw Error('No offline decoder');
 const dec=new Core(2,256,rate);
 let a=[],next=0;
 async function read(){
  while(next<6){
   let i=next++;
   let data=await raw('bus'+i).arrayBuffer();
   const b=await dec.decodeAudioData(data);
   a[i]=align(b,i)
  }
 }
 await Promise.all([read(),read()]);
 return a
}
export function fold(reels,levels,lines){
 const frames=seconds*rate,slice=rate/stamps;
 const sum=[new Float32Array(frames),new Float32Array(frames)];
 for(let [i,{record,lag}] of reels.entries()){
  if(!levels[i])continue;
  let L=record.getChannelData(0),R=record.getChannelData(1);
  let vol=levels[i],x=lines[i];
  for(let k=0;k<span;k++){
   let m=vol*x[k],grad=vol*(x[k+1]-x[k])/slice;
   let start=k*slice,end=Math.min(start+slice,record.length-lag);
   for(let j=Math.max(start,-lag);j<end;j++){
    sum[0][j]+=L[j+lag]*(m+(j-start)*grad);
    sum[1][j]+=R[j+lag]*(m+(j-start)*grad)
   }
  }
 }
 let top=0;
 for(let track of sum)for(let k=0;k<frames;k++)top=Math.max(top,Math.abs(track[k]));
 if(top<.00002)throw Error('Silence');
 const master=Math.min(1,.9/top);
 if(master<1)for(let track of sum)for(let k=0;k<frames;k++)track[k]*=master;
 return sum
}
export function play(context,reels,offset,levels,lines){
 let channels=[],vca=context.createGain();
 const begin=context.currentTime+.052,last=begin+seconds-offset;
 vca.gain.setValueAtTime(0,begin);
 vca.gain.linearRampToValueAtTime(.714,begin+.016);
 vca.connect(context.destination);
 function curve(i,x){
  let gain=channels[i].scale.gain;
  let now=Math.max(begin,context.currentTime),t=offset+(now-begin);
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(sample(x,t),now);
  for(let j=Math.floor(t*stamps)+1;j<=span;j++){
   if(x[j]===x[j-1]&&x[j]===x[j+1])continue;
   gain.linearRampToValueAtTime(x[j],begin+j/stamps-offset)
  }
 }
 for(let [i,{record,lag}] of reels.entries()){
  const source=context.createBufferSource(),trim=context.createGain(),scale=context.createGain();
  source.buffer=record;trim.gain.value=levels[i];
  source.connect(trim).connect(scale).connect(vca);
  channels[i]={source,trim,scale};
  curve(i,lines[i]);
  let playAt=offset+lag/rate;
  source.start(begin+Math.max(-playAt,0),Math.max(playAt,0))
 }
 return {begin,last,curve,
  at:()=>Math.min(seconds,offset+Math.max(0,context.currentTime-begin)),
  faders(v){for(let [i,c] of channels.entries())c.trim.gain.setTargetAtTime(v[i],context.currentTime,.017)},
  stop(){
   const now=context.currentTime;
   vca.gain.cancelScheduledValues(now);
   vca.gain.setTargetAtTime(0,now,.007);
   for(let c of channels)try{c.source.stop(now+.059)}catch{}
   setTimeout(()=>{vca.disconnect();channels.forEach(c=>{c.source.disconnect();c.trim.disconnect();c.scale.disconnect()})},155)
  }
 }
}
