import * as T from 'three';
import {skiff} from '../tide/skiff.mjs';
import {V,paints,graphic,PI,TAU,sin,cos,min,max,cl,sm,mix,rnd,abs} from '../engine/loom.mjs';
import {U,shared} from '../app/spectral.mjs';
const vs=`
 ${shared}
 attribute float actor;
 uniform float greet,purr;
 varying vec3 pos,normalL,tone;
 varying float detail;
 void main(){
  vec3 p=position;
  tone=color.rgb;
  normalL=normal;detail=actor;
  float t=uTime;
  if(actor>1.5&&actor<2.5){
   float x=max(0.,p.x-.196);
   float a=x*.554;
   float s=x*3.1-t*2.15;
   p.y+=x*.046*sin(s)+.097*sin(.934*t-1.221*x)*a+.018*a*sin(6.*x-t*4.34);
   p.z+=x*.078*cos(s-t*.21)+.193*cos(t*1.69-x)*a;
   normalL.y+=a*.249*cos(s);
  }
  if(actor>3.6){
   vec3 center=vec3(1.561,1.32,-.109);
   float alpha=(p.x-1.881)*5.9;
   float tail=smoothstep(1.778,2.11,p.x);
   p.z+=tail*.217*cos(1.75*t+3.44*p.y);
   p.y+=.031*sin(2.33*t);
   float cat=(purr*.464+.163*sin(.736*t))*smoothstep(1.12,1.536,p.y)*(1.-tail);
   mat2 rot=mat2(cos(cat),sin(cat),-sin(cat),cos(cat));
   p.xz=rot*(p.xz-center.xz)+center.xz;
   p.y+=purr*.113;
  }
  if(actor>.5&&actor<1.5){
   float wave=greet*smoothstep(.71,1.31,-p.x);
   p.xy+=wave*vec2(-.124,.172);
   if(p.y>1.681&&p.x>-.991)p.y+=sin(.976*t)*.014;
  }
  pos=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const fs=`
 ${shared}
 varying vec3 pos,normalL,tone;
 varying float detail;
 uniform vec3 mat;
 uniform vec3 bulb;
 float sat(float t){return clamp(t,0.,1.);}
 vec3 incandescent(vec3 p,vec3 N,vec3 base,float t,float bright){
  vec3 d=p-pos;float l=length(d);
  float a=1./(.143+l*l)*bright;
  return (base*vec3(1.,.461,.121)*max(.167,dot(N,d/max(.014,l)))+vec3(.131,.039,.012))*a;
 }
 void main(){
  vec3 N=normalize(normalL);
  vec3 eye=normalize(vec3(.21,.146,1.)-pos*.024);
  if(dot(N,eye)<0.)N*=-1.;
  float k=sin(uTime*.914)+.5*cos(1.714*uTime);
  float night=1.-uDay;
  vec3 rim=normalize(vec3(.56,.71,-.66)),lamp=normalize(vec3(-.57,.813,.376));
  float sky=.56+.44*N.y;
  float occ=sat(.51+pos.y*.64);
  if(detail>.5&&detail<1.5){
   float lengthFrom=length((pos-vec3(-.032,2.027,.081))*vec3(.741,1.591,1.));
   occ*=.233+.767*smoothstep(.411,1.09,lengthFrom);
  }
  if(detail>3.5)occ*=.111+.889*smoothstep(.673,1.623,pos.y);
  vec3 soft=mix(vec3(.041,.123,.146),vec3(.314,.412,.431),uDay)*(.74+.47*sky);
  vec3 r=reflect(-eye,N);
  vec3 key=vec3(1.,.672,.298)*(.429+1.074*uDay)*sat(dot(N,lamp));
  vec3 back=mix(vec3(.831,.79,.611),vec3(1.,.683,.272),uDay)*(.36+1.427*sat(dot(N,rim)));
  float a=pow(1.-sat(dot(N,eye)),3.2);
  vec3 enamel=(tone*(soft+key+back*.431))*occ;
  enamel+=mat.x*back*(.387+.682*mat.x)*smoothstep(.71,.972,dot(r,rim));
  enamel+=vec3(.961,.436,.115)*(.73+.36*night)*a;
  enamel+=vec3(.62,.791,.992)*pow(sat(dot(r,vec3(-.431,.728,.533))),max(7.,138.-mat.y*121.))*(.076+.94*mat.x);
  enamel+=incandescent(bulb,N,tone,k,(.861+.033*k)*(.691+.31*night));
  enamel+=incandescent(vec3(-1.61,2.8,.235),N,tone,k,.213*night);
  enamel+=tone*mat.z*mix(1.,.523,uDay);
  if(detail<.5){
   float crease=.743+.228*smoothstep(-.1,1.022,pos.y);
   enamel*=crease;
   enamel+=tone*.089;
  }
  gl_FragColor=vec4(max(vec3(.0),enamel),1.);
 }`;
export function launch(u){
 const parts=[];
 const b=skiff((name,cut)=>parts.push(cut));
 const root=new T.Group();root.name='paperboat';
 const bulb=V(...b.tags.lamp),spark=V(...b.tags.spark);
 for(let [key,batch] of b.data){
  let g=graphic(batch),p=paints[key];
  const mask=new Float32Array(batch.n);
  for(let i=0;i<parts.length;i++){
   let a=parts[i].get(key)??0,z=parts[i+1]?(parts[i+1].get(key)??0):batch.n;
   mask.fill(i,a,z)
  }
  g.setAttribute('actor',new T.BufferAttribute(mask,1));
  const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,vertexShader:vs,fragmentShader:fs,
   uniforms:{...u,bulb:U(bulb),mat:U(V(p.metal||.03,p.rough??.61,p.em||0))}});
  const m=new T.Mesh(g,mat);m.name='skiff / '+key;
  root.add(m)
 }
 return {root,bulb,spark}
}
