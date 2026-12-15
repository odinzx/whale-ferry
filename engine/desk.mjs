/** The maker's desk. A second world at a different scale. */
import {PI,TAU,sin,cos,max,min,cl,pow,abs,mix,sm,sqrt,atan2,curve,bez,V,O,rnd,tint,dye,INK,BLUE,BONE,LIGHT,HONEY,BRASS} from './loom.mjs';
import {rosette} from './timepiece.mjs';
const floorY=-7.66,wood=0x482119,old=0x71381e,copper=0xba6c2d,gilt=0xf8bf64,cream=0xf3debb,night=0x092b36,emerald=0x125653,black=0x171f25,rust=0xa3371d;
const axis=[PI/2,0,0];
function leaf(b,key,w,h,kind='flat'){
 if(kind==='flat')b.surf(key,0xffffff,1,1,(u,v)=>V((u-.5)*w,0,(v-.5)*h),{flip:true});
 else b.surf(key,0xffffff,72,1,(u,v)=>V(cos(TAU*u)*.5*w*v,0,sin(TAU*u)*.5*h*v),{wrapU:true});
}
function stand(b){
 const y=floorY+.061;
 b.local([0,y,0],[0,0,0],()=>{
  // Tiny leveling feet fitted with knurled brass collars.
  for(let i=0;i<5;i++){
   let a=TAU*i/5;
   b.local([11.764*sin(a),.171,11.764*cos(a)],[0,a,0],()=>{
    b.orb('oak',wood,O,[.728,.36,.728],22,13);
    b.cylinder('gold',BRASS,[0,.142,0],.651,.612,.178,24);
   });
  }
  b.lathe('walnut',wood,O,[[.314,0],[.314,13.3],[.364,13.49],[.517,13.648],[.652,13.63],[.79,13.395],[.865,13.336],[1.037,13.161],[1.098,13.127],[1.592,13.13],[1.862,13.281],[1.946,13.279],[2.082,13.108],[2.111,12.93],[2.188,12.81],[2.357,12.73],[2.372,12.676],[2.372,0]],144);
  b.cylinder('jade',night,[0,1.414,0],13.17,13.17,.718,144);
  for(let [h,r,size] of [[.55,13.63,.028],[.738,13.564,.062],[1.012,13.25,.112],[1.164,13.18,.036],[1.657,13.182,.036],[1.818,13.248,.109],[2.126,12.893,.066],[2.389,12.493,.078]]){
   b.torus('gold',HONEY,[0,h,0],r,size,axis,144,7);
  }
  for(let j=0;j<180;j++){
   const a=TAU*j/180;
   b.local([13.177*sin(a),1.412,13.177*cos(a)],[0,a,0],()=>{
    b.box('gold',j%5===0?LIGHT:BRASS,[0,.02,0],[j%5===0?.061:.024,j%5===0?.389:.182,.038]);
    if(j%5===0)b.tuft('rim',HONEY,[.211,0,.011],.061);
   });
  }
  b.cylinder('jade',night,[0,2.382,0],12.521,12.534,.095,142);
  for(let [r,w] of [[3,.044],[4,.053],[7.61,.031],[8.155,.073],[10.31,.027],[11.611,.03],[12.11,.041]]){
   b.torus('gold',HONEY,[0,2.437,0],r,w,axis,123,6)
  }
  // Concentric brass waves engraved on a navy lacquer sea.
  for(let j=0;j<19;j++){
   let v=TAU*j/19;
   b.local([10.429*cos(v),2.444,10.429*sin(v)],[0,-v,0],()=>{
    for(let k=0;k<4;k++){
     const r=1.241-.232*k;
     b.tube('gold',BRASS,Array.from({length:17},(_,i)=>{
      let a=(i/16-.5)*PI;return [.199+r*cos(a),0,r*sin(a)]
     }),.021,4);
    }
    b.tuft('rim',HONEY,[-.866,0,0],[.674,.03,.139]);
   });
  }
  for(let j=0;j<8;j++){
   let v=TAU*j/8;
   b.local([0,2.441,0],[0,v,0],()=>{
    b.face('gold',j%2?BRASS:HONEY,[[0,0,1.224],[0,0,j%2?5.67:7.487],[.462,.02,2.99]]);
   });
  }
  b.local([0,1.386,13.165],[0,0,0],()=>{
   b.box('gold',BRASS,O,[4.187,.824,.166]);
   b.box('iron',night,[0,0,.086],[3.968,.716,.056]);
   for(let j=-3;j<=3;j++){
    let k=j===0?.306:abs(j)===1?.166:.084;
    b.local([j*.56,0,.126],[0,0,0],()=>rosette(b,[0,0,0],k));
   }
   for(let s of [-1,1])b.orb('gold',gilt,[s*1.949,.011,.116],.084,9,6);
  })
 });
 // Crystal dust cover. Its hairline ribs catch the light, leaving the figure legible.
 const points=[[-5.122,12.438],[-4.982,12.534],[-4.786,12.461],[-4.642,12.371],[1.07,12.371]];
 for(let i=1;i<=36;i++){
  let a=i/36*PI/2;points.push([1.07+12.369*sin(a),12.371*cos(a)]);
 }
 b.lathe('crystal',0xd0f5ff,O,points,144);
 b.torus('rim',HONEY,[0,-4.786,0],12.45,.046,axis,134,6);
 b.cylinder('gold',BRASS,[0,13.491,0],.681,.546,.196,33);
 b.orb('gold',HONEY,[0,13.681,0],[.455,.288,.455],21,13);
 b.torus('gold',BRASS,[0,14.361,0],.716,.117,[0,.148,0],47,9);
 b.orb('jade',emerald,[0,14.361,0],.244,19);
}
function watch(b,p){
 const r=rnd(6721);
 b.local(p,[0,-.39,0],()=>{
  b.lathe('gold',BRASS,O,[[0,0],[.03,2.556],[.18,2.889],[.405,3.032],[.582,3.064],[.741,2.992],[.836,2.874],[.893,2.616],[.743,2.501]],76);
  b.torus('rim',HONEY,[0,.75,0],2.81,.141,axis,73,8);
  b.torus('gold',0x8d4713,[0,.874,0],2.56,.049,axis,73,5);
  b.local([0,.821,0],[0,0,0],()=>leaf(b,'dial',5.277,5.277,'round'));
  for(let j=0;j<96;j++){
   const a=TAU*j/96;
   b.tuft('rim',HONEY,[2.942*sin(a),.614,2.942*cos(a)],.068);
  }
  for(let [j,len,w] of [[0,1.448,.082],[1,2.019,.06],[2,2.186,.025]]){
   b.child('pocket '+j,[0,.904+j*.067,0],[0,0,0],'hands',{j},()=>{
    const k=j===2?'tile':'onyx',col=j===2?rust:inkDark;
    b.box(k,col,[0,0,-len*.384],[w,.033,len*1.22]);
    b.tuft(k,col,[0,0,-len*.797],[w*1.7,.044,len*.167],1);
    b.torus(k,col,[0,0,.445],.111,w*.53,axis,18,5);
   })
  }
  b.orb('gold',BRASS,[0,1.151,0],.128,17);
  b.rod('gold',BRASS,[0,.52,-2.791],[0,.52,-3.65],.21,16);
  b.orb('rim',HONEY,[0,.52,-3.488],[.341,.341,.223],16);
  b.torus('gold',BRASS,[0,.471,-3.714],.584,.098,axis,31,7);
  for(let j=0;j<38;j++){
   const t=j/37;
   let x=-t*8.63,z=-4.03+sin(t*7.337)*.982;
   b.torus('gold',r.pick([BRASS,HONEY,copper]),[x,.131+(1-sm(0,.151,t))*.433,z],.191,.046,[j%2?.477:1.496,0,.03],14,4);
  }
 });
}
const inkDark=0x12202b;
function pencil(b,p){
 b.local(p,[0,-.84,0],()=>{
  b.rod('tile',0x932815,[-5.073,.204,0],[4.78,.204,0],.217,6);
  b.rod('oak',0xe7bc7c,[4.78,.204,0],[5.868,.204,0],.217,13,.037);
  b.rod('onyx',0x181513,[5.82,.204,0],[6.08,.204,0],.062,12,.001);
  for(let j=0;j<8;j++)b.rod('gold',j%3?BRASS:HONEY,[-5.32+j*.079,.204,0],[-5.22+j*.079,.204,0],j%3?.236:.253,18);
  b.orb('iron',0x443938,[-5.44,.204,0],[.31,.209,.213],14)
 });
}
function tea(b,p){
 b.local(p,[0,-.32,0],()=>{
  b.lathe('porcelain',0xf0dbb6,O,[[0,.09],[.011,2.428],[.156,3.446],[.38,4.293],[.533,4.592],[.578,4.707],[.641,4.679],[.596,4.404],[.424,3.568],[.301,2.33],[.294,0]],96);
  for(let r of [3.986,4.466])b.torus('rim',BRASS,[0,r>4?.607:.501,0],r,.027,axis,73,6);
  b.lathe('porcelain',0xf1e6c4,O,[[.308,0],[.321,1.729],[.452,1.753],[.688,2.044],[1.254,2.514],[2.46,2.808],[3.546,2.933],[3.667,2.923],[3.674,2.841],[3.555,2.775],[2.397,2.639],[1.398,2.243],[.74,1.691],[.71,0]],84);
  b.torus('rim',HONEY,[0,3.632,0],2.893,.068,axis,78,7);
  b.torus('jade',0x1c5557,[0,3.399,0],2.913,.045,axis,81,5);
  b.cylinder('onyx',0x742f0e,[0,3.027,0],2.789,2.789,.011,87);
  b.tube('porcelain',0xf0ddba,curve([[2.62,2.846,0],[3.617,3.376,0],[4.457,3.002,0],[4.376,1.943,0],[2.328,.978,0]],27),.243,10);
  b.torus('rim',BRASS,[3.177,3.247,0],.237,.034,[0,1.571,.27],19,5)
 })
}
function books(b,p){
 const r=rnd(4636);
 for(let j=0;j<3;j++){
  b.local([p[0]+r.n(),p[1]+j*1.941,p[2]+r.n()],[0,-.24+.28*r.n(),0],()=>{
   const col=[0x12393d,0x6e2d1e,0x0c2137][j];
   b.box('lime',0xc2a476,[0,.965,0],[15.79,1.711,11.075]);
   for(let i=0;i<13;i++)b.box('lime',tint(0xb79667,.76+.335*r()),[r()*.085,.128+i*.132,0],[15.801,.039,11.117+r()*.116]);
   for(let h of [.104,1.865])b.box('oak',col,[0,h,0],[16.388,.229,11.635]);
   b.rod('oak',col,[-8.158,.976,-5.472],[8.158,.976,-5.472],.972,21);
   for(let x of [-7.63,-7.21,-2.53,2.462,7.205,7.63])b.rod('gold',gold,[x,.976,-5.476],[x+.081,.976,-5.476],.981,21);
   for(let h of [-1,1]){
    b.box('gold',BRASS,[h*7.686,1.996,0],[.059,.011,10.534]);
    b.box('gold',BRASS,[0,1.996,h*5.24],[15.411,.011,.058]);
   }
   b.torus('gold',HONEY,[0,1.992,0],2.681,.028,axis,49,6);
  });
 }
}
const gold=0xcb863e;
function lamp(b,p){
 b.local(p,[0,-.366,0],()=>{
  b.lathe('gold',0x935224,O,[[0,.285],[0,4.19],[.33,4.39],[.69,4.184],[1.032,3.742],[1.198,2.216],[1.308,1.711],[1.971,1.397],[2.763,.591],[3.04,.521],[3.187,.41],[17.536,.353]],55);
  b.torus('jade',emerald,[0,1.102,0],3.236,.143,axis,43,8);
  b.orb('gold',BRASS,[0,17.52,0],.66,23);
  b.tube('gold',BRASS,curve([[0,17.461,0],[0,20.919,0],[3.14,22.084,0],[6.447,20.863,0],[6.99,19.417,0]],29),.29,9);
  b.local([6.995,19.42,0],[.064,0,.32],()=>{
   b.lathe('jade',0x0c493c,O,[[-4.331,6.492],[-4.017,6.581],[-3.703,6.539],[-.964,2.179],[-.572,1.717],[0,1.432],[.226,.463]],54);
   b.torus('rim',BRASS,[0,-4.181,0],6.523,.238,axis,68,7);
   b.cylinder('star',0xffaf54,[0,-4.22,0],6.39,6.381,.01,51);
   b.orb('candle',0xffaf46,[0,-4.418,0],[1,.691,1],15);
  });
 });
}
function wall(b){
 b.box('lime',0x476162,[0,13,-38.832],[169,92,.792]);
 b.box('oak',0x30261e,[0,33,-37.614],[182,5,.493]);
 // Tall sash, a line of bokeh and a warm joiner's bench.
 for(let s of [-1,1])b.local([s*29,14,-37.41],[0,0,0],()=>{
  b.box('oak',wood,O,[46,54,1.577]);
  b.box('window',0xffddaf,[0,0,1.016],[43.499,50.611,.467]);
  for(let j=-2;j<=2;j++)b.box('oak',0x3d2216,[j*7.23,0,1.837],[.59,52,.903]);
  for(let j=-2;j<=2;j++)b.box('oak',0x4b2d21,[0,j*9.57,1.948],[44,.548,.968]);
  for(let j=0;j<7;j++)b.box('oak',0x724025,[0,23.87-j*4.842,2.952],[45.2,.759,2.171],[.177,0,0]);
  b.box('oak',old,[0,-18,2.939],[45.18,2.018,3.472])
 });
 b.box('oak',old,[0,-5,-28.42],[101,1.018,12.471]);
 const r=rnd(4553);
 for(let i=0;i<29;i++){
  const x=-51+102*r(),h=2.177+r()*10,z=-29.14+r.n()*4.411;
  if(x<-4&&x>-14)continue;
  b.box('oak',r.pick([0x183037,0x651d13,0x2d393f,0x795229]),[x,-4.53+h/2,z],[1.77,h,4.988],[0,.22*r.n(),.066*r.n()]);
  b.box('gold',HONEY,[x,-6.4+h,z+2.508],[1.776,.19,.127])
 }
}
export function desk(b){
 b.child('cabinet',[0,0,0],[0,0,0],'',{},part=>{
  b.box('walnut',0x67321b,[0,floorY-1.666,0],[150,3.288,95]);
  for(let i=-4;i<=4;i++)b.box('walnut',tint(0x7a4027,.916+.169*sin(34*i)),[0,floorY-.074,i*10.5],[139,.139,10.484]);
  b.local([2.03,floorY+.037,3.922],[0,.069,0],()=>{
   b.box('lime',BONE,[0,-.021,0],[46,.039,29.123]);
   leaf(b,'chart',46,29.12)
  });
  stand(b);wall(b);
  books(b,[-21.831,floorY,1.321]);tea(b,[17.531,floorY+.069,12.247]);
  watch(b,[-15.161,floorY+.112,14.763]);pencil(b,[10.446,floorY+.106,21.266]);
  lamp(b,[-24.41,floorY,-10.21]);
  b.child('mail',[-2.16,floorY+.126,19.217],[0,-.124,0],'',{},()=>{
   b.box('lime',cream,[0,-.043,0],[17.079,.081,9.347]);
   leaf(b,'letter',17.08,9.322);
   b.point('period',[(1623/2400-.5)*17.08,.068,(771/1310-.5)*9.322]);
   b.child('sun seal',[(1285/2400-.5)*17.08,.037,(874/1310-.5)*9.322],[0,0,0],'seal',{},()=>{
    b.orb('stamp',0xff7425,O,[.356,.098,.356],29,15);
    b.torus('gold',HONEY,O,.353,.026,axis,38,6)
   })
  });
 })
}
