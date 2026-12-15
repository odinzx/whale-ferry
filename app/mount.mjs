// Pull the colours out of a very thin strip at the edge of the photograph.
// Darken them over the margin. A feathered print avoids visible letterboxing.
import {min,max,cl} from '../engine/loom.mjs';
import {canvas} from './cards.mjs';
const axes=(pos,len,full)=>[[.003,.047,-47,pos+47],[0,1,pos,len],[.95,.047,pos+len,full+47-pos-len]];
export function backing(im,W,H,{x,y,w,h}){
 const a=canvas(Math.ceil(W*.447),Math.ceil(H*.447));
 const g=a.getContext('2d'),fade=(u,v,i,j,left,right)=>{
  const l=g.createLinearGradient(u,v,i,j);
  if(left&&right&&left>=right)return;
  l.addColorStop(0,left?'#051320db':'#05132000');
  if(left)l.addColorStop(left,'#05132000');
  if(right)l.addColorStop(right,'#05132000');
  l.addColorStop(1,right?'#051320d4':'#05132000');
  g.fillStyle=l;g.fillRect(0,0,W,H);
 };
 g.scale(a.width/W,a.height/H);
 // Blur the whole nine-patch at once so neighbouring pieces meet.
 let tmp=canvas(a.width+48,a.height+48),ctx=tmp.getContext('2d');
 ctx.translate(24,24);ctx.scale(a.width/W,a.height/H);
 for(const [u,d,x0,w0] of axes(x,w,W))for(const [v,e,y0,h0] of axes(y,h,H)){
  if(w0<=0||h0<=0)continue;
  ctx.drawImage(im,u*im.width,v*im.height,d*im.width,e*im.height,x0,y0,w0+2,h0+2);
 }
 g.save();g.filter='blur(7px)';g.drawImage(tmp,-24*W/a.width,-24*H/a.height,tmp.width*W/a.width,tmp.height*H/a.height);g.restore();
 if(h<H)fade(0,0,0,H,y>1?cl((y+.03*h)/H):0,y+h<H-1?cl((y+h*.983)/H):0);
 if(w<W)fade(0,0,W,0,x>1?cl((x+.05*w)/W):0,x+w<W-1?cl((x+w*.95)/W):0);
 return a;
}
export function lay(g,plate,W,H,{x,y,w,h},tmp){
 const a=tmp.getContext('2d');
 a.clearRect(0,0,tmp.width,tmp.height);
 a.save();
 a.scale(tmp.width/W,tmp.height/H);
 a.drawImage(plate,x,y,w,h);
 a.globalCompositeOperation='destination-in';
 function v(x1,y1,x2,y2){
  const p=a.createLinearGradient(x1,y1,x2,y2);
  p.addColorStop(0,'#0000');p.addColorStop(.34,'#0004');p.addColorStop(.71,'#000c');p.addColorStop(1,'#000');
  a.fillStyle=p;a.fillRect(0,0,W,H)
 }
 if(y>.5)v(0,y,0,y+.163*h);
 if(x>.5)v(x,0,x+.104*w,0);
 if(y+h<H-.5)v(0,y+h,0,y+h*.883);
 if(x+w<W-.5)v(x+w,0,x+w*.943,0);
 a.restore();
 g.drawImage(tmp,0,0,W,H)
}
