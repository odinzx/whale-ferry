import {rate,pluck} from './temper.mjs';
import {release,pitchOf} from './fibres.mjs';
import {audio,between,ease,hint} from './table.mjs';
import {timingFor,expose,assemble,pictureConfig,soundConfig,encodeSound} from '../app/negative.mjs';

export function composition(seq){
 const len=Math.round(rate*Math.ceil(seq.length+2.4));
 const L=new Float32Array(len),R=new Float32Array(len);
 let seed=6188;const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296-.5);
 for(let [j,{a}] of seq.rows.entries()){
  if(!a.length)continue;
  let x=between(a.at(-1).x/1710)*.868-.434;
  let start=release(seq,j),pitch=pitchOf(seq,j),q=pluck(pitch);
  let length=a.at(-1).t-a[0].t,level=seq.copper?.773:.47+.25*between(length/.49);
  for(let [delay,gain,balance] of [[0,1,x],[.021,.24,-x],[.172,.149,-.592],[.271,.111,.66],[.453,.088,-.71],[.674,.071,.57],[.908,.053,-.15]]){
   let k=Math.round((start+delay)*rate),vol=level*gain,l=vol*Math.sqrt(1-balance),r=vol*Math.sqrt(1+balance);
   for(let m=0;m<q.length&&k<len;k++,m++){L[k]+=l*q[m];R[k]+=r*q[m]}
  }
  // A brush has a damp belly, a bright cluster of hairs and a short paper rasp.
  let v=0,z=0,w=0,g=0,at=1,offset=Math.round(a[0].t*rate),span=Math.round(length*rate);
  for(let n=0;n<span;n++){
   let t=a[0].t+n/rate;
   while(at<a.length-1&&a[at].t<t)at++;
   let t1=noise()+noise()+noise(),s=(at<a.length?a[at].r:9)/23;
   v+=.47*(t1-v);z+=.047*(v-z);
   w+=.0122*(Math.abs(noise())-w);
   g+=.003*(s-g);
   let y=(v-z)*(.0021+.072*w*w)*g*ease(n/1000)*ease((span-n)/1938);
   L[n+offset]+=y*(1-x);R[n+offset]+=y*(1+x)
  }
 }
 const stamp=Math.round((seq.copper?3.87:seq.length-.48)*rate);
 for(let j=0;j<rate*.248;j++){
  let d=j/rate;
  let v=.117*Math.sin(6.283185*d*(187-98*d))*Math.exp(-43*d)+.089*noise()*Math.exp(-115*d);
  L[stamp+j]+=v*.554;R[stamp+j]+=v*.921
 }
 let top=0;
 for(let j=0;j<len;j++)top=Math.max(top,Math.abs(L[j]),Math.abs(R[j]));
 let scale=Math.min(1.72,.767/Math.max(.001,top));
 for(let j=0;j<len;j++){
  let g=scale*ease((len-1-j)/26304);L[j]*=g;R[j]*=g
 }
 return [L,R]
}
export function record(){
 let sources=new Set();
 function sound(){
  let a=audio();
  if(!a){hint('当前浏览器无法播放笔声。');return null}
  return a
 }
 function hush(){
  for(const [s,g,a] of sources){
   let t=a.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.012);
   try{s.stop(t+.113)}catch{}
  }
  sources.clear()
 }
 function send(a,arrays,offset,volume){
  const b=a.createBuffer(arrays.length,arrays[0].length,rate);
  arrays.forEach((ch,j)=>b.copyToChannel(ch,j));
  let s=a.createBufferSource(),g=a.createGain(),group=[s,g,a];
  g.gain.setValueAtTime(0,a.currentTime);
  g.gain.linearRampToValueAtTime(volume,a.currentTime+.012);
  s.buffer=b;s.connect(g).connect(a.destination);
  sources.add(group);
  s.onended=()=>{s.disconnect();g.disconnect();sources.delete(group)};
  s.start(a.currentTime,offset)
 }
 return {hush,init:sound,
  begin(seq,t){
   hush();const a=sound();if(!a)return;
   send(a,composition(seq),t,.713)
  },
  touch(seq){
   let a=audio();if(!a)return;
   const chord=pluck(pitchOf(seq,seq.rows.length-1));
   send(a,[chord],0,.52/Math.max(1,Math.sqrt(sources.size*.46)))
  }
 }
}
export async function plates(){
 const [video,audio]=await Promise.all([pictureConfig(1920,1048),soundConfig()]);
 return video&&audio?{video,audio}:null
}
export async function shoot(config,plate,seq,signal,progress){
 let channels=composition(seq);
 let time=timingFor(channels[0].length/rate);
 let audio=await encodeSound(channels,config.audio,signal);progress(4);
 let cv=document.createElement('canvas');cv.width=config.video.width;cv.height=config.video.height;
 const g=cv.getContext('2d',{alpha:false});
 const video=await expose(cv,sec=>plate.paint(g,seq,Math.min(seq.length,sec)),config.video,signal,v=>progress(Math.floor(4+95*v)),time);
 return assemble(video,audio,time)
}
