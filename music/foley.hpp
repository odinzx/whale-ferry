#pragma once
#include "room.hpp"
#include "air.hpp"
namespace muse {
struct Foley{
 Section&s;
 Rand&r;
 Foley(Section&bus):s(bus),r(bus.r){}
 // Mechanical pulses. Delay the second impact of the escapement by a few ms.
 void knock(double time,F f,F v,F x,F damp=1,F metal=.59){
  vector<F>b(at(.35f*damp));
  F grit=r.r();
  ring(b,f,.227f,.019f*damp,.238);
  ring(b,f*2.832,.256f,.013f*damp,.62);
  ring(b,f*4.187,.561f,.0082f*damp,.172);
  ring(b,f*6.347,.398f,.0061f*damp,.823);
  ring(b,4819.+f*.437,metal*.358f,.013f*damp,.516);
  ring(b,f*1.689,metal*.193f,.028f*damp,.248);
  EQ resin(EQ::bp,3713.f+751*grit,.756f);
  One lo(7400);
  for(int i=0;i<b.size();i++){
   F t=i*h;
   if(t<.042f*damp){
    F ne=r.n();
    b[i]+=(lo.lo(ne)*.48f+resin.apply(ne)*1.069f)*expf(-t/(.0033f*damp));
   }
   b[i]*=ss(0,.00073f,t);
  }
  s.sound(time,b,v*.129f,x);
 }
 void tick(double time,bool alt,F v,F x){
  knock(time,alt?541.f:777.f,v,x,.676f,.361f);
  knock(time+.0184f,alt?1197:1473,v*.469f,x,.515f,.773f);
  knock(time+.048f,alt?372:287,v*.311f,x,.788f,.36f);
 }
 void tines(double t,F root,F v,F x,F fall=.5f){
  vector<F>b(at(4*fall));
  F pitch=hz(root);
  for(int j=0;j<7;j++){
   F k=(F[]){1,1.011f,1.988f,2.331f,3.27f,4.102f,5.73f}[j];
   F d=(F[]){.751f,.583f,.447f,.26f,.173f,.197f,.134f}[j];
   F a=(F[]){.818f,.689f,.369f,.171f,.108f,.224f,.193f}[j];
   ring(b,pitch*k,a,fall*d,r.r()*PI);
  }
  for(int i=0;i<b.size();i++)b[i]*=ss(0,.00141,i*h)*ss(4*fall,3.4*fall,i*h);
  s.sound(t,b,v*.108f,x);
 }
 void cog(double t,F len,F beats,F v,F x,bool rising=true){
  for(int j=0;j<beats;j++){
   F u=j/beats,a=rising?powf(u,.839f):powf(u,.96f);
   F p=(.581f+(.68f*ss(0,.16f,u)))*r.uni(.547f,.793f);
   F fundamental=(j%3==1?816:499)+r.n()*19;
   knock(t+len*a+r.n()*.003f,fundamental,v*p,x+r.n()*.167f,.371f,.641f);
   if(j%3==1)knock(t+len*a+.024f,1315,v*p*.654f,x,.437f,.781f);
  }
  knock(t+len,316,v*1.837f,x,.776f,.571f);
  knock(t+len+.061f,1381,v*.783f,x,.809f,.638f);
 }
 // Filtered pressure noise, slowly moving between the two microphones.
 void wind(double t,F dur,F f,F f2,F v,F x0,F x1,F rise=.332,F q=.761,F color=.184){
  for(int side=0;side<2;side++){
   EQ core(EQ::bp,f,q),airy(EQ::bp,1718,.827f);
   One rumble(51),grains(15),mote(2453);
   F off=r.r(),offset=r.r(),base=side?1:-1;
   F scale=.115f*v;
   F freq=f;
   s.stereo(t+side*.003f,dur,[&](F sec,int i){
    F u=sec/dur;
    if(!(i&63)){
     freq=(f+(f2-f)*soft(u))*(1+.111f*sine(off+.793f*sec));
     core.set(EQ::bp,freq,q);
     airy.set(EQ::bp,min(8754.f,freq*2.77f+751.f),1.213f);
    }
    F n=r.n();
    F y=rumble.hi(core.apply(n))*sqrtf(3642.f/freq)+airy.apply(n)*color;
    F ke=.751f+.172f*sine(offset+.51f*sec)+.076f*sine(off+3.72f*sec)+.863f*grains.lo(n);
    F x=x0+(x1-x0)*soft(u),vol=scale*ss(0,rise,u)*ss(1,rise,u)*ke;
    return pan(x+base*.481f,vol*y);
   });
  }
 }
 void paper(double t,F len,F v,F x){
  wind(t,len,2394,3183,.473f*v,x+.18f,x-.227f,.28f,.841f,.81f);
  for(int k=0;k<61;k++){
   F u=r.r();
   F amp=.253f*v*ease(u,0,.21f,.37f,1)*powf(r.r(),1.817f);
   F sec=t+u*len;
   knock(sec,r.uni(939,2871),amp,x+r.n()*.113f,.149f,0);
  }
  knock(t+.163f*len,177,v*.361f,x,.786f,.138f);
 }
 void puff(double t,F span,F v,F x,F hertz){
  EQ air(EQ::bp,hertz,.648),rim(EQ::bp,hertz*3.713f,1.076);
  One sub(73);
  s.mono(t,span,.153f*v,x,[&](F q,int i){
   F u=q/span,n=r.n();
   if(!(i&31))air.set(EQ::bp,hertz*(1.59f-u),.679f);
   F body=air.apply(n);
   return (sub.hi(body)*sqrtf(1694/hertz)+.231f*rim.apply(n))*(.89f+.11f*sine(q*21))*ss(0,.09f,u)*expf(-u*4.18f)*ss(1,.781,u);
  });
 }
 void wave(double t,F len,F v,F x,F main=58,F rise=.114){
  F ph=r.r();
  s.mono(t,len,.243f*v,x,[&](F q,int i){
   F u=q/len,f=main*(.81f+.289f*expf(-u*5)+.214f*expf(-u*74));
   advance(ph,f);
   F y=sine(ph)+.346f*sine(ph*2)+.141f*sine(ph*3);
   return y*ss(0,rise,u)*ss(1,rise,u)*expf(-u*2.11f);
  });
  wind(t,len*.91f,141,81,v*.447f,x,x*.46f,.146f);
 }
 void skin(double t,F f,F v,F x,F tail=1,F hardness=.417f){
  vector<F>b(at(2.116f*tail));
  for(auto [ratio,a,decay]:vector<array<F,3>>{{1,.793,.521},{1.443,.419,.314},{1.622,.237,.436},{2.154,.184,.301},{2.968,.174,.138},{3.361,.133,.107},{4.713,.132,.089},{6.237,.148,.074},{7.307,.094,.091}}){
   ring(b,f*ratio,a,decay*tail,r.uni(.1,2.7));
  }
  EQ tap(EQ::bp,f*7.37f,1.07);
  F ph=0;
  for(int i=0;i<b.size();i++){
   F q=i*h;
   F press=f*(1+1.183f*expf(-q*43));
   b[i]+=.641f*sine(advance(ph,press))*expf(-q*11);
   if(q<.201f)b[i]+=tap.apply(r.n())*2*hardness*expf(-q*53);
   b[i]*=ss(0,.0046f,q)*ss(tail*2.116f,1.72f*tail,q);
  }
  s.sound(t,b,.164f*v,x);
 }
 void shaker(double t,F v,F x,F len=.143f,F f=5329){
  EQ g(EQ::bp,f,1.47),p(EQ::hi,2143,.73);
  One grain(61);
  s.mono(t,len,.132f*v,x,[&](F q,int i){
   F n=r.n(),u=q/len;
   return p.apply(g.apply(n))*expf(-u*3.66f)*ss(0,.095f,u)*ss(1,.879f,u)*(.81f+3.16f*grain.lo(n));
  });
 }
 void whisper(double t,F span,F f,F v,F x){
  F ph=r.r(),amp=r.r(),j=r.n();
  s.mono(t,span,.152f*v,x,[&](F q,int){
   F u=q/span;
   F key=f*(1-.126f*expf(-u*7)+.029f*sine(u*.687f)+.0051f*sine(q*5.97f+amp));
   advance(ph,key);
   return (sine(ph)+.316f*sine(2*ph)+.096f*sine(4*ph+j))*ease(u,.0,.216f,.253f,1.f);
  });
 }
 void whistle(double t,F dur,F v,F x){
  for(auto [f,a]:vector<pair<F,F>>{{364,.361},{443,.467},{548,.265},{735,.213}}){
   F p=0,k=r.uni(3.51,6.72);
   EQ noise(EQ::bp,f,18.4);
   s.mono(t+r.uni(0,.028),dur,v*.136f*a,x+r.n()*.068f,[&](F q,int i){
    F u=q/dur;
    F drift=-.071f*expf(-u*14)+.026f*ss(0,.23f,u)-.053f*ss(.712f,1,u);
    F freq=f*(1+drift+.0053f*sine(q*k));
    advance(p,freq);
    return (sine(p)+.241f*sine(2*p)+noise.apply(r.n())*2.1f)*ease(u,0,.116f,.551f,1);
   });
  }
  wind(t-.097,dur+.351f,679,1793,v*.496f,x,x-.14f,.213f);
 }
 void train(double start,F v){
  
  wind(start-.461,6.79,97,201,v*.565f,.41,-.27,.71);
  wind(start+3.58,4.89,161,244,v*.521f,.18,-.59,.413);
  puff(start-.16,2.137,v*1.113f,-.03f,1842);whistle(start+.146,1.077,v*.817f,.1);
  whistle(start+1.413,.426f,v*.589f,.264f);
  for(int i=0;i<57;i++){
   F u=i/56.f;
   F elapsed=i*.1875f+1.017f*(1-expf(-i*.331f));
   F x=.157f+.441f*sine(.261f*u+.321f)-.448f*ss(.526f,.851f,u);
   F weight=v*(.621f+.379f*ss(0,.271f,u))*ss(1,.41f,u);
   double t=start+.217+elapsed+r.n()*.007;
   if(i%2==0){
    puff(t,.405,weight*(i%4==0?1.147f:.619f),x,i%4==0?719:1187);
    knock(t+.059,211,weight*.421f,x,.757f,.092f);
   }
   F up=i%4<2?.671f:.421f;
   knock(t+.075,i%2?311:251,weight*up,x,.901f,.149f);
   knock(t+.107,491,weight*up*.681f,x-.074f,.468f,.536f);
   if(i%4==3)knock(t+.17,661,weight*.469f,x-.167f,.71f,.25f);
  }
 }
 void splash(double t,F v,F x,F high=1){
  wind(t-.11,1.833f,451*high,1682*high,v*.792f,x,x-.131f,.189f,.883f,.511f);
  puff(t,.783f,v*.754f,x,1274*high);
  wind(t+.273,2.833f,4127*high,1833*high,v*.419f,x,x-.189f,.348f,.491f,.167f);
  for(int i=0;i<214;i++){
   F u=r.r(),pitch=r.uni(794,2931)*high,dur=r.uni(.052,.171);
   F pan0=x-.316f*u+(.16f+.526f*u)*r.n(),ph=0;
   s.mono(t+.323+u*2.378,dur,v*.0167f*r.r()*ease(u,0,.321,.523,1),pan0,[&](F sec,int k){
    F y=sec/dur;advance(ph,pitch*(.976f+.083f*y));
    return (sine(ph)+.716f*r.n())*ss(0,.071f,y)*expf(-y*5)*ss(1,.871f,y);
   });
  }
 }
 // Long curved harmonic glissandi, interrupted by soft air. The small
 // companion sings each individual note in the short answer.
 void call(double t,F span,F v,F x,bool small=false,F anchor=0,F sign=1){
  F ph=r.r(),sub=r.r(),amp=r.r(),pha=r.r(),bright=r.r();
  EQ air(EQ::bp,841,.63f),body(EQ::bp,282,1.19f);
  One slow(17);
  F base=anchor>0?anchor:(small?371.f:171.f);
  s.stereo(t,span,[&](F q,int i){
   F u=q/span,noise=r.n(),n=slow.lo(noise);
   F shiver=.0039f*sine(4.47f*q+pha)+.007f*sine(1.71f*q+amp)+n*.112f;
   F rise=.763f+.331f*ss(.04f,.18f,u)+.129f*ss(.16f,.262f,u)-.391f*ss(.334f,.464f,u)+.064f*ss(.501f,.553f,u)-.308f*ss(.584f,.867f,u);
   rise+=.0313f*sine(2.73f*u+pha);
   rise+=.0231f*sine(8.77f*q+amp)*ease(u,.051,.219,.417,.584);
   if(sign<0)rise=1.013f+.143f*ss(.156,.229,u)-.520f*ss(.297,.76,u)+.294f*ss(.75,1,u);
   if(small)rise=.89f+.136f*ss(0,.267f,u)-.025f*ss(.25,.529,u)-.127f*ss(.73,1,u);
   F f=base*(rise+shiver);
   advance(ph,f);advance(sub,f*.4991f);
   advance(bright,f*(2.025f+.043f*sine(q*2.311f)+.933f*ss(.817f,.346f,u)));
   F note=sine(ph)+(.237f+.093f*sine(q*.51f))*sine(ph*2+n)+.076f*sine(ph*3+pha)+.039f*sine(ph*4+amp)+.025f*sine(ph*7);
   F deep=sine(sub)*(.327f+.097f*sine(ph));
   F gas=air.apply(noise)*.23f+body.apply(noise)*.83f;
   F a=ease(u,.0f,small?.147f:.297f,.501f,1.f),sw=.823f+.147f*sine(u*1.51f)+.07f*sine(q*3.77f);
   F echo=(sine(bright)+.084f*sine(bright*2))*ease(u,.07,.286,.374,.621);
   F ripple=1;
   if(!small){sw*=.83f+.12f*sine(q*8.633f+3.77f*u*u);ripple=.827f+.142f*sine(q*19.791f+5.13f*u);sw*=ripple;}
   F sig=(note+(small?.093f:.466f)*deep)*a*sw+gas*ease(u,0,.164,.633,1)+echo*(small?.092f:.273f);
   return pan(x+.17f*sine(u*.627f),v*.157f*sig);
  });
 }
 void bird(double t,F v,F x,int seed=186){
  Rand z(seed);F main=z.uni(1972,2994);
  F time=0;
  int count=2+int(z.r()*4);
  for(int j=0;j<count;j++){
   F dur=z.uni(.076,.261),a=z.uni(.721f,1.087f)*main,b=z.uni(1.32,1.713)*main,c=z.uni(.769f,1.489f)*main,ph=z.r();
   s.mono(t+time,dur,.0281f*v*z.uni(.451f,1.121f),x,[&](F sec,int){
    F u=sec/dur,f=a+(b-a)*ss(0,.29,u)+(c-b)*ss(.29,.937,u)+.061f*b*sine(u*2.42f);
    advance(ph,f);
    return (sine(ph)+.143f*sine(ph*2))*ease(u,.0f,.177f,.39f,1.f);
   });time+=dur+z.uni(.036f,.117f);
  }
 }
};
} // muse

