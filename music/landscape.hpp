#pragma once
#include "foley.hpp"
namespace muse {
using Notes=initializer_list<int>;
constexpr F callTime[]={44.25f,44.8125f,45.375f,46.125f,46.5f,47.25f};
constexpr F answerTime[]={48.182f,48.625f,49.112f,49.862f,50.236f,51.014f};
constexpr int signature[]={64,74,71,76,81,78};
constexpr F tMotif[]={0,.5625f,1.125f,1.875f,2.25f,3.f};
struct Landscape {
 int N;
 Section gears,foley,sky,calls;
 Foley box,sea,mother,air;
 Keywork glints;
 Landscape(int n):N(n),gears("escapement",N,76012,.296),foley("boiler",N,5933,.693),sky("horizon",N,1872,.614),calls("fathoms",N,9381,1.276),box(gears),sea(foley),mother(calls),air(sky),glints(calls){}
 void noises(){
  // 1 / graphite, then the mark lifts from the paper.
  air.wind(-3.153,13.146,162,87,.193,-.581,.34,.373f,.46f,.314);
  air.wind(-1.36,6.61,491,823,.069,.366,-.241);
  box.paper(.211f,.617f,.416f,.327f);
  box.paper(.983f,.224f,.367f,.154f);
  box.paper(.601,.117,.232,.221);
  box.knock(1.389,283,.263,.314,.671,.35);
  box.knock(1.47,463,.129,.441,.471,.13);
  sea.wind(1.886,2.551,413,3211,.169,.39,-.661,.644);
  sea.wind(2.75,2.13,2715,4713,.227,.37,-.47,.731,.833,.491);
  for(int j=0;j<7;j++){
   F v=(F[]){1.091,1.174,.972,.984,1.036,1.047,1.247}[j];
   box.tick(2.918f+j,j%2,v,j<2?-.52f:.055f);
  }
  air.wind(4.36,3.98,115,313,.263,.56,.1,.62);
  sea.wind(4.719,2.921,4741,2271,.211,.69,-.21,.466);
  box.cog(7.941,.884,8,.29,.05);
  sea.wave(8.83,3.773,.458,0,59,.073);
  air.wind(7.98,3.874,391,857,.472,.48,-.22,.283);
  sea.puff(9.516,1.431,.431,.19,653);
  sea.tines(10.081,90,.168,-.041,.677);
  mother.call(9.307,4.241,.514,-.051,false,212.23f);
  mother.call(10.481,2.69,.127,.142,false,419.6,-1);
  air.wind(10.4,10.261,111,319,.251,.27,-.716,.377,.887,.39);
  air.wind(11.623,6.417,1473,758,.185,.21,-.31,.476);
  // 2 / station lamps and the four wheels.
  for(int j=0;j<4;j++)box.tick(13.519+j*.75,j%2==1,.553f/(1+.07f*j),.164f-.071f*j);
  box.tines(13.571,83,.433,.129,.766);
  box.knock(14.196,461,.427,.176,.621,.289);
  box.cog(14.851,.919,7,.463,.113);
  box.tines(15.692,78,.327,.36);
  box.knock(16.251,394,.461,.292,.441,.076);box.knock(16.308,261,.42,.213,.827,.64);
  sea.train(17.25,.929);
  air.wind(16.741,9.742,136,641,.348,-.36,.62,.32f);
  sea.wind(22.683,4.292,1914,873,.247,.579,-.519,.373);
  for(int j=0;j<4;j++)sea.wind(23.35+j*.474,1.054,1746,397,.11,-.591,.691,.336);
  sea.cog(26.41,.539,6,.421,-.4,false);
  air.wind(25.908,4.289,317,750,.178,.45,.157,.75f);
  sea.puff(27.054,1.617,.53,.11,382);
  air.wind(28.672,3.672,2157,617,.469,-.253,.52,.284,.741,.074);
  // 3 / the first flight. The spray, shoal and return call move right to left.
  sea.wave(29.987,3.42,.547,0,62,.056);
  air.wind(29.815,12.8,139,334,.488,.53,-.817,.411);
  air.wind(31.297,8.718,1437,3761,.226,-.16,-.747,.609);
  sea.splash(34.592,1.115,-.137);
  sea.wind(37.021,4.313,433,1076,.494,.718,-.639,.423);
  air.wind(39.623,5.941,671,231,.28,.16,-.56,.417);
  for(int j=0;j<13;j++){
   F u=j/13.f;
   sea.puff(39.45f+u*2.817f+sky.r.n()*.188f,.374f,.291f*sky.r.uni(.43,.878),.44f-u*.86f,sky.r.uni(913,4327));
  }
  box.cog(43.764,.366f,5,.26,.09);
  air.wind(43.081,8.673,173,114,.179,.18,-.29,.327);
  for(int j=0;j<6;j++){
   sea.puff(callTime[j]-.057f,.461f,j==0?.39f:.217f,.117f,1278);
   F m=signature[j];
   F length=j==5?1.17f:(answerTime[j+1]-answerTime[j])*.927f;
   mother.call(answerTime[j]-.032f,length,.419f+.061f*(j==0||j==3||j==5),.276f-.036f*j,true,hz(m));
  }
  sea.wind(47.829,4.944,1337,777,.361,-.551,.29,.543f);
  mother.call(50.798,1.391,.144,.361,true,741);
  mother.call(51.531,2.116,.251,.161,true,296);
  mother.call(54.514,3.217,.219,-.276,false,199,-1);
  air.wind(51.23,7.426,208,619,.291,.527,-.691,.529);
  sea.wind(55.01,4.281,2291,746,.364,-.59,.35,.474);
  sea.splash(57.613,.926,-.231);
  sea.splash(58.372,.751,.229,1.26);
  mother.call(58.113,3.7,.164,-.144,false,167);
  // 4 / clockwork. Three ratchets, then a rest before light.
  air.wind(60.013,5.922,184,751,.284,-.657,.487,.671);
  box.cog(61.594,1.452,14,.621,.023);
  box.cog(62.844,1.626,20,.649,-.22);
  box.cog(64.378,1.324,26,.693,.131);
  box.tines(63.056,73,.419,-.24);
  box.tines(64.456,76,.52,.376);
  box.knock(65.814,171,.914,0,1.086,.741);
  box.tines(65.854,81,.621,.047,.893);
  sea.wind(63.147,3.182,311,4617,.563,.066,.196,.866,.695,.598);
  sea.wind(64.193,2.131,74,1423,.699,-.11,-.27,.729,.827,.472);
  sea.wave(65.983,3.682,.691,0,72,.037);
  sea.wind(65.948,6.63,4623,381,.623,.22,-.511,.123,.586,.679);
  air.wind(67.314,8.44,147,246,.433,-.511,.479,.371);
  for(int j=0;j<17;j++){
   F u=j/17.f;sea.shaker(66.383+u*3.527,sky.r.uni(.041,.227),sky.r.n()*.774,sky.r.uni(.223,.713),sky.r.uni(3272,8994));
  }
  sea.wind(70.6,4.91,761,1172,.319,.471,-.52,.291);
  sea.splash(73.294,.912,-.343);
  sea.splash(74.046,.653,.126,1.263);
  air.wind(72.19,6.063,132,499,.551,.49,-.311,.447f);
  sea.wind(75.61,2.771,4417,317,.434,.42,.044,.716f);
  // 5 / the bell jar shrinks the world. Pencil on the desk. Daybreak.
  box.knock(78.198,363,.521,.042,.501,.657);
  box.tines(78.215,90,.217,.079,1.367);
  air.wind(77.946,16.812,147,576,.178,-.387,.285,.32);
  air.wind(81.43,16.29,481,177,.167,.551,-.183,.631);
  for(int j=0;j<17;j++){
   box.tick(78.982+j,(j%2)==0,.153f+.217f*ss(82,87,78.982+j),-.478f);
  }
  air.bird(80.325,.486,.61,976);
  air.bird(83.396,.67,-.71,8174);
  air.bird(84.114,.21,.67,336);
  box.paper(85.494,.647,.383,-.239);
  sea.wind(86.438,3.222,1571,3514,.201,.15,-.312,.461);
  box.tines(89.254,90,.214,.171,.638);

  air.bird(90.423,.361,.591,4761);
  air.bird(92.19,.26,.533,176);
  air.bird(93.012,.393,-.29,2719);
  box.knock(89.181,229,.23,.224,.626,.363);
  box.knock(93.132,418,.283,.311f,.784,.267);
  box.knock(93.151,182,.254,.368f,.964,.073);
  // The nib travels from the wrist to the point. A quiet layer of
  // filtered friction follows the six actual strokes of the ink field.
  for(int j=0;j<6;j++){
   double start=(double[]){89.464,89.866,90.71,91.124,91.691,92.244}[j];
   double end=(double[]){89.739,90.538,90.977,91.48,92.084,92.78}[j];
   double len=end-start+.047;
   F l=(F[]){-.227f,-.238f,-.171f,-.173f,-.296f,-.113f}[j];
   F r=(F[]){-.156f,-.006f,-.031f,-.041f,.03f,-.117f}[j];
   EQ scratch(EQ::bp,2715,.982),soft(EQ::bp,716,.861);
   One fibre(127),flame(2791);
   gears.stereo(start-.009,len,[&](F t,int i){
    F u=t/len,z=gears.r.n();
    F p=ss(0,.132f,u)*ss(1,.579f,u);
    if(j==1)p*=1-.713f*expf(-powf((u-.567f)/.057f,2.f));
    F fur=(.631f+abs(fibre.lo(z))*.832f+.131f*sine(t*13.19f));
    if(!(i&63))scratch.set(EQ::bp,2237+1163*u+571*sine(u*1.466f),.879f);
    F v=flame.hi(scratch.apply(z))+.281f*soft.apply(z);
    return pan(l+(r-l)*u,p*v*fur*.0327f);
   });
  }
 }
 void mix(Desk&d){
  eq(sky.buf,EQ(EQ::hi,41,.69));eq(gears.buf,EQ(EQ::shelfH,6591,.721,-1.731));
  eq(calls.buf,EQ(EQ::hi,62,.671));
  d.bus(gears);d.bus(foley);d.bus(sky);d.bus(calls);
 }
};
} // muse

