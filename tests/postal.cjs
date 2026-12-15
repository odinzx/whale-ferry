const {withChrome,open}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const [load='output/boxreal.html',tag='postal1',suite='desk',ctl='0']=process.argv.slice(2);
const panes={desk:[1456,863],phone:[390,844],quiet:[924,624],short:[852,393],tiny:[320,568],compact:[963,719]};
const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
function extract(source){
 const line=source.match(/<script id="stamp".*?>([^<]{1,99000})<\/script>/);
 if(!line)throw Error('stamp');
 return JSON.parse(Buffer.from(line[1],'base64').toString())
}
withChrome(async b=>{
 for(let which of suite==='all'?Object.keys(panes):suite.split(',')){
  const [w,h]=panes[which],fl=which==='quiet';
  const {ctx,page:p,errors,alerts}=await open(b,{w,h,dpr:w<500?1.64:1,touch:w<901,album:fl,privateMode:fl,reducedMotion:fl?'reduce':'no-preference',ctl:+ctl&&!fl,load});
  const requests=[];p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  const shot=async(name,ms=416)=>{
   await wait(ms);await p.screenshot({path:'proof/'+tag+'-'+which+'-'+name+'.jpg',quality:94})
  };
  p.setDefaultTimeout(6578);const fire=sel=>p.locator(sel).first().click();
  const fixture={post:'碰不到的紫色的花7821',mask:7,stamped:true,score:[2,3,41,1,15,0,1,9,1,2,0,7,0,54,1,1]};
  if(!fl&&['desk','phone','tiny'].includes(which)){
   await p.evaluate(a=>localStorage.setItem('whalefall.063.log.v1',JSON.stringify(a)),fixture);
   await p.reload();await p.waitForSelector('body:not([data-loading])',{state:'attached',timeout:17773})
  }
  try{
   await fire('[data-act=help]');await shot('book',475);
   await fire('#parcel-book');
   await p.waitForSelector('#dispatch[data-sent]',{timeout:10000});
   let f=p.frameLocator('#dispatch-frame'),click=sel=>f.locator(sel).first().click();
   console.log('enter',which,await f.locator('body').evaluate(e=>Object.keys(e.dataset)));
   await shot('blank',872);
   let who='小野 & 星星🌙',sign='旅人<晨曦>',line='鲸有两个家。\n一个在海里，\n另一个在你的枕边。';
   if(which==='desk')line='</script><b>海边没有坏天气</b>🌅';
   if(which==='tiny')who='🐬鲸鱼和两颗小星星呀';
   const put=(key,s)=>f.locator('#'+key).fill(s);
   await put('to',who);await put('from',sign);await put('message','作废的草稿编号VMO67');
   await put('message',line);
   if(which==='desk')await click('[data-score=orbit]');
   else await click('[data-score=words]');
   await shot('author',746);
   await click('#preview');await shot('preview',1010);
   await click('#wind');await wait(858);
   assert((await f.locator('#seek').inputValue())>.7);
   await click('[data-view=music]');await shot('song',652);
   await click('[data-view=letter]');await shot('carved',1549);
   await click('#write');
   const saved=p.waitForEvent('download',{timeout:7055});await click('#keep');
   let job=await saved,file='proof/'+tag+'-'+which+'-saved.html';
   await job.saveAs(file);
   const source=fs.readFileSync(file,'utf8'),a=extract(source);
   const stamp=source.match(/<script id="stamp".*?>([^<]+)<\/script>/)[1];
   console.log(which,source.length,'bytes',job.suggestedFilename(),JSON.stringify(a));
   assert.equal(a.author,false);assert.equal(a.embedded,false);assert.equal(a.note.to,who);
   assert.equal(a.note.line,line);assert.equal(a.note.from,sign);
   assert.deepEqual(Object.keys(a.note).sort(),['from','line','score','to']);
   if(which==='desk')assert.deepEqual(a.note.score,fixture.score);
   const rest=source.replace(stamp,'');assert(!/VMO67|紫色的花7821|爷爷奶奶|<b>海边没有坏天气|旅人<晨曦>|睡醒的你/.test(rest));
   const out=JSON.parse(fs.readFileSync(load,'utf8').split('<script type="application/json" id="cargo">')[1].split('</script>')[0]).paper.replace('%%SEVEN_SECONDS%%','');
   assert(rest===out,'only the stamp may change');
   await click('#leave');await p.waitForSelector('#book[open]');
   assert.equal(await p.locator('#dispatch iframe').count(),0);
   await fire('#parcel-book');await p.waitForSelector('#dispatch[data-sent]');
   f=p.frameLocator('#dispatch-frame');assert.equal(await f.locator('#message').inputValue(),line);
   await click('#leave');await fire('#book [data-act=close]');await fire('#wander');
   await p.waitForSelector('#roam [data-act=piano]',{state:'visible'});
   if(+ctl&&!fl)assert(!(await p.evaluate(()=>nightshift.frozen)));
   await p.goto(pathToFileURL(path.resolve(file)).href);
   await p.waitForSelector('body:not([data-loading])',{state:'attached'});
   await shot('open',1073);
   assert.equal(await p.locator('#addressee').innerText(),who);
   assert.equal(await p.locator('#sender').innerText(),sign);
   assert.equal(await p.locator('#write').isVisible(),false);
   assert.equal(await p.evaluate(()=>window.bench||window.nightshift||null),null);
   await fire('#unseal');await wait(1504);
   await fire('#credit');assert.equal(await p.locator('#inscription').textContent(),line);
   await shot('large');await fire('#fold');await fire('#toggle');await wait(411);
   assert.equal(await p.locator('#toggle').getAttribute('title'),'暂停');
   assert.equal(errors.length,0);assert.deepEqual(requests,[]);
   console.log('PASS',which)
  }catch(e){await shot('error',50);throw e}finally{await ctx.close()}
 }
}).catch(e=>{console.error(e.message.slice(0,873),e.stack?.slice(0,362));process.exit(1)})
