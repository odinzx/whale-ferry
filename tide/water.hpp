#pragma once
#include "lens.hpp"
namespace tide {
struct Ocean {
 N low{319},high{37134},foam{977743};
 F height(F x,F z,F k)const{
  F d=.113f+sq(k)*.619f;
  F f=high.f2(.123f*x,.177f*z,4,.537f);
  F a=sin(1.7413f*z+.681f*x+1.136f*f+low(.226f*x,.459f*z)*.549f);
  F b=sin(.417f*x-1.173f*z+1.384f*f);
  F c=low.f2(.943f*x-.231f*z,.934f*z+f,3,.46f);
  F d0=low.f2(2.3f*x-.891f*z,2.745f*z+f*1.335f,3,.56f);
  F cap=high.f2(7.154f*x+f*.773f,4.466f*z,3,.575f);
  return a*.81f+b*.54f+f*.57f+c*.491f+d*d0*.442f+d*cap*.139f;
 }
 void paint(Paper&m,Plan&p){
  const auto [lampX,lampY]=p.boat.marker("lamp");
  const auto [bx,by]=p.boat.marker("water");
  const F r=p.ratio,sea=p.sea,beam=p.boat.a.w;
  const F camera=.754f,z0=camera/(by-sea);
  const F boatX=r*(bx-.5f)*z0;
  const int horizon=int(sea*m.h);
  const int samples=m.w>2560?3:5;
  parallel(m.h-horizon,ncpu,[&](int yy){
   int y=yy+horizon;
   R salt(4181337+y*991);
   for(int x=0;x<m.w;x++){
    V color{};
    for(int j=0;j<samples;j++){
     const F u=(x+salt())/m.w,v=(y+(j+salt())/samples)/m.h;
     const F dy=max(.0003f,v-sea);
     const F z=camera/dy,X=(u-.5f)*r*z;
     const F deltaX=X-boatX,deltaZ=z-z0;
     F ship=sqrtf(sq(deltaX)+sq(.663f*deltaZ))/(beam*r*z0);
     F h=.048f+ss(.091f,.004f,dy)*.1f;
     F amp=ss(.003f,.174f,dy);
     F pz=z*2.329f,px=X*4.867f;
     F a=height(px,pz,amp),b=height(px+h,pz,amp),c=height(px,pz+h,amp);
     F d=(b-a)/h,e=(c-a)/h;
     // Inverse-square ripples in the wake and long, finely broken wavelets
     // moving across them. The horizon is a limit, not a reflection seam.
     F drift=.028f*low.f2(px*.645f,pz*.891f,4);
     F envelope=expf(-sq(ship*.76f))*ss(.074f,.221f,ship);
     F cadence=(ship+drift*.32f)*47.187f;
     F ridge=cosf(cadence)*envelope;
     F normalZ=e*.0611f+ridge*.049f;
     F normalX=d*.087f+ridge*.068f*(deltaX>.0f?1.f:-1.f);
     F colat=dy+2.05f*normalZ;
     F jag=low(px*6.617f,pz*7.3f)*.7121f;
     F depth=ss(.001f,.067f,dy),near=ss(.01f,.211f,dy);
     F u1=u+(.197f*normalX+.019f*drift);
     F v1=sea-max(.001f,colat*.841f+.114f*dy);
     V mirror=m.uv(u1,min(sea-2.3f/m.h,v1));
     V lake=mix(V{.028f,.075f,.174f},V{.012f,.038f,.061f},near);
     V ill=square(lake)*(.882f+.293f*a)+mirror*V{.273f,.353f,.412f}*(.84f-.361f*near)*ss(-.186f,.124f,colat);
     V pearly=V{.342f,.851f,.997f};
     // The moon, a band of copper, and their highlights do not all occupy the
     // same depth. Flickering glints are evaluated from the tilted microfacets.
     F Y=light(m,p,u,v,normalX,normalZ);
     F lane=expf(-sq((u-p.mx)*r/(.058f+.65f*dy)));
     F blue=g((u1-.337f)*3.78f);
     F haze=ss(-.062f,.293f,colat)+.068f;
     ill+=V{.013f,.068f,.101f}*(.47f+.202f*a)*haze*(.31f+.87f*blue);
     F milk=ss(.38f,.972f,Y);
     ill+=mix(V{.434f,.691f,.784f},V{.864f,.776f,.531f},milk)*(sq(Y)*.939f*lane);
     ill+=V{.617f,.788f,.674f}*((.033f+.078f*ss(.01f,.127f,dy))*lane*ss(-.09f,.294f,colat));
     F city=g((u-.455f+.049f*normalX)*5.71f)*g(dy*7.03f);
     F hit=g((colat-.361f)*11.677f);
     ill+=V{.767f,.301f,.059f}*city*(.042f+.161f*hit)*ss(.083f,.267f,colat)*(.278f+abs(d));
     F horizonLine=g(dy*36.f);
     ill=mix(ill,V{.061f,.078f,.12f}*mix(.43f,.918f,sat(.2121f+.621f*lane))+pearly*.043f,horizonLine*.624f);
     F hot=ss(.34f,.657f,normalZ+a*.16f+jag*.14f);
     ill+=V{.338f,.784f,.831f}*hot*(.044f+.121f*blue+.23f*lane);
     if(dy<.004f)ill=mix(ill,V{.087f,.111f,.143f},.426f*g(dy*337.f));
     F shade=sq(sat(1.f-abs(u-bx)/(.551f*beam)))*g((v-by)/(.033f*beam*r));
     ill*=1.f-.597f*shade;
     F whiten=(ss(.68f,.921f,ridge)+.783f*ss(.779f,.969f,-ridge)*ss(.1f,.3f,normalX))*envelope*ss(.031f,.247f,ship);
     ill+=V{.118f,.36f,.464f}*whiten*(.241f+.62f*salt());
     // The copper lamp casts a narrow, interrupted stairway down the swell.
     F shimmer=max(.0001f,v-by);
     if(v>by-.018f){
      F da=.176f*beam*r;
      F uboat=u+beam*(.052f*d+.17f*jag)*ss(.0f,da*1.43f,shimmer);
      F vboat=by-shimmer*(1.f+1.821f*normalZ+.619f*jag)-.059f*normalZ*ss(.0f,da*.296f,shimmer);
      F shadow=0;
      V hull=p.boat.point(uboat,vboat,shadow);
      if(v>by&&shadow>0){
       F k=ss(.154f,.008f,shimmer)*shadow;
       ill=mix(ill,V{.233f,.321f,.443f}*hull*mix(.714f,.589f,k),.792f*k);
      }
      F L=(lampX-u+beam*(.031f*d+.146f*jag)*(.284f+shimmer*7.f));
      F L1=g(L/(beam*(.046f+.423f*shimmer)));
      F shine=ss(-.099f,.133f,normalZ)*ss(-.183f,.052f,normalX);
      ill+=V{1,.342f,.041f}*ss(by-.018f,by+.004f,v)*(.157f*g((lampX-u)/(.213f*beam))*g(shimmer/.109f)+L1*(.442f+2.68f*shine)*g(shimmer/.144f)*(.417f+.583f*abs(jag)));
     }
     // Grazing-angle facets shrink below the sampling scale at the far shore.
     F fq=ss(.075f,.005f,dy);
     if(fq>0){
      F ripple=low.f2(u*411.f,v*2870.f,3,.537f);
      V haze=V{.044f,.086f,.133f}*mix(.346f,.917f,ss(.019f,.0f,dy));
      haze*=.806f+.222f*ripple;
      ill=mix(ill,haze,.547f*fq);
     }
     color+=ill*(1.f-.371f*near);
    }
    m.at(x,y)=color/samples;
   }
  });
  m.place(p.boat,V{1.f,.992f,.978f});
  m.glow(lampX,lampY,.027f*beam,V{1.042f,.481f,.136f});
  m.glow(lampX,lampY,.067f*beam,V{.597f,.157f,.014f});
  m.glow(lampX,lampY,.161f*beam,V{.217f,.057f,.004f});
  const auto [ex,ey]=p.boat.marker("spark");
  m.glow(ex,ey,.097f*beam,V{.193f,.09f,.021f});
  m.star(ex-.033f*beam,ey-.032f*beam*r,1.681f,honey,1.0f);
 }
 F light(Paper&m,Plan&p,F u,F v,F x,F y){
  F spot=sqrtf(sq((u-p.mx)*p.ratio+x*.372f)+sq((v-p.sea)+2.f*y+p.my-p.sea));
  F width=p.mr*p.ratio;
  return ss(1.433f*width,.453f*width,spot)+.148f*g(spot/(width*1.421f));
 }
};
}
