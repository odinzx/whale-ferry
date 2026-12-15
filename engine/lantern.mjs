// Interlocking roof planes, lattice, lamps and firs. Nothing is a screen-facing card.
import {TAU,PI,min,max,sqrt,cl,mix,sm,abs,sin,cos,exp,pow,V,O,lerp,rnd,dye,tint,curve,bez,BONE,HONEY,LIGHT,INK,BRASS,BLUE} from './loom.mjs';
export const wood=0x572d21,dark=0x331f1a,cedar=0xa34423,roof=0x0e4149,ceramic=0x18636a,fire=0xf24817,cream=0xe6c490,stone=0x685d52;
const rooves=[0x16333b,0x0d5057,0x624136,0x9d4324,0x133f48,0x20525b];
export function lampion(b,p,r=.06,lit=0xff491a,long=1.2,detail=0){
 b.local(p,[0,0,0],()=>{
  const h=r*long;
  b.orb('glaze',lit,O,[r,h,r],detail||b.Q?11:7,detail||b.Q?7:4);
  for(let s of [-1,1])b.cylinder('gold',BRASS,[0,s*h*.932,0],r*.483,r*.49,r*.213,detail||b.Q?10:6);
  b.cylinder('silk',0xb42b14,[0,-h*1.425,0],r*.159,r*.077,r*.823,6);
  if(detail||b.Q){
   for(let s of [-1,1])b.torus('gold',HONEY,[0,s*h*.581,0],r*.846,r*.047,[PI/2,0,0],13,4);
   for(let j=0;j<(detail?5:3);j++){
    const a=TAU*j/(detail?5:3);let line=[];
    for(let i=0;i<=8;i++){let t=PI*(i/8*.8+.1);line.push([r*sin(t)*cos(a),h*cos(t),r*sin(t)*sin(a)])}
    b.tube('gold',0xb55022,line,r*.034,4);
   }
  }
 });
}
export function strand(b,from,to,drop,n,c=0xff551b,r=.057,wind=0){
 const kt=(u)=>lerp(from,to,u).add(V(0,drop*4*u*(u-1),wind*sin(u*PI)));
 b.tube('iron',0x443732,Array.from({length:25},(_,j)=>kt(j/24)),.007,5);
 for(let i=1;i<=n;i++){
  let t=i/(n+1),p=kt(t);
  b.rod('gold',0xc09863,p,p.clone().add(V(0,-r*.93,0)),.0065,5);
  lampion(b,p.add(V(0,-r*2.04,0)),r*(i%2?.96:1.15),Array.isArray(c)?c[(i-1)%c.length]:c,i%2?1.32:1.07);
 }
}
// A hipped or gabled roof, with a raised eave at each corner and a concave sweep to the ridge.
export function eaves(b,pos,w,d,h,kind=0,col=roof,level=0){
 let a=w*.5,c=d*.5,top=kind===1?0:kind===2?.617:.89;
 const hand=h*(kind===1?.25:.22);
 b.local(pos,[0,0,0],()=>{
  function P(u,v,side){
   const x=u*mix(a,top*a,v),y=h*pow(v,1.63)+hand*(1.12-.45*v)*pow(abs(u),3.36);
   return V(x,y,side*c*(1-v));
  }
  function end(u,v,s){
   return V(s*mix(a,top*a,v),h*pow(v,1.63)+hand*(1.12-.45*v)*pow(abs(u),3.36),u*c*(1-v));
  }
  const n=b.Q?16:9,m=b.Q?9:5,edge=max(.011,min(.029,a*.053));
  for(let s of [-1,1]){
   b.surf('tile',(u,v)=>tint(col,.79+.26*v+.16*cos(u*22)),n,m,(u,v)=>P(2*u-1,v,s),{flip:s<0});
   b.surf('tile',tint(col,.705),n,m,(u,v)=>end(2*u-1,v,s),{flip:s>0});
   let line=[],line2=[];
   for(let j=0;j<=n;j++){line.push(P(j/n*2-1,0,s));line2.push(end(j/n*2-1,0,s))}
   for(let line0 of [line,line2]){
    b.tube('oak',wood,line0.map(a=>a.clone().add(V(0,-.031,0))),edge*1.33,6);
    b.tube('gold',level?HONEY:0xbb7c46,line0,edge*.629,6);
   }
   for(let t of [-1,1]){
    const r=[];
    for(let j=0;j<=m;j++)r.push(P(t,j/m,s));
    b.tube('tile',dye(col,0x133635,.35),r,edge*1.57,7);
    b.tube('gold',level?HONEY:BRASS,r.map(p=>p.clone().add(V(0,edge*1.23,0))),edge*.61,5);
    if(level){
     b.orb('rim',HONEY,r[0].clone().add(V(0,.015,0)),edge*1.46,7,5);
     let f0=r[0].clone().add(V(.041*t,.05,.041*s));
     b.rod('gold',BRASS,r[0],f0,.031,7,.013);
     b.orb('gold',LIGHT,f0,.022,7,4);
    }
   }
   // Barrel tiles on each face. Fine meshes are budgeted separately for filmmaking.
   const N=b.Q?Math.round(w/.071):Math.round(w/.135);
   for(let j=1;j<N;j++){
    let u=j/N*2-1,points=[];
    for(let k=0;k<=(b.Q?7:4);k++)points.push(P(u,k/(b.Q?7:4),s));
    b.tube('tile',tint(col,1.48),points,b.Q?.012:.013,b.Q?6:4);
    if(b.Q)b.tuft('gold',BRASS,points[0],.0125);
   }
   if(b.Q||level)for(let j=1;j<=7;j++){
    let u=j/4-1;
    b.tube('tile',tint(col,1.125),Array.from({length:6},(_,i)=>end(u,i/5,s)),.012,4);
   }
  }
  if(kind!==1){
   let ridge=[];for(let j=0;j<=n;j++)ridge.push(P(j*2/n-1,1,1));
   b.tube('iron',tint(col,1.28),ridge,edge*2.16,8);
   b.tube('gold',level?HONEY:BRASS,ridge.map(p=>p.clone().add(V(0,edge*1.94,0))),edge*.67,6);
   for(let s of [-1,1])b.orb('gold',BRASS,P(s,1,1),[edge*1.83,edge*3.37,edge*1.83],7,4);
  }else{
   b.cylinder('gold',BRASS,[0,h+.138,0],.066,.001,.324,10);
   for(let i=0;i<3;i++)b.orb('rim',HONEY,[0,h+.052+i*.086,0],.064-.016*i,10,6);
  }
  // Carved soffit masks the intersections of the top beams.
  b.box('oak',wood,[0,.014,0],[w*.925,.059,d*.91]);
  b.box('oak',0x76412b,[0,-.027,0],[w*.835,.055,d*.802]);
  if(level||b.Q){
   for(let i=-2;i<=2;i++)for(let s of [-1,1]){
    b.box('oak',cedar,[.32*a*i,-.059,.73*c*s],[.052,.074,c*.376],[s*.146,0,0]);
    b.box('gold',HONEY,[.32*a*i,-.063,.916*c*s],[.054,.041,.017])
   }
  }
 })
}
function lanternWindow(b,pos,w,h,k,lit,ornate){
 b.local(pos,[0,0,0],()=>{
  b.box('oak',dark,O,[w+.048,h+.05,.037]);
  b.box(k,lit,[0,.001,.021],[w,h,.024]);
  for(let i=-1;i<=1;i++){
   b.box('oak',wood,[w*.482*i,0,.036],[.014,h+.047,.017]);
  }
  b.box('oak',wood,[0,h*.18,.036],[w,.012,.019]);
  for(let i of [-1,1]){
   b.box('oak',cedar,[0,(h*.5+.015)*i,.028],[w+.079,.021,.048]);
   if(ornate){
    b.box('oak',wood,[w*.24*i,-h*.157,.036],[.01,h*.649,.014]);
    b.box('gold',BRASS,[w*.321*i,h*.326,.036],[w*.072,h*.126,.016]);
   }
  }
 });
}
export function pen(b,pos,width,depth,h=.12,col=cedar,n=7){
 b.local(pos,[0,0,0],()=>{
  for(let s of [-1,1]){
   for(let i=0;i<=n;i++){
    let x=width*(i/n-.5);
    b.box('oak',col,[x,h*.5,s*depth*.5],[.024,h,.024]);
    if(i%2===0)b.tuft('gold',HONEY,[x,h,s*depth*.5],.022);
   }
   for(let j=0;j<2;j++){
    b.box('oak',col,[0,h*(.39+j*.583),s*depth*.5],[width+.05,.021,.025]);
    b.box('oak',col,[s*width*.5,h*(.39+j*.583),0],[.025,.021,depth]);
   }
  }
 });
}
export function house(b,r,p,rot,w,d,h,floors=1,variant=0){
 const hue=r.pick([0xc8af89,0xecd7ae,0xe5c595,0xb78b62,0x9f5830,0xa94c25]),col=r.pick(rooves);
 let winMat=r()<.54?'wick':'glaze';
 let lit=r.pick([0xffb248,0xff993b,0xffce6b,0xf88d29]);
 b.local(p,[0,rot,0],()=>{
  b.box('iron',stone,[0,.052,0],[w+.09,.106,d+.08]);
  b.box('oak',wood,[0,.117,0],[w+.049,.046,d+.031]);
  b.box('lime',hue,[0,h*.5+.091,0],[w,h,d]);
  const level=h/floors;
  for(let s of [-1,1]){
   for(let a of [-1,1])b.box('oak',wood,[s*w*.49,h*.5+.072,a*d*.489],[.046,h+.054,.045]);
   for(let i=0;i<floors;i++){
    let y=.088+(i+.505)*level;
    let cols=w>.81?3:2;
    if(s===1||b.Q){
     for(let j=0;j<cols;j++){
      let door=i===0&&j===0&&s===1;
      let c=r()<.096?0x23180e:lit;
      b.local([(j+.5-cols/2)*w*.79/cols,y-(door?.044:0),s*(d*.5+.006)],[0,s>0?0:PI,0],()=>lanternWindow(b,O,.57*w/cols,door?level*.733:level*.434,winMat,c,b.Q||variant===2));
     }
    }else{
     b.box(winMat,lit,[0,y,s*(d*.5+.006)],[w*.781,level*.385,.023]);
    }
    b.box(winMat,lit,[s*(w*.5+.006),y,0],[.016,level*.33,d*.528]);
    b.box('oak',wood,[s*(w*.5+.023),y,0],[.021,level*.36,.023]);
    b.box('oak',wood,[s*(w*.5+.026),y-.178*level,0],[.062,.025,d*.595]);
   }
  }
  for(let j=1;j<floors;j++){
   b.box('oak',wood,[0,.075+j*level,0],[w+.13,.048,d+.115]);
   b.box('gold',BRASS,[0,.058+j*level,0],[w+.14,.015,d+.124]);
   if(variant===2){
    b.box('oak',wood,[0,j*level+.07,d*.5+.06],[w+.092,.049,.216]);
    pen(b,[0,j*level+.089,d*.5+.094],w,.16,.102,cedar,5)
   }
  }
  if(variant===1||variant===3){
   b.box('silk',variant===1?0x882617:0xd28c39,[0,.09+level*.849,d*.5+.094],[w*.92,.02,.231],[.34,0,0]);
   b.box('gold',BRASS,[0,.09+level*.849-.038,d*.5+.209],[w*.933,.012,.033]);
   for(let s of [-1,1])b.rod('oak',wood,[s*w*.419,.07,d*.5+.187],[s*w*.419,.09+level*.85,d*.5+.187],.013,5);
  }
  let rh=min(.329,.33*w);
  eaves(b,[0,h+.127,0],w+.245,d+.243,rh,variant===3?2:0,col);
  if(variant!==0)lampion(b,[w*.417,h-.008,d*.5+.079],.062,0xff4010,1.36);
  if(r()>.61){
   const x=.311*w,z=-.175*d;
   b.box('iron',0x674536,[x,h+.106+rh,z],[.117,rh+.263,.108]);
   b.box('oak',0x45271e,[x,h+.244+rh*1.46,z],[.152,.054,.148]);
   b.box('iron',0x9a7647,[x,h+.273+rh*1.46,z],[.149,.016,.132]);
  }
 });
}
export function pine(b,r,p,h=.6,w=.211,style=0){
 const greens=style?[0x93341b,0xc35321,0xdc7627,0xff9d34]:[0x092e31,0x10413b,0x255d4b,0x547849];
 let stem=[[0,0,0],[.03,h*.32,-.02],[-.022,h*.694,.039],[.047,h*.944,.005]];
 b.local(p,[0,r()*TAU,0],()=>{
  b.tube('oak',0x402720,stem,t=>mix(.038,.012,t),6);
  for(let j=0;j<5;j++){
   const a=j*2.39,u=j/5,size=w*(1-u*.46),alt=h*(.4+.611*u+.042*r.n());
   let center=V(size*.655*cos(a),alt,size*.61*sin(a));
   b.rod('oak',0x553526,[0,alt-.144,0],center,.024,5,.012);
   for(let q=0;q<(b.Q?7:4);q++){
    const k=q*2.4;{
    let c=center.clone().add(V(cos(k)*size*.446,size*(r()*.31+.02),sin(k)*size*.488));
    b.tuft('leaf',q%3?greens[1+floorish(r()*2)]:greens[0],c,[size*.846,.31*size,size*.603],b.Q?1:0,[r()*.24,k,r()*.27]);
    if(q===1)b.tuft('leaf',greens[3],c.add(V(.031,.055,-.011)),[size*.548,.21*size,size*.429],0)
    }
   }
  }
 });
 function floorish(r){return Math.floor(r)}
}
