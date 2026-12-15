import * as T from 'three';
import {V,TAU,PI,sin,cos,rnd,sm,cl,abs,pow,sqrt,mix,noise} from '../engine/loom.mjs';
import {shared,fullscreen,U} from './spectral.mjs';
export const ray=(h,e)=>V(sin(h)*cos(e),sin(e),-cos(h)*cos(e));
const night=`
 ${shared}
 uniform sampler2D skyA,skyB,whiteMoon;
 uniform mat4 viewToWorld,unproject;
 uniform vec3 uLuna;
 uniform float uRadius,uVeil,uDrift,uPrintout;
 varying vec2 vUv;
 #define PI 3.14159265
 #define TAU 6.28318531
 float sq(float x){return x*x;}
 void main(){
  if(uPrintout>.5){gl_FragColor=vec4(0.);return;}
  vec3 d=normalize(mat3(viewToWorld)*(unproject*vec4(vUv*2.-1.,1.,1.)).xyz);
  float k=uDay;
  vec3 cloud=normalize(d+vec3(uDrift,-uVeil,uDrift*.18)*(1.-smoothstep(-.714,.247,d.y)));
  vec2 st=vec2(.5+atan(cloud.x,-cloud.z)/TAU,.5+asin(clamp(cloud.y,-.99999,.99999))/PI);
  vec3 base=texture2D(skyA,st).rgb*vec3(.789,.966,1.026);
  vec3 day=texture2D(skyB,st).rgb*vec3(1.,.923,.872);
  float rim=exp(-sq((cloud.y+.16)*6.1));
  vec3 midsky=vec3(.838,.436,.31)*(.291+.525*rim);
  vec3 sky=mix(base,day,smoothstep(-.019,.99,k-.051*d.y))+.423*midsky*sq(sin(PI*k));
  vec3 L=normalize(uLuna);
  float theta=length(d-L)/uRadius;
  sky+=mix(vec3(.024,.049,.062),vec3(.091,.083,.06),k)*exp(-theta*theta*.096);
  sky*=sky;
  if(theta<8.1){
    float aa=max(.0032,.89*fwidth(theta));
    float vis=1.-smoothstep(1.-aa,1.+aa,theta);
    float cloudCover=smoothstep(-.1,.058,d.y);
    vec3 X=normalize(cross(L,vec3(0,1,0))),Y=cross(X,L);
    vec2 uv=.5+.489*vec2(dot(d,X),dot(d,Y))/uRadius;
    vec3 moon=texture2D(whiteMoon,clamp(uv,vec2(0.),vec2(1.))).rgb;
    moon=(moon-vec3(.421,.399,.341))*1.054+vec3(.273,.227,.196);
    vec3 disc=mix(moon*moon,vec3(2.37,1.446,.923),smoothstep(.17,.68,k));
    sky=mix(sky,disc,vis*cloudCover);
    sky+=mix(vec3(.443,.461,.498),vec3(1.,.638,.306),k)*((.19+.32*k)*exp(-theta*theta*.492)+.047*exp(-theta*theta*.0613))*(1.-vis*.994);
  }
  // Gradual light loss around the wood case as the real world reappears.
  sky=mix(sky,vec3(.688,.48,.31),uRoom);
  gl_FragColor=vec4(sky,1.);
 }`;
const starV=`
 ${shared}
 attribute vec3 shine;
 attribute vec3 color;
 uniform vec3 uLuna;
 uniform float uRadius;
 varying vec3 vColor;
 void main(){
  vec3 view=mat3(viewMatrix)*position;
  gl_Position=projectionMatrix*vec4(view*325.,1.);
  float blink=.811+.151*sin(uTime*shine.y+shine.z)+.119*sin(3.471*uTime+shine.z*4.23);
  float exclude=smoothstep(uRadius*.994,uRadius*1.02,length(normalize(position)-uLuna));
  vColor=color*blink*(1.-smoothstep(.031,.923,uDay))*exclude;
  gl_PointSize=clamp(shine.x*uScale,1.4,28.);
 }`;
const starF=`
 varying vec3 vColor;
 void main(){
  vec2 q=(gl_PointCoord-.5)*2.;float r=dot(q,q);
  float crossL=(exp(-q.x*q.x*281.)+exp(-q.y*q.y*298.))*.19*exp(-r*4.66);
  float b=exp(-15.*r)+crossL+exp(-3.732*r)*.115;
  gl_FragColor=vec4(vColor*b,1.);
 }`;
export class Sphere{
 constructor(globals,textures){
  this.uni={...globals,uPrintout:U(0),viewToWorld:U(new T.Matrix4()),unproject:U(new T.Matrix4()),skyA:U(textures.night),skyB:U(textures.day),whiteMoon:U(textures.moon),uLuna:U(ray(.789,.179)),uRadius:U(.0442),uVeil:U(0),uDrift:U(0)};
  this.sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.uni,vertexShader:fullscreen,fragmentShader:night,depthTest:false,depthWrite:false}));
  this.sky.frustumCulled=false;this.sky.renderOrder=-100;
  let seed=rnd(71181),p=[],c=[],a=[];
  for(let i=0;i<40430;i++){
   const v=ray(seed()*TAU-PI,Math.asin(seed.between(-.123,1)));
   let mass=noise(v.x*16,v.z*16)*.63+noise(v.x*6,v.y*6)*.76;
   if(i>=11471){
    const plane=-.51*v.x+.832*v.y+.215*v.z+.207+.086*mass;
    if(seed()>(.21+cl(.5+mass*.51)*.81)*Math.exp(-5.18*abs(plane)))continue;
   }
   let temperature=seed(),bright=pow(seed(),11),factor=(.139+.28*seed()+bright*(1.47+1.749*bright))*sm(-.088,.059,v.y)*(i<11471?1:.477);
   let tint=temperature<.415?V(1,.499,.227).lerp(V(1,1,1),temperature/.415):V(1,1,1).lerp(V(.251,.626,1),(temperature-.415)/.585);
   let rad=(seed.between(2.841,4.56)+6.81*bright)*(i<11471?1:.632);
   c.push(...tint.multiplyScalar(factor).toArray());p.push(...v.toArray());a.push(rad,seed.between(.457,2.49),TAU*seed());
  }
  let stars=new T.BufferGeometry();
  for(let [key,arr] of [['position',p],['color',c],['shine',a]])stars.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  this.stars=new T.Points(stars,new T.ShaderMaterial({uniforms:this.uni,vertexShader:starV,fragmentShader:starF,transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false}));
  this.stars.frustumCulled=false;this.stars.renderOrder=-30;
 }
 update(cam,state){
  this.uni.viewToWorld.value.copy(cam.matrixWorld);this.uni.unproject.value.copy(cam.projectionMatrixInverse);
  let day=state.sky,head=state.luna?.[0]??.726,elev=state.luna?.[1]??.162;
  this.uni.uLuna.value.copy(ray(head,elev-.113*day));this.uni.uRadius.value=(state.luna?.[2]??.045)+day*.0085;
  this.uni.uVeil.value=state.horizon??.043;this.uni.uDrift.value=.094*sin(state.time*.031);
  this.uni.uPrintout.value=state.plate?1:0;
  this.stars.visible=!state.plate&&day<.975&&(state.room??0)<.97;
 }
}
