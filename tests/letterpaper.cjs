/* 14 seconds in both directions. The files submitted here were created
 * by tests/survey.mjs. Each real download must be readable in a fresh visit. */
const {withChrome,open}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const [file='output/Whale.html',tag='vellum',sizes='1470x864,390x844',what='full']=process.argv.slice(2);
const {t,mask}=JSON.parse(fs.readFileSync('proof/real.json'));
const count=x=>x.reduce((s,k)=>s+k.toString(2).split('1').length-1,0);
withChrome(async b=>{
 for(let fmt of sizes.split(',')){
  const [w,h]=fmt.split('x').map(Number),tiny=w<925,touch=tiny||h<500;
  const dst='proof/'+tag+'-'+fmt+'-';
  const {ctx,page:p,errors}=await open(b,{w,h,load:file,touch,ctl:false,dpr:w<512?1.6:1});
  p.setDefaultTimeout(6280);
  const frame=p.frameLocator('#dispatch-frame'),wait=t=>p.waitForTimeout(t);
  const click=(s,start=p)=>start.locator(s)[touch?'tap':'click']();
  const grab=async(n,q=244)=>{
   await wait(q);
   await p.screenshot({path:dst+n+'.jpg',type:'jpeg',quality:94})
  };
  const dl=async(k,ext,name)=>{
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:12500}),click(k)]);
   const to=dst+name+'.'+ext;
   await d.saveAs(to);console.log('Print',d.suggestedFilename(),fs.statSync(to).size);
   return to
  };
  const read=()=>p.evaluate(()=>{
   const $=k=>document.getElementById(k),m=$('nightbook');
   const a=$('rt-keys'),tip=$('nb-alert');
   const r=k=>{const q=$(k).getBoundingClientRect();return [q.x,q.y,q.width,q.height].map(Math.round)};
   return {mode:m?.dataset.phase,view:[m.clientWidth,m.clientHeight,m.scrollWidth,m.scrollHeight],keys:r('rt-keys'),headline:r('rt-help'),last:r('rt-wav'),paper:r('rt-print'),time:$('rt-date').innerText+' '+$('rt-hour').innerText,count:parseInt($('rt-tally').textContent),warning:tip.hidden?'':tip.innerText}
  });
  const written=()=>p.waitForSelector('#nightbook[data-phase="write"] #rt-print',{state:'attached'});
  const add=async(i,j)=>{
   let a=await p.locator('#rt-keys').boundingBox();
   let x=a.x+(33.5+11*i-19.55)/170.9*a.width,y=a.y+(166.3+7.36*(9-j)-151)/90.3*a.height;
   if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
  };
  const put=async x=>{
   const [f]=await Promise.all([p.waitForEvent('filechooser'),click('#slot')]);
   await f.setFiles(x)
  };
  try{
   await click('#envelope');await frame.locator('#unseal').waitFor({timeout:14101});
   await click('#unseal',frame);await frame.locator('#overnight').waitFor({timeout:5131});
   await wait(1594);await click('#overnight',frame);
   await p.waitForSelector('#nightbook[open] #nb-prepare[hidden]',{state:'attached',timeout:9200});
   await click('#nb-stamp');await p.waitForSelector('#print-display:not([hidden])');
   await grab('ticket',896);
   console.log('ticket',fmt,JSON.stringify(await read()));
   await click('#nb-duet');await written();await grab('desk');
   let now=await read();console.log('Desk',fmt,JSON.stringify(now));
   assert.equal(now.count,0);assert.equal(now.view[0],now.view[2]);assert(!now.warning);
   if(what!=='fit'){
    await add(0,9);await add(3,7);await add(13,0);await add(4,3);
    assert.equal((await read()).count,4);
    await click('#rt-undo');assert.equal((await read()).count,3);
    await add(13,0);assert.equal((await read()).count,2);
    if(w<640&&h>w){
     await click('#rt-size');await grab('firsthalf');
     await click('#rt-turn');await grab('secondhalf');
     await add(10,4);assert.equal((await read()).count,3);await click('#rt-size')
    }
    await click('#rt-clear');assert.equal((await read()).count,0);
    await p.locator('#rt-keys').focus();await p.keyboard.press('Home');
    for(let n of '265798')await p.keyboard.press(n);
    let q=await read();assert.equal(q.count,6);
    await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowDown');await p.keyboard.press('Space');
    assert.equal((await read()).count,7);await p.keyboard.press('Meta+z');
    assert.equal((await read()).count,6);await grab('six');
   }
   await click('#rt-seed');await grab('demo',983);
   let test=await read();assert.equal(test.count,15);
   await click('#rt-only');
   await click(w<=964||h/w>1?'#rt-see':'#rt-press');
   await p.waitForSelector('#glass-eye[open]');await grab('a4');await click('#lo-fold');
   if(what!=='fit'){
    await click('#rt-go');await grab('first',1007);
    if(what==='whole'){await grab('second',7356);await wait(6191);assert((await p.innerText('#rt-go')).includes('听一来'))}
    else await click('#rt-go');
    let original=await dl('#rt-wav','wav','mine');
    assert.equal(fs.statSync(original).size,44+14*48000*4);
    let mine=await dl('#rt-pdf','pdf','score');
    assert(fs.statSync(mine).size>500000);
    await click('#nb-home');await wait(115);assert.equal((await read()).mode,'print');
    await click('#nb-duet');assert.equal((await read()).count,test.count);
    await click('#rt-clear');let blank=await dl('#rt-pdf','pdf','blank');
    await click('#nb-home');await click('#nb-home');
    await put(mine);await written();await grab('restore',939);
    assert.equal((await read()).count,test.count);
    let back=await dl('#rt-wav','wav','reply');assert(fs.readFileSync(back).equals(fs.readFileSync(original)));
    await click('#nb-home');await click('#nb-home');
    await put('proof/bent-0.jpg');await written();await grab('photo',1034);
    let photo=await read();console.log('Optical',fmt,photo.time,photo.count,photo.warning);
    assert.equal(photo.time,t.day+' '+t.clock);assert.equal(photo.count,count(mask));
    let one=await dl('#rt-wav','wav','photo');
    await click('#nb-home');await put('proof/real-page.pdf');await written();
    let two=await dl('#rt-wav','wav','paper');
    assert(fs.readFileSync(one).equals(fs.readFileSync(two)));
    await click('#nb-home');await put(blank);await written();await wait(426);
    assert.equal((await read()).count,0);assert.equal((await read()).time,now.time);
    await click('#nb-home');await click('#nb-home');
    await put({name:'copy.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 test header')});await wait(330);
    let odd=await read();assert(odd.warning.includes('A4'));
   }else{await click('#nb-home');await click('#nb-home')}
   await click('#nb-home');await wait(368);await click('#shore',frame);
   await wait(401);assert.deepEqual(errors,[]);console.log('PASS',fmt)
  }catch(e){
   console.log('FAIL',fmt,JSON.stringify(await read()));await grab('fail',121);
   throw e
  }finally{await ctx.close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1})
