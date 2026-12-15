#pragma once
#include "dsp.hpp"
namespace muse {
// Studio C. 16-line diffuse late return with continuously modulated taps and
// orthogonal scattering, plus asymmetric wood/glass early reflections.
template<int S>struct Delay {
 static_assert((S&(S-1))==0,"power of two");
 F v[S]{};int w=0;
 inline F read(int back)const{return v[(w-back)&(S-1)];}
 inline F read(F back)const{int k=int(back);F a=read(k),b=read(k+1);return a+(b-a)*(back-k);}
 inline void push(F x){v[w]=x;w=(w+1)&(S-1);}
 inline F diffuse(F x,int d,F k){F v=read(d),u=x-k*v;push(u);return v+k*u;}
};
struct Chamber {
 static constexpr int M=16;
 struct Line {
  Delay<8192> tape;
  F time,speed,ph,amp,dc=0;One lo{3300},hi{89};
  F base,shade;
 };
 Line l[M];
 Delay<4096> smear[6];
 Delay<8192> early[2];
 const F inL[M]={1,1,-1,-1,-1,1,1,-1,1,-1,-1,1,-1,-1,1,1},
         inR[M]={1,-1,1,-1,1,-1,-1,1,-1,1,-1,1,-1,1,1,-1};
 F direct=.24,late=.665;
 Chamber(F rt=3.36,F size=1,F darkness=.38,int seed=8771){
  Rand r(seed);F f[]={31.773f,47.194f,62.759f,81.447f,36.784f,54.113f,44.469f,70.679f,67.627f,42.313f,58.637f,37.351f,87.438f,59.451f,92.439f,78.613f};
  for(int j=0;j<M;j++){
   Line& z=l[j];z.time=.001f*SR*f[j]*size;z.ph=r.r();z.speed=r.uni(.125,.451);z.amp=r.uni(3.717,12.448)*size;
   z.base=powf(.001f,z.time*h/rt);z.shade=r.uni(.76,1.131)*darkness;
   z.lo.k=One(r.uni(2413,5173)).k;
  }
 }
 inline LR process(LR x){
  auto &a=early[0],&b=early[1];
  a.push(x.l);b.push(x.r);
  F L=(a.read(601)+b.read(1597)*.799f-a.read(1921)*.612f+b.read(2213)*.628f-a.read(2519)*.419f+b.read(3053)*.346f-a.read(1739)*.434f);
  F R=(b.read(827)+a.read(1237)*.865f-b.read(1719)*.738f-a.read(2111)*.604f+b.read(2423)*.383f-a.read(2903)*.284f+b.read(3257)*.504f);
  F il=a.read(1201)*.83f+b.read(1343)*.33f+L*.15f,ir=b.read(1207)*.83f-a.read(1627)*.33f+R*.15f;
  il=smear[2].diffuse(smear[1].diffuse(smear[0].diffuse(il,173,.599f),281,-.624f),587,.57f);
  ir=smear[5].diffuse(smear[4].diffuse(smear[3].diffuse(ir,199,.568f),313,-.581f),557,.591f);
  F q[M],outA=0,outB=0;
  for(int j=0;j<M;j++){
   auto &z=l[j];
   F back=z.time+z.amp*sine(advance(z.ph,z.speed));
   F v=z.tape.read(back);
   F dark=v+z.shade*(z.lo.lo(v)-v);
   F raw=(dark-.065f*z.hi.lo(dark))*z.base;
   q[j]=raw;
   outA+=(j&4?-raw:raw);outB+=(j&8?raw:-raw);
  }
  // Normalized block Hadamard, 4 stages
  for(int k=1;k<M;k*=2)for(int i=0;i<M;i+=2*k)for(int j=i;j<i+k;j++){
   F a=q[j],b=q[j+k];q[j]=a+b;q[j+k]=a-b;
  }
  for(int j=0;j<M;j++)l[j].tape.push(.25f*(q[(j*5+3)&15]+il*inL[j]+ir*inR[j]));
  return {L*direct+outA*.143f*late,R*direct+outB*.143f*late};
 }
 void run(Track&v,bool loop=false){
  eq(v,EQ(EQ::hi,122,.707));eq(v,EQ(EQ::shelfH,5750,.63,-3.09));
  if(loop)for(int i=max(0,(int)v.size()-at(6.82));i<v.size();i++)process(v[i]);
  for(auto &x:v)x=process(x);
  eq(v,EQ(EQ::peak,436,.681,-1.83));eq(v,EQ(EQ::hi,97,.731));
 }
};
// Soft spectral balance and short-term dynamic gain, linked stereo.
struct Desk {
 int N;bool loop;Track dry,room;
 Desk(int samples,bool repeat=false):N(samples),loop(repeat),dry(N),room(N){}
 void bus(Section&s,F db=0,bool detail=false){
  if(!s.buf.size())return;
  F mult=s.fader*gain(db);
  level(s.buf,mult);stats(s.name,s.buf,detail);
#if defined(NIGHT_POST_TAP)
  NIGHT_POST_TAP(s);
#endif
  add(dry,s.buf);add(room,s.buf,s.send);
  Track().swap(s.buf);
 }
 void fold(F rt,F size,F dark,F amount,bool detail=false){
  auto c=make_unique<Chamber>(rt,size,dark);c->run(room,loop);
  level(room,amount);stats("room",room,detail);add(dry,room);
 }
};
void compress(Track&x,F threshold=-17,F ratio=1.58f,F knee=11.2f,F attack=.067,F release=.263,bool loop=false){
 One follower(15);F trim=0,atk=-expm1f(-h/attack),rel=-expm1f(-h/release);
 for(int i=loop?-min<int>(at(4.),x.size()):0;i<(int)x.size();i++){
  auto z=x[i<0?i+(int)x.size():i];F a=follower.lo(.5f*(sqr(z.l)+sqr(z.r)));
  F d=dB(sqrtf(max(1e-15f,a)))-threshold;
  F part=clip(.5f+d/knee);F below=.5f*knee*part*part;
  F dest=(d>=knee*.5f?d:below)*(1-1/ratio);
  trim+=(dest-trim)*(dest>trim?atk:rel);
  if(i>=0)x[i]*=gain(-trim);
 }
}
// Transparent look-ahead, hold & exponential release.
void limit(Track&x,F ceiling=-1.65,bool loop=false){
 int N=x.size(),size=at(.0047);F cap=gain(ceiling);
 vector<F>g(N,1.f);F target=1;F atk=1.f/size,rel=1.f/at(.076);
 auto read=[&](int k){if(loop)k=(k+N)%N;if(k<0||k>=N)return 0.f;return x[k].pk();};
 for(int i=loop?-min(N,at(.72)):0;i<N;i++){
  F maxNow=read(i+size);
  F d=cap/max(1e-8f,maxNow);
  if(d<1){
   for(int j=0;j<=size;j++){
    int u=i+j;if(loop)u=(u+N)%N;
    if(u>=0&&u<N)g[u]=min(g[u],1+(d-1)*soft(j*atk));
   }
  }
 }
 F bottom=1;
 for(int i=loop?-min(N,at(.72)):0;i<N;i++){
  int k=i>=0?i:i+N;target=min(g[k],target+rel*(1-target));
  if(i>=0){x[i]*=target;bottom=min(bottom,target);}
 }
 printf("limiter max GR = %.2fdB\n",-dB(bottom));
}
void glue(Track&x,F trim,bool loop,F ceiling=-1.8f){
 eq(x,EQ(EQ::hi,26,.66));level(x,gain(trim));
 compress(x,-17.5,1.58,10.65,.063,.274,loop);
 limit(x,ceiling,loop);
}
} // muse

