#pragma once
#include "../film/print.hpp"
#include <regex>
namespace tide {
using namespace dawn;
using namespace std;
int ncpu=6;
struct Area{
 F x=.5f,y=.5f,w=1,h=1;
 F X(F u) const {return x+(u-.5f)*w;}
 F Y(F v) const {return y+(v-.5f)*h;}
 F U(F p) const {return (p-x)/w+.5f;}
 F V0(F q) const {return (q-y)/h+.5f;}
};
struct Plate:Layer{
 Area a;
 unordered_map<string,pair<F,F>> tags;
 void locate(F u,F v,F scale,F aspect){a={u,v,scale,scale*aspect*h/w};}
 void read(string name,bool points=false){
  load(name+".png");
  if(!points)return;
  ifstream f(name+".json");
  if(!f)throw runtime_error("Missing marks at "+name);
  string s((istreambuf_iterator<char>(f)),istreambuf_iterator<char>());
  const regex find("\"([^\"]+)\"\\s*:\\s*\\[\\s*([-0-9.eE]+)\\s*,\\s*([-0-9.eE]+)\\s*\\]");
  for(auto it=sregex_iterator(s.begin(),s.end(),find);it!=sregex_iterator();++it){
   auto m=*it;
   tags.insert({m.str(1),{stof(m.str(2)),stof(m.str(3))}});
  }
 }
 pair<F,F> marker(string key){
  auto [p,q]=tags.at(key);return {a.X(p),a.Y(q)};
 }
 // Bilinear sampling premultiplies before filtering a silhouette.
 V sample(F u,F v,F& alpha)const{
  if(u<0||u>=1||v<0||v>=1){alpha=0;return {};}
  F x=clamp(u*w-.5f,0.f,w-1.001f),y=clamp(v*h-.5f,0.f,h-1.001f);
  int i=int(x),j=int(y),k=i+j*w;
  F f=x-i,d=y-j;
  F r0=Layer::alpha(k)*(1.f-f)*(1.f-d),r1=Layer::alpha(k+1)*f*(1.f-d);
  F r2=Layer::alpha(k+w)*(1.f-f)*d,r3=Layer::alpha(k+w+1)*f*d;
  alpha=r0+r1+r2+r3;
  if(alpha<.00003f)return {};
  return (square(rgb(k))*r0+square(rgb(k+1))*r1+square(rgb(k+w))*r2+square(rgb(k+w+1))*r3)/alpha;
 }
 V point(F x,F y,F& alpha)const{return sample(a.U(x),a.V0(y),alpha);}
};
struct Paper:Buffer{
 F aspect,unit;
 Paper(int w,int h):Buffer(w,h),aspect(F(w)/h),unit(w/1800.f){}
 template<class Fn> void rectangle(F cx,F cy,F rw,F rh,Fn fn){
  int x0=max(0,int(floorf(cx-rw-1))),y0=max(0,int(floorf(cy-rh-1)));
  int x1=min(w-1,int(ceilf(cx+rw+1))),y1=min(h-1,int(ceilf(cy+rh+1)));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++)fn(at(x,y),x+.5f-cx,y+.5f-cy);
 }
 void glow(F u,F v,F r,V c,F ry=1.f){
  F radius=max(.47f,w*r);
  c*=min(1.f,sq((w*r+.113f)/radius));
  rectangle(u*w,v*h,2.875f*radius,2.875f*radius*ry,[&](V& p,F x,F y){p+=c*expf(-(sq(x)+sq(y/ry))/sq(radius));});
 }
 void star(F x,F y,F r,V c,F gleam=0){
  F z=r/1820.f;
  glow(x,y,z,c);
  if(gleam>0){
   glow(x,y,z*5.1f,c*.088f*gleam);
   glow(x,y,z*16.3f,c*.0117f*gleam);
   glow(x,y,z*.397f,c*.563f*gleam,11.53f);
   glow(x,y,z*6.327f,c*.431f*gleam,.074f)
  ;}
 }
 void line(F x0,F y0,F x1,F y1,F rw,V rgb){
  F a=sqrtf(sq((x1-x0)*w)+sq((y1-y0)*h)),step=max(.9f,rw*unit);
  int n=max(1,(int)ceilf(a/step));
  rgb*=.501f/(rw*unit/step);
  for(int i=0;i<=n;i++){
   F x=F(i)/n;
   glow(mix(x0,x1,x),mix(y0,y1,x),rw/1800.f,rgb);
  }
 }
 void place(const Plate& b,V gain=white){
  parallel(h,ncpu,[&](int y){
   F v=b.a.V0((y+.5f)/h);if(v<0||v>1)return;
   for(int x=0;x<w;x++){
    F a=0;V object=b.sample(b.a.U((x+.5f)/w),v,a);
    if(a>0)at(x,y)=mix(at(x,y),object*gain,a);
   }
  });
 }
 void final(string path,bool text=false){
  vector<Buffer> bloom;
  int levels=clamp(int(5+log2f(unit)),4,8);
  bloom.reserve(levels);
  for(int i=0;i<levels;i++)bloom.push_back(reduce(i?bloom.back():static_cast<Buffer&>(*this),ncpu,i==0));
  Image print(w,h);
  parallel(h,ncpu,[&](int y){
   R dust(46171+y*3329);F v=(y+.5f)/h;
   for(int x=0;x<w;x++){
    F u=(x+.5f)/w,dx=u-.5f,dy=v-.5f,rr=dx*dx+dy*dy;
    V col=at(x,y),halo{};
    F fringe=(.116f+.722f*rr)*unit;
    col.x=sample(x+dx*fringe*2,y+dy*fringe*2).x;
    col.z=sample(x-dx*fringe*2,y-dy*fringe*2).z;
    for(int j=0;j<levels;j++){
     F z=F(j)/levels;
     halo+=bloom[j].uv(u,v)*mix(.943f,1.35f,z);
    }
    halo*=.293f/levels;
    V hot=col+halo*V{1.038f,.961f,.821f};
    F edge=1.f-.234f*ss(.118f,.497f,rr);
    V color=hot.root()*edge;
    F l=color.luma();
    color=mix(white*l,color,1.043f);
    V black=V{.017f,.031f,.054f}*expf(-9.f*l);
    V cyan=V{-.002f,.021f,.024f}*g((l-.316f)/.26f);
    V film=black+cyan+(color*V{1.014f,1.019f,1.04f}-V{.009f,.012f,.014f})*1.033f;
    float q=dust.n()*.963f+dust.n()*.419f;
    F grain=1.239f+g((l-.34f)/.417f)*1.647f;
    print.put(x,y,{shoulder(film.x),shoulder(film.y),shoulder(film.z)},q*grain);
   }
  });
  if(!print.save(path))throw runtime_error("Can't write key art");
 }
};
struct Plan{
 int W,H,index;
 string folder;
 F ratio,sea,mx,my,mr;
 bool wide;
 Plate whale,boat,koi;
 Plan(int w,int h,string folder,int index):W(w),H(h),index(index),folder(folder),ratio(F(w)/h),wide(ratio>1.21f){
  auto key=folder+"/whale"+to_string(index);
  whale.read(key,true);
  boat.read(folder+"/boat",true);
  koi.read(folder+"/pond");
  sea=wide?.774f:.754f;
  mx=wide?.782f:.724f;
  my=wide?.251f:.202f;
  mr=wide?.106f:.158f;
  whale.locate(wide?.534f:.476f,wide?.405f:.43f,wide?.602f:1.009f,ratio);
  boat.locate(wide?.321f:.638f,.84f,wide?.121f:.274f,ratio);
  boat.a.y=.844f-(boat.tags.at("water").second-.5f)*boat.a.h;
 }
 F radial(F u,F v)const{return sqrtf(sq(u-mx)+sq((v-my)/ratio))/mr;}
};
inline void loadRaw(Image&img,const string&path){
 FILE *f=fopen(path.c_str(),"rb");
 if(!f||!fread(img.data.data(),img.data.size(),1,f))throw runtime_error("Cannot find sky");
 fclose(f);
}
}
