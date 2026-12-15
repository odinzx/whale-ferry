/* A delayed texture may finish after the next visit. Also exercise the
 * still contact sheet after a missing and a lost WebGL context. */
const {withChrome}=require('./browser.cjs');
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
const [file='output/Whale-Book.html',tag='frames']=process.argv.slice(2);
withChrome(async b=>{
 const ctx=await b.newContext({offline:true,acceptDownloads:true,viewport:{width:1365,height:813}});
 const p=await ctx.newPage();
 let errors=[];
 p.on('pageerror',e=>{errors.push(String(e));console.log('ERROR',e.stack?.slice(0,620))});
 p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
 p.setDefaultTimeout(8600);
 await p.addInitScript(()=>{
  let orig=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(type,opts){
   if(type==='webgl2'&&window.black)return null;
   const c=orig.call(this,type,opts);
   if(type==='webgl2'&&c)window.mostRecent=c;
   return c
  };
  const real=Image.prototype.decode;
  Image.prototype.decode=function(){
   const a=real.call(this);
   const t=window.holdNext;
   if(!t)return a;
   window.holdNext=false;
   return Promise.all([a,new Promise(done=>{window.releaseFilm=done})]).then(()=>undefined)
  }
 });
 const led=s=>p.locator(s).click(),wait=t=>p.waitForTimeout(t);
 const snap=async n=>{await p.screenshot({path:'proof/'+tag+'-'+n+'.jpg',quality:89})};
 const open=()=>led('#walk-in'),shut=()=>p.waitForSelector('#rostrum:not([open])',{state:'attached'});
 const ready=()=>p.waitForSelector('#rostrum[open] #stage-curtain[hidden]',{state:'attached'});
 const which=()=>p.evaluate(()=>[...['sl-number','sl-title','sl-time','fl-current'].map(k=>document.getElementById(k).textContent),document.getElementById('birdseye').width]);
 try{
  await p.goto(pathToFileURL(path.resolve(file)).href);
  await p.waitForSelector('#walk-in');await wait(508);
  await p.evaluate(()=>window.black=true);
  await open();await p.waitForSelector('#alert:not([hidden])',{state:'visible'});
  await shut();assert((await p.innerText('#alert')).includes('立体片场'));
  await snap('dark');await led('#forward');
  await p.evaluate(()=>{window.black=false;window.holdNext=true});
  await open();await p.waitForFunction(()=>!!window.releaseFilm);
  await snap('wait');await led('#studio-cancel');await shut();
  await open();await ready();
  await led('#scene-faces button:nth-child(13)');await wait(270);
  const shot=await which();assert.equal(shot[0],'13');await snap('second');
  await p.evaluate(()=>window.releaseFilm());await wait(836);
  assert.deepEqual(shot,await which());await snap('match');
  await p.evaluate(()=>window.mostRecent.getExtension('WEBGL_lose_context').loseContext());
  await shut();assert((await p.innerText('#alert')).includes('立体片场'));
  await snap('lost');await open();await ready();
  const other=await which();assert.equal(other[0],'13');await snap('again');
  await led('#walk-home');await shut();
  await led('#later');await p.waitForSelector('body[data-page="1"]',{state:'attached'});
  await snap('next');
  await led('#earlier');await p.waitForSelector('#walk-in');
  await p.evaluate(()=>{let $=k=>document.getElementById(k);$('walk-in').click();$('studio-cancel').click()});
  await wait(388);await shut();assert.equal(await p.locator('html.in-studio').count(),0);
  console.log('Restored after missing context, slow texture, real context loss, immediate return',shot,other);
  assert.deepEqual(errors,[]);
  console.log('PASS')
 }catch(e){await snap('problem');throw e}
 finally{await ctx.close()}
}).catch(e=>{console.error(e);process.exitCode=1})
