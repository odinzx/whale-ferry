// A small progressive-download ISO BMFF writer for locally generated scenes.
// AVC in length-prefixed form, AAC-LC at 48 kHz. Each sample's clock is a
// multiple of one audio sample. No screen capture, MediaRecorder or network.
const rate=48000,fps=24,step=rate/fps;
export function timingFor(seconds){
 if(!Number.isInteger(seconds)||seconds<1||seconds>180)throw Error('Invalid film duration');
 return {seconds,rate,fps,step,N:rate*seconds,nFrames:seconds*fps}
}
export const timing=timingFor(18);
const bytes=(...values)=>Uint8Array.from(values);
const tag=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const char=(x=0)=>bytes(x),short=(x=0)=>bytes(x>>>8,x),three=(x=0)=>bytes(x>>>16,x>>>8,x);
const long=(x=0)=>bytes(x>>>24,x>>>16,x>>>8,x);
const pad=n=>new Uint8Array(n);
const combine=(...a)=>{
 const all=new Uint8Array(a.reduce((x,y)=>x+y.byteLength,0));
 let i=0;
 for(let v of a){all.set(v,i);i+=v.byteLength}
 return all;
};
const box=(name,...body)=>combine(long(body.reduce((n,v)=>n+v.byteLength,8)),tag(name),...body);
const full=(name,version,flags,...body)=>box(name,char(version),three(flags),...body);
const count=x=>long(x.length);
// A Blob slice can carry an already approved video sample without copying it.
const extent=x=>x.size??x.byteLength;
const matrix=()=>combine(long(1<<16),long(),long(),long(),long(1<<16),long(),long(),long(),long(1<<30));
const moviehead=N=>full('mvhd',0,0,long(),long(),long(rate),long(N),long(1<<16),short(256),pad(10),matrix(),pad(24),long(3));
const references=()=>box('dinf',full('dref',0,0,long(1),full('url ',0,1)));
const baseSample=()=>combine(pad(6),short(1));
const descriptor=(type,...params)=>{
 const data=combine(...params);
 if(data.length>127)throw Error('AAC descriptor too long');
 return combine(char(type),char(data.length),data)
};
function aacEntry(audio){
 const aac=descriptor(5,audio.description??bytes(0x11,0x90));
 const config=descriptor(4,bytes(0x40,0x15),three(16384),long(384000),long(192000),aac);
 const header=descriptor(3,short(2),char(),config,descriptor(6,char(2)));
 return box('mp4a',baseSample(),pad(8),short(2),short(16),short(),short(),long(rate*65536),full('esds',0,0,header))
}
function avcEntry(video){
 const {desc,width,height,colors}=video;
 if(!desc||desc.length<7||desc[0]!==1)throw Error('Missing AVC configuration');
 const name=tag('Night Ferry');
 const v=colors||{};
 const tint=box('colr',tag('nclx'),short(({bt709:1,bt470bg:5,smpte170m:6})[v.primaries]||1),
  short(({bt709:1,smpte170m:6,'iec61966-2-1':13})[v.transfer]||1),
  short(({rgb:0,bt709:1,bt470bg:5,smpte170m:6})[v.matrix]??1),char(v.fullRange?128:0));
 return box('avc1',baseSample(),pad(16),short(width),short(height),long(72<<16),long(72<<16),long(),short(1),
  char(name.length),name,pad(31-name.length),short(24),short(65535),box('avcC',desc),box('pasp',long(1),long(1)),tint);
}
function runLength(nums){
 const data=[];
 let val=nums[0],n=1;
 for(let j=1;j<=nums.length;j++){
  if(nums[j]===val)n++;
  else {data.push(long(n),long(val));n=1;val=nums[j]}
 }
 return combine(long(data.length/2),...data)
}
function track(t,chunkStarts,isVideo,N){
 const id=isVideo?1:2;
 let {samples:S,groups:G}=t;
 const timing=isVideo?step:1024,span=timing*S.length;
 const head=full('tkhd',0,7,long(),long(),long(id),long(),long(N),pad(8),short(),short(),short(isVideo?0:256),short(),matrix(),long((t.width||0)<<16),long((t.height||0)<<16));
 const mhd=full('mdhd',0,0,long(),long(),long(rate),long(span),short(0x55c4),short());
 const kind=isVideo?'vide':'soun';
 const handler=full('hdlr',0,0,long(),tag(kind),pad(12),tag(isVideo?'Night Ferry':'Music Box'),char());
 const stream=isVideo?full('vmhd',0,1,pad(8)):full('smhd',0,0,pad(4));
 const desc=full('stsd',0,0,long(1),isVideo?avcEntry(t):aacEntry(t));
 const dts=full('stts',0,0,long(1),count(S),long(timing));
 let edit=t.skip||0;
 const more=[];
 if(isVideo){
  // Encoders may reorder B-pictures. Preserve decode order in mdat and
  // express the display order with unsigned composition offsets + edit.
  const raw=S.map((s,i)=>(s.at-i)*step);
  if(raw.some(x=>x!==0)){
   edit=-Math.min(0,...raw);more.push(full('ctts',0,0,runLength(raw.map(v=>v+edit))))
  }
  const key=S.map((v,i)=>v.sync?long(i+1):null).filter(Boolean);
  more.push(full('stss',0,0,count(key),...key));
 }
 const edits=box('edts',full('elst',0,0,long(1),long(N),long(edit),short(1),short()));
 const runs=[];
 for(let i=0;i<G.length;i++){
  let value=G[i].n;
  if(i&&value===G[i-1].n)continue;
  runs.push(combine(long(i+1),long(value),long(1)))
 }
 const map=full('stsc',0,0,count(runs),...runs);
 const sizes=full('stsz',0,0,long(),count(S),...S.map(s=>long(extent(s.data))));
 const offsets=full('stco',0,0,count(G),...G.map(x=>long(chunkStarts+x.offset)));
 const table=box('stbl',desc,dts,...more,map,sizes,offsets);
 return box('trak',head,edits,box('mdia',mhd,handler,box('minf',stream,references(),table)));
}
export function assemble(video,audio,timebase=timing){
 const {N,nFrames,seconds}=timebase;
 if(!video.samples[0]?.sync||video.samples.length!==nFrames||new Set(video.samples.map(x=>x.at)).size!==nFrames)throw Error('Incomplete picture track');
 if(video.samples.some(p=>p.at<0||p.at>=nFrames||!Number.isInteger(p.at)))throw Error('Picture outside edit');
 if(audio.samples.length*1024-(audio.skip||0)<N-1024)throw Error('Incomplete score');
 const types=box('ftyp',tag('isom'),long(512),tag('isomiso2avc1mp41'));
 let offset=0,parts=[];
 // Interleave in half-second chunks. A small fast-start header also makes
 // exported files seekable without decoding the whole piece.
 for(const t of [video,audio]){t.groups=[];t.next=0}
 for(let k=1;k<=2*seconds;k++){
  for(const t of [video,audio]){
   const last=k===2*seconds?t.samples.length:Math.min(t.samples.length,Math.round(k*.5*rate/(t===video?step:1024)));
   const n=last-t.next;if(n<=0)continue;
   t.groups.push({n,offset});
   for(let i=t.next;i<last;i++){let p=t.samples[i].data;parts.push(p);offset+=extent(p)}
   t.next=last
  }
 }
 const movie=start=>box('moov',moviehead(N),track(video,start,true,N),track(audio,start,false,N));
 const start=types.byteLength+movie(0).byteLength+8;
 return new Blob([types,movie(start),long(8+offset),tag('mdat'),...parts],{type:'video/mp4'})
}
export function adts(raw){
 const source=atob(raw),data=Uint8Array.from(source,c=>c.charCodeAt(0)),samples=[];
 let i=0;
 while(i+7<=data.length){
  if(data[i]!==255||(data[i+1]&0xf6)!==0xf0)throw Error('ADTS frame alignment');
  const l=((data[i+3]&3)<<11)+data[i+4]*8+(data[i+5]>>5);
  if(l<7||i+l>data.length)throw Error('Invalid audio packet');
  let head=(data[i+1]&1)?7:9;
  samples.push({data:data.subarray(i+head,i+l)});i+=l
 }
 return {samples,skip:1024,static:true}
}
const readPacket=p=>{const a=new Uint8Array(p.byteLength);p.copyTo(a);return a};
export const includesVideo=()=>typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined';
export async function pictureConfig(w,h,compat=false){
 if(!includesVideo())return null;
 for(let codec of (compat?['avc1.42E028','avc1.4d4028']:['avc1.640028','avc1.4d4028','avc1.42E028'])){
  const cfg={codec,width:w,height:h,framerate:fps,bitrate:w*h>1500000?14700000:8630000,latencyMode:compat?'realtime':'quality',avc:{format:'avc'}};
  try{
   const res=await VideoEncoder.isConfigSupported(cfg);
   if(res.supported)return cfg
  }catch{}
 }
 return null
}
export async function soundConfig(){
 if(typeof AudioEncoder==='undefined'||typeof AudioData==='undefined')return null;
 const cfg={codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:2,bitrate:192000};
 try{if((await AudioEncoder.isConfigSupported(cfg)).supported)return cfg}catch{}
 return null
}
function delay(time=0){return new Promise(ok=>setTimeout(ok,time))}
function check(stop){
 if(stop?.aborted)throw new DOMException('Cancelled','AbortError');
}
export async function encodeSound(channels,cfg,stop){
 const N=channels[0].length;
 if(channels.length!==2||!N||channels[1].length!==N)throw Error('Invalid stereo track');
 const samples=[];
 let fault=null,asc;
 const encoder=new AudioEncoder({
  output(p,meta){
   if(meta?.decoderConfig?.description){
    const c=new Uint8Array(meta.decoderConfig.description);
    if(c.length<=8&&c[0]===17)asc=c
   }
   samples.push({data:readPacket(p),timestamp:p.timestamp});
  },
  error(e){fault=e}
 });
 try{
  encoder.configure(cfg);
  let buf=new Float32Array(2048);
  // macOS AAC-LC hardware uses a short priming interval. Include enough
  // silence to flush it, and trim in the MP4 edit list.
  for(let i=0;i<N+4096;i+=1024){
   check(stop);
   if(fault)throw fault;
   const count=Math.min(1024,N-i);
   buf.fill(0);
   if(count>0){
    buf.set(channels[0].subarray(i,i+count));
    buf.set(channels[1].subarray(i,i+count),1024)
   }
   let sample=new AudioData({format:'f32-planar',sampleRate:rate,numberOfFrames:1024,numberOfChannels:2,timestamp:Math.round(i/rate*1e6),data:buf});
   try{encoder.encode(sample)}finally{sample.close()}
   if(encoder.encodeQueueSize>55)await delay(4)
  }
  await encoder.flush();if(fault)throw fault;
  const expected=Math.round(-(samples[0]?.timestamp||0)*rate/1e6);
  // WebCodecs on some systems reports the initial timestamp as zero.
  const extra=samples.length-Math.ceil((N+4096)/1024);
  const skip=expected>0&&expected<=4096?expected:extra===3?2112:extra>0?Math.min(2048,extra*1024):0;
  return {samples,skip,description:asc}
 }finally{if(encoder.state!=='closed')encoder.close()}
}
export async function expose(canvas,render,config,stop,progress,timebase=timing){
 const {nFrames}=timebase;
 const keys=new Set(timebase.keys||[81,261,304]);
 let fault=null;
 const video={width:config.width,height:config.height,samples:[]};
 function guard(){check(stop);if(fault)throw fault}
 const v=new VideoEncoder({
  output(p,meta){
   const d=meta?.decoderConfig;
   if(d?.description){video.desc=new Uint8Array(d.description);video.colors=d.colorSpace}
   let at=Math.round(p.timestamp*fps/1e6);
   video.samples.push({data:readPacket(p),at,sync:p.type==='key'})
  },error(e){fault=e}
 });
 try{
  v.configure(config);
  let last=performance.now();
  for(let i=0;i<nFrames;i++){
   guard();
   while(v.encodeQueueSize>6){guard();await delay(6)}
   // Avoid secretly burning battery if the tab is put away.
   while(document.hidden){guard();await delay(221)}
   let t=i/fps;
   render(t,i);
   const f=new VideoFrame(canvas,{timestamp:Math.round(1e6*t),duration:Math.round(1e6*(i+1)/fps)-Math.round(1e6*i/fps)});
   try{v.encode(f,{keyFrame:i%48===0||keys.has(i)})}finally{f.close()}
   if(i%5===0||performance.now()-last>89||i===nFrames-1){
    progress((i+1)/nFrames,i);
    await delay(1);last=performance.now()
   }
  }
  guard();await v.flush();guard();
  return video;
 }finally{if(v.state!=='closed')v.close()}
}


