export const $=id=>document.getElementById(id);
export const meta=JSON.parse($('colophon').textContent);
export const icon=(id)=>`<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
export const tag=n=>String(n).padStart(2,'0');
export const fixTime=k=>tag(Math.floor(k/60))+' : '+tag(Math.floor(k%60));
export const between=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>between(t)**2*(3-2*between(t));
export const quiet=matchMedia('(prefers-reduced-motion:reduce)');
export const roman=['I','II','III','IV','V','VI','VII'];
export const heading=(index,label,words)=>`<div class="heading"><div class="folio-id"><em>${roman[index]}</em><s></s><span>${label}</span></div><h1 id="heading-${index}" tabindex="-1">${words}</h1></div>`;
const library=new Map(),urls=new Map();
export function raw(key){
 if(library.has(key))return library.get(key);
 const el=$('asset-'+key);if(!el)throw Error('Missing artwork '+key);
 const stamp=el.textContent;
 let bytes;
 if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(stamp);
 else{
  const s=atob(stamp);bytes=new Uint8Array(s.length);
  for(let k=0;k<s.length;k++)bytes[k]=s.charCodeAt(k)
 }
 const blob=new Blob([bytes],{type:el.dataset.kind});
 library.set(key,blob);el.remove();return blob
}
export function asset(key){
 if(urls.has(key))return urls.get(key);
 let file;
 if(key.startsWith('fold')){
  const [start,len]=meta.book.sheets[Number(key.slice(4))];
  file=raw('filmstrip').slice(start,start+len,'image/jpeg');
 }else file=raw(key);
 const url=URL.createObjectURL(file);urls.set(key,url);return url;
}
export function picture(key){
 const im=new Image();
 im.src=asset(key);
 return im.decode().then(()=>im);
}
export function borrow(blob,filename){
 let url=typeof blob==='string'?blob:URL.createObjectURL(blob);
 const a=document.createElement('a');a.download=filename;a.href=url;document.body.append(a);
 a.click();a.remove();
 if(typeof blob!=='string')setTimeout(()=>URL.revokeObjectURL(url),60000)
}
let notice;
export function hint(t,d=3000){
 const el=$('alert');el.hidden=false;el.textContent=t;clearTimeout(notice);
 notice=setTimeout(()=>{el.hidden=true},d);
}
let ear;
export function audio(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return null;
 try{
  if(!ear)ear=new AC({latencyHint:'interactive'});
  if(ear.state==='suspended')ear.resume().catch(()=>{});
  return ear;
 }catch(e){return null}
}
export function bodyStart(id){return document.body.dataset.page===String(id)&&!document.hidden&&!$('catalog').open}
export function hold(el,change,complete){
 let pointer=null,last;
 const value=e=>{let q=el.getBoundingClientRect();return between((e.clientX-q.left)/q.width)};
 el.addEventListener('pointerdown',e=>{
  if(pointer!=null||e.button!==0)return;
  pointer=e.pointerId;el.setPointerCapture(pointer);last=value(e);change(last,e,'start');
 });
 el.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer)return;
  change(last=value(e),e,'scrub')
 });
 function finish(e){
  if(e.pointerId!==pointer)return;pointer=null;complete?.(last,e)
 }
 for(let k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,finish)
}

