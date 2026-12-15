/*
 * The enamel pass. Lamplight is carried by the baked transport coefficients,
 * moving daylight, train lamps and specular strips are evaluated every frame.
 * All effects through the final lens pass operate on linear intensities.
 */
import * as T from 'three';
import {V,rnd,paints} from '../engine/loom.mjs';
import {partSwatch} from './pigment.mjs';
export const U=value=>({value});
export const fullscreen=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const shared=`
 uniform float uTime,uDay,uTrain,uSong,uSun,uRoom,uLive,uPulse,uScale,uLamps,uJovian;
 uniform vec3 uSolar,uStation,uHead,uHorn;
 uniform vec2 uSize;
`
const meshVertex=`
 #include <common>
 #include <morphtarget_pars_vertex>
 attribute vec4 radiosity,irradiance;
 varying vec4 vBaked,vCast;
 varying vec3 vPoint,vNormalW,vPigment,vLocal;
 varying vec2 vUv;
 void main(){
  vec3 objectNormal=normal,transformed=position;
  #include <morphnormal_vertex>
  #include <morphtarget_vertex>
  vBaked=radiosity;vCast=irradiance;
  vPigment=color.rgb;
  vLocal=position;
  vUv=uv;
  vec4 p=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   objectNormal=mat3(instanceMatrix)*objectNormal;
  #endif
  vPoint=(modelMatrix*p).xyz;
  vNormalW=inverseTransformDirection(normalize(normalMatrix*objectNormal),viewMatrix);
  gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
 }
`;
const meshFragment=`
 precision highp float;
 varying vec4 vBaked,vCast;
 varying vec3 vPoint,vNormalW,vPigment,vLocal;
 varying vec2 vUv;
 ${shared}
 uniform vec4 spec;
 uniform float kind,emitKey,uSheet,beacon;
 uniform sampler2D uMap,uMask,uDesk,uInk,uPaper;
 uniform float uStroke,uPeriod;
 uniform highp sampler3D uNoise;
 float sat(float a){return clamp(a,0.,1.);}
 vec3 sq3(vec3 a){return a*a;}
 float sq(float a){return a*a;}
 float pow5(float x){float x2=x*x;return x*x2*x2;}
 vec3 P,N,E,H,base,F0,diffuse,reflection;
 float rough,metal,nv,ao,grazing;
 vec3 boxes(vec3 dir){
  float env=dir.y*.5+.5;
  vec3 world=mix(vec3(.023,.046,.084),vec3(.059,.128,.202),env);
  world=mix(world,mix(vec3(.256,.185,.14),vec3(.416,.507,.571),env),uDay);
  float lamp=pow(max(.000001,dot(dir,normalize(vec3(-.299,.35,.861)))),16.);
  float moon=pow(max(.000001,dot(dir,normalize(vec3(.589,.627,-.755)))),41.);
  world+=vec3(.33,.142,.06)*lamp;
  world+=mix(vec3(.073,.219,.296),vec3(1.,.802,.41),uDay)*moon;
  float window=smoothstep(.322,.348,1.-abs(dir.x-.21))*smoothstep(.21,.234,dir.y+.29)*smoothstep(.22,.66,-dir.z);
  float strip=smoothstep(.233,.241,dot(dir,normalize(vec3(-.121,.229,.966))))*smoothstep(.135,.14,dir.y)*(1.-smoothstep(.171,.186,dir.y));
  world+=mix(vec3(.165,.333,.414),vec3(1.19,.966,.687),uDay)*window*.47;
  world+=vec3(.286,.189,.133)*strip*(1.-rough)*.655;
  return world;
 }
 // A circular softbox integrates the closest point of the emitting disc.
 void boxlight(vec3 p,vec3 radiance,float size){
  vec3 l=p-P;
  float d2=max(.0006,dot(l,l));
  float inv=inversesqrt(d2);
  vec3 dir=l*inv;
  float sourceRadius=.5*size*inv;
  float nl=dot(N,dir),wrap=sat((nl+sourceRadius*.19)/(1.+sourceRadius*.19));
  vec3 r=radiance/(d2+size*size*.091);
  diffuse+=r*wrap;
  if(nl<-.21)return;
  float cosRL=clamp(dot(H,dir),-1.,1.);
  float offset=max(.0,1.-cosRL);
  float delta=max(0.,sqrt(offset*2.)-sourceRadius);
  float alpha=rough*rough;
  float a2=max(.0006,alpha*alpha);
  float b=delta*delta*.267;
  float D=a2/max(.000001,sq(b*(1.-a2)+a2));
  float amp=alpha/max(.001,alpha+.421*sourceRadius);
  float fresnel=pow5(1.-sat(dot(normalize(E+dir),E)));
  vec3 F=mix(F0,vec3(1),fresnel);
  float v=mix(nv,1.,.258*(rough+.09));
  float visibility=sat((nl+.266)/.39);
  reflection+=F*r*(.179*D*amp*amp*visibility/max(v,.087));
 }
 void pointlight(vec3 position,vec3 tint,float radius,float fall){
  vec3 trail=position-P;
  float r2=dot(trail,trail);
  float amp=1./(1.+r2*fall);
  if(amp<.009)return;
  vec3 d=trail*inversesqrt(max(.0001,r2));
  vec3 u=tint*amp;
  float nl=sat(.139+.861*dot(N,d));
  diffuse+=u*nl;
  float v=1.-sat(dot(H,d));
  reflection+=u*F0*(1.464*nl*exp(-v*mix(88.,7.,rough)));
 }
 vec3 plateCurve(vec3 c){
  c=max(vec3(0.),c);
  vec3 m=c/(.873+c);
  float lum=dot(c,vec3(.249,.615,.136));
  float scaled=lum/(.954+lum);
  vec3 film=c*(1./(.913+lum));
  vec3 result=mix(m,film,.31);
  result*=.984+scaled*.08;
  return result;
 }
 void main(){
  P=vPoint;
  vec3 p=vLocal;
  N=normalize(vNormalW);
  if(!gl_FrontFacing) N=-N;
  E=normalize(cameraPosition-P);
  base=vPigment;
  float small=texture(uNoise,p*.473).r-.5;
  float medium=texture(uNoise,p*.161).b-.5;
  float tooth=spec.z;
  float detail=1.-smoothstep(.028,.173,length(fwidth(p)));
  if(kind==2.){
   vec3 printed=texture2D(uMap,vUv).rgb;
   vec2 texel=vec2(vUv.x,1.-vUv.y)*vec2(2400.,1310.);
   if(uSheet>.5){
    printed=texture2D(uMask,vUv).rgb;
    if(uStroke<4.31){
     vec2 address=texel;
     vec2 sampleUv=(address-vec2(608.,400.))/vec2(696.,665.);
     vec2 info=texture2D(uInk,vec2(sampleUv.x,1.-sampleUv.y)).rg;
     float conceal=info.g*(1.-smoothstep(-.065,.047,uStroke-info.r*3.984375));
     float upper=length(texel-vec2(1285.,874.));
     conceal=max(conceal,(1.-smoothstep(85.,98.,upper))*(1.-smoothstep(-.227,.022,uStroke)));
     vec2 mark=abs(address-vec2(1560.,904.))/vec2(95.,107.);
     conceal=max(conceal,(1.-smoothstep(.89,1.,max(mark.x,mark.y)))*(1.-smoothstep(3.809,3.921,uStroke)));
     if(texel.x>137.&&texel.x<577.&&abs(texel.y-1134.)<23.){
      float id=floor((texel.x-134.)/74.);
      float time=id<.5?.478:id<1.5?1.257:id<2.5?1.741:id<3.5?2.222:id<4.5?2.829:3.562;
      if(abs(texel.x-(171.+74.*id))<18.)conceal=max(conceal,1.-smoothstep(time-.07,time+.11,uStroke));
     }
     vec3 basepaper=texture2D(uPaper,vUv).rgb;
     printed=mix(printed,basepaper,conceal);
    }
   }else if(uPeriod>0.){
    float k=length(texel-vec2(1623.225,770.816));
    vec3 nearby=texture2D(uPaper,vUv).rgb;
    printed=mix(printed,nearby,uPeriod*(1.-smoothstep(46.,54.,k)));
   }
   base=pow(max(printed,vec3(.00005)),vec3(2.16));
  }else if(kind==3.){
   vec3 a=p*vec3(.031,.327,.398);
   float z=sin(p.z*142.+sin(p.x*1.1)*.717+texture(uNoise,a*.066).g*17.021)*.091;
   float grain=.382+.47*texture(uNoise,a*.23).g+.16*texture(uNoise,a*.619).b+z;
   base*=vec3(1.,.97,.952)*grain;
  }else if(kind==4.){
   gl_FragColor=vec4(mix(vec3(.008,.046,.095),vec3(1.52,1.113,.791),uDay),1.);
   return;
  }
  if(kind==5.){
   float fres=pow(1.-abs(dot(E,N)),3.);
   vec3 specular=boxes(reflect(-E,N));
   float p1=pow(sat(dot(reflect(-E,N),normalize(vec3(.614,.648,.162)))),128.);
   float p2=pow(sat(dot(reflect(-E,N),normalize(vec3(-.751,.461,-.331)))),49.);
   vec3 R=reflect(-E,N);
   float strip=smoothstep(.901,.989,abs(R.x))*(.84+.16*cos(R.y*48.))*smoothstep(-.688,.23,P.y*.32);
   float fleck=exp(-sq((R.y-.273)*9.)-sq((R.x+.919)*11.))*smoothstep(-.09,.821,R.z+.194);
   float edge=exp(-sq((fres-.49)*7.51))*.247;
   vec3 glass=mix(vec3(.056,.226,.205),specular,.53);
   glass+=vec3(.972,.784,.525)*(p1+p2+strip*.793+fleck+edge);
   float alpha=sat(.038+.78*fres+.791*p1+.497*p2+.36*strip+.698*fleck+edge);
   gl_FragColor=vec4(glass,alpha);
   return;
  }
  if(tooth>0.){
   vec3 f=(texture(uNoise,p*.837).rgb-.5)*.87+(texture(uNoise,p*.19).rgb-.5)*.616;
   if(kind==1.)f=(texture(uNoise,p*.186).rgb-.5)+.3*f;
   N=normalize(N+f*(.141*tooth*detail));
   base*=1.+(.12*medium+.113*small)*tooth;
  }
  nv=sat(dot(N,E));H=reflect(-E,N);
  grazing=pow5(1.-nv);
  metal=spec.x;rough=clamp(spec.y+.036+tooth*(small*.081+medium*.033),.099,.944);
  F0=mix(vec3(.045),base,metal);
  ao=max(.0,vBaked.r);
  float shade=mix(.182,1.,smoothstep(.013,.855,ao));
  vec4 visibilityTerm=mix(vec4(.089,.083,.199,.213),vec4(1.),vCast);
  if(uRoom>.1&&P.y< -7.47 && P.y> -7.993){
   vec3 table=texture2D(uDesk,vec2(.5+P.x/88.,.5-(P.z-2.)/88.)).rgb;
   ao=mix(ao,table.r,uRoom);
   shade=mix(.076,1.,ao);
   visibilityTerm=mix(visibilityTerm,.043+vec4(table.g,table.r,table.b,table.r)*.957,uRoom);
  }
  vec3 bounce=vBaked.gba*vBaked.gba;
  vec3 fill=mix(vec3(.031,.062,.118),vec3(.212,.196,.186),uDay);
  fill*=.973+.22*N.y;
  diffuse=vec3(0.);reflection=vec3(0.);
  if(uRoom<.995){
   float k=1.-uRoom;
   boxlight(vec3(8,5.31,-10),mix(vec3(148.,396.,501.),vec3(708.,411.,157.),uDay)*k*visibilityTerm.r,5.33);
   boxlight(vec3(-9,4,-6),mix(vec3(13.,79.,152.),vec3(292.,133.,33.),uDay)*k*visibilityTerm.g,4.334);
   boxlight(vec3(-7,9,6),mix(vec3(34.,22.,11.),vec3(223.,184.,86.),uDay)*k*visibilityTerm.b,8.22);
   boxlight(vec3(-5,-8,5),mix(vec3(1.93,12.,28.43),vec3(52.,42.,44.),uDay)*k*visibilityTerm.a,7.6);
   boxlight(vec3(5,5,11),mix(vec3(6.17,13.7,26.2),vec3(84.,103.,125.),uDay)*k*(.37+.63*visibilityTerm.b),7.75);
   boxlight(vec3(-13,1,6),mix(vec3(8.1,29.8,39.7),vec3(56.,39.,21.),uDay)*k*(.42+.58*visibilityTerm.a),6.1);
   boxlight(vec3(0.,4.9,4.),vec3(7.12,1.83,.214)*k*(.59+.41*visibilityTerm.b),3.21);
  }
  if(uJovian>.001){
   boxlight(vec3(14.,11.,-18.),vec3(753.,373.,83.)*uJovian*visibilityTerm.r,9.13);
   boxlight(vec3(-12.,2.,-17.),vec3(21.,117.,302.)*uJovian*visibilityTerm.g,6.);
  }
  if(uRoom>.002){
   boxlight(vec3(-17.56,7.241,-8.534),mix(vec3(522.,152.,23.),vec3(155.,72.,18.),uDay)*uRoom*visibilityTerm.g,7.5);
   boxlight(vec3(-8.6,6.,15.),mix(vec3(126.,56.,14.),vec3(177.,102.,32.),uDay)*uRoom*visibilityTerm.b,9.32);
   boxlight(vec3(11.,7.,-25.),mix(vec3(39.,102.,199.),vec3(2407.,1226.,319.),uDay)*uRoom*visibilityTerm.r,13.7);
   boxlight(vec3(17,9,6),mix(vec3(8.,49.,109.),vec3(751.,586.,296.),uDay)*uRoom*visibilityTerm.a,5.434);
   boxlight(vec3(-6,16,1),mix(vec3(15.,39.,64.),vec3(301.,338.,396.),uDay)*uRoom*visibilityTerm.b,14.2);
   boxlight(vec3(-16,6,25),mix(vec3(101.,45.,18.),vec3(339.,191.,104.),uDay)*uRoom*visibilityTerm.b,5.);
   diffuse+=vec3(.533,.413,.209)*sat(dot(N,normalize(vec3(8,19,-11))))*uDay*uRoom*(.043+.957*visibilityTerm.r);
  }
  pointlight(uSolar,vec3(5.016,1.231,.154)*uSun,.32,7.163);
  pointlight(uHead,vec3(1.156,.488,.113)*uTrain,.14,58.);
  pointlight(uStation,vec3(.902,.352,.083)*uTrain,.1,13.5);
  pointlight(uHorn,vec3(.138,.94,1.65)*(.07+uSong*.45+uPulse),.16,21.);
  vec3 indirect=vec3(2.229,.707,.173)*(bounce.x+.931*bounce.y*(.091+uTrain))+vec3(.274,.94,1.)*(bounce.z*(.12+uSong));
  vec3 tint=base*(.987-metal*.785);
  vec3 light=tint*(diffuse*shade*(.257+.72*ao)+fill*(.26+.99*ao)+indirect*uLamps);
  vec3 env=boxes(H)*mix(F0,vec3(.787),grazing)*(.391+.649*ao);
  light+=reflection*(.103+.844*ao)+env*(.525+.277*ao);
  if(kind==1.)light+=mix(vec3(.012,.057,.092),vec3(.116,.112,.069),uDay)*pow(1.-nv,3.)*(.642+.424*ao);
  if(kind==3.)light*=.63+.426*ao;
  if(uJovian>.001) {
   vec3 rim=vec3(.696,.32,.076)*(.054+smoothstep(.09,.57,dot(N,normalize(vec3(.58,.59,-.74)))));
   light+=rim*(grazing+.17*sat(1.-nv))*ao*uJovian*.73;
  }
  float emit=spec.w*uLamps;
  if(emitKey==1.)emit*=.093+uTrain*.94;
  if(emitKey==2.)emit*=.016+1.84*uSun;
  if(emitKey==3.)emit*=.136+1.14*uSong+uPulse;
  if(emitKey==4.)emit*=.66+.29*uSun;
  light+=base*emit;
  vec3 film=plateCurve(light*uLive);
  film+=.043*min(base*emit,vec3(6.24));
  if(emitKey==1.)film*=vec3(1.11,.895,.951);
  if(emit>0.) film=mix(film,vec3(1.04,.969,.899),.206*smoothstep(.2,6.,emit));
  if(beacon>0.)film+=vec3(.496,.227,.052)*beacon;
  gl_FragColor=vec4(film,1.);
 }
`;
export function makeNoise(){
 const n=64,d=new Uint8Array(4*n*n*n),r=rnd(75161);
 for(let j=0;j<d.length;j++)d[j]=r()*256;
 const t=new T.Data3DTexture(d,n,n,n);
 t.format=T.RGBAFormat;t.type=T.UnsignedByteType;
 t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
export function makeGlobals(){
 return {
  uJovian:U(0),uLamps:U(1),uDay:U(0),uTime:U(0),uTrain:U(.126),uSong:U(0),uSun:U(.02),uRoom:U(0),uLive:U(1.),uPulse:U(0),uScale:U(1),
  uSolar:U(V(0,5.6,.27)),uStation:U(V(2.78,2.5,1.5)),uHead:U(V(2,1.7,2.1)),uHorn:U(V(-4,3.4,.624)),
  uSize:U(new T.Vector2()),uNoise:U(makeNoise())
 };
}
export function mechMaterial(key,globals,textures,override={}){
 const d=paints[key]??paints.iron;
 const emit={wick:1,flame:2,tide:3,star:4}[key]||0;
 const m=new T.ShaderMaterial({
  name:key,side:T.DoubleSide,vertexColors:true,
  uniforms:{...globals,kind:U(partSwatch(key)),emitKey:U(emit),spec:U(new T.Vector4(d.metal??0,d.rough??.65,d.grain??0,d.em??0)),
   uPaper:U(textures.paper||textures.white),uInk:U(textures.ink||textures.white),uStroke:U(9),uPeriod:U(0),uMap:U(textures[d.map]||textures.white),uMask:U(textures.card1||textures.white),uDesk:U(textures.deskAO||textures.white),uSheet:U(0),beacon:U(0),...override},
  vertexShader:meshVertex,fragmentShader:meshFragment,
  transparent:!!d.glass,depthWrite:!d.glass,forceSinglePass:true
 });
 m.defaultAttributeValues.radiosity=[1,0,0,0];m.defaultAttributeValues.irradiance=[1,1,1,1];
 return m;
}
