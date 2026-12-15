// Jewellery photography for a small moving automaton. Values remain linear
// through the two soft boxes, the sharp rim, the wood reflection and the lens.
import * as T from 'three';
import {V,PI,sin,cos,rnd,paints} from '../engine/loom.mjs';
export const U=value=>({value});
export const panel=`
 varying vec2 plane;
 void main(){plane=uv;gl_Position=vec4(position.xy,.9999,1.);}
`;
export function screen(uniforms,fragmentShader){
 return new T.ShaderMaterial({uniforms,fragmentShader,vertexShader:panel,depthWrite:false,depthTest:false})
}
export const lighting=()=>({
 age:U(0),awake:U(0),strike:U(0),flip:U(0),dust:U(0),grain:U(null),
 pin:U(V()),sun:U(V()),pen:U(0),tongues:U(new Float32Array(6)),
 shadowBoard:U(null),shadeMatrix:U(new T.Matrix4()),mirrorEye:U(new T.Matrix4()),mirrorPlate:U(null),
 windowSize:U(new T.Vector2()),viewRay:U(new T.Matrix4()),wall:U(0),
 frame:U(null),depth:U(null),focus:U(new T.Vector4()),glow:U(1)
});
const common=`
 uniform float age,awake,strike,flip,dust,pen,wall;
 uniform vec3 pin,sun;
 uniform vec2 windowSize;
 uniform sampler2D grain,shadowBoard;
 uniform mat4 shadeMatrix;
 float sat(float v){return clamp(v,0.,1.);}
 float fifth(float v){return v*v*v*v*v;}
 float s(float x){return x*x;}
 float planeNoise(vec2 uv){return texture2D(grain,uv/384.).g;}
 float occlusion(vec3 p,vec3 n,float width){
  vec3 screen=(shadeMatrix*vec4(p+n*.012,1.)).xyz*.5+.5;
  if(max(abs(screen.x-.5),abs(screen.y-.5))>.495)return 1.;
  float sh=0.;
  float t=6.2831*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  vec2 dir=vec2(cos(t),sin(t));
  float value=screen.z-.000158;
  for(int i=0;i<9;i++){
   dir=mat2(-.73736,.67549,-.67549,-.73736)*dir;
   vec2 uv=screen.xy+width*dir*sqrt(float(i)+.1);
   sh+=smoothstep(-.0002,.0002,texture2D(shadowBoard,uv).r-value);
  }
  return .14+(.86/9.)*sh;
 }
`;
const vertex=`
 #include <common>
 #include <morphtarget_pars_vertex>
 attribute vec2 bounced;
 varying vec3 P,N,paint;
 varying vec2 indirect,st;
 void main(){
  vec3 objectNormal=normal,transformed=position;
  #include <morphnormal_vertex>
  #include <morphtarget_vertex>
  vec4 p=modelMatrix*vec4(transformed,1.);
  P=p.xyz;N=normalize(mat3(modelMatrix)*objectNormal);paint=color.rgb;st=uv;
  indirect=bounced;
  gl_Position=projectionMatrix*viewMatrix*p;
 }
`;
const fragment=`
 ${common}
 varying vec3 P,N,paint;
 varying vec2 indirect,st;
 uniform vec4 recipe;
 uniform sampler2D glaze;
 uniform float kind; uniform float tongues[6];
 const float pi=3.14159265;
 vec3 n,v,f0,base,matte;
 float rough,nv,metal;
 vec3 box(vec3 center,vec3 lumens,float radius){
  vec3 d=center-P;float dist=dot(d,d);vec3 l=d*inversesqrt(max(.001,dist));
  vec3 h=normalize(l+v);
  float nl=sat(dot(n,l)),nh=sat(dot(n,h)),lh=sat(dot(l,h));
  float t=radius*inversesqrt(dist+radius*radius);
  float a=clamp(rough*rough+t*.53,.047,1.),a2=a*a;
  float D=a2/(pi*s(nh*nh*(a2-1.)+1.));
  float k=.5*a,G=(nl/(nl*(1.-k)+k))/(max(.0001,nv*(1.-k)+k)*4.);
  vec3 color=f0+(1.-f0)*fifth(1.-lh);
  float fill=sat((dot(n,l)+t*.38)/(1.+.38*t));
  return (matte*fill/pi+D*G*color)*lumens/(dist+.42*radius*radius);
 }
 vec3 env(vec3 d,float a){
  float u=d.y;
  vec3 c=mix(vec3(.337,.126,.059),vec3(.159,.429,.592),smoothstep(-.45,.61,u));
  c+=vec3(1.214,.772,.31)*exp(-s((u-.053)/(.021+a*.39)));
  c+=vec3(.76,1.01,1.019)*exp(-s((d.x+.53)/(.025+a*.33)))*smoothstep(.27,.696,d.z);
  c+=vec3(1.,.726,.399)*exp(-s((d.z-.247)/(.041+a*.493)))*smoothstep(.24,.49,d.x);
  return c;
 }
 void main(){
  v=normalize(cameraPosition-P);
  n=normalize(N);if(!gl_FrontFacing)n=-n;
  base=paint;
  metal=recipe.r;rough=recipe.g;
  float emission=recipe.b;
  float ao=indirect.r;
  float warm=max(0.,indirect.g-.50196)*2.016,cool=max(0.,.50196-indirect.g)*2.;
  vec2 ax=P.xy+P.z*vec2(.837,-.115);
  float medium=texture2D(grain,ax*.0711).r-.5;
  vec3 tiny=texture2D(grain,ax*.394).rgb-.5;
  float tooth=recipe.a;
  if((kind>0.&&kind<4.)||kind==7.){
   base=pow(texture2D(glaze,st).rgb,vec3(2.17));ao=1.;
   if(kind==2.)base*=1.13;
  }
  if(kind==4.){
   float seam=.938+.114*sin(54.*P.y+2.64*medium)+.106*sin(118.*P.y+2.4*medium);
   base*=seam;
  }
  if(tooth>0.){
   n=normalize(n+tooth*.0877*tiny);
   rough=clamp(rough+tooth*(.083*medium+.071*tiny.g),.121,.779);
   base*=1.+tooth*(.072*medium+.192*tiny.g);
  }
  nv=max(.0001,dot(n,v));f0=mix(vec3(.044),base,metal);
  matte=(.99-metal*.852)*base;
  float occ=occlusion(P,n,.000494);
  float glint=fifth(1.-nv);
  vec3 envlight=env(reflect(-v,n),rough);
  vec3 ambient=mix(vec3(.184,.083,.058),vec3(.193,.326,.442),smoothstep(-.74,.994,n.y));
  float lit=.422+.578*awake;
  float lamp=.693+.414*awake+.063*strike;
  vec3 key=box(vec3(-13.14,21.73,11.34),vec3(1537.,1053.,677.),6.38)*(.33+.67*occ);
  vec3 sky=box(vec3(14.37,17.32,-12.2),vec3(947.,2346.,3418.),4.69);
  vec3 top=box(vec3(1.11,28.1,3.14),vec3(419.,521.,592.),3.437);
  vec3 body=box(vec3(-.638,4.342,19.34),vec3(254.,177.,139.),7.312);
  vec3 far=box(vec3(-19.,7.737,-8.24),vec3(376.,713.,1011.),6.123);
  vec3 ground=box(vec3(13.,3.1,8.089),vec3(174.,67.,28.),4.62);
  vec3 glow=box(sun,vec3(19.131,5.938,1.153)*lamp,.91)+box(pin,vec3(.77,.29,.047)*lamp,.137);
  vec3 spill=warm*warm*vec3(1.93,.646,.113)+cool*cool*vec3(.154,.81,1.112);
  vec3 c=(key+.867*sky+top+far+body+ground)*(.678+.362*lit)*(.145+.855*ao);
  c+=matte*(ambient*(.152+.796*ao)+spill*lamp)+glow*(.56+.44*ao);
  c+=mix(f0,vec3(.777,.826,.871),glint)*envlight*(.087+.439*ao);
  if(kind==1.){c=mix(c,c*.47+base*.381,.719);c*=.53+.47*occ;
   vec2 a=P.xz;float f=1.;
   for(int i=0;i<5;i++){
    float x=i==0?-4.632:i==1?-3.252:i==2?-.952:i==3?1.118:2.268;
    float d=i==1?.92:i==2?1.38:i==3?.69:.46;
    f*=.32+.68*smoothstep(.79*d,1.38*d,length(a-vec2(x,2.647)));
   }
   f*=.262+.738*smoothstep(.056,.68,max(abs(a.x-.19)-3.44,abs(a.y+3.924)-.843));
   f*=.257+.743*smoothstep(.164,.913,length(a-vec2(4.41,3.12)));
   f*=.246+.754*smoothstep(.58,1.178,length(a-vec2(-1.48,-.398)));
   c*=f;}
  if(kind==2.)c=.957*base+.136*c;
  if(kind==3.)c=.683*c+.409*base;
  if(kind==5.)c+=vec3(.037,.124,.148)*pow(1.-nv,3.)*(.338+.646*ao);
  if(kind==6.)c+=base*2.1*strike;
  if(kind==7.){
   float u=(.5-st.x)*5.36/.839+2.5;
   int i=int(clamp(floor(u+.5),0.,5.));
   float d=length(vec2(u-float(i),1.335*(st.y-.5)));
   float k=tongues[i]*(1.-smoothstep(.16,.455,d));
   c=.776*c+.27*base+2.37*k*(base+.241)*vec3(1.,.643,.112);
  }
  c+=emission*base*(lamp+.096*sin(1.17*age+P.x*4.243+P.y*2.39));
  if(kind!=2.){
   c*=.72+.084*awake;
   c+=.079*envlight*base*(.41+.59*glint);
  }
  float air=1.-exp(-.0011*length(cameraPosition-P));
  c=mix(c,vec3(.017,.023,.058),air);
  gl_FragColor=vec4(c,1.);
 }
`;
const emission={glaze:1.676,star:3.631,flame:4.276,candle:3.468,wick:2.61,tide:1.434};
export function surface(key,L,tex){
 let d=paints[key],kind=({chart:1,letter:2,dial:3,walnut:4,skin:5,flame:6,stamp:7})[key]||0;
 const recipe=new T.Vector4(d.metal,d.rough,emission[key]||0,d.grain||.184);
 return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,vertexColors:true,
  uniforms:{...L,glaze:U(tex[key]||tex.dial),kind:U(kind),recipe:U(recipe)},
  side:d.side===2?T.DoubleSide:T.FrontSide})
}
export function fleck(){
 const s=384,r=rnd(12913),data=new Uint8Array(s*s*4);
 for(let i=0;i<data.length;i++)data[i]=r()*256;
 const tex=new T.DataTexture(data,s,s,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex
}
const chamber=`
 ${common}
 varying vec2 plane;
 uniform mat4 viewRay,mirrorEye;
 uniform sampler2D mirrorPlate;
 vec3 room(vec3 d,vec2 uv){
  vec2 p=uv-.5;
  float narrow=smoothstep(.41,1.54,windowSize.x/windowSize.y);
  float hue=planeNoise(d.xy*4.3+d.zz*3.);
  vec3 core=vec3(.017,.053,.083);
  float q=exp(-2.4*s(p.x-.172)-3.2*s(p.y+.039));
  vec3 bg=core*(.373+q*1.31+(.31*sin(d.x*8.+d.z)+.39*hue));
  float beam=abs(d.x+.277*d.y+.494*d.z);
  bg+=vec3(.049,.113,.151)*exp(-s(beam*4.193))*(.297+.69*uv.y);
  float warm=exp(-s((p.x-.46)/.177)-s((p.y+.12)/.344));
  bg+=warm*vec3(.32,.123,.043)*(.49+.21*awake);
  float screen=abs(d.x-.124*d.y-.823*d.z);
  bg+=vec3(.116,.089,.047)*exp(-s((screen-.413)*12.3))*.57;
  bg+=vec3(.132,.231,.262)*exp(-s((p.x-.184)/.32))*exp(-s((p.y-.262)/.294))*(.327+.14*awake);
  bg+=vec3(.044,.019,.007)*sat(2.*(.941-uv.y));
  bg*=.68+.32*smoothstep(.0,.77,uv.x+.38*(1.-narrow));
  bg*=vec3(.317,.36,.43)*(.478+.133*awake);
  bg+=vec3(.003,.009,.016)*q;
  return mix(bg,vec3(.004,.011,.016)+bg*.197,flip);
 }
 void main(){
  vec2 uv=plane;
  vec3 ray=normalize((viewRay*vec4(2.*uv-1.,.66,1.)).xyz);
  vec3 c=room(ray,uv);
  if(ray.y<-.0002&&cameraPosition.y>.001&&flip<.985){
   float dist=(-.052-cameraPosition.y)/ray.y;
   vec3 p=cameraPosition+ray*dist;
   float mask=(1.-smoothstep(18.,38.,length(p.xz)))*(1.-flip);
   if(mask>.001){
    vec2 ax=vec2(p.x*.662+p.z*.247,p.z*11.);
    float fiber=planeNoise(ax*2.61+planeNoise(p.xz*2.7)*1.47);
    float grain=planeNoise(ax*.628);
    float worm=sin(.29*p.x+63.*p.z+grain*4.22);
    float hue=clamp(.711+.417*(fiber-.463)+.26*(grain-.51)+.097*worm,.21,1.1);
    float cover=length(p.xz*vec2(.1,.1467));
    float shadow=smoothstep(.821,1.311,cover);
    float dark=occlusion(p,vec3(0.,1.,0.),.0029);
    float edge=1.-smoothstep(0.,1.,abs(cover-1.12));
    vec3 floor=mix(vec3(.038,.012,.008),vec3(.226,.076,.031),hue);
    float pool=exp(-dot(p.xz,p.xz)*.00237);
    floor*=.181+.783*pool;
    floor*=.221+.411*dark+.416*shadow;
    vec4 r=mirrorEye*vec4(p,1.);
    vec2 st=r.xy/r.w*.5+.5;
    st+=.000871*(fiber-.5)*vec2(.643,1.43);
    vec4 image=textureLod(mirrorPlate,st,1.817+1.83*smoothstep(1.084,2.211,cover));
    float fres=.084+.241*fifth(max(0.,1.+ray.y));
    floor+=fres*image.rgb*vec3(.831,.933,.97)*(.38+.45*fiber);
    floor+=vec3(.031,.072,.086)*exp(-s((p.x-8.)*.081))*exp(-s((p.z+6.)*.041));
    floor+=vec3(.151,.062,.021)*exp(-s((p.x+7.)*.11)-s((p.z+6.)*.052));
    floor*=.074+.596*shadow;
    floor*=.618+.177*awake;
    floor=mix(floor,c,.019+.423*smoothstep(15.,31.,length(p.xz)));
    c=mix(c,floor,mask);
   }
  }
  gl_FragColor=vec4(c,1.);
 }
`;
export const backdrop=light=>screen(light,chamber);
const finish=`
 ${common}
 uniform sampler2D frame,depth;
 uniform vec4 focus;
 uniform float glow;
 varying vec2 plane;
 vec3 curve(vec3 q){
  q=max(vec3(0.),q-.00339);
  float Y=dot(q,vec3(.21,.718,.072));
  q=mix(q,vec3(Y),.128*smoothstep(.796,4.2,Y));
  vec3 a=q*(2.32*q+.115)/(q*(2.16*q+.79)+.174);
  return pow(max(a,vec3(.0)),vec3(.521,.521,.511));
 }
 float blur(vec2 uv){
  float f=texture2D(depth,uv).x;
  float d=(1.-f)/focus.x+f/focus.y;
  float b=(1./focus.z-d)*focus.w;
  if(f>.99999)b=1.67;
  return clamp(b,-26.,26.);
 }
 vec3 lens(vec2 uv,vec3 original){
  float center=blur(uv);
  float r=abs(center);
  if(r<.56)return original;
  vec3 q=textureLod(frame,uv,max(0.,log2(r*.571))).rgb*.876;
  float w=.876;
  vec2 p=vec2(0.,1.);
  for(int k=0;k<11;k++){
   p=mat2(-.737368878,.675490294,-.675490294,-.737368878)*p;
   vec2 st=uv+r*p*sqrt((float(k)+.53)/11.)/windowSize;
   vec3 c=textureLod(frame,st,max(0.,log2(r*.321))).rgb;
   float gain=(1.+.513*smoothstep(.41,1.337,max(max(c.r,c.g),c.b)));
   if(center>0.)gain*=smoothstep(-.9,r*.58+.196,blur(st));
   q+=c*gain;w+=gain;
  }
  return mix(original,q/w,smoothstep(.55,1.44,r));
 }
 void main(){
  vec2 uv=plane,xy=uv-.5;
  float v=dot(xy,xy);
  vec3 c=texture2D(frame,uv).rgb;
  vec2 fringe=(.116+.913*v)*xy/windowSize;
  c.r=texture2D(frame,uv+fringe).r;c.b=texture2D(frame,uv-fringe).b;
  c=lens(uv,c);
  vec3 b=vec3(0.);
  for(int j=0;j<4;j++){
   vec3 s=textureLod(frame,uv,2.4+float(j)*1.28).rgb;
   b+=max(vec3(0.),s-.146)*(.108-.018*float(j));
  }
  c+=b*vec3(1.003,.887,.738)*glow;
  c*=.856*(1.-.728*smoothstep(.027,.57,v));
  c=curve(c);
  c=vec3(.011,.016,.024)+.988*c;
  c+=.0219*(texture2D(grain,gl_FragCoord.xy/384.+.287*fract(dust*vec2(.23,.17))).r-.46);
  gl_FragColor=vec4(c,1.);
 }
`;
export const finalize=L=>screen(L,finish);
