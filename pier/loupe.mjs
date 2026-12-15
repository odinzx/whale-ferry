/* A contact-print loupe. Source pixels are sampled at the current viewport
 * scale. No need for a full-size clone or a temporary file on disk. */
import {glyph} from '../app/etch.mjs';
const {min,max,hypot,round,exp}=Math;
const clamp=(x,l,h)=>min(h,max(l,x));
const $=k=>document.getElementById(k);
const icon=k=>'<i>'+glyph(k)+'</i>';
export function magnifier(){
 let d=document.createElement('dialog');d.id='glass-eye';
 d.setAttribute('aria-label','放大镜');
 d.innerHTML=`
   <div class="loupe-strip">
    <button id="lo-fold" autofocus>${icon('left')}<span>合上</span></button>
    <b id="lo-info"></b><span id="lo-tip">拖动查看　·　双击放大</span>
    <button id="lo-less" aria-label="缩小">−</button>
    <button id="lo-fit" title="看全图" aria-label="重置放大镜"></button>
    <button id="lo-more" aria-label="放大">＋</button>
   </div>
   <div id="see-copy"><canvas tabindex="0" role="img" aria-label="移动放大区域" id="inspect-copy"></canvas></div>`;
 document.body.append(d);
 let img=null,w=0,h=0,pw=0,ph=0,x=0,y=0,z=1,f=1,raf=0,dirty=false;
 const points=new Map,display=$('inspect-copy'),g=display.getContext('2d',{alpha:false});
 function draw(){
  if(!d.open||!img)return;
  let r=display.getBoundingClientRect();
  let a=r.width,b=r.height,dpr=min(devicePixelRatio||1,2.5,Math.sqrt(6800000/max(1,a*b)));
  if(a!==w||b!==h){
   x*=a/max(w,1);y*=b/max(h,1);
   w=a;h=b;display.width=round(a*dpr);display.height=round(b*dpr)
  }
  f=min(.971*w/pw,.94*h/ph)*z;
  let rx=max(0,(f*pw-w)/2+14),ry=max(0,(f*ph-h)/2+14);
  x=clamp(x,-rx,rx);y=clamp(y,-ry,ry);
  g.setTransform(display.width/max(1,w),0,0,display.height/max(1,h),0,0);
  g.fillStyle='#080f14';g.fillRect(0,0,w,h);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(img,w*.5+x-f*pw*.5,h*.5+y-f*ph*.5,f*pw,f*ph);
  $('lo-fit').textContent=round(100*z)+'%';$('lo-less').disabled=z<=1.0001;$('lo-more').disabled=z>=7.991
 }
 function invalidate(){
  if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})
 }
 function zoom(m,a=0,b=0){
  const to=clamp(z*m,1,8),rel=to/z;
  x=(x-a)*rel+a;y=(y-b)*rel+b;z=to;invalidate()
 }
 function fit(){x=y=0;z=1;invalidate()}
 function pos(e){let r=display.getBoundingClientRect();return [e.clientX-r.left-w/2,e.clientY-r.top-h/2]}
 function close(){if(!d.open)return;d.close();points.clear();img=null;display.width=16;display.height=16;w=h=0}
 d.addEventListener('cancel',e=>{e.preventDefault();close()});
 $('lo-fold').onclick=close;$('lo-less').onclick=()=>zoom(1/1.46);$('lo-more').onclick=()=>zoom(1.46);$('lo-fit').onclick=fit;
 display.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();display.setPointerCapture(e.pointerId);display.focus({preventScroll:true});
  points.set(e.pointerId,pos(e))
 };
 display.onpointermove=e=>{
  let id=e.pointerId;if(!points.has(id))return;
  const [u,v]=points.get(id),[a,b]=pos(e);points.set(id,[a,b]);
  if(points.size===2){
   let [i,j]=Array.from(points.entries()).find(([k])=>k!==id)[1];
   zoom(max(3,hypot(i-a,j-b))/max(3,hypot(i-u,j-v)),i,j)
  }else if(points.size===1){x+=a-u;y+=b-v;invalidate()}
 };
 display.onpointercancel=display.onlostpointercapture=display.onpointerup=e=>points.delete(e.pointerId);
 display.ondblclick=e=>{if(z>=2.5)fit();else zoom(3,...pos(e))};
 display.addEventListener('wheel',e=>{
  e.preventDefault();zoom(exp(clamp(-e.deltaY*(e.ctrlKey?.0102:.00221),-.438,.438)),...pos(e))
 },{passive:false});
 d.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='+'||e.key==='=')zoom(1.33);
  else if(e.key==='-')zoom(1/1.33);
  else if(e.key==='0')fit();
  else if(e.key==='ArrowLeft')x+=w*.11;
  else if(e.key==='ArrowRight')x-=w*.11;
  else if(e.key==='ArrowUp')y+=h*.11;
  else if(e.key==='ArrowDown')y-=h*.11;
  else return;
  e.preventDefault();e.stopPropagation();invalidate()
 };
 new ResizeObserver(invalidate).observe(display);
 return {close,show(image,title,scale=1){
  if(!image||d.open)return;
  pw=image.naturalWidth||image.width;ph=image.naturalHeight||image.height;
  if(!pw||!ph)return;
  img=image;x=y=0;z=scale;$('lo-info').textContent=title;
  d.showModal();draw()
 }}
}
