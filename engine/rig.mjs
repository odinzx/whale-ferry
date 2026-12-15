import * as T from 'three';
import {schooling} from './shoal.mjs';
import {trainPose} from './rail.mjs';
import {PI,TAU,sm,cl,cos,sin,bell,mix,abs,max,min,atan2,hypot,mod,V,toV} from './loom.mjs';
const REST={time:0,train:1,song:1,sun:1,sky:.2,gone:0,orbit:0,clock:0,journey:0};
// A continuous traveling wave propagating along the spine.
// Evaluate two orthogonal shape-key bases for bend and two for compensating length.
export function weights(bend,t){
 if(!bend)return [];
 const v=t*.918,phase=bend==='spine'?v:v+.59+(bend==='wing1'?.062:-.062);
 return [sin(phase),cos(phase),cos(phase*2),sin(phase*2)];
}
// Integrate the rotated tangent to keep the backbone inextensible.
// A short lookup per phase lets a million vertices reuse the same spine.
const SPINES=new Map(),STEP=1/64;
function curveY(x){return -.36-.178*sm(2.65,5.53,x)+.193*max(0,x-5.33)**1.76}
function spine(phase){
 if(SPINES.has(phase))return SPINES.get(phase);
 let out=[],x0=2.655,dx=0,dy=0;
 for(let k=0;k<=560;k++){
  let d=k*STEP,x=x0+d,y=curveY(x);
  let angle=.052*d*sin(phase-.243*d);
  angle=mix(angle,.238*sin(phase-1.83),sm(5.91,6.74,d));
  let c=cos(angle),s=sin(angle);
  if(k){const rise=y-out[k-1].y;dx+=(c-1)*STEP-rise*s;dy+=s*STEP+(c-1)*rise}
  out.push({y,dx,dy,s,c});
 }
 if(SPINES.size<9)SPINES.set(phase,out);
 return out;
}
export function deform(bend,x,y,z,phase){
 if(!bend)return [x,y,z];
 if(bend==='spine'){
  const d=max(0,x-2.655);
  if(!d)return [x,y,z];
  const frames=spine(phase),u=min(d/STEP,558.99),i=Math.floor(u),f=u-i;
  const A=frames[i],B=frames[i+1],e=y-mix(A.y,B.y,f);
  return [x+mix(A.dx,B.dx,f)-e*mix(A.s,B.s,f),y+mix(A.dy,B.dy,f)+e*(mix(A.c,B.c,f)-1),z+.031*d*sin(phase-.16*d)];
 }
 if(bend.startsWith('wing')){
  const s=z>0?1:-1;
  const l=max(0,abs(z)-1.856),w=sm(0,1,l);
  const a=(.099+.075*l)*sin(phase-.48*l)*w;
  const dy=y+.437;
  return [x+.035*l*sin(phase+.287*l),-.437+dy*cos(a)+l*sin(a),z+s*(l*(cos(a)-1)-dy*sin(a))];
 }
 return [x,y,z];
}

export function skinKeys(bend,src){
 const neutral=new Float32Array(src.length),delta=Array.from({length:4},()=>new Float32Array(src.length));
 const A=Array.from({length:8},(_,k)=>[k*PI/4,...[sin(k*PI/4),cos(k*PI/4),cos(k*PI/2),sin(k*PI/2)]]);
 for(let i=0;i<src.length;i+=3){
  const x=src[i],y=src[i+1],z=src[i+2];
  if(bend==='spine'&&x<=2.655){neutral[i]=x;neutral[i+1]=y;neutral[i+2]=z;continue}
  for(let k=0;k<8;k++){
   let row=A[k],dst=deform(bend,x,y,z,row[0]);
   for(let j=0;j<3;j++){
    let v=dst[j]-src[i+j];
    neutral[i+j]+=v*.125;
    for(let m=0;m<4;m++)delta[m][i+j]+=v*row[m+1]*.25;
   }
  }
  neutral[i]+=x;neutral[i+1]+=y;neutral[i+2]+=z;
 }
 return [neutral,...delta];
}
export function pose(node,data){
 let t=data.time||0,s=data.song??1,Tn=data.train??1,H=data.sun??1;
 let pos=node.pos.slice(),rot=node.rot.slice(),scl=node.scl.slice(),p=node.params;
 let v=t*.918;
 switch(node.motion){
 case 'shoal':return schooling(p,t,data.fish??-10);
 case 'seal':scl=scl.map(x=>x*max(.0001,sm(.85,.97,data.sky??0)));break;
 case 'hands':{
   const sec=data.watch??(86393+t);
   rot[1]+=-sec*TAU/[43200,3600,60][p.j];break;
 }
 case 'swim':
  pos[1]+=.216*sin(v-.58)+.066*sin(.376*t);
  rot[0]+=.024*sin(v-.48);rot[1]+=.028*sin(v*.5+.59);rot[2]+=.041*sin(v+.29);
  break;
 case 'calf':
  pos[0]+=.81*sin(v*.26+.176)+.16*sin(v*.49);
  pos[1]+=-6.5*(1-s)+.42*cos(v*1.18+1.64)-.32*sin(v*.59)+(data.calfLift??0);
  pos[0]+=(data.calfX??0);pos[2]+=(data.calfZ??0);
  pos[2]+=.69*sin(v*.52);
  rot[0]+=.118*sin(v*1.09)+(data.calfRoll??0);rot[1]+=.21*cos(v*.48);rot[2]+=.112*sin(v*1.18+2.56);
  scl=scl.map(n=>n*max(.00001,sm(.01,.49,s)));
  break;
 case 'blink':{
  let u=mod(t+3.043,9.795),amt=bell((u-.956)/.094)+bell((u-7.55)/.128);
  amt=max(amt,(data.lid??0));
  const h=1-amt;
  scl[1]*=max(.0001,amt);scl[0]*=.963+.037*amt;scl[2]*=.12+.88*amt;
  pos[2]-=Math.sign(pos[2])*.166*h*h;pos[1]+=.179*h;break;
 }
 case 'train':{
  const tr=trainPose((data.distance??t*.926)-p.car*.629+3.02);
  pos=tr.pos;rot=tr.rot;break;
 }
 case 'greet':
  rot[1]+=.183*sin(t*1.474+p.n*2)-.23*Tn;
  rot[0]+=.088*sin(t*2.15+p.n)+.102*(1-Tn);break;
 case 'waving':{
  let v=data.dispatch??sm(0,1,Tn);
  rot[2]+=(p.n?.14:.681)*v+(.035+.124*v)*sin(t*5.697+p.n*.931);
  rot[0]+=.088*sin(t*2.93);break;
 }
 case 'crank':{
  const a=-(data.distance??t*.926)/.063+.597*p.s;
  pos[0]+=.021*cos(a);pos[1]+=.021*sin(a);break;
 }
 case 'wind':rot[2]-=.537*t+.096*sin(t*.81);break;
 case 'gimbal':rot[p.axis]+=(data.orbit??t)*p.speed+.176*sin(t*.41);if(data.lock){rot[0]*=1-data.lock;rot[1]*=1-data.lock}break;
 case 'spin':rot[p.axis??2]+=t*p.speed;break;
 case 'sway':rot[p.axis??0]+=(p.amp||.09)*sin(t*(p.speed||.93)+(p.phase||0));break;
 }
 return {pos,rot,scl};
}
export function nodeMatrix(obj){
 return new T.Matrix4().compose(toV(obj.pos),new T.Quaternion().setFromEuler(new T.Euler(...obj.rot)),toV(obj.scl));
}
