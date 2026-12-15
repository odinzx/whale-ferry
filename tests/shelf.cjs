/* Check all five local objects with networking off. Tests must not write in
 * or change the published folder. */
const {withChrome,open}=require('./browser.cjs'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [file='output/Whale.html',tag='shelf',list='1470x864,390x844',mode='full']=process.argv.slice(2);
const files=['Whale.usdz','Whale-Poster.jpg','Whale-Wallpaper.jpg','Whale-Book.html','Whale-Workshop.zip'];
withChrome(async b=>{
 for(let fmt of list.split(',')){
  const [w,h]=fmt.split('x').map(Number);
  const {page:p,ctx,errors}=await open(b,{w,h,ctl:false,load:file,touch:w<600||h<461,album:mode==='album'});
  const click=s=>p.locator(s).first().click({timeout:4800}),wait=t=>p.waitForTimeout(t);
  const take=async (n,delay=506)=>{await wait(delay);await p.screenshot({path:'proof/'+tag+'-'+fmt+'-'+n+'.jpg',quality:92})};
  const sets=[];
  const test=async target=>{
   let [pp]=await Promise.all([ctx.waitForEvent('page',{timeout:5907}),click(target)]);
   const logs=[];
   pp.on('pageerror',e=>logs.push(e.stack));
   await pp.waitForSelector('#leaf-0 .side',{timeout:8603});
   assert.equal(await pp.evaluate(()=>opener===null),true);
   assert(pp.url().includes(files[3]));
   await pp.click('#chapters');await pp.waitForTimeout(614);
   const m=await pp.locator('#catalog').evaluate(el=>[el.clientWidth-el.scrollWidth,el.clientHeight-el.scrollHeight]);
   assert.equal(m[0],0);
   await pp.screenshot({path:'proof/'+tag+'-'+fmt+'-catalog.jpg',quality:94});
   await pp.click('#contents button:last-child');await pp.waitForTimeout(750);
   const q=await pp.evaluate(()=>[innerWidth,innerHeight,document.body.scrollWidth,document.body.scrollHeight]);
   assert.equal(q[0],q[2]);assert.equal(await pp.locator('#leaf-6').isVisible(),true);
   await pp.screenshot({path:'proof/'+tag+'-'+fmt+'-leaves.jpg',quality:94});
   console.log('Book',fmt,m,q);
   await pp.close();assert.deepEqual(logs,[])
  };
  await click('#shelf');await wait(425);
  for(let i of [0,1,2,3,4]){
   const id='#files button[data-piece="'+i+'"]';
   if(i)await click(id);
   await p.waitForFunction(()=>{let e=document.getElementById('artifact');return e.complete&&e.naturalWidth>0});
   let name=files[i],source=path.resolve(path.dirname(file),name);
   for(let s of ['#item-sample','#object-link']){
    let a=p.locator(s);
    assert.equal(await a.getAttribute('href'),name);
    if(i>0&&i<4)assert.equal(await a.getAttribute('target'),'_blank');
    else assert.equal(await a.getAttribute('download'),name)
   }
   let stats=await p.evaluate(()=>{
    let m=document.querySelector('#collection'),l=document.querySelector('#object-link').getBoundingClientRect();
    return [m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight,Math.round(m.getBoundingClientRect().bottom-l.bottom),Math.round(m.scrollTop)]
   });
   sets.push(stats);assert.equal(stats[0],0);
   if(i===3||i===0||i===4)await take(i);
   if(i===3){
    await test(w<800?'#object-link':'#item-sample')
   }else if(i===1||i===2){
    if(mode==='full'||(mode==='links'&&fs.existsSync(source))){
     let [pp]=await Promise.all([ctx.waitForEvent('page',{timeout:5907}),click('#object-link')]);
     await pp.waitForFunction(()=>document.images[0]?.naturalWidth>0);
     const im=await pp.evaluate(()=>[document.images[0].naturalWidth,document.images[0].naturalHeight]);
     assert.deepEqual(im,i===1?[4096,6144]:[5120,3200]);
     console.log('Full resolution',name,im);
     await pp.close()
    }
   }else if(mode==='full'||(mode==='links'&&fs.existsSync(source))){
    assert(fs.existsSync(source),name);
    let [dl]=await Promise.all([p.waitForEvent('download',{timeout:6206}),click('#object-link')]);
    assert.equal(await dl.failure(),null);
    const d=await dl.path();
    assert.equal(fs.statSync(d).size,fs.statSync(source).size);
    assert(fs.readFileSync(d).equals(fs.readFileSync(source)));
    console.log('Same file',dl.suggestedFilename(),fs.statSync(d).size)
   }
  }
  await p.keyboard.press('Escape');await wait(365);
  await click('[data-act="help"]');await click('button[data-act="chapter"][data-id="1"]');
  await take('making');
  const btn=p.locator('.leaf-visit');
  assert.equal(await btn.getAttribute('href'),files[3]);
  if(mode==='full')await test('.leaf-visit');
  await p.keyboard.press('Escape');
  console.log('Shelf',fmt,JSON.stringify(sets),errors.length);
  await ctx.close();assert.deepEqual(errors,[])
 }
}).catch(e=>{console.error(e);process.exit(1)})

