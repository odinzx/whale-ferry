#include "signals.hpp"
using namespace muse;
void wrap(string part,Track&x){
 const int pad=at(.288);
 int n=x.size();
 stats(part,x,true);
 Track p(n+2*pad);for(int i=0;i<n+2*pad;i++)p[i]=x[(i-pad+n)%n];
 writeWav("music/stem-"+part+".wav",p);
}
int main(int argc,char**argv){
 string which=argc>1?argv[1]:"both";Meter meter;
 if(which!="cues"){
  vector<Track>stems;
  for(int j=0;j<3;j++){
   Sailing s(72,true,2493+j);
   if(j==0)s.reflection();else if(j==1)s.midnight();else s.morning();
   stems.emplace_back(s.print((F[]){2.836,2.147,2.071}[j],1.516));
   wrap((string[]){"bed","night","day"}[j],stems.back());
   meter.lap("build");
  }
  int n=stems[0].size();
  Track p(n);for(int i=0;i<n;i++){
   F u=ease(i*h,21,26,57,64);
   p[i]=stems[0][i]+stems[1][i]*(1-u)+stems[2][i]*u;
  }
  stats("sea",p,true);
  writeWav("music/sail.wav",p);
 }
 if(which!="sail"){
  for(int j=0;j<5;j++){
   int len=(int[]){13,28,7,7,7}[j];
   string name=(string[]){"intro","sunrise","train","cousin","sun"}[j];
   Signals s(len,j);
   if(j==0)s.begin();else if(j==1)s.end();else if(j==2)s.train();else if(j==3)s.cousin();else s.sun();
   Track cue=s.print((F[]){2.141,1.871,2.49,2.691,2.61}[j],1.367);
   fade(cue,0,.164f,len-(j<2?2.277f:2.091f),len-.087f);
   stats(name,cue,true);writeWav("music/stem-"+name+".wav",cue);
   meter.lap("cue");
  }
 }
}
