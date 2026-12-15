const {withChrome}=require('./browser.cjs'),{pathToFileURL}=require('url'),fs=require('fs'),assert=require('node:assert/strict');
const [file='output/Atlas.html',tag='hand',names='proof',format='desk,phone',take='all',permit='0']=process.argv.slice(2);
const sizes={desk:[1470,864],office:[1280,720],ipad:[820,1180],wide:[1920,980],small:[1024,750],thin:[943,655],phone:[390,844],tiny:[334,609],compact:[420,674],pocket:[360,781],short:[818,423],book:[640,835],flat:[1380,840],tight:[1120,654],strip:[1600,620],panel:[700,920],quiet:[1270,782],front:[1366,908],mac:[1440,900]};
const all=['proof','tide','lamps','type','sound','ink','leaves'];
withChrome(async browser=>{
 for(let fmt of format.split(',')){
  let [w,h]=sizes[fmt]||fmt.split('x').map(Number);
  let touch=w<=850;
  const ctx=await browser.newContext({acceptDownloads:true,offline:true,viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:touch,reducedMotion:fmt==='quiet'?'reduce':'no-preference'});
  if(['quiet','flat'].includes(fmt))await ctx.addInitScript(()=>{
   const prev=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(k,...args){if(String(k).startsWith('webgl'))return null;return prev.call(this,k,...args)};
   for(let k of ['AudioContext','webkitAudioContext'])Object.defineProperty(window,k,{value:undefined});
  });
  let p=await ctx.newPage(),errors=[],requests=[],log=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log('EXC',e.stack?.slice(0,450))});
  p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){console.log('Console',m.type(),m.text().slice(0,220));if(m.type()==='error')errors.push(m.text())}});
  p.on('request',r=>{if(!/^(data:|blob:|file:)/.test(r.url()))requests.push(r.url())});
  let start=performance.now(),test=names==='all'?all:names.split(',');
  p.setDefaultTimeout(5000);
  const note=(...a)=>{console.log((performance.now()-start).toFixed(0),fmt,...a);log.push(a)};
  const snap=async key=>{
   let res=await p.evaluate(()=>({
     width:innerWidth,height:innerHeight,
     page:document.body.dataset.page,sw:document.body.scrollWidth,sh:document.body.scrollHeight,
     missing:[...document.querySelectorAll('img')].filter(i=>!i.naturalWidth&&i.getBoundingClientRect().width>0).map(i=>i.id)
   }));
   note(key,JSON.stringify(res));assert(res.sw<=w+1);assert.equal(errors.length,0);assert(!res.missing.length);
   if(take!=='none')await p.screenshot({path:'proof/'+tag+'-'+fmt+'-'+key+'.jpg',type:'jpeg',quality:93,fullPage:true})
  };
  await p.goto(pathToFileURL(require('path').resolve(file)).href+'#'+test[0]);
  const wait=t=>p.waitForTimeout(t),click=q=>p.locator(q).first()[touch?'tap':'click']();
  for(let [i,key] of test.entries()){
   if(i){await click('#chapters');await click('#contents button:nth-child('+(all.indexOf(key)+1)+')')}
   await p.waitForSelector('body[data-page="'+all.indexOf(key)+'"]',{state:'attached'});
   await wait(760);
   await snap(key);
   if(take==='cover'||take==='none')continue;
   if(key==='lamps'){
    const boxes='.lamp-row input',gels='.lamp-row button';
    const binding=async (j,before=1)=>{
     if(j>0)await click('.lamp-cuts button:nth-child('+(j+1)+')');
     await p.waitForSelector('#shoot:enabled',{timeout:15000});
     let angle=await p.locator('#softbox').getAttribute('data-camera');
     assert.equal(angle,['bridge','post','high','iris'][j]);
     await wait(150);note('LIGHT',angle,await p.locator('#softbox').evaluate(c=>[c.width,c.height]));
     if(take==='lights'||j===1){
      let [file]=await Promise.all([p.waitForEvent('download'),click('#shoot')]);
      const path='proof/'+tag+'-'+fmt+'-'+angle+'.png';await file.saveAs(path);
      const sharp=require('sharp'),im=sharp(path);
      let {width,height}=await im.metadata();assert.equal(width,2560);assert.equal(height,1440);
      if((j<2||take==='lights')&&fs.existsSync('manual/interim/'+angle+'-proof.png')){
       const ref=await sharp('manual/interim/'+angle+'-proof.png').removeAlpha().raw().toBuffer(),rgb=await im.removeAlpha().raw().toBuffer();
       let d=0,n=0;for(let i=0;i<rgb.length;i++){let a=Math.abs(rgb[i]-ref[i]);d+=a;if(a>=36)n++}
       note('delta',angle,(d/rgb.length).toFixed(3),n);
       assert(d/rgb.length<7&&n<.023*rgb.length);
      }
     }
    };
    await binding(0);
    await binding(1);
    if(take==='lights'){
     await binding(2);await binding(3);
     await click('.lamp-cuts button');await p.waitForSelector('#shoot:enabled',{timeout:15000});
    }
    for(let i=0;i<4;i++){
     const b=p.locator(gels).nth(i);
     await b.click();await wait(562);
     assert.deepEqual(await p.locator('.lamp-row .mono').allTextContents(),[0,1,2,3].map(j=>i===j?'100%':'0%'));
     if(i===3)await snap('solo');
    }
    await click('.lamp-marks button:nth-child(2)');await wait(570);
    await snap('warm');
    await p.locator(boxes).nth(1).focus();await p.keyboard.press('End');await wait(152);
    assert.equal(await p.locator('.lamp-row .mono').nth(1).textContent(),'200%');
    await click('.lamp-marks button:nth-child(1)');await wait(626);
    await snap('cool')
   }

   if(key==='sound'){
    const power=async()=>p.textContent('#cue-play'),seek=async x=>{
     const at=await p.locator('#measure').boundingBox();
     await p.mouse.click(at.x+x*at.width,at.y+at.height*.5)
    };
    let marker=async()=>p.textContent('#counter');
    const ear=fmt!=='quiet'&&fmt!=='flat';
    const pressPlay=async()=>{
     await click('#cue-play');await p.waitForFunction(()=>/暂停/.test(document.getElementById('cue-play').innerText),null,{timeout:15000})
    };
    const save=async(selector,ext)=>{
     let [d]=await Promise.all([p.waitForEvent('download',{timeout:36000}),click(selector)]);
     const path='proof/'+tag+'-'+fmt+'-mix.'+ext;await d.saveAs(path);
     note('PRINT',path,d.suggestedFilename(),fs.statSync(path).size);return path
    };
    const exportWav=async()=>{
     const path=await save('#mix-wave','wav');
     const a=fs.readFileSync(path);assert.equal(a.readUInt32LE(24),32000);assert.equal(a.length,32000*96*4+44);
     let max=0,peak=0,off=0;
     for(let k=44;k<a.length;k+=4){
      let n=Math.abs(a.readInt16LE(k));if(n>max){peak=(k-44)/128000;max=n}
      if(k>63*128000+44)off=Math.max(off,n)
     }
     assert(max>800);note('MIX',max,peak,off)
    };
    await click('.staff:last-child .isolate');
    if(ear){
     await p.waitForFunction(()=>/暂停/.test(document.getElementById('cue-play').innerText),null,{timeout:12000});
     if(await p.evaluate(()=>!!window.bindery)){
       let marks=await p.evaluate(()=>window.bindery.page.marks);note('MARKS',JSON.stringify(marks));
       assert(marks.every(k=>k[2]>.9))
     }
     await wait(750);await snap('solo');
     assert.match(await marker(),/^00:4[89]/);
     await click('.staff:last-child .isolate');await wait(300);
     assert.match(await power(),/暂停/);
     await click('#cue-play');
    }else{
     await wait(200);assert(await p.isVisible('#alert'));
     await click('.staff:last-child .isolate')
    }
    await seek(.75);await wait(160);assert.match(await marker(),/^01:1[01234]/);
    await click('#write-level');
    let line=p.locator('.staff canvas').nth(1),b=await line.boundingBox();
    await p.mouse.move(b.x+.15*b.width,b.y+.125*b.height);await p.mouse.down();
    await p.mouse.move(b.x+.838*b.width,b.y+.93*b.height,{steps:30});await p.mouse.up();
    if(await p.evaluate(()=>!!window.bindery)){
      const [a,z]=await p.evaluate(()=>{let v=window.bindery.page.curves[1];return [v[175],v[760]]});
      note('Curve',a,z);assert(a>.88&&z<.16)
    }
    await snap('pen');await click('#erase-level');assert(await p.isDisabled('#erase-level'));
    await click('#write-level');
    await click('#effects');assert.deepEqual(await p.locator('.trim i').allTextContents(),['0%','0%','100%','100%','100%','100%']);
    await click('#orchestrate');assert.deepEqual(await p.locator('.trim i').allTextContents(),['100%','100%','0%','0%','0%','0%']);
    await click('#reset-desk');
    await p.locator('.trim input').nth(2).focus();await p.keyboard.press('End');
    assert.equal(await p.locator('.trim i').nth(2).innerText(),'144%');await click('#reset-desk');
    await click('#monitor');await wait(250);await snap('screen');await p.keyboard.press('Escape');await wait(160);
    assert(!(await p.isVisible('#big-screen')));
    if(take==='splice'){
     await p.setInputFiles('#local-film',process.env.FILM||'tmp/mux/Timing.mp4');
     await p.waitForSelector('#monitor-film:visible',{timeout:10000});
     await p.waitForFunction(()=>document.getElementById('monitor-film').readyState>=2);
     await wait(246);await snap('mounted');
     if(ear){
      await pressPlay();await wait(2037);
      const delta=await p.evaluate(()=>{let v=document.getElementById('monitor-film');return [v.currentTime,window.bindery?.page.time||v.currentTime,v.paused,!!v.muted]});
      note('MOVIE',delta);assert(!delta[2]&&delta[3]&&Math.abs(delta[0]-delta[1])<.134);
      await click('#cue-play')
     }
     await click('#orchestrate');
     await exportWav();
     if(!await p.isVisible('#mix-film'))throw Error('NO CODEC');
     await save('#mix-film','mp4');
     await click('#choose-film');await wait(100);assert(!await p.isVisible('#monitor-film'));
     await p.setInputFiles('#local-film','manual/index.html');
     await wait(180);assert(!await p.isVisible('#monitor-film'));
     await click('#reset-desk');
    }else if(take==='all'){
     await click('.staff:last-child .isolate');await wait(200);await exportWav()
    }
    await click('#cue-head');assert.equal(await marker(),'00:00');
    if(ear){
     await pressPlay();await wait(180);await click('#chapters');await wait(100);await click('#close-list');
     assert.equal((await power()).trim(),'播放')
    }
   }
   if(key==='ink'){
    const dl=async(k,name)=>{
     const [d]=await Promise.all([p.waitForEvent('download',{timeout:16000}),click(k)]);
     const path='proof/'+tag+'-'+fmt+'-'+name;await d.saveAs(path);
     if(name.endsWith('.mp4')){
      const data=JSON.parse(require('child_process').execFileSync('ffprobe',['-v','error','-show_streams','-of','json',path],{encoding:'utf8'}));
      const [v,a]=data.streams;assert.equal(v.codec_name,'h264');assert.equal(v.width,1920);assert.equal(v.height,1048);
      assert.equal(a.codec_name,'aac');assert.equal(a.channels,2);assert(+v.nb_frames===Math.round(24*v.duration));
      note('PAINT',name,v.duration,a.duration,fs.statSync(path).size);return
     }
     const a=await require('sharp')(path,{animated:true}).metadata();note('PAPER',path,fs.statSync(path).size,a.pages,a.width,a.pageHeight||a.height);
     if(name.endsWith('gif')){assert.equal(a.width,1080);assert.equal(a.pageHeight,590);assert(a.pages>4)}
     else{assert.equal(a.width,2400);assert.equal(a.height,1310)}
    };
    await p.waitForSelector('#write-card:enabled');
    await click('#quill-start');await wait(1280);await snap('slow');await click('#quill-start');
    await p.locator('#brush-time').focus();await p.keyboard.press('End');await wait(62);
    assert.equal(await p.textContent('#stroke-num'),'06 / 06');
    await dl('#print-card','seal.png');
    if(take==='script'||fmt==='desk')await dl('#print-motion','seal.gif');
    if(take==='song')await dl('#print-sound','seal.mp4');
    await click('#write-card');await wait(164);await snap('mine');
    assert(await p.isDisabled('#print-motion'));
    await p.locator('#margin').scrollIntoViewIfNeeded();
    const r=await p.locator('#margin').boundingBox();
    const finger=touch?await ctx.newCDPSession(p):null;
    async function mark(name,x,y){
     await finger.send('Input.dispatchTouchEvent',{type:'touch'+name,touchPoints:name==='End'?[]:[{x:r.x+x*r.width,y:r.y+y*r.height,radiusX:3,radiusY:3,id:0}]})
    }
    async function flick(ps){
     const [x,y]=ps.shift();
     if(finger){
      let a=x,b=y;
      await mark('Start',x,y);
      for(let [u,v] of ps){
       for(let j=1;j<=7;j++)await mark('Move',a+(u-a)*j/7,b+(v-b)*j/7);
       a=u;b=v
      }
      await mark('End');return
     }
     await p.mouse.move(r.x+r.width*x,r.y+r.height*y);
     await p.mouse.down();
     for(let [u,v] of ps)await p.mouse.move(r.x+r.width*u,r.y+r.height*v,{steps:10});
     await p.mouse.up()
    }
    await flick([[.21,.63],[.44,.587],[.78,.52]]);
    await flick([[.42,.28],[.496,.343],[.49,.688],[.44,.91]]);
    await click('.brush-chooser button:nth-child(2)');
    await flick([[.75,.7],[.701,.716],[.721,.785],[.772,.77],[.75,.695]]);
    await snap('mark');
    await click('#back-one');assert.equal(await p.textContent('#stroke-num'),'02 / 02');
    await click('#wipe');assert(await p.isDisabled('#print-card'));await click('#back-one');
    assert.equal(await p.textContent('#stroke-num'),'02 / 02');
    await flick([[.719,.71],[.739,.695],[.772,.725],[.737,.76],[.712,.718]]);
    if(finger)await finger.detach();
    await dl('#print-card','pen.png');
    if(take==='script'||fmt==='phone')await dl('#print-motion','pen.gif');
    if(take==='song')await dl('#print-sound','pen.mp4');
    await click('#quill-voice');await click('#quill-start');await wait(472);await snap('live-script');
    await click('#write-card');await click('#write-card');
    assert.equal(await p.textContent('#stroke-num'),'03 / 03');
    await click('#write-card')
   }
   if(key==='tide'){
    const period=()=>p.inputValue('#period');
    const timer=async()=>{
     let a=await period();await wait(320);let b=await period();return a!==b
    };
    assert.equal(await timer(),fmt!=='quiet');
    if(fmt!=='quiet')await click('#tide-start');
    assert(!await timer());
    await p.locator('#amount').focus();await p.keyboard.press('Home');await wait(121);
    assert.equal(await p.textContent('#number-amount'),'0%');await snap('lay');
    await p.keyboard.press('End');
    await p.locator('#period').focus();await p.keyboard.press('Home');await p.keyboard.press('PageUp');await wait(122);
    await click('.tide-modes button:nth-child(2)');await wait(254);await snap('offset');
    await click('.tide-views button:nth-child(3)');await wait(896);await snap('above');
    await click('.tide-modes button:nth-child(3)');await click('.tide-views button:nth-child(4)');
    await wait(984);await snap('front');
    const at=await p.locator('#aquarium').boundingBox();
    await p.mouse.move(at.x+at.width*.55,at.y+at.height*.46);await p.mouse.down();
    await p.mouse.move(at.x+at.width*.284,at.y+at.height*.62,{steps:12});await p.mouse.up();
    await wait(280);await snap('section');
    await click('#ease-waves');await wait(256);assert(await timer());
    if(take==='foil'||fmt==='desk'){
     let [d]=await Promise.all([p.waitForEvent('download',{timeout:10000}),click('#save-whale')]);
     let where='proof/'+tag+'-'+fmt+'-blue.png';await d.saveAs(where);
     let {width,height}=await require('sharp')(where).metadata();
     assert.equal(width,4000);assert.equal(height,2000);
     note('PROOF',where,width,height)
    }
    await click('.tide-modes button:nth-child(1)');await click('.tide-views button:nth-child(1)');
    await wait(840);
    note('BROWSER',await p.evaluate(()=>new Promise(ok=>{
     let t=performance.now(),a=[],r=0,last=0;
     function measure(z){
      let v=document.getElementById('period').value;
      if(v!==last)r++;last=v;
      if(z-t>=1650)ok([a.length,Math.round(1000*r/(z-t)),Math.round(Math.max(...a))]);
      else{a.push(z-(a.last||z));a.last=z;requestAnimationFrame(measure)}
     }
     requestAnimationFrame(measure)
    })));
   }
   if(key==='type'){
    const code=()=>p.textContent('#postcode'),info=()=>p.textContent('#read-hex');
    assert.equal(await code(),'265798');assert.equal(await info(),'U+60CA');
    await click('#picks button:last-child');
    assert.equal(await info(),'U+FF1F');assert.equal(await p.textContent('#read-note'),'F♯5');
    if(!['quiet','flat'].includes(fmt)){
     await click('#hear-type');
     await p.waitForFunction(()=>document.getElementById('read-char').textContent==='艳');
     await snap('hear');
     await click('#hear-type');
    }else assert(await p.locator('#alert').isVisible());
    for(const [k,suffix] of [['wave','wav'],['midi','mid'],['card','png']]){
     const [d]=await Promise.all([p.waitForEvent('download'),click('#cut-'+k)]);
     assert.ok(d.suggestedFilename().endsWith('265798.'+suffix));
     const output='proof/'+tag+'-'+fmt+'-roll.'+suffix;await d.saveAs(output);
     const a=fs.readFileSync(output);
     if(suffix==='wav'){
      assert.equal(a.readUInt32LE(24),48000);assert.equal(a.readInt16LE(22),2);assert.equal(a.length,44+Math.round(8.92*48000)*4);
      let m=0;for(let j=44;j<a.length;j+=2)m=Math.max(m,Math.abs(a.readInt16LE(j)));assert(m>8000&&m<17000);
     }
     if(suffix==='mid'){
      assert.equal(a.subarray(0,4).toString(),'MThd');assert.equal(a.readUInt32BE(18)+22,a.length);
      assert.equal(a.readUInt16BE(12),840);
      let cursor=22,last=0,tempo=0,act=null,notes=[],lyrics=[],ticks=[];
      function read(){let v=0,k;do{k=a[cursor++];v=128*v+(k&127)}while(k&128);return v}
      while(cursor<a.length){
       let delta=read(),e=a[cursor++];last+=delta;
       if(e===255){
        let type=a[cursor++],size=read();if(type===81)tempo=a.readUIntBE(cursor,3);if(type===5)lyrics.push(a.subarray(cursor,cursor+size).toString());cursor+=size
       }else if(e===192){cursor+=1}
       else if(e===144){assert.equal(act,null);act=a[cursor];notes.push(act);ticks.push(+((last/840)*tempo*.000001).toFixed(5));cursor+=2}
       else if(e===128){assert.equal(act,a[cursor]);act=null;cursor+=2}
       else throw Error('MIDI '+e)
      }
      assert.equal(lyrics.join(''),'惊艳我一下？');assert.deepEqual(notes,[64,74,71,76,81,78]);assert.deepEqual(ticks,[0,1.05,1.575,2.625,3.45,4.2]);
      note('tape',notes,ticks)
     }
     if(suffix==='png'){
      const {width,height}=await require('sharp')(a).metadata();assert.deepEqual([width,height],[2380,1140])
     }
    }
    await p.fill('#lyric','早');await wait(100);assert.equal(await code(),'8');await snap('morning');
    await p.fill('#lyric','🐋把信写在了月亮上。好梦啊。');await wait(164);
    assert.equal((await code()).length,12);assert.equal(await info(),'U+1F40B');await snap('stamped');
    await p.fill('#lyric','<img src=hi>');await wait(90);assert.equal(await p.locator('#leaf-3 img').count(),0);
    await click('#restore');assert.equal(await code(),'265798');
    if(!['quiet','flat'].includes(fmt)){
     await click('#hear-type');await wait(310);
     await click('#chapters');await wait(100);await click('#close-list');
     assert.equal((await p.textContent('#hear-type')).trim(),'听整句');
    }
   }
   if(key==='leaves'){
    await p.waitForSelector('#thumb-button:enabled',{timeout:15000});
    await click('#thumb-button');await wait(1087);await snap('run');
    await p.waitForFunction(()=>document.getElementById('paper-position').value==='24');
    await wait(125);await snap('last');
    let [pdf]=await Promise.all([p.waitForEvent('download'),click('#save-paper')]);
    const output='proof/'+tag+'-'+fmt+'.pdf';
    await pdf.saveAs(output);
    assert(fs.readFileSync(output).equals(fs.readFileSync('output/pdf/Whale-Flipbook.pdf')));note('PDF identical',pdf.suggestedFilename());
    await p.locator('#paper-position').focus();await p.keyboard.press('Home');
    assert.equal(await p.inputValue('#paper-position'),'1');
    const rect=await p.locator('#ticket').boundingBox();
    await p.mouse.move(rect.x+.9*rect.width,rect.y+.7*rect.height);await p.mouse.down();
    await p.mouse.move(rect.x+.385*rect.width,rect.y+.4*rect.height,{steps:15});await p.mouse.up();
    note('Thumb',await p.inputValue('#paper-position'));
    assert.equal(await p.inputValue('#paper-position'),'16');
    await click('#slower');await click('#faster');await click('#faster');
    if(fmt!=='quiet'&&fmt!=='flat')await click('#leaf-speaker');
    await click('#thumb-button');await wait(870);
    assert.equal(await p.inputValue('#paper-position'),'24');
   }
   if(key==='proof'){
    await p.locator('#reveal').focus();
    await p.keyboard.press('Home');assert.equal(await p.inputValue('#reveal'),'0');
    await click('[data-mode="cast"]');await click('#cuts button:nth-child(4)');
    await p.waitForSelector('#easel[data-frame="0407"]');await wait(290);
    await snap('cast');
    await click('[data-mode="plan"]');
    await click('#expand');await wait(326);
    const q=await p.locator('#easel').boundingBox();
    await p.mouse.move(q.x+q.width*.48,q.y+.512*q.height);await p.mouse.down();await p.mouse.move(q.x+q.width*.642,q.y+.51*q.height,{steps:13});await p.mouse.up();
    assert(Math.abs((+await p.inputValue('#reveal'))-642)<10);
    await snap('expand');await p.keyboard.press('Escape');
    await p.evaluate(()=>document.activeElement.blur());
    if(await p.evaluate(()=>document.body.classList.contains('enlarged')))await p.keyboard.press('Escape');
    await click('#chapters');await wait(350);await snap('list');await click('#close-list');
   }
  }
  assert.equal(requests.length,0);assert.equal(errors.length,0);
  await ctx.close();note('PASS',errors.length,requests.length);
  fs.writeFileSync('logs/'+tag+'-'+fmt+'.json',JSON.stringify({log,errors,requests},null,1));
 }
}).catch(e=>{console.log(e);process.exit(1)})
