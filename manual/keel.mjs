/* A transparent model lofted on the same stations as the film. All three
 * surfaces use the production skin bases. The gilded lines mark the axes
 * of the rig, never intended to be an anatomical rendering. */
import {skinPt,dims,finPos,tailPoint,mouthArc} from '../engine/whale.mjs';
import {V,PI,TAU,sin,cos,mix,sm,cl,rnd} from '../engine/loom.mjs';
import {weights,skinKeys} from '../engine/rig.mjs';
export const period=TAU/.918,reference=2.655;
export const component=['spine','wing1','wing-1'];
const peak=(x)=>-.36-.178*sm(2.65,5.53,x)+.193*Math.max(0,x-5.33)**1.76;
const lerp=(a,b,t)=>a+(b-a)*t;
function group(name){
 const p=[],l=[],layers=[],pins=[];
 function add(a){p.push(a.x,a.y,a.z);return p.length/3-1}
 function line(count,point,kind,k=0){
  const ids=[];for(let i=0;i<count;i++)ids.push(add(point(i/(count-1),i)));
  l.push({ids,kind,k});return ids
 }
 function sheet(n,m,point,spacing,type){
  let ids=[];
  for(let j=0;j<=n;j++)for(let i=0;i<m;i++)ids.push(add(point(j/n,i/m*TAU-PI)));
  const at=(x,y)=>ids[x*m+(y+m)%m];
  const cage=[],lines=[],ribs=[];
  for(let j=0;j<n;j++){
   for(let i=0;i<m;i++){
    const a=at(j,i),b=at(j+1,i),c=at(j+1,i+1),d=at(j,i+1);
    cage.push(a,b,c,d)
   }
  }
  for(let i=0;i<m;i+=2){
   let run=[];
   for(let j=0;j<=n;j++)run.push(at(j,i));
   lines.push(run)
  }
  for(let j=0;j<=n;j+=spacing){
   let run=[];for(let i=0;i<=m;i++)run.push(at(j,i));
   ribs.push(run)
  }
  layers.push({cage,lines,ribs,n,m,type,ids})
 }
 function bake(){
  const raw=new Float32Array(p),basis=skinKeys(name,raw);
  return {name,l,layers,pins,basis,rest:raw,count:raw.length/3}
 }
 return {add,line,sheet,bake,pins}
}
export function geometry(){
 const g=group('spine'),r=rnd(911);
 const x=u=>-8.41+17.94*(.5-.5*cos(PI*u));
 g.sheet(128,44,(q,t)=>skinPt(x(q),t,0,false),3,'body');
 for(let s of [-1,1]){
  g.sheet(36,20,(q,t)=>tailPoint(q,t,s),3,'tail');
  for(let angle of [.1,PI-.04])g.line(51,u=>tailPoint(u,angle,s),'trim');
  g.line(65,u=>{let q=lerp(-8.4,-4.27,u);return skinPt(q,s*mouthArc(q),.013)},'lip');
  for(let j=0;j<10;j++)g.line(53,u=>{
   let q=lerp(-8.27,.82,u);return skinPt(q,s*(1.865+j*.119),.019,false)
  },'throat',j);
  g.pins.push({i:g.add(skinPt(-4.01,s*1.48,.006)),kind:'eye',s});
  for(let i=0;i<366;i++){
   let q=lerp(-8.28,7.7,r()),t=Math.pow(r(),.913)*1.611+.113;
   g.pins.push({i:g.add(skinPt(q,s*t,.031)),kind:'spot',s,size:r()**3})
  }
 }
 g.line(82,u=>{
  let s=lerp(-7.7,9.326,u),y=lerp(dims(s)[0]+.146,peak(s),sm(-1,2.28,s));
  return V(s,y,0)
 },'axis');
 for(let s of [-1,1])g.line(28,u=>{
  let a=tailPoint(u,0,s),b=tailPoint(u,PI,s);return a.lerp(b,.5)
 },'branch');
 g.pins.push({i:g.add(V(reference,peak(reference),0)),kind:'start'});
 const lab=[g.bake()];
 for(let s of [1,-1]){
  let q=group('wing'+s);
  q.sheet(43,20,(u,v)=>finPos(u,v,s),3,'fin');
  q.line(32,u=>finPos(u,0,s).lerp(finPos(u,PI,s),.5),'wing');
  q.line(62,u=>finPos(u,PI,s),'trim');
  lab.push(q.bake())
 }
 return lab
}

// Orthographic stage: two angles independent of the animation. Keep the
// camera distance fixed during a beat, including when monitoring a pause.
export function orient(yaw,elevation){
 const c=cos(yaw),s=sin(yaw),v=sin(elevation),u=cos(elevation);
 return [c,0,-s,-s*v,u,-c*v,s*u,v,c*u]
}
export function model(lab){
 return lab.map(g=>({...g,xyz:new Float32Array(g.rest.length)}))
}
export function project(lab,t,A,amplitude=1){
 for(let group of lab){
  const [base,u,v,j,k]=group.basis,raw=group.rest,out=group.xyz;
  let [a,b,c,d]=weights(group.name,t);
  for(let i=0;i<raw.length;i+=3){
   let p=i,q=i+1,r=i+2;
   const x=lerp(raw[p],base[p]+a*u[p]+b*v[p]+c*j[p]+d*k[p],amplitude)-1.02,
         y=lerp(raw[q],base[q]+a*u[q]+b*v[q]+c*j[q]+d*k[q],amplitude)-.26,
         z=lerp(raw[r],base[r]+a*u[r]+b*v[r]+c*j[r]+d*k[r],amplitude);
   out[p]=x*A[0]+y*A[1]+z*A[2];
   out[q]=-(x*A[3]+y*A[4]+z*A[5]);
   out[r]=x*A[6]+y*A[7]+z*A[8]
  }
 }
 return lab
}
export function fitAxes(lab,angles){
 let temp=model(lab),xl=100,xr=-100,yt=100,yb=-100;
 const samples=[];
 for(let k=0;k<10;k++)for(let q of project(temp,period*k/10,angles)){
  let data=q.xyz;
  for(let j=0;j<data.length;j+=9){
   const x=data[j],y=data[j+1];
   if(j%99===0)samples.push(x,y);
   xl=Math.min(x,xl);xr=Math.max(x,xr);yt=Math.min(y,yt);yb=Math.max(y,yb)
  }
 }
 const mag=Math.min(1783/(xr-xl),836/(yb-yt),116);
 const left=1000-(xl+xr)*.5*mag,high=501-(yt+yb)*.5*mag;
 const corners=[[226,268],[1774,268],[226,736],[1774,736]];
 let label=corners[0],best=Infinity;
 for(let [cx,cy] of corners){
  let hit=0;
  for(let j=0;j<samples.length;j+=2){
   const dx=(left+mag*samples[j]-cx)*(cx>1000?-1:1),dy=high+mag*samples[j+1]-cy;
   const circle=dx*dx+dy*dy,box=dx>100&&dx<332&&Math.abs(dy)<92;
   if(circle<196*196)hit+=1+(196*196-circle)/3800;
   if(box)hit+=1+.03*(92-Math.abs(dy))
  }
  if(hit<best){best=hit;label=[cx,cy]}
 }
 return {mag,left,high,label}
}
