/* Vertex transport on the assembled model. 
 * Four unsigned channels: openness, lamp return, window return, azure return.
 * Rays in a cosine hemisphere. The card and subassemblies are compiled at
 * different scales, so each layer has its own ray length and origin offset.
 */
#include "ink.hpp"
#include <numeric>
#include <stdexcept>
#include <cstring>
using namespace atmosphere;
using A=V;
using uint=unsigned int;
constexpr float huge=1.e20f;
inline A vmin(A a,A b){return {min(a.x,b.x),min(a.y,b.y),min(a.z,b.z)};}
inline A vmax(A a,A b){return {max(a.x,b.x),max(a.y,b.y),max(a.z,b.z)};}
inline F dim(A v,int k){return k==0?v.x:k==1?v.y:v.z;}
struct Bound{
 A lo{huge,huge,huge},hi{-huge,-huge,-huge};
 void add(A p){lo=vmin(lo,p);hi=vmax(hi,p);}
 void add(const Bound &a){lo=vmin(lo,a.lo);hi=vmax(hi,a.hi);}
 F area()const{
  A d=hi-lo;return d.x<0||d.y<0||d.z<0?0:(d.x+d.y)*d.z+d.x*d.y;
 }
};
struct Tri{A a,b,c,ctr;Bound box;uint mask,light;};
struct Prim{A a,ab,ac;uint mask,light;};
struct Node{
 Bound b;int ax=-1,idx=0,n=0;uint mask=0;
};
struct Ray{A org,dir,inv;};
struct Hit{F dist=huge;int band=0;};
inline bool inside(const Bound&b,const Ray&r,F d){
 A a=(b.lo-r.org)*r.inv,c=(b.hi-r.org)*r.inv;
 A lo=vmin(a,c),hi=vmax(a,c);
 return max(0.f,max(max(lo.x,lo.y),lo.z))<=min(d,min(min(hi.x,hi.y),hi.z));
}
inline void hit(const Prim&t,const Ray&r,Hit&out){
 A a=r.dir.cross(t.ac);F det=a.dot(t.ab);
 if(fabsf(det)<1.e-11f)return;
 F inv=1.f/det;
 A s=r.org-t.a;
 F u=a.dot(s)*inv;
 if(u<0||u>1)return;
 A q=s.cross(t.ab);F v=q.dot(r.dir)*inv;
 if(v<0||v+u>1)return;
 F d=q.dot(t.ac)*inv;
 if(d>2.e-5f&&d<out.dist){out.dist=d;out.band=t.light;}
}
struct Tree{
 vector<Node> bvh;vector<Tri> tris;vector<Prim> prims;
 struct Bin{Bound b;int n=0;};
 static const int B=16;
 void build(int k,int start,int end,int depth=0){
  Node &node=bvh[k];Bound cb;int count=end-start;
  for(int i=start;i<end;i++){auto&t=tris[i];node.b.add(t.box);cb.add(t.ctr);node.mask|=t.mask;}
  F best=node.b.area()*(count-.763f),loc=0;int axis=-1;
  if(count>=5&&depth<65){
   for(int a=0;a<3;a++){
    F left=dim(cb.lo,a),w=dim(cb.hi,a)-left;
    if(w<1e-7f)continue;
    Bin bins[B];F f=B/w;
    for(int j=start;j<end;j++){
     auto &t=tris[j];
     int n=clamp(int((dim(t.ctr,a)-left)*f),0,B-1);
     bins[n].n++;bins[n].b.add(t.box);
    }
    Bound q;F area[B];int l=0;
    for(int j=0;j<B;j++){
     auto &b=bins[j];l+=b.n;q.add(b.b);
     area[j]=l*q.area();
    }
    q=Bound{};int r=0;
    for(int j=B-1;j>0;j--){
     auto &b=bins[j];r+=b.n;q.add(b.b);
     if(r==count||!r)continue;
     F cost=area[j-1]+r*q.area();
     if(cost<best){best=cost;loc=left+w*(float(j)/B);axis=a;}
    }
   }
  }
  if(axis!=-1){
   auto it=partition(tris.begin()+start,tris.begin()+end,[&](const Tri&t){return dim(t.ctr,axis)<loc;});
   int mid=int(it-tris.begin());
   if(mid>start&&mid<end){
    node.ax=axis;int idx=node.idx=bvh.size();bvh.resize(idx+2);
    build(idx,start,mid,depth+1);build(idx+1,mid,end,depth+1);return;
   }
  }
  node.n=count;node.idx=start;
 }
 void init(){
  bvh.reserve(2*tris.size()+1);bvh.emplace_back();build(0,0,tris.size());
  for(auto &t:tris)prims.push_back({t.a,t.b-t.a,t.c-t.a,t.mask,t.light});
  tris.clear();tris.shrink_to_fit();
 }
 inline Hit cast(A p,A d,uint mask,F maxDist)const{
  Hit h{maxDist,0};
  Ray r{p,d,V{1,1,1}/d};
  int stack[74],n=0,idx=0;
  while(true){
   const auto &q=bvh[idx];
   if((q.mask&mask)&&inside(q.b,r,h.dist)){
    if(q.ax>=0){
     bool rev=dim(d,q.ax)<0;
     idx=q.idx+int(rev);stack[n++]=q.idx+int(!rev);continue;
    }
    for(int k=0;k<q.n;k++){
     const auto&t=prims[q.idx+k];if((t.mask&mask))hit(t,r,h);
    }
   }
   if(!n)break;
   idx=stack[--n];
  }
  return h;
 }
};
struct Point{A p,n;uint mask,mat;};
struct Transport{
 F a=0,b=0,c=0,d=0;
 Transport operator*(F k)const{return {a*k,b*k,c*k,d*k};}
 void operator+=(Transport v){a+=v.a;b+=v.b;c+=v.c;d+=v.d;}
};
int main(int argc,char**argv){
 int samples=argc>=2?atoi(argv[1]):160,nth=argc>2?atoi(argv[2]):5;
 Clock timer;
 Tree world;
 vector<Point> pts;
 vector<array<uint,3>> tris;
 FILE*f=fopen("art/stage.bin","rb");if(!f)return 1;
 uint header[6];
 auto read=[&](void*p,size_t n){if(fread(p,n,1,f)!=1)throw runtime_error("incomplete geometry");};
 while(fread(header,24,1,f)){
  int start=pts.size();
  uint nv=header[0],nt=header[1],cast=header[2],recv=header[3],band=header[4],mat=header[5];
  vector<A> vs(nv),ns(nv);vector<uint> idx(nt*3);read(vs.data(),nv*12);read(ns.data(),nv*12);read(idx.data(),nt*12);
  for(uint i=0;i<nv;i++)pts.push_back({vs[i],ns[i].norm(),recv,mat});
  for(uint i=0;i<nt;i++){
   auto k=idx.data()+3*i;
   A a=vs[k[0]],b=vs[k[1]],c=vs[k[2]];
   if((b-a).cross(c-a).mag2()<2.e-16f)continue;
   if(cast){
    Bound box;box.add(a);box.add(b);box.add(c);
    world.tris.push_back({a,b,c,(a+b+c)/3.f,box,cast,band});
   }
   tris.push_back({start+k[0],start+k[1],start+k[2]});
  }
 }
 fclose(f);world.init();int N=pts.size();
 fprintf(stderr,"%d verts. %lu tris. %lu tree nodes. %.3fs\n",N,world.prims.size(),world.bvh.size(),timer.elapsed());
 vector<Transport> result(N);
 atomic<int> done{0};
 parallel((N+126)/127,nth,[&](int k){
  for(int j=k*127;j<min(N,(k+1)*127);j++){
   const auto &pt=pts[j];A z=pt.n;R rand(j+812);
   if(z.mag2()<.1f||pt.mat==5||pt.mat==2){result[j].a=1.f;continue;}
   A h=fabsf(z.y)<.79f?A{0,1,0}:A{1,0,0};
   A x=z.cross(h).norm(),y=z.cross(x);
   F size=pt.mask==8?4.f:pt.mask==4?.51f:pt.mask==3?.52f:1.f;
   F eps=.0029f*size,len=3.77f*size,phase=rand()*TAU;
   auto origin=pt.p+z*eps;
   Transport sum;
   for(int i=0;i<samples;i++){
    F u=(i+rand())/samples;
    F a=phase+2.3999632f*i;
    A d=(x*cosf(a)+y*sinf(a))*sqrtf(u)+z*sqrtf(1-u);
    auto v=world.cast(origin,d,pt.mask,len);
    F k=v.dist/size;
    F fall=1.f/(1.f+k*k*2.68f);
    F occult=v.dist>=len?0.f:fall*.682f+.318f*g(k/2.74f);
    sum.a+=1.f-occult;
    if(v.band==1)sum.b+=fall;
    else if(v.band==2)sum.c+=fall;
    else if(v.band==3)sum.d+=fall;
    else if(v.band==4)sum.b+=.098f*fall;
    else if(v.band==5)sum.b+=.051f*fall;
   }
   result[j]=sum*(1.f/samples);
  }
  if((++done)%321==0)fprintf(stderr,"[%d/%d] %.1fs\n",int(done)*127,N,timer.elapsed());
 });
 // Denoise connected surfaces. Edges across a crease do not share samples.
 for(int pass=0;pass<2;pass++){
  vector<Transport> copy=result;vector<F> total(N,1.f);
  for(auto t:tris){
   for(int j=0;j<3;j++){
    int a=t[j],b=t[(j+1)%3];F ds=(pts[a].p-pts[b].p).mag2();
    F wt=.217f*sat(pts[a].n.dot(pts[b].n))/(1.f+391.41f*ds);
    copy[a]+=result[b]*wt;copy[b]+=result[a]*wt;total[a]+=wt;total[b]+=wt;
   }
  }
  for(int i=0;i<N;i++)result[i]=copy[i]*(1.f/total[i]);
 }
 vector<u8> out;
 auto put=[&](F q,bool linear=false){out.push_back(int(sat(linear?q:sqrtf(max(0.f,q)))*255.f+.5f));};
 for(auto& q:result){put(q.a,true);put(q.b);put(q.c);put(q.d);}
 f=fopen("art/light.bin","wb");fwrite(out.data(),1,out.size(),f);fclose(f);
 fprintf(stderr,"Finished %d samples. %.2fs\n",samples,timer.elapsed());
}
