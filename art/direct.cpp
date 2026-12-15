/* Four-channel softbox visibility. A second material-independent shadow atlas 
 * resolves contact on the table, including book, saucer, watch chain and paper. */
#define main ambient_entry
#include "ambient.cpp"
#undef main
using namespace atmosphere;
struct Box{
 A p,dx,dy;
 Box(V src,F diameter):p(src){
  auto d=src.norm();
  dx=d.cross({0,1,0}).norm()*(diameter*.5f);
  dy=dx.cross(d);
 }
};
const Box skySet[]={
 {{8.f,5.31f,-10.f},5.33f},{{-9.f,4.f,-6.f},4.334f},
 {{-7,9.f,6.f},8.22f},{{-5,-8,5},7.6f}
};
const Box studioSet[]={
 {{11.f,7,-25.f},13.7f},{{-17.56f,7.241f,-8.53f},7.5f},
 {{-8.6f,6.f,15.f},9.32f},{{17,9,6},5.434f}
};
struct Exposure{
 A p,n;uint layer;
};
struct Worker{
 Tree tree;vector<Exposure> data;vector<array<uint,3>> triangles;
 void build(){
  FILE*f=fopen("art/stage.bin","rb");if(!f)throw runtime_error("Missing stage");
  uint m[6];
  auto read=[&](void*p,size_t n){if(fread(p,n,1,f)!=1)throw runtime_error("read");};
  while(fread(m,24,1,f)){
   uint start=data.size(),n=m[0],t=m[1],cast=m[2],recv=m[3],kind=m[5];
   vector<A> ps(n),ns(n);vector<uint> idx(t*3);
   read(ps.data(),n*12);read(ns.data(),n*12);read(idx.data(),t*12);
   for(uint i=0;i<n;i++)data.push_back({ps[i],ns[i].norm(),kind==5?0:recv});
   for(int i=0;i<t;i++){
    const auto k=&idx[3*i];auto a=ps[k[0]],b=ps[k[1]],c=ps[k[2]];
    if((b-a).cross(c-a).mag2()<1.e-16f)continue;
    if(cast){
     Bound box;box.add(a);box.add(b);box.add(c);
     tree.tris.push_back({a,b,c,(a+b+c)/3.f,box,cast,0});
    }
    triangles.push_back({start+k[0],start+k[1],start+k[2]});
   }
  }
  fclose(f);tree.init();
 }
 F visibility(Exposure &q,const Box&light,int count,R&r){
  if(!q.layer)return 1.f;
  A p=q.p+q.n*(q.layer==8?.012f:q.layer==1?.0031f:.00114f);
  float rot=TAU*r(),sum=0,total=.0001f;
  const A d=light.p-p;
  if(d.dot(q.n)<-light.dx.len()*.85f)return .1f;
  for(int j=0;j<count;j++){
   F radius=sqrtf((j+r())/count),a=j*2.399963f+rot;
   A v=d+(light.dx*cosf(a)+light.dy*sinf(a))*radius;
   F len=max(v.len(),.001f);
   v=v/len;
   F weight=max(.017f,q.n.dot(v));
   auto h=tree.cast(p,v,q.layer,len);
   total+=weight;
   sum+=weight*(h.dist>=len-.006f?1.f:.089f*ss(.0f,1.1f,h.dist));
  }
  return sum/total;
 }
 void points(int samples,int nth){
  Clock t;
  const int N=data.size();vector<array<float,4>> values(N);
  atomic<int> done{0};
  parallel((N+134)/135,nth,[&](int k){
   for(int j=k*135;j<min(N,(k+1)*135);j++){
    Exposure q=data[j];auto lights=q.layer==8?studioSet:skySet;R r(j+781);
    for(int n=0;n<4;n++)values[j][n]=visibility(q,lights[n],samples,r);
   }
   if(!(++done%404))fprintf(stderr,"[%d lights] %.2fs\n",int(done)*135,t.elapsed());
  });
  vector<float> total(N,1);auto dest=values;
  for(auto t:triangles){
   for(int j=0;j<3;j++){
    int a=t[j],b=t[(j+1)%3];F ds=(data[a].p-data[b].p).mag2();
    F k=.177f*sat(data[a].n.dot(data[b].n))/(1.f+244.f*ds);
    for(int l=0;l<4;l++){
     dest[a][l]+=values[b][l]*k;dest[b][l]+=values[a][l]*k;
    }
    total[a]+=k;total[b]+=k;
   }
  }
  vector<u8> out;
  for(int i=0;i<N;i++)for(F k:dest[i]){
   int v=clamp(int(63.f*k/total[i]+.5f),0,63);out.push_back((v*255+31)/63);
  }
  FILE*f=fopen("art/cast.bin","wb");fwrite(out.data(),1,out.size(),f);fclose(f);
  fprintf(stderr,"Point pass %.2fs\n",t.elapsed());
 }
 void ground(int size,int n,int nth){
  Clock t;Image sh(size,size);
  parallel(size,nth,[&](int j){
   R s(j+4324);F z=((j+.5f)/size-.5f)*88.f+2;
   for(int i=0;i<size;i++){
    F x=((i+.5f)/size-.5f)*88.f;
    Exposure p{{x,-7.498f,z},{0,1,0},8};
    F ao=0,phase=s()*TAU;
    for(int k=0;k<n;k++){
     F u=(k+s())/n,angle=2.39996f*k+phase;
     auto h=tree.cast(p.p,{cosf(angle)*sqrtf(u),sqrtf(1.f-u),sinf(angle)*sqrtf(u)},8,19.f);
     ao+=1.f-expf(-.155f*h.dist)*.968f;
    }
    F window=visibility(p,studioSet[0],n,s),fill=visibility(p,studioSet[2],n/2,s);
    sh.put(i,j,{ao/n,window,fill});
   }
   if(j%170==0)fprintf(stderr,"[%d/%d bench] %.1fs\n",j,size,t.elapsed());
  });
  sh.save("art/deskAO.png");fprintf(stderr,"Desk pass %.2fs\n",t.elapsed());
 }
};
int main(int argc,char**argv){
 Worker w;w.build();
 w.points(argc>1?atoi(argv[1]):64,5);
 w.ground(1280,104,5);return 0;
}
