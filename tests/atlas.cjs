const {withChrome,open}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const [load='output/copper.html',name='gallery',release='0',mode='all']=process.argv.slice(2);
withChrome(async b=>{
 const shapes=mode==='all'?[[1460,855,false],[390,844,true],[976,934,false],[844,390,true],[320,600,true]]:mode==='desk'?[[1440,810,false]]:mode==='narrow'?[[390,844,true],[320,600,true]]:[[...mode.split('x').map(Number),false]];
 for(let [w,h,m] of shapes){
  let {page:p,ctx,errors,alerts,latency}=await open(b,{w,h,dpr:m?1.46:1,touch:m,load,ctl:release!=='1'});
  p.setDefaultTimeout(5421);
  const label=name+w+'x'+h,wait=ms=>p.waitForTimeout(ms);
  let turn=0;
  const shot=async(id,ms=822)=>{
   await wait(ms);await p.screenshot({path:'proof/'+label+'-'+id+'.jpg',type:'jpeg',quality:96});
   assert.equal(errors.length,0);turn++;
  }
  const click=async s=>m?p.locator(s).first().tap():p.locator(s).first().click();
  const act=id=>click('[data-act="'+id+'"]:visible');
  const leaf=i=>click('#plate-labels [data-id="'+i+'"]');
  const download=async name=>{
   await act('print');
   const d=p.locator('#preview[open]');await d.waitFor({timeout:26500});
   let stream=p.waitForEvent('download',{timeout:21125});
   await act('save');let obj=await stream;const dest='proof/'+label+'-'+name+'.png';
   await obj.saveAs(dest);let meta=await sharp(dest).metadata();
   console.log('Downloaded',obj.suggestedFilename(),meta.width,meta.height,fs.statSync(dest).size);
   await click('#preview .close');await wait(529)
  }
  try{
   await wait(1071);await act('roam');await wait(1377);await act('parts');await shot('set',1994);
   if(!m&&w>1100){await download('poster');await act('pigment');await shot('colored',489)}
   await leaf(1);await shot('clock');await act('next-leaf');await shot('town');await act('next-leaf');await shot('loop');
   if(w>1100||w===390){
    await p.locator('#regulator').focus();await p.keyboard.press('Home');await shot('backwards');
    assert.equal(await p.locator('#regulator').inputValue(),'-240');
    await act('wheel');await wait(522);await act('wheel');
    await act('rewind');await shot('reset');
    if(w>1100)await download('saddle')
   }
   await act('next-leaf');await shot('swim');
   await click('#drawer-nav [data-id="0"]');await wait(737);
   await leaf(3);await shot('three',733);
   await act('back');await shot('roam',1138);
   assert.equal(await p.locator('body').getAttribute('data-mode'),'roam');
   console.log('PASS',label,turn,errors.length,alerts.length);
  }catch(e){await p.screenshot({path:'proof/'+label+'-error.jpg',type:'jpeg',quality:96});throw e}
  finally{await ctx.close()}
 }
}).catch(e=>{console.error(e);process.exit(1)})
