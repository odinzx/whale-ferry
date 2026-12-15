// The edition travels in a single file. Nothing depends on the parent folder or name.
(function(){
'use strict';
const $=id=>document.getElementById(id),addresses=new Map(),items=new Map();
const stills=['Whale-Poster.jpg','Whale-Wallpaper.jpg'],book='Whale-Book.html',film='Whale-Film.mp4',toy='Whale.usdz';
let camera,casePromise,dock,frame,bookURL,panels,last,detail;
function bins(el) {
 const s=el.textContent;
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);
 const b=new Uint8Array((s.length/4|0)*3);
 let n=0;
 for(let offset=0;offset<s.length;offset+=65536){
  const piece=atob(s.slice(offset,offset+65536));
  for(let j=0;j<piece.length;j++)b[n++]=piece.charCodeAt(j)
 }
 return b.subarray(0,n)
}
function pickup(name,mime){
 if(items.has(name))return items.get(name);
 let parts=[],nodes=document.querySelectorAll('script[data-bundle="'+name+'"]');
 if(!nodes.length)throw Error('缺少藏品');
 for(const node of nodes){parts.push(bins(node));node.remove()}
 const item=new Blob(parts,{type:mime});
 items.set(name,item);
 return item
}
function address(name,blob){
 if(!addresses.has(name))addresses.set(name,URL.createObjectURL(blob));
 return addresses.get(name)
}
function filmFile(){return pickup(film,'video/mp4')}
function filmURL(){return address(film,filmFile())}
async function unpack(data){
 return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
}
function word(bytes,index=0){return new DataView(bytes.buffer,bytes.byteOffset+index,4).getUint32(0,true)}
async function makeCase(){
 const master=bins($('negatives'));
 const start=8+word(master,4);
 const plan=JSON.parse(new TextDecoder().decode(master.subarray(8,start)));
 const end=start+plan.compressed;
 const [upper,delta]=await Promise.all([unpack(master.subarray(start,end)),unpack(bins($('brass-join')))]);
 const src=new Uint8Array(upper.length+master.length-end);
 src.set(upper);src.set(master.subarray(end),upper.length);
 const dst=new Uint8Array(word(delta));
 let pos=4,n=0;
 while(pos<delta.length){
  const a=word(delta,pos),len=word(delta,pos+4);pos+=8;
  if(a===0xffffffff){dst.set(delta.subarray(pos,pos+len),n);pos+=len}
  else dst.set(src.subarray(a,a+len),n);
  n+=len
 }
 if(n!==dst.length||n!==25467820||pos!==delta.length)throw Error('模型不完整');
 const file=new Blob([dst],{type:'model/vnd.usdz+zip'});items.set(toy,file);
 return address(toy,file)
}
function save(url,name){
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
}
function slices(){
 if(!items.has(book)){
  const parts=[$('book-front').textContent,$('book-spine').textContent,$('book-end').textContent].map(s=>JSON.parse(s));
  const prefix=new Blob([parts[0],camera(),parts[1]],{type:'text/html;charset=utf-8'});
  const original=new Blob([prefix,parts[2]],{type:'text/html;charset=utf-8'});
  items.set(book,original);
  const extra=JSON.parse($('bound-script').textContent);
  const divide=parts[0].lastIndexOf('<script ');
  const begin=extra.indexOf('<script>')+8,end=extra.lastIndexOf('</script>');
  if(divide<0||begin<8||end<begin)throw Error('装订错误');
  // Keep the frame attribute small. Only the trusted template and script
  // live there. All 104 original illustrations/sound files are inert data.
  panels=new Blob([parts[0].slice(divide),camera(),parts[1]],{type:'text/html;charset=utf-8'});
  bookURL=parts[0].slice(0,divide)+'<script>(()=>{const pipe=new MessageChannel();pipe.port1.onmessage=async({data})=>{pipe.port1.close();document.body.insertAdjacentHTML("beforeend",await data.text());'+extra.slice(begin,end)+'\n};parent.postMessage("whale-book-ready","*",[pipe.port2])})();</script></body></html>';
  for(const q of ['book-front','book-spine','book-end','bound-script'])$(q).remove()
 }
 return address(book,items.get(book))
}
function library(){
 if(dock?.open)return;
 slices();
 last=document.activeElement;
 const d=dock=document.createElement('dialog');
 d.id='bound-library';d.setAttribute('aria-label','造鲸手册');
 const f=frame=document.createElement('iframe');f.title='造鲸手册 · 七张图版';f.allowFullscreen=true;
 f.addEventListener('load',()=>{if(d.open)f.focus()});
 d.append(f);
 d.addEventListener('close',()=>{
  if(dock===d){dock=null;frame=null;last?.focus({preventScroll:true})}
  d.remove()
 },{once:true});
 document.body.append(d);d.showModal();
 f.srcdoc=bookURL
}
window.addEventListener('message',e=>{
 if(!dock?.open||!frame||e.source!==frame.contentWindow)return;
 if(e.data==='whale-book-exit')dock.close();
 if(e.data==='whale-book-ready'&&e.ports.length===1){const port=e.ports[0];port.postMessage(panels);port.close()}
 if(e.data==='whale-book-film'&&e.ports.length===1){
  const port=e.ports[0];port.postMessage(filmFile());port.close()
 }
});
function begin(data){
 camera=()=>{
  const t={...data.textures};
  for(const k of ['jove','ether','cassini'])delete t[k];
  return JSON.stringify({textures:t,cast:data.cast,ambient:data.ambient})
 };
 const entry=document.querySelector('.leaf-visit');
 entry.removeAttribute('target');entry.href='#manual';
 entry.addEventListener('click',e=>{e.preventDefault();library()});
 detail=$('portable-note');
 detail.addEventListener('click',e=>{
  const link=e.target.closest('button');if(!link)return;
  const name=link.dataset.save;
  if(name===book)save(slices(),book);
  if(stills.includes(name))save(address(name,pickup(name,'image/jpeg')),name)
 });
 for(const a of [$('item-sample'),$('object-link')]){
  a.addEventListener('click',async e=>{
   const k=a.dataset.stowed;
   if(k===book){e.preventDefault();library();return}
   if(k===toy&&!addresses.has(toy)){
    e.preventDefault();
    const old=detail.textContent;
    detail.textContent='正在装配八音匣…';
    try{
     casePromise=casePromise||makeCase();const url=await casePromise;
     if($('object-link').dataset.stowed===toy){detail.textContent=old;save(url,toy);for(let key of ['item-sample','object-link'])$(key).href=url}
    }catch{
     casePromise=null;
     if($('object-link').dataset.stowed===toy)detail.textContent='请用新版电脑 Chrome 打开这份文件。'
    }
   }
  })
 }
}
function shelf(file){
 const more=name=>{const b=document.createElement('button');b.type='button';b.dataset.save=file;b.textContent=name;return b};
 const photo=stills.includes(file),reading=file===book;
 let url;
 if(photo)url=address(file,pickup(file,'image/jpeg'));
 else if(reading)url='#manual';
 else if(file===toy)url=addresses.get(toy)||'#model';
 else if(file===film)url=filmURL();
 else throw Error('未装入的藏品');
 for(let id of ['object-link','item-sample']){
  const a=$(id);a.dataset.stowed=file;a.href=url;
  if(reading)a.removeAttribute('target')
 }
 const label=$('object-link').querySelector('span');
 if(reading){
  label.textContent='翻开手册';
  detail.replaceChildren(more('另存独立手册'),'　·　七章均可离线阅读')
 }else if(photo)detail.replaceChildren(more('保存原图'),'　·　JPEG');
 else if(file===film){
  label.textContent='保存电影';
  detail.textContent='MP4　·　2048 × 928　·　立体声'
 }else{
  label.textContent='保存八音匣';
  detail.textContent='USDZ　·　无需联网'
 }
}
window.FerryParcel=Object.freeze({begin,filmURL,shelf});
})();
