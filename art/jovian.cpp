// A second, much more distant sea.
// Azimuthal advection on a sphere, with nested, sheared vortices.
// The map is albedo, not a camera-facing disc. Light falls in the show.
#include "ink.hpp"
using namespace atmosphere;
const V vanilla=color(0xffebbf),white={1,1,1};
const V co(F h,F e){return {sinf(h)*cosf(e),sinf(e),cosf(h)*cosf(e)};}
struct Air{
 N wind,cloud,vapor;
 struct Oval{F h,e,r,w,q,sign;};
 vector<Oval> storms;
 Air():wind(17991),cloud(82071),vapor(2024){
  storms={{-.363f,-.284f,.186f,.49f,3.81f,-1},{.698f,.536f,.089f,.53f,3.52f,1},{.22f,-.561f,.052f,.79f,3.64f,-1},
          {-1.279f,.361f,.089f,.619f,2.9f,1},{1.861f,.27f,.173f,.53f,5.71f,1},{-2.33f,-.572f,.166f,.446f,3.67f,-1}};
  R r(9665);
  for(int i=0;i<97;i++){
   F h=r.range(-PI,PI),e=r.range(-1.33,1.33),w=r.range(.017,.0731);
   if(sq((h+.36f)/.217f)+sq((e+.283f)/.116f)<1.f)continue;
   storms.push_back({h,e,w/max(.52f,cosf(e)),r.range(.41f,.811f)*cosf(e),r.range(1.74f,4.3f),r()<.5f?1.f:-1.f});
  }
 }
 V paint(F h,F e){
  const F lat=e;F wh=0,wall=0,rd=0;
  V pos=co(h,e);
  // A small ripple to keep the boundaries of the great storms fluid.
  F shift=(wind.fb(pos*46.f,6,.568f)+.46f*cloud.fb(pos*118.f,4))*.00301f;
  F j=0;
  for(const Oval& o:storms){
   if(abs(e-o.e)>o.w*o.r*1.43f+.02f){++j;continue;}
   F a=h-o.h;if(a>PI)a-=TAU;if(a< -PI)a+=TAU;
   if(abs(a)>o.r*1.59f+.012f){++j;continue;}
   F x=(a+shift*.45f)/o.r,y=(e-o.e+shift*.476f)/(o.r*o.w);
   F d=sqrtf(x*x+y*y);
   if(d<1.533f){
    F s=o.q*o.sign*ss(1.135f,.09f,d)*(1+.132f*wind(pos*29.f));
    h+=o.r*(x*(cosf(s)-1.f)-y*sinf(s));
    e+=o.r*o.w*(x*sinf(s)+y*(cosf(s)-1.f));
    wh+=g(d/.652f)*.121f+g((d-.745f)/.113f)*(.169f+.087f*wind(pos*3.712f));
    wall+=g((d-.951f)/.093f)*(.116f+.047f*cloud(pos*11.5f));
    if(j==0||j==4)rd+=ss(.932f,.475f,d);
   }
   ++j;
  }
  F jet=.081f*sinf(e*19.915f)+.0907f*sinf(e*9.03f+2.3f)+.032f*sinf(e*63.f)+.0083f*sinf(e*178.f);
  F fineJet=.014f*cloud(216.f*e,62.f)+.0086f*cloud(603.f*e,9.f);
  V v=co(h-jet,e);
  F roll=wind.fb(v*12.4f,5,.623f),eddy=cloud.fb(v*16.2f,6,.582f);
  F a=h+.073f*eddy,b=e+.01487f*roll;
  for(int k=0;k<4;k++){
   F s=float(1<<k);
   V ray=co(a-jet*.43f+fineJet*.25f,b)*s*18.2f;
   F east=wind(ray),north=cloud(ray);
   a+=east*.027f/s;
   b+=(north*.013f+.0051f*east)/s;
  }
  V p=co(a-1.361f*jet,b);
  p.y*=3.39f;
  F veil=cloud.fb(p*5.83f,9,.596f),fine=vapor.fb(p*45.f,6,.637f);
  F z=b+.0014f*veil+.0011f*fine;
  F bands=.419f*vapor(15.6f*z,2.46f)+.29f*wind(32.f*z,19.88f)+.261f*cloud(95.f*z,99.54f)+.16f*cloud(325.f*z,381.f);
  F strip=.087f*wind(537.f*z,114.f)+.052f*vapor(1122.f*z,122.f)+.031f*cloud(4161.f*z,92.f);
  F tropic=.418f*g((z-.193f)/.072f)+.281f*g((z+.239f)/.098f)-.176f*g(z/.074f)+.14f*g((z+.594f)/.106f);
  F body=.711f-.197f*ss(.39f,1.23f,abs(lat))-.372f*tropic+.386f*bands+strip+.072f*veil+.047f*fine+wh*.665f-wall;
  V c=mix(color(0x394959),color(0xa88068),ss(.143f,.558f,body));
  c=mix(c,color(0xe7cfb0),ss(.498f,.837f,body));
  c=mix(c,color(0xfeecca),ss(.812f,1.03f,body));
  c=mix(c,color(0xada48e),.437f*ss(.5f,1.21f,abs(lat)));
  c=mix(c,color(0x586e81),.583f*ss(.769f,1.44f,abs(lat)));
  c=mix(c,color(0xcc6841),sat(.353f*tropic+.031f*eddy+.781f*rd));
  return c*clamp(.682f+.432f*body+.083f*fine+.037f*roll,.37f,1.16f);
 }
 V ether(F h,F e){
  // An inclined strip of galactic cirrus, computed in a fixed inertial frame.
  V p=co(h,e);
  F shift=.061f*wind.fb(p*V{8.3f,4.28f,5.7f},7,.581f);
  F plane=p.dot(V{-.312f,.927f,.208f})+shift+.154f;
  F curl=vapor.fb(p*9.728f+V{0,shift*14,0},7,.654f);
  F tuft=cloud.fb(p*V{19.f,29.f,23.f}+V{.393f,.596f,.199f}*curl,8,.653f);
  F veil=wind.fb(p*36.2f+V{.96f,-.73f,.437f}*tuft,7,.578f);
  F faint=cloud.fb(p*101.f,5,.649f);
  F mass=sat(.49f+.239f*curl+.124f*veil+.153f*tuft+.071f*faint);
  F dust=ss(.134f,1.62f,tuft+faint*.273f+veil*.44f);
  F tint=sat(.56f+.48f*sinf(3*h+2.f)+.28f*curl+.08f*veil);
  V irr=mix(color(0xc36f3c),color(0x667fbc),tint);
  F pop=.67f+.91f*g((h+.51f)/.296f)+.112f*curl;
  V col=color(0x020407)+color(0x0a1728)*(.24f+.641f*mass+.453f*g(plane/.631f));
  col+=color(0x254b6a)*(g(plane/.393f)*(.217f+.152f*curl)*pop);
  col+=irr*pop*(.097f*g(plane/.321f)+(.109f+.298f*mass*mass)*g(plane/.083f)+.171f*g(plane/.169f)*mass);
  col+=mix(color(0x244254),color(0x595f7a),tint)*(.179f*mass*sat(.77f+tuft*.461f)*g(plane/.638f));
  col*=1-.581f*dust*g(plane/.192f);
  return col;
 }
};
F depth(const N& n,F r){
 F d=.129f*g((r-1.338f)/.145f)+.17f*ss(1.444f,1.476f,r)*ss(1.739f,1.7f,r);
 d+=1.273f*ss(1.713f,1.732f,r)*ss(2.267f,2.254f,r);
 d+=.646f*ss(2.335f,2.347f,r)*ss(2.762f,2.731f,r);
 d+=.064f*g((r-2.843f)/.157f)+.051f*g((r-1.227f)/.161f);
 d*=.979f+.263f*n(r*27,713)+.231f*n(r*71,901)+.221f*n(r*266,918)+.126f*sinf(r*729.57f)+.111f*n(r*852,125)+.064f*sinf(r*1307.3f);
 d*=1-.794f*g((r-1.903f)/.017f)-.86f*g((r-2.637f)/.026f)-.655f*g((r-2.133f)/.013f)-.666f*g((r-2.53f)/.0051f);
 for(F band:{1.32f,1.49f,1.615f,1.749f,1.814f,1.919f,2.007f,2.189f,2.248f,2.324f,2.355f,2.524f,2.739f,2.787f,2.901f,2.92f,3.127f}){
  d+=(band==1.32f||band==1.749f||band==2.787f?.885f:.313f)*g((r-band)/.00415f);
 }
 return d;
}
int main(int argc,char**argv){
 string flags=argc>1?argv[1]:"gsr";int n=argc>2?atoi(argv[2]):3072;
 Air air;Clock ct;
 for(char opt:flags){
  bool gas=opt=='g',ring=opt=='r';
  int w=ring?4096:n,h=ring?8:n/2;
  Image img(w,h);
  parallel(h,6,[&](int y){
   R r(12031+y);F e=(.5f-(y+.5f)/h)*PI;
   for(int x=0;x<w;x++){
    F u=(x+.5f)/w,lon=(u-.5f)*TAU;
    V out;
    if(ring){
     F radius=1+2.35f*u,thick=depth(air.cloud,radius);
     F opacity=ss(.0f,.103f,thick);
     F tone=.527f+.143f*air.wind(radius*8.2f,5)+.113f*sinf(radius*13.43f)+.138f*air.cloud(radius*38,108);
     F brightness=clamp(.747f+.149f*air.vapor(radius*49,9)+.128f*air.vapor(radius*271,4)+.134f*g((radius-2.13f)/.092f),.287f,1.f);
     out={sat(thick*.491f),tone*opacity,brightness*opacity};
    }else out=gas?air.paint(lon,e):air.ether(lon,e);
    img.put(x,y,out,ring?0.f:r.n()*(gas?3.4f:.971f));
   }
  });
  string fname=gas?"jove":ring?"cassini":"ether";
  if(!img.save("art/"+fname+".png"))return 1;
  fprintf(stderr,"%s %d x %d %.2fs\n",fname.c_str(),w,h,ct.elapsed());
 }
}
