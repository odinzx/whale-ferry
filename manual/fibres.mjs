import {picture,meta,between,ease,lerp} from './table.mjs';
const TAU=Math.PI*2;
export const W=2400,H=1310;
const code='265798',deliver=[.478,1.257,1.741,2.222,2.829,3.562];
export function pitchOf(seq,n){
 if(seq.copper)return Number(code[n])-1;
 const v=seq.rows[n].a.at(-1);
 return Math.min(8,Math.floor(between((1068-v.y)/800)*9))
}
export function release(seq,n){
 return seq.copper?deliver[n]:seq.rows[n].a.at(-1).t
}
export const strokeNames=['竖','横折','横','横','横','竖'];
export const tips=meta.glide.map(row=>row.map(([t,x,y,r])=>({t:t/10000,x:x*.25,y:y*.25,r:r/32})));
export const outline={length:4.56,copper:true,rows:tips.map(a=>({a}))};
export function brushAt(seq,t){
 for(let [j,{a}] of seq.rows.entries())if(t>=a[0].t&&t<=a.at(-1).t){
  let n=0;while(n+1<a.length&&a[n+1].t<t)n++;
  const p=a[n],q=a[n+1]||p,u=between((t-p.t)/(q.t-p.t||1));
  return {x:lerp(p.x,q.x,u),y:lerp(p.y,q.y,u),r:lerp(p.r,q.r,u),index:j}
 }
 return null
}
export const inks=[['松烟','#142f32'],['朱砂','#aa3c27'],['靛青','#284566']];
export function compile(history){
 let end=0,rows=[];
 for(let [i,{ink,points,wait}] of history.entries()){
  if(!points.length)continue;
  const a=[],begin=end+between(wait,.041,.34),n=points.length;
  let origin=points[0].t,prev=origin,travel=0,full=0,down=points[0];
  for(let k=0;k<n;k++){
   const p=points[k],q=k?points[k-1]:p;
   let d=Math.hypot(p.x-q.x,p.y-q.y);
   full+=d;
   if(k)travel+=between((p.t-prev)*.001,.0003,.15);
   let rate=k&&p.t>prev?d/(p.t-prev):0;
   let force=p.r*(p.pen?.93:.76+.306/(1+rate*.7));
   a.push({x:p.x,y:p.y,t:begin+travel,r:k?lerp(a[k-1].r,force,.389):force,d:full});
   prev=p.t
  }
  const tap=.32+.68*ease(full/76);
  for(let [j,p] of a.entries()){
   const edgeA=ease(p.d/31),edgeB=ease((full-p.d)/45);
   p.r*=lerp(.92,(.47+.53*edgeA)*(.27+.73*edgeB),ease(full/83));
   const before=a[j-1],after=a[j+1];
   if(before&&after){
    const c=points[j-1],d=points[j+1];
    p.x=.15*c.x+.7*p.x+.15*d.x;p.y=.15*c.y+.7*p.y+.15*d.y
   }
  }
  end=begin+Math.max(.036,travel);rows.push({a,ink})
 }
 const factor=end?Math.min(1,8.42/end):1;
 for(let {a} of rows)for(let p of a)p.t*=factor;
 return {length:Math.max(1.776,end*factor+.756),rows,copper:false}
}
function blot(g,x,y,r,c){
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
}
function glow(g,x,y,r){
 const fog=g.createRadialGradient(x,y,0,x,y,r);
 fog.addColorStop(0,'#fff7acfa');fog.addColorStop(.148,'#ffc739db');fog.addColorStop(.39,'#ffab25a7');fog.addColorStop(1,'#ffa62300');
 blot(g,x,y,r,fog);blot(g,x,y,r*.196,'#fff5bb')
}
function sun(g,t){
 let x=1285,y=874;
 const k=ease(t/.22);
 g.save();g.translate(x,y);g.scale(.18+.82*k,.18+.82*k);
 let r=52;
 let z=g.createRadialGradient(-16,-24,1,6,6,r+8);
 z.addColorStop(0,'#fff6bf');z.addColorStop(.35,'#ffd36b');z.addColorStop(.8,'#df771b');z.addColorStop(1,'#a84513');
 blot(g,0,0,r+1,'#a6501c');blot(g,0,0,r,z);
 g.lineWidth=5.5;g.lineCap='round';g.strokeStyle='#b2611a';
 for(let j=0;j<12;j++){
  let a=TAU*j/12,sz=j%3?78:85;
  g.beginPath();g.moveTo(62*Math.cos(a),62*Math.sin(a));g.lineTo(sz*Math.cos(a),sz*Math.sin(a));g.stroke()
 }
 g.restore()
}
// A tapered brush made of a wet centre and individual fibres. Stroke order
// is preserved so that dry hairs can cross another colour without erasing it.
function calligraphy(g,row,t,idx){
 const src=row.a;
 if(t<src[0].t)return;
 let n=1;
 while(n<src.length&&src[n].t<=t)n++;
 let pts=src.slice(0,n);
 if(n<src.length){
  const p=src[n-1],q=src[n],u=between((t-p.t)/(q.t-p.t||.01));
  pts.push({x:lerp(p.x,q.x,u),y:lerp(p.y,q.y,u),r:lerp(p.r,q.r,u),d:lerp(p.d,q.d,u)})
 }
 let color=inks[row.ink][1];
 g.save();g.fillStyle=color;g.strokeStyle=color;g.lineCap=g.lineJoin='round';
 for(let i=0;i<pts.length;i++){
  let p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y;
  let mag=Math.hypot(dx,dy)||1,noise=1+.043*Math.sin(p.d*.3)+.023*Math.cos(p.d*1.31);
  p.nx=(-dy/mag-.15)*noise*p.r;p.ny=(dx/mag+.115)*noise*p.r;
 }
 function edge(p,sz,j){
  let jitter=1+.053*Math.sin(p.d*.113+j*7.1+idx);
  g.lineTo(p.x+p.nx*sz*jitter,p.y+p.ny*sz*jitter)
 }
 g.beginPath();
 for(let p of pts)edge(p,.927,0);
 for(let i=pts.length-1;i>=0;i--)edge(pts[i],-.897,1);
 g.closePath();g.fill();
 // A gentle pressure pad repairs the inner crotch of sharp turns.
 for(let [i,p] of pts.entries()){
  if(i){
   const a=pts[i-1];
   g.lineWidth=Math.max(1,1.27*Math.min(p.r,a.r));
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(p.x,p.y);g.stroke();
  }
  blot(g,p.x,p.y,p.r*(i===0?.76:.612),color)
 }
 for(let j=0;j<12;j++){
  let sign=(j%2===0?1:-1),rad=.82+j*.022;
  g.lineWidth=.82+(j%3)*.615;g.globalAlpha=.83-.03*j;
  g.beginPath();for(let p of pts)edge(p,sign*rad,j);
  g.stroke()
 }
 g.restore()
}
export async function letter(){
 let [stock,old,arrival,chop]=await Promise.all(['wash','yesterday','arrival','chop'].map(picture));
 const layer=document.createElement('canvas');layer.width=696;layer.height=665;
 const g=layer.getContext('2d',{willReadFrequently:true});
 g.drawImage(arrival,0,0);let map=g.getImageData(0,0,696,665);
 const pixels=map.data,img=g.createImageData(696,665),rgba=img.data;
 let active=[];
 for(let k=0;k<pixels.length;k+=4){
  if(pixels[k+1]===0)continue;
  active.push(k);rgba[k]=27;rgba[k+1]=49;rgba[k+2]=51
 }
 const list=Uint32Array.from(active);
 function original(ctx,t){
  let mark=t*70;
  for(let j=0;j<list.length;j++){
   let k=list[j];rgba[k+3]=pixels[k+1]*between((mark-pixels[k]+1)*.47)
  }
  g.putImageData(img,0,0);
  ctx.drawImage(old,108,253);
  ctx.drawImage(layer,608,400);
  sun(ctx,t+.06)
 }
 function paint(ctx,seq,t,writing=false){
  const {width,height}=ctx.canvas;
  ctx.save();ctx.scale(width/W,height/H);
  ctx.drawImage(stock,0,0,W,H);
  if(seq.copper)original(ctx,t);
  else{
   ctx.save();ctx.beginPath();
   ctx.moveTo(80,266);ctx.lineTo(1600,266);ctx.lineTo(1600,526);ctx.lineTo(1778,526);ctx.lineTo(1778,1070);ctx.lineTo(80,1070);ctx.closePath();ctx.clip();
   for(let i=0;i<seq.rows.length;i++)calligraphy(ctx,seq.rows[i],t,i);
   ctx.restore()
  }
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 41px Baskerville,"Times New Roman",serif';ctx.fillStyle='#a13d25';
  for(let j=0;j<Math.min(6,seq.rows.length);j++){
   const k=release(seq,j);
   ctx.globalAlpha=writing?1:ease((t-k+.04)*8.7);
   ctx.fillText(String(pitchOf(seq,j)+1),171+74*j,1137)
  }
  ctx.restore();
  const stamp=seq.copper?3.865:seq.length-.48;
  if(t>stamp&&!writing){
   let z=ease((t-stamp)/.127);
   ctx.save();ctx.globalAlpha=z;
   const w=(seq.copper?156:98)*(1.42-.42*z);
   ctx.drawImage(chop,(seq.copper?1560:1703)-w*.5,(seq.copper?904:1000)-w*.59,w,w*232/193);ctx.restore()
  }
  if(!writing){
   let s=brushAt(seq,t);
   if(s)glow(ctx,s.x,s.y,27+s.r*1.39)
  }
  ctx.restore()
 }
 return {paint}
}
