/* The negative is photographed on black with alpha. For the native stage
 * add two equirectangular camera cycloramas. A shared disk and an animated
 * sphere rotation keep the moon and sun together during the dissolve. */
#include "sky.hpp"
#include "print.hpp"
using namespace dawn;
const string folder="film/panorama/";
void globe(Night &set, bool day) {
 constexpr int w=6144,h=w/2;
 const F alt=.246f,az=.787f;
 const V pole=ray(az,alt),side=pole.cross({0,1,0}).norm(),up=side.cross(pole);
 const F radius=day?.0554f:.0442f;
 vector<F> sparks(day?0:w*h,0);
 if(!day){
  for(const FixedStar &s:set.heavens){
   F x0=w*(.25f+atan2f(s.dir.x,-s.dir.z)/TAU)-.5f;
   F y0=h*(.5f-asinf(s.dir.y)/PI)-.5f;
   F p=max(.27f,sqrtf(1.f-s.dir.y*s.dir.y));
   F width=.791f*max(.479f,s.radius*.64f);
   for(int j=int(y0)-4;j<=int(y0)+5;j++)
    for(int i=-12;i<=12;i++){
     if(j<0||j>=h)continue;
     int x=int(x0)+i;
     F d2=sq((x-x0)*p)+sq(j-y0);
     sparks[j*w+(x+w)%w]+=s.gain*expf(-d2/(width*width))*.57f;
    }
  }
 }
 Image img(w,h);
 parallel(h,4,[&](int y){
  F el=PI*(.5f-(y+.5f)/h);
  for(int x=0;x<w;x++){
   F lon=((x+.5f)/w-.25f)*TAU;
   V d=ray(lon,el);
   V sample=d;
   if(day){
    // Rotate the morning field back into its native horizon.
    V axis=side; F a=-.207f;
    sample=d*cosf(a)+axis.cross(d)*sinf(a)+axis*(axis.dot(d)*(1.f-cosf(a)));
   }
   F u=.5f+(atan2f(sample.x,-sample.z)-(day?.091f:0.f))/TAU;
   F v=.5f-asinf(clamp(sample.y,-1.f,1.f))/PI;
   V c=day?set.day.sample(u,v)*V{1,.938f,.936f}:set.night.sample(u,v)*V{.787f,.941f,1};
   F rho=sqrtf(max(0.f,2*(1.f-pole.dot(d))))/radius;
   F edge=ss(1.016f,.984f,rho);
   c+=(day?V{.811f,.736f,.533f}:V{.266f,.482f,.583f})*(.141f*g(rho*.292f));
   V light=square(c);
   if(!day)light+=V{.788f,.873f,1}*sparks[y*w+x];
   if(rho<10.f){
    F a=.5f+.493f*d.dot(side)/radius,b=.5f-.493f*d.dot(up)/radius;
    V disk=day?V{3.654f,2.448f,1.47f}:square(set.moon.sample(sat(a),sat(b)))*V{2.08f,1.98f,1.76f};
    light=mix(light,disk,edge);
    light+=(day?V{1,.672f,.359f}:V{.427f,.491f,.526f})*(((day?.621f:.176f)*g(rho*.641f))+.044f*g(rho/4.27f))*(1-edge*.996f);
   }
   img.put(x,y,light.root()*.5f);
  }
 });
 if(!img.save(folder+(day?"amber":"indigo")+".png"))throw runtime_error("globe");
}
int main(int argc,char**argv){
 fs::create_directories(folder);
 Night set;Film movie("film/track-feature.dat");
 globe(set,false);globe(set,true);
 Layer empty;empty.w=1280;empty.h=580;empty.data.resize(empty.w*empty.h*4);
 for(int n=1;n<argc;n++){
  int i=stoi(argv[n]);Stage stage(movie,i,empty,3);
  if(stage.sh.room)continue;
  set.paint(stage);
  if(!photograph(stage,false).save(folder+"card"+to_string(stage.sh.id)+".png"))return 2;
 }
}

