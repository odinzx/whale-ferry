// A single handwritten character, or one short line, becomes a swarm of points.
// The last few motes fly into the sun. The envelope never leaves the device.
import * as T from 'three';
import {V,PI,TAU,cos,sin,sm,cl,min,max,mix,rnd,sqrt,pow,exp,abs,bell,mod} from '../engine/loom.mjs';
import {U,shared} from './spectral.mjs';
import {serif} from './instruments/brass.mjs';
export function units(str){
 if(typeof Intl!=='undefined'&&Intl.Segmenter){
  const x=new Intl.Segmenter('zh',{granularity:'grapheme'});return Array.from(x.segment(str),p=>p.segment)
 }
 return Array.from(str);
}
export function proper(str){
 return units(String(str??'').replace(/[\u0000-\u001F\u007F\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,18).join('')
}
export function makeLines(s,limit=12){
 const a=units(s);
 if(a.length<=limit)return [s];
 const p=a.length/2;
 let j=Math.ceil(p),dist=100;
 for(let i=0;i<a.length-1;i++){
  if(!/[，。；！？、—– ,.?!]/.test(a[i]))continue;
  if(i<p-3||i>p+2||i+1>limit||a.length-i-1>limit)continue;
  if(abs(i+1-p)<dist){j=i+1;dist=abs(i+1-p)}
 }
 return [a.slice(0,j).join('').trim(),a.slice(j).join('').trim()];
}
export function wordArray(s,compact,hand){
 const lines=makeLines(s,compact?10:13),scale=166;
 const C=document.createElement('canvas'),g=C.getContext('2d',{willReadFrequently:true}),style='600 '+scale+'px '+serif;
 const w=(line)=>max(1,g.measureText(line).width+max(0,units(line).length-1)*.108*scale);
 g.font=style;
 let width=hand?hand.naturalWidth:Math.ceil(max(...lines.map(w))+scale*.3),height=hand?hand.naturalHeight:Math.ceil(lines.length*scale*1.284);
 C.width=width;C.height=height;
 if(hand)g.drawImage(hand,0,0,width,height);
 else{
  g.font=style;g.fillStyle='#fff';g.textBaseline='middle';
  lines.forEach((line,j)=>{
   const y=(j+.5)*scale*1.284;
   let x=(width-w(line))*.5;
   for(let u of units(line)){g.fillText(u,x,y);x+=g.measureText(u).width+.108*scale}
  });
 }
 const data=g.getImageData(0,0,width,height).data;
 let covered=0;
 for(let i=3;i<data.length;i+=4)if(data[i]>92)covered++;
 let goal=cl(covered*.123,8400,compact?16172:24261),r=rnd(37917);
 const xyz=[],random=[],velocity=[],pigment=[];
 for(let i=0;i<width*height;i++){
  let alpha=data[i*4+3];if(alpha<16||r()*covered>goal*alpha/255)continue;
  let x=i%width,y=(i/width)|0;
  let w=(x+.95*r())/width,h=(y+.95*r())/height;
  xyz.push(w-.5,.5-h,r());
  random.push(r(),r(),r(),r());
  // Leave the handmade title in gold. Preserve colour glyphs such as a
  // sunrise or flower, whose silhouettes alone could be a solid square.
  if(hand)pigment.push(255,255,255);
  else pigment.push(data[i*4],data[i*4+1],data[i*4+2]);
  velocity.push(r.n(),r.n(),r.n())
 }
 return {xyz,random,velocity,pigment,width,height,lines:lines.length}
}
const vert=`
 ${shared}
 attribute vec4 bits;
 attribute vec3 wind,ink;
 uniform float age,inkOpacity;
 uniform vec2 uSource,uTarget,uExtents,uAnchor;
 varying vec3 color;
 void main(){
  vec2 glyph=vec2(.5)+uAnchor+position.xy*uExtents;
  float t=age;
  float d=t-.296-.622*(position.x+.5)-bits.y*.629;
  float travel=smoothstep(0.,1.899,d);
  float depart=smoothstep(.0,1.055,t-4.633-.559*bits.w-.211*position.x);
  vec2 g=mix(uSource,glyph,travel);
  float bow=sin(3.14159*travel);
  float fine=.000894+.0031*pow(bits.z,9.);
  g+=vec2(.032*sin(wind.x*4.1+t*3.47)+.113*wind.y,.129+.082*wind.x)*bow;
  g+=fine*vec2(sin(t*1.742+bits.x*6.283),cos(t*1.387+bits.y*6.283));
  g=mix(g,uTarget,depart);
  g+=sin(3.14159*depart)*vec2(.112*wind.z+.096*cos(t*4.+bits.x*4.71),.057*wind.x+.027*sin(17.*bits.x+t*3.14));
  float energy=smoothstep(.032,.387,d)*(1.-smoothstep(.5,1.,depart));
  energy*=.65+.48*sin(t*(2.58+bits.z)+bits.x*6.283)*sin(t*3.141+bits.y*12.5);
  vec3 hue=mix(vec3(.238,.691,.978),vec3(1.074,.461,.093),smoothstep(.0,.787,position.z));
  hue=mix(hue,vec3(1.,.879,.519),.7*travel);
  float chroma=1.-min(ink.r,min(ink.g,ink.b));
  vec3 dye=ink*ink*(.811+.201*bits.w);
  hue=mix(hue,dye,smoothstep(.022,.169,chroma)*travel*(1.-depart));
  color=hue*(.133+.863*bits.z*bits.z)*energy*inkOpacity;
  float size=mix(2.948,6.843,bits.y)*(.673+.327*travel);
  if(bits.x<.037){size=14.61;color*=.358;}
  gl_PointSize=size*max(.543,uScale);
  gl_Position=vec4(g*2.-1.,.2,1.);
 }`;
const frag=`
 varying vec3 color;
 void main(){
  vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);
  if(r>1.)discard;
  gl_FragColor=vec4(color*(exp(-r*5.63)+.166*exp(-r*2.53)),1.);
 }`;
export class LetterCloud{
 constructor(theatre,hand){
  this.th=theatre;this.hand=hand;this.unif={...theatre.world,age:U(0),inkOpacity:U(1),uSource:U(new T.Vector2()),uTarget:U(new T.Vector2()),uExtents:U(new T.Vector2()),uAnchor:U(new T.Vector2())};
  this.mat=new T.ShaderMaterial({uniforms:this.unif,transparent:true,depthTest:false,depthWrite:false,vertexShader:vert,fragmentShader:frag,blending:T.AdditiveBlending});
  this.mesh=null;this.value=null;this.compact=false;
 }
 update(s){
  let age=s.letters;
  if(age==null||age>6.889||age<0){if(this.mesh)this.mesh.visible=false;return}
  const th=this.th,ratio=th.w/th.h,narrow=ratio<1;
  if(!this.mesh||this.value!==s.words||this.compact!==narrow){
   const used=s.words||'早。',m=this.data=wordArray(used,narrow,!s.words&&this.hand);
   this.value=s.words;this.compact=narrow;
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(m.xyz,3));
   g.setAttribute('bits',new T.Float32BufferAttribute(m.random,4));
   g.setAttribute('wind',new T.Float32BufferAttribute(m.velocity,3));
   g.setAttribute('ink',new T.Uint8BufferAttribute(m.pigment,3,true));
   if(this.mesh){this.mesh.geometry.dispose();this.mesh.geometry=g}
   else{this.mesh=new T.Points(g,this.mat);this.mesh.renderOrder=38;this.mesh.frustumCulled=false;th.scene.add(this.mesh)}
  }
  this.mesh.visible=true;
  const v=this.unif,p=th.point('vent'),q=th.point('solar'),d=this.data;
  v.age.value=age;v.inkOpacity.value=s.inkOpacity??1;
  const blank=!s.words;
  const spec=s.starLetter;
  const hh=spec&&!blank?spec.h*d.lines:blank?(narrow?.159:.208):((narrow?.088:.107)*d.lines);
  const w=max(.048,min(spec?.max??(narrow?.854:.768),hh*d.width/d.height/ratio));
  v.uExtents.value.set(w,w*ratio*d.height/d.width);
  v.uAnchor.value.set(spec?.x??(blank?-.077:0),spec?.y??(narrow?.212:.263));
  v.uSource.value.set(p.x/th.w,1-p.y/th.h);v.uTarget.value.set(q.x/th.w,1-q.y/th.h);
 }
}
