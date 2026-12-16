'use strict';
const {withChrome}=require('./browser.cjs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const {createHash}=require('node:crypto');
const hash=b=>createHash('sha256').update(b).digest('hex');
const url=process.argv[2] || pathToFileURL(path.resolve('output/Seven.html')).href;
const remote=new URL(url).protocol==='https:';

async function check(browser,width,height,touch,en){
  const c=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,
    reducedMotion:touch?'reduce':'no-preference',deviceScaleFactor:1,offline:!remote,acceptDownloads:true});
  // Exercise the fallback without touching the system clipboard.
  await c.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{get:()=>undefined}));
  const p=await c.newPage(),errors=[],requests=[];
  const click=s=>p.locator(s)[touch?'tap':'click']();
  p.on('pageerror',e=>errors.push(e.message.slice(0,200)));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,150))});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&r.resourceType()!=='document')requests.push(r.url().slice(0,100))});
  p.setDefaultTimeout(15000);
  const download=async selector=>{
    const [d]=await Promise.all([p.waitForEvent('download'),click(selector)]);
    return fs.readFileSync(await d.path());
  };
  try{
    await p.goto(url+(en?'?lang=en':''),{timeout:60000});
    await p.locator('#strip i').first().waitFor();
    assert.equal(await p.locator('html').getAttribute('lang'),en?'en':'zh-CN');
    assert.equal(await p.locator('#strip i').count(),14);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await click('#how');assert(await p.locator('#about[open]').isVisible());await click('#about .close');
    await click('#edit');
    assert.equal(await p.inputValue('#wish'),'');
    assert(await p.locator('#listen').isDisabled());
    await p.fill('#wish','0123456789abcde');assert(await p.locator('#print').isDisabled());
    const msg=en?'Follow the 🌙':'海上有一座会唱歌的城';
    await p.fill('#wish',msg);
    await click('#listen');await p.waitForSelector('#listen[aria-pressed=true]');
    await p.waitForSelector('#strip .struck');
    await p.waitForFunction(()=>document.getElementById('time').textContent==='00:00:00');
    assert.equal(await p.locator('#progress .pass').count(),7);
    await click('#print');await p.waitForSelector('#gift[open]');
    const pic=await download('#png'),sound=await download('#wav');
    const meta=await sharp(pic).metadata();
    assert.deepEqual([meta.width,meta.height,meta.format],[1600,2000,'png']);
    assert.equal(sound.length,44+48000*7*4);
    await click('#copy');
    // With no clipboard permission, a selected link is the fallback.
    if(await p.isVisible('#manual')){
      const shared=new URL(await p.inputValue('#manual'));
      assert.equal(shared.search,en?'?lang=en':'');
      assert.equal(decodeURIComponent(shared.hash.split('#v1=')[1]),msg);
    }
    await click('#gift .close');
    const jpeg=await sharp(pic).resize(546).jpeg({quality:53}).toBuffer();
    await p.setInputFiles('#file',{name:'ticket.jpg',mimeType:'image/jpeg',buffer:jpeg});
    await p.waitForFunction(()=>document.getElementById('wish').readOnly);
    await click('#print');await p.waitForSelector('#gift[open]');
    assert.equal(hash(await download('#wav')),hash(sound));
    await click('#gift .close');
    await p.setInputFiles('#file',{name:'torn.jpg',mimeType:'image/jpeg',buffer:Buffer.from('incomplete')});
    await p.waitForFunction(()=>/没认出|uncropped/.test(document.getElementById('status').textContent));
    await click('#locale');
    assert.equal(await p.locator('html').getAttribute('lang'),en?'zh-CN':'en');
    await p.goto(url+'#v1='+encodeURIComponent(msg),{timeout:60000});
    await p.waitForFunction(s=>document.getElementById('wish').value===s,msg);
    await click('#listen');await p.waitForSelector('#listen[aria-pressed=true]');
    await click('#listen');assert.equal(await p.getAttribute('#listen','aria-pressed'),'false');
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log(width,'ticket → JPEG → same 7s WAV',hash(sound).slice(0,12),'no external resources');
  } finally {await c.close()}
}

withChrome(async b=>{
  await check(b,1380,818,false,false);
  await check(b,390,844,true,true);
}).catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1});
