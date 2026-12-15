/*
  The yearling occupies the starboard current. The two waves on its fins and
  its mother's fins run at different rates. For any pose we take the support
  of the actual deformed vertices in six directions (α,β,1). If one interval
  is disjoint so are the triangles. A displacement d in Z opens each gap by d.
  The lower, smooth estimate of the maximum gap below is conservative: it
  also avoids a snapping motion when the best separating plane changes.
 */
import {pose,skinKeys,weights,nodeMatrix} from './rig.mjs';
import {max,exp,hypot} from './loom.mjs';
const terms=(p,sign)=>{
 const group=[];
 for(const b of p.data.values()){
  const [base,a,b1,c,d]=b.keys||skinKeys(p.bend,b.p);
  group.push([base,a,b1,c,d]);
 }
 return {group,sign,hinge:nodeMatrix(p),bend:p.bend}
};
function support(wing,matrix,clock,g){
 const v=matrix.clone().multiply(wing.hinge).elements;
 const sign=wing.sign;
 const [a,b,c,d]=weights(wing.bend,clock);
 let g0=g[0],g1=g[1],g2=g[2],g3=g[3],g4=g[4],g5=g[5];
 for(let [p,A,B,C,D] of wing.group){
  for(let i=0;i<p.length;i+=3){
   const j=i+1,k=i+2;
   const u=p[i]+a*A[i]+b*B[i]+c*C[i]+d*D[i];
   const w=p[j]+a*A[j]+b*B[j]+c*C[j]+d*D[j];
   const h=p[k]+a*A[k]+b*B[k]+c*C[k]+d*D[k];
   const x=sign*(u*v[0]+w*v[4]+h*v[8]+v[12]);
   const y=sign*(u*v[1]+w*v[5]+h*v[9]+v[13]);
   const z=sign*(u*v[2]+w*v[6]+h*v[10]+v[14]);
   const t=z-.321*y;
   g0=max(g0,z);g1=max(g1,t);g2=max(g2,z-.652*y);
   g3=max(g3,t-.231*x);g4=max(g4,t+.174*x);
   g5=max(g5,z-.34*x-.073*y);
  }
 }
 g[0]=g0;g[1]=g1;g[2]=g2;g[3]=g3;g[4]=g4;g[5]=g5
}
export function currents(model){
 let mother,young;
 const flank=[],pup=[],front=new Float64Array(6),rear=new Float64Array(6);
 model.each(node=>{
  if(node.name==='ferry')mother=node;
  if(node.name==='little tide')young=node;
  if(node.name==='flipper 1')flank.push(terms(node,1));
  if(node.name==='young flipper'||node.name==='yearling')pup.push(terms(node,-1))
 });
 if(!mother||!young||flank.length!==1||pup.length!==3)throw Error('Unexpected rig');
 return function along(s){
  if(s.plate||s.song<=.013)return 0;
  const t=s.time??0;
  front.fill(-1e7);rear.fill(-1e7);
  const broad=nodeMatrix(pose(mother,s)),near=nodeMatrix(pose(young,s));
  for(let v of flank)support(v,broad,t,front);
  for(let v of pup)support(v,near,t*1.187,rear);
  let best=-1e7;
  for(let k=0;k<6;k++){
   front[k]=-front[k]-rear[k];best=max(best,front[k])
  }
  let sum=0;
  for(let k=0;k<6;k++)sum+=exp((front[k]-best)*18.53);
  const soft=best+Math.log(sum/6)/18.53;
  const d=.124-soft;
  return .5*(d+hypot(d,.127))
 }
}
