/* Meridian hall and the mechanism that winds the morning. */
import {TAU,PI,min,max,sqrt,cl,mix,sm,abs,sin,cos,exp,pow,V,O,lerp,rnd,dye,tint,curve,bez,BONE,HONEY,LIGHT,INK,BRASS,BLUE,RAD} from './loom.mjs';
import {wood,dark,cedar,roof,ceramic,cream,eaves,pen,lampion} from './lantern.mjs';
const brass=0xbd7234,glint=0xedad57,old=0x5a3b29,jade=0x086566,stone=0x1f3535,navy=0x102f3b,amber=0xff9333;
const v=[PI/2,0,0];
export function rosette(b,pos,r,key='gold',color=HONEY){
 const c=V(...pos);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  let rt=r*(i%2?.67:1);
  const p=c.clone().add(V(cos(a)*rt,sin(a)*rt,0)),h=V(-sin(a)*.17*r,cos(a)*.17*r,0);
  let p0=c.clone().add(h),p1=c.clone().sub(h),q=c.clone().add(V(.26*rt*cos(a),.26*rt*sin(a),.21*r));
  b.face(key,color,[p,p0,q]);b.face(key,tint(color,.77),[p,q,p1]);
  b.face(key,tint(color,.81),[p,p1,p0]);
 }
 b.orb('glaze',0xffdd77,c.clone().add(V(0,0,.15*r)),r*.145,9,5);
}
function azimuthScale(b,r,z,marks=96){
 for(let i=0;i<marks;i++){
  let a=TAU*i/marks,primary=i%8===0,secondary=i%4===0,w=primary?.118:secondary?.077:.038;
  b.box(primary?'glaze':'gold',primary?0xffcf63:0xe2ac57,[r*cos(a),r*sin(a),z],[w,primary?.029:.014,.014],[0,0,a]);
  if(primary){
   let ra=r-.088;
   b.tuft('jade',0x13a5a0,[ra*cos(a),ra*sin(a),z+.019],.039,1);
  }
 }
}
function orbit(b,r,angle,tilt,direction,variation){
 b.child('celestial longitude '+variation,O,[angle,tilt,.211*direction],'gimbal',{speed:direction*(.107+.053*variation),axis:variation-1,q:variation},()=>{
  b.band('gold',variation===1?HONEY:BRASS,O,r-.049,r+.023,.054,v,66);
  b.torus('rim',LIGHT,[0,0,.029],r,.011,[0,0,0],64,5);
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   let p=[r*cos(a),r*sin(a),0];
   b.orb('gold',HONEY,p,.048,8,6);
   if(i===3||i===7){
    let rad=variation===1?.123:.083;
    b.orb(variation===1?'jade':'glaze',variation===1?0x225f65:0xff8931,p,rad,14,8);
    b.torus('rim',LIGHT,p,rad*1.24,.011,[.83,.2,0],19,5);
   }
  }
 });
}
function dial(b){
 // These rings remain hollow. The sun hangs in empty space between them.
 b.band('iron',old,O,1.49,1.73,.238,v,112);
 b.band('jade',navy,[0,0,.127],1.516,1.703,.042,v,96);
 for(const s of [-1,1]){
  for(const r of [1.49,1.725])b.torus('gold',glint,[0,0,s*.123],r,.038,[0,0,0],110,9);
  b.local([0,0,.139*s],[0,s===1?0:PI,0],()=>azimuthScale(b,1.631,.022,s===1?120:72));
  for(let j=0;j<4;j++){
   let a=PI*j*.5,r=1.742;
   b.local([r*cos(a),r*sin(a),.121*s],[0,0,a],()=>{
    b.box('gold',BRASS,[0,0,-s*.106],[.182,.243,.308]);
    b.torus('rim',HONEY,[.019,0,.068*s],.118,.026,[0,0,0],18,6);
    b.orb('jade',0x148382,[.019,0,.071*s],.095,12);
   });
  }
 }
 b.child('solar escapement',O,[0,0,0],'spin',{speed:-.02167},()=>{
  b.cog('gold',0xeb9c44,O,1.446,72,.064,[0,0,0],0);
  b.torus('rim',LIGHT,[0,0,.047],1.354,.017,[0,0,0],78,5);
  for(let i=0;i<12;i++){
   let a=TAU*i/12;
   b.local([1.34*cos(a),1.34*sin(a),.056],[0,0,a],()=>{
    b.box('gold',HONEY,[-.075,0,0],[.211,.036,.044]);
    b.tuft('glaze',i%3?0xffb026:0xffd893,[-.154,0,.013],[.057,.045,.047],1);
   })
  }
 });
 for(const s of [-1,1])b.child('counter wheel '+s,[s*1.573,-.84,.105],[0,0,0],'spin',{speed:s*.176},()=>{
  b.cog('gold',s===1?HONEY:BRASS,O,.319,19,.089,[0,0,0],5);
  b.orb('jade',0x106565,[0,0,.042],.073,12);
 });
 orbit(b,1.196,.23,.68,1,1);
 orbit(b,1.021,1.15,-.18,-1,2);
 orbit(b,.789,-.19,-.36,1,3);
 b.child('solar crown',O,[0,0,0],'spin',{speed:.097},()=>{
  b.torus('gold',HONEY,O,.608,.033,[0,0,0],56,8);
  for(let j=0;j<24;j++){
   let a=TAU*j/24;
   b.local([.617*cos(a),.617*sin(a),0],[0,0,a],()=>{
    b.rod('rim',HONEY,[0,0,0],[j%2?.083:.218,0,0],j%2?.025:.033,7,.003);
   });
  }
 });
 b.orb('flame',0xff9a21,O,.412,43,30);
 b.torus('rim',LIGHT,O,.425,.015,[PI*.41,0,0],44,6);
 b.torus('gold',BRASS,O,.513,.016,[.241,0,.99],44,5);
 b.light([0,0,.51],0xff7a22,27,5,'sun',.44);
 b.point('solar',[0,0,.01]);
 b.point('clock',[.07,1.681,.186]);
 // Observational sight above the dial, star and four graduated capillaries.
 b.cylinder('gold',BRASS,[0,1.995,0],.068,.019,.51,11);
 b.torus('gold',HONEY,[0,2.14,0],.166,.019,[0,0,0],31,5);
 rosette(b,[0,2.146,.024],.292);
}
export function meridian(b){
 b.local([.147,2.079,-.127],[0,-.231,0],()=>{
  b.cylinder('iron',stone,[0,.121,0],1.312,1.157,.298,8,[0,PI*.125,0]);
  b.cylinder('gold',glint,[0,.276,0],1.222,1.222,.072,8,[0,PI*.125,0]);
  b.cylinder('tile',navy,[0,.475,0],1.081,1.011,.416,8,[0,PI*.125,0]);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   b.local([.973*sin(a),.496,.973*cos(a)],[0,a,0],()=>{
    b.box('glaze',0xffb349,[0,0,.012],[.591,.228,.042]);
    for(let i=-3;i<=3;i++)b.box('oak',wood,[i*.094,0,.047],[.023,.269,.04]);
    for(let i of [-1,1])b.box('gold',BRASS,[0,.125*i,.043],[.711,.028,.055]);
   });
  }
  b.cylinder('oak',dark,[0,.648,0],1.131,1.255,.132,8,[0,PI*.125,0]);
  b.cylinder('gold',glint,[0,.739,0],1.293,1.293,.058,8,[0,PI*.125,0]);
  b.cylinder('iron',0x36291f,[0,.801,0],1.224,1.186,.093,8,[0,PI*.125,0]);
  b.cylinder('tile',navy,[0,1.135,0],.855,.735,.68,12);
  for(let j=0;j<12;j++){
   let a=TAU*j/12;
   b.local([.82*sin(a),1.143,.82*cos(a)],[0,a,0],()=>{
    b.box('glaze',0xff932d,[0,0,0],[.222,.411,.055]);
    for(let i of [-1,0,1])b.box('gold',BRASS,[i*.113,0,.031],[.026,.516,.047]);
    b.box('gold',BRASS,[0,.069,.034],[.273,.031,.046]);
    b.cylinder('oak',cedar,[.247,-.015,.087],.054,.047,.684,9);
    b.cylinder('gold',HONEY,[.247,-.215,.087],.057,.057,.093,9);
   })
  }
  eaves(b,[0,1.482,0],2.22,2.023,.416,1,roof,1);
  b.child('zenith',[0,3.597,0],[0,0,0],'',{},()=>dial(b));
  for(let s of [-1,1]){
   const p=s*1.454;
   b.local([p,0,0],[0,0,.041*s],()=>{
    b.lathe('iron',0x3d3026,O,[[.06,.27],[.216,.294],[.29,.211],[1.071,.173],[1.13,.239],[1.176,.241],[1.29,.158],[2.385,.111],[2.544,.202],[2.669,.1]],14);
    for(let [h,r] of [[.32,.219],[.84,.203],[1.175,.245],[1.233,.203],[1.46,.165],[2.303,.153],[2.492,.207]])b.cylinder('gold',HONEY,[0,h,0],r,r,.048,16);
    b.cylinder('jade',0x186e68,[0,1.87,0],.15,.13,.692,12);
    for(let a=0;a<6;a++){
     let u=TAU*a/6;
     b.rod('gold',BRASS,[.154*cos(u),1.48,.154*sin(u)],[.141*cos(u),2.35,.141*sin(u)],.017,6);
    }
    b.rod('gold',BRASS,[0,2.48,0],[.375*s,3.54,0],.081,10,.056);
    b.rod('gold',glint,[.31*s,3.53,0],[0,3.59,0],.093,10,.127);
   });
   let r=[V(.661*s,.917,.732),V(1.04*s,1.737,.565),V(1.727*s,1.277,.606),V(1.473*s,2.614,.061)];
   b.tube('gold',BRASS,bez(r,19),.051,8);
   b.tube('rim',glint,bez(r.map(q=>q.clone().add(V(s*.054,0,.071))),17),.023,6);
   let t=V(s*1.31,1.181,.59);
   lampion(b,t,.138,0xff5512,1.22,1);
  }
 });
}
