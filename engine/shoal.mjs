// Folding kites, with gilt keels and scarlet bands. Local course is -X.
import {V,O,PI,TAU,sin,cos,atan2,cl,sm,mix,pow,sqrt,max,min,mod,abs,lerp,BRASS,HONEY,BONE,tint,dye,rnd} from './loom.mjs';
const paper=0xffdd98,burn=0xeb4213;
export function kite(b,idx){
 const white=idx%3!==1,top=white?0xffc876:0xec4b11,sh=white?0xcc5d1d:0x951c0c;
 const line=[[-.81,.001,.02],[-.598,.176,.18],[-.32,.264,.227],[-.076,.24,.216],[.224,.16,.154],[.49,.084,.065],[.601,.021,.032]];
 const core=(i,a)=>V(line[i][0],line[i][1]*cos(a)+.038*sin((i+1)*.48),line[i][2]*sin(a));
 const seg=b.Q?12:8;
 for(let i=0;i<6;i++)for(let j=0;j<seg;j++){
  let a=TAU*j/seg,u=a+TAU/seg;
  const c0=i===1||i===4?burn:cos(a)>.1?top:paper;
  b.face('silk',tint(c0,j%2?.875:1.22),[core(i,a),core(i,u),core(i+1,u),core(i+1,a)]);
 }
 for(let s of [-1,1]){
  let a=V(.46,.011,0),t=V(1.034,.434*s,-.083*s),c=V(.885,-.02,0),d=V(.736,.181*s,.047*s);
  b.face('silk',burn,[a,t,d]);b.face('silk',paper,[a,d,c]);b.face('silk',top,[d,t,c]);
  b.face('silk',sh,[[-.348,.064,s*.19],[.216,-.35,s*.54],[.122,-.049,s*.207]]);
  b.face('silk',top,[[-.348,.064,s*.19],[.134,-.127,s*.551],[.216,-.35,s*.54]]);
  b.tuft('glaze',0xffeba5,[-.562,.108,s*.176],.052,1);
 }
 b.face('silk',sh,[[-.346,.202,0],[.233,.471,0],[.187,.179,.008]]);
 if(b.Q)b.tube('gold',HONEY,line.map((p,i)=>core(i,0)),.011,5);
}
export function school(b,N=43){
 const r=rnd(653511);
 for(let i=0;i<N;i++){
  let p={i,shift:r(),depth:r(),y:r.n(),rate:r(),lift:r(),phase:r()*TAU,mag:r()};
  b.child('paper carp '+i,[0,0,0],[0,0,0],'shoal',p,()=>kite(b,i))
 }
}
export function schooling(p,t,phase=0){
 const wave=p.i%3===1?1:0;
 let z=wave?6.7+5.83*p.depth:-5-8.34*p.depth;
 let start=phase-1.93*p.shift-1.002*p.rate;
 const life=sm(0,1,start)*sm(14.72,12.2,start),u=cl(start/13.5);
 const f=.27+.51*p.mag**2;
 let x=21-u*43+3.8*p.y+.87*sin(1.41*t+p.phase),y=wave?-5.61+3.31*pow(u,1.51):4.61+3.81*cos(7.366*u+p.phase*.15);
 y+=1.73*p.y+2.23*sin(6.77*u-.84)+sin(2.37*t+p.phase)*.253+u*p.lift*3.22;
 z+=.472*sin(1.9*t+p.phase)+.82*cos(u*6);
 let rot=[.24*cos(p.phase+1.88*t),.22*sin(5.339*t+p.phase)-.13,-.46*cos(u*6.77-.84)+.136*sin(p.phase+2*t)];
 return {pos:[x,y,z],rot,scl:[f*life,f*life,f*life].map(x=>max(.00001,x))};
}
