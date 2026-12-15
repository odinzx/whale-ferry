const {open,withChrome}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('fs');
let [file='output/presale.html',tag='still',kind='silent',release='1']=process.argv.slice(2);
const noAudio=kind==='silent',album=kind==='flat',short=kind==='fast',touch=kind==='phone';
withChrome(async b=>{
 const {page:p,ctx,errors,alerts}=await open(b,{w:touch?390:1320,h:touch?844:795,touch,dpr:touch?1.49:1,reducedMotion:'reduce',album,load:file,privateMode:noAudio,ctl:release==='0'});
 const wait=ms=>p.waitForTimeout(ms),key=async(k,ms=117)=>{await p.keyboard.press(k);await wait(ms)};
 const read=s=>p.locator(s).textContent(),snap=async id=>{await p.screenshot({type:'jpeg',quality:92,path:'proof/'+tag+'-'+id+'.jpg'});assert.equal(errors.length,0)};
 const state=async mode=>{await p.waitForSelector('body[data-mode='+mode+']',{state:'attached',timeout:31500});await wait(147);console.log('IN',mode)};
 let req=[];p.on('request',r=>{if(/^https?:/.test(r.url()))req.push(r.url())});
 try{
  await wait(577);await snap('front');
  assert(await p.locator('body[data-calm]').count());
  if(release==='1')assert(await p.evaluate(()=>!window.prepared&&!window.nightshift));
  await key('Enter');await state('intro');
  if(short)await key('Escape');
  else{
   await wait(1167);await snap('pen');await wait(2665);await snap('dial');
   await wait(2445);await snap('eye')
  }
  await state('deck');await snap('story');
  await key('1');await state('instrument');await wait(427);
  await snap('grid');
  let last=12;
  for(let [id,n] of [[8,1],[4,1],[1,1],[5,3],[6,1],[10,1],[14,2],[15,3]]){
   let dh=Math.floor(id/4)-Math.floor(last/4),dw=id%4-last%4;
   for(let j=0;j<Math.abs(dh);j++)await key(dh>0?'ArrowDown':'ArrowUp',72);
   for(let j=0;j<Math.abs(dw);j++)await key(dw>0?'ArrowRight':'ArrowLeft',72);
   let line=await read('#night-reader');console.log('KEY',id,line);
   assert(line.startsWith('第 '+(1+Math.floor(id/4))+' 行，第 '+(1+id%4)+' 列'));
   for(let j=0;j<n;j++)await key('Space',170);
   last=id
  }
  await state('award');await wait(774);await snap('reward');await key('Escape');
  await state('deck');await key('2');await state('instrument');await wait(661);await snap('tubes');console.log('TUBES',await read('#night-reader'));
  for(let k of '265798')await key(k,162);
  await state('award');await key('Escape');await state('deck');
  await key('3');await state('instrument');await wait(461);
  for(let [n,code,steps] of [['1','ArrowLeft',2],['2','ArrowRight',4],['3','ArrowRight',3]]){
   await key(n);for(let i=0;i<steps;i++)await key(code,142);
   console.log('RINGS',await read('#night-reader'))
  }
  await state('award');await key('Escape');await state('write');await wait(451);await snap('write');
  let status=await read('#secret');
  if(noAudio)assert(status.includes('未')||status.includes('没有'));
  await key('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'words');
  await p.keyboard.insertText('明天醒来，记得开窗。星星有回信了。🌅');
  await key('Enter');await state('sunrise');
  if(short)await key('Escape');
  else{
   await wait(2938);await snap('words');await wait(6751);await snap('rise');await wait(4355);await snap('case');
   await wait(6825);await snap('ink')
  }
  await state('reply');await wait(711);await snap('reply');
  await key('Enter');await p.locator('#preview[open]').waitFor();await snap('photo');await key('Escape');
  await key('?');await p.waitForSelector('#book[open]');
  if(noAudio||album)assert.equal(await p.locator('#film-book').isVisible(),false);
  await p.locator('#book [data-id="2"]').click();
  await snap('prefs');console.log(await read('#available'));await key('Escape');
  assert.equal(req.length,0);assert.equal(errors.length,0);console.log('PASS',kind,tag,req.length,errors.length,alerts.length);
 }catch(e){await snap('issue').catch(()=>{});throw e}
 finally{await ctx.close()}
}).catch(err=>{console.error(err);process.exit(1)})
