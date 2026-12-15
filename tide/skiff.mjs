// The seventh crossing. Folded airmail paper, fishing lantern,
// lacquered wooden courier and a rather small stowaway.
import {Bench,Part,PI,TAU,abs,sin,cos,cl,mix,sm,lerp,V,toV,O,dye,curve,rnd,tint,BRASS,LIGHT} from '../engine/loom.mjs';
const cream=0xffe5ae,stock=0xffe7bb,paper=0xf4cf85,rust=0xae2718,ink=0x12465c,warm=0xb88032,gold=0xf7c075,silk=0xa72a1d,reed=0xb47736,cocoa=0x451d17;
const random=rnd(317969),right=[0,0,-PI/2],flat=[PI/2,0,0];
const path=(b,key,col,ps,r=.009,n=20)=>b.tube(key,col,curve(ps,n),r,6);
const metal=(b,ps,r=.016,c=gold)=>path(b,'gold',c,ps,r);
function fold(b){
 const A=V(-3.16,1.273,0),B=V(3.16,1.273,0);
 const C=V(-1.721,-.031,0),D=V(1.726,-.031,0);
 const split=V(.039,.645,0);
 b.face('oak',0xb97c49,[A,C,D,B],true);
 for(let k of [-1,1]){
  const tip=V(.03,.931,k*.835),bottom=V(0,.019,k*.641);
  let p0=V(.002,.116,k*.719);
  const lt=V(-.53,.826,k*.749),rt=V(.522,.82,k*.751);
  const a=V(-1.723,.043,k*.357),z=V(1.723,.043,k*.357);
  for(let [wing,heel,s] of [[A,a,-1],[B,z,1]]){
   const corner=V(.304*s,1.029,k*.894);
   // Opening and opposed overlapped folds from the rectangular sheet.
   const shin=V(.051*s,.041,k*.714);
   const i=V(0,1.119,k*.859);
   const turn=k*s>0;
   b.face('silk',s<0?0xf8d395:0xe2bb85,[heel,wing,shin],turn);
   b.face('silk',s<0?stock:cream,[heel,wing,i],turn);
   b.face('silk',s<0?cream:paper,[heel,i,shin],turn);
   b.face('silk',0xdeae73,[wing,heel,V(1.67*s,.55,0)],!turn);
   b.face('silk',0xefd4b4,[heel,shin,V(0,.023,0)],turn);
   const H=(u,v)=>{
    const upper=lerp(i,wing,u);
    return lerp(upper,heel,v).add(V(0,.001,k*.012))
   };
   let band=V(-1.725,.001,0);
   for(let j=0;j<12;j++){
    const r=.015+j*.081;
    b.face('silk',j%2===0?ink:rust,[H(r,.033),H(r+.04,.033),H(r+.022,.097),H(r-.016,.097)],turn)
   }
   for(let [r,col] of [[.116,0xbb7439],[.123,0x852a17]]){
    b.rod('silk',col,H(0,r),H(.993,r),.003,5)
   }
   b.tube('silk',0xffefc8,[heel,wing,i],.011,6);
   b.tube('silk',0xdbaf6e,[heel,i],.008,6);
   b.face('silk',0xeacd99,[wing,V(1.637*s,.396,0),V(1.621*s,.5,k*.401)],turn);
  }
  b.face('silk',0xdda46d,[a,z,V(1.74,-.106,.127*k),V(-1.74,-.106,.127*k)],k===1);
  // Triangular crease with a red wax seal and embossed shooting star.
  let t=V(.074,1.399,k*.931),u=V(-1.244,.029,k*.659),v=V(1.313,.029,k*.699);
  const fold=V(.066,.061,k*.989);
  b.face('silk',0xffdaa0,[u,t,fold],k===-1);
  b.face('silk',0xffebba,[v,fold,t],k===-1);
  b.rod('silk',0xffefca,u,t,.014,6);b.rod('silk',0xffefca,v,t,.014,6);
  b.rod('silk',0xc7a577,t,fold,.014,6);
  b.face('silk',0xe1a768,[u,fold,v],k===1);
  b.local([.061,.587,k*.982],[k*-.034,0,0],()=>{
   b.orb('tile',rust,O,[.206,.195,.031],27,11);
   b.torus('tile',0xd8361b,[0,0,.013*k],.181,.024,O,36,6);
   b.torus('gold',0xf3b248,[0,0,.03*k],.144,.005,O,35,5);
   for(let i=0;i<8;i++){
    const a=i*PI/4,r=i%2?.071:.122;
    b.face('gold',gold,[[0,0,.036*k],[-.028*sin(a),.028*cos(a),.036*k],[r*cos(a),r*sin(a),.036*k],[.028*sin(a),-.028*cos(a),.036*k]])
   }
  });
 }
}
function messenger(b,mark){
 const color=0x125268,shade=0x082635,fir=0x096665,skin=0xcf7952,gun=0x142027;
 // Seated cross-legged with leather mail satchel.
 b.orb('walnut',0x713522,[-.129,.369,-.082],[.561,.296,.334],19);
 b.lathe('silk',color,O,[[.1,0],[.249,.584],[.436,.527],[.96,.442],[1.27,.397],[1.415,.356],[1.486,.137],[1.491,0]],36);
 for(let [y,r,d,c] of [[.382,.553,.061,fir],[.947,.46,.071,warm],[1.24,.422,.028,shade]]){
  b.cylinder('silk',c,[0,y,0],r+.006,r,d,39)
 }
 b.tube('silk',paper,curve([[-.311,1.292,.234],[-.115,1.03,.475],[.188,.791,.468],[.267,.684,.391]],39),.052,6);
 b.box('oak',0x783016,[.262,.607,.456],[.529,.411,.245],[.201,.142,.04]);
 b.box('silk',0xb56e2b,[.276,.711,.559],[.55,.251,.057],[.201,.142,.04]);
 b.orb('gold',gold,[.26,.697,.608],.069,16,8);
 for(let k=0;k<5;k++)b.orb('gold',gold,[.378-k*.163,1.274-.08*k,.227+.112*k],.04,12);
 // Left hand shielding the coal-light, right hand presenting the letter.
 const elbow=V(-.809,1.533,-.107),hand=V(-1.283,2.271,-.143);
 b.rod('silk',color,[-.187,1.184,-.124],elbow,.226,17,.209);
 b.orb('silk',fir,elbow,.205,18);
 b.rod('silk',fir,elbow,hand,.215,15,.141);
 b.rod('silk',shade,lerp(elbow,hand,.705),lerp(elbow,hand,.863),.186,18,.18);
 b.rod('gold',gold,lerp(elbow,hand,.892),lerp(elbow,hand,.932),.167,16,.169);
 b.orb('oak',skin,hand,.177,18);
 b.rod('silk',shade,[.304,1.245,.071],[.626,.699,.477],.223,16,.164);
 b.orb('oak',skin,[.602,.686,.506],.172,18);
 b.local([-1.439,2.441,-.003],[.083,-.372,-.36],()=>{
  b.box('glaze',0xffc471,O,[.689,.457,.043]);
  for(let k of [-1,1]){
   b.rod('gold',0xe28b26,[k*.338,.203,.024],[0,-.062,.024],.012,7);
   b.rod('silk',rust,[k*.339,-.201,.023],[k*.103,-.03,.023],.008,6)
  }
  b.orb('tile',rust,[0,-.059,.033],[.071,.069,.018],18,10);
  b.light([-.061,.029,.213],0xffac40,8.774,3,'',.231);
  b.point('spark',[-.117,.172,.048])
 });
 // Black hair, side curls, woven conical hat and its brass stud.
 b.orb('oak',skin,[0,1.592,.018],[.36,.371,.354],32);
 b.orb('onyx',gun,[.085,1.648,.034],[.409,.303,.414],33);
 b.orb('onyx',gun,[.397,1.552,.168],[.169,.173,.156],20);
 b.orb('onyx',gun,[-.092,1.526,.298],[.187,.223,.143],20);
 b.orb('oak',skin,[-.183,1.569,.329],[.085,.112,.073],19);
 b.local([-.092,1.826,.044],[.043,-.091,-.247],()=>{
  b.lathe('oak',reed,O,[[0,.914],[.054,.907],[.138,.766],[.306,.471],[.595,.041],[.62,.014],[.608,0]],87);
  b.lathe('oak',0x663317,O,[[.012,.893],[.014,.016],[.432,.026]],75);
  b.torus('silk',0x412516,[0,.038,0],.896,.032,flat,88,9);
  b.torus('gold',0xe2a35b,[0,.033,0],.926,.016,flat,88,7);
  for(let j=0;j<73;j++){
   let a=j*TAU/73,w=.0084+.007*random();
   let line=curve([[.884*cos(a),.077,.884*sin(a)],[.419*cos(a),.352,.419*sin(a)],[0,.617,0]],11);
   b.tube('silk',j%3===0?0xba864d:0x653b27,line,w,5)
  }
  for(let j=0;j<7;j++){
   let f=j/7;
   b.torus('oak',j%2?0xb29355:0x915a2f,[0,.079+.538*f,0],.877-.873*f,.008,flat,74,6)
  }
  b.orb('gold',gold,[0,.61,0],[.118,.129,.12],21)
 });
 mark('scarf');
 // Silk streamers. Keep a curl at both selvages so the back catches the rim light.
 b.torus('silk',0xc52010,[.021,1.349,0],.391,.129,[PI/2,.134,.173],36,11);
 b.orb('silk',0xd53516,[.462,1.349,.032],[.187,.139,.156],24);
 for(let k of [1,-1]){
  const shape=(u,v)=>{
   const h=TAU*u,flutter=.276*sin(1.21*h+.644*k)+.072*sin(2.069*h+.183*k);
   const twist=.439+.51*sin(1.98*h+.8*k);
   const wave=(v-.5)*(.29-.097*u+.061*sin(h+.58*k));
   let x=.386+u*(k===1?2.985:2.088);
   return V(x,1.404+.126*k+flutter*u**.476+.547*(u-u*u)+wave*cos(twist)+.712*u, .12+.251*sin(h+.41*k)+wave*sin(twist)+.09*k)
  };
  for(let j of [-1,1])b.surf('silk',(u,v)=>dye(0xdc2011,0xff4814,.47+.34*sin(6.4*u*k)+.191*sin(13*u+v)),67,6,(u,v)=>shape(u,v).add(V(0,0,j*.008)),{flip:j===-1});
  b.tube('silk',0xfa6c2d,Array.from({length:48},(_,i)=>shape(i/47,1)),.007,6)
 }
}
function lamp(b){
 const root=V(-2.157,1.622,-.092);
 b.local(root,[0,.263,-.0862],()=>{
  path(b,'oak',0x4a2412,[[.34,-.711,0],[.251,.163,0],[.197,.666,-.104],[-.033,.921,-.038],[-.849,1.06,0]],.032,31);
  metal(b,[[-.692,1.011,0],[-.739,.887,0],[-.74,.7,.002]],.016);
  for(let y=0;y<3;y++)b.cylinder('gold',warm,[.25,.027+.058*y,0],.054,.054,.036,16);
  b.local([-.727,.444,0],[0,.084,.093],()=>{
   b.lathe('candle',0xff8519,O,[[-.314,.08],[-.274,.197],[-.178,.257],[0,.288],[.16,.267],[.276,.186],[.328,.12]],40);
   for(let i=0;i<15;i++){
    let t=i*TAU/15;
    path(b,'gold',0xc84413,[[-.181*cos(t),-.261,-.181*sin(t)],[-.294*cos(t),0,-.294*sin(t)],[-.176*cos(t),.282,-.176*sin(t)]],.012,10)
   }
   for(let s of [-1,1]){
    b.cylinder('gold',warm,[0,s*.291,0],.194,.19,.087,30);
    b.cylinder('rim',0x532411,[0,s*.312,0],.182,.14,.08,24);
   }
   b.orb('gold',0xeb9735,[0,.382,0],.059,20);
   path(b,'silk',rust,[[.001,-.336,0],[0,-.421,0],[-.023,-.537,.003]],.014);
   b.orb('silk',gold,[-.024,-.538,.004],.049,13);
   b.cylinder('silk',rust,[-.018,-.639,.008],.052,.026,.192,18);
   b.point('lamp',[0,0,0]);
   b.light([.211,.019,.184],0xff9021,48.72,5,'',.337)
  })
 });
}
function cat(b){
 b.local([1.497,.924,-.104],[-.211,-.688,.029],()=>{
  const white=0xebd6ad,orange=0xd18631;
  b.orb('silk',white,[.072,.17,.04],[.34,.464,.291],23);
  b.orb('silk',orange,[0,.601,0],[.316,.245,.274],28);
  for(let k of [-1,1]){
   b.orb('silk',white,[.056*k,.533,.194],[.07,.071,.071],18);
   b.orb('onyx',0x0f2028,[.126*k,.62,.232],[.029,.053,.02],11);
   let x=.203*k;b.cylinder('silk',orange,[x,.832,.01],.138,.004,.296,10,[.177,0,-.241*k]);
   b.face('silk',0xcc6c48,[[x-.067,.736,.139],[x+.067,.736,.139],[x+.026*k,.934,.049]])
  }
  b.orb('tile',0x88321a,[0,.562,.276],.037,11);
  path(b,'silk',orange,[[.039,.056,-.026],[.342,.31,.068],[.606,.488,.021],[.7,.798,.021],[.622,.927,.014]],.076,29);
  b.torus('silk',rust,[0,.401,0],.253,.063,flat,21,9);
  b.orb('gold',BRASS,[-.063,.352,.319],.068,14)
 })
}
export function skiff(register){
 const b=new Bench(new Part('water post'),2);
 const mark=name=>{if(register)register(name,new Map(Array.from(b.root.data,([k,mesh])=>[k,mesh.n])))};
 mark('hull');fold(b);mark('man');
 b.local([-.169,.441,.047],[.017,.136,.031],()=>messenger(b,mark),[1,1,1]);
 mark('light');lamp(b);mark('cat');cat(b);
 return b.root.seal()
}
