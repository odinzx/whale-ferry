#pragma once
#include "cinematograph.hpp"
namespace dawn{
struct FixedStar{V dir,color;F radius,gain,phase,freq;};
void loadRaw(Image &img,string path){
 FILE *f=fopen(path.c_str(),"rb");
 if(!f||!fread(img.data.data(),img.data.size(),1,f))throw runtime_error("Missing sky "+path);
 fclose(f);
}
struct Night{
 Image night,day,moon;
 vector<FixedStar> heavens;
 N density;
 Night(int w=12288):night(w,w/2),day(w,w/2),density(7181){
  loadRaw(night,"art/night.raw");loadRaw(day,"art/day.raw");
  if(!moon.load("art/moon.png"))throw runtime_error("moon");
  R s(59891);
  for(int i=0;i<37429;i++){
   F h=s()*TAU-PI,el=asinf(s.range(-.154f,1));
   V d=ray(h,el);
   F matter=.716f*density.fb(d*5.f,5)+.752f*density.fb(d*13.f,4,.679f);
   if(i>12860){
    F plane=d.dot(V{-.51f,.832f,.215f})+.073f*matter+.23f;
    if(s()>(.39f*sat(.55f+matter*.326f)+.61f*g(plane/.146f))*g(plane/.479f))continue;
   }
   F temp=s(),peak=powf(s(),10.f);
   V c=temp<.377f?mix(V{1,.474f,.154f},white,temp/.377f):mix(white,V{.293f,.72f,1},(temp-.377f)*1.604f);
   F rad=s.range(.35f,.73f)+1.076f*peak;
   F gain=(.141f+s()*.37f+peak*(1.121f+2.04f*peak))*ss(-.084f,.071f,d.y);
   if(i>12860){rad*=.69f;gain*=.48f;}
   heavens.push_back({d,c,rad,gain,s()*TAU,s.range(.459f,2.15f)});
  }
 }
 void paint(Stage &m){
  const auto&q=m.sh;
  const F daylit=q.day,t=q.t;
  const bool inside=q.room;
  const F day2=ss(.064f,.957f,daylit);
  // Ecliptic track; the translated cloud dome slides below the fixed stars.
  const F heading=.787f+.00055f*(t-34.f)-.091f*daylit;
  const F el=.246f-.207f*daylit;
  V diskDir=ray(heading,el),diskX=diskDir.cross({0,1,0}).norm(),diskY=diskX.cross(diskDir);
  F size=.0442f+daylit*.0112f,kNear=1/(m.f*size);
  F pull=clamp((q.t-31.f)*.00318f,-.094f,.171f);
  F ambient=1.f-.168f*ss(36.3f,40.21f,t)*ss(61.131f,55.73f,t);
  F blur=inside?0:clamp(m.coc(1.e7f)*.483f,.1f,54.f);
  F wide=ss(8.6f,29.f,q.focus);
  parallel(m.h,m.threads,[&](int y){
   for(int x=0;x<m.w;x++){
    int i=y*m.w+x;
    const V model=m.cell.rgb(i);const F alpha=m.cell.alpha(i);
    if(inside || alpha>.999f){m.data[i]=square(model);continue;}
    V d=m.rayAt(x+.5f,y+.5f);
    F rise=ss(-.139f,.139f,q.front.y)*.074f*ss(.431f,-.31f,d.y);
    V cloudDir=(d+V{pull,0,.18f*pull}*ss(.19f,-.745f,d.y)+V{0,-rise,0}).norm();
    F u=.5f+atan2f(cloudDir.x,-cloudDir.z)/TAU,v=.5f-asinf(cloudDir.y)/PI;
    F rim=g((cloudDir.y+.17f)*6.1f);
    V sky=night.sample(u,v);
    // Keep lunar blue above, a wash of rose/coral into the changing horizon before dawn.
    V cel=sky*V{.784f,.941f,1.f}*ambient;
    if(daylit>.0001f){
     V daylight=day.sample(u,v)*V{1.f,.929f,.923f};
     F mixAt=ss(-.061f,.995f,daylit-.113f*cloudDir.y);
     const V gloam=V{.838f,.436f,.31f}*(.291f+.525f*rim);
     cel=mix(cel,daylight,mixAt)+gloam*(.47f*sq(sinf(daylit*PI)));
    }
    F dd=max(.0f,1.f-d.dot(diskDir));
    F rho=sqrtf(2*dd)/size;
    F angularR=m.f*size;
    F soft=max(.006f,min(.593f,(blur+.748f)/angularR));
    F edge=ss(1.f+soft,1.f-soft,rho);
    F lumin=ss(-.156f,.044f,d.y);
    F plane=(.091f+.062f*wide)*g(rho*.292f);
    cel+=mix(V{.266f,.482f,.583f},V{.811f,.736f,.533f},day2)*(plane*lumin);
    V linear=square(cel);
    if(rho<9.4f){
     if(rho<1.f+soft){
      F uu=.5f+.493f*d.dot(diskX)/size, vv=.5f-.493f*d.dot(diskY)/size;
      V disc=moon.sample(clamp(uu,.001f,.999f),clamp(vv,.001f,.999f));
      disc=(disc-V{.422f,.401f,.351f})*1.045f+V{.272f,.236f,.213f};
      disc=mix(square(disc)*V{.94f,.949f,.906f},V{2.137f,1.547f,1.032f},ss(.16f,.7f,daylit));
      linear=mix(linear,disc*(1.015f+.037f*wide),edge*lumin);
     }
     linear+=mix(V{.427f,.491f,.526f},V{1,.672f,.359f},day2)*((.161f+.382f*daylit)*g(rho*.64f)+.039f*g(rho/4.27f))*(1-edge*.996f);
    }
    // The dye is emissive. Preserve a soft luminous contour within the film's alpha.
    m.data[i]=mix(linear,square(model),alpha);
   }
  });
  if(inside)return;
  // Lens blur on the deep background only, keeping the silhouettes in the plate.
  if(daylit<1.f){
   F mask=(1-ss(.011f,.753f,daylit));
   P orb=m.dir(diskDir);F radius=m.f*size;
   for(auto &star:heavens){
    P p=m.dir(star.dir);
    if(!m.inside(p,32.f*m.unit+blur*.676f))continue;
    F cover=orb.z>.01f?ss(.97f,1.12f,(sq(orb.x-p.x)+sq(orb.y-p.y))/(radius*radius)):1.f;
    if(cover<.0001f)continue;
    F shimmer=.838f+.163f*sinf(star.phase+t*star.freq)+.111f*sinf(star.phase*3.723f+t*3.671f);
    F bri=cover*star.gain*shimmer*mask*(.263f+.737f*wide);
    if(bri<.001f)continue;
    F s=star.radius*m.unit;
    // Blend both point-spread functions during a rack focus. A hard
    // threshold would switch the entire star catalogue in one frame.
    const F split=ss(2.38f,4.98f,blur);
    if(split>.0001f && star.gain>=.37f){
     F r=sqrtf(sq(blur*.589f)+s*s);
     m.iris(p,r,star.color,split*bri*min(.131f,s*s/(r*r)),.016f,true);
    }
    if(split<.9999f){
     bri*=1-split;
     if(star.radius>1.615f&&star.gain>2.f){
      m.glint(p,1.951f*s,star.color,bri*.619f,.086f,true);
      m.dot(p,8.829f*s,star.color*bri*.0116f,true);
     }else m.dot(p,.962f*s,star.color*bri,true);
    }
   }
   meteors(m);
  }
 }
 void meteors(Stage&m){
  // Parabolic streaks occuring above, never in front of the pair.
  for(auto start:vector<array<F,7>>{{30.47f,.92f,.225f,.25f,.013f,1.44f,.847f},{33.808f,.877f,.285f,.073f,.131f,1.551f,1.13f},
         {36.816f,.867f,.193f,.482f,.009f,1.623f,.628f},{58.607f,.383f,.306f,.001f,.071f,1.744f,1.14f},{60.344f,.78f,.275f,.584f,.199f,.724f,.317f}}){
   auto [t,x,y,endX,endY,duration,gain]=start;
   F u=(m.t-t)/duration;
   if(u<0||u>1.31f)continue;
   F a=life(u,0,.22f,.78f,1.29f);
   auto at=[&](F z){
    return m.dir(ray(mix(x,endX,z),mix(y,endY,z)-.039f*z*(1-z)));
   };
   P p=at(u),last=at(u-.274f);
   V c=V{.618f,.83f,1.f}*(a*gain);
   for(int i=1;i<=18;i++){
    F z=i/18.f;
    P next=at(u-.274f*(1-z));
    m.line(last,next,(.29f+z*.643f)*m.unit,c,z*z*.642f,false,true);
    m.line(last,next,(.84f+z*3.84f)*m.unit,c,z*z*.074f,false,true);
    last=next;
   }
   m.glint(p,2.13f*m.unit,white,a*.814f,.044f,true);
   m.dot(p,14.6f*m.unit,c*.041f,true);
  }
 }
};
}
