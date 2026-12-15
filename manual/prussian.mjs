import {orient,model,project,geometry,fitAxes,period} from './keel.mjs';
import {rnd,PI,TAU,cos,sin} from '../engine/loom.mjs';
import {between,lerp} from './table.mjs';
const ruler='Baskerville,"Times New Roman",serif';
const face='"Songti SC","Noto Serif CJK SC","SimSun",serif';
const flax='#ffdc99',high='#f7f1ca',foam='#c9f4eb';
const deg=x=>Math.round(x*180/PI);
function text(g,t,x,y,c,font,align='left'){
 g.fillStyle=c;g.font=font;g.textBaseline='middle';g.textAlign=align;g.fillText(t,x,y)
}
function spot(g,x,y,r,c){
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
}
function segment(g,x,y,a,b,c,w=1){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
}
function halo(g,x,y,r,c,w=1,a=0,b=TAU){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,a,b);g.stroke()
}
function flare(g,x,y,r,c1,c2){
 const p=g.createRadialGradient(x,y,0,x,y,r);
 p.addColorStop(0,c1);p.addColorStop(.22,c2);p.addColorStop(1,'#00000000');spot(g,x,y,r,p)
}
function compass(g,x,y,r,colour,n,angle=0,sub=false){
 halo(g,x,y,r,colour,1);halo(g,x,y,r+5,colour,1);
 for(let k=0;k<n;k++){
  let a=k*TAU/n+angle,p=k%5===0?12:5;
  segment(g,x+cos(a)*r,y+sin(a)*r,x+cos(a)*(r-p),y+sin(a)*(r-p),colour,k%5===0?1.6:1)
 }
 if(!sub){
  segment(g,x-r-14,y,x+r+14,y,colour,1);
  segment(g,x,y-r-14,x,y+r+14,colour,1)
 }
}
function stock(w){
 const h=w/2,c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d'),r=rnd(314251);
 g.scale(w/2000,w/2000);
 let bg=g.createLinearGradient(0,20,630,1370);
 ['#092239','#093551','#114661','#0a2944'].forEach((col,i)=>bg.addColorStop(i/3,col));
 g.fillStyle=bg;g.fillRect(0,0,2000,1000);
 flare(g,1070,250,1160,'#0464784c','#22778436');
 g.save();
 g.beginPath();g.rect(31,31,1938,938);g.clip();
 for(let j=-60;j<=60;j++){
  let z=j%5===0?'#9fd5c827':'#78adba1b';
  segment(g,1000+20*j,0,1000+20*j,1000,z,j%5===0?1:1.15);
  segment(g,0,500+20*j,2000,500+20*j,z,1)
 }
 g.strokeStyle='#87c8d752';g.lineWidth=1.16;
 for(let x=0;x<=2000;x+=100)for(let y=0;y<=1000;y+=100){
  if((x+y)%200===0){
   g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5);g.stroke();
  }
 }
 for(let j=0;j<2000;j++){
  let x=r()*2000,y=r()*1000;
  spot(g,x,y,.77+1.12*r()**6,r()<.85?'#c8f8f360':'#ffe0a49f');
 }
 for(let i=0;i<79;i++){
  let x=r()*2000,y=r()*1000;
  const l=3+6*r();
  segment(g,x-l,y,x+l,y,'#daebdc6a');segment(g,x,y-l,x,y+l,'#daebdc6a')
 }
 const faded='#b2dae12c';
 for(let [x,y,rad] of [[625,513,405],[1243,481,287]]){
  compass(g,x,y,rad,faded,180,0,true);
  halo(g,x,y,rad+46,faded);
  halo(g,x,y,rad*.68,faded);
  for(let j=0;j<12;j++){
   let a=TAU*j/12;
   segment(g,x+.68*rad*cos(a),y+.68*rad*sin(a),x+(rad+62)*cos(a),y+(rad+62)*sin(a),faded)
  }
 }
 g.restore();
 g.strokeStyle='#95c3c3a6';g.lineWidth=1.8;g.strokeRect(23,23,1954,954);
 g.strokeStyle='#9dc7cb64';g.lineWidth=1;g.strokeRect(31,31,1938,938);
 for(let x of [27,1973])for(let y of [27,973]){
  spot(g,x,y,9,'#0d3548');halo(g,x,y,7.6,'#e7d3a6',1.7);spot(g,x,y,2.3,flax)
 }
 for(let i=1;i<40;i++)for(let j of [-1,1]){
  let u=i*50,v=j<0?32:968,l=i%5===0?12:6;
  segment(g,u,v,u,v-j*l,'#bce8d38a',1.21)
 }
 g.setTransform(1,0,0,1,0,0);
 const img=g.getImageData(0,0,w,h),d=img.data;
 for(let j=0;j<d.length;j+=4){
  const k=6.86*(r()+r()-1);d[j]+=k;d[j+1]+=k;d[j+2]+=k
 }
 g.putImageData(img,0,0);return c
}
const ink={
 mesh:'#a5eded96',ring:'#9ae7eaab',rim:'#d2f8eafa',belly:'#f9efbfaa',
 old:'#9acbd44d',field:'#98d3d81c'
};
function classification(q,surface){
 // Test front faces in projected space. Orient closed rings from an
 // interior point, since right and left appendages have opposite winding.
 const {n,m,ids,cage}=surface,p=q.rest;
 let r=surface.sign;
 if(!r){
  const row=Math.floor(n/2);
  const a=3*ids[row*m],b=3*ids[(row+1)*m],d=a+3,c=3*ids[row*m+m/2];
  const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],
        u=p[d]-p[a],v=p[d+1]-p[a+1],w=p[d+2]-p[a+2];
  let side=(p[c]-p[a])*(y*w-z*v)+(p[c+1]-p[a+1])*(z*u-x*w)+(p[c+2]-p[a+2])*(x*v-y*u);
  r=surface.sign=Math.sign(side)||1
 }
 const xy=q.xyz,V=surface.faces||(surface.faces=new Uint8Array(n*m));
 for(let j=0,i=0;j<cage.length;j+=4,i++){
  const a=cage[j]*3,b=cage[j+1]*3,c=cage[j+2]*3,d=cage[j+3]*3;
  V[i]=+(r*((xy[c]-xy[a])*(xy[d+1]-xy[b+1])-(xy[c+1]-xy[a+1])*(xy[d]-xy[b]))>0)
 }
 return V
}
function veil(g,q,l,mode,ghost=false){
 const f=classification(q,l),{n,m,cage}=l,p=q.xyz;
 const shape=new Path2D(),edge=new Path2D(),longs=new Path2D(),hoops=new Path2D(),fine=new Path2D(),near=new Path2D();
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
  let c=j*m+i,k=4*c,a=3*cage[k],b=3*cage[k+1],d=3*cage[k+3],visible=f[c];
  const ca=f[j*m+(i+m-1)%m],cb=j>0?f[c-m]:-1;
  if(ca!==visible){edge.moveTo(p[a],p[a+1]);edge.lineTo(p[b],p[b+1])}
  if(cb!==visible){edge.moveTo(p[a],p[a+1]);edge.lineTo(p[d],p[d+1])}
  if(ghost)continue;
  if(visible){
   let u=3*cage[k+2];
   shape.moveTo(p[a],p[a+1]);shape.lineTo(p[b],p[b+1]);shape.lineTo(p[u],p[u+1]);shape.lineTo(p[d],p[d+1]);shape.closePath()
  }
  if(i%2===0){
   const target=visible?longs:fine;
   target.moveTo(p[a],p[a+1]);target.lineTo(p[b],p[b+1])
  }
  if(j%(l.type==='body'?3:4)===0){
   const target=visible?hoops:fine;
   target.moveTo(p[a],p[a+1]);target.lineTo(p[d],p[d+1])
  }
 }
 const draw=(path,col,wt)=>{g.strokeStyle=col;g.lineWidth=wt;g.stroke(path)};
 if(ghost){
  draw(edge,mode,.014);return
 }
 const shell=g.createLinearGradient(0,-3.5,0,3.7);
 shell.addColorStop(0,'#65e2e33d');shell.addColorStop(.35,'#559ca636');shell.addColorStop(.72,'#3b97ad54');shell.addColorStop(1,'#dffce346');
 g.fillStyle=shell;g.fill(shape);
 g.lineCap='round';g.lineJoin='round';
 draw(fine,'#b7d8d632',.0092);
 draw(longs,ink.mesh,.012);draw(hoops,ink.ring,.012);
 draw(edge,'#71e1eb4c',.072);draw(edge,ink.rim,.021)
}
function path(g,xyz,line,indices,c,w,dash){
 if(dash)g.setLineDash(dash);
 g.beginPath();for(let k of indices){let j=k*3;g.lineTo(xyz[j],xyz[j+1])}
 g.strokeStyle=c;g.lineWidth=w;g.stroke();
 if(dash)g.setLineDash([])
}
function nerve(g,q,group,t,amp,highlight){
 const p=q.xyz;
 for(let line of q.l){
  const kind=line.kind,ids=line.ids;
  if(kind==='trim'||kind==='throat'||kind==='lip'){
   path(g,p,line,ids,kind==='throat'?ink.belly:kind==='lip'?flax:'#cff4dd93',kind==='lip'?.027:.012);continue
  }
  if(!highlight)continue;
  const main=kind==='axis';
  path(g,p,line,ids,'#174253d7',main?.138:.081);
  path(g,p,line,ids,'#ffc76552',main?.102:.058);
  path(g,p,line,ids,main?'#ffdda1':'#ffe3b8',main?.035:.019);
  for(let i=0;i<ids.length;i+=main?3:4){
   let j=3*ids[i],x=p[j],y=p[j+1],r=main?.066:.041;
   spot(g,x,y,r*1.44,'#16404d');
   halo(g,x,y,r,flax,main?.02:.014);spot(g,x,y,r*.41,flax)
  }
  const speed=main?2:1;
  for(let j=0;j<3;j++){
   let u=(t/period*speed+j/3)%1;
   if(main)u=.597+.403*u;
   let d=u*(ids.length-1),k=Math.floor(d),a=ids[k]*3,b=ids[Math.min(ids.length-1,k+1)]*3;
   let x=lerp(p[a],p[b],d-k),y=lerp(p[a+1],p[b+1],d-k);
   flare(g,x,y,(main?.51:.24)*amp,'#fff6afa0','#ffb34463');
   spot(g,x,y,Math.max(.0001,(main?.064:.036)*amp),high)
  }
 }
 for(let el of q.pins){
  let k=el.i*3,x=p[k],y=p[k+1],z=p[k+2];
  if(el.kind==='eye'){
   if(group*el.s<-.22)continue;
   flare(g,x,y,.62,'#e39b63a1','#89c8c838');
   spot(g,x,y,.189,'#0d2d3a');halo(g,x,y,.213,flax,.024);
   halo(g,x,y,.128,'#adf2eb',.016);
   spot(g,x-.041,y-.031,.076,'#ffe9a8');spot(g,x+.042,y+.025,.027,high)
  }else if(el.kind==='start'){
   if(!highlight)continue;
   flare(g,x,y,.76,'#f9b64b83','#ffb6355a');halo(g,x,y,.267,flax,.012);halo(g,x,y,.199,flax,.016);
   spot(g,x,y,.123,'#f3a94f');spot(g,x-.029,y-.021,.066,high)
  }else{
   let r=.009+.023*el.size;
   spot(g,x,y,r,z>0?'#f7f7bac3':'#d6f2f88f')
  }
 }
}
function section(g,lab,section,layout){
 const group=lab[0],{m,n,ids}=group.layers[0],p=group.xyz,rest=group.rest;
 const x=Math.max(3,Math.min(n-3,Math.round(n*Math.acos(1-2*section)/PI)));
 let around=[],contour=[],middle=[0,0,0],mean=[0,0],max=0;
 for(let j=0;j<m;j++){
  let k=ids[x*m+j]*3;
  around.push([p[k],p[k+1]]);
  contour.push([rest[k+2],rest[k+1]]);
  for(let i=0;i<3;i++)middle[i]+=p[k+i]/m;
  mean[0]+=rest[k+2]/m;mean[1]+=rest[k+1]/m
 }
 for(let j=0;j<m;j++){
  let a=contour[j];a[0]-=mean[0];a[1]-=mean[1];max=Math.max(max,Math.hypot(...a))
 }
 const trace=(path,c,w,f)=>{
  g.beginPath();for(let t of path)g.lineTo(t[0],t[1]);g.closePath();
  g.fillStyle=f;g.strokeStyle=c;g.lineWidth=w;g.fill();g.stroke()
 };
 trace(around,'#ffd091',.055,'#f1a73958');
 trace(around,'#fffae5',.018,'#e677453a');
 const x0=layout.left+layout.mag*middle[0],y0=layout.high+layout.mag*middle[1];
 return function inset(){
  const [ax,ay]=layout.label;
  g.setLineDash([7,7]);segment(g,x0,y0,ax,ay,'#f2d39fb1',1.65);g.setLineDash([]);
  spot(g,x0,y0,4,flax);halo(g,x0,y0,11,flax,1.7);
  spot(g,ax,ay,144,'#0b3248f5');compass(g,ax,ay,134,'#b4dadaaa',60);
  let distal=contour.map(([z,y])=>[ax+z*100/max,ay-y*100/max]);
  trace(distal,flax,3,'#e5c27c37');spot(g,ax,ay,4.63,flax);
  for(let i=0;i<m;i+=2)spot(g,distal[i][0],distal[i][1],2.55,high);
  const sign=ax>1000?-1:1,anchor=sign>0?'left':'right';
  text(g,'第 '+x+' 截面',ax+158*sign,ay-26,flax,'500 31px '+face,anchor);
  text(g,'× '+(100/(max*layout.mag)).toFixed(2),ax+158*sign,ay+23,foam,'italic 30px '+ruler,anchor)
 }
}
function plateLabels(g,env){
 let {t,yaw,tilt,mode,mag,amp}=env;
 let u=t/period,low='#dbfdf1ba';
 text(g,'鲸   渡     /     游  动  图',66,86,foam,'600 30px '+face);
 text(g,'№  0 6 3',1930,87,flax,'italic 32px '+ruler,'right');
 let y=919;
 text(g,'φ   '+String(Math.floor(u*360)).padStart(3,'0')+'°',66,y,flax,'italic 34px '+ruler);
 segment(g,199,y-17,199,y+17,'#94badc88',1.57);
 text(g,'t   '+t.toFixed(2)+'  s',230,y,foam,'italic 32px '+ruler);
 let x=1910;
 text(g,'↗   '+deg(tilt)+'°',x,y,low,'30px '+ruler,'right');
 text(g,'↻   '+(deg(yaw)+3600)%360+'°',x-123,y,low,'30px '+ruler,'right');
 g.save();g.translate(983,y);
 const bar=559;
 g.beginPath();g.moveTo(-bar/2,0);g.lineTo(bar/2,0);g.strokeStyle='#c6e2df55';g.lineWidth=1.4;g.stroke();
 for(let j=0;j<=16;j++)segment(g,(j/16-.5)*bar,-5,(j/16-.5)*bar,5,'#9fd6cc88',1.1);
 g.beginPath();for(let j=0;j<=144;j++){
  let v=j/144;g.lineTo((v-.5)*bar,20*Math.sin((v-u)*TAU)*amp)
 }
 g.strokeStyle=flax;g.lineWidth=2.1;g.stroke();
 spot(g,(u-.5)*bar,0,4.2,flax);g.restore()
}
export function prussian(){
 let lab=geometry(),main=model(lab),delay=model(lab);
 let bg,lastYaw=NaN,lastPitch=NaN,lastMode=-1,layout,A,cached;
 function draw(cv,state){
  const {t,amp,yaw,tilt,mode,section:where}=state;
  let update=lastYaw!==yaw||lastPitch!==tilt||lastMode!==mode;
  if(!bg||bg.width!==cv.width){bg=stock(cv.width);update=true}
  if(update){
   A=orient(yaw,tilt);layout=fitAxes(lab,A);
   if(mode===1){
    // Long exposure. The four echoes are real poses sampled on the same orbit.
    cached=document.createElement('canvas');cached.width=cv.width;cached.height=cv.height;
    const h=cached.getContext('2d');
    h.scale(cv.width/2000,cv.width/2000);h.translate(layout.left,layout.high);h.scale(layout.mag,layout.mag);
    h.globalCompositeOperation='lighter';
    for(let [idx,color] of ['#70baff71','#93e3dfa6','#ffc26eaf','#fb89799d'].entries()){
     for(let body of project(delay,(idx+.128)*period/4,A,1))for(let item of body.layers)veil(h,body,item,color,true)
    }
   }else cached=null;
   lastYaw=yaw;lastPitch=tilt;lastMode=mode
  }
  let g=cv.getContext('2d');
  g.drawImage(bg,0,0);if(cached)g.drawImage(cached,0,0);
  g.save();g.scale(cv.width/2000,cv.width/2000);
  g.save();g.translate(layout.left,layout.high);g.scale(layout.mag,layout.mag);
  project(main,t,A,amp);
  const sorted=main.flatMap(q=>q.layers.map(l=>({q,l,z:q.xyz[l.ids[Math.floor(l.n/2)*l.m]*3+2]}))).sort((a,b)=>a.z-b.z);
  for(let {q,l} of sorted){
   const side=q.name==='wing1'?1:q.name==='wing-1'?-1:0;
   g.globalAlpha=1-.59*between(-side*A[8]*1.72);
   veil(g,q,l,mode)
  }
  for(let q of main){
   const side=q.name==='wing1'?1:q.name==='wing-1'?-1:0;
   g.globalAlpha=1-.58*between(-side*A[8]*1.72);
   nerve(g,q,A[8],t,amp,mode!==2)
  }
  g.globalAlpha=1;
  let inset=mode===2?section(g,main,where,layout):null;
  g.restore();plateLabels(g,{...state,...layout});
  if(inset)inset();g.restore()
 }
 return {draw}
}
