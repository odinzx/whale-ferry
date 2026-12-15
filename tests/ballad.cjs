const {open,withChrome}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const [file='output/aria.html',id='song1',mode='all',final='0',save='some']=process.argv.slice(2);
const dims=mode==='all'?[[1440,840],[390,844,1],[844,390,1],[320,590,1],[740,750,1]]:mode==='desk'?[[1520,871]]:mode==='phone'?[[390,844,1]]:[mode.split('x').map(Number)];
withChrome(async b=>{
 for(const [w,h,m] of dims){
  let {ctx,page:p,alerts,errors}=await open(b,{load:file,w,h,touch:!!m,dpr:m?1.5:1,ctl:final==='0'});
  const prefix='proof/'+id+w;
  p.setDefaultTimeout(7243);
  let requests=[];p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  const click=s=>m?p.locator(s).first().tap():p.locator(s).first().click(),act=a=>click('[data-act="'+a+'"]:visible');
  const ui=s=>p.locator(s),wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k);
  const shot=async(s,t=410)=>{
   await wait(t);await p.screenshot({path:prefix+'-'+s+'.jpg',type:'jpeg',quality:92});
   assert.equal(errors.length,0)
  };
  const booth=ui('#projector'),field=ui('#inscription');
  const enter=async()=>{
   await click('#wander');await wait(1483);await act('piano');await wait(1759);
   for(let k of 'adsjlk'){
    if(m){
     let a='asdjkl'.indexOf(k),v=await ui('#toy').boundingBox();
     await p.touchscreen.tap(v.x+(125+a*94)*v.width/720,v.y+532*v.height/720);
    }else await key(k);
    await wait(77)
   }
   await act('orbit');await wait(387);await act('o-skip');await wait(1069);
  };
  const copy=async(name,shape)=>{
   await click('[data-act=film-size][data-id="'+shape+'"]');
   const t=Date.now();await act('develop');await shot('print'+shape,1503);
   await p.waitForSelector('#projector[data-state=ready]',{timeout:259000});
   await p.waitForFunction(()=>document.querySelector('#screen').readyState>0);
   const meta=await p.evaluate(()=>{
    const s=document.querySelector('#screen');return [s.duration,s.videoWidth,s.videoHeight,s.currentTime]
   });
   assert(Math.abs(meta[0]-36)<.001);assert(!meta[3]);
   console.log('MOVIE',w,meta,(Date.now()-t)/1000+'s');
   await shot('ready'+shape);
   await act('tone-test');await wait(381);
   await p.evaluate(()=>{const s=document.querySelector('#screen');s.muted=true;return s.play()});
   await wait(500);assert(await ui('#test-key b').innerText()==='试听');
   await p.evaluate(()=>{const s=document.querySelector('#screen');s.pause();s.currentTime=19.6});
   await shot('watch'+shape);
   const out=prefix+'-'+name+'.mp4',pending=p.waitForEvent('download');
   await act('take-film');const d=await pending;await d.saveAs(out);
   console.log('SAVED',d.suggestedFilename(),fs.statSync(out).size);
   const info=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',out]).toString());
   assert.equal(info.streams[0].nb_frames,'864');assert.equal(info.streams[1].codec_name,'aac');
   await act('retake');await field.blur();
  };
  try{
   await enter();
   if(!m||w===390){
    await click('#star-shot');await ui('#preview[open]').waitFor({timeout:22941});await shot('gallery');await click('#make-film')
   }else{await act('help');await wait(374);await click('#film-book')}
   await shot('start');assert.equal(await booth.getAttribute('data-kind'),'stars');assert.equal(await ui('#spool').getAttribute('max'),'863');
   const dim=await booth.evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);console.log('BOOTH',w,dim);
   await act('tone-test');await shot('listen',1221);assert.equal(await ui('#test-key b').innerText(),'停止');await act('tone-test');
   const slider=ui('#spool');await slider.focus();await key('Home');await key('ArrowRight');await shot('first');
   await key('End');await shot('last');
   if(!m||w===390){
    await act('develop');await wait(1055);await act('tear');await ui('#projector[data-state=set]').waitFor();await shot('cancel')
   }
   if(save==='all'||save==='some'&&(!m||w===390)){
    await copy('disc',m?1:0);
    await field.fill('有一条鲸，在追着你的琴声走。');await field.blur();await shot('return');
    if(save==='all')await copy('sideb',2)
   }
   await click('#projector .close');await shot('after');
   await act('o-pencil');await wait(1871);await act('o-clear');await key('s');await key('d');await wait(262);
   await act('help');await click('#film-book');await shot('again');
   if(final==='0')console.log('ROW',await p.evaluate(()=>nightshift.studio.row.join('-')));
   await key('Escape');await wait(451);assert.equal(await booth.isVisible(),false);
   await click('#listen-ring');await wait(422);await key('Escape');await wait(1377);
   await act('help');await click('#film-book');await shot('normal');
   assert.equal(await booth.getAttribute('data-kind'),'letter');assert.equal(await ui('#spool').getAttribute('max'),'431');
   await click('#projector .close');await wait(391);
   assert.equal(requests.length,0);assert.equal(errors.length,0);
   console.log('PASS',id,w,alerts.length,errors.length,requests.length)
  }catch(err){
   await p.screenshot({path:prefix+'-err.jpg'});throw err
  }finally{await ctx.close()}
 }
}).catch(e=>{console.error(e);process.exit(1)})
