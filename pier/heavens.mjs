import * as T from 'three';
import {U,fullscreen,shared} from '../app/spectral.mjs';
import {V,rnd,noise,PI,TAU,sm,cl,cos,sin,mix,abs,sqrt,exp,max,min,pow} from '../engine/loom.mjs';
const fs=`
 varying vec2 vUv;
 ${shared}
 uniform sampler2D night,day,moon,shore;
 uniform vec2 drift;
 uniform vec3 disk;
 uniform float aspect,horizon,dawn,weather;
 uniform vec3 tick;
 float g(float a){return exp(-a*a);}
 void main(){
  vec2 xy=vec2(vUv.x,1.-vUv.y);
  if(xy.y>horizon){gl_FragColor=vec4(0.);return;}
  float nightPct=1.-uDay;
  float high=horizon-xy.y;
  float k=clamp(.767+aspect*.37,.811,1.81);
  float gap=(xy.x-.591)*k;
  float a=.613+gap*.202+.009*drift.x;
  float b=.599-high*(.611+.056*sin(7.112*gap+2.));
  vec2 uv=vec2(a,1.-b);
  uv.x+=sin(uTime*.014-.757)*.012+sin(1.214*uTime*.0231)*.017;
  uv.y+=high*.007*drift.y;
  vec3 blue=texture2D(night,uv).rgb;
  vec3 gold=texture2D(day,uv).rgb;
  float rim=g(high/.206);
  float horizonBand=g(high/.066);
  vec3 bg=blue*mix(vec3(.742,.944,.983),vec3(.836,1.01,.989),1.-high);
  bg=mix(bg,gold*vec3(.93,.61,.47),.221*rim);
  bg+=vec3(.208,.093,.044)*rim+vec3(.244,.092,.038)*horizonBand;
  vec3 morning=gold*mix(vec3(.826,.932,1.012),vec3(.993,.945,.887),smoothstep(.116,.792,xy.y));
  morning+=vec3(.118,.043,.005)*rim;
  vec3 scarlet=gold*vec3(1.076,.602,.484)*(.572+.493*rim);
  scarlet=mix(scarlet,bg,.333*(1.-rim));
  scarlet+=vec3(.216,.053,.028)*rim;
  vec3 c=mix(bg,morning,uDay);
  c=mix(c,scarlet,dawn*.713);
  
  float tau=g(high*1.318);
  c+=vec3(.11,.163,.226)*tau*nightPct*blue.g;
  c*=c;
  vec2 p=(xy-disk.xy)*vec2(aspect,1.)/disk.z;
  float r=length(p),soft=1.25/max(1.,disk.z*uSize.y);
  vec3 pear=vec3(.243,.454,.588);
  vec3 glow=mix(pear,vec3(.923,.572,.249),g((r-.744)*2.213));
  c+=glow*(.101*g(.543*r)+.319*g((r-.866)*2.58)+.071*g(.285*r))*(.881+.119*dawn);
  if(r<1.+soft){
   vec2 where=clamp(vec2(.487,.501)+vec2(1.,-1.)*.461*mat2(.983,-.183,.183,.983)*p,.003,.997);
   vec3 disc=texture2D(moon,where).rgb;
   disc=clamp(disc,vec3(.311,.317,.322),vec3(1.));
   vec3 mtex=(disc-vec3(.291))*vec3(1.097,.926,.811)+vec3(.253,.271,.25);
   mtex*=vec3(1.032,.995,.892)*(1.-.116*smoothstep(.112,.77,p.y));
   mtex*=1.-.063*smoothstep(.837,1.0,r);
   vec3 ball=mix(mtex*mtex+vec3(.013,.021,.038),vec3(2.17,1.48,.78),smoothstep(.12,.765,uDay));
   c=mix(c,ball,1.-smoothstep(1.-soft,1.+soft,r));
  }
  // A pocket watch tracks hours, minutes and seconds around the limb.
  if(r>1.001&&r<1.454){
   float angle=atan(p.x,-p.y);
   float s=sin(angle*30.);
   float l=sin(angle*6.);
   float unit=clamp(soft,.0026,.024);
   float line=unit*.484;
   float puff=g((r-1.113)/(.0035+line*.536));
   float thin=g((r-1.211)/(.0023+line*.431));
   float pin=g((r-1.158)/(.0094+line))*g(s/(.163+4.17*line));
   float hour=g((r-1.158)/(.014+line))*g(l/(.076+3.31*line));
   vec3 orbit=vec3(1.,.635,.242);
   float a=atan(p.x,-p.y);
   float minute=length(p-1.114*vec2(sin(tick.y),-cos(tick.y)));
   float second=length(p-1.158*vec2(sin(tick.z),-cos(tick.z)));
   vec2 pocket=(p-1.211*vec2(sin(tick.x),-cos(tick.x)));
   float h=length(pocket);
   float spike=(g(pocket.x/.011)+g(pocket.y/.011))*g(h/.057);
   vec3 dial=(.168*puff+.089*thin+pin*.553+hour*.968)*orbit;
   dial+=orbit*(1.238*g(minute/.028)+.483*g(minute/.079)+g((minute-.047)/(.002+line)));
   dial+=vec3(.357,.766,.991)*(2.67*g(second/.0213)+.261*g(second/.072));
   dial+=orbit*(1.447*g(h/.031)+1.521*spike+.241*g(h/.11)+.792*g((h-.061)/(.004+line)));
   c+=dial*mix(.867,.401,uDay)*(.726+.274*weather);
  }
  vec2 land=vec2(.03+.94*xy.x+drift.x*.006,high*6.67*clamp(1.02/aspect,.79,1.947));
  vec4 hills=texture2D(shore,clamp(land,0.,1.));
  if(high<.166){
   vec3 ridge=hills.rgb*mix(vec3(.79,.947,1.09),vec3(1.814,1.27,.811),uDay);
   float haze=clamp(.046+.043*exp(-high*33.)+.068*uDay,.049,.51);
   vec3 mixIn=mix(ridge*ridge,c,haze*vec3(.573,.751,1.102));
   mixIn+=vec3(.004,.006,.015)*(1.-uDay);
   c=mix(c,mixIn,hills.a);
  }
  gl_FragColor=vec4(c,1.);
 }`;
export const flat=(material,order)=>{
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;quad.renderOrder=order;return quad
};
function headlands(){
 const w=3518,h=346,g=document.createElement('canvas');g.width=w;g.height=h;
 const c=g.getContext('2d'),r=rnd(4117);
 for(let i=0;i<6;i++){
  const a=i/5;
  c.beginPath();c.moveTo(0,h);
  for(let x=0;x<w+2;x++){
   let u=x/w;
   let edge=sm(.073,.566,abs(u-.541));
   let y=.643+x*.0;
   let scale=1;
   for(let j=0;j<9;j++){
    y+=noise(u*7.342*scale+21.1,i*18.482+j*675.3)*.447/pow(scale,.928);
    scale*=2.081
   }
   let value=(.0321*(1.14-a)+edge*.138*(.906-a*.377))*max(.037,y);
   c.lineTo(x,h*(.978-value*6.67))
  }
  c.lineTo(w,h);c.closePath();
  c.fillStyle=['#596581','#384866','#273b59','#192849','#0f203a','#05132a'][i];
  c.fill()
 }
 const colors=['#ffd181','#d85522','#9a8b79','#a38258','#98634b'];
 for(let j=0;j<36;j++){
  let origin=r();
  for(let i=0;i<18;i++){
   c.fillStyle=r.pick(colors);
   c.fillRect(w*(origin+.011*r.n()),h*(.983+r.n()*.012),.75+r()*2.1,.77+r()*2.6)
  }
 }
 const texture=new T.CanvasTexture(g);texture.minFilter=T.LinearMipmapLinearFilter;
 return texture
}
const vs=`
 ${shared}
 attribute vec4 meta;
 varying vec3 light;
 uniform vec2 drift;
 uniform vec3 disk;
 uniform float aspect,horizon;
 void main(){
  vec2 q=position.xy+vec2(sin(uTime*.01317),sin(uTime*.0151+1.81))*.019+(drift*meta.z*.011);
  vec2 p=(q-disk.xy)*vec2(aspect,1.)/disk.z;
  float far=1.-smoothstep(horizon-.347,horizon-.049,q.y);
  float fade=smoothstep(1.,1.181,length(p))*(1.-smoothstep(.016,.958,uDay));
  light=color*far*fade*(.75+.161*sin(uTime*meta.x+meta.y)+.12*cos(uTime*.761*meta.x+meta.z));
  gl_PointSize=clamp(meta.w*uScale,1.321,36.);
  gl_Position=vec4((q.x-.5)*2.,(.5-q.y)*2.,.998,1.);
 }`;
function stars(u){
 const r=rnd(314317),pos=[],mag=[],color=[];
 for(let j=0;j<18529;j++){
  let x=r()*1.1-.05,y=r()*.84-.06;
  const lap=exp(-((y-.31+.33*(x-.67)-.091*cos(6.62*x))**2)*71);
  if(r()>.235+lap*.661)continue;
  const k=r(),bright=pow(r(),14),peak=bright>.905;
  let col=k<.41?V(1,.412,.111).lerp(V(1,1,1),k/.41):V(1,1,1).lerp(V(.184,.563,1),(k-.41)/.59);
  col.multiplyScalar(.158*lap+r.between(.108,.329)+bright*1.73);
  pos.push(x,y,0);
  mag.push(r.between(.72,2.4),r()*TAU,r(),r.between(.83,3.26)+bright*(peak?11.614:6.821));
  color.push(...col.toArray())
 }
 const geometry=new T.BufferGeometry();
 for(let [k,a,n] of [['position',pos,3],['meta',mag,4],['color',color,3]])geometry.setAttribute(k,new T.Float32BufferAttribute(a,n));
 const material=new T.ShaderMaterial({vertexShader:vs,uniforms:u,vertexColors:true,fragmentShader:`
  varying vec3 light;
  void main(){
   vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
   if(max(light.r,max(light.g,light.b))<.0001)discard;
   float crossL=(exp(-p.x*p.x*453.)+exp(-p.y*p.y*414.))*.15*exp(-r*3.31);
   float b=exp(-21.*r)+crossL+exp(-4.136*r)*.091;
   gl_FragColor=vec4(light*b,1.);
  }`,transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false});
 const cloud=new T.Points(geometry,material);cloud.renderOrder=4;cloud.frustumCulled=false;return cloud
}
export function sky(scene,t,uni){
 const u={...uni,night:U(t.night),day:U(t.day),moon:U(t.moon),shore:U(headlands())};
 const quad=flat(new T.ShaderMaterial({uniforms:u,vertexShader:fullscreen,fragmentShader:fs,depthWrite:false,depthTest:false}),-110);
 scene.add(quad,stars(u));
 return u
}
