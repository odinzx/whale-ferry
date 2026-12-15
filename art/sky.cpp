#include "ink.hpp"
using namespace atmosphere;
static const N tex(1661),fog(45);
static const V sun=ray(.674f,.137f);
constexpr F LIGHT=.675f;
const F BOOST=1.0f;
struct C{V night,day;};
C mix(C a,C b,F t){return {mix(a.night,b.night,t),mix(a.day,b.day,t)};}
struct Sky{
 int quality=0,threads=6;
 F elevation=0;F focal=0;
 // Shell of water, upper altitude mist and a broken sea of sunlit rain clouds.
 inline F form(V p,int fine)const{
  F h=p.y+.0016f*(sq(p.x)+sq(p.z));
  if(h>5.7f||h< -23.f)return -1.7f;
  const F floorVol=(h< -8.f? -14.94f-h+tex.f2(p.x*.442f,p.z*.442f,5)*2.22f+fog.fb(p*1.871f,5)*.712f:-5.f);
  if(h< -12.27f)return floorVol;
  F x=p.x*.08f,z=p.z*.08f;
  F wind=tex(x*.53f-34,z*.53f+9);
  F scud=tex(x*1.563f+1.777f,z*1.563f);
  F towers=ss(-.37f,.52f,wind*.86f+.53f*scud);
  F center=-6.414f+3.f*towers+scud*.46f;
  F height=(3.07f+4.4f*towers)*(.83f+.17f*scud);
  F cap=height*.69f+center-h;
  F floor=h-center+2.67f;
  if(cap< -4.f||floor< -2.f)return max(floorVol,min(cap,floor));
  V base=V{x*1.95f+.442f,1.116f+h*.209f,z*1.95f};
  F t=tex(base);
  F vol=min(cap,floor)+2.1f*t+.82f*scud;
  if(vol< -2.08f)return max(floorVol,vol);
  V dome=V{x*5.21f+.5f*t,h*.562f+4.15f,z*5.21f-.6f*t};
  F m=tex.fb(dome,fine,.53f);
  vol+=1.26f*m-.477f;
  if(fine>=5)vol+=.319f*tex.fb(base*16.6f,4,.518f);
  const F gap=1-ss(5.8f,17.2f,sqrtf(p.mag2()));
  return max(floorVol,vol-7.3f*gap-1.51f);
 }
 inline F shade(V p,F v)const{
  F d=.069f,tau=0;
  for(int i=0;i<(quality==0?7:12);i++){
   F s=d*.534f+.083f;
   tau+=sat(form(p+sun*d,i<2?4:2)*1.018f)*s;d+=s;
   if(tau>4.61f)break;
  }
  return expf(-tau*1.24f);
 }
 C cloudRay(V d,C above,R& rnd)const{
  if(d.y>.3f)return above;
  F cosS=sat(d.dot(sun)),fwd=powf(cosS,14),aureole=powf(cosS,101);
  F t=1.44f+.12f*rnd(),trans=1.f;
  F maxdist=d.y>0?min(71.f,5.72f/d.y):min(89.f,23.f/(-d.y));
  if(d.y<-.43f)t=1.33f/(-d.y);
  V night{},day{};
  for(int k=0;k<(quality==0?144:300)&&t<maxdist&&trans>.009f;k++){
   V p=d*t;
   F h=p.y+.0016f*(sq(p.x)+sq(p.z));
   if(h>6.2f&&d.y>-.1f)break;
   F vol=form(p,quality==0?5:7);
   F dt=max(.051f,(.078f+.0034f*t)*(quality?.68f:1.32f));
   if(vol<-.04f){t+=max(dt,min(1.41f,-vol*.27f));continue;}
   F den=sat(vol*.945f+.037f);
   F lin=shade(p,vol);
   F side=ss(.01f,1.52f,vol);
   F edge=ss(.66f,-.03f,vol);
   F amb=ss(-13.1f,2.64f,h+.47f*vol);
   F bounced=mix(.04f,.62f,amb)+.14f*edge;
   F c=lin*(.69f+.37f*bounced);
   F f=lin*(.773f+fwd*.53f+aureole*.693f);
   F sky=amb*.74f+edge*.07f;
   V ncol=mix(color(0x020719),color(0x174262),bounced)
        +color(0x4789af)*(f*.692f)+color(0xffcc7a)*((.25f*fwd+.66f*aureole)*lin)+color(0x67bfd9)*(edge*lin*.215f);
   V dcol=mix(color(0x272542),color(0xa8665b),bounced)
        +V{.72f,.458f,.309f}*(f*1.165f)+V{.102f,.128f,.164f}*(edge*lin)+V{.13f,.044f,.012f}*amb;
   F haze=ss(13.f,74.f,t)*.79f;
   if(h< -9.7f)haze*=.41f;
   if(h< -9.7f){
    F trough=sat((p.y+17.f)*.109f);
    ncol+=V{.017f,.067f,.092f}*trough;
    dcol+=V{.292f,.185f,.148f}*trough;
   }
   ncol=mix(ncol,above.night,haze);
   dcol=mix(dcol,above.day,haze*.85f);
   F a=trans*(1-expf(-dt*den*2.33f));
   night+=ncol*a;day+=dcol*a;trans-=a;t+=dt;
  }
  return {night+above.night*trans,day+above.day*trans};
 }
 C sky(V d)const{
  F y=d.y,ht=max(y,-.135f),b=sat((ht+.138f)/.653f);
  F angle=acosf(clamp(d.dot(sun),-1.f,1.f)),east=g(angle/.91f),glow=g(angle/.36f),rim=g((ht+.133f)/.065f);
  F change=ss(-.136f,.25f,ht),grad=ss(.04f,.68f,ht);
  V n=mix(color(0x183751),color(0x020b1e),change);
  n=mix(n,color(0x010516),grad*.96f);
  n+=V{.035f,.102f,.145f}*(.7f*east+.445f*glow)*g((y+.038f)/.344f)+V{.283f,.132f,.070f}*rim;
  const F gassy=tex.fb(d*4.6f+V{5.72f,-3.3f,33},6,.57f);
  F dust=tex.fb(d*14.f+V{7.1f,1.8f,-12.421f}+V{.22f,.788f,-.29f}*gassy,7,.6f);
  F plane=d.dot(V{-.51f,.832f,.215f})+.027f*dust+.081f*gassy+.23f;
  F matter=.44f*g(plane/.138f)+.56f*g(plane/.357f);
  F milky=powf(sat(.51f+.233f*gassy+.18f*dust),1.97f)*matter;
  F k=ss(-.164f,.085f,y);
  n+=mix(V{.115f,.233f,.26f},V{.326f,.195f,.115f},sat(.39f+.38f*dust))*(milky*k);
  n+=V{.03f,.051f,.063f}*((.57f+.43f*gassy)*k);
  // Dawn under a veil of dispersed cirrus.
  V day=mix(color(0xffb17d),color(0x689db0),ss(-.133f,.29f,ht));
  day=mix(day,color(0x122f4d),ss(.108f,.83f,ht));
  day+=V{.09f,.093f,.104f}*(g((ht+.029f)/.143f)+east*.7f);
  day=mix(day,color(0xffbd7a),sat(.082f*east+.53f*glow+.45f*g(angle/.133f)));
  day+=V{.122f,.132f,.138f}*g(angle/.142f);
  const V v=V{d.x*9.8f,d.y*57.f,d.z*12.f}+V{0,1.86f*gassy,.23f*gassy};
  F cirrus=powf(sat((tex.fb(v,6)+.461f*gassy-.08f)*.78f),1.54f)*ss(-.163f,.094f,y);
  day=mix(day,V{1,.797f,.636f},cirrus*.368f);
  n+=V{.045f,.066f,.087f}*(cirrus*(.51f+east));
  F sea=ss(-.079f,-.33f,y);
  day=mix(day,color(0x5e5366),.63f*sea);
  n=mix(n,color(0x081831),.66f*sea);
  return {n,day};
 }
 C render(V d,R& r)const{
  C base=sky(d),c=cloudRay(d,base,r);
  const F y=d.y;
  F az=atan2f(d.x,-d.z),el=asinf(y);
  F t=acosf(clamp(d.dot(sun),-1.f,1.f));
  F sunclamp=ss(-.13f,.165f,y);
  c.night+=V{.183f,.162f,.127f}*(g(t/.164f)+.31f*g(t/.34f))*sunclamp;
  c.day+=V{.104f,.133f,.193f}*g(t/.09f);
  F horizon=ss(-.175f,.12f,y);
  F light=sat(1.1f-.7f*ss(.06f,.31f,y));
  c.night=c.night*V{.71f,.784f,.926f};
  c.night+=V{.072f,.061f,.068f}*g((y+.125f)/.126f)*g((az-.288f)/.635f);
  return c;
 }
 void draw(int w,int h,string path,F fov=TAU,F heading=.44f,F el=-.08f)const{
  Image night(w,h),day(w,h);Clock timer;
  V front=ray(heading,el),right=front.cross({0,1,0}).norm(),up=right.cross(front);
  vector<int>rows(h);for(int i=0;i<h;i++)rows[i]=i;
  shuffle(rows.begin(),rows.end(),mt19937(21));
  atomic<int>done(0);
  parallel(h,threads,[&](int j){
   int y=rows[j];
   for(int x=0;x<w;x++){
    R r(x+y*w+551);
    float u=(F(x)+.5f)/w-.5f,v=.5f-(F(y)+.5f)/h;
    V d=fov==TAU?ray(TAU*u,PI*v):(front+(right*u+up*(v*h/w))*(2*tanf(fov/2))).norm();
    C c=render(d,r);
    F noise=r.n()*(quality?.96f:1.6f);
    night.put(x,y,c.night,noise);day.put(x,y,c.day,noise);
   }
   int k=++done;
   if(k%(h/10)==0){printf("sky %d/%d %.1fs\n",k,h,timer.elapsed());fflush(stdout);}
  });
  night.save(path+"-night.png");day.save(path+"-day.png");
  printf("finished %.2fs\n",timer.elapsed());
 }
};
int main(int argc,char**argv){
 Sky s;int w=argc>1?atoi(argv[1]):1120;string file=argc>2?argv[2]:"proof/look";
 s.quality=argc>3?atoi(argv[3]):0;
 if(argc>4&&atof(argv[4])==0)s.draw(w,w/2,file);
 else s.draw(w,int(w*.515625),file,argc>4?atof(argv[4]):.978,argc>5?atof(argv[5]):.431,argc>6?atof(argv[6]):-.035);
}
