const {chromium}=require('playwright');
const fs=require('fs'),{pathToFileURL}=require('url'),path=require('path');
async function withChrome(fn){
 const browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--no-default-browser-check']});
 try{await fn(browser)}finally{await browser.close()}
}
async function open(browser,{w=1480,h=843,dpr=1,touch=false,album=false,load='output/play.html',ctl=true,privateMode=false,reducedMotion='no-preference'}={}){
 const ctx=await browser.newContext({offline:true,viewport:{width:w,height:h},deviceScaleFactor:dpr,acceptDownloads:true,hasTouch:touch,reducedMotion});
 if(privateMode)await ctx.addInitScript(()=>{
  Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Private window','SecurityError')}});
  for(const name of ['AudioContext','webkitAudioContext','OfflineAudioContext','webkitOfflineAudioContext','VideoEncoder','AudioEncoder'])Object.defineProperty(window,name,{value:undefined});
 });
 if(album&&!ctl)await ctx.addInitScript(()=>{
  const old=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(name,...args){if(/^webgl/.test(name))return null;return old.call(this,name,...args)}
 });
 const page=await ctx.newPage();
 const errors=[],alerts=[];
 page.on('pageerror',e=>{if(errors.length<4)console.log('ERROR',e.stack.slice(0,870));errors.push(String(e))});
 page.on('console',m=>{
  if(m.type()==='error'||m.type()==='warning'){
   if(alerts.length<6)console.log('Console',m.type(),m.text().slice(0,675));
   alerts.push(m.text());if(m.type()==='error')errors.push(m.text())
  }
 });
 const start=performance.now();
 await page.goto(pathToFileURL(path.resolve(load)).href+(album?'#album':''),{waitUntil:'load',timeout:40000});
 await page.waitForSelector('body:not([data-loading])',{state:'attached',timeout:20000});
 let latency=performance.now()-start;
 if(ctl){
  const data=await page.evaluate(async()=>{await window.prepared;const b=window.nightshift;if(!b)throw Error('no controller');return {flat:b.flat,ms:b.th.ship?.stats.ms,quality:b.quality}});
  console.log('READY',Math.round(latency),w,h,JSON.stringify(data));
  if(!!album!==data.flat)throw Error('Fallback mismatch')
 }
 return {page,ctx,errors,alerts,latency,getInfo:async()=>page.evaluate(()=>({mode:document.body.dataset.mode,title:document.title,text:document.body.innerText.slice(0,120)}))}
}
module.exports={withChrome,open};
