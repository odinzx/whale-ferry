/*
 * Fit a new score to this edition. Read the front index only. Keep each
 * AVC access unit as a File slice; leave the B pictures, SPS, transfer curve
 * and decode order intact. A 2304-frame shot is never decoded into memory.
 */
import {assemble,encodeSound,soundConfig,timingFor} from '../app/negative.mjs';
export const length=96,clock=timingFor(length);
const must=b=>{if(!b)throw Error('Need the original 96-second 24 fps Whale release')};
export async function unspool(file){
 must(file.size>500000&&file.size<0x70000000);
 const stock=await file.slice(0,256*1024).arrayBuffer();
 const scan=new DataView(stock),u=p=>scan.getUint32(p),tag=p=>String.fromCharCode(...new Uint8Array(stock,p,4));
 const root=[0,file.size];
 function find(unit,key,skip=0){
  let i=unit[0]+skip;
  while(i+8<=unit[1]&&i+8<=stock.byteLength){
   const n=u(i);
   must(n>=8&&i+n<=unit[1]);
   if(tag(i+4)===key){
    must(key==='mdat'||i+n<=stock.byteLength);
    return [i+8,i+n]
   }
   i+=n
  }
  must(false)
 }
 const base=find(root,'moov'),mdat=find(root,'mdat'),trak=find(base,'trak');
 const mdia=find(trak,'mdia'),edit=find(find(trak,'edts'),'elst')[0],mdhd=find(mdia,'mdhd')[0],hdlr=find(mdia,'hdlr')[0];
 const box=find(find(mdia,'minf'),'stbl');
 must(tag(hdlr+8)==='vide'&&u(edit+4)===1&&u(edit)===0&&u(mdhd)===0);
 const freq=u(mdhd+12),shift=u(edit+12),dt=freq/clock.fps,N=clock.nFrames;
 must(freq===24000&&u(mdhd+16)===length*freq&&shift%dt===0);
 const sample=find(find(box,'stsd'),'avc1',8);
 const width=scan.getUint16(sample[0]+24),height=scan.getUint16(sample[0]+26);
 const avcc=find(sample,'avcC',78),colr=find(sample,'colr',78)[0];
 must(width===2048&&height===928&&tag(colr)==='nclx'&&scan.getUint16(colr+4)===1&&scan.getUint16(colr+6)===13&&scan.getUint16(colr+8)===1);
 const desc=new Uint8Array(stock.slice(...avcc));
 must(desc.length>=12&&desc[0]===1);
 const rows=(name,w)=>{
  const [start,end]=find(box,name),n=u(start+4);
  must(u(start)===0&&n>0&&n<=N&&end-start===8+n*4*w);
  return Array.from({length:n},(_,i)=>Array.from({length:w},(_,j)=>u(start+8+4*(w*i+j))))
 };
 let intervals=rows('stts',2),times=rows('ctts',2),syncs=rows('stss',1),mapping=rows('stsc',3),chunks=rows('stco',1);
 must(intervals.length===1&&intervals[0][0]===N&&intervals[0][1]===dt);
 const sync=new Set(syncs.map(s=>s[0]-1));
 let order=[];
 for(let [count,t] of times){
  must((t-shift)%dt===0&&order.length+count<=N);
  for(let j=0;j<count;j++)order.push(order.length+(t-shift)/dt)
 }
 must(order.length===N&&new Set(order).size===N&&Math.max(...order)===N-1&&Math.min(...order)===0&&sync.has(0));
 const [sizes,end]=find(box,'stsz');
 must(!u(sizes+4)&&u(sizes+8)===N&&end-sizes===12+4*N&&mapping[0][0]===1);
 let row=0,limit=mdat[0],samples=[];
 for(let i=0;i<chunks.length;i++){
  if(row+1<mapping.length&&mapping[row+1][0]===i+1)row++;
  let pos=chunks[i][0],n=mapping[row][1];
  must(pos>=limit&&n>=1&&n+samples.length<=N&&mapping[row][2]===1);
  for(let j=0;j<n;j++){
   let k=samples.length,len=u(sizes+12+k*4);
   must(len>4&&pos+len<=mdat[1]);
   samples.push({data:file.slice(pos,pos+len),sync:sync.has(k),at:order[k]});
   pos+=len
  }
  limit=pos
 }
 must(samples.length===N);
 return {width,height,desc,samples,colors:{primaries:'bt709',matrix:'bt709',transfer:'iec61966-2-1',fullRange:false}}
}
export {soundConfig};
export async function fit(clip,channels,rate,signal){
 must(clip.samples.length===clock.nFrames);
 const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 const cfg=await soundConfig();
 if(!cfg||!O)throw Error('AAC codec unavailable');
 const ctx=new O(2,clock.N,clock.rate);
 const b=ctx.createBuffer(2,length*rate,rate);
 for(let j=0;j<2;j++)b.copyToChannel(channels[j],j);
 const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start(0);
 const mixed=await ctx.startRendering();
 const audio=await encodeSound([mixed.getChannelData(0),mixed.getChannelData(1)],cfg,signal);
 return assemble(clip,audio,clock)
}
