const {withChrome,open}=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const [load='output/constellation.html',name='melody',release='0',mode='desk',jog='0']=process.argv.slice(2);
withChrome(async b=>{
 let ctl=release!=='1',shapes=mode==='all'?[[1470,836,false],[390,844,true],[844,390,true],[322,594,true]]:mode==='desk'?[[1482,826,false]]:mode==='narrow'?[[390,844,true]]:mode==='table'?[[1024,845,true],[756,1074,true]]:[[...mode.split('x').map(Number),false]];
 for(let [w,h,touch] of shapes){
  const label=name+w;
  let {page:p,ctx,errors,alerts,latency}=await open(b,{w,h,dpr:touch?1.48:1,touch,load,ctl});
  p.setDefaultTimeout(6000);
  const click=sel=>touch?p.locator(sel).first().tap():p.locator(sel).first().click(),act=(id)=>click('[data-act="'+id+'"]:visible');
  const pt=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const wait=ms=>p.waitForTimeout(ms),state=key=>p.waitForSelector('body[data-mode='+key+']',{state:'attached'});
  const key=k=>p.keyboard.press(k);
  const shot=async(id,ms=420)=>{await wait(ms);await p.screenshot({path:'proof/'+label+'-'+id+'.jpg',type:'jpeg',quality:94});assert(!errors.length)};
  const inspect=async tag=>{if(!ctl)return;
   let data=await p.evaluate(()=>{
    let a=window.nightshift,o=a.v.cosmos,k=a.ear.celesta,c=a.ear.ctx;
    const n=x=>Number.isFinite(x)?+x.toFixed(3):null;
    let cpu=performance.now(),lev=-128;
    if(c&&window.monitor){
     let t=new Float32Array(2048);window.monitor.getFloatTimeDomainData(t);
     lev=20*Math.log10(Math.max(1e-7,...t.map(Math.abs)))
    }
    return [n(o.time),n(c?.currentTime-k.at),!!k.playing,n(lev),o.count,o.paused,n(o.amount),n(o.clock),k.timers.length,c?.state,n(cpu)]
   });
   console.log('at',label,tag,JSON.stringify(data));
   if(data[2]&&data[9]==='running')assert(Math.abs(data[0]-data[1])<.187)
   return data;
  }
  const save=async(action,id,ext)=>{
   let dl=p.waitForEvent('download',{timeout:36000});
   await act(action);
   let obj=await dl,dest='proof/'+label+'-'+id+'.'+ext;
   await obj.saveAs(dest);console.log('save',obj.suggestedFilename(),fs.statSync(dest).size);
   return dest
  };
  let requests=[];p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  try{
   await wait(1103);await click('#wander');await state('roam');await wait(1245);await act('piano');await state('instrument');await shot('start',1461);
   if(ctl)await p.evaluate(()=>{let a=window.nightshift.ear;window.monitor=a.ctx.createAnalyser();a.gain.connect(window.monitor)});
   const glyph=async k=>{
    if(!touch)return key(k);
    const idx='asdjkl'.indexOf(k),r=await p.locator('#toy').boundingBox();
    await pt(r.x+(125+idx*94)*r.width/720,r.y+532*r.height/720)
   };
   await glyph('l');await glyph('k');assert(!await p.locator('#star-letter').isVisible());
   for(let k of 'adsjlk'){await glyph(k);await wait(71)}
   await shot('discovered',623);assert(await p.locator('#star-letter').isVisible());
   if(w>1100||w===390){
    await act('record');for(let k of 'jkdlas'){await glyph(k);await wait(145)}
    await act('record');await wait(252)
   }
   await act('orbit');await state('orbit');
   if(w>1100&&jog==='0'){
    await shot('query',1141);await inspect('question');
    await shot('light',5017);await inspect('planet');
    await shot('arrival',3734);await inspect('arrival');
    await wait(2514);
   }else {await wait(710);await act('o-skip')}
   await shot('flight',1179);await inspect('flight');
   if(!touch){
    await p.mouse.move(w*.58,h*.43);await p.mouse.down();await p.mouse.move(w*.438,h*.638,{steps:15});await p.mouse.up();
    await p.mouse.wheel(0,-126);await shot('moved',461);await act('o-center');await wait(623)
   }
   if(w>1100||w===390){
    await click('#star-shot');await p.locator('#preview[open]').waitFor({timeout:23711});
    let dest=await save('save','orbit','png');let photo=await sharp(dest).metadata();assert(photo.width>900);
    await click('#preview .close');await wait(562)
   }
   await act('o-pencil');await shot('open',1828);await inspect('edit');
   const theme=await save('o-wav','signature','wav');assert(fs.statSync(theme).size>=3072012);
   await act('o-suspend');await wait(318);let a1=await inspect('paused');
   await wait(489);let a2=await inspect('hold');if(ctl)assert(a1[0]===a2[0]&&!a2[2]);
   await act('o-clear');await wait(388);assert(await p.locator('#star-zero').isDisabled());
   await act('o-undo');await wait(211);assert(!await p.locator('#star-zero').isDisabled());
   if(w>1100||w===390){
    await act('o-quantize');await wait(164);if(ctl)assert((await inspect('track'))[4]===6);
   }
   await act('o-clear');
   const {planAspect}=await import('../app/magnet.mjs');
   const {x,y,r}=planAspect(w,h);
   for(let i=0;i<8;i++){
    let angle=Math.PI*2*i/16,f=(1.165+(i%6)*.3596)*r/3.16;
    await pt(x+Math.sin(angle)*f,y-Math.cos(angle)*f);await wait(92)
   }
   if(ctl)assert((await inspect('set'))[4]===8);
   if(!touch){await key('ArrowRight');await key('ArrowUp');await key('Space');await key('d');await key('l')}
   await shot('write');await act('o-suspend');await wait(441);await inspect('running');
   let user=await save('o-wav','user','wav');assert(!fs.readFileSync(theme).equals(fs.readFileSync(user)));
   await click('#listen-ring');await shot('return',1927);await inspect('replay');
   await act('music');await wait(586);await inspect('mute');
   await act('music');await wait(673);await inspect('sound');
   await act('help');await wait(541);await inspect('book');
   await key('Escape');await wait(186);
   await act('back');await state('instrument');await wait(1137);
   await act('back');await state('roam');await wait(317);
   await p.reload({waitUntil:'load'});await p.waitForSelector('body:not([data-loading])');await wait(779);
   await act('roam');await wait(993);await act('piano');await wait(1129);
   assert(await p.locator('#star-letter').isVisible());
   await act('orbit');await wait(508);await act('o-skip');await wait(849);
   let user2=await p.evaluate(()=>JSON.parse(localStorage.getItem('whalefall.063.log.v1')));
   assert(user2.found&&user2.score.length===16&&user2.score.some(Boolean));
   assert.equal(errors.length,0);assert.equal(requests.length,0);
   console.log('PASS',label,errors.length,alerts.length,requests.length,user2.score.join(','))
  }catch(e){await p.screenshot({path:'proof/'+label+'-error.jpg',type:'jpeg',quality:93});throw e}
  finally{await ctx.close()}
 }
}).catch(e=>{console.error(e);process.exit(1)})
