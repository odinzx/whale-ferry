// Scan continuous-tone 16-bit fields. Do not allow an image loader to
// apply sRGB to these negatives; their transfer function is simply x^0.4.
#include "../art/ink.hpp"
#include <stdexcept>
using namespace atmosphere;
struct Plate {
 int W,H;
 vector<V>rgb;
 Plate(int w=0,int h=0):W(w),H(h),rgb(size_t(w)*h){}
 V &at(int x,int y){return rgb[size_t(y)*W+x];}
 V tex(F x,F y)const{
  x=clamp(x,0.f,W-1.001f);y=clamp(y,0.f,H-1.001f);
  int a=int(x),b=int(y);
  const V*p=&rgb[size_t(b)*W+a];
  return mix(mix(p[0],p[1],x-a),mix(p[W],p[W+1],x-a),y-b);
 }
};
void airPrint(Plate&p,const vector<F>&cover,int group){
 int W=p.W,H=p.H;
 N seeds(73497),coarse(736);
 const V tone[4]={{.401,.344,.211},{1,.343,.094},{.184,.516,1},{1,.583,.273}};
 const F dir[4][2]={{.107,.133},{.829,.314},{.321,.181},{.558,.423}};
 const F amount[4]={.079,.158,.092,.011};
 F X=dir[group][0],Y=dir[group][1];
 parallel(H,4,[&](int y){
  F v=(y+.5f)/H;
  for(int x=0;x<W;x++){
   const F u=(x+.5f)/W,a=u-X,b=v-Y;
   F alpha=cover[size_t(y)*W+x];
   F lum=amount[group];
   F r=sq(a*1.59)+sq(b);
   F spray=lum*expf(-r*(group==1?3.25:2.631));
   F fr=seeds.f2(u*3.87f,v*3.76,6,.58f);
   F mist=coarse.f2(u*13.32f,v*11.43,6,.66);
   F q=1+.234f*fr+.121f*mist;
   q*=1+.587f*expf(-r*18);
   if(group==2)q*=1+.717f*ss(.57,1,v);
   p.at(x,y)+=tone[group]*((.061f*lum+spray)*q*(1-alpha));
   p.at(x,y)+=tone[group]*(spray*(.033f+.012f*fr));
  }
 });
 R random(1912);
 for(int j=0;j<940;j++){
  F x=random()*W,y=random()*H,d=random(),depth=powf(d,4);
  F rad=(.57f+.32f*random()+3.68f*depth*random())*W/1712;
  if(d>.962f)rad+=powf(random(),2)*23.f;
  F offscreen=sq((x/W-X)*1.58)+sq(y/H-Y);
  F lum=random()*random()*.391f*expf(-offscreen*2.8f);
  if(d>.862f)lum*=.21f;
  lum*=1.f/(.94f+.082f*rad*rad);
  if(group==3)lum*=.18f;
  for(int v=max(0,int(y-2*rad));v<=min(H-1,int(y+2*rad));v++)for(int u=max(0,int(x-2*rad));u<=min(W-1,int(x+2*rad));u++){
   F t=(sq(F(u+.5-x))+sq(F(v+.5-y)))/sq(rad);
   F fade=cover[size_t(v)*W+u];
   F shape=(rad>5?ss(1.42f,.991f,t):expf(-1.83f*t));
   p.at(u,v)+=tone[group]*(lum*shape*(1-(d>.971?.57f:.93f)*fade));
  }
 }
}
Plate read(string file,int group){
 FILE*fp=fopen(file.c_str(),"rb");if(!fp)throw runtime_error("No file: "+file);
 png_structp p=png_create_read_struct(PNG_LIBPNG_VER_STRING,nullptr,nullptr,nullptr);
 png_infop info=png_create_info_struct(p);
 if(setjmp(png_jmpbuf(p)))throw runtime_error("damaged plate");
 png_init_io(p,fp);png_read_info(p,info);
 int w=png_get_image_width(p,info),h=png_get_image_height(p,info);
 if(png_get_color_type(p,info)!=PNG_COLOR_TYPE_RGBA||png_get_bit_depth(p,info)!=16)throw runtime_error("expected RGBA16");
 vector<png_byte>bytes(size_t(w)*h*8);
 vector<png_byte*>rows(h);for(int j=0;j<h;j++)rows[j]=bytes.data()+8*size_t(w)*j;
 png_read_image(p,rows.data());png_read_end(p,nullptr);png_destroy_read_struct(&p,&info,nullptr);fclose(fp);
 Plate out(w,h);vector<F>L(65536),alpha(out.rgb.size());
 for(int i=0;i<65536;i++)L[i]=powf(i/65535.f,2.5f)*16.f;
 for(size_t k=0;k<alpha.size();k++){
  auto read=[&](int n){return bytes[8*k+2*n]*256u+bytes[8*k+2*n+1];};
  const F a=read(3)/65535.f;
  out.rgb[k]=V{L[read(0)],L[read(1)],L[read(2)]}*a;
  alpha[k]=a;
 }
 airPrint(out,alpha,group);
 return out;
}
Plate down(Plate&in,int stage){
 int W=in.W/2,H=in.H/2;
 Plate to(W,H);
 parallel(H,4,[&](int y){
  for(int x=0;x<W;x++){
   V c;
   for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    V a=in.at(2*x+i,2*y+j);
    if(!stage)a*=.09f+.91f*ss(.027f,.891f,a.luma());
    c+=a;
   }
   to.at(x,y)=c*.25f;
  }
 });return to;
}
Plate blur(Plate &in){
 Plate u(in.W,in.H),v(in.W,in.H);
 const F w[]={.06975,.14642,.18312,.20142,.18312,.14642,.06975};
 parallel(u.H,4,[&](int y){
  for(int x=0;x<u.W;x++)for(int j=0;j<7;j++)
   u.at(x,y)+=in.at(clamp(x+j-3,0,u.W-1),y)*w[j];
 });
 parallel(u.H,4,[&](int y){
  for(int x=0;x<u.W;x++)for(int j=0;j<7;j++)
   v.at(x,y)+=u.at(x,clamp(y+j-3,0,u.H-1))*w[j];
 });return v;
}
void bloom(Plate &in,int group,float filter){
 const int H=in.H,W=in.W;
 vector<Plate>p;
 vector<F>gain={.045,.047,.046,.056,.101,.128,.225};
 for(int i=0;i<gain.size()&&H>=(2<<i)*3;i++){
  auto reduced=down(i==0?in:p.back(),i);
  p.push_back(blur(reduced));
 }
 F boost=group==3?1.06:group==2?.31:.379;
 parallel(H,4,[&](int y){
  for(int x=0;x<W;x++){
   V a;
   for(int j=0;j<p.size();j++){
    F u=1.f/F(2<<j);
    a+=p[j].tex((x+.5f)*u-.5f,(y+.5f)*u-.5f)*gain[j];
   }
   in.at(x,y)+=a*(boost*filter);
  }
 });
}
V tone(V a){
 a+=V{.0026f,.0056f,.0093f};
 auto t=[](F v){return sat((v*(2.37f*v+.065f))/(v*(2.36f*v+.689f)+.186f));};
 a*=.859f;V b={t(a.x),t(a.y),t(a.z)};
 F l=b.luma();b=mix(V{l,l,l},b,1.008f);
 return b.root()*.99f+V{.014f,.018f,.022f};
}
int main(int argc,char**argv){
 if(argc<2)return 1;
 string name="manual/interim/"+string(argv[1]);
 Plate mix;
 for(int j=0;j<4;j++){
  string key=name+"-"+to_string(j);
  auto pic=read(key+".png",j);
  // The close lens has less veiling flare than the long shot.
  bool macro=string(argv[1])=="post";
  if(macro&&j==3)for(auto &v:pic.rgb)v*=.726f;
  F glass=macro?.385f:string(argv[1])=="iris"?.68f:string(argv[1])=="high"?.762f:1.f;
  bloom(pic,j,glass);
  int W=pic.W,H=pic.H;
  if(j==0)mix=Plate(W,H);
  F gain[]={.325f,.723f,.634f,1.268f};
  Image layer(W,H);
  parallel(H,4,[&](int y){
   R noise(y+23627);
   for(int x=0;x<W;x++){
    V v=pic.at(x,y);mix.at(x,y)+=v*gain[j];
    auto c=[](F v){return sat(powf(v/8.0f,.373f));};
    layer.put(x,y,V{c(v.x),c(v.y),c(v.z)},.46f*noise.n());
   }
  });
  if(!layer.save(key+"-map.png"))throw runtime_error("write");
 }
 Image result(mix.W,mix.H);
 for(int y=0;y<mix.H;y++)for(int x=0;x<mix.W;x++)result.put(x,y,tone(mix.at(x,y)));
 return !result.save(name+"-proof.png");
}
