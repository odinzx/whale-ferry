/* A two-plane optical reader for a paper score. Units below the finder
 * are mm. The only two inputs are luminance and the printed positions of
 * the six target rings. All scratch data belongs to this single read. */
import {page,stave,slot,pins,zero,top} from './paperfold.mjs';
import {piece,decode} from './pontoon.mjs';
const {min,max,abs,sqrt,cos,sin,PI,round,ceil,hypot,atan2,floor}=Math;
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>max(a,min(b,v));
const wheel=n=>Array.from({length:n},(_,i)=>[cos(i*2*PI/n),sin(i*2*PI/n)]);
const spokes=wheel(20),stops=wheel(8);
function lamp(image){
 const ow=image.naturalWidth||image.width,oh=image.naturalHeight||image.height;
 if(min(ow,oh)<294||max(ow,oh)<503)throw Error('photo');
 const m=min(1,2120/max(ow,oh),sqrt(3250000/(ow*oh)));
 let w=round(ow*m),h=round(oh*m);
 if(min(w,h)<285)throw Error('crop');
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true,alpha:false});
 g.fillStyle='#fff';g.fillRect(0,0,w,h);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(image,0,0,w,h);
 const data=g.getImageData(0,0,w,h).data,gray=new Uint8Array(w*h);
 c.width=c.height=1;
 const n=w+1,sums=new Uint32Array(n*(h+1));
 for(let y=0;y<h;y++){
  let run=0;
  for(let x=0;x<w;x++){
   let i=x+y*w,p=4*i;
   const v=(data[p]*54+data[p+1]*177+data[p+2]*25+128)>>>8;
   gray[i]=v;run+=v;
   sums[i+y+n+1]=sums[i+y+1]+run
  }
 }
 // A local threshold responds to a shadow on one side of the desk.
 const mask=new Uint8Array(w*h),r=max(9,round(max(w,h)/71));
 for(let y=1;y<h-1;y++){
  const a=max(y-r,0),b=min(y+r+1,h),low=a*n,high=b*n;
  for(let x=1;x<w-1;x++){
   let v=y*w+x,l=max(x-r,0),u=min(x+r+1,w);
   let sum=sums[high+u]+sums[low+l]-sums[high+l]-sums[low+u];
   if((gray[v]+10)*(u-l)*(b-a)<.786*sum)mask[v]=1
  }
 }
 const read=(x,y)=>{
  if(x<0||x>=w-1||y<0||y>=h-1)return 229;
  let a=x|0,b=y|0,p=b*w+a,u=x-a,v=y-b;
  return (1-v)*((1-u)*gray[p]+u*gray[p+1])+v*((1-u)*gray[p+w]+u*gray[p+w+1])
 };
 return {w,h,mask,read}
}
// Fit the central dark disk by its second moment. Rectify the surrounding
// annuli in this local frame before testing the white/black/white sequence.
function irises(eye){
 const {w,h,mask,read}=eye,table=new Int32Array(w*h);
 let candidates=[];
 const big=max(w,h)*.042,small=max(2,max(w,h)*.00265);
 for(let o=w;o<mask.length-w;o++){
  if(!mask[o])continue;
  mask[o]=0;let n=1,x0=o%w,y0=(o/w)|0,x1=x0,y1=y0;
  let sx=0,sy=0,xx=0,yy=0,xy=0;
  table[0]=o;
  for(let j=0;j<n;j++){
   let a=table[j],x=a%w,y=(a/w)|0;
   x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);
   sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y;
   if(mask[a-1]){table[n++]=a-1;mask[a-1]=0}
   if(mask[a+1]){table[n++]=a+1;mask[a+1]=0}
   if(mask[a-w]){table[n++]=a-w;mask[a-w]=0}
   if(mask[a+w]){table[n++]=a+w;mask[a+w]=0}
  }
  const a=x1-x0+1,b=y1-y0+1,density=n/(a*b);
  if(n<7||min(a,b)<small||max(a,b)>big||density<.48||min(a,b)<.375*max(a,b))continue;
  let cx=sx/n,cy=sy/n;
  const A=xx/n-cx*cx+.078,B=xy/n-cx*cy,C=yy/n-cy*cy+.078;
  const D=hypot(A-C,B*2);
  if(D>(A+C)*.813)continue;
  const u=sqrt(2*(A+C+D)),v=sqrt(2*(A+C-D));
  const angle=.5*atan2(2*B,A-C),S=sin(angle),K=cos(angle);
  if(n>28&&PI*u*v>1.19*n)continue;
  const vectors=spokes.map(([dx,dy])=>[u*dx*K-v*dy*S,u*dx*S+v*dy*K]);
  let best=0,gain=1;
  if(read(cx,cy)>157)continue;
  for(let factor of [1,.917,1.084,.842,1.181,.763,1.294]){
   let q=0,hits=0;
   for(let j=0;j<vectors.length;j++){
    let [x,y]=vectors[j];x*=factor;y*=factor;
    const dark=read(cx+x*.525,cy+y*.525);
    const light=read(cx+x*1.412,cy+y*1.412);
    const ring=read(cx+x*2.319,cy+y*2.319);
    const white=read(cx+x*3.197,cy+y*3.197);
    let level=(light+white-dark-ring)*.5;
    let contrast=min(light-dark,light-ring,white-ring);
    if(contrast>24&&level>32)hits++;
    q+=level+contrast*.674;
    if(j===6&&hits<3)break
   }
   q=q/vectors.length;
   if(hits>=14&&q>best){best=q;gain=factor}
  }
  if(best<59)continue;
  // Average opposing outer edges. This is less sensitive to crushed ink
  // than measuring only the little dark dot in the middle.
  let sx2=0,sy2=0,count=0;
  for(let [x,y] of vectors){
   let q=2.23*gain;
   let black=read(cx+x*q,cy+y*q),white=read(cx+x*3.2*gain,cy+y*3.2*gain);
   if(white-black<42)continue;
   let b=3.21*gain;
   for(let i=0;i<7;i++){
    let m=.5*(q+b);
    if(read(cx+x*m,cy+y*m)>(white+black)*.5)b=m;else q=m
   }
   let r=.5*(b+q)-gain*page.R/page.r;
   sx2+=x*r;sy2+=y*r;count++
  }
  if(count>15){cx+=1.82*sx2/count;cy+=1.82*sy2/count}
  candidates.push({x:cx,y:cy,score:best,r:sqrt(u*v)*gain})
 }
 return candidates.sort((a,b)=>b.score-a.score).slice(0,12)
}
// Homography of an axis-aligned rectangle into four measured ring centres.
function through(a,b,c,d,y0,y1){
 const dx=b.x-c.x,dy=b.y-c.y,ex=d.x-c.x,ey=d.y-c.y;
 const lx=a.x-b.x+c.x-d.x,ly=a.y-b.y+c.y-d.y,t=dx*ey-dy*ex;
 if(abs(t)<1)throw Error('geometry');
 const P=(lx*ey-ly*ex)/t,Q=(dx*ly-dy*lx)/t;
 const A=b.x*(1+P)-a.x,B=d.x*(1+Q)-a.x,C=a.x;
 const E=b.y*(1+P)-a.y,F=d.y*(1+Q)-a.y,G=a.y;
 const size=page.w-2*page.rx;
 return (x,y)=>{
  let u=(x-page.rx)/size,v=(y-y0)/(y1-y0),r=1/(1+P*u+Q*v);
  return {x:(A*u+B*v+C)*r,y:(E*u+F*v+G)*r}
 }
}
function view(eye,T){
 return (x,y)=>{let a=T(x,y);return eye.read(a.x,a.y)}
}
function gates(eye,rings){
 let proposals=[];
 if(rings.length<6)return proposals;
 const [topY,mid,end]=page.rows;
 const inLine=(a,b,c,frac)=>{
  const distance=dist(a,c);
  if(distance<.135*max(eye.w,eye.h))return false;
  let f=dist(a,b)/distance;
  return abs(frac-f)<.199&&abs((dist(b,c)/distance)+f-1)<.013
 };
 // The first and last pair form a projective rectangle. Two other rings
 // have to land on its side lines. Their position resolves a half turn.
 const sets=[];
 for(let a of rings)for(let b of rings)for(let c of rings){
  if(a===b||a===c||b===c)continue;
  if(inLine(a,b,c,(mid-topY)/(end-topY)))sets.push([a,b,c])
 }
 for(let [a,e,d] of sets)for(let [b,f,c] of sets){
  if(new Set([a,b,c,d,e,f]).size<6)continue;
  const left=dist(a,d),right=dist(b,c),x=dist(a,b),y=dist(d,c);
  if(max(x,y)>min(x,y)*2.2||max(left,right)>min(left,right)*2.2)continue;
  let ratio=(x+y)/(left+right);
  if(ratio<.324||ratio>1.522)continue;
  const vectors=[a,b,c,d],area=vectors.map((t,i)=>{
   let s=vectors[(i+1)%4],p=vectors[(i+2)%4];
   return (s.x-t.x)*(p.y-s.y)-(s.y-t.y)*(p.x-s.x)
  });
  if(min(...area)*max(...area)<=0||min(...area.map(abs))<eye.w*eye.h*.038)continue;
  let plane=through(a,b,c,d,topY,end);
  let err=dist(e,plane(page.rx,mid))/left+dist(f,plane(page.w-page.rx,mid))/right;
  if(err>.102)continue;
  const cover=through(a,b,f,e,topY,mid),answer=through(e,f,c,d,mid,end);
  let measure=0;
  for(let [i,r] of [a,b,e,f,d,c].entries()){
   let [xx,yy]=pins[i],u=plane(xx+page.r,yy),v=plane(xx,yy+page.r);
   let radius=sqrt(dist(plane(xx,yy),u)*dist(plane(xx,yy),v));
   measure+=abs(Math.log(max(.01,radius/r.r)))
  }
  if(measure>3.14)continue;
  const see=view(eye,cover);
  let fg=0,bg=0,sym=0;
  const areaAt=(u,v)=>see(top.x+top.w*u/piece.w,top.y+top.h*v/piece.h);
  for(let i=0;i<36;i++){
   let x=132+i*80;
   fg+=areaAt(x,497)+areaAt(x,602);
   bg+=areaAt(x,1082)+areaAt(x,1362);
   sym+=areaAt(130+i*13,169+(i%4)*35)-areaAt(3295+i*14,179+(i%4)*43)
  }
  const str=(bg-fg)/72;
  if(str<24||sym/36<10)continue;
  let rank=str+sym/120-err*720-measure*12;
  proposals.push({cover,answer,rank,err,rings:[a,b,e,f,d,c],flipped:area[0]<0})
 }
 return proposals.sort((a,b)=>b.rank-a.rank)
}
function printDate(eye,T){
 const see=view(eye,T),f=top.w/piece.w;
 let cols=[],quality=1;
 for(let i=-1;i<=14;i++){
  const x=top.x+(i===-1?145:i===14?3002:piece.x+i*piece.dx)*f;
  let guard=i<0||i>13,diam=guard?.38:.643;
  const scores=[];
  for(let j=0;j<10;j++){
   const y=top.y+(piece.y+(9-j)*piece.dy)*f;
   let darkest=999;
   for(let [u,v] of [[0,0],...stops]){
    const a=x+.425*u,b=y+.406*v;
    let light=see(a,b)*3;
    for(let [h,k] of stops)light+=see(a+diam*h,b+diam*k);
    darkest=min(darkest,light/11)
   }
   scores.push([darkest,j])
  }
  scores.sort((a,b)=>a[0]-b[0]);
  const white=scores[5][0],sign=scores[0][0],gap=scores[1][0]-sign;
  const trust=min((white-sign)/max(1,white),gap/max(1,white)*1.36);
  if(trust<(guard?.175:.266)||gap<14)throw Error('faint tickets');
  quality=min(quality,trust);cols.push(scores[0][1])
 }
 return {time:decode(cols),quality}
}
function notes(eye,T){
 const see=view(eye,T),mask=zero(),weak=[];
 let score=1;
 for(let i=0;i<14;i++)for(let j=0;j<10;j++){
  let [x,y]=slot(i,j),white=0;
  const radius=stave.r;
  for(let [u,v] of spokes)white+=see(x+radius*1.336*u,y+radius*1.333*v)/spokes.length;
  if(white<47)throw Error('shadow');
  let total=0,strong=0;
  for(let [u,v] of spokes){
   let a=see(x+u*radius*.365,y+v*radius*.365);
   let b=see(x+u*radius*.697,y+v*radius*.697);
   total+=max(0,1-(a*2+b)/(white*3))/spokes.length;
   if(a<white*.637)strong++
  }
  const dark=.753*total+.247*strong/spokes.length;
  if(dark>.266)mask[i]|=1<<j;
  if(dark>.142&&dark<.398)weak.push([i,j]);
  score=min(score,abs(dark-.266))
 }
 if(weak.length>32)throw Error('unsteady');
 return {mask,weak,score}
}
export function readPage(image,report){
 const eye=lamp(image),rings=irises(eye),fits=gates(eye,rings);
 if(report)Object.assign(report,{rings:rings.map(v=>[v.x,v.y,v.r,v.score].map(round)),fit:fits.map(q=>q.rank)});
 if(!fits.length)throw Error(rings.length<6?'anchors':'register');
 let why='time';
 for(let p of fits){
  try{
   let {time,quality}=printDate(eye,p.cover),line=notes(eye,p.answer);
   return {...line,time,quality,flipped:p.flipped}
  }catch(e){why=e.message}
 }
 throw Error(why)
}
