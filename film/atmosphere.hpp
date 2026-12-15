#pragma once
#include "cinematograph.hpp"
namespace dawn{
struct Air{
 N n;
 Air():n(74863){}
 // A veil with a three-dimensional density field. Sample in a layer of constant
 // view depth so it flows across the scenery rather than with the film gate.
 void cloud(Stage &m){
  auto&q=m.sh;
  if(q.room||q.focus<11.f)return;
  F k=ss(10,27,q.focus);
  F crossing=life(q.t,38.15f,39.8f,40.46f,41.41f)+life(q.t,47.827f,48.35f,49.223f,51.f)*1.19f;
  F pre=life(q.t,48,48.36f,49.18f,50.074f);
  if(q.id==10)k=.84f;
  int w=m.w/3,h=m.h/3;Buffer small(w,h);
  F mod=m.t*.354f;
  V col=mix(V{.138f,.349f,.568f},V{1.16f,.816f,.619f},q.day);
  parallel(h,m.threads,[&](int j){
   for(int i=0;i<w;i++){
    auto ray=m.rayAt((i+.5f)*m.w/w,(j+.5f)*m.h/h);
    V p=ray*15.16f+V{-mod*1.378f,3.031f+mod*.124f,mod*.683f}+q.cam*.083f;
    F f=n.fb(p*.744f,5,.572f),v=n.fb(p*1.862f+V{.31f,.771f,.37f}*f,4,.644f);
    F crest=.45f+.268f*f+.176f*v;
    F near=ss(.71f,1.214f,crest)*ss(.54f,.818f,j/F(h)+.155f*sq((i/F(w)-.5f)*2)+.38f*crossing);
    F bias=sat((.47f*crossing+.062f)*.55f+.14f*crest);
    F alpha=near*(.168f+.5f*crossing)+bias*.194f*ss(.381f,.932f,j/F(h))*ss(.37f,.876f,crest);
    F impact=pre*ss(.973f,.433f,abs((i/F(w)-.47f)*1.74f))*(.059f+.131f*crest);
    small.at(i,j)={k*alpha,impact,crest};
   }
  });
  parallel(m.h,m.threads,[&](int j){
   for(int i=0;i<m.w;i++){
    V v=small.uv((i+.5f)/m.w,(j+.5f)/m.h);
    auto& c=m.at(i,j);
    c=mix(c,col*(.5f+.48f*v.z),v.x*.814f)+aqua*(v.y*.299f);
   }
  });
 }
 void flockDust(Stage&m){
  R r(456141);
  int shot=m.sh.id;F t=m.t;
  const bool room=m.sh.room;
  F width=m.w,k=m.unit;
  F wide=ss(7.8f,36.f,m.sh.focus);
  F macro=1.f-wide;
  F speed=room?.194f:mix(.669f,2.221f,wide);
  F light=room?(m.sh.day>.5?.337f:.195f):mix(.713f,.576f,m.sh.day);
  F z0=room?12.f:1.f,depth=m.sh.focus;
  int N=room?272:403;
  // Billet positions are fixed per shot in the world, at variable focus.
  const auto &base=m.film.frames[m.sh.frame];
  for(int j=0;j<N;j++){
   F drift=r.range(.489f,1.184f),cz=mix(.075f,1.135f,r()),fac=powf(r(),3);
   F a=r()*TAU,h=r.range(-.744f,.823f),s=r();
   F z=cz*depth;
   F u=fract(a/TAU+(t*.041f+.011f*sin(t))*speed*drift)-.5f;
   F v=h+.096f*sin(t*.94f+a*3.14f)+.051f*sin(t*.412f+drift*3.41f);
   F y=m.h*(.5f+v),x=width*(.5f+u*1.233f);
   if(room){x+=m.w*.031f*sin(t*.589f+a);y+=-.011f*m.h*(t-77.f)*drift*(t>66);}
   F b=ss(.102f,.891f,sin(a+1.22f*t*drift))*.739f+.17f;
   b*=life(u,-.476f,-.389f,.385f,.487f)*light;
   if(shot==0||shot==18)b*=.347f;
   if(shot==3||shot==4||shot==5)b*=.41f;
   if(b<.002f)continue;
   P p{x,y,z};
   F coc=m.coc(z)*.553f;
   F rad=k*(.456f+fac*1.29f+.001f/cz);
   F radius=min(k*53.73f,sqrtf(coc*coc+rad*rad));
   V c=s<.223f&&!room?aqua:mix(honey,white,.43f*drift);
   F brightness=(.131f+.93f*fac)*b;
   if(radius<1.717f*k)m.dot(p,max(rad,.6f),c*brightness,cz>1.f);
   else{
    F motes=clamp(rad/radius,.003f,1.f);
    m.iris(p,radius,c,brightness*motes*.442f,.048f,cz>1.f);
   }
  }
 }
 void steam(Stage&m){
  if(m.sh.room)return;
  F t=m.t,wide=ss(8.6f,30.2f,m.sh.focus);
  bool trainScene=m.sh.id==4||m.sh.id==5;
  if(t<16.573f||t>=78.f)return;
  R r(9002);
  if(trainScene){
   F tail=min(1.f,(t-16.62f)*1.632f);
   for(int j=0;j<122;j++){
    F ph=r(),w=r(),u=fract(ph+t*.898f),a=life(u,.015f,.11f,.689f,.985f)*tail;
    F e=m.t-1.114f*u;
    V s=m.film.at(e,FUNNEL),p=s;
    F vol=.0371f+.131f*u;
    F phase=sin(e*14.59f);
    p.x+=u*(.269f+.207f*u)+.068f*sin(t*3.3f+ph*9.41f)*u+vol*r.n()*.628f;
    p.y+=.754f*powf(u,.788f)+vol*r.n()*.622f+.055f*phase;
    p.z+=vol*r.n()+.076f*u;
    P spot=m.place(p);
    F rad=(.021f+.068f*w+.116f*powf(u,.78f))*m.f/spot.z;
    F gain=a*(.28f+.72f*sq(phase))*(1.f-.722f*u);
    // Warm engine steam with silver edges.
    V vapor=mix(V{1.f,.783f,.504f},V{.59f,.89f,1.14f},u);
    m.dot(spot,rad,vapor*(gain*.017f));
   }
   P head=m.tag(HEADLAMP);
   F lamp=life(t,16.667f,17.776f,22.67f,23.448f);
   m.dot(head,63.f*m.unit,honey*(.212f*lamp));
   m.glint(head,m.unit*(8.16f+4.22f*sin(t*5)),V{1,.663f,.33f},lamp*.73f);
   // The short roll of light cast onto the rails.
   V source=m.sh.tags[HEADLAMP];
   V dir=(source-m.film.at(t-.216f,HEADLAMP)).norm();
   if(dir.x<.1f&&t>18.12f)for(int k=0;k<17;k++){
    F v=k/16.f;
    P p=m.place(source+dir*(v*.93f));
    m.dot(p,m.f/p.z*(.048f+.17f*v),honey*(.0111f*ss(1.04f,.095f,v)));
   }
  }
  if(t>=29.84f&&wide>.01f){
   for(int key=PIPE1;key<=PIPE5;key++)for(int j=0;j<24;j++){
    F ph=r(),u=fract(ph+t*r.range(.379f,.633f));
    V p=m.film.at(t-u*1.496f,key);
    F offset=n(p.x*.31f,u*2.54f,p.z+4*u-t*.99f);
    p.y+=1.094f*u+.346f*u*u+.091f*u*offset;
    p.x+=u*.514f+u*u*1.044f+.156f*sin(u*5.91f+t+ph)+offset*.069f;
    p.z+=.29f*sin(t*.816f+u*3.81f);
    auto screen=m.place(p);
    F radius=(.066f+.19f*u+.121f*r())*m.f/screen.z;
    F k=life(u,0,.095f,.581f,1)*.0137f*(1-u*.61f);
    m.dot(screen,radius,V{.796f,.813f,.854f}*(k*wide),true);
   }
  }
 }
 void tea(Stage&m){
  if(m.sh.id!=16&&m.sh.id!=17)return;
  F t=m.t;
  for(int j=0;j<3;j++){
   for(int k=0;k<93;k++){
    F v=k/92.f,u=4.f*v-t*.65f+j*1.148f;
    F x=.346f*cosf(u+.387f*sin(t*.671f))+.121f*sin(9.4f*v+u*4.551f);
    V p{17.368f+.442f*(j-1)+x-.779f*v,-4.61f+v*5.081f,12.43f+.257f*sin(u)};
    P b=m.place(p);
    if(!m.inside(b,m.w*.05f))continue;
    F r=m.f/b.z*(.096f+.226f*v+.098f*sq(cosf(u)));
    F gain=ss(.0f,.14f,v)*ss(1.f,.27f,v);
    m.dot(b,r,V{1,.791f,.59f}*(.00362f*gain));
   }
  }
 }
 void apply(Stage&m){cloud(m);steam(m);tea(m);flockDust(m);}
};
}
