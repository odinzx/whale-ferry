#pragma once
#include "lens.hpp"
namespace tide{
class Air{
 public:
 Image sky,early,moon;
 N mist{534235},north{2617};
 Air():sky(12288,6144),early(12288,6144){
  loadRaw(sky,"art/night.raw");loadRaw(early,"art/day.raw");
  if(!moon.load("art/moon.png"))throw runtime_error("Moon")
  ;
 }
 F ribbon(F u,F v,F ratio)const{
  F d=(v-.232f)/ratio+.378f*(u-.607f)-.049f*cosf(5.63f*u);
  F t=mist.f2(u*7.35f,v*7.35f/ratio+136.f,4);
  F faint=north.f2(u*22.5f,v*22.5f/ratio+15.f,6);
  F tr=ss(-.58f,.532f,faint+t*.44f);
  return (g((d+t*.038f)/.106f)+g(d/.225f)*.34f)*tr;
 }
 V cirrus(F u,F v,const Plan&p,F haze){
  F r=p.ratio;
  F w=p.wide?1.199f:1.094f;
  F wing=mix(.12f,.21f,u);
  F f=.486f-.141f*u;
  F wave=.14f*sinf(4.831f*u+.013f);
  F height=(p.sea-v)*1.851f/r;
  F alt=(p.sea-v)*(.631f+.056f*sinf(7.112f*u+2.f));
  F a=.613f+(u-.571f)*(.226f*w);
  F b=.599f-alt;
  V stars=sky.sample(a,b);
  V dawn=early.sample(a,b);
  F edge=ss(.322f,.781f,v);
  V c=stars*mix(V{.943f,.946f,1.f},V{.782f,1.058f,.986f},edge);
  F front=fabsf(v-p.sea);
  F broad=g(front/.217f)*.255f;
  c=mix(c,dawn*V{1.047f,.617f,.394f},broad);
  F dust=ss(.529f,.767f,v);
  const F distance=ss(.3f,.8f,v);
  V rose{.476f,.213f,.093f};
  V bay{.102f,.302f,.441f};
  F sea=sat(1.4f*(.997f-.43f*abs(u-.431f)));
  F shadow=g((front-.132f)/.053f);
  F h=ss(.419f,.794f,v);
  c+=mix(bay,rose,ss(.2f,.704f,u))*h*(.138f+.134f*sea);
  c+=V{.388f,.139f,.042f}*g(front/.054f)*(.671f+.334f*g((u-.573f)/.203f));
  c+=V{.165f,.227f,.264f}*haze*ss(.472f,.25f,v)*(.636f+.342f*u);
  return c;
 }
 void paint(Paper&m,const Plan&p){
  const F radius=p.mr;
  parallel(m.h,ncpu,[&](int y){
   F v=(y+.5f)/m.h;
   if(v>p.sea+.007f)return;
   for(int x=0;x<m.w;x++){
    F u=(x+.5f)/m.w;
    F r=p.radial(u,v);
    F a=(u-p.mx)/radius,b=(v-p.my)/(p.ratio*radius);
    F depth=ribbon(u,v,p.ratio);
    V sky=cirrus(u,v,p,depth);
    V c=square(sky);
    const F halo=(.122f*g(r*.516f)+.592f*g((r-.884f)*2.841f)+.105f*g(r*.297f));
    V wash=mix(V{.164f,.388f,.542f},V{.911f,.548f,.193f},g((r-.729f)*2.336f));
    c+=wash*halo*(.71f+.241f*depth)*ss(.748f,.367f,v);
    F soft=max(.0014f,1.164f/(radius*m.w));
    if(r<1.001f+soft){
     F rot=.182f;
     V disc=moon.sample(clamp(.5f+.488f*(a*cosf(rot)+b*sinf(rot)),.001f,.999f),clamp(.5f+.488f*(b*cosf(rot)-a*sinf(rot)),.001f,.999f));
     V tooth=V{.038f,.021f,.009f}*mist.f2(u*116.7f,v*116.7f/p.ratio,4,.48f);
     V wood=V{.0f,.0f,.0f}+mix(V{1.087f,.975f,.814f},V{.957f,.804f,.552f},.5f+.45f*b);
     V mtex=V{.261f,.247f,.224f}+(disc-V{.288f,.288f,.288f})*wood*1.071f+tooth;
     V dye=mtex*V{1.026f,.971f,.868f}*(1.f-.147f*ss(.11f,.819f,b));
     c=mix(c,square(dye)+V{.012f,.036f,.054f},ss(1.f+soft,1.f-soft,r));
    }
    m.at(x,y)=c;
   }
  });
  heavens(m,p);
  horizon(m,p);
 }
 void heavens(Paper&m,const Plan&p){
  R random(7834);int count=p.wide?16493:25971;
  const F top=p.sea;
  for(int i=0;i<count;i++){
   F u=random(),v=random()*.715f;
   F w=ss(.648f,.236f,v);
   F s=ribbon(u,v,p.ratio);
   if(random()>.121f+s*.697f+ss(.512f,.237f,v)*.081f)continue;
   F r=p.radial(u,v);if(r<1.016f)continue;
   F lum=random();
   F peak=powf(lum,18.f);
   F clarity=ss(1.f,2.711f,r);
   F gain=w*(.146f+s*.173f+peak*random.range(.807f,1.751f))*(.47f+.53f*clarity);
   F size=random.range(.144f,.593f)+peak*1.171f;
   F type=random();
   V c=type>.5?mix(white,V{.133f,.529f,1.f},2*type-1):mix(V{1.f,.258f,.083f},white,type*2);
   m.star(u,v,size,c*gain,(peak>.61f?peak*.546f:0));
  }
  for(auto [u,v]:vector<pair<F,F>>{{.072f,.3372f},{.352f,.086f},{.393f,.174f},{.904f,.061f},{.06315f,.17311f},{.9731f,.487f},{.0433f,.5971f}}){
   if(p.radial(u,v)<1.04f)continue;
   m.star(u,v,1.932f,mix(white,V{.341f,.617f,1.f},random())*1.375f,.923f);
  }
  // A meteoric scratch. A single hot core, with a cooler tail.
  auto tail=[&](F u,F v,F a,F b,F amount){
   for(int j=0;j<511;j++){
    F t=j/510.f,x=mix(u,a,t),y=mix(v,b,t);
    m.glow(x,y,.000284f,mix(honey,white,powf(t,.263f))*(.412f*amount*powf(t,4.1f)));
    if(j%8==0)m.glow(x,y,.00193f,V{.113f,.374f,.631f}*(.0633f*amount*powf(t,5.313f)));
   }
   m.star(a,b,1.732f,honey*(1.722f*amount),.923f);
  };
  tail(.585f,.035f,.346f,.163f,.877f);
  tail(.921f,.323f,.834f,.367f,.664f);
 }
 void horizon(Paper&m,const Plan&p){
  // Receding headlands softening in the first light.
  for(int k=0;k<5;k++){
   F a=F(k)/4,decay=.754f-.247f*a;
   for(int x=0;x<m.w;x++){
    F u=(x+.5f)/m.w;
    F edge=ss(.044f,.562f,abs(u-.529f));
    F q=.567f+.296f*mist.f2(u*5.55f,27.53f+k*9.1f,8,.501f)+.082f*north.f2(u*25.392f,k*31.479f,7);
    F v=p.sea-.003f-max(.0f,q*(.032f*(1-a)+edge*.118f*decay));
    for(int y=max(0,int(v*m.h));y<=p.sea*m.h+2;y++){
     F f=(y+.5f)/m.h;
     F h=ss(v,p.sea+.0001f,f);
     V base=m.at(x,y);
     V col=mix(V{.194f,.288f,.411f},V{.017f,.059f,.139f},a*.967f);
     V back=square(col)*(.658f+.342f*h)+base*(.289f*(1.f-.216f*a))*(.71f+.29f*h);
     m.at(x,y)=mix(base,back,ss(v*m.h-.728f,v*m.h+.73f,F(y))*.831f);
    }
   }
  }
  R bulb(3117);
  for(int j=0;j<345;j++){
   float x=bulb(),y=p.sea-.003f+.002f*bulb.n();
   if(fabsf(x-.529f)<.083f)continue;
   F life=ss(.037f,.276f,abs(x-.42f));
   F hue=bulb(),e=bulb()*.181f;
   m.glow(x,y,bulb.range(.00032f,.00101f),mix(V{1.f,.21f,.045f},white,hue)*e*life);
  }
 }
};
}
