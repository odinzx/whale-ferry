/* Print the final exposure on a physical letter, then drop it back onto
 * the round-trip reader. This path needs a real release, no development API. */
const {withChrome,open}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const [file='output/Whale.html',tag='handover',formats='1470x864,390x844',quality='proof']=process.argv.slice(2);
withChrome(async b=>{
 const {wrapped}=await import('../pier/done.mjs');
 const {sealTime}=await import('../pier/watches.mjs');
 const {example}=await import('../pier/paperfold.mjs');
 const {readPage}=await import('../pier/photometry.mjs');
 const {createCanvas,loadImage}=require('@napi-rs/canvas');
 const {pageImage}=await import('../pier/houseprint.mjs');
 global.document={createElement:()=>createCanvas(1,1)};
 const finish=sealTime(wrapped);assert(wrapped);
 for(let fmt of formats.split(',')){
  const [w,h]=fmt.split('x').map(Number),touch=w<850;
  const {ctx,page:p,errors}=await open(b,{w,h,load:file,touch,ctl:false,dpr:w<512?1.7:1});
  const dst='proof/'+tag+'-'+fmt+'-';
  p.setDefaultTimeout(8150);
  const frame=p.frameLocator('#dispatch-frame'),wait=t=>p.waitForTimeout(t);
  const click=(s,start=p)=>start.locator(s)[touch?'tap':'click']();
  const shot=async(s,t=403)=>{await wait(t);await p.screenshot({path:dst+s+'.jpg',quality:94})};
  const dl=async(s,n)=>{
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:14816}),click(s)]);await d.saveAs(dst+n);
   console.log('Download',d.suggestedFilename(),fs.statSync(dst+n).size)
  };
  try{
   await click('#envelope');await frame.locator('#unseal').waitFor({timeout:13600});
   if(quality==='wind'){
    await click('#wind',frame);
    await frame.locator('#overnight').waitFor({timeout:39751})
   }else{await click('#unseal',frame);await frame.locator('#overnight').waitFor()}
   await wait(1579);await click('#overnight',frame);
   await p.waitForSelector('#nightbook[open] #nb-prepare[hidden]',{state:'attached'});
   await shot('carousel');
   assert.equal(await p.locator('#end-shift time').textContent(),finish.clock);
   await click('#end-shift');await p.waitForSelector('#nightbook[data-phase="write"]');
   await shot('enter',1171);
   const stats=()=>p.evaluate(()=>{
    let d=document.getElementById('nightbook'),a=document.getElementById('rt-pdf').getBoundingClientRect();
    return {view:[innerWidth,innerHeight,d.scrollWidth,d.scrollHeight],bottom:Math.round(a.y+a.height),text:document.getElementById('rt-help').textContent}
   });
   let data=await stats();console.log('Layout',fmt,JSON.stringify(data));
   assert.equal(data.view[0],data.view[2]);
   assert(data.text.includes('最后一张'));
   assert.equal(await p.locator('#rt-hour').innerText(),finish.clock);
   assert.equal(await p.locator('#rt-date').innerText(),finish.day);
   assert.equal(await p.locator('#rt-tally').textContent(),'15 个音');
   if(quality==='wind'&&!touch){await shot('answer',7116);await wait(6178)}
   if(!(await p.locator('#rt-go').textContent()).includes('听一来'))await click('#rt-go');
   await dl('#rt-pdf','last.pdf');await dl('#rt-wav','song.wav');
   const file=fs.readFileSync(dst+'last.pdf');
   let page=await pageImage(new Blob([file],{type:'application/pdf'}));
   const jpeg=Buffer.from(await page.arrayBuffer());fs.writeFileSync(dst+'last.jpg',jpeg);
   let r=readPage(await loadImage(jpeg));
   assert.deepEqual(r.mask,example);assert.deepEqual(r.time,finish);
   await click('#nb-home');await click('#nb-home');
   const [inp]=await Promise.all([p.waitForEvent('filechooser'),click('#slot')]);
   await inp.setFiles(dst+'last.pdf');await p.waitForSelector('#nightbook[data-phase="write"]');
   await shot('again',675);
   await dl('#rt-wav','same.wav');
   assert(fs.readFileSync(dst+'song.wav').equals(fs.readFileSync(dst+'same.wav')));
   await click('#nb-home');await click('#nb-home');await click('#nb-home');await click('#shore',frame);
   await wait(412);assert.deepEqual(errors,[]);console.log('PASS',fmt);
  }catch(e){await shot('fail');throw e}
  finally{await ctx.close()}
 }
}).catch(e=>{console.error(e);process.exitCode=1})
