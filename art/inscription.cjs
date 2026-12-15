// A time field painted with the same Hermite curves as the physical card.
// Coordinates are those of the 2400 x 1310 paper, before camera projection.
const {createCanvas}=require('@napi-rs/canvas');
const {letters,inkline}=require('./brush.cjs'),fs=require('node:fs');
const {cos,sin,min,max,hypot,PI,sqrt,floor,ceil,round,pow,exp}=Math;
const paths=letters['早'];
const windows=[[89.464,89.739],[89.866,90.538],[90.71,90.977],[91.124,91.48],[91.691,92.084],[92.244,92.78]];
const w=696,h=665,x0=608,y0=400;
const closest=new Float32Array(w*h).fill(141),time=new Float32Array(w*h).fill(125);
function pressure([a,b,w]){
 let x=(a-.064*b-500)*.563,y=(b-500)*.546;
 return [963.5+cos(.046)*x+sin(.046)*y,712-sin(.046)*x+cos(.046)*y,.327*max(.7,w)]
}
const herm=(a,b,c,d,t)=>b+(c-a)*.5*t+(a-2.5*b+2*c-.5*d)*t*t+(-.5*a+1.5*b-1.5*c+.5*d)*t*t*t;
const smooth=x=>x*x*(3-2*x);
let out=[];
const definite=new Float32Array(w*h).fill(150),cost=new Float32Array(w*h).fill(1e3);
const cv=createCanvas(w,h),g=cv.getContext('2d');
const digits=createCanvas(444*4,64*4),dg=digits.getContext('2d');
dg.scale(4,4);dg.fillStyle='#000';dg.font='500 40.4px "Baskerville", "Times New Roman", serif';
dg.textBaseline='middle';dg.textAlign='center';
Array.from('265798').forEach((value,i)=>dg.fillText(value,37+74*i,32));
fs.writeFileSync('art/punch.png',digits.toBuffer('image/png'));

for(const [i,path] of paths.entries()){
 const pts=[];let length=0;
 g.clearRect(0,0,w,h);g.save();
 g.translate(963.5-x0,712-y0);g.rotate(-.046);g.scale(.563,.546);g.transform(1,0,-.064,1,-500,-500);
 g.fillStyle='#000';
 inkline(g,path,{seed:'早'.charCodeAt(0)*71+i*332+277,weight:1.195,grain:1.6});
 g.restore();
 const mask=g.getImageData(0,0,w,h).data;

 for(let j=1;j<path.length;j++){
  const a=path[max(0,j-2)],b=path[j-1],c=path[j],d=path[min(path.length-1,j+1)];
  const n=ceil(.61*hypot(c[0]-b[0],c[1]-b[1]));
  for(let k=0;k<n;k++){
   const q=pressure(b.map((v,l)=>herm(a[l],v,c[l],d[l],k/n)));
   if(pts.length){let p=pts.at(-1);length+=hypot(p.x-q[0],p.y-q[1])}
   pts.push({x:q[0],y:q[1],r:q[2],l:length});
  }
 }
 const [begin,finish]=windows[i],span=finish-begin;
 for(let [j,p] of pts.entries()){
  let x=p.x-x0,y=p.y-y0;
  let s=p.l/length;
  // The wrist accelerates through a horizontal and settles on a turn.
  const f=.533*s+.467*(.5+Math.asin(2*s-1)/PI);
  const radius=p.r+34;
  const t=begin+f*span;
  out.push([t,p.x,p.y,p.r,i].join(' '));
  for(let b=max(0,floor(y-radius));b<=min(h-1,ceil(y+radius));b++)
   for(let a=max(0,floor(x-radius));a<=min(w-1,ceil(x+radius));a++){
    let d=sqrt((a-x)**2+(b-y)**2)-p.r,z=a+b*w;
    if(d<closest[z])closest[z]=d;
    if(d>28)continue;
    const u=max(-.046,d*.00251)+.00237*pow(max(0,d-1.9),1.452);
    time[z]=min(time[z],t+u+.036);
    if(mask[4*z+3]>41){
     definite[z]=min(definite[z],t+u+.036);
     cost[z]=0;
    }
   }
 }
 console.log(i+1,pts.length,begin.toFixed(3),finish.toFixed(3));
}
// A value may be close to a crossing without having received both strokes.
// Propagate the original footprint to the camera blur, but never advance
// areas where a later stroke has yet to be painted.
function consider(k,l,s){
 if(cost[l]+s<cost[k]){
  cost[k]=cost[l]+s;definite[k]=definite[l]
 }
}
for(let batch=0;batch<2;batch++){
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
  let k=j*w+i;if(!cost[k])continue;
  consider(k,k-1,1);consider(k,k-w,1);consider(k,k-w-1,1.41421);consider(k,k-w+1,1.41421)
 }
 for(let j=h-2;j>0;j--)for(let i=w-2;i>0;i--){
  let k=j*w+i;if(!cost[k])continue;
  consider(k,k+1,1);consider(k,k+w,1);consider(k,k+w-1,1.41421);consider(k,k+w+1,1.41421)
 }
}
const field=new Float32Array(w*h*2);
for(let i=0;i<w*h;i++){field[i*2]=closest[i];field[i*2+1]=cost[i]<38?definite[i]:time[i]}
fs.writeFileSync('art/dawn-time.f32',Buffer.from(field.buffer));
fs.writeFileSync('art/dawn-tip.txt',out.join('\n')+'\n');

