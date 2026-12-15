// Develop each cut independently. Every segment has its own verified frame count,
// so the final assembly never decodes and re-encodes already approved shots.
import fs from 'node:fs';
import path from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {pipeline} from 'node:stream/promises';
import crypto from 'node:crypto';
import {cuts,slug,FRAMES,FPS} from './director.mjs';
// Master artwork is sRGB. Preserve that transfer curve in BOTH the H.264 VUI
// and the MP4 colour box. Set it on the filtered frames as well as the stream.
const vui='h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1:video_full_range_flag=0';
const masterColour=['-color_range','tv','-color_trc','iec61966-2-1','-colorspace','bt709','-color_primaries','bt709'];
const root='film',prefix=process.env.EDIT||'reel',reel=path.join(root,prefix);
fs.mkdirSync(reel,{recursive:true});
const name=(i)=>String(i+1).padStart(2,'0')+'-'+slug[i];
const clips=slug.map((cut,i)=>({i,name:name(i),first:cuts[i]*FPS,after:cuts[i+1]*FPS,len:(cuts[i+1]-cuts[i])*FPS,file:path.join(reel,name(i)+'.mp4')}));
const [key='status',...args]=process.argv.slice(2);
const which=args.length?clips.filter(m=>args.includes(String(m.i+1))||args.includes(slug[m.i])):clips;
const log=(...xs)=>console.log(new Date().toISOString().slice(0,19),...xs);
const speed=process.env.EDITRATE||'14.35',threads=process.env.EDTHREADS||'4';
const pad=k=>String(k).padStart(4,'0'),exists=fs.existsSync;
const original=path.join('film',process.env.CAMERA||'plates');
const track=process.env.TRACK||'feature';
const plate=i=>path.join(original,'neg'+pad(i)+'.png');
function status(m){
 let n=0;for(let j=m.first;j<m.after;j++)if(exists(plate(j)))n++;
 return {n,ready:n===m.len,done:exists(m.file)};
}
function verify(filename,n){
 let v=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-select_streams','v:0','-show_streams','-of','json',filename],{encoding:'utf8'})).streams[0];
 if(+v.nb_frames!==n||v.width!==2048||v.height!==928||v.avg_frame_rate!=='24/1'||v.pix_fmt!=='yuv420p')throw Error('Bad video '+filename+' '+v.nb_frames);
 if(v.color_primaries!=='bt709'||v.color_transfer!=='iec61966-2-1'||v.color_space!=='bt709'||v.color_range!=='tv')throw Error('Unmarked sRGB '+filename);
 return v
}
function processEnd(p){
 return new Promise((ok,bad)=>{
  p.once('error',bad);p.once('close',(code,signal)=>{if(!code&&!signal)ok();else bad(Error('Process failed '+code+' '+signal))})
 })
}
async function write(m){
 const tmp=m.file.replace('.mp4','.partial.mp4');
 log('Start',m.name,m.first,m.after-1);
 const opts={stdio:['ignore','pipe','inherit']};
 const take=spawn('./film/develop',['-in',original,'-track',track,'-a',String(m.first),'-b',String(m.after-1),'-strict','1','-format','raw','-t',threads],opts);
 const enc=spawn('ffmpeg',['-v','warning','-hide_banner','-y','-f','rawvideo','-framerate',String(FPS),'-pix_fmt','rgb24','-video_size','2048x928','-i','pipe:0','-an',
  '-vf','scale=2048:928:flags=lanczos+accurate_rnd+full_chroma_int:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=iec61966-2-1:colorspace=bt709',
  ...masterColour,
  '-c:v','libx264','-preset','medium','-crf',speed,'-tune','film','-threads',threads,'-profile:v','high','-level:v','5.0',
  '-bf','3','-g','96','-keyint_min','24','-x264-params','aq-mode=3:aq-strength=0.82:deblock=-1,-1:scenecut=0',
  '-bsf:v',vui,'-movflags','+faststart+write_colr','-video_track_timescale','24000',tmp],{stdio:['pipe','ignore','inherit']});
 try{
  await Promise.all([processEnd(take),processEnd(enc),pipeline(take.stdout,enc.stdin)]);
  verify(tmp,m.len);fs.renameSync(tmp,m.file);
  const hash=crypto.createHash('sha256').update(fs.readFileSync(m.file)).digest('hex');
  fs.writeFileSync(m.file+'.sha256',hash+'  '+m.file+'\n');
  log('Done',m.name,m.len,fs.statSync(m.file).size,hash.slice(0,12));
 }catch(e){take.kill();enc.kill();throw e}
}
function assemble(audio,out){
 if(!out||!audio)throw Error('Supply audio and output');
 if(!exists(audio))throw Error('Missing score');
 const list=path.join(reel,'cuts.txt');
 for(const m of clips)verify(m.file,m.len);
 fs.writeFileSync(list,clips.map(m=>"file '"+path.basename(m.file)+"'\nduration "+(m.len/24).toFixed(6)+'\n').join(''));
 let tmp=path.join(reel,'wharf-rough.mp4');
 execFileSync('ffmpeg',['-v','warning','-hide_banner','-y','-f','concat','-safe','1','-i',list,'-i',audio,'-map','0:v:0','-map','1:a:0','-c:v','copy',...masterColour,'-c:a','aac','-b:a','288k','-ac','2','-ar','48000','-t','96','-video_track_timescale','24000','-movflags','+faststart+use_metadata_tags','-metadata','title=鲸渡','-metadata','artist=夜航邮局','-metadata','comment=给昨夜说「我去睡了」的人。',tmp],{stdio:'inherit'});
 let v=verify(tmp,FRAMES);fs.copyFileSync(tmp,out);log('Print',out,v.duration,v.nb_frames)
}
if(key==='status'){
 for(const m of which){const s=status(m);log(m.name,m.first+'-'+(m.after-1),s.n+'/'+m.len,s.done?'OK':s.ready?'READY':'')}
}else if(key==='assemble')assemble(args[0],args[1]);
else if(['write','rewrite','ready'].includes(key)){
 if(!which.length)throw Error('No such sequence');
 for(let m of which){
  const s=status(m);
  if(s.done&&key!=='rewrite'){verify(m.file,m.len);continue}
  if(!s.ready){
   if(key==='ready')continue;
   throw Error('Waiting for '+(m.len-s.n)+' plates of '+m.name)
  }
  await write(m);
 }
}else throw Error('Unknown command '+key)
