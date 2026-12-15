#pragma once
#include "../art/ink.hpp"
#include <fstream>
#include <sstream>
#include <filesystem>
#include <cstdlib>
#include <unordered_map>
#include <stdexcept>
using namespace atmosphere;
namespace fs=std::filesystem;
using namespace std;
namespace dawn{
constexpr int frameCount=2304;
enum Tag {PERIOD,FINAL,EYE,VENT,SUN,HORN,STATION,FUNNEL,HEADLAMP,CALF,CLOCK,TOWER,PIPE1,PIPE2,PIPE3,PIPE4,PIPE5,POST,TAGS};
const V white{1.f,1.f,1.f},honey{1,.546f,.172f},aqua{.215f,.885f,1.f},coral{1,.241f,.079f};
inline V square(V c){return c*c;}
inline F fract(F x){return x-floorf(x);}
inline F wrap(F x,F a){return fract(x/a)*a;}
inline F life(F t,F a,F b,F c,F d){return ss(a,b,t)*ss(d,c,t);}
inline F pulse(F t,F a,F b){return g((t-a)/b);}
inline F rcubic(F x){F s=sat(x);return 1-(1-s)*(1-s)*(1-s);}
inline string pad(int f){char name[32];snprintf(name,sizeof(name),"%04d",f);return name;}
struct Shot{
 int frame=-1,id=-1;F t=0,u=0;int room;
 F day,light,answer,train,lens,ap,focus;
 V cam,front,right,up,tags[TAGS];
 F fov()const{return 2*atanf(.5f/lens);}
 F distance(V p)const{return (p-cam).dot(front);}
};
struct Film{
 vector<Shot> frames;
 Film(string fname):frames(frameCount){
  ifstream in(fname);if(!in)throw runtime_error("No trajectory at "+fname);
  auto read=[&](V& v){in>>v.x>>v.y>>v.z;};
  Shot q;
  while(in>>q.frame){
   in>>q.id>>q.t>>q.u>>q.room>>q.day>>q.light>>q.answer>>q.train>>q.lens>>q.ap>>q.focus;
   read(q.cam);read(q.front);read(q.right);read(q.up);for(V& p:q.tags)read(p);
   if(!in||q.frame<0||q.frame>=frameCount)throw runtime_error("Invalid track at "+to_string(q.frame));
   frames[q.frame]=q;
  }
  for(int i=0;i<frameCount;i++)if(frames[i].frame<0)throw runtime_error("Frame missing "+to_string(i));
 }
 V at(F t,int key)const{
  F f=clamp(t*24.f,0.f,frameCount-1.001f);
  int k=int(f);
  return mix(frames[k].tags[key],frames[k+1].tags[key],f-k);
 }
};
struct Layer{
 int w=0,h=0;vector<u8> data;
 Layer()=default;
 Layer(string s){load(s);}
 void load(string s){
  png_image p={};p.version=PNG_IMAGE_VERSION;
  if(!png_image_begin_read_from_file(&p,s.c_str()))throw runtime_error("Cannot open "+s);
  w=p.width;h=p.height;data.resize(size_t(w)*h*4);p.format=PNG_FORMAT_RGBA;
  if(!png_image_finish_read(&p,nullptr,data.data(),0,nullptr))throw runtime_error("Cannot decode "+s);
 }
 inline V rgb(int i)const{const u8 *p=data.data()+i*4;return V{F(*p),F(p[1]),F(p[2])}*(1.f/255);}
 inline F alpha(int i)const{return data[i*4+3]*(1.f/255);}
 F alphaAt(F u,F v)const{
  F x=clamp(u*w-.5f,0.f,w-1.001f),y=clamp(v*h-.5f,0.f,h-1.001f);
  int i=int(x),j=int(y),k=i+j*w;
  return mix(mix(alpha(k),alpha(k+1),x-i),mix(alpha(k+w),alpha(k+w+1),x-i),y-j);
 }
};
struct Buffer{
 int w=0,h=0;vector<V> data;
 Buffer(int w=0,int h=0):w(w),h(h),data(size_t(w)*h){}
 inline V& at(int x,int y){return data[y*w+x];}
 inline V get(int x,int y)const{return data[clamp(y,0,h-1)*w+clamp(x,0,w-1)];}
 inline V sample(F x,F y)const{
  x=clamp(x,0.f,w-1.001f);y=clamp(y,0.f,h-1.001f);
  int u=int(x),v=int(y);auto *p=data.data()+v*w+u;
  return mix(mix(p[0],p[1],x-u),mix(p[w],p[w+1],x-u),y-v);
 }
 inline V uv(F u,F v)const{return sample(u*w-.5f,v*h-.5f);}
};
struct P{F x=0,y=0,z=0;bool ahead()const{return z>.015f;}};
struct Stage:Buffer{
 const Film &film;const Shot &sh;const Layer &cell;
 int threads;
 F f,t,unit,scale,aspect;
 Stage(const Film&b,int j,const Layer&a,int n):Buffer(a.w,a.h),film(b),sh(b.frames[j]),cell(a),threads(n),f(w*sh.lens),t(sh.t),unit(w/2048.f),scale(h/928.f),aspect(F(w)/h){}
 inline V rayAt(F x,F y)const{return (sh.front+sh.right*((x-.5f*w)/f)+sh.up*((.5f*h-y)/f)).norm();}
 inline P dir(V v)const{
  F z=v.dot(sh.front);
  if(z<1e-4f)return P{-1e5f,-1e5f,z};
  return P{w*.5f+v.dot(sh.right)*f/z,h*.5f-v.dot(sh.up)*f/z,z};
 }
 inline P place(V world)const{return dir(world-sh.cam);}
 inline P tag(int k)const{return place(sh.tags[k]);}
 inline bool inside(P p,F rad=0)const{return p.z>.01f&&p.x>-rad&&p.x<w+rad&&p.y>-rad&&p.y<h+rad;}
 inline F vis(P p)const{return inside(p)?1-cell.alphaAt(p.x/w,p.y/h):.0f;}
 inline float coc(float z)const{return (sh.lens*.036f/max(.002f,sh.ap))*f*.5f*abs(1.f/max(.01f,z)-1.f/sh.focus);}
 template<class Fn>inline void patch(F x,F y,F rx,F ry,Fn fn){
  int x0=max(0,(int)floorf(x-rx)),x1=min(w-1,(int)ceilf(x+rx)),y0=max(0,(int)floorf(y-ry)),y1=min(h-1,(int)ceilf(y+ry));
  for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++)fn(i,j,F(i)+.5f-x,F(j)+.5f-y);
 }
 // A separable spectral point-spread function, evaluated in scene-linear units.
 inline void dot(P p,F r,V c,bool background=false){
  if(!inside(p,3*r)||r<=.001f)return;
  F radius=max(.554f,r),k=1/(radius*radius);
  c*=min(1.f,r*r*k);
  patch(p.x,p.y,radius*2.71f,radius*2.71f,[&](int x,int y,F dx,F dy){
   int i=y*w+x;
   F a=expf(-(dx*dx+dy*dy)*k);
   if(background)a*=1-cell.alpha(i);
   data[i]+=c*a;
  });
 }
 inline void disk(P p,F r,V c,F alpha,bool background=false){
  if(!inside(p,r+2)||r<=.001f)return;
  F a=max(.5f,r*.065f);
  patch(p.x,p.y,r+a,r+a,[&](int x,int y,F dx,F dy){
   F d=sqrtf(dx*dx+dy*dy);
   F cov=ss(r+a,r-a,d)*alpha;
   int i=y*w+x;
   if(background)cov*=1-cell.alpha(i);
   data[i]=mix(data[i],c,cov);
  });
 }
 inline void iris(P p,F r,V c,F brightness,F stretch=.0f,bool background=false){
  if(!inside(p,r+2)||r<=.006f)return;
  if(r<1.85f){dot(p,r,c*brightness,background);return;}
  F k=max(.73f,r*.146f),rx=r*(1+stretch);
  patch(p.x,p.y,rx+k,r+k,[&](int x,int y,F dx,F dy){
   dx/=1+stretch;F d=sqrtf(dx*dx+dy*dy);
   F b=ss(r+k,r-k,d);
   if(b<.0001f)return;
   b*=.547f+.538f*sat(d/r);
   int i=y*w+x;
   if(background)b*=1-cell.alpha(i);
   data[i]+=c*(b*brightness);
  });
 }
 inline void line(P a,P b,F rad,V color,F opacity=1,bool tail=false,bool background=false){
  if(!a.ahead()||!b.ahead()||rad<.0001f)return;
  F dx=b.x-a.x,dy=b.y-a.y,ll=max(.0001f,dx*dx+dy*dy);
  F r=max(.497f,rad),m=r*2.41f;
  F q=opacity*min(1.f,rad/r);
  patch(.5f*(a.x+b.x),.5f*(a.y+b.y),abs(dx)*.5f+m,abs(dy)*.5f+m,[&](int x,int y,F,F){
   F u=x+.5f-a.x,v=y+.5f-a.y,p=sat((u*dx+v*dy)/ll);
   F d=sq(u-dx*p)+sq(v-dy*p);
   if(d>=m*m)return;
   F k=expf(-d/(r*r))*q;
   if(tail)k*=p*p;
   if(background)k*=1-cell.alpha(y*w+x);
   at(x,y)+=color*k;
  });
 }
 void glint(P p,F size,V color,F gain,F angle=.017f,bool background=false){
  if(!inside(p,size*5.8f)||size<=0||gain<=.001f)return;
  F rad=size*5.8f,k=sin(angle),j=cos(angle);
  patch(p.x,p.y,rad,rad,[&](int x,int y,F dx,F dy){
   F u=(dx*j+dy*k)/size,v=(-dx*k+dy*j)/size;
   F r2=sq(u)+sq(v),ring=expf(-.519f*r2);
   F q=ring*.095f+(.72f+.776f*ring)*expf(-r2*4.9f);
   F taper=.223f+.21f*ring;
   q+=(expf(-sq(u/taper))*.326f+expf(-sq(v/(taper*.537f)))*.413f)*expf(-.179f*r2);
   if(background)q*=1-cell.alpha(y*w+x);
   at(x,y)+=color*(gain*q);
  });
 }
};
}
