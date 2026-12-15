#pragma once
#include "dsp.hpp"
namespace muse {
// Resonance spectra are in linear amplitude, not dB. t60 is scaled with
// key, stroke, bridge position, and damper. Unison strings are not copies.
inline F resonance(F f,F at,F octave){
 F cents=log2f(f/at)/octave;
 return 1.f/(1.f+cents*cents);
}
struct Keywork {
 Section&s;
 Rand&r;
 Keywork(Section&b):s(b),r(b.r){}
 void felt(double start,F m,F hold,F v,F panPos=0,F pressure=.47f){
  // A small upright, muted with a strip of wool at the break. A short pair
  // of bright tones at impact followed by a longer, slightly stretched cluster.
  F key=m-60,hi=ss(47,75,m),lo=ss(58,36,m),p=clip(.018f*key+panPos,-.83f,.83f);
  F detune=.008f*sqr(key/17)*(m>60?1:-1);
  F f=hz(m+detune+r.n()*.0067);
  F tau=2.223f*powf(228.f/f,.333f);
  F bright=clip(pressure*.93f+v*.151f+r.n()*.058f,.12f,1.16f);
  F contact=.113f+r.n()*.009f+.033f*hi;
  F loose=r.uni(.87,1.132);
  F release=(.127f+.018f*hi+.117f*lo)*loose;
  F duration=min(hold+release*6.235f,tau*7.733f+.19f);
  int N=at(duration),ch=m<35?1:m<47?2:3;
  F stiffness=(.00021f+.00091f*powf(2,(key-25)/6.f)+lo*.00019f)*loose;
  F kshift=r.uni(.018f,.043f);
  F scale=(1-.084f*hi-.054f*lo)*v*.165f/(.4f+ch*.448f);
  auto strength=[&](F k){
   F x=k*f;
   F node=abs(sine(k*contact*.5f));
   F pos=.233f+.789f*node;
   F shape=.826f+.163f*resonance(x,191,.311)+.34f*resonance(x,491,.226)+.167f*resonance(x,2131,.309)-.061f*resonance(x,826,.214);
   F h=.93f+.487f*lo-.035f*hi,core=1.f/(1.f+powf((k-.91f)/(.891f+.835f*bright+.573f*lo),2.04f-.557f*bright));
   F bass=ss(36,156,x);
   return (core+.015f*bright)*shape*pos*h*(.22f+.78f*bass)*powf(.853f+.116f*bright,k-1);
  };
  for(int j=0;j<ch;j++){
   F pitch=f*(1+(j==1?kshift*.045f:j==2?-kshift*.033f:0));
   vector<F>a(N);
   F uni=r.uni(.81f,1.056f);
   F scattering=j==0?-.113f:j==1?.236f:-.29f;
   int maxK=min(38,int(13380.f/f));
   for(int k=1;k<=maxK;k++){
    double freq=pitch*k*sqrt(1.+stiffness*(k*k-1));
    F t=uni*tau*powf(k,-.711f-.173f*hi)*r.uni(.889f,1.173f);
    F gain=strength(k)*r.uni(.864f,1.135f)*(k==1?1.566f-.294f*lo:k==2?.771f:1);
    double phase=-.56+r.n()*1.294+k*.51;
    F vel=1.f/(1.f+sqr(freq/(1583.+bright*1172.)));
    ring(a,freq,gain*vel,t,phase);
    ring(a,freq*1.00067,gain*(1.117f-.557f*vel)*(.525f+.489f*bright),t*.152f+.00477f,phase+r.n()*.056f);
   }
   for(int i=0;i<N;i++){
    F t=i*h,hit=ss(0,.00604f-.0011f*bright+.00184f*lo,t);
    F decay=expf(-max(0.f,t-hold)/release);
    a[i]*=hit*decay*ss(duration,duration-.081f,t);
   }
   s.sound(start+j*.000133+r.uni(0,.00061),a,scale*(j?.774f:1.f),p+scattering);
  }
  // Felt, damper return, bridge/body resonances. Small, and a little off center.
  {
   EQ box(EQ::bp,239+r.n()*25,1.36f),tip(EQ::bp,f*.944f+1051+273*bright,1.05f);
   One felt(4366);
   s.mono(start-.0037,.131,v*(.057f+.027f*bright),p*.45f,[&](F t,int){
    F noise=r.n(),paper=felt.lo(noise);
    return (2.764f*box.apply(noise)*expf(-t*38)+.78f*tip.apply(paper)*expf(-t*116))*ss(0,.0013,t);
   });
   if(hold<4.5){
    EQ wood(EQ::bp,312+hi*231,1.63);
    s.mono(start+hold,.154,.011f*v,p*.351f,[&](F t,int){return wood.apply(r.n())*expf(-t*42)*ss(0,.005,t);});
   }
  }
 }
 void string(double start,F m,F hold,F v,F x=0,F bite=.67f,int type=0){
  // 0: gut harp, 1: pizzicato, 2: hammered dulcimer, 3: koto-like long bridge.
  F f=hz(m+r.n()*.009),tau=(type==1?.274f:type==2?.801f:1.076f)*powf(295/f,.381f);
  F pick=type==0?r.uni(.071,.141):type==1?r.uni(.18,.243):type==3?.083f:r.uni(.105,.159);
  F low=ss(53,30,m),end=min(hold+.839f,7*tau);
  F stiff=(type==2?.000174f:.000019f)*(1+.4f*low);
  int N=at(end);
  vector<F>a(N);
  F rough=r.n(),vent=r.uni(.87,1.162);
  for(int j=1;j<=min(49,int(14987.f/f));j++){
   double freq=f*j*sqrt(1.+stiff*(j*j-1.));
   F t=tau*powf(j,type==1?-.31f:-.447f)*r.uni(.848f,1.177f);
   F b=type==2?.964f:type==3?.891f:.781f;
   F place=sine(pick*j*.5f);
   F pos=.06f+.94f*abs(place);
   F tilt=powf(j,-(2.071f-.617f*b*bite));
   F cutoff=1.f/(1.f+sqr(freq/(2213+4111*bite)));
   F res=.74f+.378f*resonance(freq,483,.36)+.325f*resonance(freq,841,.23)+.194f*resonance(freq,2577,.37);
   F amp=r.uni(.85f,1.131f)*tilt*pos*cutoff*res/(.082f+.776f*abs(sine(pick*.5f)));
   F phase=rough*.571f+(.067f-1.63f*place)+.48f*j;
   ring(a,freq,amp*1.23f,t,phase);
   ring(a,freq*1.0027f,amp*sqrtf(j)*.574f*bite,t*.138f+.00324f,phase+.026f);
   if(type==2)ring(a,freq*.9973f,amp*.673,t*.956,phase+.23f);
  }
  if(type==1){ring(a,f*2.71,.166,.026,.51);ring(a,144+f*.63,.142,.072,.69);}
  EQ nail(EQ::bp,min(5154.f,974+f*3.89f),1.07),body(EQ::bp,316,.72);
  for(int i=0;i<N;i++){
   F t=i*h,n=r.n();
   a[i]+=.531f*vent*(nail.apply(n)*bite*expf(-t*176)+body.apply(n)*expf(-t*52));
   a[i]*=ss(0,.00271f-.0013f*bite,t)*expf(-max(t-hold,0.f)*10.f)*ss(end,end-.064f,t);
  }
  s.sound(start,a,v*(type==2?.118f:type==1?.196f:.145f),x);
 }
 void tube(double start,F m,F v,F x=0,F decay=1,int kind=0){
  // 0: paired brass pipes. 1: porcelain. 2: tuned glass rim. 3: clock chime.
  using Mode=array<F,3>;
  static const vector<Mode> a[]={
   {{1,1,1.163f},{1.00138f,.423f,1.219f},{2.0031f,.346f,.861f},{2.998f,.088f,.395f},{4.037f,.13f,.399f},
    {5.459f,.069f,.273f},{6.119f,.015f,.17f},{7.197f,.026f,.242f},{8.911f,.061f,.124f},{12.227f,.015f,.063f}},
   {{1,1,.884f},{.99669f,.317f,.65f},{2.013f,.184f,.177f},{3.911f,.31f,.592f},{5.318f,.193f,.214f},
    {7.873f,.172f,.119f},{8.964f,.034f,.376f},{10.912f,.083f,.121f},{15.972f,.095f,.056f}},
   {{1,1,1.647f},{2.7381f,.083f,.973f},{5.117f,.11f,.557f},{8.029f,.061f,.346f},{12.173f,.023f,.137f}},
   {{.5f,.433f,1.597f},{.9991f,1,1.05f},{1.006f,.67f,.919f},{1.194f,.243f,.801f},{1.511f,.357f,.687f},
    {1.974f,.294f,.649f},{2.047f,.367f,.816f},{2.562f,.24f,.391f},{2.99f,.174f,.455f},{3.876f,.29f,.181f},{5.172f,.068f,.121f},{7.233f,.095f,.071f}}
  };
  F f=hz(m+r.n()*.006f),end=decay*(kind==2?8.31f:6.83f);int N=at(end);
  vector<F>b(N);
  for(auto [k,g,d]:a[kind]){
   F bright=.317f+.683f*clip(v*1.61f);
   F amp=g*(k<=2?1:bright)*r.uni(.938f,1.068f);
   ring(b,f*k,amp,decay*d*powf(511.f/f,.183f),r.uni(.001,.221));
  }
  EQ mallet(EQ::bp,min(5700.f,1273+f*1.376f),.671f);
  for(int i=0;i<N;i++){
   F t=i*h;
   if(t<.073)b[i]+=mallet.apply(r.n())*(kind==2?.17f:1.08f)*expf(-t*184);
   b[i]*=ss(0,kind==2?.016f:.00256f,t)*ss(end,end-.38f,t);
  }
  s.sound(start,b,v*(kind==3?.091f:.141f)*powf(531.f/f,.211f),x);
 }
 void wood(double start,F m,F v,F x=.1,F decay=1){
  F f=hz(m+r.n()*.017),tau=decay*powf(244.f/f,.631f),end=tau*2.658f;
  vector<F>b(at(end));
  ring(b,f,1,.39*tau,.53);ring(b,4.002*f,.214,.095*tau,.583);
  ring(b,10.011*f,.121,.066*tau,1.261);ring(b,13.811*f,.055,.043*tau,.177);
  EQ mal(EQ::bp,min(814.f,f*.717f+79.f),.971);
  for(int i=0;i<b.size();i++){
   F t=i*h;
   if(t<.161)b[i]+=mal.apply(r.n())*2.13f*expf(-t*76);
   b[i]*=ss(0,.004f,t)*ss(end,end-.214f,t);
  }
  s.sound(start,b,.205f*v,x);
 }
};
} // muse

