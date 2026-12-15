#include "burin.hpp"
struct Printer:Burin{
 using Burin::Burin;
 void print(string file,bool dark){
  const V stock=color(dark?0x0a2d41:0xebe2cb),base=color(dark?0x0f3950:0xc1bda9);
  const V deep=color(dark?0x041c28:0x6d8985),frost=color(dark?0x215772:0xfaf3da);
  const V bronze=color(dark?0xe9ba72:0x874325),indigo=color(dark?0x98d3da:0x173744);
  const V chalk=color(dark?0xf3d597:0x13353c);
  Image paper(W/S,H/S);
  int sample=max(1,int(roundf(.88f*S)));
  parallel(paper.h,3,[&](int y){
   R r(932+y);
   for(int x=0;x<paper.w;x++){
    V acc;
    for(int j=y*S;j<y*S+S;j++)for(int i=x*S;i<x*S+S;i++){
     auto&a=ink[size_t(j)*W+i];
     F shade=a.shade/255.f;
     V col;
     bool brass=a.pigment==1;
     if(a.z==0){
      F xc=abs((i+.5f)-W/2),yc=abs((j+.5f)-H/2);
      F radial=sat(1-sq(xc/(W*.608f))-sq(yc/(H*.961f)));
      auto grid=[&](F u,int s){
       const F d=abs(remainderf(u,s*S));
       return sat(.52f+S*.37f-d);
      };
      F small=max(grid(xc,24),grid(yc,24)),big=max(grid(xc,120),grid(yc,120)),zero=grid(xc,240)*grid(yc,240);
      col=stock*(.958f+.068f*radial);
      col=mix(col,indigo,sat(.045f*small+.074f*big+.26f*zero));
     }else{
      V contour=brass?bronze:indigo;
      col=mix(deep,frost,shade);
      col=mix(col,base,dark?.12f:.192f);
      F edge=a.ridge/255.f;
      col=mix(col,contour,edge*(dark?.83f:.886f));
      if(brass)col=mix(col,bronze,dark?.148f:.101f);
     }
     if(i>=sample&&i<W-sample&&j>=sample&&j<H-sample){
      F outline=0;
      for(int off:{sample,-sample,sample*W,-sample*W}){
       const auto&b=ink[size_t(j)*W+i+off];
       if(!a.z&&!b.z)continue;
       F diff=fabsf(a.z-b.z)/max(a.z,b.z);
       outline=max(outline,ss(.0035f,.052f,diff));
       if(a.part!=b.part)outline=max(outline,.559f);
      }
      col=mix(col,a.z?(brass?bronze:indigo):chalk,outline*(a.z?.87f:.73f));
     }
     acc+=col;
    }
    paper.put(x,y,acc/(F(S)*S),1.98f*r.n());
   }
  });
  if(!paper.save(file+(dark?"-blue.png":"-ink.png")))throw runtime_error("engraving not saved");
 }
};
int main(int argc,char**argv){
 if(argc<2)return 1;
 string file=argv[1];int n=argc>2?atoi(argv[2]):2;
 Printer press(clamp(n,1,4));press.draw(file);press.print(file,false);press.print(file,true);
}

