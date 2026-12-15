/*
 * A full moon of hammered ivory. Crater profiles are evaluated in unit sphere
 * coordinates. Most of the maria have been sketched as a handful of
 * overlapping basins, fractured and eroded by coherent ridged noise.
 */
#include "ink.hpp"
using namespace atmosphere;
constexpr int W=1536;
const N salt(256871);
struct Basin{float x,y,a,b,t,k;};
Basin sea[]={
 {-.65,-.25,.37,.486,-.15,.585},{-.51,-.33,.316,.318,.12,.411},
 {-.15,-.425,.312,.211,.42,.822},{-.47,.025,.186,.196,.65,.63},
 {-.029,-.12,.183,.231,-.44,.65},{.262,-.146,.167,.16,-.55,.944},
 {.412,.046,.16,.18,.86,.739},{.684,-.24,.113,.141,.37,.951},
 {.485,.281,.178,.145,-.54,.622},{.269,.205,.094,.089,.436,.434},
 {-.337,.273,.105,.122,-.48,.426},{-.83,.114,.088,.239,.18,.47},
 {.169,.009,.119,.126,-1.089,.693},{-.073,.175,.061,.072,-.968,.38}
};
struct Crater{V c;float radius,angle,age;};
vector<Crater> rocks;
vector<int> grid[64*64];
F bowl(V p,F &a){
 V n=p+V{.091f*salt.fb(p*5.1f,5),.092f*salt.fb(p*6.13f+V{5,7,27},5),0};
 float fill=0;
 for(Basin k:sea){
  float x=n.x-k.x,y=n.y-k.y,c=cosf(k.t),s=sinf(k.t);
  float r=sq((x*c+y*s)/k.a)+sq((y*c-x*s)/k.b);
  fill+=k.k*ss(1.465f,.318f,r+.137f*salt.fb(p*32.f,4));
 }
 F d=salt.fb(p*12.16f,7,.64f);
 a=ss(.23f,.97f,fill+.231f*d);
 return salt.fb(p*93.2f,6,.54f)*.0032f+salt.fb(p*348.f,4)*.00137f+d*.0047f-.016f*a;
}
F relief(V p,int idx,F &white){
 F h=0;
 for(auto j:grid[idx]){
  const auto &b=rocks[j];V del=p-b.c;
  F rad=del.len()/b.radius;
  if(rad>1.644f)continue;
  F q=rad+.028f*salt(p*(3.1f/b.radius));
  h+=b.radius*b.age*(.087f*g((q-1.f)*9.36f)-.164f*ss(1.f,.634f,q)+.089f*g(q*3.94f));
  white+=b.age*(.148f*g((q-1.f)*3.65f)+.087f*g(q*2.5f));
 }
 return h;
}
int main(){
 R r(81427);Image moon(W,W);vector<F> heights(W*W),albedo(W*W),rayTrace(W*W);
 auto put=[&](V c,F rad,F age){
  int idx=rocks.size();rocks.push_back({c,rad,r()*TAU,age});
  int x0=max(0,(int)floorf((c.x+1-rad*1.78f)*32)),y0=max(0,(int)floorf((c.y+1-rad*1.78f)*32));
  int x1=min(63,(int)floorf((c.x+1+rad*1.78f)*32)),y1=min(63,(int)floorf((c.y+1+rad*1.78f)*32));
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++)grid[y*64+x].push_back(idx);
 };
 for(auto pos:vector<V>{{-.161f,.634f,.036f},{-.364f,-.066f,.032f},{-.363f,.212f,.018f},{-.691f,.014f,.018f},{.625f,.39f,.036f},{.02f,-.061f,.022f}}){
  V c={pos.x,pos.y,sqrtf(1-sq(pos.x)-sq(pos.y))};
  put(c,pos.z,1.2f);
 }
 for(int j=0;j<8300;j++){
  F ct=r(),st=sqrtf(1-ct*ct),d=r()*TAU;
  V c={st*cosf(d),st*sinf(d),ct};F rad=.00194f+powf(r(),8.f)*.021f;
  if(j<154)rad=.017f+.046f*sq(r());
  if(j<5)rad=.052f+.029f*r();
  put(c,rad,r.range(.246f,.998f));
 }
 parallel(W,6,[&](int j){
  for(int i=0;i<W;i++){
   F x=2*(i+.5f)/W-1,y=2*(j+.5f)/W-1,z=sqrtf(max(0.f,1-x*x-y*y));
   V p=V{x,y,z}.norm();F g1=0,a=0;
   int idx=(i*64/W)+(j*64/W)*64;
   F h=bowl(p,a),rel=relief(p,idx,g1),rays=0;
   for(int k=0;k<6;k++){
    auto delta=p-rocks[k].c;F d=delta.len(),arg=atan2f(delta.y,delta.x);
    F f=salt.f2(arg*51.f,d*2.f+17.f*k,4,.58f);
    F t=ss(.21f,1.02f,f)*ss(k==0?1.22f:.673f,.029f,d);
    rays+=.18f*t+.287f*g(d/(1.43f*rocks[k].radius));
   }
   F v=salt.fb(p*4.54f,7,.61f),sp=salt.fb(p*163.f,5,.67f);
   albedo[j*W+i]=(1-.241f*a+.088f*v+.049f*sp+g1+rays);
   heights[j*W+i]=h+rel*(1-.44f*a);rayTrace[j*W+i]=rays;
  }
 });
 auto H=[&](int x,int y){return heights[clamp(y,0,W-1)*W+clamp(x,0,W-1)];};
 parallel(W,6,[&](int j){
  R r(j+4692);
  for(int i=0;i<W;i++){
   F x=2*(i+.5f)/W-1,y=2*(j+.5f)/W-1,z=sqrtf(max(0.f,1-x*x-y*y));
   V p=V{x,y,z}.norm();
   F dx=(H(i+1,j)-H(i-1,j))*W/4,dy=(H(i,j+1)-H(i,j-1))*W/4;
   V norm=(p-V{dx,dy,0}*(.387f*z)).norm(),L=V{-.27,-.183,.943}.norm();
   F earth=sat(p.dot(L)),sun=sat(norm.dot(L));
   F lamb=powf(sun,.49f)*.51f+.49f*powf(earth,.326f);
   F gain=albedo[j*W+i]*(.826f+.314f*lamb);
   V col=mix(V{.56f,.683f,.74f},V{1,.914f,.766f},sat(.54f+.53f*lamb))*gain;
   col=mix(V{.113f,.205f,.287f}*albedo[j*W+i],col,ss(-.147f,.31f,.6f*p.dot(L)+.4f*norm.dot(L)));
   moon.put(i,j,col,r.n()*2.21f);
  }
 });
 moon.save("art/moon.png");
}
