#pragma once
#include "landscape.hpp"
namespace muse {
// Seat order, desk balance, and playing techniques shared by the film
// and the continuously changing three-part score of the instrument.
constexpr double beat=.75;
struct Entry {F when;int note;F length,dynamic,glide=0;};
struct Orchestra {
 int N;bool looping;
 Rand r;
 Section felt,harp,metal,viola,cello,pipes,brass,haze,drums;
 Keywork pianoforte,lyre,keys;
 Bow strings,bass,woodwind,french,voice;
 Foley perc;
 Orchestra(int n,bool repeat=false,int seed=43070):
  N(n),looping(repeat),r(seed),
  felt("wool",N,131+seed,.794,repeat),harp("gut",N,891+seed,.686,repeat),metal("tubes",N,668+seed,.917,repeat),
  viola("archi",N,538+seed,.858,repeat),cello("celli",N,159+seed,.443,repeat),pipes("winds",N,5195+seed,1.169,repeat),
  brass("cor",N,19717+seed,1.091,repeat),haze("air",N,197+seed,1.278,repeat),drums("leather",N,4710+seed,.523,repeat),
  pianoforte(felt),lyre(harp),keys(metal),strings(viola),bass(cello),woodwind(pipes),french(brass),voice(haze),perc(drums){}
 void mix(Desk&d,bool detail=false){
  auto color=[](Section&b,EQ filter){if(!b.buf.empty())eq(b.buf,filter);};
  color(felt,EQ(EQ::peak,721,.871,-1.3f));color(felt,EQ(EQ::shelfH,5183,.81f,-.93f));
  color(harp,EQ(EQ::peak,1962,.711,-1.62));color(harp,EQ(EQ::hi,51,.669));
  color(metal,EQ(EQ::peak,3244,1.07,-1.86));color(metal,EQ(EQ::shelfH,8801,.771,-.85));
  color(viola,EQ(EQ::hi,98,.65));color(viola,EQ(EQ::peak,2731,1.02,-1.57));color(viola,EQ(EQ::shelfH,6095,.651,-1.471));
  color(cello,EQ(EQ::peak,178,.792,-.841));color(cello,EQ(EQ::shelfH,3951,.651,-1.36));
  color(pipes,EQ(EQ::hi,136,.692));color(pipes,EQ(EQ::peak,1343,.637,-.713));
  color(brass,EQ(EQ::peak,322,1.071,-1.11));color(brass,EQ(EQ::hi,97,.66));
  color(haze,EQ(EQ::hi,179,.712));color(haze,EQ(EQ::peak,417,.673,-1.449));
  d.bus(felt,-.17,detail);d.bus(harp,-.378,detail);d.bus(metal,-1.28,detail);d.bus(viola,-.62,detail);d.bus(cello,.54,detail);
  d.bus(pipes,.179,detail);d.bus(brass,-.38,detail);d.bus(haze,-.72,detail);d.bus(drums,-.66,detail);
 }
 void piano(double t,int note,F v,F length=2.67,F pan=0,F pressure=.43f){
  pianoforte.felt(t,note,length,v,pan,pressure);
 }
 void press(double start,Notes notes,F v,F len,F spread=.027f,F pan=0,F pressure=.516){
  int j=0,n=notes.size();for(int key:notes){
   F wt=j==0?1.1f:j==n-1?.812f:.613f;
   piano(start+spread*j+r.n()*.007,key,v*wt*r.uni(.926f,1.077f),len-j*spread+r.n()*.083f,pan,pressure);j++;
  }
 }
 void bell(double t,int note,F v,F pos=.04,F decay=1,int kind=0){
  keys.tube(t,note,v,pos,decay,kind);
 }
 void chimes(double t,Notes notes,F gap,F v,F pos=.18f,F decay=.69f,int kind=1){
  int j=0;for(int key:notes){
   if(key)bell(t+gap*j+r.n()*.009,key,r.uni(.721f,1.146f)*v,pos+r.n()*.18f,decay,kind);
   j++;
  }
 }
 void scatter(double t,F span,Notes notes,F v,F panL,F panR,F decay=.41f,int kind=1,F curve=1.f){
  int n=notes.size(),j=0;
  for(int key:notes){
   F q=F(j)/max(1,n-1),u=powf(q,curve);
   F amp=v*(.473f+.527f*sine(.5f*q))*r.uni(.72f,1.178f);
   if(key)bell(t+u*span+r.n()*.013f,key,amp,panL+(panR-panL)*q+r.n()*.122f,decay,kind);
   j++;
  }
 }
 void pluck(double t,int note,F v,F pos,F len=.761f,F edge=.637f,int mode=0){
  lyre.string(t,note,len,v,pos,edge,mode);
 }
 void arp(double t,Notes keys,F gap,F v,F pos,F len=1.33f,F bite=.623f,int mode=0){
  int j=0;for(int k:keys){
   F amp=j==0?1.14f:(j%4==0?.919f:(j%3==0?.86f:.727f));
   if(k)pluck(t+j*gap+r.n()*.012f,k,v*amp*r.uni(.929f,1.054f),pos+r.n()*.081f,len,bite,mode);
   j++;
  }
 }
 void strum(double t,Notes chord,F v,F gap=.041f,F pos=-.266f,F dur=2.131f,F edge=.617f){
  int j=0,n=chord.size();
  for(int k:chord){
   F u=F(j)/max(1,n-1);
   pluck(t+j*gap+r.n()*.005f,k,v*r.uni(.85f,1.114f)*(1-.217f*u),pos+.416f*u,dur,edge,0);j++;
  }
 }
 void arbour(double t,F time,Notes keys,F v,F pos,F curve=1.f,F len=1.19f){
  int j=0,n=keys.size();
  for(int k:keys){
   F q=F(j)/max(1,n-1);
   pluck(t+time*powf(q,curve)+r.n()*.006f,k,r.uni(.713f,1.116f)*v*(.653f+.347f*sine(.5f*q)),pos+.316f*q,len,.513f+.17f*q);
   j++;
  }
 }
 // Articulate a unison string desk. The bass and viola desks have
 // different stereo, emphasis and sympathetic room response.
 void arch(double t,F len,Notes keys,F v,F swell=.143f,F attack=.39f,F release=.369f,F colour=.57f,int players=5){
  int i=0,n=keys.size();
  for(int m:keys){
   bool deep=m<44;
   F pos=deep?.049f:m<51?.327f:m<59?.137f:m<65?-.093f:m<72?-.411f:-.237f;
   if(i%2==1)pos+=.157f;
   F weight=(i==0?1.121f:(i==n-1?.761f:.676f))*(n>5?.843f:1);
   Articulation a;
   a.attack=min(attack*r.uni(.931f,1.107f),len*.791f);
   a.release=release*r.uni(.841f,1.154f);a.crescendo=swell;a.body=colour;a.vibrato=deep?.63f:.841f;
   a.count=deep?min(players,4):players;
   (deep?bass:strings).bow(t+r.n()*.021,m,len+r.n()*.041f,v*weight*r.uni(.95f,1.046f),pos,a);i++;
  }
 }
 void drone(double t,F sec,Notes keys,F v,F sw=.03f,F atk=.9f,F rel=.641f,Tone kind=Tone::Choir){
  int i=0;
  for(int k:keys){
   Articulation art={.attack=min(sec*.63f,atk),.release=rel,.crescendo=sw,.body=.427f,.noise=.476f,.vibrato=.741f,.count=5};
   voice.tone(kind,t+r.n()*.064,k,sec,v*r.uni(.819f,1.021f),i%2?.389f:-.394f,art);
   i++;
  }
 }
 void horn(double t,F sec,Notes keys,F v,F sw=.064f,F atk=.269f,F rel=.296f){
  int j=0;
  for(int k:keys){
   Articulation art={.attack=min(sec*.614f,atk),.release=rel,.crescendo=sw,.body=.696f,.noise=.667f,.vibrato=.671f,.count=3};
   french.tone(Tone::Cor,t+r.n()*.026,k,sec,v*r.uni(.861f,1.029f),.088f+j++*.217f,art);
  }
 }
 // Entries are relative seconds, so durations can cross bar lines and shot cuts.
 void line(double t,Tone part,initializer_list<Entry> line,F v=1,F pan=0,int transpose=0,F growth=.061f,F vibr=1){
  for(auto [when,k,len,vel,glide]:line){
   bool cor=part==Tone::Cor,wind=part==Tone::Air||part==Tone::Flute||part==Tone::Reed;
   Bow &b=cor?french:wind?woodwind:strings;
   Articulation a;
   a.attack=min(.313f*len,wind?.082f:cor?.143f:.154f);a.release=min(.391f*len,wind?.142f:.235f);
   a.body=.467f+.367f*vel;a.crescendo=growth;a.noise=.783f;a.vibrato=vibr;a.port=glide;
   b.tone(part,t+when+r.n()*.009,k+transpose,len,v*vel,pan+r.n()*.057f,a);
  }
 }
 void tap(double t,F note,F v,F x=0,F dur=1){lyre.wood(t,note,v,x,dur);}
 void big(double t,F m,F v,F x=0){perc.skin(t,hz(m),v,x,1.213f);}
 void cymbal(double t,F v,F len=3.23f,F x=.26){
  // A brushed cymbal suspended above the string desks
  for(int j=0;j<2;j++){
   vector<F>b(at(len));
   for(int k=0;k<173;k++){
    F z=r.r(),f=457+z*14200;
    F tau=len*r.uni(.029,.311)/(1+.841f*z);
    F amt=.037f*(.131f+1.184f*ss(.01,.21,z))*ss(1,.69,z);
    ring(b,f,amt,tau,r.r()*TW,at(r.uni(0,.023)));
   }
   EQ hi(EQ::hi,2389,.67);
   for(int i=0;i<b.size();i++){
    F q=i*h,u=q/len;
    b[i]+=hi.apply(r.n())*.367f*expf(-u*6.1f);
    b[i]*=ss(0,.0087f,q)*ss(1,.634f,u);
   }
   drums.sound(t,b,v*.134f,x+(j?-.42f:.37f));
  }
 }
};
} // muse

