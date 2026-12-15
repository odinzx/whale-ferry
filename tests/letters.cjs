const {withChrome,open}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const [load='output/mail1.html',tag='noteA',job='lens',device='desk',debug='1']=process.argv.slice(2);
const format={desk:[1470,864],phone:[390,844],tiny:[320,568],square:[1024,768],tablet:[768,1024],short:[852,393],wide:[1860,825],flat:[1260,783],quiet:[919,655],compact:[817,617]};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
withChrome(async b=>{
 for(const d of device==='all'?Object.keys(format):device.split(',')){
  const [w,h]=format[d];let x=await open(b,{load,w,h,reducedMotion:d==='quiet'?'reduce':'no-preference',touch:['phone','tiny','short','tablet'].includes(d),album:d==='flat'||d==='quiet',ctl:false,privateMode:d==='quiet'});
  const {ctx,page:p,errors,alerts}=x;
  console.log('ready',d,Math.round(x.latency),await p.evaluate(()=>Object.keys(document.body.dataset).join(' ')+' worker '+!!window.bench?.music.worker));
  const shot=async(name,wait=140)=>{
   await delay(wait);
   await p.screenshot({path:'proof/'+tag+'-'+d+'-'+name+'.jpg',quality:96})
  };
  const state=()=>p.evaluate(()=>window.bench?.inspect());
  const fire=async id=>{await p.locator(id).first().click({timeout:3739})};
  const write=await p.locator('#author').isVisible();
  const player=msg=>p.evaluate(()=>({playing:document.querySelector('#toggle').title,t:+document.querySelector('#seek').value,muted:document.querySelector('#sound').title,screen:document.body.dataset.scene,knob:document.querySelector('#seek').max,sampleRate:window.bench?.music.music.data?.rate,synced:window.bench?.music.music.synced})).then(s=>{console.log(msg,s);return s});
  if(write){
   await shot('ink',531);
   for(let [id,s] of [['to','戴着鲸鱼帽的那个人'],['from','Luna & 晨星'],['message','从此，梦里多了一盏灯。\n去得再远，回头看，\n我都在。']])await p.locator('#'+id).fill(s);
   await fire('[data-score="words"]');await shot('write',685);
   console.log('wrote',await state(),await p.evaluate(()=>['tools','author','pair','wood','tunes','commit','private'].map(k=>{let el=document.getElementById(k),a=el.getBoundingClientRect();return [k,Math.round(a.top),Math.round(a.bottom),el.clientHeight,el.scrollHeight]})));
   await fire('#preview')
  }
  await shot('cover',1105);
  if(job==='cover'){await ctx.close();assert(!errors.length);continue}
  if(job==='lens'){
   assert(+debug);
   for(let t of [0,.884,2,3.702,4.26,6.86,7.68,9.41,12.3,13.51,15.34,16.08,18.51,19.96,20.51,21.95,22.82,23.31,23.845,24.52,26.71]){
    await p.evaluate(t=>bench.jump(t),t);
    await shot('t'+Math.floor(t*100),109)
   }
  }else{
   await fire('#wind');await delay(878);
   let data=await player('open');
   assert(data.t>0&&data.playing==='暂停');
   if(+debug&&d!=='quiet')assert(data.synced);
   await p.keyboard.press('Space');await delay(149);assert((await player('pause')).playing==='播放');
   let n=await p.locator('#seek').boundingBox();
   await p.mouse.click(n.x+n.width*.589,n.y+21);await delay(236);
   let at=await player('seek');assert(at.t>15&&at.t<18);
   await fire('[data-view=music]');await shot('drum',291);
   await fire('#toggle');await delay(323);
   await fire('[data-view=desk]');await shot('desk',281);
   const pos=await p.locator('#sight').boundingBox();
   await p.mouse.move(pos.width*.51,pos.height*.46);await p.mouse.down();await p.mouse.move(pos.width*.715,pos.height*.286,{steps:15});await p.mouse.up();
   await p.mouse.wheel(0,-118);await shot('moved',136);
   await fire('[data-view=letter]');await shot('read',1613);
   await fire('#credit');await shot('large');await fire('#fold');await delay(87);
   await p.keyboard.press('Escape');await delay(91);
   if(write){
    await fire('#preview');await delay(96)
   }
   await fire('#unseal');await shot('skip',1583);
   await fire('#toggle');await delay(412);
   const info=await player('replay');assert(info.playing==='暂停'&&info.t<2);
   if(write){await fire('#write');assert(await p.locator('#author').isVisible())}
  }
  await ctx.close(); assert.equal(errors.length,0);console.log('PASS',d)
 }
}).catch(e=>{console.error(e.message,e.stack?.slice(0,440));process.exit(1)})
