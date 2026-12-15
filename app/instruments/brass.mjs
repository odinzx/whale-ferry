/* A small cabinet of hand-turned parts. Coordinates are physical drawing units.
 * Static layers are struck once at 2x, then reused while linkages are moving.
 */
export const {PI,cos,sin,pow,abs,sqrt,min,max,hypot,floor,ceil,round,atan2,exp}=Math,TAU=PI*2;
export const gold='#e7b56a',ivory='#ffebbf',ink='#091b24',red='#ae3822',jade='#16635e',rim='#83532c',night='#0c2933',aqua='#8ddfd3';
export const brass=[[0,'#704322'],[.15,'#bd8148'],[.266,'#f8d892'],[.37,'#ffecb5'],[.451,'#bb7432'],[.69,'#98602f'],[.804,'#e3ac5d'],[.954,'#a86b37'],[1,'#6f381a']];
export const copper=[[0,'#5e3122'],[.213,'#be7444'],[.431,'#f7b882'],[.624,'#a04c23'],[.804,'#7a381d'],[.906,'#c27940'],[1,'#9b5735']];
export const gilt=[[0,'#bd7542'],[.23,'#f2bc6e'],[.399,'#ffe9af'],[.53,'#ba762b'],[.772,'#ebb15b'],[.841,'#ffe7b6'],[1,'#ad7648']];
export const blued=[[0,'#011b26'],[.229,'#214454'],[.384,'#608787'],[.53,'#233b42'],[.72,'#0d2431'],[.92,'#334b51'],[1,'#071820']];
export const pewter=[[0,'#394d4e'],[.241,'#809594'],[.341,'#d0e2d2'],[.542,'#657b7d'],[.617,'#566665'],[.84,'#c4c6a6'],[1,'#576460']];
export const serif='"Songti SC", "STSong", "Noto Serif CJK SC", "Songti TC", "Noto Serif SC", SimSun, serif';
export const roman='Baskerville, "Iowan Old Style", Georgia, "Times New Roman", serif';
export function random(seed=87609){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export function surface(w=720,h=720,scale=2){
 let c=globalThis.makePlate?.(w*scale,h*scale)??document.createElement('canvas');c.width=round(w*scale);c.height=round(h*scale);
 let g=c.getContext('2d');g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 return {c,g,w,h,scale};
}
export function print(g,part,x=0,y=0,w=part.w,h=part.h){g.drawImage(part.c,x,y,w,h)}
export function solid(g,fn,x=0,y=0,a=0,k=1){
 g.save();g.translate(x,y);if(a)g.rotate(a);if(k!==1)g.scale(k,k);fn(g);g.restore()
}
export function radial(g,x,y,r,colors,start=0,dx=0,dy=0){
 let p=g.createRadialGradient(x+dx,y+dy,start,x,y,r);return stops(p,colors)
}
function stops(p,values){
 values.forEach((v,i)=>Array.isArray(v)?p.addColorStop(v[0],v[1]):p.addColorStop(i/(values.length-1),v));return p;
}
export function linear(g,x0,y0,x1,y1,colors){return stops(g.createLinearGradient(x0,y0,x1,y1),colors)}
export function metal(g,x,y,r,pal=brass,t=.526){
 const dx=r*cos(t),dy=r*sin(t);
 return linear(g,x-dx,y-dy,x+dx,y+dy,pal)
}
export function fill(g,f){g.fillStyle=f;g.fill()}
export function stroke(g,s,w=1){g.lineWidth=w;g.strokeStyle=s;g.stroke()}
export function paint(g,f,s,w){if(f)fill(g,f);if(s)stroke(g,s,w)}
export function line(g,x1,y1,x2,y2,w=1,s=gold){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);stroke(g,s,w)}
export function circ(g,x,y,r,fill,stroke,width=1){g.beginPath();g.arc(x,y,r,0,TAU);paint(g,fill,stroke,width)}
export function oval(g,x,y,rx,ry,fill,stroke,width=1,a=0){g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);paint(g,fill,stroke,width)}
export function arc(g,x,y,r,a,b,w=1,s=gold){g.beginPath();g.arc(x,y,r,a,b);stroke(g,s,w)}
export function poly(g,pts,col,s,w=1,closed=true){
 g.beginPath();g.moveTo(...pts[0]);for(let p of pts.slice(1))g.lineTo(...p);
 if(closed)g.closePath();paint(g,col,s,w);
}
export function rectangle(g,x,y,w,h,f,s,sw=1,r=0){
 g.beginPath();if(r)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);paint(g,f,s,sw);
}
export function form(g,x,y,w,h,r,f,s,sw=1){
 poly(g,[[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]],f,s,sw)
}
export function text(g,s,x,y,pt,color=ivory,font=serif,weight=500,align='center',spacing=0){
 g.save();g.font=weight+' '+pt+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
 if(!spacing)g.fillText(String(s),x,y);
 else{
  let a=Array.from(String(s)),v=a.map(c=>g.measureText(c).width),len=v.reduce((a,b)=>a+b)+spacing*(a.length-1);
  g.textAlign='left';x-=align==='center'?len/2:align==='right'?len:0;
  a.forEach((c,i)=>{g.fillText(c,x,y);x+=v[i]+spacing});
 }
 g.restore()
}
export function rimText(g,s,x,y,r,c,size=13,color=gold,gap=3,a=0,font=roman){
 const list=Array.from(s),angle=(size*.556+gap)/r;
 solid(g,()=>{
  list.forEach((ch,i)=>solid(g,()=>text(g,ch,0,-r,size,color,font,c),0,0,angle*(i-(list.length-1)*.5)));
 },x,y,a)
}
export function pearl(g,x,y,r,col=gold){
 circ(g,x,y+r*.162,r*1.3,'#050f148f');circ(g,x,y,r,radial(g,x,y,r,[[0,'#fff3bd'],[.34,col],[1,'#49271d']],0,-r*.32,-r*.387));
}
export function screw(g,x,y,r=8,k=0){
 circ(g,x,y+r*.154,r*1.148,'#071615');circ(g,x,y,r,metal(g,x,y,r,brass,k+.621),'#edc580',r*.054);
 circ(g,x,y,r*.737,metal(g,x,y,r,copper,-k-.631),'#593015',r*.1);
 solid(g,()=>{
  line(g,-.728*r,0,.728*r,0,r*.306,'#2a1c15');
  line(g,-.697*r,.163*r,.697*r,.163*r,r*.057,'#ffefc5');
 },x,y,k);
}
export function ring(g,x,y,r1,r2,fill,stroke,w=1){
 g.beginPath();g.arc(x,y,r1,0,TAU);g.arc(x,y,r2,TAU,0,true);g.closePath();paint(g,fill,stroke,w)
}
export function rimmed(g,x,y,r,r2,pal=brass,depth=2,t=.692){
 if(depth>0)ring(g,x,y+depth,r+.55,r2-.45,'#3a1b0e','#0c1718',.9);
 ring(g,x,y,r,r2,metal(g,x,y,r,pal,t),'#50301a',.83);
 let z=min(1.94,(r-r2)*.225);
 circ(g,x,y,r-z*.73,null,metal(g,x,y,r,gilt,t+2.1),z*.71);
 circ(g,x,y,r2+z*.88,null,'#331809b5',z*.74);
 arc(g,x,y,r-.52,PI*.862,PI*1.941,.67,'#ffe5acb9');
 arc(g,x,y,r2+.26,.13,PI*.864,.79,'#ffdb8bdb');
}
export function tickring(g,x,y,r,count,major=5,minorL=5,majorL=11,c=gold,w=1,start=0){
 solid(g,()=>{
  for(let i=0;i<count;i++){
   const a=i*TAU/count,dx=sin(a),dy=-cos(a),l=i%major===0?majorL:minorL;
   line(g,r*dx,r*dy,(r-l)*dx,(r-l)*dy,i%major===0?w*1.76:w,c)
  }
 },x,y,start)
}
export function gear(g,x,y,r,teeth,t=.0,pal=brass,shaft=true){
 const z=r*(.075+1.31/teeth),u=r-z,w=TAU/teeth;
 solid(g,()=>{
  g.beginPath();
  for(let i=0;i<teeth;i++)for(const [f,p] of [[0,u],[.16,r],[.64,r],[.76,u]]){
   let a=w*(i+f);g.lineTo(cos(a)*p,sin(a)*p)
  }
  g.closePath();g.moveTo(u*.736,0);g.arc(0,0,u*.736,0,TAU,true);
  paint(g,metal(g,0,0,r,pal,t+.527),'#382419',.7);
  circ(g,0,0,u*.973,null,'#f5c78090',.88);
  if(shaft){
   for(let i=0;i<5;i++){
    let a=i*TAU/5;
    line(g,.267*r*cos(a),.263*r*sin(a),.781*u*cos(a),.781*u*sin(a),u*.096,'#543022');
    line(g,.263*r*cos(a),.265*r*sin(a)-.927,.781*u*cos(a),.781*u*sin(a)-.827,u*.069,'#b38247')
   }
   rimmed(g,0,0,.349*r,.156*r,pal,1.4);screw(g,0,0,.154*r,.371)
  }
 },x,y,t);
}
export function star(g,x,y,r,color=gold,t=0,teeth=4,inner=.252){
 const p=[];
 for(let i=0;i<teeth*2;i++){let a=PI*i/teeth+t,d=i%2?r*inner:r;p.push([x+d*sin(a),y-d*cos(a)])}
 poly(g,p,color)
}
export function rays(g,x,y,n,r1,r2,w=1,c=gold,t=0){
 for(let i=0;i<n;i++){
  let a=TAU*i/n+t;line(g,x+r1*sin(a),y-r1*cos(a),x+r2*sin(a),y-r2*cos(a),w,c)
 }
}
export function sun(g,x,y,r,c=ivory,rot=0){
 rays(g,x,y,12,.672*r,r,r*.085,c,rot);
 circ(g,x,y,.461*r,c)
}
export function gem(g,x,y,r,c=jade){
 circ(g,x,y+1.01,r*1.11,ink);
 circ(g,x,y,r,metal(g,x,y,r,gilt));
 circ(g,x,y,r*.81,radial(g,x,y,r*.832,['#cff6d4',c,'#061f26'],0,-r*.21,-r*.194),'#3a2918',r*.069);
 circ(g,x-.192*r,y-.369*r,r*.141,'#fff0cc');
}
export function halo(g,x,y,r,tint,gain=1){
 if(r<=0)return;g.save();g.globalAlpha*=min(1,max(0,gain));g.globalCompositeOperation='lighter';
 circ(g,x,y,r,radial(g,x,y,r,[[0,tint],[.16,tint+'a8'],[.55,tint+'33'],[1,tint+'00']]));
 g.restore();
}
export function wave(g,x,y,r,n=3,col='#c2884c',angle=0){
 solid(g,()=>{for(let j=0;j<n;j++)arc(g,0,0,r*(1-.68*j/n),PI*1.095,PI*1.904,r*.049,col)},x,y,angle)
}
export function wear(g,x,y,w,h,count=2600,seed=65,k=1){
 let r=random(seed);g.save();
 for(let i=0;i<count;i++){
  let u=x+w*r(),v=y+h*r();g.globalAlpha=k*(.063+.049*r());g.fillStyle=r()>.41?'#ffc269':'#070c11';
  g.fillRect(u,v,.37+pow(r(),8)*6.86,.18+.546*r());
 }
 g.restore()
}
export function machineGrain(g,x,y,r,count=330,seed=347,amount=.231){
 const n=random(seed);g.save();
 for(let i=0;i<count;i++){
  let a=n()*TAU,b=n()*r;
  g.globalAlpha=amount*(.388+.52*n());
  arc(g,x,y,b,a,a+n()*1.674,n()*.46+.18,n()>.55?'#110b07':'#eed693')
 }
 g.restore()
}
export function scallop(g,x,y,r,n=24,w=1.45,col='#e4a15364'){
 let p=[];for(let j=0;j<=n*32;j++){
  let u=TAU*j/(n*32),v=r*(1-.046*pow(abs(sin(n*u*.5)),.67));p.push([x+v*sin(u),y-v*cos(u)]);
 }
 poly(g,p,null,col,w);
}
export function envelope(g,x,y,r,t=0,delivered=false){
 solid(g,()=>{
  rectangle(g,-.924*r,-.464*r,1.92*r,1.27*r,'#140d0b76',null,1,r*.134);
  rectangle(g,-r,-.662*r,2*r,1.321*r,linear(g,-r,-r,r,r,['#fff6d7','#eac18c']),'#744321',r*.06,r*.097);
  poly(g,[[-r*.944,-r*.483],[0,r*.174],[r*.952,-r*.487]],null,'#9b542b',.082*r,false);
  for(let a of [-1,1])line(g,.966*r*a,.551*r,.343*r*a,.04*r,.054*r,'#b17e51');
  pearl(g,0,.096*r,.213*r,delivered?'#2b8263':'#af280e');
  circ(g,0,.096*r,r*.151,delivered?'#2a6651':'#af2612');
 },x,y,t)
}
export function sheen(g,x,y,r,k=.3){
 g.save();g.globalAlpha*=k;
 circ(g,x,y,r,linear(g,x-r*.592,y-r,x+r*.631,y+r,[[0,'#ffa55900'],[.313,'#ffefc14f'],[.433,'#ffeaad0c'],[.494,'#ffe1b227'],[.504,'#e6f8c100'],[.735,'#d7f8ff03'],[1,'#ff956426']]));
 g.restore();
}
export function icon(g,name,x,y,r,color=ivory){
 solid(g,()=>{
 const w=1.76;
 if(name==='月'){
  g.beginPath();g.moveTo(-.006,-13);g.bezierCurveTo(-17,-8,-10,19,9,11);g.quadraticCurveTo(14,8,14,4);g.bezierCurveTo(1,12,-8,-1,-.006,-13);fill(g,color);
  star(g,7.3,-6.3,5.1,color);
 }else if(name==='舟'){
  poly(g,[[-15,3],[14,3],[8,9],[-8,9]],color);
  line(g,0,1,0,-13,w,color);poly(g,[[-1.2,-13],[-11.5,.6],[-1.2,.6]],color);
  poly(g,[[2.1,-9.6],[11,.7],[2.1,.7]],color);
  for(let a of [-1,1])line(g,a*1.5,12,a*8.9,12,1.46,color);
 }else if(name==='云'){
  g.beginPath();g.moveTo(-12,6);g.bezierCurveTo(-17,1,-14,-5,-8,-4);g.bezierCurveTo(-7,-15,9,-13,10,-3);g.bezierCurveTo(18,-3,17,7,10,7);g.lineTo(-4,7);g.bezierCurveTo(-12,7,-10,-4,-3,-2);g.bezierCurveTo(.5,-1,0,3,-3,3);stroke(g,color,2);
  line(g,-10,11,5,11,1.62,color);
 }else if(name==='灯'){
  rectangle(g,-8,-8,16,16,null,color,1.87,6.85);
  oval(g,0,0,3.7,8,null,color,1.38);
  for(let y of [-10,10])line(g,-5.7,y,5.7,y,2.2,color);
  line(g,0,10,0,15,2.13,color);line(g,0,-10,0,-13,2.1,color);
 }else if(name==='花'){
  for(let i=0;i<5;i++)solid(g,()=>oval(g,0,-7.6,4.17,6.28,null,color,1.98),0,0,TAU*i/5);
  circ(g,0,0,2.6,color);
 }else if(name==='星'){
  star(g,0,0,15.1,color,0,4,.293);star(g,0,0,10.193,color,PI/4,4,.352);
  circ(g,0,0,1.8,ink);
 }
 },x,y,0,r/15)
}
