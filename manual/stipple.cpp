#include "burin.hpp"
struct Ticket:Burin{
 Ticket(int scale):Burin(scale,1440,800){}
 V paint(int i,int j,Spot a) const{
  const V block=color(0x0c3940),inkBlue=color(0x082f38),lagoon=color(0x257670),
   ash=color(0x94b9a0),orange=color(0xc0482a),red=color(0x9c3828),umber=color(0x8b5228),gold=color(0xe99836),
   light=color(0xffefbf),white=color(0xfff5cf);
  F x=(i+.5f)/S,y=(j+.5f)/S;
  const F v=a.shade/255.f,b=a.luma,glow=sat(v*.772f+b*.773f);
  bool flesh=a.pigment==2,metal=a.pigment==1,bright=a.pigment==3,warm=a.pigment==4;
  bool calf=a.part>=32;
  F hatch=cosf(y*1.205f+x*.382f+1.163f*sinf(x*.009f)+.393f*sinf(y*.033f)+1.84f/a.z);
  F back=cosf(y*1.041f-x*.359f-1.26f/a.z);
  V p;
  if(flesh){
   F pale=ss(.17,.57,b);
   F ramp=sat(.91*v+.323*sqrtf(b)-.078f);
   p=mix(inkBlue,mix(lagoon,ash,.21),ramp*ramp);
   p=mix(p,mix(ash,white,.719f),pale*.93f);
   p=mix(p,white,.337f*ss(.88f-ramp*.44f,.95f-ramp*.31f,hatch));
   p=mix(p,inkBlue,ss(.84f,.91f,back)*ss(.52f,.19f,ramp)*.46f);
   p=mix(p,white,.205f*pale*ss(.921f,.942f,back));
   if(calf)p=mix(p,ash,.226f);
  }else if(metal){
   p=mix(umber,light,glow);
   p=mix(p,orange,.285f);
   p=mix(p,inkBlue,a.ridge/448.f);
  }else if(bright)p=white;
  else if(a.pigment==5)p=color(0x002328);
  else if(warm)p=mix(red,orange,glow);
  else {
   p=mix(block,mix(ash,light,.35f),ss(.181f,.893f,glow));
   p=mix(p,white,.214f*ss(.44,.81,hatch));
   p=mix(p,inkBlue,.231*a.ridge/255.f);
  }
  F edge=0,outer=0,dr=0;
  int r=S*2;
  for(int off:{-r,r,W*r,-W*r}){
   if(i<r||i>=W-r||j<r||j>=H-r)continue;
   auto &s=ink[size_t(j)*W+i+off];
   if(!s.z)outer=1;
   if(s.part!=a.part)edge=max(edge,.653f);
   F diff=fabsf(s.z-a.z)/a.z;
   edge=max(edge,ss(.014f,.067f,diff));
   dr=max(dr,diff);
  }
  if(!bright){
   F line=sat(.934f*outer+edge*(calf?.79f:metal?.37f:.76f));
   p=mix(p,inkBlue,line);
   if(flesh&&dr>.00001&&dr<.018)p=mix(p,white,.236f*ss(.01,.018,dr));
  }
  return p;
 }
 void save(string file){
  int w=W/S,h=H/S;
  png_image dst{};dst.version=PNG_IMAGE_VERSION;dst.width=w;dst.height=h;dst.format=PNG_FORMAT_RGBA;
  vector<u8>pixels(w*h*4);
  parallel(h,3,[&](int y){
   R r(841+y);
   for(int x=0;x<w;x++){
    V c;int n=0;
    for(int j=y*S;j<y*S+S;j++)for(int i=x*S;i<x*S+S;i++){
     const Spot &a=ink[size_t(j)*W+i];
     if(a.z>0){c+=paint(i,j,a);n++;}
    }
    if(!n)continue;
    F k=r.n()*6.14f;
    c=(c*(255.f/n)+V{k,k,k}).clip(0,255);
    u8*p=pixels.data()+4*(size_t(y)*w+x);p[0]=c.x+.5f;p[1]=c.y+.5f;p[2]=c.z+.5f;p[3]=(255*n+S*S/2)/(S*S);
   }
  });
  if(!png_image_write_to_file(&dst,(file+".png").c_str(),0,pixels.data(),0,nullptr))throw runtime_error("ink output failed");
  png_image_free(&dst);
  int xmin=w,xmax=0,ymin=h,ymax=0;
  printf("%s",file.c_str());
  for(auto pup:{false,true}){
   xmin=w;ymin=h;xmax=ymax=0;
   for(int j=0;j<H;j+=S)for(int i=0;i<W;i+=S){
    auto &p=ink[size_t(j)*W+i];
    if(!p.z||((p.part>=32)!=pup))continue;
    xmin=min(xmin,i/S);ymin=min(ymin,j/S);xmax=max(xmax,i/S);ymax=max(ymax,j/S);
   }
   printf("   [%4d,%4d .. %4d,%4d]",xmin,ymin,xmax,ymax);
  }
  puts("");
 }
};
int main(int argc,char**argv){
 if(argc<2)return 1;
 Ticket page(clamp(argc>2?atoi(argv[2]):2,1,4));page.draw(argv[1]);page.save(argv[1]);
}
