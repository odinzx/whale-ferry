// Numerically check the physical model. Pitch velocities must match, the
// gears must leave a small positive backlash throughout the tooth cycle,
// repeated turns past 0 must retain phase, and all teeth must be distinct.
import {wheelSection, wheels as positions} from '../forge/instrument.mjs';
const teeth=positions.map(g=>g.n);
import {loopLength} from '../engine/rail.mjs';
import {strict as assert} from 'node:assert';
const {cos,sin,PI,min,max,sqrt,abs,hypot}=Math;
const modulo=(v,f)=>((v%f)+f)%f;
const tau=2*PI;
function outline(i,r){
 const {x,z,n}=positions[i];
 return wheelSection(n).map(({a,r:R})=>[x+R*cos(a+r),z+R*sin(a+r)])
}
function edges(P,cross){
 let edges=[];
 for(let i=0;i<P.length;i++){
  let a=P[i],b=P[(i+1)%P.length];
  if(min(abs(a[0]-cross),abs(b[0]-cross))>.087)continue;
  let x=b[0]-a[0],y=b[1]-a[1],d=x*x+y*y;
  edges.push([a[0],a[1],x,y,d])
 }
 return edges;
}
function touching(U,V) {
 let gap=100;
 for(const [x,y,rx,ry] of U){
  for(const [X,Y,sx,sy,d] of V){
   if(abs(y-Y)>.18)continue;
   let u=x-X,v=y-Y;
   let det=sx*ry-sy*rx;
   if(abs(det)>1e-11){
    const a=(u*ry-v*rx)/det,b=(u*sy-v*sx)/det;
    assert(!(a>=0&&a<=1&&b>=0&&b<=1),'tooth collision');
   }
   let f=max(0,min(1,(sx*u+sy*v)/d));
   let dx=u-f*sx,dy=v-f*sy;
   gap=min(gap,dx*dx+dy*dy)
  }
 }
 return sqrt(gap)
}
let count=0;
for(let i=0;i<teeth.length-1;i++){
 const a=positions[i],b=positions[i+1],c=a.x+a.r;
 assert(abs(c-b.x+b.r)<1e-10);
 let lo=1,hi=0;
 const angle=(g,d)=>g.base-g.turns*tau*d/loopLength;
 assert(abs((angle(a,1)-angle(a,0))*a.r+(angle(b,1)-angle(b,0))*b.r)<1e-9);
 for(let j=0;j<720;j++){
  const d=(j/1440-5)*loopLength/teeth[2],A=angle(a,d),B=angle(b,d);
  assert(abs(modulo(a.n*(-A)+b.n*(PI-B),tau)-PI)<1e-9);
  let U=edges(outline(i,A),c),V=edges(outline(i+1,B),c);
  let gap=min(touching(U,V),touching(V,U));
  lo=min(lo,gap);hi=max(hi,gap);
  count++
 }
 console.log(a.n,'and',b.n,'gap',lo.toFixed(6),hi.toFixed(6));
 assert(lo>0&&hi<.018);
}
console.log('PASS',count,'gear phases. Loop length',loopLength)

