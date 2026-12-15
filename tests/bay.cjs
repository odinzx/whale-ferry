const {withChrome,open}=require('./browser.cjs'),fs=require('fs'),assert=require('assert/strict');
const [file='output/portA.html',tag='port1',list='desk,phone',debug='1',tasks='full']=process.argv.slice(2);
const sizes={desk:[1580,913],book:[834,1112],phone:[390,844],pad:[1180,820],small:[320,568],compact:[1024,768],wide:[1970,729],short:[812,375],tall:[430,932],flat:[1420,838],reduce:[1360,784],flatphone:[392,836],square:[900,901],land:[880,634],tiny:[547,435],mouse:[932,915]};
withChrome(async b=>{
 for(let variant of list==='all'?Object.keys(sizes):list.split(',')){
  const [w,h]=sizes[variant],album=variant.startsWith('flat'),ctl=debug==='1'&&!album;
  const {ctx,page:p,errors,latency}=await open(b,{w,h,load:file,ctl,touch:w<h||h<=429,dpr:w<450?1.6:1,album,privateMode:album,reducedMotion:variant==='reduce'?'reduce':'no-preference'});
  if(!ctl)console.log('Boot',variant,Math.round(latency));
  const delay=t=>p.waitForTimeout(t),click=sel=>p.locator(sel).first().click({timeout:4600});
  const take=async (suffix,wait=0)=>{
   if(wait)await delay(wait);
   await p.screenshot({path:`proof/${tag}-${variant}-${suffix}.jpg`,quality:94,timeout:6200})
  };
  const stats=()=>p.evaluate(()=>{
   let ids=['#start','#wander','#envelope','#feature','#shelf','#keeper','#home','#sound','#full','[data-act=help]'];
   let hidden=[],space=[];
   for(let id of ids){let e=document.querySelector(id),r=e.getBoundingClientRect();
    if(!r.width)continue;
    let p=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
    if(!e.contains(p))hidden.push(id+' blocked by '+(p?.id||p?.className||p?.tagName));
    if(r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight)hidden.push(id+' clipped');
    if(!e.closest('header'))space.push([id,r]);
   }
   for(let [i,[id,r]] of space.entries())for(let [e,b] of space.slice(i+1)){
    if(Math.min(r.right,b.right)>Math.max(r.left,b.left)+3&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)+3)hidden.push(id+' crosses '+e)
   }
   let h=window.nightshift;
   return {hidden,offline:navigator.onLine,flat:document.body.hasAttribute('data-fallback'),res:h?.harbor?.sea?.actual}
  });
  await take('cover',variant==='reduce'?422:1830);
  console.log(variant,JSON.stringify(await stats()));
  if(tasks==='cover'){await ctx.close();continue}
  await click('#keeper');await take('time',1281);
  if(!album){await click('#weather');await take('night',1132)}else assert.equal(await p.locator('#weather').isVisible(),false);
  if(tasks==='full'&&!album){
   if(variant!=='reduce'){
    await p.mouse.move(w*.063,h*.274);await p.mouse.down();
    for(let i=0;i<=22;i++)await p.mouse.move(w*(.064+i/36),h*(.378+.156*Math.sin(i*.447+.14)),{steps:2});
    await p.mouse.up();await take('sweep',151);
    for(let x of [.1,.2,.36,.62,.84])await p.mouse.click(w*x,h*.932);
    await take('ripples',359)
   }
   await p.mouse.move(w*.89,h*.06);
   const [dl]=await Promise.all([p.waitForEvent('download',{timeout:11244}),click('#quiet-picture')]);
   assert.equal(await dl.failure(),null);const out=`proof/${tag}-${variant}-framed.png`;await dl.saveAs(out);
   console.log('PNG',dl.suggestedFilename(),fs.statSync(out).size);
  }
  await p.keyboard.press('Escape');await delay(366);
  await click('#shelf');await take('base',578);await click('#files button[data-piece="1"]');await take('poster',542);
  await p.keyboard.press('Escape');await delay(227);
  await click('#envelope');
  const f=p.frameLocator('#dispatch-frame');
  await f.locator('#wind').waitFor({state:'visible',timeout:12725});
  await take('letter',1131);
  await f.locator('#unseal').click();await f.locator('#shore').waitFor({state:'visible',timeout:5517});await take('inscribe',1730);
  await f.locator('#shore').click();await delay(314);
  assert.equal(await p.locator('#dispatch-frame').count(),0);
  if(tasks==='full'||tasks==='film'){
   await click('#feature');await take('film',1156);
   console.log('Film',await p.locator('video').first().evaluate(v=>[v.duration,v.currentTime,v.readyState,v.error?.message]));
   await click('#leave-bioscope');
   await click('#wander');await take('depart',1484);
   await click('#back');await take('return',1351);
   await click('#start');await take('intro',1242)
  }
  console.log('END',variant,errors.length);await ctx.close();assert.equal(errors.length,0)
 }
}).catch(e=>{console.error(e);process.exit(1)})
