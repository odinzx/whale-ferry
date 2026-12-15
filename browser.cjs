'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {withChrome}=require('./tests/browser.cjs'),serve=require('./serve.cjs');
const {once}=require('node:events');
const {pathToFileURL}=require('node:url');
const run=async()=>{
  const srv=serve('output','Whale.html',0);
  try{
    await once(srv,'listening');
    await withChrome(async b=>{
      for(const [width,height,touch] of [[1380,845,false],[390,844,true]]){
        const ctx=await b.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:touch,deviceScaleFactor:1});
        const base=touch?pathToFileURL(path.resolve('output')+path.sep).href:'http://127.0.0.1:'+srv.address().port+'/';
        const p=await ctx.newPage();p.setDefaultTimeout(13000);
        const errors=[];
        p.on('pageerror',e=>errors.push(e.message.slice(0,150)));
        p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))errors.push('external')});
        p.on('response',r=>{if(r.status()>=400)errors.push(r.status())});
        const click=s=>p.locator(s).first()[touch?'tap':'click']();
        await p.goto(base+(touch?'Whale.html':''));
        await p.locator('body[data-mode="cover"]:not([data-loading])').waitFor({state:'attached'});
        await click('#wander');await p.locator('body[data-mode="roam"]').waitFor({state:'attached'});
        await p.goto(base+'Letter.html');
        await p.locator('#wind').waitFor();await click('#wind');
        await p.locator('#toggle').waitFor();
        await click('#toggle');
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        assert.deepEqual(errors,[]);
        console.log(width,touch?'离线触屏':'本机 HTTP','鲸背漫游、发条信播放与暂停通过');
        await ctx.close();
      }
    })
  }finally{srv.closeAllConnections();srv.close()}
};
run().catch(e=>{console.error(e.stack?.slice(0,780));process.exitCode=1});

