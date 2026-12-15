const {withChrome,open}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const [load='output/Whale.html',tag='walnut',sizes='1470x864,390x844',mode='normal']=process.argv.slice(2);
withChrome(async b=>{
 for(let fmt of sizes.split(',')){
  const [w,h]=fmt.split('x').map(Number),fl=mode==='flat';
  const {ctx,page:p,errors}=await open(b,{w,h,dpr:w<500?1.4:1,ctl:false,touch:w<801,album:fl,load});
  const root='proof/'+tag+'-'+fmt,wait=t=>p.waitForTimeout(t);
  const take=async (name,ms=461)=>{await wait(ms);await p.screenshot({path:root+'-'+name+'.jpg',quality:94})};
  p.setDefaultTimeout(8800);
  const fire=q=>p.locator(q).first().click();
  const custom=[2,3,41,1,15,0,1,9,1,2,0,7,0,54,1,1];
  if(mode==='chords'){
   await p.evaluate(score=>localStorage.setItem('whalefall.063.log.v1',JSON.stringify({post:'明信片',mask:7,stamped:true,score})),custom);
   await p.reload();await p.waitForSelector('body:not([data-loading])',{state:'attached',timeout:17823})
  }
  await fire('[data-act=help]');await fire('#parcel-book');
  await p.waitForSelector('#dispatch[data-sent]',{timeout:14885});
  const f=p.frameLocator('#dispatch-frame'),pick=q=>f.locator(q),click=q=>pick(q).click();
  await pick('#cast').waitFor({state:'visible'});await wait(851);
  await pick('#message').fill('');assert(await pick('#keep').isDisabled()&&await pick('#cast').isDisabled());
  const entry={to:'清晨',from:'昨夜',message:'你把灯关掉以后，\n鲸就把它衔走了。'};
  for(let [k,s] of Object.entries(entry))await pick('#'+k).fill(s);
  await click('[data-score="'+(mode==='chords'?'orbit':'words')+'"]');
  await take('words',649);
  const overflow=await pick('#author').evaluate(el=>[el.clientWidth-el.scrollWidth,el.clientHeight-el.scrollHeight,el.scrollTop]);
  const save=async (id,name)=>{
   const [d]=await Promise.all([p.waitForEvent('download',{timeout:10936}),click('#'+id)]);
   assert.equal(await d.failure(),null);await d.saveAs(root+name);
   console.log(fmt,id,overflow,d.suggestedFilename(),fs.statSync(root+name).size)
  };
  await save('cast','.usdz');await take('sent',362);
  await save('keep','.html');
  const stamp=fs.readFileSync(root+'.html','utf8').match(/<script id="stamp".*?>([^<]{1,99999})<\/script>/)[1];
  const note=JSON.parse(Buffer.from(stamp,'base64').toString('utf8')).note;
  assert.equal(note.to,entry.to);assert.equal(note.line,entry.message);
  if(mode==='chords')assert.deepEqual(note.score,custom);
  fs.writeFileSync(root+'.json',JSON.stringify(note.score));
  if(mode==='normal'){
   await pick('#message').fill('早');await save('cast','-early.usdz');
   await save('keep','-early.html');
   const again=fs.readFileSync(root+'-early.html','utf8').match(/<script id="stamp".*?>([^<]{1,99999})<\/script>/)[1];
   const n2=JSON.parse(Buffer.from(again,'base64').toString('utf8')).note;
   assert.notDeepEqual(n2.score,note.score);fs.writeFileSync(root+'-early.json',JSON.stringify(n2.score))
  }
  await click('#leave');await p.waitForSelector('#book[open]');
  await ctx.close();assert.deepEqual(errors,[])
 }
}).catch(e=>{console.error(e);process.exit(1)})

