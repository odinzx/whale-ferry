// A letter starts at the postman's wrist. Seven little paper carp take
// it into orbit. Dragging replaces their flight plan with your own writing.
import * as T from 'three';
import {V,PI,TAU,Part,Bench,graphic,rnd,cos,sin,atan2,max,min,hypot,mix,sm,cl,exp,pow,mod,abs} from '../engine/loom.mjs';
import {kite} from '../engine/shoal.mjs';
const white=`
 uniform float uTime;
 varying vec3 paper,N;
 varying vec2 uv0;
 void main(){
  mat4 frame=modelViewMatrix*instanceMatrix;
  vec3 local=position;
  float k=smoothstep(.016,1.01,local.x);
  float q=instanceMatrix[3].y*4.+instanceMatrix[3].x*.266;
  local.z+=k*.281*sin(7.08*uTime+q-3.416*local.x);
  local.y+=.045*k*cos(4.311*uTime+1.351*local.x-q);
  gl_Position=projectionMatrix*frame*vec4(local,1.);
  N=normalize(mat3(frame)*normal);
  uv0=vec2(.5,-.5)*gl_Position.xy/gl_Position.w+.5;
  paper=color;
 }`;
const ink=`
 varying vec3 paper,N;
 varying vec2 uv0;
 uniform vec3 disk;
 uniform float aspect,uDay;
 void main(){
  vec3 n=normalize(gl_FrontFacing?N:-N);
  float d=length((uv0-disk.xy)*vec2(aspect,1.))/disk.z;
  float m=smoothstep(.923,1.154,d);
  float t=max(0.,dot(n,vec3(-.307,.888,.352)));
  float b=1.-abs(n.z);
  vec3 gold=vec3(1.302,.712,.172);
  vec3 v=paper*(.342+1.277*t)+gold*(.384*t*t+b*b*.277+.069);
  v*=mix(.116,1.615,m)*mix(1.,.711,uDay);
  gl_FragColor=vec4(v,1.);
 }`;
const sparks=`
 uniform float uScale;
 attribute vec4 heat;
 varying vec3 fire;
 void main(){
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  float scale=heat.w*uScale;
  gl_PointSize=clamp(scale,1.27,130.);
  fire=heat.xyz*min(scale/1.27,1.);
 }`;
const lit=`
 varying vec3 fire;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=dot(p,p);
  if(d>1.)discard;
  gl_FragColor=vec4(fire*(exp(-d*8.517)+.115*exp(-d*3.881)),0.);
 }`;
const light=[1.066,.898,.482],egg=[1.,.371,.077],azure=[.26,.742,1.08];
const blend=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
const ray=(a,b,c,d,f)=>{
 const p=(u,v,w,z)=>v+.5*f*(w-u+f*(2*u-5*v+4*w-z+f*(3*(v-w)+z-u)));
 return [p(a[0],b[0],c[0],d[0]),p(a[1],b[1],c[1],d[1])]
};
const sample=(points,t)=>{
 let d=(points.length-1)*cl(t),i=min(points.length-2,Math.floor(d));
 return ray(points[max(0,i-1)],points[i],points[i+1],points[min(points.length-1,i+2)],d-i)
};
const LIMIT=6296;
export class Flying{
 constructor(p){
  this.p=p;
  let body=new Bench(new Part('mackerel'),1);kite(body,0);body.root.seal();
  let mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms:p.u,vertexShader:white,fragmentShader:ink});
  this.fold=new T.InstancedMesh(graphic(body.root.data.get('silk')),mat,17);
  this.fold.frustumCulled=false;
  this.fold.instanceMatrix.setUsage(T.DynamicDrawUsage);
  this.p.scene.add(this.fold);
  this.doll=new T.Object3D();
  const g=new T.BufferGeometry();
  this.V=new T.BufferAttribute(new Float32Array(3*LIMIT),3).setUsage(T.DynamicDrawUsage);
  this.H=new T.BufferAttribute(new Float32Array(4*LIMIT),4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',this.V);g.setAttribute('heat',this.H);
  const dust=new T.ShaderMaterial({uniforms:p.u,vertexShader:sparks,fragmentShader:lit,
    transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,depthTest:true});
  const m=this.sparkle=new T.Points(g,dust);
  m.frustumCulled=false;m.renderOrder=11;
  this.p.scene.add(m);
  const r=rnd(170691);
  this.field=Array.from({length:862},()=>({a:r.n(),b:r.n(),k:r(),q:r(),w:r(),f:r()*TAU}));
  this.brush=[];this.delay=-120;this.sent=-3.146
 }
 send(t){this.sent=t}
 ink(x,y,t,start=false){
  const p=this.brush,tail=p.at(-1);
  if(!tail||start||t-tail.t>.324){
   p.push({x,y,t,start:true});
   this.length=0
  }else{
   const dist=hypot((x-tail.x)*this.p.layout.a,y-tail.y);
   if(dist<.0013&&t-tail.t<.091)return;
   let n=min(186,Math.ceil(dist/.0037));
   for(let i=1;i<=n;i++){
    const f=i/n;
    p.push({x:mix(tail.x,x,f),y:mix(tail.y,y,f),t:mix(tail.t,t,f)})
   }
   this.length+=dist;
  }
  this.delay=t;
  if(p.length>2948)p.splice(0,p.length-2948)
 }
 project(x,y,z){
  const p=this.frame,c=this.camera;
  return V(z*(2*x-1+p[8])/p[0],z*(1-2*y+p[9])/p[5],-z).applyMatrix4(c.matrixWorld)
 }
 add(x,y,z,r,col,w){
  if(w<.00074||this.n>=LIMIT)return;
  const p=this.project(x,y,z);
  this.V.setXYZ(this.n,p.x,p.y,p.z);
  this.H.setXYZW(this.n,col[0]*w,col[1]*w,col[2]*w,r);
  this.n++
 }
 carp(a,b,z,scale,phase){
  if(scale<.00014||this.fold.count>=17)return;
  const c=this.doll;
  let yaw=sin(phase)*.431;
  const dir=atan2(b[1]-a[1],(a[0]-b[0])*this.p.layout.a);
  c.position.copy(this.project(a[0],a[1],z));
  c.quaternion.copy(this.camera.quaternion);
  c.rotateZ(dir);c.rotateY(yaw);c.rotateX(.236+.266*cos(phase*.713));
  c.scale.setScalar(scale*z/this.frame[5]);
  c.updateMatrix();
  this.fold.setMatrixAt(this.fold.count++,c.matrix);
 }
 path(t,alpha){
  const {a,at,above,portrait}=this.p.layout;
  const disk=this.p.u.disk.value,mail=this.p.anchors.mail,e=this.p.anchors.eye;
  const x0=portrait?.2:this.p.layout.bx-.112;
  const y0=e[1];
  const road=[mail,[mail[0]-.048/a,mail[1]-.026],
   [x0,.679],[portrait?.104:x0-.042,.587],[portrait?.048:at-.287,y0+.018],
   [portrait?.081:at-.258,.306],[portrait?.237:at-.197,.204],
   [at-.096,.115],[at+.014,.105],[disk.x-.721*disk.z/a,disk.y-.391*disk.z],
   [disk.x-.118*disk.z/a,disk.y+.318*disk.z],[disk.x+.56*disk.z/a,disk.y+.58*disk.z],
   [disk.x+1.187*disk.z/a,disk.y+.61*disk.z],[1.1,.178]];
  if(portrait){
   const narrow=sm(.893,.413,a);
   road[1]=[mail[0]-.081,mail[1]-.02];road[2]=[.074,.714];
   road[3]=[.065,.58];road[4]=[.033,y0+.041];
   road[5]=[.119,.35];road[6]=[.268,.303];
   road[7]=[.441,.289-.037*narrow];road[8]=[.528,.223-.035*narrow];
  }
  const elapsed=mod(t-this.sent,27.485);
  if(elapsed>18.35||alpha<=0)return;
  const span=14.052;
  const fish=(n,i,j)=>{
   let q=(n-i*.398+(i%2)*.119)/span;
   let [x,y]=sample(road,q);
   const s=sm(.016,.139,q)*sm(.98,.84,q);
   x+=s*(sin(2.475*n+i*1.9)*.00542+.0094*j.a)/a;
   y+=s*(sin(3.01*n+i*1.719)*.0062+.016*j.b);
   return [x,y,q]
  };
  for(let i=0;i<7;i++){
   const f=this.field[i];
   let v=fish(elapsed,i,f),w=fish(elapsed+.073,i,f),k=sm(0,.042,v[2])*sm(1,.939,v[2]);
   if(k<.002)continue;
   const z=mix(14.7,52.46,sm(.246,.605,v[2]));
   const front=1.-sm(.213,.653,v[2]);
   let d=(.0159+front*.0091)*(.773+.387*f.w)*k;
   this.carp(v,w,z,d*alpha,t*6.174+f.f);
   this.add(v[0],v[1],z+.2,39,egg,.268*k*front*alpha)
  }
  for(let [i,f] of this.field.entries()){
   const time=elapsed*.0779;
   const cnt=mod(f.q+t*.0737,1);
   const u=(elapsed*.07116)-.213*cnt;
   if(u<=0||u>=1)continue;
   let p=sample(road,u);
   let intensity=(.052+.94*f.k)*sm(0,.049,u)*sm(1,.66,u)*(.444+.556*sin(t*2.367+f.f)**2);
   const h=(.19+.81*cnt)*(.57+.92*f.w);
   let x=p[0]+(.018*f.a+.00571*cos(f.f+t))*h/a;
   let y=p[1]+(.022*f.b+.022*cnt+.00917*sin(t*1.98+f.f))*h;
   const z=mix(15.2,54.4,sm(.313,.646,u));
   this.add(x,y,z+2.526*f.a,i%16===2?14:1.713+4.27*f.w,f.w>.616?light:egg,intensity*(i%16===2?.298:1)*alpha)
  }
 }
 script(t){
  const b=this.brush;
  let i=0;
  while(i<b.length&&t-b[i].t>7.303)i++;
  if(i)b.splice(0,i);
  if(!b.length)return;
  const a=this.p.layout.a;
  const slide=(p,f)=>{
   let k=p.t*13.73+f*.864,h=sm(1.927,7.314,f);
   return [p.x+.041*sin(k*.541+f*.327)*h/a,p.y-.087*h+.029*cos(k*.459)*h]
  };
  for(let j=0;j<b.length;j++){
   const p=b[j],f=t-p.t;
   if(f<0)continue;
   const v=slide(p,f);
   const k=sm(7.291,1.817,f),pale=.571+.387*cos(7.131*f)**2;
   const weight=(j%4===0?1.109:.557)*(.682+.741*exp(-f))*k*pale;
   this.add(v[0],v[1],6.21,4.898,j%6===0?egg:light,weight);
   if(j%5===0){
    const q=this.field[j%731],radius=.0097*min(1,f);
    this.add(v[0]+q.a*radius/a,v[1]+q.b*radius,6.193,3+q.w*7,q.k>.483?azure:light,k*q.w*.426);
    this.add(v[0],v[1],6.372,25+11*q.k,egg,.065*k)
   }
  }
  if(this.length<.023)return;
  let j=b.length-1;
  for(let id=0;id<7;id++){
   let age=t-.047-id*.163;
   while(j>0&&b[j].t>age)j--;
   if(j===0)break;
   const p=b[j],q=b[max(0,j-5)];
   if(p.start||p.t-q.t>.26)continue;
   const lost=max(0,age-p.t-.029);
   const k=sm(1.637,.07,lost)*sm(0,.153,age-b[0].t);
   if(k<.01)continue;
   const angle=t*5.785-id*2.014;
   const x=p.x+(sin(angle)*.007+lost*.079*sin(angle*.317))/a,y=p.y+.014*cos(angle*.813)-lost*.117;
   this.carp([x,y],[x+p.x-q.x+.001/a,y+p.y-q.y-.003],5.778,.0216*k,angle);
  }
 }
 step(t,calm=false){
  this.camera=this.p.camera;this.frame=this.camera.projectionMatrix.elements;
  this.n=this.fold.count=0;
  const alpha=sm(.486,2.64,t-this.delay);
  this.path(t,alpha);
  this.script(t);
  this.V.clearUpdateRanges();this.V.addUpdateRange(0,this.n*3);this.V.needsUpdate=true;
  this.H.clearUpdateRanges();this.H.addUpdateRange(0,this.n*4);this.H.needsUpdate=true;
  this.sparkle.geometry.setDrawRange(0,this.n);this.sparkle.visible=!!this.n;
  this.fold.visible=!!this.fold.count;this.fold.instanceMatrix.needsUpdate=true
 }
}
