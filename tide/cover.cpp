#include <iostream>
#include "air.hpp"
#include "dispatch.hpp"
#include "water.hpp"
using namespace tide;
int main(int argc,char**argv){
 try{
  auto get=[&](string key,string def){for(int i=1;i<argc-1;i++)if(string(argv[i])==key)return string(argv[i+1]);return def;};
  int width=stoi(get("-w","1010")),height=stoi(get("-h","1515"));
  string tag=get("-in","coveB"),file=get("-out","proof/bay.png");
  ncpu=stoi(get("-t","6"));
  int idx=stoi(get("-pose","0"));
  Plan p(width,height,"tide/tests/"+tag,idx);Paper m(width,height);Clock time;
  Air sky;sky.paint(m,p);
  cerr<<"heavens "<<time.elapsed()<<endl;
  Letter mail;
  mail.braid(m,p);
  mail.envelope(m,p);
  m.place(p.whale,V{1.f,.957f,.983f});
  mail.warmth(m,p);
  mail.spray(m,p);
  Ocean water;water.paint(m,p);
  cerr<<"water "<<time.elapsed()<<endl;
  m.final(file);
  cerr<<file<<" "<<time.elapsed()<<endl;
 }catch(exception&e){cerr<<e.what()<<endl;return 1;}
}
