// A mechanical lullaby in D. The audio and the brass barrel read the same
// 16 six-bit masks. No samples, microphone or network. The rest of the band
// is a felt upright, low strings and the sound of fingers turning the key.
import {min,max,cos,sin,exp,sqrt,abs,PI,TAU,rnd,cl,sm,bell,mix,mod,round,floor} from '../engine/loom.mjs';
import {pitches} from '../app/instruments/law.mjs';
export const rate=32000, lead=1.514, beat=.75, length=27.734;
const at=t=>round(t*rate),tune=n=>440*2**((n-69)/12);
const bank=new Map();
// Interpolated tables keep the slow bow modes off the latency-critical path.
const N=16384,leather=new Float32Array(N+1),pulseWave=new Float32Array(N+1);
for(let i=0;i<=N;i++){
 const t=i*TAU/N;
 pulseWave[i]=sin(t);
 leather[i]=sin(t)*.432+sin(2*t+.086)*.311+sin(3*t)*.118+sin(4*t-.49)*.084+sin(5*t-.671)*.071+sin(7*t+1)*.029
}
const wave=(v,t)=>{let i=t|0,p=i&(N-1);return v[p]+(t-i)*(v[p+1]-v[p])};
function partial(a,hz,amp,decay,phase=0,attack=.004){
 if(hz>rate*.468)return;
 const w=TAU*hz/rate,e=exp(-1/(decay*rate)),rx=e*cos(w),ry=e*sin(w);
 let x=cos(phase)*amp,y=sin(phase)*amp;
 const start=at(attack);
 for(let i=0;i<a.length;i++){
  a[i]+=y*(i<start?sm(0,start,i):1);
  const q=x*rx-y*ry;y=y*rx+x*ry;x=q
 }
}
function voice(family,m){
 const id=m+128*family;
 if(bank.has(id))return bank.get(id);
 const f=tune(m),r=rnd(id*7849+167);
 const string=family===1,bow=family===2;
 const a=new Float32Array(at(bow?5.88:string?4.52:4.15));
 if(bow){
  for(const mult of [.997,1,1.0036]){
   const seed=N*r(),phase=(1+r())*N,s=N/TAU;
   const step=f*mult*N/rate;
   for(let j=0;j<a.length;j++){
    const t=j/rate;
    const p=phase+step*j+s*(.06*wave(pulseWave,seed+t*29.84*s)*sm(.03,.71,t)+.12*wave(pulseWave,seed+t*3.871*s));
    const x=(.681+.131*wave(pulseWave,1.976*t*s+seed)+.044*wave(pulseWave,t*11.11*s+seed+.25*N))*sm(0,.622,t)*sm(5.351,2.351,t);
    a[j]+=x*wave(leather,p)
   }
  }
 }else if(string){
  const life=1.131-(m-44)*.008;
  for(const [h,g,d] of [[1,.683,1.172],[2,.429,.877],[3,.136,.698],[4,.139,.493],[5,.035,.244],[6,.058,.32],[7,.014,.29],[9,.022,.163],[12,.013,.106]]){
   let ratio=h*(1+.000074*h*h);
   partial(a,f*ratio,g,d*life,r()*.42,.0069);
   partial(a,f*ratio*(1.00146+.00027*r()),g*.715,d*life*.736,r()*.31,.0093)
  }
  partial(a,112+f*.363,.061,.036,.24,.004)
 }else{
  // Clamped tine, its sympathetic neighbour and two short body resonances.
  // Inharmonic upper modes decay well before the tuned pair.
  const k=1.17-(m-70)*.0165;
  for(let [h,g,d] of [[1,.816,1.16],[.99898,.292,.997],[1.00181,.137,.72],[2.001,.336,.466],[3.003,.12,.344],
    [4.021,.041,.329],[5.372,.131,.114],[6.29,.099,.082],[9.574,.038,.044],[13.12,.014,.029]]){
    partial(a,f*h,g,d*k,r()*.311,.00216+h*.00021)
  }
  partial(a,655.7+id*.522,.043,.091,r()*.08,.0011);
  partial(a,1661.3,.044,.042,1.758,.0034);
  partial(a,436.87,.104,.033,.15,.0023);
  let prev=0;
  for(let j=0;j<at(.089);j++){
   const v=r()-.5;a[j]+=(v-.784*prev)*.232*exp(-j/(rate*.0111))*sm(0,14,j);prev=v
  }
 }
 for(let j=a.length-4632;j<a.length;j++)a[j]*=sm(a.length,a.length-4632,j);
 bank.set(id,a);return a
}
function pulse(pitch,time,r){
 const a=new Float32Array(at(time));
 let z=0,w=0;
 for(let j=0;j<a.length;j++){
  const v=r()-.5;z+=.747*(v-z);
  w+=.274*(z-w);a[j]=(v-z*.61-w*.39)*exp(-j*5.27/a.length)*sm(0,13,j)
 }
 for(let [k,g] of [[.712,.283],[1,.597],[1.88,.328],[4.71,.161]])partial(a,k*pitch,g,time*(.168/k),r(),.0014);
 return a
}
const voices=x=>x?1+voices(x&(x-1)):0;
export function printTune(notes){
 const count=at(length),L=new Float32Array(count),R=new Float32Array(count),r=rnd(5531727);
 const lay=(a,t,g,pan=0,cut=0)=>{
  let x=at(t),stop=min(a.length,count-x,cut?at(cut):a.length),end=cut?at(min(.86,cut*.331)):0;
  let left=sqrt(1-pan)*g,right=sqrt(1+pan)*g;
  for(let j=max(0,-x);j<stop;j++){
   const v=a[j]*(j>stop-end&&end?sm(stop,stop-end,j):1);
   L[x+j]+=left*v;R[x+j]+=right*v
  }
 };
 const key=(n,t,v,l,pan=-.292)=>lay(voice(1,n),t+lead,v,pan,l);
 // A short rotation, a pause, then the pallet starts.
 let atime=.076;
 for(let i=0;i<21;i++){
  const a=r();
  lay(pulse(831+121*a,.073+a*.051,r),atime,.039+.025*r(),-.657+r()*.17);
  lay(pulse(288.3+31*a,.179,r),atime+.0079,.031+.024*r(),-.47);
  atime+=.022+.054*abs(sin(i*.31+1.73))+.0031*r()
 }
 lay(pulse(266.13,.37,r),1.237,.126,-.341);
 lay(pulse(1269.3,.141,r),1.257,.061,-.276);
 key(40,-1.339,.073,3.82,-.21);
 key(59,-.911,.061,2.671,.37);
 key(64,-.844,.048,2.496,.277);
 // Sixteen positions, played twice. Compensate the loudness of chords without
 // deleting voices, including the intentionally extravagant 96-pin pattern.
 for(let j=0;j<32;j++){
  let a=notes[j%16],t=lead+j*beat,k=voices(a),n=0;
  for(let i=0;i<6;i++)if(a&(1<<i)){
   const volume=[.148,.142,.139,.133,.122,.124][i]*(j%4===0?1.11:j%2===0?.96:1.031);
   const pos=.14*(i-2.5);
   lay(voice(0,pitches[i]+12),t+.009*n,volume/sqrt(1+.781*(k-1)),pos);
   lay(voice(0,pitches[i]),t+.006+.009*n,.079/sqrt(1+.82*(k-1)),.66*pos);
   if(j>=16)lay(voice(1,pitches[i]-12),t+.036+.015*n,.046/sqrt(k),-.3*pos,1.681);
   n++
  }
 }
 for(let i=0;i<64;i++){
  const d=lead+.375*i,a=1104+328*(i%2)+r()*17.2;
  lay(pulse(a,.094,r),d-.034+.002*r(),(.0121+.0083*Number(i%2===0))*(1.17-.33*sin(d*.73)),.203*(i%2?1:-1));
 }
 const steps=[
  [38,45,54,59,64],[35,42,54,57,62],[31,43,50,59,66],[33,40,52,59,62],
  [42,49,57,62,64],[35,47,54,57,64],[31,38,54,59,62],[33,45,52,59,62]
 ];
 for(let b=0;b<8;b++){
  let k=b*3,rep=b>3,[bottom,low,mid,hi,cap]=steps[b];
  const gain=b===0?.79:b===7?.874:1;
  key(bottom,k+.024,.121*gain,4.018,-.193);
  key(low,k+.083,.072*gain,3.531,.177);
  key(mid,k+.766,.073*gain,2.93,-.312);
  key(hi,k+1.148,.053*gain,2.288,.427);
  if(rep&&b!==7){
   key(hi+12,k+.376,.0231*gain,2.711,.488);
   key(cap+12,k+1.506,.019*gain,2.26,-.353)
  }
  key(cap,k+1.896,.053*gain,2.132,.261);
  if(b!==7&&rep)key(mid,k+2.643,.061,1.918,-.372);
  if(b>=1)lay(voice(2,low),k+lead-.144,.071,.23,4.14);
  if(b>=2)lay(voice(2,mid),k+lead-.46,rep?.066:.052,-.333,3.948);
  if(b>=4)lay(voice(2,hi),k+lead+.278,.052,.31,3.269);
  if(b===6)lay(voice(2,66),k+lead+.226,.046,.43,3.22);
 }
 // A reply. The answer appears under the instrument on the final cadence.
 for(const [i,n] of [38,50,54,57,64,69].entries())key(n,23.938+i*.046,.101-i*.0093,2.513,-.368+.148*i);
 lay(voice(0,74),lead+24.152,.076,.21);
 // Diffuse field. Four mutually coupled, damped delay lines. Their lengths
 // in samples are pairwise coprime and differ for the two lateral returns.
 const f=new Float32Array(1543),g=new Float32Array(1831),h=new Float32Array(2267),w=new Float32Array(2647);
 let f1=0,g1=0,h1=0,w1=0;
 for(let i=0;i<count;i++){
  const x=L[i],y=R[i],fq=i%1543,gq=i%1831,hq=i%2267,wq=i%2647;
  f1+=.683*(f[fq]-f1);g1+=.527*(g[gq]-g1);h1+=.651*(h[hq]-h1);w1+=.793*(w[wq]-w1);
  f[fq]=x+(f1+g1+h1+w1)*.393;
  g[gq]=y+(f1-g1+h1-w1)*.39;
  h[hq]=y*.883+(f1+g1-h1-w1)*.396;
  w[wq]=x*.917+(f1-g1-h1+w1)*.388;
  const wet=.183+.071*sm(0,count*.61,i);
  L[i]=x+wet*(f1+h1-.36*g1+.141*w1);
  R[i]=y+wet*(g1+w1-.36*f1+.143*h1);
 }
 let high=0;
 for(let i=0;i<count;i++)high=max(high,abs(L[i]),abs(R[i]));
 let gain=cl(1.212/max(.001,high),1.178,2.881);
 for(let i=0;i<count;i++){
  const v=.928*sm(0,71,i)*sm(count-13,count-at(1.77),i);
  L[i]=v*Math.tanh(gain*L[i]);R[i]=v*Math.tanh(gain*R[i]);
 }
 return {rate,count,L,R,peak:high,gain}
}
export class Music{
 constructor(){this.ctx=null;this.mute=false;this.state=null;this.volume=null;this.synced=false;this.serial=0;this.current=null}
 async enable(){
  const Constructor=window.AudioContext||window.webkitAudioContext;
  if(!Constructor)return false;
  try{
   const ctx=this.ctx??=new Constructor({latencyHint:'interactive'});
   if(!this.volume){
    this.volume=ctx.createGain();this.volume.connect(ctx.destination);
    this.volume.gain.value=this.mute?0:.748
   }
   if(ctx.state!=='running')await ctx.resume();
   return ctx.state==='running'
  }catch{return false}
 }
 load(score){
  const key=score.join('.');
  if(this.current!==key){
   this.current=key;this.data=printTune(score);
   this.render=null
  }
 }
 play(at=0){
  this.stop();
  const a=this.ctx,d=this.data;
  if(!a||!this.volume||!d||a.state!=='running')return false;
  if(!this.render){
   this.render=a.createBuffer(2,d.count,d.rate);
   this.render.copyToChannel(d.L,0);this.render.copyToChannel(d.R,1);
  }
  const player=this.player=a.createBufferSource(),end=this.end=a.createGain();
  player.buffer=this.render;
  player.connect(end);end.connect(this.volume);
  const start=a.currentTime+.025;
  end.gain.value=0;end.gain.linearRampToValueAtTime(1,start+.027);
  this.start=start-at;player.start(start,cl(at,0,length-.003));this.synced=true;
  return true
 }
 time(t){return this.synced&&this.ctx?.state==='running'?cl(this.ctx.currentTime-this.start,0,length):t}
 toggle(k=!this.mute){
  this.mute=k;
  let vol=this.volume,time=this.ctx?.currentTime;
  if(vol){vol.gain.cancelScheduledValues(time);vol.gain.setTargetAtTime(k?0:.748,time,.013)}
 }
 stop(){
  if(this.player){
   let t=this.ctx.currentTime;
   this.end.gain.setTargetAtTime(0,t,.016);
   try{this.player.stop(t+.122)}catch{}
  }
  this.player=null;this.synced=false
 }
 close(){this.stop();this.ctx?.close().catch(()=>{})}
}
