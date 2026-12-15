const {open,withChrome}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const [file='output/iris.html',name='booth',set='all',final='0',video='some']=process.argv.slice(2);
const screens=set==='all'?[[1480,844],[390,844,1],[1024,750],[844,390,1],[320,590,1]]:set==='desk'?[[1440,900]]:set==='phone'?[[390,844,1]]:[set.split('x').map(Number)];
withChrome(async b=>{
 for(const [w,h,m] of screens){
  const id=name+w+'x'+h;
  const {ctx,page:p,errors,alerts}=await open(b,{w,h,touch:!!m,dpr:m?1.56:1,load:file,ctl:final!=='1'});
  p.setDefaultTimeout(7100);
  let calls=[],total=0;const wait=ms=>p.waitForTimeout(ms);
  p.on('request',r=>{if(/^https?:/.test(r.url()))calls.push(r.url())});
  const click=s=>m?p.locator(s).first().tap():p.locator(s).first().click();
  const act=(id)=>click('[data-act="'+id+'"]:visible');
  const view=p.locator('#projector'),field=p.locator('#inscription'),range=p.locator('#spool');
  const snap=async(id2,d=417)=>{
   await wait(d);await p.screenshot({type:'jpeg',quality:93,path:'proof/'+id+'-'+id2+'.jpg'});total++;
   assert.equal(errors.length,0)
  };
  const run=async(suffix)=>{
   const t=Date.now();
   await act('develop');await snap('render'+suffix,836);
   await p.waitForSelector('#projector[data-state=ready]',{timeout:142000});
   await p.waitForFunction(()=>document.querySelector('#screen').readyState>0);
   const m=await p.evaluate(()=>{
    let v=document.querySelector('#screen');return [v.videoWidth,v.videoHeight,v.duration,v.currentTime,document.querySelector('#print-note').textContent]
   });
   console.log('PRINT',id,JSON.stringify(m),(Date.now()-t)/1e3);
   assert(Math.abs(m[2]-18)<.002);assert(m[3]<.05);
   await snap('ready'+suffix);await p.evaluate(()=>{const s=document.querySelector('#screen');s.muted=true;return s.play()});
   await wait(361);let time=await p.evaluate(()=>{const s=document.querySelector('#screen');s.pause();let a=s.currentTime;s.currentTime=15.961;return a});
   assert(time>.15);await snap('check'+suffix,557);
   const send=p.waitForEvent('download');await act('take-film');
   const d=await send;
   const out='proof/'+id+'-'+suffix+'.mp4';await d.saveAs(out);
   let size=fs.statSync(out).size;assert(size>500000);console.log('FILE',d.suggestedFilename(),size)
  };
  try{
   await act('help');await click('#film-book');await snap('enter',812);
   let shapes=await p.evaluate(()=>{
    let q=document.querySelector('#projector'),cv=document.querySelector('#still');
    let x=cv.getBoundingClientRect(),r=q.getBoundingClientRect();return [q.clientWidth,q.clientHeight,q.scrollWidth,q.scrollHeight,r.top,x.width,x.height]
   });
   console.log('DIM',w,h,JSON.stringify(shapes));
   await act('tone-test');await snap('sound',1113);await act('tone-test');
   await field.fill('愿今夜的星星，明天落在你肩上。');await field.blur();
   await click('[data-act=film-size][data-id="1"]');await snap('portrait');
   await range.focus();await p.keyboard.press('End');await snap('late');
   await click('[data-act=film-size][data-id="2"]');await snap('square');
   if(w>=1360||w===390){
    await act('develop');await wait(627);await act('tear');await p.waitForSelector('#projector[data-state=set]');await snap('cancel',417)
   }
   if(video==='all'||video==='some'&&(w>=1360||w===390)){
    if(w>1200)await click('[data-act=film-size][data-id="0"]');else await click('[data-act=film-size][data-id="1"]');
    await range.focus();await p.keyboard.press('Home');await p.keyboard.press('ArrowRight');
    await run('film');await act('retake');
    await field.fill('惊艳我一下？');await field.blur();await click('[data-act=film-size][data-id="2"]');
    await snap('restart');
    if(video==='all')await run('orbit')
   }
   await click('#projector .close');await wait(529);assert.equal(await view.isVisible(),false);
   await act('roam');await wait(1431);await act('shot');await p.waitForSelector('#preview[open]',{timeout:24000});await snap('still');
   await click('#make-film');await snap('twice',542);
   if(w>=1100){await act('develop');await wait(671);await p.keyboard.press('Escape')}
   else await act('close');
   await snap('out',793);assert(!(await view.isVisible()));
   assert.equal(await p.locator('body').getAttribute('data-mode'),'roam');assert.equal(calls.length,0);
   if(final!=='1'){
    let data=await p.evaluate(()=>[nightshift.lock,nightshift.frozen,nightshift.studio.active,nightshift.th.w,nightshift.th.h]);
    assert.deepEqual(data,[false,false,false,w,h])
   }
   console.log('PASS',id,total,'screens',alerts.length,errors.length,calls.length);
  }catch(e){
   await p.screenshot({type:'jpeg',quality:94,path:'proof/'+id+'-issue.jpg'});throw e
  }finally{await ctx.close()}
 }
}).catch(e=>{console.error(e);process.exit(1)})

