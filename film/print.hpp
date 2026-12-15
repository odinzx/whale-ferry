#pragma once
#include "cinematograph.hpp"
namespace dawn{
Buffer reduce(const Buffer &base,int n,bool bright=false){
 const int w=max(2,(base.w+1)/2),h=max(2,(base.h+1)/2);Buffer out(w,h);
 parallel(h,n,[&](int y){
  for(int x=0;x<w;x++){
   V c{};
   for(int j=0;j<2;j++)for(int i=0;i<2;i++){
    V u=base.get(x*2+i,y*2+j);
    if(bright){
     F peak=max(u.x,max(u.y,u.z))*.68f+.32f*u.luma();
     u*=ss(.245f,.953f,peak)*.768f+ss(.77f,1.81f,peak)*1.124f+.033f;
    }
    c+=u;
   }
   out.at(x,y)=c*.25f;
  }
 });
 Buffer tmp(w,h);
 parallel(h,n,[&](int y){
  for(int x=0;x<w;x++){
   tmp.at(x,y)=out.at(x,y)*.2734f+(out.get(x-1,y)+out.get(x+1,y))*.21875f+
   (out.get(x-2,y)+out.get(x+2,y))*.10938f+(out.get(x-3,y)+out.get(x+3,y))*.03125f+
   (out.get(x-4,y)+out.get(x+4,y))*.00392f;
  }
 });
 parallel(h,n,[&](int y){
  for(int x=0;x<w;x++){
   out.at(x,y)=tmp.at(x,y)*.2734f+(tmp.get(x,y-1)+tmp.get(x,y+1))*.21875f+
   (tmp.get(x,y-2)+tmp.get(x,y+2))*.10938f+(tmp.get(x,y-3)+tmp.get(x,y+3))*.03125f+
   (tmp.get(x,y-4)+tmp.get(x,y+4))*.00392f;
  }
 });
 return out;
}
inline F shoulder(F x){
 constexpr F knee=.834f;
 F d=max(.0f,x-knee);
 return min(knee,x)+d/(1.f+d/(1-knee));
}
inline V grade(V rgb,F weight,F day,bool room){
 V value=rgb.root();
 F lum=value.luma();
 F mist=expf(-lum*4.6f);
 V cool=V{.746f,.897f,1.f}*(.037f*mist);
 V heat=V{.029f,.012f,-.015f}*ss(.328f,.963f,lum);
 // Each exposure is made in the film transform. Here the shoulder only
 // compresses newly synthesized radiance, without a second scene transform.
 V tint=room?mix(V{1.109f,1.123f,1.124f},V{1.029f,1.004f,.992f},day):mix(V{1.081f,1.088f,1.093f},V{1.048f,.995f,.992f},day);
 value=mix(white*lum,value,room?.959f:1.036f)*tint*(1.01f+.036f*mist)*weight;
 value+=heat+cool;
 value=value-V{.023f,.013f,.009f};
 return {shoulder(value.x),shoulder(value.y),shoulder(value.z)};
}
Image photograph(Stage&m,bool fade){
 const Shot&q=m.sh;
 int levels=m.w>=1600?6:5;vector<Buffer> bloom;
 bloom.reserve(levels);
 for(int i=0;i<levels;i++)bloom.push_back(reduce(i==0?static_cast<Buffer&>(m):bloom.back(),i>=3?1:m.threads,i==0));
 F strength=q.room?(q.day>.5f?.226f:.196f):mix(.477f,.237f,q.day);
 float fadeVal=fade?ss(-.015f,.66f,q.t)*ss(95.92f,94.821f,q.t):1.f;
 Image result(m.w,m.h);
 parallel(m.h,m.threads,[&](int y){
  R grain(5718+m.sh.frame*5936323+y*331);
  F v=(F(y)+.5f)/m.h;
  for(int x=0;x<m.w;x++){
   F u=(F(x)+.5f)/m.w;
   F a=u-.5f,b=(v-.5f)/m.aspect;
   F o=4*(a*a+b*b);
   V plate=m.at(x,y);
   F ca=(.043f+.614f*o)*m.unit;
   plate.x=m.sample(x+a*ca*1.6f,y+b*ca*1.6f).x;
   plate.z=m.sample(x-a*ca*1.8f,y-b*ca*1.8f).z;
   V halo{};
   for(int i=0;i<levels;i++){
    const F w[]={.174f,.193f,.191f,.186f,.168f,.138f};
    halo+=bloom[i].uv(u,v)*w[i];
   }
   const F vignette=1.f-(q.room?.147f:.189f)*sq(sat(.726f*o+.428f*sq(2*v-1)));
   F noise=(grain.n()+.31f*grain.n());
   V ready=grade(plate+halo*V{1.038f,.982f,.864f}*strength,vignette,q.day,q.room);
   if(fadeVal<1)ready=mix(V{.011f,.019f,.034f},ready,fadeVal);
   result.put(x,y,ready,noise*(1.485f+.421f*ready.y));
  }
 });
 return result;
}
}
