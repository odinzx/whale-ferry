'use strict';
// Offline end-to-end checks for the light build and the optional large edition.
const {withChrome}=require('./browser.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const {createHash}=require('node:crypto');
const {links}=require('../open/shelf.cjs');
const manifest=require('../share/assets.json');
const hash=b=>createHash('sha256').update(b).digest('hex');
const go=f=>pathToFileURL(path.resolve(f)).href;

async function check(b,full,touch){
  const ctx=await b.newContext({offline:true,acceptDownloads:true,viewport:touch?{width:390,height:844}:{width:1400,height:850},isMobile:touch,hasTouch:touch});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message.slice(0,160)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External request '+r.url().slice(0,130))});
  const hit=s=>p.locator(s)[touch?'tap':'click']();
  const down=async (s,expected)=>{
    const [file]=await Promise.all([p.waitForEvent('download'),hit(s)]);
    assert.equal(hash(fs.readFileSync(await file.path())),expected);
  };
  p.setDefaultTimeout(28000);
  try{
    const dest=go('output/'+(full?'Whale-Ferry':'Whale')+'.html');
    await p.goto(dest,{timeout:90000});
    await p.waitForSelector('body[data-mode="cover"]:not([data-loading])',{state:'attached'});
    await hit('#feature');
    if(!full) {
      assert.equal(await p.getAttribute('.screen-online','href'),links['Whale-Film.mp4']);
      assert(await p.isVisible('#choose-film'));
      assert.equal(await p.getAttribute('#picturehouse','src'),null);
    } else {
      await p.waitForFunction(()=>document.getElementById('picturehouse').currentTime>.1);
      assert.equal(await p.locator('#picturehouse').evaluate(el=>Math.round(el.duration)),96);
    }
    await hit('#leave-bioscope');await hit('#shelf');
    if (!full){
      for (const [i,key] of ['Whale.usdz','Whale-Poster.jpg','Whale-Wallpaper.jpg','Whale-Book.html','source'].entries()) {
        await hit('#files [data-piece="'+i+'"]');
        for(const a of ['#object-link','#item-sample']) {
          assert.equal(await p.getAttribute(a,'href'),links[key]);
          assert.equal(await p.getAttribute(a,'target'),'_blank');
        }
      }
    }else if (!touch) {
      await down('#object-link','771ab6973ddd3a1c112ee7143a46039b08e113254486f9fcb0e86dfb62a1a6d9');
      for (const [i,key] of [[1,'Whale-Poster.jpg'],[2,'Whale-Wallpaper.jpg'],[4,'Whale-Film.mp4']]){
        await hit('#files [data-piece="'+i+'"]');
        await down(i===4?'#object-link':'#portable-note button',manifest[key]);
      }
      await hit('#files [data-piece="3"]');
      await down('#portable-note button','b948291c627bc6285c1b0d0245a2071b3c9791d5c5bce43d3376e139397d918d');
      await hit('#object-link');
      const book=p.frameLocator('#bound-library iframe');
      await book.locator('#tabs button').nth(6).waitFor({state:'attached'});
      for(let i=0;i<7;i++){
        if(i)await book.locator('#later').click();
        await book.locator('body[data-page="'+i+'"] .spread:not([hidden])').waitFor();
      }
      await p.keyboard.press('Escape');
      await p.locator('#bound-library').waitFor({state:'detached'});
    }
    if(await p.locator('#collection[open]').count())await hit('#collection button.close');
    await hit('#wander');await p.waitForSelector('body[data-mode=roam]',{state:'attached'});
    assert.deepEqual(errors,[]);
    console.log(full?'Full':'Light',touch?'touch':'desktop','PASS · offline film, collection and whale');
  } finally {await ctx.close()}
}
withChrome(async b=>{
  for(const touch of [false,true])await check(b,false,touch);
  if(!process.argv.includes('--light'))for(const touch of [false,true])await check(b,true,touch);
}).catch(e=>{console.error(e.stack?.slice(0,800));process.exitCode=1});
