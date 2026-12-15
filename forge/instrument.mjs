/*
 * Brass works for the tabletop edition. One unit = 12 mm.
 * The winding wheels share a 0.0575-module, 20 degree involute rack.
 * Their phase advances in whole turns over the 24-second loop.
 */
import {PI,TAU,cos,sin,sqrt,min,max,abs,cl,mix,sm,dye,tint,mod,V,O,Y,bez,curve,Bench,Part,BRASS,HONEY,LIGHT,BONE,rnd,fb} from '../engine/loom.mjs';
import {build} from '../engine/build.mjs';
const gild=0xe3a64e,edge=0xffcf73,warm=0xb66027,blue=0x093947,leather=0x082b38,oak=0x783719,
 dark=0x321d1c,ruby=0x972b19,copper=0xbd692c,viridian=0x125d5b,sea=0x10727a;
const axis=[PI/2,0,0],lateral=[0,0,-PI/2],roll=[0,0,0];
export const measures={length:9.739,depth:6.384,deck:1.879,edge:6.754,scale:.012};
const sectionScale=.679,minute=TAU/60;
export const berth={big:[-.73,8.224,-.398],small:[4.847,4.701,3.122]};
export const arbors=[[-1.48,-.398,6.464,.963],[4.41,3.122,4.103,.635]];
function dot(b,p,r,col=gild){b.tuft('rim',col,p,r)}
function ring(b,c,y,r,t,n=102){b.torus('rim',c,[0,y,0],r,t,axis,n,6)}
function turned(b,key,col,a,n=28){b.lathe(key,col,O,a,n)}
function standing(b,y,k){
 // A spring sliding in a turned cylinder. The moving catch is part of the whale.
 const q=(y-measures.deck)/k;
 b.cylinder('iron',0x202d2d,[0,.106,0],.714,.679,.187,36);
 turned(b,'gold',gild,[[.111,.001],[.131,.572],[.213,.644],[.248,.612],[.285,.469],[.381,.41],[.544,.383],[.624,.303],[.848,.269],[.912,.256],[.921,.191],[.928,.008]],36);
 b.cylinder('jade',viridian,[0,1.366,0],.218,.205,.964,27);
 for(let i=0;i<12;i++)b.local(O,[0,i*TAU/12,0],()=>b.box('rim',gild,[.213,1.33,0],[.023,.794,.033]));
 for(let [yy,r,t] of [[.398,.395,.031],[.534,.371,.033],[.815,.254,.033],[.916,.251,.041],[1.719,.228,.038],[1.826,.237,.052]])ring(b,edge,yy,r,t,24);
 b.cylinder('iron',0x2e2826,[0,1.818,0],.22,.188,.23,24);
 b.cylinder('rim',edge,[0,q*.5+.792,0],.139,.146,q-1.551,28);
 b.orb('gold',gild,[0,q,0],.189,14,8);
 for(let j=0;j<6;j++)b.local(O,[0,j*TAU/6+.16,0],()=>dot(b,[.535,.26,0],.063,viridian));
}
function cup(b,calf){
 b.local(calf?[-1.375,-2.044,0]:[-.75,-1.99,0],roll,()=>{
  const a=calf?1.643:1;
  b.local(O,roll,()=>{
   turned(b,'gold',gild,[[-.699,.202],[-.671,.221],[-.641,.192],[-.367,.191],[-.284,.293],[-.234,.302],[-.184,.306],[-.097,.472],[.061,.57],[.208,.433]],27);
   b.cylinder('jade',leather,[0,-.462,0],.217,.217,.231,23);
   for(const [h,r] of [[-.631,.214],[-.328,.223],[-.246,.309],[-.036,.512]])ring(b,edge,h,r,.021,26);
  },[a,a,a]);
 });
}
function base(b){
 const a=sectionScale,top=measures.deck;
 // Three-point levelling plus two outboard feet.
 for(const i of [0,1,2,3,4]){
  const t=(i+.5)*TAU/5;
  b.local([8.244*sin(t),0,a*8.244*cos(t)],[0,t,0],()=>{
   b.cylinder('iron',dark,[0,.041,0],.489,.52,.082,25);
   turned(b,'gold',gild,[[.063,.511],[.097,.591],[.144,.586],[.153,.412],[.207,.389],[.289,.491],[.32,.512]],26);
   b.orb('oak',oak,[0,.397,0],[.659,.27,.659],20,11);
   ring(b,edge,.284,.588,.042,22);
  })
 }
 b.local(O,roll,()=>{
  b.cylinder('oak',dark,[0,.371,0],9.574,9.78,.151,143);
  turned(b,'walnut',0x713219,[[.323,9.55],[.34,9.746],[.402,9.882],[.471,9.916],[.531,9.898],[.641,9.767],[.694,9.726],[.707,9.374],[.892,9.293],[1.203,9.301],[1.412,9.395],[1.499,9.477],[1.569,9.588],[1.596,9.73],[1.659,9.796],[1.729,9.737],[1.831,9.589],[1.845,9.5],[1.85,9.121]],153);
  b.cylinder('jade',blue,[0,1.102,0],9.39,9.42,.771,154);
  for(let [h,r,t,c] of [[.374,9.87,.027,gild],[.591,9.855,.043,warm],[.68,9.727,.049,gild],[.767,9.512,.099,gild],[.867,9.433,.021,edge],[1.368,9.446,.022,edge],[1.438,9.495,.07,gild],[1.561,9.621,.026,warm],[1.708,9.764,.043,gild],[1.846,9.476,.044,edge],[1.879,9.312,.073,gild]]){
   ring(b,c,h,r,t,142)
  }
  // 144 teeth on the lower register. A star at each hour.
  for(let j=0;j<144;j++){
   let theta=j*TAU/144;
   if(j<6||j>138)continue;
   b.local(O,[0,theta,0],()=>{
    let major=j%12===0,half=j%6===0;
    if(!major){
     const h=half?.331:j%3===0?.241:.127;
     b.box('gold',half?gild:0xce853a,[0,1.112,9.417],[half?.047:.026,h,.042]);
    }else{
     b.torus('rim',gild,[0,1.116,9.431],.164,.018,[0,0,0],16,4);
     b.orb('jade',j%24===0?ruby:sea,[0,1.112,9.44],[.109,.114,.044],11,6);
     for(let q of [-1,1])dot(b,[q*.216,1.114,9.441],.041,edge);
    }
   })
  }
  // Chart, and a second impression beneath the instrument.
  b.cylinder('iron',leather,[0,top-.083,0],9.393,9.393,.15,147);
 },[1,1,a]);
 // A separate material keeps each of the bespoke two-dimensional impressions.
 const paper=(key,h,x,z,sign)=>{
  let origin=b.node.get(key),center=origin.v(b.x([0,h,0]),0xffffff),n=156;
  for(let i=0;i<n;i++){
   let t=i*TAU/n;
   origin.v(b.x([x*cos(t),h,z*sin(t)]),0xffffff)
  }
  for(let i=0;i<n;i++){
   let a=center+1+i,c=center+1+(i+1)%n;
   if(sign>0)origin.tri(center,c,a);else origin.tri(center,a,c)
  }
 };
 paper('chart',top,9.314,9.314*a,1);
 paper('letter',.29,9.27,9.27*a,-1);
 b.local([0,1.091,6.407],[-.119,0,0],()=>{
  b.box('gold',gild,O,[4.676,.958,.267]);
  b.box('iron',0x241921,[0,0,.135],[4.519,.866,.028]);
  b.face('dial',0xffffff,[[-2.224,-.411,.152],[2.224,-.411,.152],[2.224,.411,.152],[-2.224,.411,.152]]);
  for(const s of [-1,1]){
   b.orb('gold',edge,[s*2.113,0,.159],[.078,.079,.046],11,7);
   b.box('iron',dark,[s*2.11,.003,.204],[.092,.013,.006],[0,0,s*.322])
  }
 });
 for(const [x,z,y,k] of arbors)b.local([x,top,z],roll,()=>standing(b,y,k),[k,k,k]);
}
function key(b){
 b.local([-9.292,1.139,0],roll,()=>{
  b.cylinder('gold',gild,[-.159,0,0],.331,.302,.439,32,lateral);
  for(let i=0;i<18;i++)b.local(O,[i*TAU/18,0,0],()=>b.box('rim',edge,[-.161,0,.321],[.269,.052,.027]));
  b.torus('iron',dark,[-.371,0,0],.218,.038,[0,PI/2,0],24,6);
  b.child('winding bow',[-.351,0,0],[-.69,0,0],'sweep',{axis:0,turns:-1},()=>{
   b.cylinder('rim',edge,[-.383,0,0],.113,.118,.886,19,lateral);
   b.orb('gold',copper,[-.769,0,0],[.307,.191,.182],14,8);
   for(const s of [-1,1]){
    b.local([-.264,0,0],[0,0,0],()=>{
     let loop=curve([[-.413,.037*s,0],[-.523,.419*s,0],[-.732,.766*s,0],[-1.088,.834*s,0],[-1.381,.63*s,0],[-1.38,.387*s,0],[-1.204,.182*s,0],[-.65,.004*s,0]],43,true);
     b.tube('gold',gild,loop,.098,9,true);
     b.tube('rim',edge,loop.map(p=>[p.x,p.y,p.z+.089]),.021,5,true);
    });
   }
   b.torus('rim',gild,[-1.143,0,0],.157,.042,roll,21,6);
   b.orb('jade',ruby,[-1.143,0,0],[.13,.13,.115],13,7);
  });
 });
}
const pitch=.0575,half=pitch*.5,pressure=20*PI/180;
const fold=a=>Math.tan(a)-a,counts=[16,32,48,24,16];
export const wheels=[];
let prev=0,x=-5.092;
for(let k=0;k<counts.length;k++){
 const n=counts[k],r=half*n;
 const shift=k?mod((n-1)*PI-prev,TAU):0;
 wheels.push({n,r,base:shift/n,turns:(k%2?1:-1)*96/n,x:x+r,z:2.647});
 x+=2*r;prev=shift
}
export function wheelSection(n){
 const profile=[],R=n*half,tip=R+pitch,base=R*cos(pressure),floor=R-pitch*1.218;
 for(let k=0;k<n;k++){
  let mid=k*TAU/n;
  const flank=(side,j)=>{
   let r=j===-1?floor:mix(max(floor,base),tip,j/3);
   let a=mid+side*(PI*.456/n+fold(pressure)-fold(Math.acos(min(1,base/r))));
   const last=profile.at(-1);
   if(!last||abs(last.r-r)+abs(last.a-a)>1e-6)profile.push({a,r})
  };
  for(let j=-1;j<=3;j++)flank(-1,j);
  for(let j=3;j>=-1;j--)flank(1,j)
 }
 return profile;
}
function gear(b,i){
 const {r,n}=wheels[i],edgeR=r-.152,col=i%2===0?gild:warm,rows=wheelSection(n);
 for(let j=0;j<rows.length;j++){
  let {a,r:ra}=rows[j],{a:c,r:rc}=rows[(j+1)%rows.length];
  const p=(a,y,R)=>[R*cos(a),y,R*sin(a)];
  const A=y=>p(a,y,ra),B=y=>p(c,y,rc),C=y=>p(c,y,edgeR),D=y=>p(a,y,edgeR);
  const h=.059;
  b.face('gold',col,[A(h),D(h),C(h),B(h)]);
  b.face('gold',copper,[B(-h),C(-h),D(-h),A(-h)]);
  b.face('rim',i%2?copper:gild,[A(-h),A(h),B(h),B(-h)]);
  b.face('iron',warm,[C(-h),C(h),D(h),D(-h)]);
 }
 ring(b,edge,.056,edgeR,.017,n*2);
 const arms=n>32?8:n>20?6:5;
 for(let j=0;j<arms;j++)b.local(O,[0,j*TAU/arms,0],()=>{
  b.box('gold',col,[(edgeR+.066)*.5,0,0],[edgeR+.086,.088,.068*r+.022]);
  if(i===2){
   for(let s of [-1,1])b.rod('rim',edge,[.281,.017,0],[r-.142,.017,s*.292],.026,6);
   b.orb('iron',blue,[.988,.041,0],[.096,.029,.044],10,6);
   dot(b,[.98,.059,0],.034,edge);
  }
 });
 const rad=.117+.084*r;
 b.cylinder('gold',col,O,rad,rad,.155,18);
 b.cylinder('iron',leather,[0,.105,0],rad*.791,rad*.751,.075,18);
 ring(b,gild,.129,rad*.721,.016,21);
 b.orb('jade',i===2?ruby:viridian,[0,.15,0],[rad*.58,.061,rad*.58],12,7);
 dot(b,[r-.113,.073,0],.031,ruby);
}
function movement(b){
 for(const [i,{r,n,x,z,base,turns}] of wheels.entries()){
  const y=measures.deck;
  b.cylinder('iron',dark,[x,y+.041,z],r*.701,r*.707,.08,31);
  b.cylinder('jade',blue,[x,y+.082,z],r*.66,r*.68,.032,28);
  b.torus('rim',warm,[x,y+.094,z],r*.632,.013,axis,32,4);
  b.child('arbor '+n,[x,y+.184,z],[0,-base,0],'sweep',{axis:1,turns},()=>gear(b,i))
 }
}
export const rollSteps=[0,3,5,8,11,14],score=[0,2,1,3,5,4];
export const combX=i=>.839*(i-2.5);
export function chord(theta,number){
 // Signed shortest angular separation between a stud and its reed.
 const i=score.indexOf(number),angle=TAU*rollSteps[i]/16;
 return mod(theta-angle+PI,TAU)-PI
}
export function studs(b,notes){
 for(let i=0;i<16;i++)b.local(O,[-TAU*i/16,0,0],()=>{
  for(let k=0;k<6;k++)if(notes[i]&(1<<k)){
   const x=combX(k);
   b.rod('iron',dark,[x,.643,0],[x,.774,0],.071,10,.052);
   b.orb('rim',edge,[x,.769,0],[.065,.041,.064],9,6);
  }
 })
}
export const standard=()=>{
 let notes=Array(16).fill(0);rollSteps.forEach((v,i)=>notes[v]=1<<score[i]);return notes;
};
function barrel(b,blank=false){
 const radius=.651;
 b.local([.19,2.768,-3.58],roll,()=>{
  // Stippled drum with 6 studs, 6 differently-tuned steel reeds and brass cheeks.
  for(let s of [-1,1])b.local([s*3.692,0,0],roll,()=>{
   b.box('jade',blue,[0,-.439,0],[.281,.879,.772]);
   b.box('gold',gild,[0,-.824,0],[.564,.13,1.174]);
   for(let i of [-1,1])b.box('rim',edge,[i*.115,-.437,.377],[.026,.698,.024]);
   b.cylinder('gold',copper,O,.41,.41,.348,28,lateral);
   b.cylinder('rim',edge,[s*.19,0,0],.331,.338,.083,31,lateral);
   b.cylinder('jade',blue,[s*.242,0,0],.216,.217,.087,23,lateral);
   b.orb('rim',edge,[s*.285,0,0],[.057,.156,.156],13,8);
  });
  b.cylinder('iron',dark,O,.161,.163,7.575,26,lateral);
  b.child('pinned barrel',O,roll,'sweep',{axis:0,turns:2},()=>{
   b.cylinder('gold',0xae6f38,O,radius,radius,6.793,89,lateral);
   for(let s of [-1,1]){
    b.cylinder('jade',leather,[s*3.225,0,0],.689,.689,.311,51,lateral);
    for(let j=0;j<3;j++)b.torus('rim',gild,[s*(3.028+j*.164),0,0],.672,.033,[0,PI/2,0],46,6);
   }
   for(let i=0;i<16;i++){
    b.local(O,[-TAU*i/16,0,0],()=>{
     for(let k=0;k<6;k++){
      let x=combX(k);
      if(!blank&&i===rollSteps[score.indexOf(k)]){
       b.rod('iron',dark,[x,.643,0],[x,.774,0],.071,10,.052);
       b.orb('rim',edge,[x,.769,0],[.065,.041,.064],9,6);
      }else dot(b,[x,.647,0],.047,0x713410);
     }
     for(let s of [-1,1])b.box('rim',edge,[s*2.723,.652,0],[i%4?.171:.383,.022,.021])
    })
   }
   for(let j=0;j<7;j++)b.torus('gold',gild,[(j-3)*.839,0,0],.649,.019,[0,PI/2,0],51,5);
   // A separate tool for making one-off copies. Each of the 96 workpieces
   // slides into a blind hole. The release automaton uses only six.
   if(blank==='lathe'){
    const keys=['iron','rim'];
    const A=Object.fromEntries(keys.map(k=>[k,b.node.get(k)?.n||0]));
    studs(b,Array(16).fill(63));
    b.node.lathe=Object.fromEntries(keys.map(k=>[k,[A[k],(b.node.get(k).n-A[k])/96]]))
   }
  });
  b.box('gold',gild,[0,-.72,-1.157],[5.628,.316,.514]);
  b.box('jade',blue,[0,-.024,-1.167],[5.467,1.22,.332]);
  b.face('stamp',0xffffff,[[2.68,-.57,-1.337],[-2.68,-.57,-1.337],[-2.68,.549,-1.337],[2.68,.549,-1.337]]);
  for(let i=0;i<=6;i++){
   const x=combX(i-.5);
   for(const y of [-.367,.343])b.orb('rim',gild,[x,y,-1.344],[.029,.029,.039],9,5);
  }
  for(let x of [-2.71,2.71])b.box('rim',gild,[x,-.007,-1.34],[.053,1.173,.051]);
  b.box('gold',gild,[0,.671,-1.172],[5.583,.251,.42]);
  for(let i=0;i<6;i++){
   let x=combX(i);
   b.child('reed '+i,[x,.806,-1.166],roll,'pluck',{lane:i},()=>{
    let wd=.27-i*.015;
    b.box('iron',0xd8bc85,[0,.012,.519],[wd,.053,1.156]);
    b.orb('gold',edge,[0,.003,1.103],[wd*.49,.044,.064],12,7);
    b.orb('gold',gild,[0,.068,0],[.104,.068,.113],11,8);
    b.box('iron',dark,[0,.134,0],[.124,.011,.016],[0,-.26,0])
   })
  }
 })
}
export function clockwork(blank=false){
 let root=build(1,'all'),platform=new Part('rosewood'),b=new Bench(platform);
 base(b);key(b);movement(b);barrel(b,blank);
 const cups=[];
 root.children.forEach((o,i)=>{
  const c=new Part(i?'calf cup':'large cup');cup(new Bench(c),!!i);c.seal();cups.push(c)
 });
 platform.seal();root.attach(platform);
 // Keep original vertex order for the indirect light bake. The two saddles
 // are stored together with the platform, and parented by the rig later on.
 for(let i=0;i<2;i++){
  let c=cups[i];
  c.host=root.children[i];
  platform.attach(c)
 }
 return root
}


