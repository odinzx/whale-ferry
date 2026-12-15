/*
 * Brass and tide | shared geometric workshop for the realtime and film editions.
 * Model basis: +X stem to tail, +Y up, +Z starboard. Length unit ≈ one city block.
 * Inputs are sRGB pigments. Accumulated mesh attributes are scene-linear.
 */
import * as T from 'three';
export const {PI,sin,cos,min,max,abs,pow,sqrt,exp,floor,round,atan2,tan,acos,asin,hypot}=Math;
export const TAU=2*PI, RAD=PI/180, cl=(x,a=0,b=1)=>max(a,min(b,x)), mix=(a,b,t)=>a+(b-a)*t,
 sm=(a,b,t)=>{let v=cl((t-a)/(b-a));return v*v*(3-2*v)},bell=x=>exp(-x*x),
 mod=(a,b)=>((a%b)+b)%b;
export const V=(...p)=>new T.Vector3(...p);
export const toV=p=>p.isVector3?p.clone():V(p[0],p[1],p[2]);
export const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),O=V();
export const lerp=(a,b,t)=>toV(a).lerp(toV(b),t);
export const unit=(x,y,z)=>V(x,y,z).normalize();
const cache=new Map;
export function rgb(v){
 if(typeof v==='number'||typeof v==='string'){
  if(!cache.has(v)){
   const color=new T.Color(v); cache.set(v,[color.r,color.g,color.b]);
  }
  return cache.get(v);
 }
 return v;
}
export const tint=(v,k)=>{const c=rgb(v);return [c[0]*k,c[1]*k,c[2]*k]};
export function dye(a,b,t){
 a=rgb(a);b=rgb(b);
 return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
}
export function rnd(seed=6300){
 const r=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 r.between=(a,b)=>mix(a,b,r());r.pick=a=>a[floor(r()*a.length)];r.n=()=>r()+r()+r()+r()-2;
 return r;
}
const seedNoise=rnd(49812), lut=Float32Array.from({length:16384},()=>seedNoise()*2-1);
const cell=(x,y)=>lut[(x&127)+((y&127)<<7)];
export function noise(x,y){
 const i=floor(x),j=floor(y);let p=x-i,q=y-j;p=p*p*(3-2*p);q=q*q*(3-2*q);
 return mix(mix(cell(i,j),cell(i+1,j),p),mix(cell(i,j+1),cell(i+1,j+1),p),q);
}
export function fb(x,y,n=4){
 let v=0,q=1;
 for(let i=0;i<n;i++){v+=q*noise(x,y);let u=x*1.82+y*1.24+26.5;y=y*1.82-x*1.24+3.12;x=u;q*=.49}
 return v;
}
export function spline1(pts,x,k=1){
 let i=0;
 if(x<=pts[0][0])return pts[0][k];
 if(x>=pts.at(-1)[0])return pts.at(-1)[k];
 while(pts[i+1][0]<x)i++;
 const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)];
 const span=c[0]-b[0],u=(x-b[0])/span,u2=u*u,u3=u2*u;
 const sb=span*(c[k]-a[k])/(c[0]-a[0]),sc=span*(d[k]-b[k])/(d[0]-b[0]);
 return (2*u3-3*u2+1)*b[k]+(-2*u3+3*u2)*c[k]+(u3-2*u2+u)*sb+(u3-u2)*sc;
}
export function bez(points,n){
 const [a,b,c,d]=points.map(toV),q=[];
 for(let j=0;j<=n;j++){
  const u=j/n,v=1-u;
  q.push(a.clone().multiplyScalar(v**3).addScaledVector(b,3*v*v*u).addScaledVector(c,3*v*u*u).addScaledVector(d,u**3));
 }
 return q;
}
export function curve(points,n,loop=false){
 let a=new T.CatmullRomCurve3(points.map(toV),loop).getPoints(n);if(loop)a.pop();return a;
}
export const paints={
 chart:{metal:.03,rough:.88,map:'chart'},dial:{metal:.16,rough:.51,map:'dial'},letter:{metal:.018,rough:.78,map:'card0'},stamp:{metal:.41,rough:.24,em:.43},
 crystal:{metal:.08,rough:.087,glass:1},window:{metal:.01,rough:.62,em:.21},walnut:{metal:.08,rough:.57,grain:.5},
 skin:{metal:.19,rough:.38,grain:1},porcelain:{metal:.055,rough:.41,grain:.48},
 horn:{metal:.11,rough:.3,grain:.31}, gold:{metal:.73,rough:.245,grain:.55},rim:{metal:.72,rough:.195,grain:.29},
 iron:{metal:.62,rough:.45,grain:1.0},coal:{metal:.35,rough:.49,grain:.69},oak:{metal:.08,rough:.7,grain:.61},
 tile:{metal:.23,rough:.4,grain:.74},lime:{metal:.045,rough:.8,grain:.92},silk:{metal:.085,rough:.54,grain:.6,side:2},
 jade:{metal:.21,rough:.24,grain:.45},onyx:{metal:.22,rough:.13},leaf:{metal:0,rough:.84,grain:1,side:2},
 candle:{metal:.12,rough:.3,em:5}, glaze:{metal:.12,rough:.32,em:1.35},star:{metal:.09,rough:.25,em:11},
 wick:{metal:.15,rough:.31,em:3.5,tag:'train'}, flame:{metal:.05,rough:.24,em:8,tag:'sun'},
 tide:{metal:.11,rough:.33,em:2.4,tag:'song'},ink:{metal:0,rough:.86}
};
export const BRASS=0xba7536,HONEY=0xe1a958,LIGHT=0xffda86,BONE=0xeed4a6,INK=0x13232e,BLUE=0x0a4450;
export class Part{
 constructor(name,position=[0,0,0],rotation=[0,0,0],motion='',params={}){
  this.name=name;this.pos=toV(position).toArray();this.rot=[...rotation];this.scl=[1,1,1];
  this.motion=motion;this.params=params;this.data=new Map();this.children=[];this.lights=[];this.tags={};this.bend='';
 }
 attach(child){this.children.push(child);return child}
 get(key){
  let v=this.data.get(key);
  if(!v){v=new Batch(key);this.data.set(key,v)}return v;
 }
 seal(){for(const b of this.data.values())b.close();for(const c of this.children)c.seal();return this}
 each(fn){fn(this);for(let c of this.children)c.each(fn)}
 stats(){let tri=0,vert=0,parts=0,calls=0,lights=0;this.each(o=>{parts++;lights+=o.lights.length;for(let b of o.data.values()){calls++;tri+=b.i/3;vert+=b.n}});return {tri,vert,parts,calls,lights}}
}
class Batch{
 constructor(material){
  if(!paints[material])throw Error('unknown pigment '+material);
  this.material=material;this.n=0;this.i=0;this.p=new Float32Array(1536);this.c=new Float32Array(1536);this.f=new Uint32Array(2048);
 }
 v(p,c){
  const n=this.n,k=n*3;
  if(k>=this.p.length){
   let t=new Float32Array(this.p.length*2);t.set(this.p);this.p=t;
   t=new Float32Array(this.c.length*2);t.set(this.c);this.c=t;
  }
  this.p[k]=p.x;this.p[k+1]=p.y;this.p[k+2]=p.z;
  c=rgb(c);this.c[k]=c[0];this.c[k+1]=c[1];this.c[k+2]=c[2];
  return this.n++;
 }
 tri(a,b,c){
  if(this.i+3>this.f.length){let t=new Uint32Array(this.f.length*2);t.set(this.f);this.f=t}
  this.f[this.i++]=a;this.f[this.i++]=b;this.f[this.i++]=c;
 }
 quad(a,b,c,d){this.tri(a,b,d);this.tri(b,c,d)}
 close(){
  this.p=this.p.slice(0,this.n*3);this.c=this.c.slice(0,this.n*3);this.f=this.n<65536?new Uint16Array(this.f.subarray(0,this.i)):this.f.slice(0,this.i);
  if(!this.p.every(Number.isFinite)||!this.c.every(Number.isFinite)||this.f.some(x=>x>=this.n))throw Error('Invalid '+this.material+' geometry');
 }
}
const basis=(dir)=>{
 let z=toV(dir).normalize(),a=abs(z.y)>.95?X:Y;
 let x=V().crossVectors(a,z).normalize(),y=V().crossVectors(z,x);
 return [x,y,z];
};
const translate=(p,r=[0,0,0],s=[1,1,1])=>new T.Matrix4().compose(toV(p),new T.Quaternion().setFromEuler(new T.Euler(...r)),toV(s));
const place=(a,b,c,p)=>new T.Matrix4().makeBasis(a,b,c).setPosition(p);
const mats={};
export class Bench{
 constructor(root=new Part('world'),detail=1){
  this.root=this.node=root;this.hi=detail;this.m=new T.Matrix4();this.flip=false;this.Q=detail>1.01;
 }
 x(p){return toV(p).applyMatrix4(this.m)}
 local(p,r,fn,scale=[1,1,1]){
  this.frame(translate(p,r,scale),fn)
 }
 frame(matrix,fn){
  const m=this.m,f=this.flip;this.m=m.clone().multiply(matrix);this.flip=this.m.determinant()<0;
  fn();this.m=m;this.flip=f;
 }
 child(name,pos,rot,motion,params,fn){
  let node=this.node,m=this.m,flip=this.flip;
  const A=m.clone().multiply(translate(pos,rot)),P=V(),q=new T.Quaternion(),s=V();
  A.decompose(P,q,s);const r=new T.Euler().setFromQuaternion(q);
  const child=new Part(name,P,[r.x,r.y,r.z],motion,params);child.scl=s.toArray();
  this.node=node.attach(child);this.m=new T.Matrix4();this.flip=false;
  fn(child);this.node=node;this.m=m;this.flip=flip;
  return child;
 }
 point(key,pos){this.node.tags[key]=this.x(pos).toArray()}
 light(pos,col,energy,reach=3,tag='',size=.18){this.node.lights.push({p:this.x(pos).toArray(),col,energy,reach,tag,size})}
 surf(key,col,n,m,fn,opt={}){
  const dest=this.node.get(key),base=dest.n,nu=n+(opt.wrapU?0:1),nv=m+(opt.wrapV?0:1);
  const cb=typeof col==='function',flip=!!opt.flip!==this.flip;
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
   const u=i/n,v=j/m,p=fn(u,v,i,j);dest.v(this.x(p),cb?col(u,v,p,i,j):col);
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const a=base+j*nu+i,b=base+j*nu+(i+1)%nu,d=base+(j+1)%nv*nu+i,c=base+(j+1)%nv*nu+(i+1)%nu;
   flip?dest.quad(a,d,c,b):dest.quad(a,b,c,d);
  }
 }
 face(key,col,points,flip=false){
  const dst=this.node.get(key),base=dst.n;
  for(let p of points)dst.v(this.x(p),col);
  for(let i=1;i<points.length-1;i++)this.flip!==flip?dst.tri(base,base+i+1,base+i):dst.tri(base,base+i,base+i+1);
 }
 solid(key,col,p,rot,size,prim){
  const dst=this.node.get(key),base=dst.n,tm=this.m.clone().multiply(translate(p,rot,size)),a=prim.attributes.position.array,tmp=V();
  for(let i=0;i<a.length;i+=3)dst.v(tmp.fromArray(a,i).applyMatrix4(tm),col);
  const idx=prim.index?.array,n=idx?idx.length:a.length/3,fl=tm.determinant()<0;
  for(let i=0;i<n;i+=3){
   const i1=base+(idx?idx[i]:i),i2=base+(idx?idx[i+1]:i+1),i3=base+(idx?idx[i+2]:i+2);
   if(fl)dst.tri(i1,i3,i2);else dst.tri(i1,i2,i3);
  }
 }
 box(key,col,p,size,rot){
  this.solid(key,col,p,rot,size,mats.box??=new T.BoxGeometry())
 }
 orb(key,col,p,size,n=12,m=0,rot){
  m=m||max(4,round(n*.64));const s='o'+n+','+m;
  this.solid(key,col,p,rot,typeof size==='number'?[size,size,size]:size,mats[s]??=new T.SphereGeometry(1,n,m))
 }
 tuft(key,col,p,size,n=0,rot){
  this.solid(key,col,p,rot,typeof size==='number'?[size,size,size]:size,mats['t'+n]??=new T.IcosahedronGeometry(1,n))
 }
 // Solid of revolution with axis +Y. Profiles list [height, radius] bottom to top.
 lathe(key,col,p,profile,n=32,rot){
  this.local(p,rot,()=>{
   const g=(u,v,i,j)=>V(cos(TAU*u)*profile[j][1],profile[j][0],sin(TAU*u)*profile[j][1]);
   this.surf(key,col,n,profile.length-1,g,{wrapU:true,flip:true});
  });
 }
 cylinder(key,col,p,bot,top,h,n=16,rot,open=false){
  let f=top/bot;
  let s='c'+f.toFixed(4)+':'+n+':'+Number(open);
  this.solid(key,col,p,rot,[bot,h,bot],mats[s]??=new T.CylinderGeometry(f,1,1,n,1,open));
 }
 rod(key,col,a,b,r,n=8,r2=r,open=false){
  const h=toV(b).sub(toV(a)),len=h.length();if(len<.000001)return;
  const q=new T.Quaternion().setFromUnitVectors(Y,h.divideScalar(len));
  let e=new T.Euler().setFromQuaternion(q);
  this.cylinder(key,col,lerp(a,b,.5),r,r2,len,n,[e.x,e.y,e.z],open);
 }
 strut(key,col,a,b,w,d=w,roll=0){
  const h=toV(b).sub(toV(a)),len=h.length();if(len<.000001)return;
  const [x,y,z]=basis(h);this.frame(place(x,y,z,lerp(a,b,.5)),()=>this.box(key,col,O,[w,d,len],[0,0,roll]));
 }
 torus(key,col,p,r,b,rot=[0,0,0],n=48,m=7,arc=TAU){
  const t='r'+(b/r).toFixed(4)+'n'+n+'m'+m+'a'+arc.toFixed(4);
  this.solid(key,col,p,rot,[r,r,r],mats[t]??=new T.TorusGeometry(1,b/r,m,n,arc));
 }
 band(key,col,p,ri,ro,h,rot,n=48){
  let u=h*.5,s=min((ro-ri)*.19,u*.44);
  this.lathe(key,col,p,[[-u+s,ri],[-u,ri+s],[-u,ro-s],[-u+s,ro],[u-s,ro],[u,ro-s],[u,ri+s],[u-s,ri],[-u+s,ri]],n,rot)
 }
 // Continuous framed centerline. Compact enough to use for rigging, inlay and wires.
 tube(key,col,line,rad,n=7,loop=false,caps=false){
  if(line.length<2)return;
  line=line.map(toV);const N=line.length,frames=[];let norm;
  for(let i=0;i<N;i++){
   let h=line[loop?(i+1)%N:min(i+1,N-1)].clone().sub(line[loop?(i-1+N)%N:max(0,i-1)]).normalize();
   if(!norm||abs(norm.dot(h))>.999)norm=basis(h)[0];
   const y=V().crossVectors(h,norm).normalize();norm=V().crossVectors(y,h).normalize();
   frames.push([norm,y]);
  }
  const get=(u,v,i,j)=>{
   let r=typeof rad==='function'?rad(v,j):rad;
   return line[j].clone().addScaledVector(frames[j][0],r*cos(u*TAU)).addScaledVector(frames[j][1],r*sin(u*TAU))
  };
  this.surf(key,col,n,loop?N:N-1,get,{wrapU:true,wrapV:loop});
  if(caps&&!loop)for(let j of [0,N-1])this.face(key,col,Array.from({length:n},(_,i)=>get(i/n,j/(N-1),i,j)),j===0);
 }
 // A toothed brass wheel, with light breaking through the spokes.
 cog(key,col,pos,r,teeth,thick=.048,rot=[0,0,0],spokes=6){
  this.local(pos,rot,()=>{
   const step=TAU/teeth,k=thick/2,w=min(.125,r*.3);
   this.band(key,col,O,r-w,r,thick,[PI/2,0,0],max(24,teeth*2));
   for(let i=0;i<teeth;i++){
    let a=i*step;
    this.box(key,col,[(r+w*.22)*cos(a),(r+w*.22)*sin(a),0],[w*.76,r*step*.47,thick*.82],[0,0,a]);
   }
   if(spokes){
    this.cylinder(key,col,O,r*.17,r*.17,thick*1.65,20,[PI/2,0,0]);
    for(let i=0;i<spokes;i++){
     const a=i*TAU/spokes;
     this.box(key,col,[r*.5*cos(a),r*.5*sin(a),0],[r*.94,w*.64,thick*.72],[0,0,a]);
    }
   }
  });
 }
}
export function graphic(b){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(b.p,3));
 g.setIndex(new T.BufferAttribute(b.f,1));g.setAttribute('color',new T.BufferAttribute(b.c,3));
 g.computeVertexNormals();g.computeBoundingSphere();return g;
}
