/* Six controllable stems from the actual session, each with its own share
 * of the film's modulated space. Dynamics are linked, even during solos. */
#include "../music/dsp.hpp"
namespace muse { void divert(Section&); }
#define NIGHT_POST_TAP divert
#include "../music/seven.hpp"
#include "../music/console.hpp"
#include <stdexcept>
using namespace muse;
namespace muse{
constexpr int countB=6;
vector<Desk>stems;
void divert(Section&s){
 auto &n=s.name;
 int i=n=="wool"||n=="gut"||n=="tubes"||n=="leather"?0:
  n=="archi"||n=="celli"||n=="winds"||n=="cor"||n=="air"?1:
  n=="escapement"?2:n=="boiler"?3:n=="horizon"?4:n=="fathoms"?5:-1;
 if(i<0)throw runtime_error("Unknown instrument "+n);
 add(stems[i].dry,s.buf);add(stems[i].room,s.buf,s.send);
}
void balance(Desk &d){
 d.fold(3.696,1.094,.417,1.429);
 Track&x=d.dry;tuneForFilm(x);
 fade(x,0,.269,94.437,95.962);
 eq(x,EQ(EQ::hi,26,.66));level(x,gain(2.381f));
}
}
int main(){
 int n=at(96);Desk d(n);
 for(int i=0;i<countB;i++)stems.emplace_back(n);
 {
  Seven score;score.music();
  focus(score.metal.buf,1.13f,26.3,26.94,29.57,30.3);
  focus(score.harp.buf,1.53f,27,29,37.8,39);
  focus(score.viola.buf,.74f,52,56,60.1,61.531);
  focus(score.metal.buf,1.26f,78.11,78.36,84.5,85.667);
  score.mix(d);
 }
 {Landscape f(n);f.noises();f.mix(d);}
 balance(d);Track x=d.dry;
 compress(x,-17.5,1.58,10.65,.063,.274,false);
 limit(x,-1.769,false);
 writeWav("manual/interim/reference.wav",x);
 vector<F>link(n,1);
 for(int j=0;j<n;j++){
  LR a=d.dry[j];F q=a.l*a.l+a.r*a.r;
  if(q>1e-10f)link[j]=min(1.f,max(.001f,(a.l*x[j].l+a.r*x[j].r)/q));
  else if(j>0)link[j]=link[j-1];
 }
 Track sum(n);
 for(int i=0;i<countB;i++){
  Desk&t=stems[i];balance(t);
  for(int j=0;j<n;j++)t.dry[j]*=link[j];
  add(sum,t.dry);stats("track "+to_string(i),t.dry);
  writeWav("manual/interim/bus"+to_string(i)+".wav",t.dry);
  Track().swap(t.room);Track().swap(t.dry);
 }
 add(sum,x,-1);stats("difference",sum);
 double e=0;for(auto s:sum)e+=s.l*s.l+s.r*s.r;
 if(sqrt(e/(2*n))>.0001)throw runtime_error("Printed stems do not sum to the approved mix");
}
