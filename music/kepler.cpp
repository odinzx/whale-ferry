// "Question" — 12" upbeat, two 12" turns, six individually playable voices.
#include "ship.hpp"
using namespace muse;
struct SphereMusic : Sailing{
 SphereMusic(int n,bool cycle=false,int seed=265798):Sailing(n,cycle,seed){}
 void birth(){
  sound.paper(.004,.641,.281,.04);
  bell(.058,88,.391,-.173,1.37,1);
  sound.tines(.049,217,.193,-.181,.917);
  piano(.141,52,.327,3.37,-.214,.291);
  drone(-.022,3.311,{59,64,78},.139,.42,.927,1.34);
  piano(.933,59,.18,2.971,-.193,.293);
  bell(1.536,86,.222,.44,1.21,1);
  sound.wind(.449,4.311,177,2142,.371,-.57,.518,.68);
  arch(1.281,2.887,{40,47,59},.171,.74,.987,1.342,.412);
  arch(2.871,2.081,{33,40,55,59,64},.19,.68,.649,.621,.477);
  horn(3.029,2.46,{45,52,59},.161,.79,.684,.471);
  press(2.821,{45,52,59,64},.228,2.391,.243,-.371,.267);
  // The steam from the whistle becomes a handful of migrating lights.
  arbour(2.449,2.893,{47,52,54,59,62,64,66,71,76,81,83,86,90,93},.219,.34,.891,1.641);
  sound.wind(3.41,2.796,979,4541,.331,.454,-.619,.72,.71,.269);
  scatter(3.746,1.664,{74,78,81,83,86,93,95,100},.251,.631,-.614,.761,1,1.161);
  sound.wave(5.338,3.663,.467,.035,54,.083);
  cymbal(5.383,.476,4.172,.121);big(5.408,38,.639);
  bell(5.424,50,.564,-.103,1.371,3);
  press(5.411,{38,45,50,54,59},.36,3.978,.026,-.282,.479);
  arch(5.377,3.672,{38,45,50,54,64},.244,.436,.15,.817,.566,5);
  drone(5.449,4.19,{57,64,69,71},.183,.41,.841,1.91);
  horn(5.392,2.447,{50,54},.161,.546,.21,.788);
  line(5.473,Tone::Air,{{0,76,1.12,.17},{1.142,74,.427,.145,.141},{1.576,71,1.717,.191,-.4}},.96,.29);
  bell(6.297,93,.171,.321,.937,2);
  arp(6.189,{0,62,69,76,0,74,0,71},.371,.144,-.377,1.773,.38);
  sound.call(7.349,3.814,.293,.384,false,201.737,-1);
  arch(8.27,1.849,{31,38,47,54},.184,.436,.32,.948,.438,5);
  press(8.317,{43,50,57,59},.241,2.373,.101,-.186,.316);
  arch(9.61,2.187,{33,40,52,57,59},.212,.576,.614,.92,.41,4);
  horn(9.431,2.073,{45,52},.135,.61,.75,1.373);
  line(8.229,Tone::Reed,{{0,59,.948,.207},{1.101,57,.382,.199},{1.553,54,.367,.166},{1.937,52,1.187,.182}},.78,-.211);
  sound.wind(8.031,3.784,1161,229,.21,.728,-.431,.263);
  arbour(10.371,1.631,{45,52,57,59,62,69,71,74},.206,-.292,1.207,1.21);
 }
 void orbit(){
  // Sixteen pulses per turn. The second turn passes through another
  // harmony so that any constellation receives two arrangements.
  struct Chord{int low,fifth,middle,crown,top;F weight;};
  Chord changes[]={{35,42,50,54,62,.99},{31,38,47,54,59,.924},{38,45,54,59,64,1.012},{33,40,52,57,62,.94},
                  {30,37,45,52,57,1.016},{35,42,50,54,59,1.1},{31,38,47,54,62,1.06},{33,40,45,52,57,.873}};
  for(int i=0;i<8;i++){
   double t=i*3.;
   auto [low,fifth,middle,crown,top,v]=changes[i];F m=v*(i<4?1.f:1.143f);
   arch(t-.192,2.927,{low,fifth,middle},.139*m,.375,.719,.967,.416,4);
   drone(t+.04,2.34,{crown,top},.093*m,.413,1.372,1.518);
   if(i==3||i==6||i==1)horn(t+.347,2.329,{fifth,middle},.077*m,.41,.935,.813);
   press(t+.002,{low+12,middle,crown},.178*m,2.64,.052,-.181,.317);
   piano(t+1.876,top,.119*m,1.714,.194,.27);
   if(i==2||i==5||i==7)pluck(t+1.116,low+12,.093,-.31,1.717,.34);
   // Pizzicato on the reverse, broad and slower notes on the obverse.
   if(i<4)arp(t+.377,{fifth,crown,0,low+12,fifth,middle,0},.375,.109,-.366,1.413,.331);
   else arp(t+.371,{fifth,top,crown,0,middle,crown,fifth},.375,.121,.367,1.187,.363);
   tap(t,low,.141,.012,1.716);
   if(i>3){
    tap(t+2.251,fifth,.089,.124,.938);
    perc.shaker(t+.373,.044,-.42,.21,4108);
    perc.shaker(t+1.874,.047,.47,.193,3927);
   }
  }
  arch(11.994,5.611,{54,57,64},.101,.437,2.16,1.313,.376,3);
  sound.wind(-.712,10.619,217,716,.131,-.471,.712,.583);
  sound.wind(9.691,15.04,571,183,.129,.537,-.483,.439);
  sound.call(18.437,3.937,.066,-.476,false,186.731);
  bell(10.897,83,.107,-.571,.674,2);
  bell(23.261,88,.104,.476,.673,2);
 }
 void voice(int i){
  const int keys[]={64,71,74,76,78,81};
  int k=keys[i];F p=(i-2.5f)*.167f;
  double t=.142;
  // A felt hammer with two shorter, slightly offset metal transients.
  piano(t,k,.366f,2.213,p,.432);
  pluck(t+.008,k-12,.162,p,1.219,.448);
  bell(t+.007,k,.254,p*.61,.821,0);
  bell(t+.017,k+12,.118,-p,.452,1);
  pluck(t+.366,k,.069,-p*.94,1.381,.211,0);
  bell(t+.744,k+12,.058,p*1.531,.511,2);
 }
};
int main(){
 {
  SphereMusic a(15);
  a.birth();
  Track b=a.print(1.581,1.573);fade(b,0,.049,11.429,14.613);
  stats("opening",b,true);writeWav("music/stem-birth.wav",b);
 }
 {
  SphereMusic a(24,true,61729);
  a.orbit();
  Track b=a.print(1.861f,1.541);
  stats("waltz",b,true);
  int pad=at(.288);Track w(b.size()+2*pad);
  for(int j=0;j<w.size();j++)w[j]=b[(j-pad+b.size())%b.size()];
  writeWav("music/stem-waltz.wav",w);
 }
 {
  int n=at(4);Track data(6*n);
  for(int i=0;i<6;i++){
   SphereMusic a(4,false,3025+i);a.voice(i);
   Track b=a.print(2.279,1.593);fade(b,0,.092,3.39,3.986);
   stats("key-"+to_string(i),b,true);
   copy(b.begin(),b.end(),data.begin()+i*n);
  }
  writeWav("music/stem-gems.wav",data);
 }
}
