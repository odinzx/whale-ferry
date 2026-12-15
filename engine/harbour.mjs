import {couriers} from './purveyors.mjs';
import * as T from 'three';
import {PI,TAU,sm,cl,cos,sin,abs,max,min,sqrt,exp,atan2,pow,lerp,rnd,fb,dye,tint,V,O,curve,bez,mix,BRASS,HONEY,INK,BONE,LIGHT,BLUE,RAD} from './loom.mjs';
import {wood,dark,cedar,cream,roof,ceramic,fire,stone,house,pen,pine,lampion,eaves,strand} from './lantern.mjs';
import {meridian,rosette} from './timepiece.mjs';
import {trackwork,locomotive} from './rail.mjs';
const gold=0xcb7732,rust=0x8e3319,ink=0x172831,lead=0x3f4a4c,earth=0x40261c,red=0xaf2410;
const vert=[PI/2,0,0];
function plinth(b){
 // Lobed copper gunnels. The whale's saddle has an uninterrupted open gallery.
 let rings=[[1.198,.782],[1.24,.859],[1.59,.921],[1.651,.946],[1.741,.956],[1.997,.987],[2.057,1],[2.119,.976],[2.134,.03]];
 const pt=(u,f,y)=>V(-.192+4.486*cos(u)*f,y,(1.924+.071*cos(3*u-.29))*sin(u)*f);
 for(let i=0;i<rings.length-1;i++){
  const co=[0x5f3520,0x672e18,0x133937,0xbd7332,0x142c33,0x9f5228,0x49352a,0x4d3f33][i];
  b.surf(i===3||i===5?'gold':'oak',co,106,1,(u,v)=>{
   const r=rings[i+v];
   return pt(u*TAU,r[1],r[0]);
  },{wrapU:true,flip:true});
 }
 for(const [y,f] of [[1.651,.949],[1.739,.961],[1.987,.996],[2.068,1.002]]){
  b.tube('gold',HONEY,Array.from({length:112},(_,j)=>pt(TAU*j/112,f,y)),.021,6,true);
 }
 for(let j=0;j<68;j++){
  const a=TAU*j/68,p=pt(a,.985,1.857);
  const q=pt(a+.0001,.981,0).sub(pt(a-.0001,.981,0));
  const r=atan2(q.z,-q.x);
  b.local(p,[0,r,0],()=>{
   b.cylinder('iron',dark,O,.101,.101,.045,16,vert);
   b.torus('rim',HONEY,[0,0,.028],.083,.015,[0,0,0],14,5);
   b.cylinder(j%5===2?'jade':'wick',j%5===2?BLUE:0xffa335,[0,0,.027],.073,.073,.018,14,vert);
   if(j%4===0)b.box('gold',BRASS,[.002,0,.042],[.012,.161,.021]);
  });
 }
 // Curved railings of the upper promenade.
 for(let h of [.075,.174])b.tube('oak',cedar,Array.from({length:136},(_,i)=>pt(i/136*TAU,.986,2.118+h)),.017,6,true);
 for(let j=0;j<100;j++){
  let p=pt(j/100*TAU,.985,2.193);
  b.cylinder('oak',dark,p,.023,.019,.198,6);
  if(j%2===1)b.orb('gold',HONEY,p.clone().add(V(0,.118,0)),.035,6,4);
 }
}
function pavilion(b,pos,scale=1){
 b.local(pos,[0,-.14,0],()=>{
  b.box('iron',stone,[0,.128,0],[1.037,.26,1.011]);
  for(let j=0;j<3;j++){
   const width=1-j*.168,r=.345*width,y=.255+j*.846;
   b.local([0,y,0],[0,0,0],()=>{
    b.box('oak',dark,[0,.032,0],[1.04*width,.081,1.031*width]);
    b.box('tile',0x873418,[0,.093,0],[.996*width,.059,.994*width]);
    b.box('glaze',j===1?0xff9b34:0xffc667,[0,.33,0],[r*1.293,.54,r*1.31]);
    for(let s of [-1,1]){
     for(let a of [-1,1]){
      b.cylinder('oak',red,[s*r,.362,a*r],.056*width,.043*width,.606,8);
      b.cylinder('gold',BRASS,[s*r,.197,a*r],.052*width,.052*width,.135,7);
      lampion(b,[s*r*1.285,.449,a*r*1.281],.064*width,fire,1.4);
     }
     for(let t=-2;t<=2;t++){
      let v=t*.302*r;
      b.box('oak',wood,[v,.348,r*.666*s],[.02,.52,.022]);
      b.box('oak',wood,[r*.666*s,.348,v],[.022,.52,.02]);
     }
     b.box('gold',HONEY,[0,.441,r*.681*s],[r*1.35,.023,.025]);
     b.box('gold',HONEY,[r*.68*s,.441,0],[.025,.022,r*1.35]);
    }
    pen(b,[0,.128,0],.96*width,.96*width,.158*width,cedar);
    eaves(b,[0,.633,0],1.354*width,1.354*width,j===2?.44:.28,1,roof,1)
   });
  }
  b.cylinder('gold',BRASS,[0,3.264,0],.023,.007,.689,7);
  b.orb('rim',HONEY,[0,3.583,0],.048,10);
  b.point('pagoda',[0,3.59,0]);
  b.light([-.27,2.06,.433],0xff6922,1.78,1.61,'',.15);
 },[scale,scale,scale]);
}
function resonator(b){
 // Twin horns projected beyond the wheelhouse, and a set of six tuned resonators.
 b.local([-3.568,2.112,.054],[0,-.47,0],()=>{
  b.cylinder('iron',lead,[0,.19,0],.612,.527,.38,12);
  for(const y of [.073,.333,.486])b.cylinder('gold',BRASS,[0,y,0],.58,.578,.065,16);
  b.cylinder('tile',BLUE,[0,.646,0],.486,.423,.425,16);
  b.cylinder('iron',ink,[0,.886,0],.561,.592,.108,20);
  b.cylinder('gold',HONEY,[0,.954,0],.591,.583,.031,20);
  for(let j=0;j<12;j++){
   let a=TAU*j/12;
   b.local([.467*sin(a),.647,.467*cos(a)],[0,a,0],()=>{
    b.box(j%2?'glaze':'tide',j%2?0xff9827:0x54f3ed,O,[.109,.188,.021]);
    for(let s of [-1,1])b.box('gold',BRASS,[.066*s,0,.018],[.028,.318,.033]);
   });
  }
  for(let j=0;j<6;j++){
   const h=[.523,.991,.81,1.372,1.062,.761][j],x=-.432+j*.171,z=-.263+.052*cos(j*1.2);
   b.cylinder('gold',j%2?0xe29a59:0xa56536,[x,.954+h*.5,z],.069,.061,h,11);
   b.lathe('gold',HONEY,[x,.945+h,z],[[0,.065],[.076,.078],[.11,.089],[.121,.091],[.124,.046],[.069,.046]],14);
   b.cylinder('tide',0x8fffff,[x,.97+h,z],.078,.078,.026,11);
   b.orb('tide',0x7af2ec,[x,1.14+h,z],.037,10);
  }
  b.tube('gold',BRASS,bez([[.07,.933,.184],[.056,1.69,.22],[-.351,1.06,.361],[-.347,1.453,.524]],16),.09,9);
  b.local([-.29,1.392,.41],[.994,-.206,.426],()=>{
   const form=[[0,.083],[.167,.104],[.25,.137],[.38,.207],[.476,.336],[.519,.453],[.549,.48],[.575,.477],[.578,.436],[.517,.383],[.441,.201],[.302,.099],[.16,.044]];
   b.lathe('gold',HONEY,O,form,44);
   b.torus('rim',0xffdf72,[0,.564,0],.472,.027,vert,48,7);
   for(let i=0;i<8;i++){
    let a=TAU*i/8;
    b.tube('rim',BRASS,form.slice(0,7).map(([y,r])=>[cos(a)*r,y,sin(a)*r]),.011,5)
   }
   b.orb('tide',0x69f6ef,[0,.427,0],.096,12);
   b.point('horn',[0,.599,0]);
  });
  b.child('tuning gear',[.342,1.17,.421],[0,0,0],'spin',{speed:.33},()=>{
   b.cog('gold',BRASS,O,.263,17,.064,[0,0,0],5);
   b.orb('jade',0x198580,[0,0,.048],.093,11);
  });
  b.light([-.514,1.601,.954],0x44eeea,1.6,1.58,'song',.144)
 });
}
function windmill(b){
 b.local([3.143,2.132,-.594],[0,-.136,0],()=>{
  let key=0xd4a572;
  b.lathe('lime',key,O,[[0,.491],[.18,.535],[.234,.427],[1.34,.312],[1.461,.339],[1.564,.343]],18);
  for(const [y,r] of [[.239,.445],[.336,.439],[.816,.381],[1.31,.328],[1.411,.386],[1.51,.375]])b.cylinder('oak',wood,[0,y,0],r,r,.062,18);
  b.lathe('tile',0x993319,[0,1.536,0],[[0,.46],[.039,.46],[.236,.302],[.4,.119],[.641,.004]],16);
  b.orb('gold',HONEY,[0,2.111,0],.065);
  b.rod('iron',0x4b3433,[0,1.53,-.34],[0,1.53,.71],.084,12);
  for(let j=0;j<6;j++){
   let a=TAU*j/6;
   b.local([.37*sin(a),1.032,.37*cos(a)],[0,a,0],()=>{
    b.box('oak',wood,O,[.13,.239,.024]);
    b.box('wick',0xffab45,[0,0,.017],[.08,.173,.029]);
   })
  }
  b.child('four winds',[0,1.53,.699],[0,0,.26],'wind',{},()=>{
   for(let j=0;j<4;j++){
    b.local([0,0,0],[0,0,j*PI*.5],()=>{
     b.strut('oak',wood,[0,0,0],[0,1.291,0],.064,.046);
     b.box('gold',HONEY,[0,1.261,0],[.096,.096,.091]);
     b.local([0,.197,0],[0,-.293,0],()=>{
      b.surf('silk',(u,v)=>dye(0xe0a858,0xffe2a2,.53+.39*sin(v*4)),6,8,(u,v)=>V((.111+.218*v)*u+.013,v*1.065,.056*sin(PI*u)*sin(v*PI)),{});
      for(let j=0;j<9;j++){
       let v=j/8;
       b.box('oak',wood,[(.123+.22*v)*.5,1.064*v,.011],[.16+.231*v,.018,.021]);
      }
      b.strut('oak',cedar,[.131,0,0],[.357,1.066,0],.026);
      b.strut('oak',cedar,[.081,0,0],[.177,1.066,.036],.019)
     });
    });
   }
   b.orb('gold',HONEY,[0,0,.035],.159,15);
   b.orb('jade',BLUE,[0,0,.131],.095,12);
  });
 });
}
function station(b){
 b.local([2.797,2.114,.88],[0,.261,0],()=>{
  b.box('iron',stone,[0,.059,0],[1.237,.12,.644]);
  b.box('oak',cedar,[0,.375,0],[1.181,.569,.555]);
  for(let j=-2;j<=2;j++){
   b.box('wick',0xffba49,[j*.219,.382,.28],[.148,.381,.046]);
   b.orb('wick',0xffba49,[j*.219,.569,.283],[.074,.073,.026]);
   b.box('gold',HONEY,[j*.219,.478,.307],[.16,.019,.024]);
   b.box('oak',wood,[j*.219,.414,.307],[.022,.444,.023])
  }
  eaves(b,[0,.702,0],1.433,1.087,.308,2,0x993218,1);
  for(let s of [-1,1]){
   b.cylinder('gold',BRASS,[s*.524,.397,.443],.034,.034,.622,8);
   lampion(b,[.566*s,.496,.572],.076,fire,1.37);
  }
  b.local([0,1.014,.432],[0,0,0],()=>{
   b.cylinder('gold',HONEY,O,.275,.275,.22,28,vert);
   b.cylinder('iron',ink,[0,0,.121],.24,.24,.033,28,vert);
   b.torus('gold',HONEY,[0,0,.148],.211,.022,[0,0,0],31,6);
   for(let j=0;j<12;j++){
    let a=TAU*j/12;
    b.box('wick',0xffd569,[.169*cos(a),.169*sin(a),.142],[.039,.011,.013],[0,0,a]);
   }
   for(let i=0;i<2;i++)b.child('platform clock '+i,[0,0,.161+i*.031],[0,0,i?.89:0],'spin',{speed:i?-.13:-.907},()=>{
    b.box('gold',LIGHT,[0,.047,0],[.017,i?.123:.186,.018]);b.orb('gold',HONEY,O,.026,7,4)
   })
  });
  b.point('station',[0,1.014,.575]);
  b.light([-.129,.5,.484],0xff8330,1.968,1.33,'train',.158);
 });
}
function mast(b,x,z,h,flag=true){
 const y=2.12;
 b.cylinder('oak',wood,[x,y+h*.5,z],.057,.025,h,8);
 for(let y1 of [.125,.22,.526,.879,.944,.993])b.cylinder('gold',BRASS,[x,y+h*y1,z],.049,.048,.044,8);
 const top=V(x,y+h,z);
 b.orb('gold',HONEY,top,.076);
 b.orb('glaze',0xffbf69,top.clone().add(V(0,.089,0)),.047,9);
 if(flag)b.child('weather vane',[x,y+h*.966,z],[0,0,0],'sway',{axis:1,speed:3.61,phase:x,amp:.14},()=>{
  b.surf('silk',(u,v)=>u<.116||v<.053||v>.95?HONEY:red,18,6,(u,v)=>V(.931*u-.194*sm(.78,1,u)*(1-abs(2*v-1)),.237*(v-1)+.069*sin(6*u),sin(u*12)*.123*u));
 });
 return top;
}
function port(b){
 const r=rnd(30951);
 pavilion(b,[-1.94,2.109,-.66],.878);
 for(const a of [
  [-3.802,-.613,-.42,.77,.56,.65,1,0],[-2.997,-1.04,-.51,.609,.443,.93,2,1],
  [-.883,-1.319,PI,.881,.516,1.087,2,1],[.163,-1.407,PI,.778,.581,.72,1,0],
  [1.216,-1.124,PI+.12,.916,.596,.968,2,2],[2.305,-1.036,PI+.296,.849,.552,.711,1,3],
  [3.871,-.132,.594,.66,.746,.71,1,3],
  [-2.702,.575,-.027,.811,.65,.891,2,2],[-2.096,1.189,-.132,.697,.529,.431,1,3],
  [-1.241,1.237,-.136,.722,.639,.733,1,1],[-.36,1.411,-.043,.817,.512,.403,1,3],
  [.615,1.293,.017,.745,.577,.532,1,0],[1.52,1.29,.107,.719,.514,.794,2,2],
  [2.088,-.032,.362,.702,.56,1.221,2,1]
 ]){
  let [x,z,t,w,d,h,n,v]=a;
  house(b,r,[x,2.119,z],t,w,d,h,n,v);
 }
 for(const [x,z,h,w,c] of [
  [-4.03,-.02,.963,.244,0],[-3.59,.798,.49,.225,1],[-3.087,.94,.932,.236,0],[-2.833,-.256,1.52,.259,1],
  [-2.131,1.416,.665,.132,0],[-1.612,1.286,1.302,.205,1],[-.908,1.652,.641,.184,0],[.066,-1.597,.993,.237,1],
  [.182,1.628,.605,.154,0],[1.087,1.518,.682,.139,1],[1.936,.753,1.176,.213,0],[2.57,-.907,1.418,.285,1],
  [3.707,.624,.997,.278,1],[3.827,-.509,1.127,.259,0],[-1.479,-1.356,1.226,.202,1]
 ])pine(b,r,[x,2.12,z],h,w,c);
 // Five clusters of radiators, intake spindles and copper stacks.
 for(const [x,z,h] of [[-3.19,-.421,1.844],[-2.628,-.434,2.014],[1.826,-.459,1.8],[2.366,-.459,2.042],[3.943,.198,1.138]]){
  b.lathe('iron',0x2a302d,[x,2.127,z],[[0,.141],[h-.54,.127],[h-.369,.083],[h-.152,.083],[h-.127,.117],[h,.11],[h,.079],[h-.135,.069]],12);
  for(let n of [.232,.394,.864,.954])b.cylinder('gold',BRASS,[x,2.127+h*n,z],.125,.125,.049,12);
  b.point('chimney'+x,[x,2.127+h,z]);
 }
 // Small characters, double doors, carts and facade trim resolve at the lowest camera height.
 const walk=[[-2.75,1.301],[-.95,1.84],[.49,1.759],[3.37,1.011],[-3.253,-1.127]];
 for(let [x,z] of walk){
  b.local([x,2.123,z],[0,r()*TAU,0],()=>{
   b.cylinder('silk',r.pick([0xb12816,0x156c65,0x206189,0xad5d1a]),[0,.078,0],.051,.033,.119,7);
   b.orb('oak',0xe3aa77,[0,.161,0],.034,8,5);
   b.cylinder('oak',0xd99647,[0,.196,0],.076,.001,.054,12);
   for(let s of [-1,1])b.rod('iron',0x302a25,[s*.017,0,0],[s*.013,.05,0],.013,6)
  })
 }
 for(let j=0;j<4;j++){
  let x=-1.592+j*.879;
  b.rod('iron',wood,[x,2.13,1.76-.03*j],[x,2.763,1.76-.03*j],.017,6);
  lampion(b,[x,2.636,1.761-.03*j],.059,j%2?0xff4116:0xffad35,1.44)
 }
 const a=mast(b,-3.266,-.635,2.489),c=mast(b,2.239,.604,2.213,false),d=mast(b,3.717,-.031,1.644),
 e=mast(b,-2.264,.81,1.721,false),f=mast(b,.963,-1.226,2.38,false);
 strand(b,a,[-1.933,4.969,-.652],.411,4,0xff6519,.057);
 strand(b,a,e,.28,5,0xff9827,.047);
 strand(b,e,[-.961,3.634,.941],.323,4,0xff3e18,.056);
 strand(b,f,d,.615,8,[0xff7d1e,0xff3515],.063);
 strand(b,c,d,.457,4,0xff8522,.055);
 strand(b,c,[1.393,4.645,.369],.213,3,0xff9119,.051);
 b.node.stayStart=b.node.get('iron').i;
 b.tube('iron',0x332c23,bez([a,[-2.221,4.28,-.546],[-1.164,5.771,-.267],[-.077,7.306,-.177]],31),.007,5);
 b.tube('iron',0x332c23,bez([d,[2.762,3.565,-.111],[.994,5.924,-.327],[.17,7.406,-.231]],31),.008,5);
}
export function harbour(b){
 plinth(b);trackwork(b);
 // Boundaries for the working plate. Preserve material/vertex order for
 // the high resolution shoot and for the precomputed radiance stream.
 b.node.saddle=new Map(Array.from(b.node.data,([k,v])=>[k,[v.n,v.i]]));
 locomotive(b);
 meridian(b);windmill(b);resonator(b);station(b);port(b);b.node.stayEnd=b.node.get('iron').i;couriers(b);
}
