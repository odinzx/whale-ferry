/* Fourteen punched notes, seven seconds. Every part including the
 * resonant soundboard is synthesized. The web player and WAV share a take. */
import {answer,validLine} from './paperfold.mjs';
import {pitch} from './watches.mjs';
import {random} from '../app/instruments/brass.mjs';
const {PI,cos,sin,pow,sqrt,exp,min,max,abs,tanh,floor}=Math;
export const rate=48000,beat=3/8,offset=.155,duration=7;
const N=duration*rate,freq=n=>440*2**((n-69)/12);
const voices=new Map;
const soft=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function tone(a,hz,gain,decay,phase=0){
 const t=2*PI*hz/rate,q=exp(-1/rate/decay);
 const s=q*sin(t),c=q*cos(t);
 let y=sin(phase)*gain,x=cos(phase)*gain;
 const len=min(a.length,Math.ceil(rate*decay*9));
 for(let i=0;i<len;i++){
  a[i]+=y;
  let old=x;
  x=c*x-s*y;
  y=c*y+s*old
 }
}
function tine(n){
 if(voices.has(n))return voices.get(n);
 let a=new Float32Array(3.45*rate);
 const f=freq(n),w=(410/f)**.34;
 const partials=[[1,.72,.694],[1.00178,.29,.691],[2.0014,.139,.229],[3.007,.144,.105],[5.934,.165,.067],[6.281,.051,.252],[9.331,.037,.054],[16.87,.036,.037]];
 for(let [r,g,d] of partials){
  if(f*r>14800)continue;
  tone(a,f*r,g,d*w,r*.23)
 }
 let seed=random(n*753+23),last=0;
 for(let j=0;j<a.length;j++){
  let t=j/rate;
  if(t<.094){
   last=.323*last+.677*(seed()-.5);
   a[j]+=.38*last*exp(-193*t)+.111*sin((1123-2663*t)*t)*exp(-82*t)
  }
  a[j]*=soft(t/.0021)*soft((3.446-t)/.46)*w**.64
 }
 voices.set(n,a);return a
}
function bed(n,sec){
 let a=new Float32Array(Math.ceil(sec*rate)),f=freq(n);
 for(let [d,g] of [[-3,.53],[2,.49],[1204,.186],[1898,.117],[2406,.055]])tone(a,f*2**(d/1200),g,3.14,d*.009);
 for(let i=0;i<a.length;i++){
  let t=i/rate;a[i]*=soft(t/.379)*soft((sec-t)/1.213)
 }
 return a
}
export function cutDisc(numbers,returning=null){
 if(numbers.length!==14||numbers.some(x=>!Number.isInteger(x)||x<0||x>=10))throw Error('Punched strip');
 const L=new Float32Array(N),R=new Float32Array(N),rng=random(2510);
 function put(x,start,level,pan){
  let o=Math.floor(start*rate),l=level*sqrt(1-pan),r=level*sqrt(1+pan);
  for(let k=0;k<x.length&&k+o<N;k++){
   L[k+o]+=x[k]*l;R[k+o]+=x[k]*r
  }
 }
 const part=returning?answer(returning):numbers.map(k=>[k]);
 for(let [i,harmony] of part.entries()){
  for(let [j,k] of harmony.entries()){
   const a=tine(pitch[k]),level=(returning?.375:.337)*(i%2?.911:1.014)/Math.pow(harmony.length,.61),pos=(k-4.5)*.095;
   const t=offset+i*beat+(returning?.008*j:0);
   put(a,t,level,pos);
   put(a,t+.0276,level*.144,-pos);
   put(a,t+.5625,level*.104,i%2?-.63:.507);
   put(a,t+1.1211,level*.049,i%2?.46:-.602);
   if(returning){
    put(tine(pitch[k]-12),t+.0131,level*.215,-pos);
    put(a,t+.1875,level*.076,-pos)
   }
  }
 }
 const C=returning?[[35,42,50],[38,45,52],[33,40,47],[35,42,50],[31,38,47],[33,40,47],[40,47,54]]:[[40,47,54],[38,45,54],[35,42,50],[33,40,47],[31,38,47],[38,45,52],[40,47,54]];
 for(let [i,notes] of C.entries()){
  let when=.751*i;
  for(let [j,n] of notes.entries()){
   let voice=bed(n,i===6?2.49:1.937);
   put(voice,when+j*.026,[.131,.051,.036][j],j===0?0:(j===1?-.5:.49))
  }
 }
 for(let j=0;j<7;j++){
  const a=new Float32Array(4290);let k=0;
  tone(a,j%2?361:213,.39,.0241);
  tone(a,j%2?1831:1117,.16,.00949);
  for(let i=0;i<a.length;i++){
   k=.304*k+.696*rng()-.348;
   a[i]=(a[i]+k*exp(-i/520))*soft(i/47)*soft((a.length-i)/910)
  }
  put(a,offset-.075+j*beat*2,.041,j%2?-.48:.43)
 }
 // Small diffuse room, orthogonal feedback with gentle treble absorption.
 let len=[1531,1951,2237,2767,3067,3583,3989,4283];
 let w=len.map(k=>new Float32Array(k)),m=new Float64Array(8),peak=.231;
 for(let i=0;i<N;i++){
  let a=0,x=0,y=0;
  for(let k=0;k<8;k++){
   const v=w[k][i%len[k]];
   m[k]+=.683*(v-m[k]);a+=m[k];x+=v*(k&1?1:-1);y+=v*(k&2?1:-1)
  }
  for(let k=0;k<8;k++){
   w[k][i%len[k]]=(m[k]-.25*a)*(.731-.0211*k)+(k%2?L[i]:R[i])*(k&4?.5:-.5)
  }
  let release=soft((N-i)/(.882*rate));
  L[i]=tanh(1.02*(L[i]+x*.095))*release;
  R[i]=tanh(1.02*(R[i]+y*.095))*release;
  peak=max(peak,abs(L[i]),abs(R[i]))
 }
 for(let i=0;i<N;i++){L[i]*=.443/peak;R[i]*=.443/peak}
 return [L,R]
}
export function answerPair(song,numbers,mask){
 if(!validLine(mask))throw Error('Return ticket');
 const second=cutDisc(numbers,mask);
 return song.map((side,j)=>{
  const all=new Float32Array(N*2);
  all.set(side);all.set(second[j],N);return all
 })
}
export function pressKey(c,k){
 if(!c||k<0||k>9)return;
 const a=tine(pitch[k]);
 const b=c.createBuffer(1,a.length,rate),gain=c.createGain(),src=c.createBufferSource();
 b.copyToChannel(a,0);gain.gain.value=.119;
 src.buffer=b;src.connect(gain);gain.connect(c.destination);src.start()
}
export function master(sound){
 const N=sound[0].length;
 const data=new DataView(new ArrayBuffer(44+N*4));
 const str=(i,s)=>Array.from(s).forEach((v,j)=>data.setUint8(i+j,v.charCodeAt(0)));
 const h=(i,n)=>data.setUint16(i,n,true),u=(i,n)=>data.setUint32(i,n,true);
 str(0,'RIFF');u(4,N*4+36);str(8,'WAVEfmt ');u(16,16);
 h(20,1);h(22,2);u(24,rate);u(28,rate*4);h(32,4);h(34,16);
 str(36,'data');u(40,N*4);
 const r=random(1233);
 for(let i=0;i<N;i++)for(let j=0;j<2;j++)data.setInt16(44+i*4+j*2,Math.round(sound[j][i]*32765+r()-r()),true);
 return new Blob([data],{type:'audio/wav'})
}
export function pickup(ctx,id,ring=true){
 const t=ctx.currentTime+.003;
 const a=ctx.createBuffer(1,ring?26920:3120,rate),v=a.getChannelData(0);
 tone(v,231,.048,.025);tone(v,770,.014,.008);tone(v,2145,.009,.0043);
 if(ring){
  let f=freq([64,74,71,76,81,78,88][id]);
  tone(v,f,.066,.118);tone(v,3.18*f,.013,.05)
 }
 for(let i=0;i<v.length;i++)v[i]*=soft(i/38)*soft((v.length-i)/356);
 const source=ctx.createBufferSource();source.buffer=a;source.connect(ctx.destination);source.start(t)
}

