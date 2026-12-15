import * as T from 'three';
import {fullscreen,U,shared} from '../app/spectral.mjs';
import {V,rnd,cos,sin,TAU,max,min,mix,cl} from '../engine/loom.mjs';
import {flat} from './heavens.mjs';
const waves=`
 varying vec2 vUv;
 ${shared}
 uniform sampler2D scene,grain;
 uniform vec2 lamp,skiff;
 uniform vec3 disk;
 uniform float aspect,horizon,breadth,dawn;
 uniform vec4 rings[10];
 uniform vec4 falling[4];
 uniform vec2 vent;
 float g(float x){return exp(-x*x);}
 float cv(float z){return clamp(z,0.,1.);}
 vec4 field(vec2 p){return texture2D(grain,p);}
 vec2 sines(vec2 q,float t,float far){
  float a=1.49*q.x+.271*q.y+1.632*t+.317*sin(.786*q.x+q.y*.694-.441*t);
  float b=-.593*q.x+1.067*q.y-1.337*t;
    a+=sin(.611*q.y+t*.223)*1.116+.7*sin(q.x*.843+q.y*.923);
  b+=sin(q.x*.863+q.y*.773-t*.411)*.846+.41*sin(q.x*1.074-q.y*.781);
  vec2 n=vec2(cos(a)*.313-.213*cos(b),.183*cos(a)+.371*cos(b));
  vec2 p=(q+vec2(t*.534,t*.217))*.00721;
  vec2 m=(q-vec2(t*.316,t*.753))*.0169;
  vec2 r=vec2(q.y,-q.x)*.0587+vec2(-.031,.019)*t;
  n+=(field(p).rg-.5)*1.606+(field(m).ba-.5)*1.31;
  n+=(field(r).ar-.5)*(.69+.427*far);
  return n;
 }
 vec3 readView(vec2 q,float bias){
  return textureLod(scene,clamp(vec2(q.x,1.-q.y),0.,1.),max(0.,bias)).rgb;
 }
 vec2 mercator(vec2 p){
  return vec2((p.x-.5)*aspect,1.)*(.817/max(p.y-horizon,.001));
 }
 vec3 reflectWater(vec2 q){
  float t=uTime*.711,dy=max(.0001,q.y-horizon);
  float close=smoothstep(.003,.118,dy),far=1.-smoothstep(.01,.073,dy);
  vec2 hit=mercator(q);
  vec2 ship=mercator(skiff);
  vec2 diff=hit-ship;
  float span=breadth*aspect*ship.y;
  float radius=length(diff*vec2(1.,.621))/span;
  vec2 P=hit*vec2(3.81,3.314);
  vec2 slope=sines(P,t,far);
  vec4 chaff=texture2D(grain,vec2(q.x*1.982,q.y*9.45)+vec2(t*.046,0.));
  float spit=(chaff.g-.5)*.048;
  float cur=radius+spit*.577;
  float fade=g(radius*.89)*smoothstep(.064,.231,cur);
  float swell=cos(cur*33.71-t*2.871)*fade;
  slope+=normalize(diff+vec2(.0001))*swell*.793;
  float heart=0.;
  for(int i=0;i<10;i++){
   if(rings[i].w<.003)continue;
   vec2 delta=hit-mercator(rings[i].xy);
   float size=length(delta*vec2(1.,.441));
   float age=rings[i].z;
   float d=size*1.033-age*2.743;
   float a=rings[i].w*g(d/.439)*cos((size-age*1.739)*22.2);
   slope+=a*1.671*normalize(delta+.001);
   heart+=pow(abs(a),1.851);
  }
  slope*=.637+.281*close;
  vec2 tex=q+vec2(.026,-.151)*slope;
  tex.y=horizon-dy+.002-slope.y*.191;
  float colat=horizon-tex.y;
  vec2 above=vec2(tex.x,min(tex.y,horizon-.001));
  vec3 mirror=readView(above,1.27+.641*close+2.984*far);
  vec3 blue=mix(vec3(.002,.009,.033),vec3(.004,.031,.041),close);
  vec3 warm=vec3(.684,.387,.164);
  vec3 glint=mix(vec3(.383,.781,.961),vec3(1.241,.733,.283),uDay);
  vec3 lake=mix(blue,vec3(.031,.073,.091),uDay);
  lake+=mirror*mix(vec3(.231,.361,.447),vec3(.622,.589,.564),uDay)*smoothstep(-.111,.142,colat);
  float blueLight=(.014+.025*g((q.x-.237)*3.51))*smoothstep(-.183,.297,colat);
  lake+=vec3(.174,.716,1.123)*blueLight;
  float stair=g((q.x-disk.x)*aspect/(.139+.761*dy));
  float moon=length((above-disk.xy)*vec2(aspect,1.));
  float ray=1.-smoothstep(.384*disk.z,1.523*disk.z,moon);
  float sun=(ray*ray+.083*smoothstep(-.09,.284,colat))*stair;
  lake+=mix(vec3(.619,.716,.583),vec3(.964,.631,.273),uDay)*sun*(.661+1.584*uDay);
  float wet=chaff.r+.261*slope.x-.083*chaff.g;
  float edge=smoothstep(.528,.981,swell)*(.135+.781*wet);
  lake+=vec3(.196,.573,.712)*edge*.461;
  lake+=smoothstep(.911,1.264,wet)*glint*(.091+.483*stair)*(.63+.363*uDay);
  lake+=vec3(.967,.822,.491)*heart*.277*(.64+chaff.b*.89);
  float m=(q.y-skiff.y);
  float reflectAbove=max(0.,m);
  float wr=skiff.y-horizon;
  float near=smoothstep(0.,wr,reflectAbove);
  float envelope=1.-smoothstep(.223*breadth,.51*breadth,abs(q.x-skiff.x));
  lake*=1.-g(m/(breadth*aspect*.049))*envelope*.581;
  // Mirror the skiff in its own depth plane. The object's distance is close
  // enough that mirroring about the horizon would not be appropriate.
  vec2 tr=vec2(q.x+breadth*(.037*slope.x+.07*spit)*near,skiff.y-reflectAbove*(1.+.211*slope.y+.301*(chaff.b-.5)));
  float valid=smoothstep(-.001,.004,m)*envelope*(1.-smoothstep(breadth*aspect*.131,breadth*aspect*.52,m));
  lake=mix(lake,readView(tr,1.21+near*1.439)*vec3(.154,.241,.331),valid*.68);
  float shadow=(1.-smoothstep(.497,.982,uDay));
  float x=(lamp.x-q.x)/breadth+.046*slope.x+.713*spit;
  float L=shadow*g(x/(.046+.433*reflectAbove))*g(reflectAbove/.146);
  float lines=smoothstep(-.67,.84,slope.y)*smoothstep(-.871,.03,slope.x);
  vec3 copper=vec3(1.,.327,.049);
  lake+=copper*smoothstep(-.02,.006,m)*(L*(.491+1.537*lines)*(.381+.619*chaff.a)+.127*shadow*g(x/.216)*g(reflectAbove/.109));
  vec3 mist=mix(vec3(.0123,.0287,.0662),vec3(.301,.193,.119),uDay);
  lake=mix(lake,mist,far*(.548+.324*far));
  lake+=vec3(.316,.17,.074)*g(dy/.014)*dawn;
  return max(vec3(.0),lake);
 }
 void main(){
  vec2 q=vec2(vUv.x,1.-vUv.y);
  vec3 c=texture2D(scene,vUv).rgb;
  float pixel=1.61/uSize.y;
  if(q.y>horizon-pixel){
   vec3 sea=reflectWater(q);
   float hull=1.-smoothstep(skiff.y-.002,skiff.y+.006,q.y);
   float where=clamp(hull*texture2D(scene,vUv).a,0.,1.);
   c=mix(c,sea,smoothstep(horizon-pixel,horizon+pixel,q.y)*(1.-where));
  }
  vec2 dist=(q-lamp)*vec2(aspect,1.)/max(.001,breadth*aspect);
  float d=length(dist);
  c+=vec3(1.,.271,.034)*(.69*g(d/.073)+.109*g(d/.164)+.444*g(d/.028))*(1.-.861*uDay);
  for(int j=0;j<4;j++){
   if(falling[j].w<=0.)continue;
   vec2 v=(q-falling[j].xy)*vec2(aspect,1.);
   float f=falling[j].z;
   float r=length(v);
   vec2 dir=vec2(cos(f),sin(f));
   float s=dot(dir,v);
   float dd=dot(vec2(-dir.y,dir.x),v);
   float taper=smoothstep(-.274,.0,s)*(1.-smoothstep(.001,.007,s));
   c+=vec3(1.,.77,.316)*falling[j].w*(g(dd/.000761)*taper*.34+1.447*g(r/.0024)+.266*g(r/.0081)+.051*g(r/.029));
  }
  gl_FragColor=vec4(c,1.);
 }`;
function flakes(){
 const n=418,a=new Uint8Array(n*n*4),r=rnd(29539);
 for(let i=0;i<a.length;i++)a[i]=Math.floor(r()*255);
 const image=new T.DataTexture(a,n,n,T.RGBAFormat,T.UnsignedByteType);
 image.wrapS=image.wrapT=T.RepeatWrapping;image.minFilter=T.LinearMipmapLinearFilter;image.magFilter=T.LinearFilter;
 image.generateMipmaps=true;image.needsUpdate=true;
 return image
}
export function sea(gl,uni,float){
 const type=float?T.HalfFloatType:T.UnsignedByteType;
 const upper=new T.WebGLRenderTarget(8,8,{type,depthBuffer:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true});
 const field=flakes(),cover=new T.Scene();
 const mat=new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader:waves,depthTest:false,depthWrite:false,uniforms:{...uni,grain:U(field),scene:U(upper.texture)}});
 cover.add(flat(mat,0));
 return {upper,cover,field,mat}
}
