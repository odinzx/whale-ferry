import * as T from 'three';
import {V,PI,TAU,cos,sin,sm,cl,min,max,mix,rnd,sqrt,pow,exp,abs,bell,mod} from '../engine/loom.mjs';
import {tieAt,trainPose} from '../engine/rail.mjs';
import {U,shared} from './spectral.mjs';
const vert=`
 ${shared}
 attribute vec4 heat;
 attribute float type;
 varying vec3 c;
 varying float style;
 void main(){
  vec4 view=viewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*view;
  float approach=smoothstep(.23,1.08,-view.z);
  float radius=heat.w;
  float size=radius<0.?-radius*uScale:radius*projectionMatrix[1][1]*uSize.y/max(.1,-view.z)*.5;
  float px=clamp(size,1.3,type>1.5?356.:129.);
  gl_PointSize=px;
  c=heat.rgb*approach*clamp(size/px,.0,1.2);
  style=type;
 }`;
const fire=`
 varying vec3 c;
 varying float style;
 void main(){
  vec2 x=gl_PointCoord*2.-1.;float r=dot(x,x);
  if(r>1.)discard;
  float v=exp(-r*6.137)-.00216;
  if(style>.49 && style<1.5){
   float crossStreak=exp(-min(x.x*x.x,x.y*x.y)*365.)*exp(-r*3.63);
   v=exp(-r*56.)+.113*v+crossStreak*.413;
  }else if(style>1.5)v=.085*v+.278*exp(-r*29.)+.75*exp(-r*211.);
  gl_FragColor=vec4(c*v,1.);
 }`;
const steam=`
 varying vec3 c;
 varying float style;
 float h(vec2 p){vec3 a=fract(p.xyx*vec3(.1075,.11431,.19703));a+=dot(a,a.yzx+20.38);return fract((a.x+a.y)*a.z);}
 float cloud(vec2 p){vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(j),h(j+vec2(1.,0.)),f.x),mix(h(j+vec2(0.,1.)),h(j+1.),f.x),f.y);}
 void main(){
  vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);
  if(r>1.)discard;
  float a=cloud(q*2.+style*.532)*.662+cloud(q*4.24-style*.23)*.29;
  float density=clamp(1.-r+(a-.589)*.539,0.,1.);
  gl_FragColor=vec4(c,density*density*min(.9,fract(style*.0078125)*1.45));
 }`;
class Spindrift{
 constructor(world,limit,mist=false){
  const g=new T.BufferGeometry();
  this.arrays=[];
  const make=(key,n)=>{
   let a=new T.BufferAttribute(new Float32Array(n*limit),n);a.setUsage(T.DynamicDrawUsage);g.setAttribute(key,a);this.arrays.push(a);
   return a.array;
  };
  this.p=make('position',3);this.c=make('heat',4);this.k=make('type',1);
  this.mesh=new T.Points(g,new T.ShaderMaterial({uniforms:world,vertexShader:vert,fragmentShader:mist?steam:fire,
   transparent:true,depthWrite:false,depthTest:true,blending:mist?T.NormalBlending:T.AdditiveBlending}));
  this.mesh.renderOrder=mist?-11:-7;this.mesh.frustumCulled=false;
  this.n=0;this.limit=limit;
 }
 push(x,y,z,r,col,amount=1,type=0){
  if(amount<.00023||this.n>=this.limit)return;
  let i=this.n++,j=i*3,k=i*4;
  this.p[j]=x;this.p[j+1]=y;this.p[j+2]=z;
  this.c[k]=col[0]*amount;this.c[k+1]=col[1]*amount;this.c[k+2]=col[2]*amount;this.c[k+3]=r;
  this.k[i]=type;
 }
 shine(p,r,c,a=1,type=0){this.push(p.x,p.y,p.z,r,c,a,type)}
 seal(){
  this.mesh.geometry.setDrawRange(0,this.n);
  this.mesh.visible=this.n>0;
  for(let a of this.arrays){
   if(a.clearUpdateRanges){a.clearUpdateRanges();a.addUpdateRange(0,this.n*a.itemSize)}
   a.needsUpdate=true
  }
  this.n=0;
 }
}
const warm=[1,.424,.105],milk=[1,.845,.566],spray=[.26,.908,1.107],sea=[.097,.674,1],upper=[.402,.853,1.269];
const tint=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)];
function distribution(N,seed){
 const w=rnd(seed);return Array.from({length:N},(_,i)=>({i,x:w(),y:w(),z:w(),a:w()*TAU,d:w.n(),e:w.n(),f:w.n(),g:w(),h:w(),s:i%2?1:-1}))
}
export class Tide{
 constructor(ship,world,scene){
  this.ship=ship;this.dots=new Spindrift(world,14216);this.vapor=new Spindrift(world,280,true);
  scene.add(this.dots.mesh,this.vapor.mesh);
  this.flow=distribution(2044,1452);
  this.gust=distribution(1526,35194);this.eddy=distribution(676,31944);
  this.dust=distribution(821,22585);this.air=distribution(118,23756);
  this.swirl=distribution(1522,9279);this.spark=distribution(148,79919);
  this.right=V();this.up=V();this.toward=V();
  this.chimneys=Object.keys(this.ship.tags).filter(k=>k.startsWith('chimney'));
  this.clock=V(-15.16,-6.147,14.696);
 }
 trails(s){
  const {time:t,sky:d}=s,dots=this.dots;
  const fade=this.far*(1-s.room)*(1-d*.77);
  if(fade<.01||s.spread>.1)return;
  const body=this.ship.ferry.position;
  for(const p of this.flow){
   const t1=t*.178+p.x,f=t1-Math.floor(t1),arm=p.i%4?0:1,spread=.19+f*2.764;
   const z=p.s*(2.01+.746*arm+spread*p.e+.797*sin(f*7.3))+.481*sin(f*13.33+p.a+.81*t);
   const y=-1.122+arm*.611+1.782*f+spread*p.d+.616*sin(11*f+t*.668+p.s*.367)+body.y*(1-f);
   const x=1.447+f*24.74+arm*3.65;
   const k=fade*sm(0,.142,f)*sm(1,.58,f)*(.061+.822*p.g*p.g)*(.228+.829*pow(sin(p.a+t*3.095),2));
   const c=p.y>.819?milk:spray;
   dots.push(x,y,z,-(1.822+3.961*p.z*p.z),c,k);
   if(p.z>.758)dots.push(x,y,z,-19.77,c,k*.041);
   if(p.g>.956)dots.push(x,y,z,-15.71,c,k*.24,1);
  }
 }
 fountain(s,age,junior=false){
  if(age==null||age<0||age>3.34||s.room>.5)return;
  const q=this.ship.spots[junior?'eddy':'vent'],power=junior?.459:1,fade=sm(3.321,2.647,age)*(1-s.sky*.425);
  for(let p of junior?this.eddy:this.gust){
   let u=age-p.x*.571;
   if(u<0)continue;
   let v=(.621+.489*p.y)*(.697+.457*sin(p.x*2.97));
   const end=1.465+v*.731+.16*p.d;
   let k=fade*sm(.021,.242,u)*sm(end,.34*end,u);
   if(k<.01)continue;
   let f=pow(u,1.865);
   const x=-(.858+.539*p.d)*u+.116*p.s*v*u+.269*f,z=p.s*(.137+.66*u+.762*f)+.413*p.e*u;
   const y=4.172*v*u-1.929*f+.105*u*sin(u*2+p.a);
   let ox=q.x+power*x,oy=q.y+power*y,oz=q.z+power*z;
   const c=p.z>.881?milk:spray;
   k*=(.165+.954*p.g)*(.57+.432*sin(u*10.66+p.a)**2);
   this.dots.push(ox,oy,oz,power*(.029+.073*p.h),c,k*.817);
   if(p.i%7===0)this.dots.push(ox,oy,oz,power*.36,c,k*.077);
   if(p.i%52===0)this.dots.push(ox,oy,oz,power*.49,milk,k*.59,1);
  }
 }
 winds(s){
  const t=s.time,sky=s.sky,L=this.ship.spots;
  // A wisp keeps the speed of the locomotive at the instant it leaves the stack.
  let center=L.funnel,dir=this.ship.tags.funnel.group;
  const bright=tint([.225,.32,.458],[.89,.725,.48],sky);
  if(s.train>.001){
   for(let p of this.air){
    if(p.i>49)break;
    const f=mod(t*.625+p.i/50,1),d=s.distance??(t*.926);
    const age=f*1.6;
    const point=tieAt(d-1.067*age+3.163);
    point.y+=.414;point.applyMatrix4(dir.parent.matrixWorld);
    let q=sm(0,.453,f);
    let x=mix(center.x,point.x,q)+age*(.341+.132*sin(p.a+1.41*t))+.036*p.f;
    let y=mix(center.y,point.y,q)+.749*age+.094*age*cos(p.a+2.48*t);
    let z=mix(center.z,point.z,q)+age*(.117*p.d+.083*sin(age*4.719+t));
    let b=sm(0,.067,f)*sm(1,.135,f)*(.524+.483*sin(t*9.93-6.21*age)**2)*s.train;
    this.vapor.push(x,y,z,.139+.429*age,bright,1,b*17.61);
   }
   this.dots.shine(L.headlamp,.838,warm,s.train*.62,2);
   this.dots.shine(L.headlamp,.298,milk,s.train*.47);
  }
  for(let j=0;j<this.chimneys.length;j++){
   let p=L[this.chimneys[j]];
   for(let i=0;i<22;i++){
    let f=mod(t*.37+i/22+j*.338,1),h=this.air[i+j*13];
    const a=sm(0,.113,f)*sm(1,.136,f);
    this.vapor.push(p.x+f*(.452+.222*sin(t*1.037+h.a*.23+f*13.5)),p.y+1.67*f,p.z+.073*h.d+.219*f*h.e,.137+.436*f,bright,1,6.61*a)
   }
  }
  if(L.swift){
   this.dots.shine(L.swift,.683,warm,.389+.301*sin(t*1.782)**2,2)
  }
  let sun=L.solar;
  const power=.047+.936*(s.sun??0);
  this.dots.shine(sun,3.77,warm,power*.77,2);
  this.dots.shine(sun,1.46,warm,power*.251);
  this.dots.shine(L.horn,1.413,sea,.069+.436*(s.song??0)+.671*(s.pulse??0),2);
  if(s.sky>.81&&s.room){
   const glow=s.pen==null?.581:sm(-.236,.126,s.pen)*(.581+.782*bell((s.pen-.104)/.661));
   this.dots.shine(L.seal,1.391,warm,glow,2)
  }
 }
 float(s){
  const t=s.time;
  let L=this.ship.spots;
  let room=s.room??0,shift=this.far;
  for(let p of this.dust){
   let tilt=.153*sin(t*.85+p.a);
   let x=room?mod(19*p.d+t*.184+20,40)-20:p.d*4.189+sin(p.a+t*.181);
   let z=room?3+p.e*19:p.e*3.134;
   let y=room?mod(p.g*22+t*.317+tilt*2,22)-7:mod(7.26*p.g+t*.217+tilt,7.26)+1.42;
   let k=(.117+.819*pow(sin(p.a+t*(.61+p.h)),6))*p.z*p.z;
   let a=room?sm(-7,-1,y)*sm(15,9,y):sm(1.5,2.91,y)*sm(8.427,5.286,y);
   k*=a*(room?.31:.551)*(1-shift*.48);
   let size=.013+p.x*p.x*.026;
   if(room)size*=1.647;
   const color=room?milk:p.y>.819?spray:warm;
   this.dots.push(x,y,z,size,color,k);
   if(p.g>.676)this.dots.push(x,y,z,size*4.57,color,k*.063);
  }
  let wake=s.wake??0;
  if(wake>0){
   let f=L.eye;
   this.dots.push(f.x-.072,f.y+.031,f.z+.077,.384,milk,wake,1);
   this.dots.push(f.x-.072,f.y+.031,f.z+.077,.1,milk,wake*.35);
  }
 }
 arc(s,note){
  const {age,id=0,young=false}=note;
  if(age<0||age>1.612)return;
  const k=sm(-.021,.097,age)*sm(1.612,.496,age),center=this.ship.spots[young?'little':'horn'];
  const r=(young?.161:.221)+age*(young?2.174:2.852);
  let f=young?.7:1;
  const c=[spray,[1,.681,.347],[.29,.854,.604],[1,.371,.114],[.586,.391,.94],milk][id]??spray;
  const mx=center.x-age*.265,my=center.y+age*.471,mz=center.z+age*.381+(young?.27:0);
  const u=this.right,v=this.up;
  const K=k*(.326+.263*this.far);
  for(let j=0;j<750;j++){
   const a=TAU*j/750,b=r*(1+.018*sin(a*5-age*3)+.021*age*cos(a*8+age*4.21));
   let x=cos(a)*b,y=sin(a)*b*f;
   let amp=.172+.368*cos(a*2.86+age*2)**2;
   this.dots.push(mx+u.x*x+v.x*y,my+u.y*x+v.y*y,mz+u.z*x+v.z*y,-3.28,c,K*amp);
  }
  for(let p of this.spark){
   const a=p.a+age*.31,x=cos(a)*r*(1+p.d*.15*age),y=sin(a)*r*(1+p.d*.114*age)*f;
   this.dots.push(mx+u.x*x+v.x*y,my+u.y*x+v.y*y,mz+u.z*x+v.z*y,-(2.5+5.5*p.h),c,K*p.z)
  }
  this.dots.push(mx,my,mz,1.461,c,.767*bell((age-.081)/.174),2)
 }
 kindle(s){
  let t=s.time,u=s.sunAge;
  if(u==null||u<0||u>9)return;
  let p=this.ship.spots.solar;
  let y=sm(0,.613,u)*sm(3.09,2.339,u);
  if(y>.006)for(let h of this.swirl){
   let f=mod(u*.617+h.x,1);
   let a=h.i%4*PI*.5+f*3.721-t*.232+.186*h.e;
   let l=.467+2.044*(1-f)*(1-f);
   let k=y*sm(0,.367,f)*sm(1,.94,f);
   this.dots.push(p.x+l*cos(a),p.y+l*sin(a),p.z+h.d*.121,.022+.061*h.g,milk,k*(.176+.934*h.g))
  }
  if(u>2.296)for(let h of this.swirl){
   let f=u-2.296-1.116*h.g,life=2.272+h.y*4.146;
   if(f<0||f>life)continue;
   let k=sm(0,.118,f/life)*sm(1,.461,f/life);
   let v=.362+f*(.81+2.271*h.z),x=p.x+cos(h.a)*v+.123*f*f,y=p.y+sin(h.a)*v-.187*f*f+.392*f,z=p.z+h.d*v;
   this.dots.push(x,y,z,.031+.071*h.x,milk,k*(.363+1.23*h.x));
   if(h.h>.871)this.dots.push(x,y,z,.47,warm,k*.227);
  }
 }
 meteor(s,cam){
  if(s.room>.5||s.sky>.75)return;
  const speed=s.meteor;
  let t=mod(s.time+5.31,14.79);
  let elapsed=speed??t;if(elapsed<0||elapsed>1.831)return;
  const k=sm(0,.146,elapsed)*sm(1.811,.824,elapsed)*(1-s.sky);
  const md=new T.Vector3(),p=cam.position,ray=cam.getWorldDirection(md);
  let x0=.251,z0=-.154;
  for(let i=0;i<294;i++){
   let f=i/294,h=elapsed-.531*f;
   const x=x0-.321*h,y=.846-.214*h;
   let n=V(x*2,(y-.5)*2,.74).unproject(cam).sub(p).normalize().multiplyScalar(184).add(p);
   this.dots.shine(n,-(i===0?25:2.817),upper,k*(i===0?.671:.173*(1-f)**2),i?0:1);
  }
 }
 update(cam,s){
  if(s.plate){this.dots.mesh.visible=false;this.vapor.mesh.visible=false;return}
  this.right.setFromMatrixColumn(cam.matrixWorld,0);
  this.up.setFromMatrixColumn(cam.matrixWorld,1);
  this.toward.setFromMatrixColumn(cam.matrixWorld,2);
  this.far=sm(13,28,cam.position.length());
  this.trails(s);this.float(s);this.winds(s);
  this.fountain(s,s.spout);this.fountain(s,s.pupSpout,true);
  if(s.notes?.length)for(let note of s.notes)this.arc(s,note);
  this.kindle(s);this.meteor(s,cam);
  this.dots.seal();this.vapor.seal()
 }
}
