#pragma once
// A minimal hidden-line copperplate printer. No textures, no pre-rendered
// silhouettes. Clip in 3D, interpolate reciprocal depth in screen space.
#include "../art/ink.hpp"
#include <stdexcept>
using namespace atmosphere;
struct Vertex { V p; F reflectance; };
struct Point { F x,y,inv; };
struct Spot {
 F z=0;
 F luma=0;
 u8 ridge=0,shade=0,pigment=0,part=0;
};
struct Burin {
 int W,H,S;
 F focus;
 vector<Spot> ink;
 vector<Vertex> v;
 long long faces=0;
 int material=0,object=0; F luma=0;
 Burin(int scale,int width=2048,int height=928):W(width*scale),H(height*scale),S(scale),ink(size_t(W)*H){}
 Point project(V a) {
  F z=1/a.z;
  return {W*.5f+focus*a.x*z,H*.5f+focus*a.y*z,z};
 }
 F span(const Point &a,const Point &b)const{
  return max(.00001f,sqrtf(sq(a.x-b.x)+sq(a.y-b.y)));
 }
 void plot(V v0,V v1,V v2,F light) {
  Point a=project(v0),b=project(v1),c=project(v2);
  const int x0=max(0,int(floorf(min({a.x,b.x,c.x})))),x1=min(W-1,int(ceilf(max({a.x,b.x,c.x}))));
  const int y0=max(0,int(floorf(min({a.y,b.y,c.y})))),y1=min(H-1,int(ceilf(max({a.y,b.y,c.y}))));
  if(x0>x1||y0>y1)return;
  const F area=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  if(fabsf(area)<.0001f)return;
  faces++;
  const F inv=1/area;
  // Barycentric gradients convert edge weights to actual pixel distances.
  F xa=(b.y-c.y)*inv,ya=(c.x-b.x)*inv;
  F xb=(c.y-a.y)*inv,yb=(a.x-c.x)*inv;
  F ha=fabsf(area)/span(b,c),hb=fabsf(area)/span(c,a),hc=fabsf(area)/span(a,b);
  F scale=.16f+.84f*ss(.1f*S,3.7f*S,min({ha,hb,hc}));
  F width=S*(material==2?.38f:material==1?.44f:.414f);
  for(int y=y0;y<=y1;y++){
   F ga=xa*(x0+.5f-c.x)+ya*(y+.5f-c.y),gb=xb*(x0+.5f-c.x)+yb*(y+.5f-c.y);
   for(int x=x0;x<=x1;x++,ga+=xa,gb+=xb){
    F gc=1-ga-gb;
    if(ga<-.00001f||gb<-.00001f||gc<-.00001f)continue;
    F q=ga*a.inv+gb*b.inv+gc*c.inv;
    Spot&r=ink[x+size_t(y)*W];
    if(q<=r.z)continue;
    const F edge=min({ha*ga,hb*gb,hc*gc});
    r.luma=luma;r.z=q;r.pigment=material;r.part=object;
    r.ridge=255*scale*sat(.51f+width-edge);
    r.shade=255*sat(light);
   }
  }
 }
 void clip(Vertex va,Vertex vb,Vertex vc){
  V a=va.p,b=vb.p,c=vc.p;
  constexpr F guard=.096f;
  if(a.z<guard&&b.z<guard&&c.z<guard)return;
  const V n=(b-a).cross(c-a).norm();
  const V norm=n.dot(a)>0?-n:n;
  const F value=sat(.48f+norm.dot(V{-.38f,-.803f,-.346f})*.49f);
  luma=sat((va.reflectance+vb.reflectance+vc.reflectance)*.33333f);
  const F light=value*.68f+.20f*sat((va.reflectance+vb.reflectance+vc.reflectance)*.35f)+.12f*fabsf(norm.z);
  if(min({a.z,b.z,c.z})>=guard){plot(a,b,c,light);return;}
  V src[4]={a,b,c,a},dst[5];int nout=0;
  for(int i=0;i<3;i++){
   V x=src[i],y=src[i+1];
   if(x.z>=guard)dst[nout++]=x;
   if((x.z>=guard)!=(y.z>=guard))dst[nout++]=mix(x,y,(guard-x.z)/(y.z-x.z));
  }
  for(int j=2;j<nout;j++)plot(dst[0],dst[j-1],dst[j],light);
 }
 void draw(string file){
  FILE*f=fopen((file+".dat").c_str(),"rb");if(!f)throw runtime_error("missing projection");
  auto read=[&](void*target,size_t n){if(fread(target,1,n,f)!=n)throw runtime_error("short input");};
  read(&focus,4);focus*=W;
  uint32_t header[4];
  while(fread(header,sizeof(header),1,f)==1){
   v.resize(header[0]);read(v.data(),v.size()*sizeof(Vertex));material=header[2];object=header[3];
   vector<uint32_t>idx(header[1]);read(idx.data(),idx.size()*4);
   for(size_t j=0;j<idx.size();j+=3)clip(v[idx[j]],v[idx[j+1]],v[idx[j+2]]);
  }
  fclose(f);printf("%lld projected faces\n",faces);
 }
};
