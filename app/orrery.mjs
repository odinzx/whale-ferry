// The gas giant, moons and ice use a common ray camera. Rings have
// optical depth. The planet and the rings cast shadows on one another.
import * as T from 'three';
import {V,PI,TAU,sin,cos,sm,cl,min,max,rnd,sqrt,pow,mix,exp,abs,mod} from '../engine/loom.mjs';
import {U,shared,fullscreen} from './spectral.mjs';
const astronomical=`
 ${shared}
 uniform vec3 uEast,uNorth,uEye,uSatellite,uSmall;
 uniform vec2 uPivot;
 uniform float uLens,uCap,uLength,uWake,uInkLevel,uBirth,uSidereal,uSwivel,uMove,uSeconds;
 #define PI 3.14159265
 #define TAU 6.28318531
 float sq(float x){return x*x;}
 float ga(float x){return exp(-x*x);}
 float sat(float p){return clamp(p,0.,1.);}
 vec2 project(vec3 at){
  float k=uLens/max(.1,uLength-dot(uEye,at));
  return vec2(dot(uEast,at),dot(uNorth,at))*k+uPivot;
 }
`;
const contents=`
 ${astronomical}
 uniform sampler2D uEther,uGlobe,uIvory,uMoon;
 uniform float uKeys[16],uTicker,uGlissando;
 // A note sends an elliptical ripple through the actual ring plane.
 vec3 ripples(vec2 at,float width){
  vec3 c=vec3(0.);
  float x=(uTicker-12.)/.75;
  for(int back=0;back<3;back++){
   float beat=floor(x)-float(back),age=(x-beat)*.75;
   if(beat<0.)continue;
   float index=mod(beat,16.);
   float power=uKeys[int(index)];
   if(power<.5)continue;
   float phi=index*TAU/16.;
   vec2 axis=vec2(sin(phi),-cos(phi));
   vec2 radial=vec2(dot(at,axis),dot(at,vec2(-axis.y,axis.x)));
   float light=exp(-age*1.95);
   for(int j=0;j<6;j++){
    if(mod(floor(power/exp2(float(j))),2.)<.5)continue;
    vec2 v=radial-vec2(1.165+.3596*float(j),0.);
    float r=length(v*vec2(1.067,.776));
    float wave=(.62-.62*exp(-1.62*age));
    float glow=.371*ga(r/.117)+1.95*ga(r/.038);
    glow+=.292*ga((r-wave)/(.0097+width+.018*age));
    glow+=.048*ga((r-wave)/.083);
    glow+=.187*ga((r-wave*.584)/(.006+width+.019*age));
    vec3 color=mix(vec3(.348,.846,1.2),vec3(1.387,.567,.201),float(j)/5.);
    c+=light*glow*color;
   }
  }
  return c;
 }
 varying vec2 vUv;
 const vec3 SUN=vec3(1.,.702,.383),ICE=vec3(.22,.61,1.);
 float seed(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1271,.1737,.1113));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
 }
 vec3 starlight(vec2 point,float cell,float key){
  vec2 pos=point*cell+key*.381;
  vec2 k=floor(pos);
  float a=seed(k*1.542+key),b=seed(k+61.72);
  vec2 offset=fract(pos)-.177-.646*vec2(seed(k+32.7),seed(k-.38));
  float rare=pow(b,13.),limit=.0186+.0213*rare;
  vec2 r=offset/limit;float r2=dot(r,r);
  float rad=exp(-r2*1.23)+.047*exp(-r2*.128);
  rad+=rare*(.137*ga(r.x*4.17)*ga(r.y*.41)+.089*ga(r.y*3.1)*ga(r.x*.19));
  float blink=.794+.16*sin(key+uSidereal*(.696+1.045*b)+17.*a);
  return mix(vec3(.236,.612,1.),vec3(1.,.715,.409),seed(k+2.84))*rad*(.218+rare*1.931)*blink*smoothstep(.368,.987,a);
 }
 vec3 disc(float a){
  return texture2D(uIvory,vec2(clamp((a-1.)/2.35,.001,.999),.5)).rgb;
 }
 vec3 scene(vec3 eye,vec3 d,vec2 off,vec2 v){
  vec3 light=normalize(vec3(-.826,.339,-.458));
  float fade=1.-.637*uInkLevel;
  vec2 galaxy=v+vec2(.083*uSwivel+.005*sin(.09*uSidereal),.026*sin(uMove-.5));
  vec3 cirrus=texture2D(uEther,vec2(.551,.539)+galaxy*vec2(.225,.482)).rgb;
  vec3 bg=cirrus*cirrus*vec3(.286,.291,.341)+vec3(.000069,.00018,.000652);
  vec2 ether=galaxy+.053*vec2(cos(.142*uSidereal),.082*sin(.16*uSidereal));
  bg+=starlight(ether,13.28,8.37)*.49;
  bg+=starlight(mix(galaxy,ether,.393),27.72,12.3)*.201;
  bg+=starlight(galaxy,61.38,367.9)*.0654;
  bg+=starlight(galaxy*1.36,74.11,58.611)*.079;
  bg*=(.542+.458*smoothstep(.036,.67,uBirth))*(1.-.51*uInkLevel);
  float axis=-dot(eye,d),l2=dot(cross(eye,d),cross(eye,d)),nearby=sqrt(max(0.,l2));
  float aa=clamp(fwidth(nearby)*.766,.00021,.016);
  float hit=sqrt(max(0.,1.-l2));
  float depth=axis-hit;
  vec3 n=normalize(eye+d*depth);
  vec3 over=normalize(eye+d*axis+uNorth*.0000001);
  float face=dot(light,over);
  float up=sat(.42+.57*face);
  float edge=1.-smoothstep(1.-aa,1.+aa,nearby);
  float reveal=smoothstep(.016,.512,uBirth);
  float full=smoothstep(.134,1.,uBirth);
  float electric=mix(.0001,1.,full);
  float blue=sat(.67-dot(over,uNorth)*.76)*(.542+max(0.,-face));
  float elevation=nearby-1.;
  vec3 glow=mix(vec3(.094,.291,.529),SUN,up);
  bg+=vec3(.0019,.0113,.0233)*ga(elevation*2.7)*electric;
  bg+=vec3(.764,.321,.121)*ga(elevation*2.17)*sq(max(.0,face))*.101*uBirth;
  bg+=glow*electric*(pow(up,3.)+.073)*(.285*ga(29.*elevation)+.861*ga(135.*elevation)+.119*ga(8.392*elevation));
  bg+=ICE*electric*(.372*ga(elevation*199.)+.068*ga(elevation*61.))*blue*.51;
  // The first ray of light recedes behind the limb.
  vec2 projectedLight=normalize(vec2(dot(uEast,light),dot(uNorth,light))+.0001);
  vec2 source=off/max(uCap,.001)-projectedLight*(1.009+.05*sin(.131*uSidereal));
  float dist=length(source);
  vec3 ray=vec3(1.,.536,.215)*(.301*ga(dist/.695)+.704*ga(dist/.243)+.697*ga(dist/.089));
  ray+=vec3(1.,.849,.49)*(2.81*ga(dist/.032)+5.3*ga(dist/.009));
  ray+=(ga(source.y*193.)*ga(source.x*1.67)+.13*ga(source.y*41.)*ga(source.x*1.164))*vec3(.316,.201,.101);
  float shine=(.233+.148*sin(uSidereal*.412)+1.177*ga((uSeconds-5.427)/.51))*fade;
  bg+=electric*reveal*ray*.093;
  // Use wrapped derivatives at the antimeridian.
  if(nearby<1.+aa*1.2&&reveal>.00001){
   float lat=asin(clamp(n.y,-.999994,.999994));
   float wrap=.537+atan(n.x,n.z)/TAU-uSidereal*.00668+.0023*sin(lat*31.+uSidereal*.157);
   vec2 uv=vec2(wrap,.5+lat/PI);
   vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
   vec3 texturePaint=textureGrad(uGlobe,uv,dx,dy).rgb;
   float halfLight=dot(n,light);
   float mu=max(.0001,-dot(n,d));
   float rim=sat(1.-mu);
   float twilight=smoothstep(-.227,.193,halfLight);
   vec3 gas=pow(max(texturePaint,vec3(.000001)),vec3(2.034));
   float shadowRange=length(n-(n.y/light.y)*light);
   float occ=disc(shadowRange).r;
   float shadow=n.y<0.?exp(-2.58*occ):1.;
   vec3 brown=vec3(1.209,1.015,.826);
   float midday=pow(max(halfLight+.025,0.),.576)*twilight;
   vec3 reflected=mix(vec3(.218,.499,1.047),vec3(.81,.53,.399),sat(n.x*-.53+.432));
   vec3 unlit=(gas*.017+.0024)*reflected*(.513+.731*sat(-n.y));
   vec3 c=gas*brown*(midday*mix(.158,1.,shadow)+(.042+.024*shadow)*twilight);
   c*=mix(.396,1.,full);
   c+=unlit*(1.-twilight*.63);
   c+=vec3(.38,.613,.982)*(.087*pow(rim,1.747)+.317*pow(rim,5.26))*blue;
   c+=vec3(.476,.562,.683)*(.0135+.03*up)*pow(rim,1.33);
   c+=mix(vec3(.117,.296,.682),vec3(1.,.624,.27),up)*(.473*pow(rim,3.327)+1.018*pow(rim,10.6))*up;
   c+=vec3(.314,.647,.95)*.116*pow(rim,8.)*sat(-face);
   c+=vec3(1.,.536,.316)*(.077*ga(halfLight/.071))*sat(shadow+.111);
   float stream=lat+.027*sin(wrap*87.+uSidereal*.458)+.017*sin(wrap*183.-uSidereal*.331);
   float aurora=(ga((stream-.849)/.039)+.48*ga((stream-.951)/.081))*(1.-twilight)*.019;
   c+=vec3(.093,.978,.796)*aurora*(.57+.33*sin(712.*wrap+uSidereal*.631));
   bg=mix(bg,mix(vec3(.00026,.00037,.00083),c,electric),edge*reveal);
  }
  bg+=ray*shine*full*(1.-edge*.595);
  // Thin ice ring. Transmittance depends on view angle.
  float den=d.y;den=abs(den)<.0001?.0001:den;
  float h=-eye.y/den;
  vec3 at=eye+d*h;
  float radius=length(at);
  vec3 band=disc(radius);
  if(h>.0&&radius<3.35&&radius>1.01&&uWake>.003){
   float toLight=dot(at,light);
   float penumbra=length(at-toLight*light);
   float lit=toLight>0.?1.:smoothstep(.846,1.131,penumbra);
   float thin=1.-exp(-2.316*band.r/(abs(d.y)+.129));
   float align=dot(normalize(at),light);
   float phase=.343+.676*sat(align*.789+.334);
   float glint=.656*ga((align-.869)/.173);
   vec3 minerals=mix(vec3(.278,.493,.764),vec3(1.333,.813,.364),sat(1.576*band.g-.429+.293*align));
   float day=smoothstep(-.086,.352,eye.y);
   vec3 ice=minerals*(.136+.867*band.b)*(.292+.737*phase+glint)*mix(.463,1.,day);
   ice=mix(ice,vec3(.14,.419,.782)*(.246+.426*band.b),sat(-align-.11)*.68);
   ice=mix(ice*(.044+.091*band.b)+vec3(.0014,.0029,.0069),ice,lit);
   float litRing=smoothstep(.053,.86,uWake)*fade;
   float cover=(1.-(h>depth?edge:0.))*litRing;
   float streak=ga((radius-2.18)/.702),beams=ga((radius-2.13)/.177);
   float grit=seed(floor(at.xz*614.+.11*uSidereal));
   float life=1.+(grit-.5)*.195+.071*lit*beams;
   float gap=1.-.67*ga((radius-2.565)/.009)-.47*ga((radius-1.995)/.013)-.67*ga((radius-1.89)/.020);
   float shell=.52+.42*band.r;
   float edgeLit=.67+.341*ga((radius-2.19)/.085);
   ice*=life*shell*edgeLit*gap;
   vec3 sparkle=mix(vec3(.138,.377,.716),vec3(1.,.697,.334),phase);
   float dust=pow(grit,13.)*.37+.052;
   bg=mix(bg,ice+sparkle*dust*lit*(.14+.54*band.r),thin*cover);
   float wire=0.;
   float dr=clamp(fwidth(radius),.002,.036);
   for(int k=0;k<6;k++){
    float line=1.165+.3596*float(k);
    wire+=ga((radius-line)/(dr*.67));
   }
   bg+=sparkle*.117*wire*lit*cover;
   bg+=vec3(.786,.547,.381)*(.021*streak+.014*beams)*cover*lit*(.126+phase);
   bg+=vec3(.113,.173,.243)*streak*.031*cover;
   if(uGlissando>.01&&uTicker>=12.)bg+=ripples(at.xz,min(.013,dr*.5))*cover*uGlissando;
  }
  for(int i=0;i<2;i++){
   vec3 moon=i==0?uSatellite:uSmall;
   float R=i==0?.177:.0782;
   vec3 z=eye-moon;float dist1=-dot(z,d);
   float m2=length(cross(z,d))/R;
   float zz=dist1-R*sqrt(max(0.,1.-m2*m2));
   float blur=aa/R;
   float fraction=i==0?smoothstep(.07,.766,uWake):smoothstep(.37,.98,uWake);
   if(m2<1.+blur && (nearby>1.||zz<depth)){
    vec3 u=normalize(z+d*zz);
    float n1=dot(u,light);
    vec2 uv=clamp(.5+.493*vec2(dot(u,uEast),dot(u,uNorth)),.001,.999);
    vec3 mare=texture2D(uMoon,uv).rgb;
    float luminous=pow(sat(n1+.08),.562);
    float a=pow(sat(m2),14.);
    vec3 c=sq(mare.g)*mix(vec3(.016,.041,.091),vec3(1.264,.932,.537),luminous)+ICE*.208*a;
    c+=SUN*.46*a*luminous;
    bg=mix(bg,c,(1.-smoothstep(1.-blur,1.+blur,m2))*fraction*fade);
   }
  }
  return bg;
 }
 void main(){
  vec2 xy=(vUv-.5)*vec2(uSize.x/uSize.y,1.);
  vec2 local=xy-uPivot;
  vec3 d=normalize(local.x*uEast+local.y*uNorth-uEye*uLens);
  vec3 c=scene(uEye*uLength,d,local,xy);
  gl_FragColor=vec4(c,1.);
 }
`;
const mote=`
 ${astronomical}
 attribute vec4 ellipse;
 attribute vec4 phase;
 attribute vec3 fire;
 varying vec3 flux;
 void main(){
  float width=uSize.x/uSize.y;
  float cover=1.-.893*uInkLevel;
  float r=ellipse.x,speed=pow(2.14/r,1.5);
  float u=sat((uSeconds-1.272-phase.x*.536+.073*phase.z)/(4.031+.244*phase.y));
  float z=u*u*u*(10.+u*(6.*u-15.));
  float air=sin(PI*z);
  float start=atan(position.y,position.x+.00001);
  float ang=ellipse.y+(uSidereal-5.73)*.0837*speed;
  float swirl=air*phase.z*.38;
  float angle=mix(start+TAU,ang,z)+6.27*z+swirl;
  float a=r*(.62+.38*sqrt(z))+.19*air*phase.y;
  vec3 p=vec3(a*cos(angle),ellipse.z*(1.+.5*sin(phase.w+uSidereal*.31))+.208*air*phase.z,-a*sin(angle));
  vec2 finish=project(p);
  vec2 pos=position.xy*min(1.,width*1.38);
  pos+=vec2(.003*sin(phase.w+uSidereal*.79),.003*cos(phase.w+uSidereal*.56));
  vec2 outPos=mix(pos,finish,smoothstep(.0,.898,z));
  float iris=length(cross(uEye*uLength,normalize(p-uEye*uLength)));
  float view=dot(p,uEye)>0.?1.:smoothstep(.98,1.012,iris);
  float night=dot(p,normalize(vec3(-.826,.339,-.458)));
  float bar=night>0.?1.:smoothstep(.79,1.19,length(p-normalize(vec3(-.826,.339,-.458))*night));
  float shine=(.552+.846*sq(phase.x))*(.672+.316*sin(phase.w+uSeconds*(1.2+phase.x*1.364)));
  float blink=mix(.998,(.161+.728*bar)*view,smoothstep(.167,.668,uWake));
  float b=mix(.947+1.713*air,.241,smoothstep(.642,1.,z));
  b*=1.+uPulse*ga((r-1.133-.546*uPulse)*12.);
  float s=ellipse.w;
  float t=mix(1.36*min(1.31,.719+.638*width),.818,z);
  gl_PointSize=max(1.32,s*uScale*t);
  gl_Position=vec4(outPos.x*2./width,outPos.y*2.,.99975,1.);
  flux=fire*b*blink*shine*cover;
  flux*=mix(.63+2.096*ga((phase.x-.93)/.026),.818+.83*sq(phase.y),z);
 }`;
const glint=`
 varying vec3 flux;
 void main(){
  vec2 p=2.*gl_PointCoord-1.;float q=dot(p,p);
  if(q>1.)discard;
  float s=exp(-q*9.42)+.062*exp(-q*3.36);
  gl_FragColor=vec4(flux*s,1.);
 }`;
const cubic=(a,b,c,d,p)=>a*(1-p)**3+3*b*p*(1-p)**2+3*c*p*p*(1-p)+d*p**3;
function question(t){
 // The 063 question, redrawn from the opening call.
 let parts=[[-130,-135,-128,-274,62,-301,122,-190],[122,-190,189,-54,17,-46,-1,51],[-1,51,-6,79,-5,89,-4,111]];
 let j=t<.489?0:t<.921?1:2,v=j===0?t/.489:j===1?(t-.489)/.432:(t-.921)/.079;
 let [x,y,r,s,u,w,a,b]=parts[j];
 return [cubic(x,r,u,a,v),cubic(y,s,w,b,v)]
}
function moteMap(n=23900){
 const g=new T.BufferGeometry(),r=rnd(95613);
 const p=[],e=[],t=[],c=[];
 for(let i=0;i<n;i++){
  let u=r(),s=r(),q=question(u),k=question(min(1,u+.0001)),l=Math.atan2(k[1]-q[1],k[0]-q[0]);
  let thick=.78+sin(23.*u)*.123+sin(71*u+4.49)*.048;
  let thin=s<.221,noise=r.n();
  let cloud=thin?(1+r()**2*5.361):.237+.833*r();
  let width=8+29*exp(-((u-.543)**2)/.041)+13*exp(-((u-.015)**2)/.009);
  let stroke=thick*(noise+.28*sin(21*u+3.68*(i%17))+.16*sin(u*131)) *width*cloud;
  let x=q[0]-sin(l)*stroke+r.n()*cloud*5,y=q[1]+cos(l)*stroke+r.n()*cloud*5;
  if(i>n*.881){
   let th=TAU*r(),rad=(28+r.n()*9.2)*(thin?cloud:1);
   x=-4+cos(th)*rad;y=193+sin(th)*rad;
  }
  p.push(x*.00116,(y-9)*-.00116,0);
  let z=r(),R=thin?1.18+1.949*r():z<.16?1.754+r.n()*.076:z<.68?1.81+.467*r():z<.97?2.33+.426*r():2.911+.031*r.n();
  let angle=Math.atan2(143-y,x);
  angle+=(angle<-.453?TAU:0)+r.n()*.352+.152*sin(u*113);
  e.push(R,angle,r.n()*(thin?.079:.019),2.51+2.634*r()**2+4.481*r()**31);
  t.push(r(),r.n(),r.n(),TAU*r());
  let color=thin&&r()<.46||r()<.16?[.314,.582,1.032]:r()<.43?[1,.481,.171]:[1,.827,.536];
  for(let channel of color)c.push(channel*(thin?.391:.823));
 }
 for(let [key,data,k] of [['position',p,3],['ellipse',e,4],['phase',t,4],['fire',c,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,k));
 return g;
}
export class Orrery{
 constructor(th){
  const {world,textures}=th;
  for(let key of ['jove','ether']){
   textures[key].wrapS=T.RepeatWrapping;textures[key].anisotropy=1;textures[key].needsUpdate=true
  }
  const uniforms=this.u={...world,uEast:U(V()),uNorth:U(V()),uEye:U(V()),uSatellite:U(V()),uSmall:U(V()),
   uPivot:U(new T.Vector2()),uLens:U(0),uCap:U(0),uLength:U(0),uWake:U(0),uInkLevel:U(0),uBirth:U(0),uSidereal:U(0),uSwivel:U(0),uMove:U(0),uSeconds:U(0),
   uGlissando:U(0),uKeys:U(new Float32Array(16)),uTicker:U(0),uEther:U(textures.ether),uGlobe:U(textures.jove),uIvory:U(textures.cassini),uMoon:U(textures.moon)};
  this.base=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:fullscreen,fragmentShader:contents,depthTest:false,depthWrite:false}));
  this.ice=new T.Points(moteMap(th.mobile?15840:28950),new T.ShaderMaterial({uniforms,vertexShader:mote,fragmentShader:glint,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending}));
  this.base.frustumCulled=this.ice.frustumCulled=false;
  this.base.renderOrder=-103;this.ice.renderOrder=-31;
  this.lamps=keyLamp(uniforms);th.scene.add(this.base,this.ice,this.lamps)
 }
 update(v,th){
  this.base.visible=this.ice.visible=!!v;this.lamps.visible=!!v;
  if(!v)return;
  const u=this.u;
  u.uTicker.value=v.clock;u.uGlissando.value=v.glissando??.517;
  if(v.row)u.uKeys.value.set(v.row);else u.uKeys.value.fill(0);
  u.uEast.value.copy(v.east);u.uNorth.value.copy(v.north);u.uEye.value.copy(v.eye);
  let t=v.spin,moon=(rad,p,a,tilt)=>V(rad*sin(p),rad*sin(tilt)*cos(p)+a,-rad*cos(tilt)*cos(p));
  u.uSatellite.value.copy(moon(3.514,.268+(t-11)*.0137,.026,.138));
  u.uSmall.value.copy(moon(3.48,-.822-(t-11)*.0191,-.133,.143));
  u.uPivot.value.set((v.center[0]-.5)*th.w/th.h,v.center[1]-.5);
  u.uLength.value=v.dist;u.uLens.value=v.dist*v.radius;u.uCap.value=v.radius;
  u.uWake.value=v.wake;u.uInkLevel.value=v.amount;u.uBirth.value=v.show;
  u.uSidereal.value=v.spin;u.uSwivel.value=v.az;u.uMove.value=v.tilt;u.uSeconds.value=v.time
 }
}

// Six radii, sixteen divisions. The read head is a narrow caustic in the ice.
const ringing=`
 ${astronomical}
 attribute vec3 amethyst;
 attribute vec4 grain;
 uniform float uKeys[16];
 uniform float uTicker;
 varying vec3 flash;
 varying float bokeh;
 void main(){
  float stepNo=position.y,r=position.x;
  bool sweep=stepNo>16.;
  float pulse=(uTicker-12.)/.75;
  float age=mod(pulse-stepNo,16.)*.75;
  float burst=exp(-age*3.25);
  float phase=stepNo*TAU/16.;
  float size=2.;
  float value=0.;
  float style=grain.x;
  float height=grain.z;
  if(sweep){
   phase=TAU*pulse/16.-grain.y*.413;
   value=.157*pow(1.-grain.y,4.)*(.56+.44*sin(7.8*uTicker+grain.w*8.));
   size=grain.x*2.21+1.37;
  }else{
   int slot=int(stepNo);
   float present=mod(floor(uKeys[slot]/exp2(position.z)),2.);
   if(style<.5){
    value=present*(.408+burst*3.1);
    size=11.69+13.114*burst;
   }else if(style<1.5){
    value=present*(.026+burst*.31);
    size=33.1+71.*burst;
   }else{
    float c=1.-exp(-age*1.421);
    size=(1.+grain.w*2.63)*1.296;
    phase+=c*grain.y*.269;
    height*=c*17.4;
    r+=grain.w*c*.053;
    value=present*.927*burst;
   }
  }
  vec3 p=vec3(r*sin(phase),height,-r*cos(phase));
  vec2 q=project(p);
  float rho=length(cross(uEye*uLength,normalize(p-uEye*uLength)));
  if(dot(p,uEye)<0.)value*=smoothstep(.99,1.02,rho);
  float op=smoothstep(11.59,12.16,uTicker)*(1.-smoothstep(.031,.781,uInkLevel));
  flash=amethyst*value*op;
  gl_Position=vec4(q.x*2.*(uSize.y/uSize.x),q.y*2.,.99973,1.);
  gl_PointSize=clamp(uScale*size,1.41,176.);
  if(value<.0004||op<=0.)gl_Position=vec4(10.,0.,0.,1.);
  bokeh=style;
 }`;
const lit=`
 varying vec3 flash;
 varying float bokeh;
 void main(){
  vec2 p=2.*gl_PointCoord-1.;float q=dot(p,p);
  if(q>1.)discard;
  float f=exp(-q*7.)-.00091;
  if(bokeh<.5)f=exp(-q*17.7)+.558*exp(-min(p.x*p.x,p.y*p.y)*437.)*exp(-q*4.41);
  gl_FragColor=vec4(flash*f,1.);
 }`;
function keyLamp(u){
 const r=rnd(215900);
 const g=new T.BufferGeometry(),p=[],t=[],c=[];
 const colours=[[.278,.733,.93],[1.,.558,.234],[.553,.916,.742],[1.,.337,.201],[.653,.586,1.],[1.,.817,.271]];
 for(let i=0;i<16;i++)for(let j=0;j<6;j++){
  for(let z=0;z<57;z++){
   p.push(1.165+j*.3596,i,j);c.push(...colours[j]);t.push(z,r.n(),z>1?r.n()*.019:0,r())
  }
 }
 for(let i=0;i<1699;i++){
  p.push(1.136+1.884*r(),17,0);t.push(1+r(),r()**1.41,r.n()*.007,r());
  c.push(1,.873,.416)
 }
 for(let [key,x,n] of [['position',p,3],['amethyst',c,3],['grain',t,4]])g.setAttribute(key,new T.Float32BufferAttribute(x,n));
 const mesh=new T.Points(g,new T.ShaderMaterial({uniforms:u,vertexShader:ringing,fragmentShader:lit,transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending}));
 mesh.frustumCulled=false;mesh.renderOrder=-26;return mesh
}
