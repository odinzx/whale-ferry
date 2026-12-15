#pragma once
#include "keys.hpp"
namespace muse {
enum class Tone {Corde,Solo,Viole,Basso,Cor,Air,Flute,Reed,Alto,Choir,Harmonium};
struct Wavetable {
 static const int M=2048;
 F buf[M+1]{};
 double energy{};
 void partial(int k,F amp,F phase){
  energy+=amp*amp;
  for(int i=0;i<M;i++)buf[i]+=amp*sine(float(i)*k/M+phase);
 }
 void balance(F v){
  F r=v/sqrtf(max(1e-8,energy));
  for(int i=0;i<M;i++)buf[i]*=r;
  buf[M]=buf[0];
 }
 inline F sample(F phase){
  F x=phase*M;int k=int(x);F a=buf[k];return a+(x-k)*(buf[k+1]-a);
 }
};
struct Articulation {
 F attack=-1,release=-1,crescendo=0,body=.77f,port=0,noise=1,vibrato=1;
 int count=0;
};
struct Bow {
 Section &s; Rand &r;
 Bow(Section&sec):s(sec),r(sec.r){}
 // Tone colours, with narrow body resonances's changing emphasis. k=harmonic index.
 static F spectrum(Tone tone,int k,F x,F f,F push,F variability){
  F h=k,fr=k*f;
  auto f0=[&](F u,F w){return resonance(fr,u*variability,w);};
  F res=0;
  switch(tone){
   case Tone::Corde:case Tone::Solo:case Tone::Viole:case Tone::Basso:{
    F shade=tone==Tone::Viole?.764f:tone==Tone::Basso?.458f:tone==Tone::Solo?.96f:1.f;
    F a=f0(291*shade,.124)*.69f+f0(414*shade,.16)*.59f+f0(531*shade,.108)*.852f;
    F b=f0(719*shade,.19)*.474f+f0(1049*shade,.173f)*.63f+f0(1298*shade,.12f)*.456f;
    F c=f0(1797*shade,.188)*.507f+f0(2598*shade,.241)*1.17f+f0(3319*shade,.179f)*.62f+f0(4491*shade,.226f)*.32f;
    F body=.183f+.119f*push+a+b+c*(.49f+.39f*push);
    F slope=(.019f+.981f*powf(h,-1.217f+.313f*push)),low=.453f+.547f*ss(37*shade,229*shade,fr);
    F distance=1.f/(1.f+powf(fr/((3314+push*2273)*(shade*.44f+.56f)),2.441f));
    F node=.631f+.467f*abs(sine(h*.064f+.068f*x));
    res=body*slope*distance*low*node;break;
   }
   case Tone::Cor:{
    F lobes=.294f+.81f*f0(413,.58)+.63f*f0(688,.317)+.215f*f0(1223,.24f);
    F curve=(.273f+ss(33,213,fr)*.726f)*powf(h,-.597f+.52f*push);
    res=lobes*curve*expf(-fr/(416+push*542))*powf(.991f,h);
    break;
   }
   case Tone::Air:case Tone::Flute:{
    F power=tone==Tone::Air?.78f:1.16f;
    F b=k==1?1.f:k==2?.132f+push*.334f:k==3?.177f+.193f*push:k==4?.076f*push:(.158f+.23f*push)/h;
    res=b*powf(.724f+.198f*push,h-1)*power/(1+sqr(fr/(1423+1604*push)));
    if(tone==Tone::Flute)res*=k==1?.877f:k==2?1.283f:1.11f;
    break;
   }
   case Tone::Reed:{
    F parity=k%2?1:(.07f+.236f*ss(82,1324,fr));
    res=parity*(.36f+f0(511,.637f)+f0(1522,.347f)*.667f+f0(2416,.172f)*.483f)*powf(h,-.73f)*expf(-fr/(1102+push*1491));break;
   }
   case Tone::Alto:case Tone::Choir:{
    F base=tone==Tone::Choir?.921f:1.086f;
    F a=f0(base*(396+293*push),.207f);
    F b=f0(base*(893+411*push),.167f);
    F c=f0(base*(2326+666*push),.129f);
    res=(.109f+.767f*a+.296f*b+.227f*c)*powf(h,-1.36f+.291f*push)*expf(-fr/5950);break;
   }
   case Tone::Harmonium:{
    F parity=k%2?1.f:.479f;
    res=powf(h,-.71f)*(.731f+.596f*f0(687,.21f))*(.63f+.37f*parity)*expf(-fr/(951+push*1258));break;
   }
  }
  return res;
 }
 void tone(Tone tone,double start,F m,F len,F vol,F pos,Articulation a={}){
  bool wind=tone==Tone::Air||tone==Tone::Flute||tone==Tone::Reed,horn=tone==Tone::Cor;
  bool choir=tone==Tone::Alto||tone==Tone::Choir,solo=tone==Tone::Solo;
  bool organ=tone==Tone::Harmonium,low=tone==Tone::Basso;
  F f=hz(m);
  int n=a.count>0?a.count:wind||solo?1:horn||organ?3:choir?7:low?4:7;
  F spread=n==1?0:choir?.506f:horn?.214f:low?.173f:.323f;
  F scale=vol*(horn?.145f:choir?.107f:wind?.135f:low?.186f:.149f)/sqrtf(n);
  F atk=a.attack>0?a.attack:min(.381f*len,wind?.094f:horn?.165f:solo?.093f:choir?.474f:.243f);
  F rel=a.release>0?a.release:min(.373f*len,wind?.123f:horn?.263f:solo?.137f:choir?.601f:.287f);
  F vibBase=wind?.094f:horn?.021f:choir?.211f:low?.071f:organ?.011f:solo?.173f:.139f;
  
  
  for(int j=0;j<n;j++){
   F idx=n==1?0:(F(j)/(n-1)-.5f)*2;
   F panPos=pos+(idx+r.n()*.17f)*spread;
   F shift=(r.n()*.081f+.306f*idx)*min(atk,.147f);
   F begin=start-.235f*atk+shift;
   F length=len+.235f*atk-shift+rel*r.uni(.833,1.136);
   F chest=r.uni(.956,1.038),tilt=r.n(),beating=r.n();
   Wavetable breath,shine;
   int partials=min(97,int(16640.f/f));
   for(int k=1;k<=partials;k++){
    F ph=r.n()*(wind?.231f:horn?.342f:.5f)+k*.21f;
    F filter=r.uni(.708,1.225),res=r.uni(.973,1.026);
    F ph2=ph+r.n()*(horn?.061f:wind?.079f:.117f);
    F b=spectrum(tone,k,tilt,f,.152f,chest*res)*filter;
    F u=spectrum(tone,k,tilt,f,.974f,chest*res)*filter;
    breath.partial(k,b,ph);shine.partial(k,u,ph2);
   }
   breath.balance(1);shine.balance(1);
   F drift=r.rand2()*(n>1?.066f:.016f),bend=r.uni(-.118,.041);
   F s1=r.r(),s2=r.r(),s3=r.r(),s4=r.r(),s5=r.r();
   F hzV=(wind?r.uni(4.67,5.54):horn?r.uni(3.42,4.81):choir?r.uni(4.59,6.41):r.uni(4.93,6.18));
   F vib=vibBase*r.uni(.724,1.23)*a.vibrato;
   F bowChange=r.uni(.533,1.376),pulse1=r.uni(.79,1.44),phase=r.r(),vPhase=r.r();
   F actualAtk=atk*r.uni(.773,1.174);
   F gainVar=r.uni(.86f,1.154f);
   F slew=abs(a.port)>.02?min(len*.436f,(wind?.101f:solo?.128f:.212f)):min(len*.43f,.093f);
   F port=clip(a.port,-9,9);
   F nQuiet=wind?.194f:choir?.029f:horn?.023f:.074f;
   EQ noise(EQ::bp,wind?f*2.23f+648:choir?1749:horn?647:2912,.91f);
   EQ focus(EQ::bp,wind?f:choir?476:horn?355:1098,wind?10.4:2.85);
   One rough(19.7),dust(4790);
   s.mono(begin,length+.01f,scale*gainVar,panPos,[&](F t,int i){
    F u=t/length;
    F airy=r.n(),sn=rough.lo(airy);
    F pp=sine(s1+.539f*t),breathing=sine(s2+pulse1*t);
    F roll=sine(s3+2.34f*t),thumb=sine(s4+t*bowChange);
    F rate=hzV*(1+.069f*breathing+.113f*sn+.036f*pp);
    F vibrato=sine(advance(vPhase,rate));
    F dev=vib*(.777f+.146f*roll+.093f*thumb)*ss(.087f,.491f,t);
    F driftNow=drift+.019f*pp+.012f*thumb+sn*(wind?.921f:choir?.771f:.741f);
    F bowIn=ss(0,actualAtk,t),airOut=ss(length,len+.185f*atk-shift,t);
    F enter=ss(slew,-.007f,t);
    F accent=bowIn*expf(-t*4.f);
    F note=driftNow+dev*vibrato+enter*(bend+port)-(wind?.183f:horn?.058f:.029f)*(1-airOut);
    F freq=f*(1+note*(.05776226f+note*(.0016682f+note*.00003212f)));
    F turn=advance(phase,freq);
    F arc=.127f*ss(0,.69f,u)-.109f*ss(.82f,1,u);
    F tension=(u-.462f)*a.crescendo+arc;
    F attackVel=clip(.73f*a.body+.054f*roll+.091f*thumb+tension*.66f+accent*.217f+.37f*sn);
    F b=breath.sample(turn),q=shine.sample(turn),z=b+attackVel*(q-b);
    F motor=.876f+tension+.069f*pp+.049f*breathing+.036f*roll+sn*.463f;
    if(wind)motor+=.061f*vibrato;
    else if(!horn&&!choir)motor+=.087f*thumb;
    F aNoise=noise.apply(airy),bNoise=focus.apply(airy);
    F color=(aNoise*.77f+bNoise*1.45f)*nQuiet*a.noise*(1+.83f*(1-bowIn)+accent*.683f);
    F envelope=bowIn*airOut;
    F main=z*motor*envelope;
    F bow=ss(.0,actualAtk*.337f,t)*airOut*(.227f+.756f*envelope);
    return main+color*bow;
   });
  }
 }
 void bow(double start,F m,F len,F vol,F pos=0,Articulation a={}){
  tone(m<40?Tone::Basso:m<60?Tone::Viole:Tone::Corde,start,m,len,vol,pos,a);
 }
 void flute(double t,F m,F d,F v,F x,F port=0){
  Articulation a;a.port=port;if(port){a.attack=min(.059f,.321f*d);a.release=.089f;}
  a.crescendo=-.37f;a.noise=.938f;tone(Tone::Air,t,m,d,v,x,a);
 }
};
} // muse

