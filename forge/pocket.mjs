/* A tiny machine shop for the browser. Each piece of stock comes from
 * our own USD export with 96 brass pins. They are either raised (.81)
 * or 0.249 units below their strike position, inside the .651 cylinder.
 * Recompute the 721 sets of tongue rotations instead of playing one loop
 * under a different inscription. No general-purpose USD writer required.
 */
import {pluckBend} from './links.mjs';
const {sin,cos,PI}=Math,T=PI*2;
const text=new TextEncoder();
const insist=test=>{if(!test)throw Error('Unexpected stock')};
const table=Uint32Array.from({length:256},(_,i)=>{
 for(let k=0;k<8;k++)i=i&1?(i>>>1)^0xedb88320:i>>>1;return i>>>0
});
function crc(a){
 let m=0xffffffff;
 for(let i=0;i<a.length;i++)m=table[(m^a[i])&255]^(m>>>8);
 return (~m)>>>0
}
function sheet(length){
 let a=new Uint8Array(length),v=new DataView(a.buffer);
 function add(...fields){
  let i=0;
  for(let [size,number] of fields){
   if(size===4)v.setUint32(i,number,true);
   if(size===2)v.setUint16(i,number,true);
   i+=size
  }
  insist(i===length);return a
 }
 return add
}
// USDZ uses uncompressed files. The extra record pads the base address
// of each separate member, not the start of its local header, to 64 bytes.
function bind(files){
 let at=0,count=0,size=0;
 const out=[],dir=[];
 for(let [name,src] of files){
  let n=text.encode(name),len=src.length;
  let extra=new Uint8Array(4+(64-((at+30+n.length+4)%64))%64);
  extra.set([0x86,0x19,extra.length-4,0]);
  const stamp=((2026-1980)<<9)+(12<<5)+15;
  let fields=[[2,20],[2,0],[2,0],[2,0],[2,stamp],[4,crc(src)],[4,len],[4,len],[2,n.length],[2,extra.length]];
  const header=sheet(30)([4,0x04034b50],...fields);
  const entry=sheet(46)([4,0x02014b50],[2,20],...fields,[2,0],[2,0],[2,0],[4,0],[4,at]);
  out.push(header,n,extra,src);
  dir.push(entry,n,extra);size+=entry.length+n.length+extra.length;
  at+=header.length+n.length+extra.length;insist(at%64===0);at+=len;count++
 }
 const end=sheet(22)([4,0x06054b50],[2,0],[2,0],[2,count],[2,count],[4,size],[4,at],[2,0]);
 return new Blob([...out,...dir,end],{type:'model/vnd.usdz+zip'})
}
function setScore(plate,plan,notes){
 const v=new DataView(plate.buffer,plate.byteOffset,plate.byteLength);
 insist(plate.length===plan.length&&plan.pins.length===2&&plan.reeds.length===721);
 insist(notes.length===16&&Array.from(notes).every(n=>Number.isInteger(n)&&n>=0&&n<=63));
 for(let [base,stride] of plan.pins){
  for(let i=0;i<16;i++){
   const a=T*i/16,y=-.249*cos(a)*plan.scale,z=.249*sin(a)*plan.scale;
   for(let k=0;k<6;k++){
    if(notes[i]&(1<<k))continue;
    const start=base+12*(6*i+k)*stride;
    for(let j=0;j<stride;j++){
     const p=start+j*12;
     v.setFloat32(p+4,v.getFloat32(p+4,true)+y,true);
     v.setFloat32(p+8,v.getFloat32(p+8,true)+z,true)
    }
   }
  }
 }
 for(let f=0;f<721;f++){
  let at=plan.reeds[f];
  for(let k=0;k<6;k++,at+=16){
   let roll=-.5*pluckBend(T*2*(f%360)/720,k,notes);
   v.setFloat32(at,sin(roll),true);
   v.setFloat32(at+12,cos(roll),true)
  }
 }
}
export async function wind(stock,score,image){
 const v=new DataView(stock.buffer,stock.byteOffset,stock.length);
 insist(v.getUint32(0,false)===0x57303633);
 let at=8+v.getUint32(4,true);
 const plan=JSON.parse(new TextDecoder().decode(stock.subarray(8,at)));
 insist(plan.edition===1&&plan.compressed>0);
 const take=n=>stock.subarray(at,at+=n);
 const zip=take(plan.compressed);
 const stream=new Blob([zip]).stream().pipeThrough(new DecompressionStream('deflate'));
 const master=new Uint8Array(await new Response(stream).arrayBuffer());
 const names=['Pigments.png','Nautical.png','Reeds.png','Seal.png'];
 setScore(master,plan,score);
 const files=[['Cradle.usdc',master]];
 for(let [i,[name,n]] of plan.tiles.entries()){
  insist(name===names[i]);
  files.push([name,take(n)]);
  if(i===1)files.push(['Postmark.png',image])
 }
 insist(at===stock.length&&files.length===6);
 insist(image.length>=1024&&image[0]===137&&image[1]===80&&image[2]===78);
 return bind(files)
}
export function readStock(node){
 const data=node.textContent.trim();
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data);
 // Keep temporary strings small on browsers without the direct codec.
 let a=new Uint8Array(Math.floor(data.length*3/4)),n=0;
 for(let j=0;j<data.length;j+=65536){
  const str=atob(data.slice(j,j+65536));
  for(let i=0;i<str.length;i++)a[n++]=str.charCodeAt(i)
 }
 return a.subarray(0,n)
}

