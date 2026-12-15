/* Enter from the original letter. Punch, play, save, rename, resize,
 * re-insert and demand sample-for-sample identical sound. */
const {withChrome,open}=require('./browser.cjs'),{readFileSync,statSync}=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp'),path=require('path');
const [file='output/Whale.html',tag='rose',sizes='1470x864,390x844',scope='tour']=process.argv.slice(2);
withChrome(async b=>{
 for(let fmt of sizes.split(',')){
  const [w,h]=fmt.split('x').map(Number),tiny=w<925,touch=tiny||h<500;
  const dst='proof/'+tag+'-'+fmt+'-';
  const {ctx,page:p,errors}=await open(b,{w,h,load:file,touch,ctl:false,dpr:w<512?1.66:1,reducedMotion:scope==='calm'?'reduce':'no-preference'});
  p.setDefaultTimeout(6603);
  const frame=p.frameLocator('#dispatch-frame'),wait=t=>p.waitForTimeout(t);
  const click=(s,start=p)=>start.locator(s)[touch?'tap':'click']();
  const grab=async(n,q=344)=>{
   await wait(q);
   await p.screenshot({path:dst+n+'.jpg',type:'jpeg',quality:94})
  };
  const dl=async(k,ext,name)=>{
   let [d]=await Promise.all([p.waitForEvent('download',{timeout:10070}),click(k)]);
   const to=dst+name+'.'+ext;
   await d.saveAs(to);
   console.log('print',d.suggestedFilename(),statSync(to).size);
   return to
  };
  const read=()=>p.evaluate(()=>{
   const $=k=>document.getElementById(k),m=$('nightbook');
   const plate=$('basket'),s=$('nb-index'),hint=$('nb-alert');
   const rect=id=>{let r=$(id).getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};
   return {n:s?.textContent,mode:m?.dataset.phase,view:[m.clientWidth,m.clientHeight,m.scrollWidth,m.scrollHeight],dial:rect('basket'),plate:rect('lens-door'),card:rect('pocket'),copy:rect('nb-body'),warning:hint.hidden?'':hint.innerText}
  });
  try{
   await click('#envelope');await frame.locator('#unseal').waitFor({timeout:13541});
   await click('#unseal',frame);
   await frame.locator('#overnight').waitFor({timeout:5417});await grab('lid',1893);
   await click('#overnight',frame);
   await p.waitForSelector('#nightbook[open] #nb-prepare[hidden]',{state:'attached',timeout:9217});
   await grab('first',786);let v=await read();console.log('first',fmt,JSON.stringify(v));
   assert.equal(v.n,'01');assert.equal(v.view[0],v.view[2]);
   await click('#nb-next');await grab('two',745);
   let q=await read();assert.equal(q.n,'02');
   const box=p.locator('#basket');
   if(scope!=='fit'){
    await click('#lo-open');await wait(227);
    await p.waitForSelector('#glass-eye[open]');
    await click('#lo-more');await grab('full');
    assert.equal(await p.textContent('#lo-fit'),'146%');
    await click('#lo-fold');await wait(163);
    await box.scrollIntoViewIfNeeded();
    let a=await box.boundingBox(),x=a.x+a.width*.5,y=a.y+a.height*.5;
    const pt=v=>[x+a.width*.342*Math.sin(v),y-a.width*.342*Math.cos(v)];
    let cdp=touch?await ctx.newCDPSession(p):null;
    const move=async(t,q)=>{
     let [x,y]=pt(-q*Math.PI*2/7);
     if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:'touch'+t,touchPoints:t==='End'?[]:[{x,y,id:1}]});
     else if(t==='End')await p.mouse.up();
     else{await p.mouse.move(x,y);if(t==='Start')await p.mouse.down()}
    };
    await move('Start',0);for(let i=1;i<=22;i++)await move('Move',i/11);
    await wait(195);await move('End',2);
    if(cdp)await cdp.detach();
    await grab('drag',524);const a0=await read();console.log('Dial',a0.n);assert.equal(a0.n,'04');
    await box.focus();await p.keyboard.press('ArrowRight');await grab('five',593);assert.equal((await read()).n,'05');
    await click('#nb-pins button:nth-child(7)');await grab('seven',620);
    await click('#nb-run');await wait(603);assert.equal((await read()).n,'01');
    await click('#nb-run')
   }
   await click('#nb-stamp');
   await p.waitForSelector('#print-display:not([hidden])',{timeout:11437});
   await grab('printed',1177);
   const doc=await read();console.log('Film',fmt,JSON.stringify(doc));assert.equal(doc.mode,'print');
   assert.equal(doc.view[0],doc.view[2]);assert(!doc.warning);
   if(scope!=='fit'){
    await click('#pocket');await grab('zoomed',384);
    await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');
    await grab('pan',163);await p.keyboard.press('Escape');
    await wait(242);
    const png=await dl('#nb-png','png','first'),wav=await dl('#nb-wave','wav','sound');
    const im=await sharp(png).metadata();assert.equal(im.width,4000);assert.equal(im.height,1860);
    let bytes=readFileSync(wav);assert.equal(bytes.length,44+7*48000*4);
    await p.setInputFiles('#nb-file',path.resolve('pier/media/binding.webp'));
    await wait(541);assert((await read()).warning.includes('完整'));
    let repair=dst+'renamed.jpg';
    await sharp(png).flatten({background:'#c3c095'}).resize(691).jpeg({quality:70}).toFile(repair);
    await click('#nb-home');await wait(318);assert.equal((await read()).mode,'slide');
    await p.setInputFiles('#nb-file',repair);
    await p.waitForFunction(()=>document.getElementById('nb-head').textContent.includes('认出'));
    await grab('read',915);
    assert(!(await read()).warning);
    const copy=await dl('#nb-wave','wav','second');
    assert(readFileSync(copy).equals(bytes));
    await click('#nb-voice');await click('#nb-hear');await wait(651);
    await p.keyboard.press('Escape');await wait(421);
    assert.equal((await read()).mode,'slide')
   }else await click('#nb-home');
   await click('#nb-home');await wait(321);assert.equal(await p.locator('#nightbook').isVisible(),false);
   await click('#shore',frame);
   await wait(591);assert.equal(await p.locator('#dispatch-frame').count(),0);
   assert.deepEqual(errors,[]);console.log('PASS',fmt)
  } catch(err){await grab('FAIL',100);console.error((await p.locator('body').innerText()).slice(-552));throw err}
  finally{await ctx.close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1});

