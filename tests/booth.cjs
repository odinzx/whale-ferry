const {withChrome}=require('./browser.cjs'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
const [file='output/Prism.html',tag='pp',format='1470x864',m='quick']=process.argv.slice(2);
withChrome(async b=>{
 for(let v of format.split(',')){
  const [width,height]=v.split('x').map(Number);
  let dst='proof/'+tag+v;
  let ctx=await b.newContext({offline:true,acceptDownloads:true,viewport:{width,height},deviceScaleFactor:1,hasTouch:width<950});
  let p=await ctx.newPage(),errors=[];
  p.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text())}if(['warning','error'].includes(msg.type()))console.log('TRACE',msg.type(),msg.text().slice(0,520))});
  p.on('pageerror',e=>{errors.push(e);console.log('ERROR',e.stack?.slice(0,1000))});
  p.setDefaultTimeout(8500);
  await p.goto(pathToFileURL(path.resolve(file)).href,{waitUntil:'load'});
  const wait=t=>p.waitForTimeout(t);
  const click=x=>p.locator(x).click();
  const sel=n=>click('#scene-faces button:nth-child('+n+')');
  async function snap(name,t=204){
   await wait(t);
   await p.screenshot({path:dst+'-'+name+'.jpg',quality:94});
  }
  const look=()=>p.evaluate(()=>{let $=k=>document.getElementById(k);
   let top=$('rostrum'),a=$('birdseye'),b=$('finderscreen');
   const stat=x=>{let w=x.width,h=x.height;let values=x.getContext('2d')?.getImageData(0,0,w,h).data;
    if(!values)return 'none';
    let sum=0,hi=0,k=0;for(let i=1;i<values.length;i+=4996){let a=values[i];sum+=a;hi=Math.max(hi,a);k++}
    return [w,h,Math.round(sum/k),hi,x.clientWidth,x.clientHeight]};
   return {view:[top.scrollWidth,top.scrollHeight,innerWidth,innerHeight],frame:$('sl-timeline').value,title:$('sl-title').innerText,scale:$('fl-current').innerText,camera:stat(a),viewing:stat(b)}
  });
  await snap('before');await click('#walk-in');
  try{await p.waitForSelector('#rostrum[open] #stage-curtain[hidden]',{state:'attached',timeout:16000})}catch(e){
   console.log(await p.locator('body').innerText());throw e
  }
  console.log(v,await look());await snap('entry');
  for(let i of m==='quick'?[4,13,17,19]:m==='inspect'?Array.from({length:19},(_,i)=>i+1):[5,7,9,16,3]){
   await sel(i);await snap(i,151);let rpt=await look();console.log(v,i,JSON.stringify(rpt))
  }
  await sel(8);
  await click('#sl-run');await wait(1361);await snap('play');
  console.log('run',JSON.stringify(await look()));
  await click('#sl-run');
  await click('#swap-focus');await snap('full',432);await click('#swap-focus');
  if(m==='studio'||m==='tour'){
   await sel(width>1200?8:18);
   if(width<=1200){
    await click('#who-watches [data-view="1"]');
    let touch=await ctx.newCDPSession(p);
    const send=(type,positions)=>touch.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:positions.map(([x,y],id)=>({x,y,id,radiusX:4,radiusY:4}))});
    const a=await p.locator('#birdseye').boundingBox();
    let x=a.x+a.width/2,y=a.y+a.height/2;
    await send('Start',[[x,y]]);
    for(let k=1;k<=14;k++)await send('Move',[[x-63*k/14,y-33*k/14]]);
    await send('End',[]);await snap('pan');
    await send('Start',[[x-30,y],[x+30,y]]);
    for(let k=1;k<11;k++)await send('Move',[[x-30-k*2,y],[x+30+k*2,y]]);
    await send('End',[]);await snap('pinch');await touch.detach();
    await click('#pose-reset');
    await click('[data-lens="0"]');
    await wait(86);
    let s=await p.locator('#fl-ratio').boundingBox();
    await p.touchscreen.tap(s.x+s.width*.85,s.y+s.height*.5)
   }else{
    await p.locator('#fl-ratio').press('PageDown');
    await p.locator('#fl-ratio').press('PageDown')
   }
   await snap('optic');let test=await look();console.log('CHANGED',JSON.stringify(test));assert.notEqual(test.scale,'100%');
   const d=p.waitForEvent('download',{timeout:16500});
   await click('#plan-paper');
   let file=await d;await file.saveAs(dst+'-slate.png');
   const slate=fs.readFileSync(dst+'-slate.png');
   console.log('Plate',file.suggestedFilename(),slate.readUInt32BE(16),slate.readUInt32BE(20));
   assert.equal(slate.readUInt32BE(16),3400);assert.equal(slate.readUInt32BE(20),2200);
   await wait(170);const after=await look();
   assert.deepEqual(test.camera.slice(0,2),after.camera.slice(0,2));assert.equal(test.frame,after.frame);
   await click('#sl-home');await wait(184);assert.equal((await look()).scale,'100%');
   await p.locator('#birdseye').focus();
   await p.keyboard.press('ArrowRight');await wait(78);assert.equal(+(await look()).frame,+test.frame+1);
   await click('#sl-repeat');await sel(7);
   await p.locator('#sl-timeline').fill('717');await wait(86);
   await click('#sl-run');await wait(880);await click('#sl-run');
   let next=+(await look()).frame;
   console.log('Looped at',next);assert.ok(next>=648&&next<716)
  }
  await click('#walk-home');
  await wait(461);
  assert.equal(errors.length,0);
  console.log('PASS',v);
  await ctx.close()
 }
}).catch(e=>{console.error(e);process.exitCode=1});
