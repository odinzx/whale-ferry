/* N°63 — The ferry. A lofted cetacean, powered by its spine. */
import {Bench,Part,PI,TAU,sm,cl,mix,cos,sin,exp,abs,sqrt,pow,floor,min,max,hypot,bell,atan2,spline1,fb,noise,V,X,Y,Z,O,rgb,dye,tint,rnd,curve,bez,BRASS,HONEY,BONE,INK,LIGHT,RAD} from './loom.mjs';
// Measured at the keel. x, center, dorsal radius, ventral radius, breadth.
const profile=[
 [-8.41,.047,.002,.002,.002],[-8.402,.047,.063,.08,.145],[-8.37,.05,.135,.164,.327],
 [-8.25,.061,.28,.38,.647],[-8.04,.071,.408,.685,1.019],[-7.72,.088,.525,.885,1.328],
 [-7.29,.128,.655,1.079,1.575],[-6.61,.155,.785,1.342,1.81],[-5.71,.145,.965,1.526,1.894],
 [-5.09,.12,1.148,1.656,1.981],[-4.12,.084,1.458,1.829,2.038],[-2.8,.047,1.802,1.94,2.03],
 [-1.25,-.002,1.963,2.015,1.958],[.1,-.085,2.009,1.918,1.811],[1.31,-.155,1.891,1.765,1.631],
 [2.9,-.313,1.513,1.411,1.28],[4.14,-.485,1.211,1.135,.969],[5.45,-.487,.879,.875,.648],
 [6.39,-.279,.657,.699,.486],[7.26,.102,.466,.56,.361],[8,.609,.392,.46,.308],
 [8.63,1.215,.322,.389,.302],[9.11,1.798,.196,.316,.366],[9.39,2.122,.132,.169,.259],
 [9.53,2.245,.012,.013,.02]
];
export const mouthArc=x=>spline1([[-8.41,1.48],[-8.1,1.55],[-7.67,1.654],[-6.21,1.788],[-5.52,1.805],[-4.98,1.751],[-4.54,1.633],[-4.36,1.596],[-4,1.61]],x);
export const dims=x=>[spline1(profile,x),spline1(profile,x,2),spline1(profile,x,3),spline1(profile,x,4)];
export const back=x=>{const [c,t]=dims(x);return c+t};
function section(x,a,d=0,pleats=true){
 const [c,h,k,w]=dims(x);
 const t=cos(a),s=sin(a),aa=abs(a),top=t>0;
 const m=mouthArc(x),lip=aa-m;
 const tail=sm(3.8,9.5,x),old=sm(-8.41,-7.98,x);
 let rib=0;
 if(pleats){
  const z=(PI-aa)*(1.0+sm(-7.9,-1.1,x)*.13+sm(-3,3,x)*.53);
  const v=sm(m+.035,m+.22,aa)*sm(3,-2,x)*old;
  rib=(.013-.035*pow((1+cos(z*49))*.5,4))*v;
  const m1=sm(-4.16,-4.58,x)*old;
  rib+=m1*(-.037*bell(lip/.047)+.018*bell((lip-.09)/.07)+.024*bell((lip+.09)/.067));
  rib+=.035*sm(-5,-6.35,x)*old*sm(1.4,.92,aa)*(bell(a*9)+.64*bell((aa-.71)*11));
 }
 let y=c+(top?h:k)*t*(1+.086*(1-tail)*s*s),z=w*s*(1+.052*t*t*(1-tail));
 const shift=rib+d;
 const yaw=tail*.93;
 return V(x-shift*t*sin(yaw),y+shift*t*cos(yaw),z+shift*s);
}
export const skinPt=section;
function bodyColor(x,a,p){
 const aa=abs(a),lip=aa-mouthArc(x),q=sm(-5.15,1.75,x),l=sm(3.89,8.8,x);
 const f=fb(x*.79+sin(a*2.7)*.36,cos(a)*3.8+.8*sin(a),5),n=fb(x*5.53+a*1.8,cos(a)*15+sin(a)*12,4);
 const z=(PI-aa)*(1.0+sm(-7.9,-1.1,x)*.13+sm(-3,3,x)*.53);
 const r=pow((1+cos(z*49))*.5,4)*sm(3,-2,x)*sm(-8.41,-7.92,x);
 const b=mix(mouthArc(x)+.01,2.32+.085*sin(x*1.23)-.08*sm(1,4,x),sm(-4.79,-2.76,x))+.047*sm(-4.6,-1.7,x)*f;
 const u=sm(b-.078,b+.054,aa);
 let patch=sm(.36,1.23,n)*sm(b+.19,b-.04,aa)*sm(-6.77,-1.55,x);
 let col=dye(0x123045,0x136678,cl(.17+.43*cos(a)+.175*f+.08*n));
 col=dye(col,0x073347,cl(.51*sm(.82,2,aa)+.11*sm(-2,3,x)));
 col=dye(col,0x4daca8,cl(.098+.12*f+.075*n+patch*.31)*sm(2.52,1.5,aa));
 const belly=dye(0x819997,0xf5dbac,cl(.62+.24*f+.08*n+.16*sm(-6.93,-8.39,x)));
 col=dye(col,tint(belly,1-.64*r),u);
 col=tint(col,1-.86*sm(-4.29,-4.7,x)*bell(lip/.04));
 return tint(col,(.97+.05*f+.076*n)*(1-.58*bell(a/.65)*sm(-5,-2.8,x)*sm(4.85,2.8,x)));
}
function hull(b){
 const n=b.Q?344:194,m=b.Q?384:188;
 const q=u=>-8.41+17.94*(.5-.5*cos(PI*u));
 const arc=v=>TAU*(v-.5);
 b.surf('skin',(u,v,p)=>bodyColor(q(v),arc(u),p),n,m,(u,v)=>section(q(v),arc(u)),{wrapU:true});
 // Tubercles and the two lip ridges, continuous across the rostrum.
 let lip=[],lower=[],fil=[];
 for(let j=-86;j<=86;j++){
  const u=abs(j)/86,x=-8.406+4.114*u*u,a=(j<0?-1:1)*mouthArc(x);
  lip.push(section(x,a,.021));lower.push(section(x,a+(j<0?-1:1)*.038,.022));fil.push(section(x,a-(j<0?-1:1)*.062,.03));
 }
 b.tube('onyx',0x071721,lip,t=>.012+.032*sm(0,.094,t)*sm(1,.906,t),9);
 b.tube('horn',0xe9c997,lower,t=>.006+.027*sm(0,.125,t)*sm(1,.875,t),7);
 b.tube('rim',HONEY,fil,t=>.003+.011*sm(0,.16,t)*sm(1,.84,t),6);
 const r=rnd(8816);
 for(const s of [-1,1]){
  for(const a of [.17,.71,1.19]){
   let count=a<.5?5:9;
   for(let j=0;j<count;j++){
    let x=-8.202+3.33*j/count+r.between(-.042,.042);
    const u=s*(a+.06*r.n()),p=section(x,u,.0),t=.068+.052*r();
    b.orb('skin',dye(0x164857,0x528886,r()*.55),p,[t*1.19,t*.645,t*.76],10,6);
    const center=section(x,u,.048);
    if(j%3===1)b.orb('rim',0xeaae61,center,.026,8,5);
   }
  }
  // Star chart running down each flank, chased in gold.
  const path=[[-7.68,1.283],[-7.16,1.356],[-6.83,1.16],[-6.298,1.225],[-5.92,1.025],[-5.52,1.288],[-5.08,1.194]];
  function starLine(list){
   let wire=[];
   for(let j=0;j<list.length;j++){
    let [x,a]=list[j],pos=section(x,a*s,.046);
    if(j){
     let [px,pa]=list[j-1];
     for(let i=0;i<5;i++)wire.push(section(mix(px,x,i/5),s*mix(pa,a,i/5),.025));
    }
    b.orb('gold',BRASS,pos,.042,8,6);b.orb('glaze',0xffc47a,section(x,s*a,.077),j%3===1?.033:.026,7,5);
   }
   let [x,a]=list.at(-1);wire.push(section(x,a*s,.025));
   b.tube('gold',HONEY,wire,.009,5);
  }
  starLine(path);starLine([[.44,1.25],[1.03,1.422],[1.39,1.171],[1.94,1.361],[2.34,1.251],[2.924,1.57],[3.72,1.409],[4.414,1.689],[5.56,1.27]]);
  for(let i=0;i<(b.Q?1190:412);i++){
   let x=r.between(-8.25,8.6),a=s*r.between(.23,2.26),size=r.between(.005,.013)+.022*r()**5;
   if(abs(a)>1.51&&x< -4.18)continue;
   let p=section(x,a,.006);
   let k=r();b.tuft(k<.078?'glaze':'skin',k<.078?0x9ceaea:dye(0x5eabb3,0xc0e6cf,r()**3),p,[size*1.23,size*.91,size],0);
  }
  // The articulated eye lives in a carved recess behind the corner of the mouth.
  let e=section(-4.01,s*1.48,.006);
  b.local(e,[0,s===1?0:PI,0],()=>{
   b.orb('skin',0x0c3544,O,[.363,.248,.081],26,15);
   b.orb('rim',0xcf9849,[0,0,.05],[.214,.177,.051],24,15);
   b.orb('onyx',0x08141b,[0,0,.077],[.197,.157,.085],32,21);
   b.orb('gold',0xaa671c,[-.026*s,.004,.136],[.118,.125,.036],22,16);
   b.orb('onyx',0x07131e,[-.036*s,.004,.147],[.101,.11,.041],21,16);
   b.orb('star',0xffe8b4,[-.062*s,.058,.183],.024,9,6);
   b.orb('glaze',0x72dadb,[.005*s,-.031,.19],.012,8,5);
   b.tube('skin',0x2d6970,curve([[-.32*s,0,.027],[-.123*s,.182,.053],[.051*s,.189,.056],[.33*s,.107,.034]],16),t=>.043*pow(sin(PI*t),.7)+.005,7);
   b.tube('rim',HONEY,curve([[-.26*s,-.045,.041],[-.066*s,-.188,.048],[.19*s,-.144,.049],[.37*s,-.05,.021]],16),t=>.016*pow(sin(PI*t),.7)+.004,6);
   b.child('eyelid',[0,.003,.118],[0,0,0],'blink',{},()=>{
    b.orb('skin',0x1e5161,[0,0,.044],[.252,.196,.104],33,20);
    const lash=[];
    for(let i=0;i<=29;i++){
     const a=(i/29-.5)*PI*.871;
     lash.push([.252*sin(a),-.049*cos(a)**2+.012*s*sin(a),.044+.107*cos(a)*.978]);
    }
    b.tube('onyx',0x061b26,lash,t=>.0098*pow(sin(PI*t),.638)+.0003,7)
   });
  });
 }
 // Blowholes in a saddle of chased bronze. The vents are the origin of the luminous mist.
 const y=back(-5.441);
 for(const s of [-1,1]){
  b.local([-5.441,y,.15*s],[.0,.35*s,.277],()=>{
   b.orb('iron',0x194151,O,[.234,.083,.099],16,9);
   b.orb('onyx',0x020c14,[0,.047,0],[.166,.064,.067],14,8)
  });
 }
 b.point('vent',[-5.44,y+.063,0]);
 // Small swept dorsal fin.
 for(const s of [-1,1]){
  b.surf('skin',(u,v)=>dye(0x0a4250,0x5d9896,v*.7),14,8,(u,v)=>{
   const x=3.83+1.9*u+v*(1-u)*1.25;
   const h=.83*pow(sin(PI*u),.78)*v;
   return V(x,back(x)-.045+h,s*(.18*sin(PI*u)*(1-v)**.79));
  },{flip:s<0});
 }
}
function finPos(u,a,s){
 let x=spline1([[0,-3.22],[.1,-2.89],[.31,-2.022],[.61,-.56],[.84,.71],[1,1.79]],u);
 let y=spline1([[0,-.304],[.127,-.64],[.31,-1.34],[.62,-2.306],[.84,-2.705],[1,-2.725]],u);
 let z=spline1([[0,1.72],[.13,2.53],[.32,3.34],[.62,4.35],[.81,4.77],[1,4.94]],u);
 const w=spline1([[0,.443],[.09,.544],[.24,.62],[.46,.563],[.69,.446],[.875,.292],[.975,.12],[1,.003]],u);
 const h=.29*(1-u)**.85+.011;
 const t=cos(a),v=sin(a),toe=sm(0,.1,u)*sm(1,.78,u);
 let ripple=0;
 for(let j=0;j<10;j++)ripple+=bell((u-.111-.082*j)/(.017+.007*j/10));
 const width=w*t+toe*(.031-ripple*.068)*sm(-.29,-.91,t);
 return V(x+width*mix(.99,.42,u),y+v*h+width*(.17+.26*u)+sin(PI*u)*.1*t*t,(z-width*mix(.33,1.35,u)+h*v*.29)*s);
}
function fin(b,s){
 const r=rnd(1122),n=b.Q?150:99,m=b.Q?52:28;
 b.child('flipper '+s,[0,0,0],[0,0,0],'',{},a=>{
  a.bend='wing'+s;
  b.surf('skin',(u,v)=>{
   const a=v*TAU,n0=fb(8*u,3*cos(a)+1.8*sin(a));
   let armor=sm(-.123,.18,sin(a)-.27*u+.149*n0);
   armor*=sm(.986,.76,u+.069*n0)*sm(-1.04,-.695,cos(a)+.146*n0);
   return dye(dye(0x79a8a8,0xe6d2ae,cl(.64+n0*.21)),dye(0x053248,0x228189,.42+.24*n0),armor);
  },n,m,(u,v)=>finPos(u,v*TAU,s),{wrapV:true,flip:s>0});
  let path=[];
  for(let j=0;j<85;j++)path.push(finPos(j/84,PI-.82*pow(sin(PI*j/84),.48),s).add(V(0,.018,0)));
  b.tube('gold',HONEY,path,t=>.007+.015*sin(PI*t),6);
  for(let j=0;j<99;j++){
   let u=.063+.87*r(),a=.2+r()*2.44;
   let p=finPos(u,a,s).add(V(0,.005,0));
   let k=.011+.025*r()**4;b.tuft(j%7?'skin':'glaze',j%7?0x88bebe:0xc8fff8,p,k);
  }
 });
}
function tailPoint(u,a,s){
 const width=spline1([[0,.41],[.086,.603],[.373,.895],[.62,.718],[.842,.403],[.963,.16],[1,.004]],u);
 let dx=width*cos(a),dy=(.228*(1-u)**.83+.01)*sin(a);
 const cz=3.654*u;
 const cx=8.985+.534*sin(PI*u)+1.68*u**2.83-.139*bell(u/.065);
 const cy=1.682+.118*sin(PI*u)+1.852*u**2.24+.302*(s*u);
 let ripple=0;
 for(let j=0;j<14;j++)ripple+=bell((u-.062*j-.05)/.027);
 dx+=.034*ripple*sm(.15,.98,cos(a))*sm(1,.86,u);
 const angle=.991-.362*u;
 return V(cx+dx*cos(angle)-dy*sin(angle),cy+dx*sin(angle)+dy*cos(angle),s*(cz-.316*u*dx));
}
function tail(b){
 for(const s of [-1,1]){
  b.surf('skin',(u,v)=>{
   const a=v*TAU,w=fb(u*11,cos(a)*6+sin(a));
   let bright=sm(-.71,-1,cos(a)-.07*w)+sm(.804,1.04,u+.082*w)*.73;
   const col=dye(0x0b3948,0x25818a,cl(.39+.27*w+.22*sin(a)));
   const pale=dye(0x87b5b9,0xeadbb6,.52+.24*w);
   return dye(col,pale,cl(bright+.55*sm(.1,-.37,sin(a))*sm(.12,.62,u)));
  },b.Q?140:80,b.Q?48:30,(u,v)=>tailPoint(u,v*TAU,s),{wrapV:true,flip:s>0});
  for(const a of [.42,2.51]){
   let path=[];for(let j=0;j<77;j++)path.push(tailPoint(j/76,a,s).add(V(-.012,.019,0)));
   b.tube('rim',HONEY,path,t=>.009+.008*sin(PI*t),7)
  }
  let r=rnd(99);
  for(let j=0;j<74;j++){
   const p=tailPoint(r(),r()*2.94,s).add(V(-.009,.016,0));
   b.tuft(j%5?'skin':'glaze',j%5?0x7aabb1:0xd7f7dc,p,.008+.022*r());
  }
 }
}
function harness(b){
 const r=rnd(7);
 for(const [x,w] of [[-2.853,.256],[.073,.205],[2.863,.253],[5.515,.138]]){
  const band=(u,v,off=.043)=>section(x+w*(u-.5)+(.142+.17*sin(x*1.72))*(1-cos(TAU*v)),TAU*(v-.5),off);
  b.surf('iron',(u,v)=>dye(0x2b211d,0x734229,.62+.09*noise(v*71,u*48)),4,96,(u,v)=>band(u,v),{wrapV:true,flip:true});
  for(const i of [0,1,.5]){
   let pts=[];
   for(let j=0;j<104;j++)pts.push(band(i,j/104,.065));
   b.tube(i===.5?'iron':'gold',i===.5?0xa9652d:0xe5a64e,pts,i===.5?.009:.022,6,true);
  }
  for(let j=0;j<48;j++){
   let p=band(.5,j/48,.07);
   b.tuft('gold',HONEY,p,j%3?.023:.033);
  }
  for(const s of [-1,1]){
   const v=.5+s*.215,p=band(.5,v,.089);
   b.local(p,[-.14*s,s===1?0:PI,.025],()=>{
    b.cylinder('iron',0x162934,O,w*.846,w*.85,.06,28,[PI/2,0,0]);
    b.torus('gold',HONEY,[0,0,.035],w*.798,.026,[0,0,0],29,7);
    b.torus('rim',0xbc7233,[0,0,.049],w*.56,.014,[0,0,0],27,5);
    b.orb('jade',0x0c7977,[0,0,.045],[w*.448,w*.448,.067]);
    b.orb('glaze',0x86fff2,[0,.018,.107],.021,7,5);
   })
  }
 }
 // Guiding ropes and an enamel bridle around the bow.
 for(const s of [-1,1]){
  for(const shift of [.0,.059]){
   const path=[];
   for(let j=0;j<=68;j++){
    let t=j/68,x=-5.13+2.41*t,a=.02+1.287*pow(t,.65);
    path.push(section(x+shift,a*s,.071))
   }
   b.tube('gold',shift?BRASS:HONEY,path,shift?.018:.025,6);
  }
  for(const [x1,x2,drop] of [[-2.71,.068,.343],[.1,2.86,.325],[2.89,5.49,.192]]){
   const path=[];
   for(let j=0;j<=40;j++){
    let t=j/40,x=mix(x1,x2,t),a=(.933+drop*sin(PI*t))*s;
    path.push(section(x,a,.086))
   }
   b.tube('gold',HONEY,path,.018,6);
   for(let j=2;j<40;j+=3)b.tuft('gold',0xde9142,path[j],.036);
  }
 }
}
export function sculptWhale(b,armored=true){
 b.child('cetacean',[0,0,0],[0,0,0],'',{},part=>{
  part.bend='spine';hull(b);tail(b);if(armored)harness(b);
 });
 fin(b,1);fin(b,-1);
}
export function sculptCalf(b){
 b.child('little tide',[1.2,-2.7,6.182],[0,.069,0],'calf',{},part=>{
  part.scl=[.318,.318,.318];
  const old=b.Q;b.Q=false;
  // A narrower throat and an ivory blaze distinguish the calf.
  b.child('yearling',[0,0,0],[0,0,0],'',{},body=>{
   body.bend='spine';body.scl=[.94,1.16,1.04];
   const q=u=>-8.41+17.94*(.5-.5*cos(PI*u)),a=u=>(u-.5)*TAU;
   b.surf('skin',(u,v,p)=>dye(bodyColor(q(v),a(u),p),0xb2e6df,.11+.7*sm(-5.1,-7.7,q(v))*sm(1.47,.1,abs(a(u)))),75,76,(u,v)=>section(q(v),a(u)),{wrapU:true});
   for(let s of [-1,1]){
    b.surf('skin',(u,v)=>dye(0x295767,0xd1ebd7,.55*sm(.52,1,u)),36,13,(u,v)=>tailPoint(u,v*TAU,s),{wrapV:true,flip:s>0});
    let path=[];for(let j=0;j<=38;j++){const x=-8.39+4.1*(j/38)**1.6;path.push(section(x,mouthArc(x)*s,.055))}
    b.tube('onyx',INK,path,.049,6);
    b.orb('rim',HONEY,[-4.05,.192,s*2.035],.236,13);
    b.orb('onyx',0x021427,[-4.06,.19,s*2.122],.207,13);
    b.orb('star',0xffeebd,[-4.127,.257,s*2.301],.042,7);
    for(let i=0;i<21;i++)b.tuft('tide',0x6df8ef,section(-6.68+i*.52,s*(1.07+.21*sin(i*.77)),.01),.049);
   }
  });
  for(let s of [-1,1])b.child('young flipper',[0,0,0],[0,0,0],'',{},f=>{
   f.bend='wing'+s;
   b.surf('skin',(u,v)=>dye(0x157480,0xe5dfc0,.3+sm(.52,.96,u)*.7),31,15,(u,v)=>finPos(u,v*TAU,s),{wrapV:true,flip:s>0});
  });
  b.Q=old;
 });
}
// Exact loft curves exposed for the movable construction drawing.
export {finPos,tailPoint};
