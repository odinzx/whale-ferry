import {Music,length} from './bell.mjs';

// The first visible frame, a key turn and a scrub never depend on the
// synthesizer finishing. If the worker arrives late, catch up from the clock.
export class Box{
 constructor(cargo,muted=false,reject=()=>{}){
  this.music=new Music();
  this.music.mute=muted;
  this.t=0;this.playing=false;this.epoch=0;this.reject=reject;
  try{
   const url=URL.createObjectURL(new Blob([cargo.worker],{type:'text/javascript'}));
   try{this.worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
   this.worker.onmessage=({data:{key,data}})=>{
    this.work=false;
    if(this.key===key){
     Object.assign(this.music,{current:key,render:null,data});
     this.catchup()
    }else if(this.key!==this.music.current)this.send()
   };
   this.worker.onerror=e=>{e.preventDefault();this.sync()}
  }catch{this.worker=null}
 }
 get mute(){return this.music.mute}
 set mute(v){this.music.toggle(v)}
 sync(){
  this.work=false;this.worker?.terminate();this.worker=null;
  if(!this.notes||this.key===this.music.current||this.closed)return;
  this.music.load(this.notes);this.catchup()
 }
 send(){
  if(this.closed||this.work)return;
  if(!this.worker){this.sync();return}
  try{
   this.worker.postMessage({key:this.key,score:this.notes});this.work=true
  }catch{this.sync()}
 }
 tune(notes,delay=false){
  const key=notes.join('.');
  if(this.key===key)return;
  this.pause();this.key=key;this.notes=notes.slice();
  clearTimeout(this.delay);
  if(this.music.current!==this.key){
   if(delay)this.delay=setTimeout(()=>this.send(),213);
   else this.send()
  }
 }
 tNow(){
  if(this.playing)this.t=Math.min(length,this.music.time(this.t0+(performance.now()-this.epoch)/1000));
  return this.t
 }
 catchup(){
  if(this.playing&&this.key===this.music.current&&!this.music.synced&&this.tNow()<length-.061){
   let k=this.t;this.music.play(k)
  }
 }
 unlock(){
  this.music.enable().then(go=>{
   if(this.closed)return;
   if(go)this.catchup();
   else if(!this.mute)this.reject()
  })
 }
 play(start){
  if(this.closed)return;
  clearTimeout(this.delay);
  if(this.music.current!==this.key)this.send();
  this.music.stop();
  this.epoch=performance.now();
  this.t0=this.t=start;this.playing=true;
  if(!this.mute||this.music.ctx)this.unlock();
  this.catchup()
 }
 pause(){this.tNow();this.music.stop();this.playing=false}
 seek(now){this.t=now;if(this.playing)this.play(now)}
 destroy(){
  this.closed=true;clearTimeout(this.delay);
  this.worker?.terminate();this.music.close()
 }
}
