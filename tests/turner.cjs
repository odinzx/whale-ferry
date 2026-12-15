const {withChrome,open}=require('./browser.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const [file='output/Debug.html',tag='dresser',list='1470x864',mode='turn']=process.argv.slice(2);
withChrome(async b=>{
 for(let fmt of list.split(',')){
  const [w,h]=fmt.split('x').map(Number);
  const album=mode==='flat',ctl=mode==='proof'||mode==='stress';
  const {ctx,page:p,errors}=await open(b,{w,h,touch:w<631||h<526,load:file,ctl,album,reducedMotion:mode==='quiet'?'reduce':'no-preference'});
  const click=q=>p.locator(q).first().click({timeout:4900});
  const wait=t=>p.waitForTimeout(t),show=async (label,t=471)=>{
   await wait(t);await p.screenshot({path:'proof/'+tag+'-'+fmt+'-'+label+'.jpg',quality:94})
  };
  await click('#shelf');
  if(!album)await p.waitForSelector('#plinth[data-glass]',{timeout:9477});
  const base=await p.locator('#pedestal').boundingBox(),x=base.x+base.width*.453,y=base.y+base.height*.479;
  console.log(fmt,JSON.stringify(base),await p.locator('#pedestal canvas').count());
  const work=async i=>{
   let out=await p.evaluate(i=>{
    const u=window.nightshift.harbor.plinth,q=u.film;
    q.resize(924,1072,1.672);
    const [yaw,tilt,x,y,z,r,wide,tall,ap]=u.to;
    const shot={yaw,tilt,aim:[x,y,z],r,span:Math.max(wide/.881,tall*1072/924),ap,Y:-.0468};
    q.draw(shot,{phase:.02,now:.48,flip:i===2?1:0,awake:.751});
    const data=q.node.toDataURL('image/png');u.request();return data
   },i);
   fs.writeFileSync('proof/turnery-'+i+'.png',Buffer.from(out.split(',')[1],'base64'));
  };
  for(let i of [0,1,2,0]){
   await click('#plinth-controls button[data-plinth="'+i+'"]');
   if(i===2&&!album)await show('flight',768);
   await show('look'+i,album?398:i===2?935:1591);
   if(mode==='proof')await work(i);
   if(!album)assert.equal(await p.locator('#plinth[data-glass]').count(),1);
  }
  if(!album){
   if(mode!=='quiet')await click('#still-toggle');
   assert.equal(await p.locator('#still-toggle').getAttribute('aria-pressed'),'false');
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-base.width*.36,y+base.height*.12,{steps:16});await p.mouse.up();
   await show('back',517);
   await p.locator('#pedestal').focus();
   for(let k of ['ArrowLeft','ArrowDown','+','+','+','+'])await p.keyboard.press(k);
   await show('zoom');await p.keyboard.press('Home');await show('reset',1543);
   if(ctl){
    const stats=await p.evaluate(()=>{
     const s=window.nightshift.harbor.plinth;return [s.want,s.play,s.zoom,s.current[0],s.film.gl.info.memory.geometries]
    });console.log('Reset',stats);assert(Math.abs(stats[2]-1)<.01&&Math.abs(stats[3]+.476)<.015);
   }
   await click('#still-toggle');
   await click('[data-piece="1"]');await wait(332);
   assert.equal(await p.locator('#plinth').isVisible(),false);
   await click('[data-piece="0"]');await p.waitForSelector('#plinth[data-glass]');await wait(376);
   if(mode==='stress'){
    await p.evaluate(()=>window.nightshift.harbor.plinth.film.gl.forceContextLoss());
    await p.waitForSelector('#plinth:not([data-glass])');await show('unplug');
    await click('[data-plinth="1"]');await show('paper')
   }
  }
  await p.keyboard.press('Escape');await wait(529);
  assert.equal(await p.locator('#collection[open]').count(),0);
  assert.equal(await p.locator('#pedestal canvas').count(),0);
  await show('returned',204);
  console.log('DONE',fmt,errors.length);
  await ctx.close();assert.deepEqual(errors,[])
 }
}).catch(e=>{console.error(e);process.exit(1)})

