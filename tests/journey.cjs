const {withChrome,open}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
let [file='output/alpha.html',tag='pilgrimage',mode='desk',ctl='0']=process.argv.slice(2);
const mobile=mode==='touch',flat=mode==='flat',debug=ctl==='1';
const logs=[],start=Date.now();
const report=(...a)=>{let t=((Date.now()-start)/1000).toFixed(2);console.log(t,...a);logs.push([t,...a])};
const name=(n)=>'proof/'+tag+'-'+n;
withChrome(async b=>{
 const {page:p,ctx,errors,alerts,latency}=await open(b,{w:mobile?390:1372,h:mobile?844:811,dpr:mobile?1.55:1,touch:mobile,load:file,album:flat,ctl:debug});
 p.setDefaultTimeout(6000);
 let accepted=0,requests=[];
 p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))requests.push(r.url().slice(0,120))});
 const wait=ms=>p.waitForTimeout(ms),state=async(m,timeout=24000)=>{
   await p.waitForSelector('body[data-mode="'+m+'"]',{state:'attached',timeout});
   if(errors.length)throw Error(errors[0]);
   report('mode',m)
 };
 const click=async selector=>mobile?p.locator(selector).tap():p.locator(selector).click();
 const shot=n=>p.screenshot({path:name(n)+'.jpg',type:'jpeg',quality:96});
 const act=a=>click((a==='shot'?'#roam ':'')+'[data-act="'+a+'"]');
 const get=selector=>p.locator(selector).innerText();
 const pos=async (x,y)=>{
  let r=await p.locator('#toy').boundingBox();
  if(!r)throw Error('No instrument');
  return {x:r.x+x*r.width/720,y:r.y+y*r.height/720}
 };
 const press=async (x,y,right=false)=>{
  const pt=await pos(x,y);
  if(mobile)await p.touchscreen.tap(pt.x,pt.y);
  else await p.mouse.click(pt.x,pt.y,{button:right?'right':'left'});
  await wait(mobile?99:71);
 };
 async function drag(r,begin,end){
  const xy=async angle=>pos(360+Math.sin(angle)*r,371-Math.cos(angle)*r);
  let a=await xy(begin),z=await xy(end);
  await p.mouse.move(a.x,a.y);await p.mouse.down();
  for(let i=1;i<=17;i++){
   let q=await xy(begin+(end-begin)*i/17);
   await p.mouse.move(q.x,q.y);
  }
  await p.mouse.up()
 }
 async function download(a,n,ext='png'){
  const seen=p.waitForEvent('download',{timeout:18000});
  await act(a);const d=await seen;
  const out=name(n)+'.'+ext;
  await d.saveAs(out);const size=fs.statSync(out).size;
  assert.ok(size>35000);
  let info=[];
  if(ext==='png'){let data=await sharp(out).metadata();info=[data.width,data.height]}
  report('download',d.suggestedFilename(),size,...info);accepted++;
 }
 try{
  await state('cover');await wait(1824);report('load_ms',latency);await shot('cover');
  await act('play');await state('intro');await wait(1337);await shot('card');
  if(mobile||flat)await act('skip');
  else{await wait(3296);await shot('watch');await wait(2150);await shot('eye')}
  await state('deck',32600);await wait(1322);await shot('deck');
  await click('.call[data-id="0"]');await state('instrument');await wait(1423);
  await act('hint');await wait(284);await shot('hint');report('hint',await get('#feedback'));
  for(let [id,step] of [[8,1],[4,1],[1,1],[5,-1],[6,1],[10,1],[14,2],[15,-1]]){
   let clicks=mobile?(step+4)%4:Math.abs(step);
   for(let j=0;j<clicks;j++)await press(162+132*(id%4),158+132*Math.floor(id/4),step<0);
  }
  await wait(1264);await shot('train');report('rail',await get('#feedback'));
  await state('award',9500);await wait(1945);await shot('train-story');if(mobile||flat)await act('skip');
  await state('deck');await wait(963);assert.equal(await get('#second'),'55');
  await p.reload({waitUntil:'load'});await p.waitForSelector('body:not([data-loading])',{state:'attached'});
  await wait(1153);report('resume',await get('#start'));assert.ok((await get('#start')).includes('继续'));
  await act('play');await state('deck');await wait(794);
  await click('.call[data-id="1"]');await state('instrument');await wait(1694);await shot('instrument');
  await press(595,516);report('mistake',await get('#feedback'));
  for(let id of [0,2,1,3,5,4]){
   if(mobile)await press(125+id*94,521);
   else await p.keyboard.press('asdjkl'[id]);
   await wait(164)
  }
  await wait(1708);await shot('question');report('song',await get('#feedback'));
  await state('award',8411);await wait(2411);await shot('calf');await act('skip');
  await state('deck');await wait(841);assert.equal(await get('#second'),'57');
  await click('.call[data-id="2"]');await state('instrument');await wait(1542);
  await act('hint');await wait(233);await shot('riddle');report('hint',await get('#feedback'));
  if(!mobile){
   await drag(276,Math.PI/3,0);await wait(372);
   await drag(202,4*Math.PI/3,2*Math.PI);await wait(372);
   await drag(130,1.5*Math.PI,2*Math.PI)
  }else{
   for(let j=0;j<2;j++)await press(84,371);
   for(let j=0;j<4;j++)await press(562,371);
   for(let j=0;j<3;j++)await press(490,371);
  }
  await wait(1674);await shot('meridian');report('rings',await get('#feedback'));
  await state('award',8422);await wait(1758);await shot('bell');await act('skip');
  await state('write');await wait(1195);await shot('write');
  assert.equal(await get('#second'),'59');
  await p.locator('#words').fill('睡个好觉，梦里见鲸。');await wait(422);await shot('words');
  await click('#send');await state('sunrise');await wait(3977);await shot('written');
  if(!mobile&&!flat){
   await wait(6211);await shot('light');await wait(4812);await shot('glass')
  }else await act('skip');
  await state('reply',57000);await wait(2231);await shot('reply');
  await act('postcard');await p.locator('#preview[open]').waitFor({timeout:18000});await wait(871);await shot('postal');
  await act('flip');await wait(578);await shot('backside');await download('save','postcard');await click('#preview .close');
  await click('#answer [data-act="roam"]');await state('roam');await wait(2217);await shot('roam');
  if(!flat){
   await act('parts');await wait(1957);await shot('parts');await act('back');await wait(940);
   await p.locator('#angle').selectOption('ride');await wait(2345);await shot('train-seat')
  }
  await act('moon');await wait(1477);await act('shot');await p.locator('#preview[open]').waitFor({timeout:17000});
  await wait(651);await download('save','look');await click('#preview .close');
  await act('piano');await state('instrument');await wait(1375);await act('record');
  for(let i of [0,1,3,4,2,4,5]){await press(125+i*94,528);await wait(67)}
  await act('record');await wait(249);await shot('record');await act('listen');await wait(2192);await download('listen-save','tune','wav');
  await act('back');await state('roam');await wait(577);await act('back');await state('reply');
  await act('help');await p.locator('#book[open]').waitFor();await click('#book [data-id="2"]');await wait(431);await shot('prefs');await click('#book [data-act="reset"]');
  await p.locator('#confirm[open]').waitFor();await act('restart');await state('cover');await wait(876);
  assert.ok((await get('#start')).includes('登鲸'));
  report('PASS',mode,{alerts:alerts.length,requests,accepted,errors:errors.length});
  assert.equal(errors.length,0);assert.equal(requests.length,0);assert.equal(accepted,3);
 }catch(e){
  await shot('failure');
  console.log('problem',e.message.slice(0,651));
  console.log('UI',await p.locator('body').innerText().then(x=>x.slice(0,388)));
  throw e;
 }finally{
  fs.writeFileSync('logs/'+tag+'.json',JSON.stringify({logs,errors,alerts,requests,accepted},null,2));await ctx.close();
 }
}).catch(e=>{console.error(e.stack?.slice(0,484));process.exitCode=1})
