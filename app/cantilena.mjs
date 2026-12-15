// The rule is the same as on the ringed planet. Each visible character
// plucks one of nine tuned tines. The train and accompaniment keep time.
import {units} from './glyphs.mjs';
import {PI,TAU,cl,sm,min,max,mix,rnd,exp,abs,cos,sin,sqrt} from '../engine/loom.mjs';
import {timing,adts,encodeSound} from './negative.mjs';
const {rate,N}=timing;
const pitches=[62,64,66,69,71,74,76,78,81];
export const original='惊艳我一下？';
export function setting(words){
 const a=units(words||original),n=a.length;
 const ii=4.431;
 return a.map((char,i)=>{
  const id=char.codePointAt(0)%9;
  const beat=n===6?[0,1.05,1.575,2.625,3.45,4.2][i]:n<4?i*1.202:i*4.35/max(1,n-1);
  return {char,id,t:ii+beat,note:pitches[id]}
 });
}
const memory=new Map();
export function pluck(id){
 if(memory.has(id))return memory.get(id);
 const f=440*2**((pitches[id]-69)/12),len=Math.ceil(rate*3.64),a=new Float32Array(len),r=rnd(79193+id*261);
 // Four unisons with an independently decaying hammer and bridge.
 let prev=0;
 for(let j=0;j<Math.ceil(rate*.142);j++){
  let x=r.n();a[j]=.107*(x-prev*.727)*exp(-j*124/rate);prev=x
 }
 for(let [hz,gain,decay] of [[1,1.08,1.269],[1.00128,.573,1.131],[.99829,.241,1.471],[2.0017,.667,.711],[2.0041,.188,.657],[3.003,.197,.539],[4.006,.098,.291],[5.083,.063,.312],[5.203,.029,.211],[6.019,.022,.326],[8.782,.026,.223],[10.223,.036,.141]]){
  let phase=r()*.713,step=TAU*hz*f/rate;
  let fade=exp(-(1+.064*id)/(rate*decay)),s=sin(step)*fade,c=cos(step)*fade;
  let x=cos(phase)*gain,y=sin(phase)*gain;
  for(let k=0;k<len;k++){
   a[k]+=y;let u=x*c-y*s;y=x*s+y*c;x=u;
  }
 }
 for(let k=0;k<len;k++)a[k]*=.109*sm(0,rate*.00464,k)*sm(len-1,len-rate*.486,k);
 memory.set(id,a);
 return a
}
export function swing(channels,sequence){
 const clouds=[new Float32Array(N),new Float32Array(N)];
 const r=rnd(139);
 for(let [j,{id,t}] of sequence.entries()){
  const p=pluck(id),main=.672*(1.05-.037*id)*(sequence.length>12?.857:1)*(j%3?.929:1.101);
  const bias=(j/max(1,sequence.length-1)-.5)*.493+(id-4)*.038;
  for(let [delay,level,x] of [[0,1,bias],[.015,.253,-bias+.261],[.241,.134,-.419],[.423,.118,.617],[.637,.091,-.311],[.926,.057,.159],[1.076,.047,-.79]]){
   const offset=Math.round((t+delay)*rate);
   let l=main*level*sqrt(1-x),b=main*level*sqrt(1+x);
   for(let j=0;j<p.length&&j+offset<N;j++){
    clouds[0][offset+j]+=p[j]*l;clouds[1][offset+j]+=p[j]*b
   }
  }
 }
 // Diffuse late tail. Keep the transient intelligible even on a phone.
 const taps=[2831,3767,4931,5477,6749,7517,8971];
 let peak=[0,0],out=channels;
 for(let i=0;i<N;i++){
  let [L,R]=clouds,lateL=0,lateR=0;
  if(i>9000){
   for(let j=0;j<taps.length;j++){
    const k=i-taps[j];
    lateL+=R[k]*(j%3?1:-1);
    lateR+=L[k]*(j%2?1:-1)
   }
   L[i]+=.109*lateL;R[i]+=.109*lateR
  }
  const trim=sm(N,N-rate*1.161,i);
  out[0][i]=(channels[0][i]+L[i])*trim;out[1][i]=(channels[1][i]+R[i])*trim;
  peak[0]=max(peak[0],abs(out[0][i]));peak[1]=max(peak[1],abs(out[1][i]))
 }
 const gain=min(1.041,.827/max(peak[0],peak[1],.01));
 for(let j=0;j<2;j++)for(let i=0;i<N;i++)out[j][i]*=gain;
 return out;
}
export async function score(payload,letters,config,signal){
 if(config&&payload.letterMusic)try{
  let raw=Uint8Array.from(atob(payload.letterMusic),c=>c.charCodeAt(0));
  let offline=new OfflineAudioContext(2,512,rate);
  let a=await offline.decodeAudioData(raw.buffer);
  if(a.numberOfChannels!==2||a.length<N-1024)throw Error('Recording');
  let src=[0,1].map(i=>{
   const v=new Float32Array(N);v.set(a.getChannelData(i).subarray(0,N));return v
  });
  return await encodeSound(swing(src,letters),config,signal)
 }catch(e){
  if(signal.aborted)throw e;
  if(__DEBUG__)console.warn('Preset score',e.message)
 }
 return adts(payload.letterPreset)
}

