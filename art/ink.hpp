#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <thread>
#include <cstdio>
#include <cstdint>
#include <atomic>
#include <vector>
#include <string>
#include <random>
#include <functional>
#include <chrono>
#include <png.h>
namespace atmosphere{
using namespace std;
constexpr float PI=3.14159265f,TAU=2.f*PI;
using u8=unsigned char;
using F=float;
inline F sat(F t){return max(0.f,min(1.f,t));}
inline F sq(F x){return x*x;}
inline F ss(F a,F b,F t){t=sat((t-a)/(b-a));return t*t*(3-2*t);}
inline F mix(F a,F b,F t){return a+(b-a)*t;}
inline F g(F x){return expf(-x*x);}
struct V{
 F x=0,y=0,z=0;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator-()const{return {-x,-y,-z};}
 V operator*(F a)const{return {x*a,y*a,z*a};}
 V operator/(F a)const{return (*this)*(1.f/a);}
 V operator*(V a)const{return {x*a.x,y*a.y,z*a.z};}
 V operator/(V a)const{return {x/a.x,y/a.y,z/a.z};}
 V& operator+=(V a){return *this=(*this)+a;}
 V& operator*=(F a){return *this=(*this)*a;}
 F dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 F mag2()const{return dot(*this);}
 F len()const{return sqrtf(mag2());}
 V norm()const{return *this/(max(1.e-8f,len()));}
 F luma()const{return x*.2126f+y*.7152f+z*.0722f;}
 V clip(F a=0.f,F b=1.f)const{return {clamp(x,a,b),clamp(y,a,b),clamp(z,a,b)};}
 V root()const{return {sqrtf(max(0.f,x)),sqrtf(max(0.f,y)),sqrtf(max(0.f,z))};}
};
inline V mix(V a,V b,F t){return a+(b-a)*t;}
inline V color(uint32_t c){return V{float((c>>16)&255),float((c>>8)&255),float(c&255)}/255.f;}
inline V ray(F heading,F elev){return {sinf(heading)*cosf(elev),sinf(elev),-cosf(heading)*cosf(elev)};}
inline uint32_t uhash(uint32_t a){a^=a>>16;a*=0x7feb352du;a^=a>>15;a*=0x846ca68bu;a^=a>>16;return a;}
struct R{
 uint32_t state;
 R(uint32_t v=1):state(uhash(v)){}
 F operator()(){state=state*1664525u+1013904223u;return (state>>8)*(1.f/16777216.f);}
 F range(F a,F b){return mix(a,b,(*this)());}
 F n(){return (*this)()+(*this)()+(*this)()+(*this)()-2;}
};
struct N{
 vector<F> a;
 N(int seed=263){a.resize(1<<20);R r(seed);for(auto &p:a)p=r.range(-1,1);}
 inline F cell(unsigned t)const{return a[t&1048575];}
 inline F row(unsigned idx,F x,F y)const{
  F v0=mix(cell(idx),cell(idx+1),x),v1=mix(cell(idx+6213),cell(idx+6214),x);return mix(v0,v1,y);
 }
 inline F operator()(F x,F y)const{
  int i=floorf(x),j=floorf(y);x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
  return row((uint32_t)i+6213u*j,x,y);
 }
 inline F operator()(F x,F y,F z)const{
  int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;
  x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
  unsigned s=(uint32_t)i+6213u*j+212807u*k;
  return mix(row(s,x,y),row(s+212807u,x,y),z);
 }
 inline F operator()(V p)const{return (*this)(p.x,p.y,p.z);}
 inline F fb(V v,int count=6,F persistence=.54f)const{
  F q=1,val=0;
  for(int i=0;i<count;i++){
   val+=q*(*this)(v);q*=persistence;
   v=V{v.y*.891f+v.z*.455f,-v.x*.972f-v.y*.108f+v.z*.211f,v.x*.237f-v.y*.446f+v.z*.865f}*2.04f+V{6.8,3.2,-7.9};
  }
  return val;
 }
 F f2(F x,F y,int count=6,F p=.53f)const{
  F q=1,val=0;
  for(int i=0;i<count;i++){
   val+=q*(*this)(x,y);q*=p;F k=x*1.622+y*1.23+24.1;y=y*1.622-x*1.23+5.825;x=k;
  }return val;
 }
};
template<class A>void parallel(int n,int threads,A fn){
 atomic<int> next{0};vector<thread> pool;
 for(int j=0;j<threads;j++)pool.emplace_back([&]{for(;;){int i=next.fetch_add(1);if(i>=n)break;fn(i);}});
 for(auto &v:pool)v.join();
}
struct Image{
 int w,h;vector<u8> data;
 Image(int w=1,int h=1):w(w),h(h),data(size_t(w)*h*3){}
 V get(int x,int y)const{
  const u8 *p=&data[3*(size_t(y)*w+x)];return V{F(p[0]),F(p[1]),F(p[2])}*(1.f/255);
 }
 void put(int x,int y,V c,F grain=0){
  c=(c*255+V{grain,grain,grain}).clip(0.f,255.f);
  u8* p=&data[3*(size_t(y)*w+x)];p[0]=c.x+.5f;p[1]=c.y+.5f;p[2]=c.z+.5f;
 }
 V sample(F u,F v)const{
  F px=u*w-.5f,py=clamp(v*h-.5f,0.f,h-1.0005f);
  int sx=floorf(px),x=(sx+w)%w,y=floorf(py),r=x==w-1?0:x+1;
  return mix(mix(get(x,y),get(r,y),px-sx),mix(get(x,y+1),get(r,y+1),px-sx),py-y);
 }
 bool save(string file)const{
  png_image img={};img.version=PNG_IMAGE_VERSION;img.width=w;img.height=h;img.format=PNG_FORMAT_RGB;
  return png_image_write_to_file(&img,file.c_str(),0,data.data(),0,nullptr)!=0;
 }
 bool load(string file){
  png_image img={};img.version=PNG_IMAGE_VERSION;
  if(!png_image_begin_read_from_file(&img,file.c_str()))return false;
  w=img.width;h=img.height;data.resize(size_t(w)*h*3);img.format=PNG_FORMAT_RGB;
  return png_image_finish_read(&img,nullptr,data.data(),0,nullptr);
 }
};
struct Clock{chrono::steady_clock::time_point t=chrono::steady_clock::now();double elapsed(){return chrono::duration<double>(chrono::steady_clock::now()-t).count();}};
}
