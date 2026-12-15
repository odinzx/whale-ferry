/*
 * Working plate III. Five external involutes on a straight line of centres.
 * Their module and pressure angle agree. Rendering is driven by the train's
 * true arc-length parameter (one turn of the centre wheel per circuit).
 */
import * as T from 'three';
import {PI,TAU,cos,sin,cl,mod,abs,mix,max,min,V,Part,Bench,graphic,O} from '../engine/loom.mjs';
import {loopLength} from '../engine/rail.mjs';
const moduleSize=.043,pressure=20*PI/180;
const fold=a=>Math.tan(a)-a;
const unit=moduleSize/2;
const blue=0x0b373e,bronze=0xcd7430,brass=0xe4a456,iron=0x231f1d;
const plane=[PI/2,0,0];
export const teeth=[25,42,61,36,21];
export const positions=[];
let root=-.192-unit*teeth.reduce((a,b)=>a+b);
let phase=0;
for(let i=0;i<teeth.length;i++){
 let n=teeth[i],r=n*unit;
 let shift=mod((n-1)*PI-phase,TAU);
 if(!i)shift=0;
 positions.push({x:root+r,z:0,r,n,shift:shift/n,dir:i%2?-1:1});
 root+=2*r;phase=shift;
}
export function cogPoint(n,angle,ratio,side=1){
 let R=n*unit,tip=R+moduleSize,base=R*cos(pressure),floor=R-moduleSize*1.226;
 let radius=mix(max(base,floor),tip,ratio);
 let phi=Math.acos(cl(base/radius,-1,1));
 let half=PI*.47/n+fold(pressure)-fold(phi);
 if(ratio<0){radius=floor;half=PI*.47/n+fold(pressure)-fold(Math.acos(min(1,base/max(floor,base))))}
 return [angle+side*half,radius]
}
function involute(b,n,paint){
 const ring=[],turn=TAU/n,rad=n*unit,d=rad-.121;
 for(let i=0;i<n;i++){
  let a=i*turn;
  ring.push(cogPoint(n,a,-1,-1));
  for(let j=0;j<=4;j++)ring.push(cogPoint(n,a,j/4,-1));
  for(let j=4;j>=0;j--)ring.push(cogPoint(n,a,j/4,1));
  ring.push(cogPoint(n,a,-1,+1))
 }
 const point=(a,r,y)=>V(cos(a)*r,y,sin(a)*r);
 for(let i=0;i<ring.length;i++){
  let [a,r]=ring[i],[A,R]=ring[(i+1)%ring.length];
  if(abs(a-A)+abs(r-R)<1e-7)continue;
  let f=(y)=>point(a,r,y),q=y=>point(A,R,y);
  b.face('gold',paint,[point(a,d,.056),point(A,d,.056),q(.056),f(.056)]);
  b.face('gold',0x9a562d,[point(a,d,-.056),f(-.056),q(-.056),point(A,d,-.056)]);
  b.face('rim',0xcc8541,[f(-.056),f(.056),q(.056),q(-.056)]);
  b.face('rim',0x966026,[point(a,d,-.056),point(A,d,-.056),point(A,d,.056),point(a,d,.056)])
 }
 b.torus('rim',brass,[0,.068,0],d+.013,.012,plane,n*2,5);
 b.torus('rim',0x70360e,[0,.06,0],d+.042,.008,plane,n*2,5);
}
function arbor(b,i){
 const {r,n}=positions[i],arms=[5,6,9,6,5][i],h=.056;
 let width=.086*r,paint=i%2?0xc97a3e:0xebb35a;
 involute(b,n,paint);
 for(let j=0;j<arms;j++){
  let a=j/arms*TAU;
  b.local(O,[0,a,0],()=>{
   for(let side of [-1,1]){
    let from=V(.127,.0,side*width*.31),to=V(r-.124,0,width*.694*side);
    b.rod('gold',paint,from,to,width*.531,7,width*.389);
   }
   b.box('iron',blue,[r*.524,.004,0],[max(.081,r-.234),.052,width*.616]);
   b.orb('rim',brass,[r-.126,.06,0],[.027,.016,.027],8,5);
   if(n>24){
    const a=.121*r;
    b.torus('gold',paint,[r*.713,.0,.213*r],a,.013,plane,16,5);
    b.torus('rim',brass,[r*.713,.008,-.213*r],a,.012,plane,16,5)
   }
  });
 }
 const u=.132+r*.073;
 b.cylinder('iron',0x40251a,O,u,u,.159,32);
 b.cylinder('gold',brass,[0,.09,0],u*.94,u*.98,.057,32);
 b.cylinder('jade',i===2?0x872909:blue,[0,.12,0],u*.713,u*.76,.044,32);
 b.torus('rim',brass,[0,.146,0],u*.656,.013,plane,29,5);
 b.orb('rim',0xecbd71,[0,.153,0],[.071,.017,.071],11,5);
 b.box('iron',iron,[0,.171,0],[.103,.005,.013],[0,.17,0]);
 b.orb('jade',i%2?blue:0x9a2215,[r-.078,.066,0],[.031,.021,.031],8,5);
}
function ground(b){
 b.local([-.192,2.138,0],O,()=>{
  b.cylinder('iron',0x112f30,O,1,1,.046,106);
  for(let j of [.967,.989,.655]){
   b.torus('rim',j>.8?bronze:0x986439,[0,.0245,0],j,.0035,plane,148,4)
  }
  for(let i=0;i<96;i++){
   let a=i/96*TAU;
   b.local(O,[0,a,0],()=>{
    b.box('rim',brass,[.935,.025,0],[i%8===0?.071:i%4===0?.041:.021,.004,.005]);
    if(i%8===0)b.orb('gold',brass,[.867,.025,0],[.0091,.012,.016],7,4);
   })
  }
 },[4.344,1,1.859]);
 for(const {x,z,r} of positions){
  b.cylinder('iron',iron,[x,2.164,z],r*.739,r*.694,.037,49);
  b.cylinder('jade',0x11373c,[x,2.183,z],r*.633,r*.637,.013,47);
  b.torus('rim',0x926231,[x,2.184,z],r*.671,.009,plane,47,5);
 }
}
function make(fn,mats){
 const b=new Bench(new Part('automaton'),1);fn(b);b.root.seal();
 const root=new T.Group();
 for(let [key,batch] of b.root.data){
  const g=graphic(batch);
  const m=new T.Mesh(g,mats[key]||mats.gold);root.add(m)
 }
 return root
}
export class Drive{
 constructor(parent,mats){
  let fixed=make(ground,mats);parent.add(fixed);
  this.cogs=positions.map(({x,z,n},i)=>{
   const group=make(b=>arbor(b,i),mats);
   group.name=n+' teeth';
   group.position.set(x,2.257,z);parent.add(group);return group
  });
 }
 tick(distance){
  for(let i=0;i<positions.length;i++){
   let {dir,shift,n}=positions[i];
   this.cogs[i].rotation.y=-(shift+dir*TAU*(distance+3.02)/loopLength*teeth[2]/n)
  }
 }
}
