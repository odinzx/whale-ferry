// A contact print for machines with no 3D driver. Rather than bolting a
// rectangle over a still, intersect each ray with the original slanted paper.
// Keep the real edge, stamp, shadows and speculars in the photograph.
import {PI,TAU,V,toV,Y,min,max,mix,sm,cl,abs,sin,cos,hypot} from '../engine/loom.mjs';
import {canvas} from './cards.mjs';
import {wordArray} from './glyphs.mjs';
import {paperCamera} from './helm.mjs';
function sample(im,w,h){
 const g=canvas(w,h).getContext('2d',{willReadFrequently:true});
 g.drawImage(im,0,0,w,h);
 return g.getImageData(0,0,w,h);
}
const beats=[.478,1.257,1.741,2.222,2.829,3.562];
function writing(x,y,mask){
 if(hypot(x-1285,y-874)<97)return -.118;
 if(abs(x-1560)<94&&abs(y-904)<107)return 3.864;
 if(abs(y-1134)<24&&x>139&&x<576){
  const j=Math.floor((x-134)/74);
  if(abs(x-171-74*j)<18.7)return beats[j]
 }
 if(x<608||x>=1304||y<400||y>=1065)return -50;
 const i=4*((Math.floor(y)-400)*696+Math.floor(x)-608);
 if(mask[i+1]>45)return mask[i]/64;
 return -50
}
export class Print{
 constructor(im,card,paper,mask,post){
  const w=im.naturalWidth,h=im.naturalHeight,cam=paperCamera(w/h);
  const p=toV(cam.p),f=toV(cam.a).sub(p).normalize(),r=f.clone().cross(Y).normalize(),u=r.clone().cross(f).normalize();
  const right=r.clone().multiplyScalar(cos(cam.roll)).addScaledVector(u,sin(cam.roll));
  const up=u.clone().multiplyScalar(cos(cam.roll)).addScaledVector(r,-sin(cam.roll));
  this.post=post;this.plane=canvas(w,h);this.g=this.plane.getContext('2d');
  const image=this.image=sample(im,w,h),d=image.data;
  const white=sample(paper,1200,655).data,ink=sample(mask,696,665).data;
  const printed=post?sample(card,1200,655).data:null;
  const ax=cos(.124),az=sin(.124),k=36/(w*cam.lens),x0=(.5+cam.offsetX)*w-.5,y0=(.5+cam.offsetY)*h-.5;
  const tone=[.862,.88,.78],lift=[32,24,16],data=[];
  for(let y=Math.floor(.209*h);y<h*.777;y++){
   const b=(y0-y)*k,X=f.x+up.x*b,Y=f.y+up.y*b,Z=f.z+up.z*b;
   for(let x=Math.floor(.287*w);x<.923*w;x++){
    const a=(x-x0)*k,l=(-7.534-p.y)/(Y+right.y*a);
    const dx=p.x+2.16+(X+right.x*a)*l,dz=p.z-19.217+(Z+right.z*a)*l;
    const s=(dx*ax+dz*az)*(2400/17.08)+1200,t=(dz*ax-dx*az)*(1310/9.322)+655;
    if(s<92||s>1661||t<240||t>=1160)continue;
    const j=(Math.floor(s*.5)+1200*Math.floor(t*.5))*4,i=(y*w+x)*4;
    if(printed&&s<1577&&t<443){
     const blend=sm(103,135,s)*sm(1565,1526,s)*sm(247,267,t)*sm(436,415,t);
     if(blend)for(let c=0;c<3;c++)d[i+c]=mix(d[i+c],lift[c]+tone[c]*printed[j+c],blend);
    }
    const q=writing(s,t,ink);
    if(q< -1)continue;
    data.push(i,q);
    for(let c=0;c<3;c++)data.push(lift[c]+tone[c]*white[j+c],d[i+c]);
   }
  }
  this.seq=new Float32Array(data);
 }
 develop(pen){
  const v=this.seq,d=this.image.data;
  for(let j=0;j<v.length;j+=8){
   const i=v[j],delay=pen-v[j+1],opacity=sm(-.063,.063,delay);
   for(let c=0;c<3;c++)d[i+c]=mix(v[j+2+c*2],v[j+3+c*2],opacity)
  }
  this.g.putImageData(this.image,0,0);
  return this.plane
 }
}
// Identical samples to the 3D edition. Precompute the ink and the ink trails,
// then each frame is a few thousand 2D points, independent of the GPU.
export class Motes{
 constructor(word,portrait,hand){
  this.word=word;this.portrait=portrait;
  const {xyz,random,velocity,pigment,width,height,lines}=wordArray(word||'早。',portrait,!word&&hand);
  this.aspect=width/height;this.lines=lines;this.a=[];
  const stride=max(1,xyz.length/3/(portrait?6700:8630));
  for(let j=0;j<xyz.length/3;j+=stride){
   let n=Math.floor(j),i=n*3,p=n*4;
   const x=xyz[i],y=-xyz[i+1],a=random[p],b=random[p+1],c=random[p+2],d=random[p+3];
   const plain=min(pigment[i],pigment[i+1],pigment[i+2])>238;
   const col=plain?(xyz[i+2]<.126?'#c4f1ff':b>.64?'#fff5dc':c>.81?'#ffbd62':'#ffe6ac'):'rgb('+pigment.slice(i,i+3).join(',')+')';
   this.a.push({x,y,start:.296+.622*(x+.5)+b*.629,end:4.633+.559*d+.211*x,
    dx:velocity[i+1]*.117,dy:-.125-.095*velocity[i],ex:velocity[i+2]*.112,ey:velocity[i]*.07,
    col,size:mix(.75,2.32,c)*(a<.046?2.31:1),glow:.452+.513*b,phase:TAU*d,weak:a<.046?.33:1});
  }
 }
 put(g,t,W,H,rect,calm){
  const {x,y,w,h}=rect,tall=this.portrait;
  const wx=x+w*.367,wy=y+h*.596,tx=x+w*.491,ty=y+h*.487;
  const bw=min(W*(tall?.829:.747),H*(this.word?.106*this.lines:.189)*this.aspect);
  let u=.5*W,v=tall?min(H*.29,ty-H*.141):min(H*.221,ty-H*.172);
  const bh=bw/this.aspect;
  v=max(bh*.5+H*.063,v);
  const mag=cl(min(W/1213,H/727),tall?.745:.621,2.68),dz=.00116*H;
  const alpha=sm(.611,1.71,t)*sm(6.421,5.03,t);
  g.save();g.globalCompositeOperation='lighter';
  for(const m of this.a){
   if(!calm&&(t<=m.start||t>=m.end+1.058))continue;
   const come=calm?1:sm(0,1.899,t-m.start),go=calm?0:sm(0,1.055,t-m.end),arc=sin(PI*come),fan=sin(PI*go);
   const ll=calm?0:t,ph=m.phase;
   const a=mix(mix(wx,u+m.x*bw,come)+(m.dx+.031*sin(ll*3.261+ph))*W*arc,tx,go)+fan*(m.ex+.075*cos(ph+ll*4))*W;
   const b=mix(mix(wy,v+m.y*bh,come)+m.dy*H*arc,ty,go)+fan*H*(m.ey+.019*sin(ll*3.19+ph));
   const e=calm?alpha:sm(.033,.473,t-m.start)*sm(1,.36,go),d=m.size*mag;
   const X=a-d*.5+dz*sin(ph+ll*1.476),Y=b-d*.5+dz*cos(ph+ll*1.262);
   g.globalAlpha=cl(e*m.weak*m.glow*(.719+.273*sin(ll*3.42+ph)));g.fillStyle=m.col;
   g.fillRect(X,Y,d,d)
  }
  g.restore()
 }
}
