#pragma once
#include "room.hpp"
namespace muse {
// Far less side information when the lid closes, open the field in the clouds.
// Remove sub-bass from the side channel. All width moves are mono compatible.
void spread(Track&x,bool concert=false,F width=1.316f){
 EQ hp(EQ::hi,105,.671),silk(EQ::shelfH,7753,.76f,.834);
 One low(156);F f=1,scene=1;
 for(int i=0;i<x.size();i++){
  if(concert&&!(i&15)){
   F t=i*h;
   scene=.922f+.073f*ease(t,8.7,10,28,30)+.173f*ease(t,29,31,39,42)+.098f*ease(t,47,51,61,64)+.223f*ease(t,65.83,66.78,77,78.183);
   f=1+.134f*ease(t,0,.71,6.397,9.303)+.097f*ease(t,24,26,28,29.71)+.071f*ease(t,33,34,37,39)
     +.057f*ease(t,48,49.2,53.311,55.17)+.104f*ease(t,70,71.94,74.79,77.71)+.107f*ease(t,78.6,79.4,91.311,94.2);
   f*=1-.163f*ease(t,65.478,65.714,65.83,66.169);
  }
  F m=x[i].mid(),d=(x[i].l-x[i].r)*.5f;
  F s=silk.apply(hp.apply(d))*scene*width;
  x[i]=LR{m+s,m-s}*f;
 }
}
void focus(Track&v,F amount,F t0,F t1,F t2,F t3){
 if(v.empty())return;int a=max(0,at(t0)),b=min((int)v.size(),at(t3));F mul=gain(amount)-1;
 for(int i=a;i<b;i++)v[i]*=1+mul*ease(i*h,t0,t1,t2,t3);
}
void tuneForFilm(Track&x){
 eq(x,EQ(EQ::peak,308,.724,-.75f));eq(x,EQ(EQ::shelfL,114,.771,.574f));
 eq(x,EQ(EQ::peak,1219,.955,.52f));eq(x,EQ(EQ::shelfH,7209,.755,.617f));
 spread(x,true,1.354f);
}
} // muse
