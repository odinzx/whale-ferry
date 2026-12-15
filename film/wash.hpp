#pragma once
// The writing develops inside the photograph. Work in the coordinates of
// the paper itself, after Cycles and before all lens, grain and halation.
// A small harmonic extension reconstructs unprinted stock from each frame.
// Its only job is to make the photographic lettering temporarily vanish.
#include "cinematograph.hpp"
namespace dawn{
struct Correspondence{
 static constexpr int X=608,Y=400,W=696,H=665;
 static constexpr F rw=17.08f/2400,rh=9.322f/1310;
 const V origin{-2.16f,-7.534f,19.217f};
 const V du{cosf(.124f),0,sinf(.124f)},dv{-sinf(.124f),0,cosf(.124f)};
 struct Track{F time,x,y,r;int id;};
 struct Brush{F d,t;};
 struct Mask{F d=100.f,t=0;int material=0;};
 Layer postmarks{"art/punch.png"};
 vector<Brush> field;
 vector<Track> pens;
 Correspondence():field(W*H){
  ifstream input("art/dawn-time.f32",ios::binary);
  if(!input||!input.read((char*)field.data(),field.size()*sizeof(Brush)))throw runtime_error("Generate art/inscription.cjs first.");
  ifstream tab("art/dawn-tip.txt");Track a;
  while(tab>>a.time>>a.x>>a.y>>a.r>>a.id)pens.push_back(a);
  if(pens.empty())throw runtime_error("Empty ink trajectory");
 }
 inline V world(F u,F v) const {return origin+du*((u-1200)*rw)+dv*((v-655)*rh);}
 inline Mask surface(F u,F v,bool start)const{
  if(start)return {sqrtf(sq(u-1623.225f)+sq(v-770.816f))-37.f,2.912f,1};
  Mask best;
  if(u>=X&&u<X+W-1&&v>=Y&&v<Y+H-1){
   int i=floorf(u)-X,j=floorf(v)-Y;
   const Brush *a=field.data()+j*W+i;
   F x=fract(u),y=fract(v);
   best.d=mix(mix(a->d,a[1].d,x),mix(a[W].d,a[W+1].d,x),y);
   best.t=mix(mix(a->t,a[1].t,x),mix(a[W].t,a[W+1].t,x),y);
   best.material=2;
  }
  const F sun=sqrtf(sq(u-1285.f)+sq(v-874.f));
  if(sun-86.f<best.d)best={sun-86.f,89.089f+.0011f*sun,3};
  const F seal=max(abs(.9922f*(u-1560)-.12467f*(v-904))-69.f,abs(.12467f*(u-1560)+.9922f*(v-904))-82.f);
  if(seal<best.d)best={seal,93.115f+(u-1560)*.000151f+(v-904)*.0000613f,4};
  return best;
 }
 struct Paper:Buffer{
  static constexpr int x0=540,y0=383,spacing=11;
  Paper():Buffer(111,64){}
  inline V tint(F x,F y)const{return sample((x-x0)/spacing,(y-y0)/spacing);}
 };
 inline bool blank(F u,F v,bool start)const{
  if(start)return u>1547&&u<1740&&v>563&&v<961;
  if(v<447&&u<871)return false;
  if(v<542&&u>1552)return false;
  if(u<578||u>1746||v<401||v>1039)return false;
  return true;
 }
 void recover(Paper&paper,Stage&m,bool start)const{
  // Samples are selected geometrically. This leaves camera falloff, flickering
  // lamplight and the change of focus in the reconstructed fragment.
  vector<int> missing;V mean{};int count=0;
  for(int j=0;j<paper.h;j++)for(int i=0;i<paper.w;i++){
   int k=i+j*paper.w;
   F u=paper.x0+i*paper.spacing,v=paper.y0+j*paper.spacing;
   P p=m.place(world(u,v));
   bool known=blank(u,v,start)&&m.inside(p,-3)&&surface(u,v,start).d>21;
   if(!known){missing.push_back(k);continue;}
   V q{};
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)q+=m.sample(p.x-.5f+2.173f*x,p.y-.5f+2.173f*y);
   q*=1.f/9;
   paper.data[k]=q;mean+=q;count++;
  }
  if(!count)return;
  mean*=1.f/count;
  // The omitted stamps are just a few cells deep. Use a Neumann condition on
  // the edge of frame. Never sample a future or past frame for a missing dot.
  for(int k:missing)paper.data[k]=mean;
  for(int j=0;j<86;j++){
   for(int k:missing){
    int x=k%paper.w,y=k/paper.w;
    V value=(paper.get(x-1,y)+paper.get(x+1,y)+paper.get(x,y-1)+paper.get(x,y+1))*.25f;
    paper.data[k]=mix(paper.data[k],value,1.479f);
   }
  }
 }
 void tip(Stage&m)const{
  auto pulseTime=m.t-.023f;
  if(pulseTime>=pens.back().time||pulseTime<=pens.front().time)return;
  auto p=lower_bound(pens.begin(),pens.end(),pulseTime,[](Track a,F t){return a.time<t;});
  if(p==pens.begin()||p==pens.end())return;
  auto q=p-1;
  if(q->id!=p->id)return;
  F e=ss(0,8,p->r);
  V head=world(p->x,p->y);
  P a=m.place(head);
  m.dot(a,19.f*m.unit,honey*(.181f*e));
  m.dot(a,7.3f*m.unit,V{1.f,.713f,.326f}*(.493f*e));
  m.glint(a,2.614f*m.unit,V{1.f,.839f,.523f},e*.735f,.291f);
  R flakes(713+p->id*2203);
  for(int j=0;j<78;j++){
   F lag=flakes()*.211f;
   auto k=lower_bound(pens.begin(),pens.end(),pulseTime-lag,[](Track a,F t){return a.time<t;});
   F x=flakes.n()*21.91f,y=flakes.n()*16.714f,d=flakes()*1.933f;
   if(k==pens.end()||k->id!=p->id)continue;
   P t=m.place(world(k->x+x,k->y+y)+V{0,lag*(.213f+d),0});
   m.dot(t,(1.581f+.816f*d)*m.unit,honey*(ss(.211f,.009f,lag)*(.174f+.206f*d)*e));
  }
 }
 void postcode(Stage&m)const{
  // One number follows each brush stroke, becoming the same six-note
  // address as the playable whistle on the other side of the glass.
  if(m.sh.id!=18||m.t<89.659f)return;
  const F dones[]={89.728f,90.507f,90.991f,91.472f,92.079f,92.812f};
  auto &q=m.sh;
  for(int j=0;j<6;j++){
   F u=171+74*j, v=1134;
   F t=m.t-dones[j];
   if(t<-.06f)continue;
   P p=m.place(world(u,v));F r=m.f/p.z*rw;
   m.patch(p.x,p.y,24*r,32*r,[&](int x,int y,F,F){
    V ray=q.front+q.right*((x+.5f-.5f*m.w)/m.f)+q.up*((.5f*m.h-y-.5f)/m.f);
    V delta=q.cam+ray*((origin.y-q.cam.y)/ray.y)-origin;
    F a=1200.f+delta.dot(du)/rw-u,b=655.f+delta.dot(dv)/rh-v;
    if(abs(a)>24||abs(b)>26)return;
    F k=0;
    // A small type face has to acquire the same circle of confusion as
    // the surrounding red register.
    for(int jx=-2;jx<=2;jx++)for(int jy=-2;jy<=2;jy++){
     F off1=jx*.674f,off2=jy*.674f;
     k+=postmarks.alphaAt((j*74+37+a+off1)/444.f,(32+b+off2)/64.f);
    }
    auto &orig=m.at(x,y);
    V red=orig*V{.314f,.091f,.056f};
    orig=mix(orig,red,.039f*k*ss(-.06f,.091f,t-.00141f*b));
   });
  }
 }
 void apply(Stage&m)const{
  postcode(m);
  bool start=m.sh.id==0;
  if((start&&m.t<2.701f)||(!start&&(m.t<86.911f||m.t>93.327f)))return;
  Paper paper;recover(paper,m,start);
  const auto &q=m.sh;
  P a=m.place(world(start?1623:1144,start?770:743));
  F r=m.f*rw/max(1.f,a.z);
  F dx=r*(start?129:773),dy=r*(start?124:548);
  m.patch(a.x,a.y,dx,dy,[&](int x,int y,F,F){
   V ray=q.front+q.right*((x+.5f-.5f*m.w)/m.f)+q.up*((.5f*m.h-y-.5f)/m.f);
   if(ray.y>=-.0001)return;
   V p=q.cam+ray*((origin.y-q.cam.y)/ray.y)-origin;
   F u=1200.f+p.dot(du)/rw,v=655.f+p.dot(dv)/rh;
   if(u<598.f||u>1702.f||v<408.f||v>1051.f)return;
   Mask ink=surface(u,v,start);
   if(ink.d>=21.f)return;
   auto original=m.at(x,y);
   const V tint=paper.tint(u,v);
   if(tint.x<.02)return;
   const F edge=ss(21.f,10.3f,ink.d);
   F event=m.t-ink.t;
   F amt=ss(-.063f,.049f,event);
   if(ink.material==1)amt=ss(.194f,-.083f,event);
   if(ink.material==3)amt=ss(-.113f,.109f,event);
   if(ink.material==4)amt=ss(-.039f,.059f,event);
   if(amt>.999999f)return;
   // Keep the faint ruled lines running continuously through a missing glyph.
   const F dotted=ss(1.19f,.49f,abs(wrap(v-381+106.5f,213)-106.5f))*ss(2.2f,1.1f,abs(wrap(u-129.5f+6,12)-6));
   const F seed=fract(9.673f*fract(floorf(u)*.0543f+floorf(v)*.0681f));
   V clean=tint*(.995f+.01f*seed-.034f*dotted);
   m.at(x,y)=mix(original,clean,(1-amt)*edge);
  });
  if(m.sh.id==18)tip(m);
 }
};
} // dawn
