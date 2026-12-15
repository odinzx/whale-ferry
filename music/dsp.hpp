#pragma once
// No sample files or third-party instruments. Small offline stereo room & synthesis kit.
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <algorithm>
#include <vector>
#include <numeric>
#include <memory>
#include <array>
#include <string>
#include <random>
#include <utility>
#include <functional>
#include <complex>
#include <map>
#include <stdexcept>
#include <initializer_list>
#include <chrono>
namespace muse {
using namespace std;
using F=float;
constexpr int SR=48000;
constexpr double PI=3.14159265358979323846,TW=2*PI,H=1./SR;
constexpr F h=1.f/SR;
inline F sqr(F x){return x*x;}
inline F clip(F f,F a=0,F b=1){return max(a,min(f,b));}
inline F soft(F a){a=clip(a);return a*a*(3-2*a);}
inline F ss(F a,F b,F x){return soft((x-a)/(b-a));}
inline F ease(F x,F a,F b,F c,F d){return ss(a,b,x)*ss(d,c,x);}
inline F pulse(F x,F t,F s){return expf(-sqr((x-t)/s));}
inline F gain(F db){return exp2f(db/6.02059991f);}
inline F dB(F mag){return log2f(max(mag,1e-10f))*6.02059991f;}
inline int at(double t){return lround(t*SR);}
inline double hz(double key){return 440.*exp2((key-69.)/12.);}
struct Rand {
 uint32_t u;
 Rand(int id=2543):u(uint32_t(id)*776347u+1573289u){for(int i=0;i<4;i++)n();}
 inline F n(){u^=u<<13;u^=u>>17;u^=u<<5;return int32_t(u)*4.65661287308e-10f;}
 inline F r(){return .5f*n()+.5f;}
 inline F uni(F a,F b){return a+r()*(b-a);}
 inline F rand2(){return (n()+n()+n())*.577350269f;}
};
// linear interp is -139 dB at 8192 entries
struct Trig {
 static constexpr int SIZE=16384;
 F tab[SIZE+1];
 Trig(){for(int i=0;i<=SIZE;i++)tab[i]=sin(TW*i/SIZE);}
 inline F operator()(F ph)const{
  F t=ph*SIZE;int i=int(floorf(t));F u=t-i;i&=(SIZE-1);
  return tab[i]+u*(tab[i+1]-tab[i]);
 }
} sine;
// normalized turns for time-variant oscillators
inline F advance(F &v,F f){v+=f*h;v-=floorf(v);return v;}
struct LR {
 F l=0,r=0;
 inline LR operator +(const LR b)const{return {l+b.l,r+b.r};}
 inline LR operator -(const LR b)const{return {l-b.l,r-b.r};}
 inline LR operator *(const F k)const{return {l*k,r*k};}
 inline LR operator *(const LR k)const{return {l*k.l,r*k.r};}
 inline LR&operator +=(const LR b){l+=b.l;r+=b.r;return *this;}
 inline LR&operator *=(const F k){l*=k;r*=k;return *this;}
 inline F mid()const{return (l+r)*.5f;}
 inline F pk()const{return max(abs(l),abs(r));}
};
inline LR pan(F x,F v=1){x=clip(x,-.99f,.99f);return {v*sqrtf(1-x),v*sqrtf(1+x)};}
// Damped biquad, canonical filters, float samples, precise coefficients.
struct Biquad {
 double a,b,c,d,e,z1=0,z2=0;
 enum Type{lo,hi,bp,peak,shelfH,shelfL};
 Biquad(Type type=lo,F f=19200,F Q=.7f,F boost=0){set(type,f,Q,boost);}
 void set(Type type,F f,F Q=.71f,F boost=0){
  double v=TW/SR*clip(f,14,22650),s=sin(v),x=cos(v),m=.5*s/Q,A=sqrt(gain(boost)),p=A+1,q=A-1,z=sqrt(A)*2*m;
  d=-2*x;e=1-m;double a0=1+m;
  switch(type){
   case lo:a=c=(1-x)*.5;b=2*a;break;
   case hi:a=c=(1+x)*.5;b=-2*a;break;
   case bp:a=m;c=-m;b=0;break;
   case peak:a=1+m*A;b=d;c=1-m*A;a0=1+m/A;e=1-m/A;break;
   case shelfH:a=A*(p+q*x+z);b=-2*A*(q+p*x);c=A*(p+q*x-z);a0=p-q*x+z;d=2*(q-p*x);e=p-q*x-z;break;
   case shelfL:a=A*(p-q*x+z);b=2*A*(q-p*x);c=A*(p-q*x-z);a0=p+q*x+z;d=-2*(q+p*x);e=p+q*x-z;break;
  }
  a/=a0;b/=a0;c/=a0;d/=a0;e/=a0;
 }
 inline F apply(double x){
  double y=a*x+z1;z1=b*x-d*y+z2;z2=c*x-e*y;return y;
 }
};
using EQ=Biquad;
struct One {
 F y=0,k;
 One(F f=12000):k(-expm1f(-float(TW*H)*f)){}
 inline F lo(F x){return y+=k*(x-y);}
 inline F hi(F x){return x-lo(x);}
};
using Track=vector<LR>;
void eq(Track&b,EQ filt){
 auto r=filt;for(auto &v:b)v={filt.apply(v.l),r.apply(v.r)};
}
void level(Track&b,F p){for(auto&v:b)v*=p;}
void add(Track&x,const Track&y,F p=1,F shift=0){
 int s=at(shift),n=min<int>(x.size()-s,y.size());
 for(int i=max(0,-s);i<n;i++)x[i+s]+=y[i]*p;
}
void fade(Track&x,F t0,F t1,F t2,F t3){
 for(int i=0;i<x.size();i++)x[i]*=ease(i*h,t0,t1,t2,t3);
}
void stats(const string&label,const Track&v,bool detail=false){
 double lo=0,hi=0,cen=0,lr=0;F peak=0;int idx=0;double tot=0;
 for(int i=0;i<v.size();i++){
  auto [x,y]=v[i];if(v[i].pk()>peak)peak=v[i].pk(),idx=i;
  tot+=.5*(x+y);lo+=x*x;hi+=y*y;cen+=.5*(x*x+y*y);lr+=x*y;
 }
 if(peak<1e-8)return;
 int N=v.size();
 printf("%-16s peak %6.2f at %6.2fs  rms %6.2f  corr %.3f  dc %0.2g",label.c_str(),dB(peak),idx*h,dB(sqrt(cen/N)),lr/sqrt(max(lo*hi,1e-24)),tot/N);
 if(detail){
  printf("\n   3s");for(int i=0;i<N;i+=SR*3){double sum=0;int j=i;for(;j<N&&j<i+SR*3;j++)sum+=.5*(sqr(v[j].l)+sqr(v[j].r));printf(" %2.0f",max(-99.f,dB(sqrt(sum/(j-i)))));}
 }
 puts("");fflush(stdout);
}
// Safe clipping, dithered 24-bit linear PCM stereo.
void writeWav(const string&path,const Track&v){
 FILE*f=fopen(path.c_str(),"wb");if(!f)throw runtime_error("cannot write "+path);
 auto put=[&](unsigned int u,int len=4){fwrite(&u,len,1,f);};int n=v.size()*6;
 fwrite("RIFF",1,4,f);put(n+36);fwrite("WAVEfmt ",1,8,f);put(16);put(1,2);put(2,2);put(SR);put(6*SR);put(6,2);put(24,2);
 fwrite("data",1,4,f);put(n);Rand r(173);int overflow=0;
 for(auto z:v)for(F x:{z.l,z.r}){
  if(fabs(x)>1)overflow++;put((int)lrintf(clip(x,-1,1)*8388606.f+.5f*(r.n()+r.n())),3);
 }
 fclose(f);if(overflow)printf("! %d clipped samples\n",overflow);
}
struct Meter {
 chrono::steady_clock::time_point t=chrono::steady_clock::now();
 void lap(const char*what){
  auto u=chrono::steady_clock::now();
  printf("  %s  %.2fs\n",what,chrono::duration<double>(u-t).count());fflush(stdout);t=u;
 }
};
// A section renders into its own track. Abutting start/end is safe; tails across
// a loop boundary fold into the beginning before the codec sees the material.
struct Section {
 Track buf;
 Rand r;
 int N;
 F fader=1,send=.2;
 bool loop;
 string name;
 Section(string n,int length,int seed,F wet,bool isLoop=false):r(seed),N(length),send(wet),loop(isLoop),name(n){}
 void check(){if(!buf.size())buf.resize(N);}
 template<typename Fun> inline void stereo(double t,double len,Fun f){
  check();int j=at(t),n=at(len);
  if(loop){
   j=(j%N+N)%N;
   for(int i=0;i<n;i++){
    buf[j]+=f(i*h,i);if(++j==N)j=0;
   }
  }else{
   int b=min(n,N-j);if(b<=0)return;
   for(int i=0;i<b;i++){auto v=f(i*h,i);if(i+j>=0)buf[i+j]+=v;}
  }
 }
 template<typename Fun> inline void mono(double t,double len,F v,F x,Fun f){
  LR p=pan(x,v);stereo(t,len,[&](F s,int i){return p*f(s,i);});
 }
 void sound(double t,const vector<F>&s,F v=1,F x=0){mono(t,s.size()*H,v,x,[&](F,int i){return s[i];});}
};
// Discrete damped modal oscillators, direct recurrence in double precision.
inline void ring(vector<F>&v,double fr,double amp,double tau,double phi=0,int start=0){
 if(fr>20999||amp<1.e-7||tau<.001)return;
 double w=fr*TW*H,k=exp(-H/tau),m=2*cos(w)*k,b=k*k;
 double x=amp*sin(phi),y=amp*sin(phi-w)/k;
 int n=min<int>(v.size(),start+at(11.4*tau));
 for(int i=max(0,start);i<n;i++){
  v[i]+=x;double z=x*m-y*b;y=x;x=z;
 }
}
} // muse

