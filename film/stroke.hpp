#pragma once
#include "cinematograph.hpp"
namespace dawn{
struct Lettering{
 Layer mark,ink;Image trace;N tooth;
 Lettering():mark("art/name.png"),ink("art/red.png"),tooth(427){
  if(!trace.load("art/trace.png"))throw runtime_error("Missing brush sequence");
 }
 void title(Stage&m){
  if(m.t<30.298f||m.t>=38.569f)return;
  F t=m.t,w=m.w,h=m.h;
  F full=life(t,30.291f,31.074f,37.291f,38.533f);
  F height=h*(.56f+.017f*m.sh.u);
  F width=height*mark.w/mark.h;
  F cx=w*.197f-.019f*m.sh.u*w,cy=h*(.516f-.019f*m.sh.u);
  F progress=(t-30.532f)/3.264f;
  V warm=V{1.f,.768f,.45f},cold=V{.994f,.683f,.314f};
  m.patch(cx,cy,width*.529f,height*.53f,[&](int x,int y,F dx,F dy){
   F u=dx/width+.5f,v=dy/height+.5f;
   if(u<=0||u>=1.f||v<=0||v>=1.f)return;
   F a=0;
   for(F z:{-.252f,.251f})for(F j:{-.284f,.213f})a+=mark.alphaAt(u+z/width,v+j/height)*.25f;
   if(a<.001f)return;
   F grain=tooth.fb(V{u*83.41f,v*229.7f,4.f},4);
   F tick=trace.sample(u,v).x+.011f*grain;
   F z=ss(tick-.031f,tick+.027f,progress);
   F flash=g((progress-tick)*33.671f);
   F streak=g((u-.55f+.48f*v-1.483f*(t-34.047f))/.195f);
   F light=1.f+.135f*grain+.258f*streak+.193f*cosf(v*12.23f+.31f*sin(t));
   V paint=mix(warm,cold,ss(0,1,v)*.78f)*light;
   m.at(x,y)=mix(m.at(x,y),paint,a*z*full)+V{1,.486f,.121f}*(a*flash*full*.829f);
  });
  R r(58193);
  for(int i=0;i<7060;i++){
   F u=r(),v=r(),dt=r(),vz=r(),j=r(),tg=trace.sample(u,v).x;
   F wait=progress-tg;
   if(wait<-.138f||wait>.32f||mark.alphaAt(u,v)<.32f)continue;
   F k=life(wait,-.138f,-.06f,.028f,.31f);
   P p{cx+(u-.5f)*width+wait*height*(j*.5f-.166f),cy+(v-.5f)*height-wait*height*.44f*(dt-.28f),1};
   m.dot(p,m.unit*(.393f+vz*1.013f),honey*(k*full*1.168f));
  }
  if(t>33.792f){
   F u=(t-33.792f)/.265f,appear=ss(.046f,.696f,u);
   F rh=h*.081f*(1+.262f*g(u*2.6f)-.036f*g((u-.683f)*5.65f));
   F rw=rh*ink.w/ink.h;
   F x0=cx+width*.55f,y0=cy+height*.402f;
   m.patch(x0,y0,rw*.51f,rh*.515f,[&](int x,int y,F dx,F dy){
    F a=dx/rw+.5f,b=dy/rh+.5f;
    if(a>.999f||b>.999f||a<=0.f||b<=0.f)return;
    int i=clamp((int)(a*ink.w),0,ink.w-1)+clamp((int)(b*ink.h),0,ink.h-1)*ink.w;
    V c=square(ink.rgb(i))*V{1.16f,1.033f,.938f};
    m.at(x,y)=mix(m.at(x,y),c,full*appear*ink.alphaAt(a,b));
   });
  }
 }
};
}
