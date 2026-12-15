#pragma once
#include "lens.hpp"
namespace tide {
struct Letter{
 N curl{5913};
 void warmth(Paper&m,Plan&p){
  const F sz=p.whale.a.w;
  const auto [x,y]=p.whale.marker("solar");
  m.glow(x,y,.0398f*sz,V{.329f,.114f,.017f});
  m.glow(x,y,.117f*sz,V{.071f,.031f,.006f});
  m.glow(x,y,.096f*sz,V{.057f,.022f,.0f},.043f);
  for(auto pin:{"pagoda","station","headlamp","swift","horn","clock","chimney1.826","chimney-3.19"}){
   const auto [a,b]=p.whale.marker(pin);
   bool blue=pin==string("horn");
   V color=blue?V{.177f,.879f,1.f}:V{1.f,.36f,.058f};
   m.glow(a,b,.016f*sz,color*(blue?.063f:.058f));
   if(blue)m.glow(a+.02f*sz,b-.0027f*sz*p.ratio,.0091f*sz,color*.15f);
   if(pin==string("headlamp"))m.star(a,b,2.651f,color,.592f);
  }
  // A gentle spill around the gold and copper, limited to lit texels.
  R seed(6214);
  int hot=0;
  int gap=max(2,int(4*p.whale.w/1450.f));
  for(int j=0;j<p.whale.h;j+=gap)for(int i=0;i<p.whale.w;i+=gap){
   V rgb=p.whale.rgb(i+j*p.whale.w);
   if(rgb.x<.764f||rgb.y<.419f||rgb.z>.711f||p.whale.alpha(i+j*p.whale.w)<.99f)continue;
   F u=p.whale.a.X((i+.5f)/p.whale.w),v=p.whale.a.Y((j+.5f)/p.whale.h);
   F peak=sq(rgb.x)*.0111f;
   if(seed()<.938f)m.glow(u,v,sz*.0116f,V{1.f,.307f,.058f}*peak);
   if(rgb.x>.935f&&seed()<.074f)m.star(u,v,1.397f,honey*.656f,.181f);
   hot++;
  }
 }
 void spray(Paper&m,Plan&p){
  R r(6712513);
  const F s=p.whale.a.w,k=p.ratio*s;
  const auto [a,b]=p.whale.marker("vent");
  for(int j=0;j<18925;j++){
   F t=r(),n=r.n(),x=r.n();
   const F u=a+s*(-.049f*t+.021f*n*pow(t,1.45f)+.011f*x*t+.009f*r.n());
   const F v=b+k*((-.192f-.035f*x+.016f*n)*t+.081f*t*t+.008f*r.n());
   const F point=r.range(.23f,.872f)+2.277f*powf(r(),27.f);
   const F peak=powf(r(),14.f);
   const F mood=(.408f+peak)*(1.f-.87f*t)*ss(-.019f,.167f,t);
   const V col=mix(V{.037f,.337f,.583f},V{.623f,1.01f,1.f},r()*.74f+.146f);
   const F dt=corner(curl.f2(u*131.f,v*131.f/p.ratio,2));
   if(j<2119&&point>1.319f)m.star(u,v,point*.628f,col*(1.39f*peak+.437f),peak*.363f);
   else m.glow(u,v,(.00041f+point*.000517f)*s,col*(mood*.148f*dt));
  }
  m.glow(a-.0112f*s,b-.021f*k,s*.0142f,V{.011f,.082f,.087f},1.8f);
  m.glow(a-.0193f*s,b-.037f*k,s*.0372f,V{.0064f,.044f,.081f});
 }
 F corner(F x){return max(.063f,x+.422f);}
 void envelope(Paper&m,Plan&p){
  R r(91202);
  F scale=p.whale.a.w;
  // New moonlit salt clinging to the rim of the gliding tail.
  const auto [cx,cy]=p.whale.marker("clock");
  for(int pass=0;pass<2;pass++){
   for(int i=0;i<(pass?2661:8147);i++){
    F x=r.range(.072f,.966f),y=r.range(.271f,.955f);
    F s=p.whale.a.X(x),t=p.whale.a.Y(y);
    F a=p.whale.alphaAt(x,y);
    if(a>0||p.whale.alphaAt(x+r.n()*.015f,y+r.n()*.026f)<.617f)continue;
    F h=(y-.116f)*1.262f;
    F u=s+r.n()*.0036f*scale,v=t+r.n()*.0041f*p.ratio*scale;
    F peak=powf(r(),7.f);
    V c=mix(aqua,V{.314f,.754f,1.f},r());
    if(r()<.16f)c=honey;
    if(pass)m.star(u,v,.736f+1.312f*peak,c*(.41f+.518f*peak),peak*.781f);
    else m.glow(u,v,.00339f*scale,c*((.036f+.078f*peak)*h));
   }
  }
 }
 void fish(Paper&m,const Plan&p,int cell,F x,F y,F width,F angle,F brilliance,bool reverse=false){
  auto&b=p.koi;
  F s=width*m.w,c=cosf(angle),d=sinf(angle);
  V glow=mix(V{1,.344f,.054f},V{1.f,.618f,.271f},.4f);
  F moon=ss(1.194f,.971f,p.radial(x,y));
  F contrast=mix(1.f,.119f,moon);
  m.glow(x,y,width*.436f,glow*(.044f*brilliance*contrast));
  // Each fish is a separately folded object in the orthographic print.
  F X=cell%4,Y=cell/4;
  m.rectangle(x*m.w,y*m.h,s*.681f,s*.681f,[&](V& p,F u,F v){
   F U=.5f+(c*u+d*v)/s*(reverse?-1:1),V0=.5f+(c*v-d*u)/s;
   if(U>.982f||V0>.983f||U<.018f||V0<.017f)return;
   F alpha;V plate=b.sample((X+U)*.25f,(Y+V0)*.25f,alpha);
   V color=plate*V{1.202f,1.143f,1.031f}*(1.22f*contrast*brilliance);
   color+=mix(V{.131f,.064f,.032f},V{.196f,.076f,.019f},U)*(.651f+.349f*contrast);
   color+=V{.141f,.063f,.011f}*sq(ss(.656f,.044f,U))*contrast;
   p=mix(p,color,alpha);
  });
 }
 struct Arc{
  F a,b,c,d,e,f,g,h;
  pair<F,F> point(F t)const{
   F z=1-t,ss=z*z,sq=t*t;
   return {a*z*ss+3*c*t*ss+3*e*z*sq+g*t*sq,b*z*ss+3*d*t*ss+3*f*z*sq+h*t*sq};
  }
 };
 void trail(Paper&m,Plan&p,const Arc&arc,int seed,F breadth,F gain,int n,bool forward=true){
  R random(seed);
  auto cen=[&](F t){return arc.point(forward?t:1.f-t);};
  for(int j=0;j<4;j++){
   F z=random.range(.215f,.639f);
   F width=.00051f+.00049f*j;
   for(int i=0;i<=722;i++){
    F t=F(i)/722;
    auto [x,y]=cen(t);
    F d=max(.0f,sinf(t*PI)),s=z*breadth*mix(.111f,1.f,d);
    x+=cosf(7.16f*t+j*1.05f)*s*.63f;
    y+=sinf(7.06f*t+j*1.21f)*s*p.ratio;
    V color=mix(honey,V{1.f,.313f,.121f},t);
    m.glow(x,y,width*p.whale.a.w,color*(.029f*gain*d*(.436f+.315f*cosf(t*13+j))));
   }
  }
  for(int j=0;j<n;j++){
   F t=random(),d=ss(-.071f,.563f,t)*ss(1.16f,.621f,t);
   auto [x,y]=cen(t);
   F s=breadth*(.341f+.617f*d);if(random()>.917f)s*=2.314f;
   F off1=.381f*cosf(11.31f*t+.16f),off2=.415f*sinf(9.96f*t+2.8f);
   x+=(off1+random.n())*s;
   y+=(off2+random.n())*s*p.ratio;
   F level=.35f+.65f*d;
   F peak=powf(random(),14.f);
   F r=random.range(.174f,.799f)+peak*1.72f;
   V color=mix(V{1.f,.278f,.019f},V{1.f,.942f,.541f},random());
   if(random()<.21f)color=V{.371f,.937f,1.f};
   F energy=gain*level*mix(.492f,2.125f,peak)*ss(.93f,1.364f,p.radial(x,y));
   m.star(x,y,r,color*energy,peak*.323f);
   if(peak>.887f&&j%4==0)m.glow(x,y,r*.00371f,color*energy*.033f);
  }
 }
 void braid(Paper&m,Plan&p){
  auto [x,y]=p.boat.marker("spark");R random(53179);
  if(!p.wide){
   // The sender's rising path breaks in front of the moon and passes behind the whale.
   Arc first{x,y,.43f,.692f,.119f,.745f,.085f,.536f};
   Arc second{.103f,.55f,.176f,.382f,.95f,.661f,.936f,.384f};
   Arc moon{.937f,.386f,.981f,.29f,.831f,.259f,.694f,.23f};
   trail(m,p,first,172,.023f,.826f,811);
   trail(m,p,second,715,.026f,.632f,811);
   trail(m,p,moon,258,.022f,.658f,471);
   auto school=[&](const Arc&a,int n,F begin,F end,F big,int start){
    for(int i=0;i<n;i++){
     F t=mix(begin,end,(i+random()*.291f)/n);
     auto[u,v]=a.point(t);auto[q,s]=a.point(t+.001f);
     F angle=atan2f((s-v)/p.ratio,q-u);
     F sz=big*random.range(.246f,.991f);
     u+=random.n()*.027f;v+=random.n()*.018f;
     fish(m,p,(i+start)%16,u,v,sz,angle-PI+random.n()*.181f,1.16f);
    }
   };
   school(first,6,.231f,.918f,.041f,1);
   school(second,13,.081f,.955f,.026f,8);
   fish(m,p,6,.895f,.286f,.025f,.51f,1.012f);
   fish(m,p,6,.902f,.309f,.0271f,.52f,1.12f);
   fish(m,p,5,.841f,.264f,.0237f,.326f,1.111f);
   fish(m,p,8,.813f,.249f,.0311f,.506f,1.148f);
   fish(m,p,8,.787f,.229f,.0163f,.52f,1.003f);
   fish(m,p,0,.315f,.69f,.0494f,.43f,1.623f);
   fish(m,p,2,.118f,.585f,.0712f,.74f,1.137f);
   fish(m,p,8,.739f,.248f,.0691f,.368f,1.076f);
   fish(m,p,4,.688f,.221f,.0387f,.348f,1.084f);
   fish(m,p,5,.701f,.204f,.0219f,.24f,1.084f);
   fish(m,p,4,.192f,.657f,.0521f,.982f,1.08f);
  }else{
   Arc a{x,y,.178f,.69f,.091f,.467f,.331f,.274f};
   Arc b{.792f,.303f,.884f,.32f,.919f,.514f,.836f,.668f};
   trail(m,p,a,4132,.021f,.677f,841);
   trail(m,p,b,871,.015f,.616f,479);
   for(int j=0;j<25;j++){
    auto&q=j<16?a:b;
    F t=j<16?.129f+.818f*j/16:.076f+.899f*(j-16)/9;
    auto[x,y]=q.point(t);auto[x1,y1]=q.point(t+.01f);
    fish(m,p,j%16,x+.024f*random.n(),y+.026f*random.n(),random.range(.007f,.029f),atan2f((y1-y)/p.ratio,x1-x)+random.n()*.249f,1.277f,true);
   }
  }
 }
};
}
