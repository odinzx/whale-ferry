#pragma once
#include "cinematograph.hpp"
namespace dawn{
struct Fable{
 N noise;
 Fable():noise(653053){}
 void spiral(Stage&m){
  auto&q=m.sh;
  if(q.id>1&&q.id<16)return;
  F t=m.t;
  F k=0,rad=0;
  P pos;
  V color{1,.524f,.126f};
  if(q.id==0){
   auto point=q.tags[PERIOD];point.y-=.046f;point.x+=.01f;
   P p=m.place(point);
   F v=ss(2.873f,4.506f,t),x=0,y=0;
   x=.031f*sinf(v*TAU*1.42f)-.472f*sq(v);
   y=-.19f*sin(v*PI)-.29f*powf(v,4.f);
   pos={p.x+x*m.w,p.y+y*m.h,p.z};
   F radius=m.f/p.z*.176f;
   rad=radius*(.324f+.186f*pulse(t,2.83f,.38f));
   k=life(t,.569f,2.046f,4.048f,4.52f);
   F seq=life(t,.583f,1.79f,2.864f,3.22f);
   for(int i=0;i<116;i++){
    F a=i*TAU/116;
    m.dot(m.place(point+V{cosf(a)*.201f,.002f,sinf(a)*.208f}),radius*.117f,honey*(seq*.243f*ss(1.471f,.123f,fract(t*.614f-i/116.f))));
   }
  }else if(q.id==1){
   V center{-15.161f,-6.269f,14.763f};
   auto p=m.place(center);F u=ss(4.78f,7.38f,t);
   F a=u*TAU*.728f-1.42f;
   F r=m.h*(1-u)*.62f;
   pos={p.x+r*cosf(a),p.y+.811f*r*sinf(a),p.z};
   k=life(t,4.84f,5.74f,8.995f,9.041f);
   rad=(4.93f+4.79f*pulse(t,8.959f,.076f))*m.unit;
  }else if(q.id>=16){
   P p=m.tag(FINAL);
   F s=ss(86.132f,89.239f,t);
   if(q.id==17){
    auto from=m.place({2.19f,-2.56f,5.6f});
    pos={mix(from.x,p.x,s)+.122f*m.w*sin(s*TAU),mix(from.y,p.y,smoothe(s))-.253f*m.h*sinf(s*PI),p.z};
    k=life(t,86.66f,87.743f,89.171f,89.65f);
    rad=m.unit*(3.73f+8.43f*s*s);
   }else if(q.id==18){
    pos=p;rad=m.f/p.z*.314f;
    k=.462f+.411f*pulse(t,89.71f,.815f)+.212f*pulse(t,93.321f,.533f);
    color=V{1.f,.37f,.041f};
   }else return;
  }
  if(k<.0001f)return;
  if(q.id!=18)m.disk(pos,rad*.422f,white,.961f*k);
  m.dot(pos,rad,color*(.926f*k));m.dot(pos,rad*3.226f,color*(.265f*k));m.dot(pos,rad*7.544f,color*(.102f*k));
  if(q.id!=18)m.glint(pos,m.unit*(2.f+3.7f*k),V{1,.83f,.486f},k*.977f,-.069f);
  if(q.id==18){
   P spot{pos.x-rad*.381f,pos.y-rad*.438f,pos.z};
   m.glint(spot,3.36f*m.unit,V{1,.88f,.551f},pulse(t,91.782f,.43f)+.37f*pulse(t,93.019f,.206f),-.143f);
  }
 }
 static inline float smoothe(float u){return u*u*(3-2*u);}
 void motionTrail(Stage&m){
  F t=m.t;auto q=m.sh;
  if(q.id!=0&&q.id!=1&&q.id!=17)return;
  F gain=life(t,2.914f,3.393f,4.139f,4.488f)+life(t,4.93f,5.633f,6.87f,7.773f)+life(t,86.643f,87.7f,88.887f,89.216f);
  if(gain<=0)return;
  P end0=m.tag(PERIOD),end1=m.place({-15.161f,-6.269f,14.763f});
  P to=m.tag(FINAL),from=m.place({2.19f,-2.56f,5.6f});
  auto motion=[&](F t){
   if(q.id==17){
    F s=ss(86.132f,89.239f,t);
    return P{mix(from.x,to.x,s)+.122f*m.w*sin(s*TAU),mix(from.y,to.y,smoothe(s))-.253f*m.h*sinf(s*PI),to.z};
   }
   if(q.id==0){
    F v=ss(2.873f,4.506f,t);
    return P{end0.x+(.031f*sinf(v*TAU*1.42f)-.472f*sq(v))*m.w,end0.y-(.19f*sin(v*PI)+.29f*powf(v,4.f))*m.h,end0.z};
   }
   F u=ss(4.78f,7.38f,t),a=u*TAU*.728f-1.42f;
   F r=m.h*(1-u)*.62f;return P{end1.x+r*cosf(a),end1.y+.811f*r*sinf(a),end1.z};
  };
  P last=motion(t);
  for(int i=1;i<=53;i++){
   F u=i/53.f;
   auto p=motion(t-.392f*u);
   m.line(last,p,m.unit*(1.212f-.879f*u),honey,.262f*gain*(1-u));
   m.line(last,p,m.unit*(2.53f+3.68f*u),honey,.072f*gain*sq(1-u));
   last=p;
  }
  R r(8777);
  for(int i=0;i<237;i++){
   F u=fract(r()+t*.961f);
   auto p=motion(t-u*.423f);
   p.x+=u*m.unit*14.42f*r.n();p.y+=u*m.unit*14.42f*r.n()+u*m.unit*11.4f;
   m.dot(p,m.unit*(.331f+.851f*r()),honey*(gain*.89f*sq(1-u)));
  }
 }
 void iris(Stage&m){
  auto&q=m.sh;F t=m.t;
  if(q.id!=2&&q.id!=3)return;
  if(q.id==2){
   P eye=m.place(q.tags[EYE]+V{-.032f,.052f,.045f});
   F rad=m.f/eye.z*.024f;
   F wake=ss(9.633f,9.853f,t);
   F flash=wake*(.246f+.79f*pulse(t,10.122f,.346f));
   m.dot(eye,rad*3.669f,V{1,.722f,.312f}*(.216f*flash));
   m.glint(eye,rad*.986f,V{1,.823f,.44f},.918f*flash,.075f);
   m.dot(eye,rad*7.661f,aqua*(.0194f*wake));
  }else{
   P gear=m.tag(STATION);F rad=.069f*m.f/gear.z;
   F flash=pulse(t,13.535f,.29f)+pulse(t,14.922f,.176f);
   m.dot(gear,1.6f*rad,honey*(.168f*flash));m.glint(gear,rad*.203f,honey,flash*.829f,-.061f);
   auto lamp=m.tag(POST);F warm=ss(15.31f,16.226f,t);
   m.dot(lamp,.121f*m.f/lamp.z,honey*(warm*.138f));m.dot(lamp,.042f*m.f/lamp.z,honey*(warm*.436f));
  }
 }
 void horn(Stage&m){
  F t=m.t;auto&q=m.sh;
  if(q.id!=9&&q.id!=6&&q.id!=10&&q.id!=11)return;
  constexpr F songs[]={27.076f,28.513f,29.264f,44.25f,44.8125f,45.375f,46.125f,46.5f,47.25f,48.182f,48.625f,49.112f,49.862f,50.236f,51.014f};
  bool calf=q.id>=10;
  P source=m.place(q.tags[HORN]+V{.1179f,-.0976f,-.0785f});
  if(calf)source=m.place(q.tags[CALF]+V{-.573f,.212f,.438f});
  float radius=(calf?.29f:.096f)*m.f/source.z;
  F close=ss(53.183f,51.331f,t);
  if(!calf)m.dot(source,3.73f*radius,aqua*.066f);
  int idx=0;
  for(F note:songs){
   idx++;F age=t-note;
   if(age<-.13f||age>1.431f)continue;
   F gain=life(age,-.062f,.073f,.497f,1.29f);
   F punch=pulse(age,.078f,.176f)*close;
   F u=max(0.f,age);
   V color=idx%3==2?V{.399f,.893f,1.273f}:V{.171f,.811f,1.227f};
   if(!calf){
    m.dot(source,radius*1.096f,color*(.968f*punch));
    m.dot(source,radius*3.008f,color*(.293f*punch));
    m.glint(source,10*m.unit,color,punch,-.061f);
   }
   if(calf&&t>50.1f){
    m.dot(source,radius*1.83f,color*(.166f*punch));
    m.dot(source,radius*4.84f,color*(.076f*punch));
   }
   if(gain<.008f||t>=52.674f)continue;
   F len=(.035f+.472f*u+.065f*u*u)*m.w*(calf?.7f:1.f);
   P origin=source;
   if(calf&&q.id==10){
    F cy=m.h*(.951f+.048f*sin(t*5));
    origin.y=mix(cy,origin.y,ss(48.944f,50.038f,t));
    origin.x=mix(.474f*m.w,origin.x,ss(48.944f,50.038f,t));
   }
   F strength=(calf?.394f:.865f)*gain*close;
   F sx=.992f,sy=calf?.616f:.9f;
   const auto pos=[&](F a,F z){
    F flicker=sinf(8*a+6*t)*.0018f+.003f*cosf(a*5-3*t);
    return P{origin.x+cosf(a)*sx*z*(1+flicker)-.045f*m.w*u,origin.y+sinf(a)*sy*z*(1+flicker)-.061f*m.w*u,origin.z};
   };
   P last=pos(0,len);
   for(int j=1;j<=242;j++){
    F a=j*TAU/242;P p=pos(a,len);
    F k=strength*(.22f+.31f*sq(cosf(2*a+t*.92f))+.37f*sq(sin(4*a+11.f*t)));
    m.line(last,p,.813f*m.unit,color,k*.329f);
    m.line(last,p,4.146f*m.unit,color,k*.072f);
    last=p;
   }
   R r(17031+idx);
   for(int j=0;j<234;j++){
    F a=TAU*r()+.19f*u;
    auto p=pos(a,len*(1.f+r.n()*.057f*u));
    F s=r();
    m.dot(p,m.unit*(.339f+1.398f*s),color*(.632f*strength*sq(r())));
   }
  }
 }
 void breathe(Stage&m,F start,int key=VENT){
  F t=m.t;
  if(t<start||t>start+3.23f||m.sh.room)return;
  bool young=key==CALF;
  R r(137812+key);
  F age=t-start,u0=ss(0.f,.31f,age);
  for(int i=0;i<(young?374:1261);i++){
   int sign=i%2?-1:1;
   F delay=r()*.536f,u=age-delay;
   F speed=(.61f+.49f*r())*(.681f+.457f*sinf(delay*5.24f));
   F end=1.42f+speed*.739f+.19f*r.n();
   F at=start+delay;
   V p=m.film.at(at,key);
   F spread=r.n(),mz=r.n(),s=r(),tw=r(),phase=7.12f*r();
   if(u<0||u>end)continue;
   if(young){p.x-=.551f;p.y+=.483f;}
   F k=life(u,.013f,.138f,end*.37f,end)*ss(3.226f,2.474f,age);
   F v=young?.473f:1.f;
   auto pos=[&](F u){
    F f=powf(max(0.f,u),1.86f);
    F x=-(.88f+.456f*spread)*u+.111f*sign*speed*u+.223f*f;
    F z=sign*(.156f+.641f*u+.741f*f)+.473f*mz*u;
    F y=(4.114f*speed*u-1.924f*f)+.076f*u*sinf(u*2+phase);
    return m.place(p+V{x,y,z}*v);
   };
   P a=pos(u),b=pos(u-.018f);
   if(!m.inside(a,18))continue;
   F clip=(u>.57f&&sign<0)?m.vis(a):1;
   k*=clip;
   if(k<.01f)continue;
   V col=mix(aqua,V{1.f,.794f,.401f},ss(.61f,1,tw)*.737f+.23f*m.sh.day);
   F rad=m.unit*(.273f+sq(s)*1.632f);
   m.line(b,a,rad,col,k*(.225f+.857f*s));
   if(i%13==0)m.dot(a,8.27f*m.unit,col*(k*.056f));
   if(i%47==0)m.glint(a,2.54f*m.unit,col,k*.592f);
  }
 }
 void wake(Stage&m){
  if(m.sh.room||m.t<30||m.t>=78)return;
  F wide=ss(16,35,m.sh.focus);
  if(wide<.001f)return;
  R random(612331);F t=m.t;
  for(int i=0;i<789;i++){
   F u=fract(t*.158f+random()),gain=random(),speed=random(),tw=random(),r=random.n(),k=random.n(),a=random()*TAU;
   int sign=i%2?1:-1;
   F arm=i%5==2?1.f:0.f;
   F spread=.17f+u*2.44f;
   V world{(3.2f+u*24.13f)+arm*2.17f,-1.03f+1.379f*arm+1.982f*u+spread*r+.633f*sin(11*u+t*.683f+sign*.393f),sign*(2.1f+.227f*arm+spread*k+.761f*sin(u*7.3f))};
   P p=m.place(world);if(!m.inside(p,8.f))continue;
   F scale=wide*life(u,0,.18f,.55f,1)*(.29f+.84f*sq(sinf(t*2.42f+a)));
   V col=tw>.826f?honey:aqua;
   F rad=m.unit*(.473f+1.293f*sq(speed));
   P last=m.place(world-V{.067f,.017f*cosf(u*6.3f),.011f});
   m.line(last,p,rad,col,scale*gain*.824f,true,true);
   if(speed>.818f)m.dot(p,5.f*rad,col*(.047f*scale),true);
  }
 }
 void meridian(Stage&m){
  F t=m.t;auto&q=m.sh;
  if(t<61.43f||t>=85.5f)return;
  auto p=m.tag(SUN);F rad=.41f*m.f/p.z;
  F turn=life(t,61.82f,63.66f,65.43f,66.81f),wake=ss(62.32f,65.95f,t);
  F amber=ss(62.19f,65.36f,t)*ss(80.f,75.f,t);
  F flash=pulse(t,66.163f,.64f)+.173f*pulse(t,69.37f,1.54f);
  m.dot(p,1.27f*rad,V{1,.619f,.312f}*(.169f*wake+.827f*flash));
  m.dot(p,2.819f*rad,V{1,.453f,.177f}*(.126f*amber+.238f*flash));
  if(t>65.26f&&t<70.44f){
   F a=.007f+.032f*flash;
   m.patch(p.x,p.y,m.w,m.h,[&](int x,int y,F dx,F dy){
    F u=dx/m.w,v=dy/m.w,r=sqrtf(sq(u)+sq(v));
    F ang=atan2f(v,u);
    F beam=powf(sq(cosf(ang*8+.219f*t)),8.f)*ss(.016f,.12f,r)*g(r/.367f);
    F lens=(g(v/.0036f)*g(u/.219f)+g(v/.0097f)*g(u/.41f)*.41f);
    m.at(x,y)+=V{1,.656f,.312f}*((beam*.192f+lens*.224f+.071f)*flash);
   });
  }
  if(turn>0){
   R r(18891);
   for(int i=0;i<1624;i++){
    F z=r(),s=r(),u=fract(t*.673f+z);
    F phase=i%4*PI*.5f,wave=phase+u*3.21f-t*.286f+.296f*r.n();
    F length=rad*(.458f+4.71f*sq(1-u));
    F a=turn*life(u,.019f,.34f,.936f,1);
    P mote{p.x+length*cosf(wave),p.y+length*sinf(wave),p.z};
    m.dot(mote,m.unit*(.539f+sq(s)*2.176f),honey*(a*(.139f+.968f*s)));
   }
  }
  if(t>=66.044f&&t<77.f){
   R r(8321);
   for(int i=0;i<1204;i++){
    F s=r(),angle=i*2.39996f,lifetime=r.range(2.3f,7.f),age=t-66.044f-r()*1.32f;
    if(age<0||age>=lifetime)continue;
    F u=age/lifetime,velocity=r.range(1.612f,5.32f);
    F a=life(u,0,.11f,.45f,1);
    V dir{cosf(angle),sinf(angle),r.range(-1,1)};
    V v=q.tags[SUN]+dir*(.422f+velocity*age*.61f)+V{.174f*age*age,-.191f*age*age+.397f*age,0};
    P spot=m.place(v);
    F sz=(.018f+.02f*s)*m.f/max(1.f,spot.z);
    if(!m.inside(spot,sz))continue;
    bool bg=dir.z<0;
    m.dot(spot,sz,V{1,.726f,.352f}*(a*(.547f+1.789f*sq(s))),bg);
    if(i%9==0)m.dot(spot,sz*5,honey*(.154f*a),bg);
   }
  }
 }
 void cabinet(Stage&m){
  if(m.t<77.282f||m.t>=79.314f)return;
  F k=pulse(m.t,78.012f,.268f),v=ss(77.349f,78.946f,m.t);
  V glow{1.f,.812f,.559f};
  const P center{m.w*mix(1.076f,-.158f,v),m.h*.39f,1};
  parallel(m.h,m.threads,[&](int y){
   for(int x=0;x<m.w;x++){
    F s=(x-center.x-(y-center.y)*.345f)/m.w;
    F dist=sq((x-center.x)/m.w)+sq((y-center.y)/m.w);
    F edge=expf(-16.f*dist);
    V c=m.at(x,y);
    m.at(x,y)=mix(c,glow,.75f*k)+glow*(.126f*k+.179f*edge+.123f*g(s/.098f)+.067f*g(s/.016f))*life(m.t,77.31f,77.738f,78.469f,79.164f);
   }
  });
 }
 void apply(Stage&m){
  motionTrail(m);spiral(m);iris(m);horn(m);wake(m);breathe(m,34.592f);breathe(m,57.613f);breathe(m,58.372f,CALF);breathe(m,73.294f);breathe(m,74.046f,CALF);
  meridian(m);cabinet(m);
 }
};
}
