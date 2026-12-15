const {withChrome,open}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const [load='output/cello.html',name='musicQA']=process.argv.slice(2);
withChrome(async b=>{
 let {page:p,ctx,errors,alerts,latency}=await open(b,{w:1300,h:740,load});
 const start=Date.now(),wait=ms=>p.waitForTimeout(ms);
 const act=id=>p.locator('[data-act="'+id+'"]:visible').first().click();
 const evalear=fun=>p.evaluate(fun);
 let log=[];
 await act('play');await wait(274);
 await evalear(async()=>{
  const ear=window.nightshift.ear;
  const c=ear.ctx,a=c.createAnalyser();a.fftSize=8192;ear.gain.connect(a);
  window.levelmeter=a;await ear.loading
 });
 const status=async(label)=>{
  let res=await p.evaluate(()=>{
   let {ear:e,v}=window.nightshift,a=window.levelmeter,data=new Float32Array(a.fftSize);
   a.getFloatTimeDomainData(data);
   let rms=Math.sqrt(data.reduce((s,v)=>s+v*v,0)/data.length),pk=Math.max(...data.map(x=>Math.abs(x)));
   let n=x=>x==null?null:Number(x.toFixed(3)),db=x=>n(Math.max(-140,20*Math.log10(Math.abs(x)+1e-15)));
   return {mode:v.mode,age:n(v.age),name:e.active?.name,time:n(e.active?.time),audio:e.ctx.state,act:n(e.ctx.currentTime),muted:v.settings.muted,level:db(rms),peak:db(pk),bed:n(e.bed.gain.value),gains:e.ambient.map(m=>n(m.trim.gain.value))}
  });
  console.log(label,JSON.stringify(res));log.push(res);
  assert.equal(errors.length,0);return res;
 };
 let current=await status('intro');
 assert.equal(current.name,'intro');assert.equal(current.audio,'running');
 let sheet=await p.evaluate(()=>{
  const e=window.nightshift.ear,meta={};
  for(let a of e.ambient){
   const {name,buf,node}=a,sr=buf.sampleRate;
   let edge=Math.round(node.loopStart*sr),end=Math.round(node.loopEnd*sr);
   let max=0,delta=0,avg=0;
   for(let j=0;j<2;j++){
    let ch=buf.getChannelData(j);
    let d=Math.abs(ch[edge]-ch[end-1]);delta=Math.max(delta,d);
    for(let i=-1000;i<1000;i++){let u=Math.abs(ch[edge+i]-ch[edge+i-1]);avg+=u;max=Math.max(max,u)}
   }
   meta[name]=[buf.duration,buf.numberOfChannels,sr,(end-edge)/sr,delta,max,avg/4000]
  }
  for(let [name,b] of e.bank)meta[name]=[b.duration,b.numberOfChannels,b.sampleRate];
  return meta;
 });
 console.log('sheet',JSON.stringify(sheet));assert.equal(Object.keys(sheet).length,8);
 for(let stem of ['bed','day','night']){
  assert.equal(sheet[stem][3],72);assert(sheet[stem][4]<Math.max(.0037,sheet[stem][5]*1.69))
 }
 await wait(1479);current=await status('intro');assert(current.level>-66);
 await p.keyboard.press('m');await wait(729);
 current=await status('mute');assert(current.muted);assert(current.level<-72);
 await p.keyboard.press('m');await wait(467);current=await status('return');assert(current.name==='intro');
 await act('skip');await wait(1123);current=await status('skip');assert.equal(current.mode,'deck');assert(!current.name);
 await act('help');await wait(491);current=await status('modal');assert.equal(current.audio,'suspended');
 await p.keyboard.press('Escape');await wait(1239);current=await status('resume');assert.equal(current.audio,'running');
 await act('roam');await wait(1212);current=await status('roam');
 await act('sun');await wait(2173);current=await status('sun');
 assert(current.gains[2]>.97&&current.gains[1]<.055);
 await wait(1150);current=await status('day');assert(current.gains[1]<.01);
 await act('moon');await wait(3310);current=await status('night');assert(current.gains[1]>1.15&&current.gains[2]<.01);
 for(let i of [0,1,2]){
  await p.evaluate(i=>{const {v}=window.nightshift;v.enter(i);v.award()},i);await wait(1231);current=await status('award'+i);
  assert.equal(current.name,['train','cousin','sun'][i]);
  await p.evaluate(()=>window.nightshift.v.skip());await wait(814)
 }
 await p.evaluate(()=>{const {v}=window.nightshift;v.log.mask=7;v.write();v.send('一张邮票，贴在明天。')});
 await wait(3217);current=await status('letters');assert.equal(current.name,'sunrise');
 await wait(3417);current=await status('rise');assert(Math.abs(current.age-current.time)<.25);
 await act('skip');await wait(1377);current=await status('reply');assert.equal(current.mode,'reply');
 console.log('PASS',alerts.length,errors.length,(Date.now()-start)/1000);
 fs.writeFileSync('logs/'+name+'.json',JSON.stringify({log,sheet,alerts,errors,latency},null,2));await ctx.close()
}).catch(err=>{console.error(err);process.exit(1)});
