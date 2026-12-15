/* Perimeter railway. Stations are located by true arc length rather than ellipse parameter. */
import * as T from 'three';
import {PI,TAU,cl,sm,cos,sin,sqrt,atan2,mix,mod,V,lerp,O,rnd,dye,tint,curve,BRASS,HONEY,BONE,LIGHT,INK,BLUE} from './loom.mjs';
import {skinPt} from './whale.mjs';
const copper=0xbc6630,plum=0x832719,coal=0x132632,cap=0x083f43;
function buildRail(){
 let pts=[],a;
 for(let j=0;j<100;j++){
  a=TAU*j/100;
  let x=-.19+4.984*cos(a),z=(2.365+.094*cos(3*a-.29))*sin(a);
  let y=1.56-.15*cos(2*a)+.072*sin(3*a+.22);
  pts.push(V(x,y,z));
 }
 let spline=new T.CatmullRomCurve3(pts,true);
 spline.arcLengthDivisions=932;
 return spline;
}
const track=buildRail(),length=track.getLength();
export const loopLength=length;
const splineAt=u=>track.getPointAt(mod(u,1));
export function tieAt(d,side=0,up=0){
 let u=d/length;
 const p=splineAt(u),t=track.getTangentAt(mod(u,1)),x=V(t.z,0,-t.x).normalize();
 return p.addScaledVector(x,side).add(V(0,up,0));
}
export function trainPose(distance){
 const p=tieAt(distance,0,.004),v=tieAt(distance+.147).sub(tieAt(distance-.147)).normalize();
 // Locomotive faces its local +X. Heading and slope compose as Y, then local Z.
 const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0,-atan2(v.z,v.x),Math.asin(v.y),'YXZ')));
 return {pos:p.toArray(),rot:[e.x,e.y,e.z]};
}
export function trackwork(b){
 const r=rnd(197);
 const count=b.Q?266:173,loop=(side,y)=>Array.from({length:count},(_,i)=>tieAt(i*length/count,side,y));
 // Continuous turned rails, outer safety coping and a row of porcelain insulators.
 for(let s of [-1,1]){
  b.tube('gold',HONEY,loop(.101*s,0),.021,7,true);
  b.tube('iron',coal,loop(.152*s,-.09),.037,8,true);
 }
 b.tube('iron',BRASS,loop(.221,-.083),.036,7,true);
 b.tube('gold',HONEY,loop(.235,-.041),.018,6,true);
 let ties=b.Q?194:154;
 for(let j=0;j<ties;j++){
  const d=j*length/ties;
  b.strut('oak',r.pick([0x693d25,0x99562f,0xc17a46,0x7d3920]),tieAt(d,-.22,-.038),tieAt(d,.219,-.038),.064,.067);
  if(j%2===0&&b.Q)for(let s of [-1,1])b.tuft('iron',0x6b4e40,tieAt(d,.15*s,-.002),.017)
 }
 for(let j=0;j<42;j++){
  let d=length*j/42,p=tieAt(d),l=tieAt(d,.216,-.084);
  const center=V(-.14,1.91,0),t=center.clone().sub(p).normalize();
  const brace=p.clone().addScaledVector(t,.68);
  brace.y=1.96;
  const knee=tieAt(d,-.287,-.116);
  b.strut('iron',0x2e3734,l,knee,.092,.056);
  b.strut('iron',0x2e3734,knee,brace,.083,.073);
  const a=tieAt(d-length/88,.17,-.127),c=tieAt(d+length/88,.17,-.127);
  const joint=knee.clone();joint.y-=.17;
  b.strut('iron',copper,l,joint,.053,.049);
  b.strut('gold',BRASS,joint,a,.036);b.strut('gold',BRASS,joint,c,.036);
  b.orb('gold',BRASS,l,.061,7,4);
  b.orb('wick',0xffab4c,tieAt(d,.261,-.082),.039,7,4);
 }
 // Coupling band following the perimeter of the city, pinned at seven points.
 for(const s of [-1,1])for(let i=0;i<7;i++){
  const x=-4.13+i*1.39,upper=V(x,1.97,s*1.47*sqrt(cl(1-(x/4.71)**2)));
  const near=skinPt(x,s*.95,.123);
  b.strut('iron',0x423327,near,upper,.12,.174);
  if(i!==6)b.strut('gold',BRASS,near,upper.clone().add(V(.44,.046,0)),.088);
  if(i!==0)b.strut('gold',copper,near,upper.clone().add(V(-.44,.046,0)),.076);
  b.orb('iron',0x23333a,near,.175,10,6);
  b.orb('gold',HONEY,near.clone().add(V(0,.039,.126*s)),.085,9,5);
 }
}
function carriage(b,n){
 // 64 cm full bright lacquered sleeper train.
 let engine=n===0,l=engine?.591:.54;
 b.box('iron',coal,O,[l,.071,.266]);
 b.box('gold',HONEY,[0,.038,0],[l+.014,.018,.274]);
 b.box('iron',0x2b2523,[0,-.011,0],[l+.103,.047,.125]);
 for(let s of [-1,1]){
  for(let x of (engine?[-.183,-.017,.149,.247]:[-.166,.166])){
   let r=engine&&x>.1?.041:.064;
   b.cylinder('iron',INK,[x,-.025,s*.112],r,r,.053,12,[PI/2,0,0]);
   b.cylinder('gold',HONEY,[x,-.025,s*.14],r*.597,r*.597,.006,10,[PI/2,0,0]);
  }
  if(engine)b.child('motion bar '+s,[0,-.027,s*.151],[0,0,0],'crank',{s},()=>{
   b.rod('rim',0xd7913a,[-.183,0,0],[.149,0,0],.012,8);
   for(let x of [-.183,-.017,.149])b.cylinder('gold',LIGHT,[x,0,0],.019,.019,.018,9,[PI/2,0,0])
  });
  for(let x of [-.243,.243])b.rod('gold',HONEY,[x,.077,s*.134],[x,.225,s*.134],.009,7);
  b.box('gold',BRASS,[0,.064,.137*s],[l*.99,.009,.006]);
  for(let j=-3;j<=3;j++)b.tuft('gold',HONEY,[.072*j,.083,.137*s],.005);
  if(!engine){
   const r=rnd(2007+28*n+3*s);
   for(let j=-3;j<3;j++){
    if(r()<.38)continue;
    const u=(j+.443+r()*.121)*.0786,y=.155+r()*.017;
    const wool=tint(0x49251d,.74+r()*.58);
    b.orb('oak',wool,[u,y,.1353*s],[.017,.018,.006],10,6);
    b.orb('oak',wool,[u,.129,.1353*s],[.025,.021,.006],8,6);
    if(r()>.64)b.box('oak',wool,[u,y+.003,.1356*s],[.046,.007,.008]);
   }
  }
 }
 if(engine){
  b.box('tile',plum,[-.197,.132,0],[.192,.201,.25]);
  b.box('wick',0xffb041,[-.196,.181,0],[.171,.099,.256]);
  for(let s of [-1,1])for(let a of [-1,0,1])b.box('gold',BRASS,[-.198+a*.085,.174,s*.129],[.018,.129,.016]);
  b.box('iron',cap,[-.19,.254,0],[.26,.038,.31]);
  b.box('gold',BRASS,[-.19,.236,0],[.25,.013,.316]);
  b.cylinder('tile',0xa6331b,[.081,.132,0],.097,.097,.345,20,[0,0,PI/2]);
  for(let j=0;j<4;j++)b.torus('gold',HONEY,[-.071+.1*j,.132,0],.095,.017,[0,PI/2,0],18,5);
  b.cylinder('coal',0x161718,[.257,.132,0],.104,.101,.039,18,[0,0,PI/2]);
  b.orb('candle',0xffb346,[.283,.164,0],.056);
  b.torus('rim',HONEY,[.29,.164,0],.053,.012,[0,PI/2,0],12,5);
  b.lathe('iron',coal,[.168,.216,0],[[0,.061],[.021,.062],[.048,.039],[.116,.048],[.147,.069],[.166,.07],[.166,.04]],12);
  b.cylinder('gold',HONEY,[.168,.365,0],.072,.072,.016,18);
  b.torus('rim',HONEY,[.168,.383,0],.057,.011,[PI/2,0,0],15,5);
  b.rod('iron',INK,[-.065,.198,0],[-.065,.317,0],.013,8);
  b.lathe('gold',HONEY,[-.065,.274,0],[[0,.044],[.011,.051],[.023,.036],[.051,.031],[.061,.01]],13);
  b.orb('gold',HONEY,[-.065,.337,0],.009,10,6);
  for(let s of [-1,1]){
   b.rod('gold',HONEY,[-.087,.189,.089*s],[.202,.189,.089*s],.009,7);
   b.rod('rim',BRASS,[.202,.189,.089*s],[.232,.034,.111*s],.009,7);
   b.box('iron',coal,[-.197,.099,.133*s],[.13,.061,.01]);
   // A miniature fleet badge on each side of the cab.
   b.local([-.197,.099,.141*s],[0,s>0?0:PI,0],()=>{
    let numbers=['1111110','1111101','1001111'];
    for(let j=0;j<3;j++){
     let x=(j-1)*.035;
     const mask=numbers[j];
     for(let i=0;i<7;i++)if(mask[i]==='1'){
      const dx=[0,-1,-1,0,1,1,0][i],dy=[2,1,-1,-2,-1,1,0][i];
      b.box('gold',LIGHT,[x+.01*dx,.009*dy,0],dx?[.004,.02,.003]:[.024,.004,.003]);
     }
    }
   })
  }
  b.point('funnel',[.168,.423,0]);b.point('headlamp',[.309,.168,0]);
  b.light([.403,.163,0],0xffac46,1.44,1.41,'train',.08);
 }else{
  b.box('tile',n%2?0x952f1c:0x0b5057,[0,.143,0],[l-.02,.213,.263]);
  b.box('wick',n%2?0xffba55:0xffd892,[0,.166,0],[l-.055,.098,.27]);
  for(let s of [-1,1]){
   for(let i=-3;i<=3;i++)b.box('tile',plum,[i*.0786,.162,s*.138],[.02,.124,.018]);
   for(let h of [.105,.216])b.box('gold',HONEY,[0,h,s*.137],[l-.033,.013,.012]);
   b.box('iron',INK,[l*.46*s,.125,0],[.015,.23,.253]);
  }
  b.box('iron',cap,[0,.246,0],[l+.032,.036,.31]);
  b.box('gold',HONEY,[0,.225,0],[l+.037,.011,.305]);
  b.box('tile',cap,[0,.273,0],[l-.057,.03,.19]);
  for(let j=-2;j<=2;j++)b.box('gold',BRASS,[j*.087,.287,0],[.011,.009,.186]);
  if(n===4)for(let s of [-1,1])b.orb('glaze',0xff3b12,[-.291,.092,.077*s],.025,8,4);
 }
}
export function locomotive(b){
 for(let i=0;i<5;i++){
  b.child('tram '+i,[0,0,0],[0,0,0],'train',{car:i},()=>{
   b.local([0,.102,0],[0,0,0],()=>carriage(b,i));
  });
 }
}
