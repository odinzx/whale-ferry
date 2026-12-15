const {createCanvas}=require('@napi-rs/canvas');
const assert=require('node:assert/strict');
globalThis.makePlate=(x,y)=>createCanvas(x,y);
globalThis.localStorage={state:{},getItem(k){return this.state[k]},setItem(k,v){this.state[k]=v}};
(async()=>{
 const {makeTrack,extraTracks,railPath,railHint,follow,enumerate,step,rotate,dialHint,dialSteps,song,syllables,legend,tones}=await import('../app/instruments/law.mjs');
 const {Meridian}=await import('../app/instruments/meridian.mjs');
 const {Chimes}=await import('../app/instruments/chime.mjs');
 const {Rails}=await import('../app/instruments/rail.mjs');
 const {Voyage,openLog,count}=await import('../app/voyage.mjs');
 let n=0,boards=[makeTrack(),...extraTracks()];
 for(let b of boards){
  const all=enumerate(b);assert.equal(all.length,1);
  let maxD=0;
  for(let i=0;i<30;i++){
   const turns=b.tiles.map(t=>i?Math.floor((137*t.id+131*i+71)%39)/1|0:t.initial);
   let info=follow(b,turns),j=0;
   while(!info.solved){
    const h=railHint(b,turns);assert.ok(h);
    const v=h.delta<0?1:0;
    turns[h.id]+=h.delta;info=follow(b,turns);j++;
    assert.ok(j<=16)
   }
   n++;
   const road=railPath(info.walk);
   assert.equal(road.pickup.length,2);
   for(let t=0;t<road.dist;t+=.029){
    let a=road.pose(t),v=road.pose(t+.023);
    const d=Math.hypot(a.x-v.x,a.y-v.y);
    assert.ok(d<=.023001);maxD=Math.max(maxD,d)
   }
  }
 }
 let maxHits=0,distribution=[];
 for(let n=0;n<1728;n++){
  let pos=[n%12,Math.floor(n/12)%12,Math.floor(n/144)%12];
  const steps=dialSteps(pos);let hits=0;
  for(let q of steps){
   pos=rotate(pos,q.id,q.delta);hits+=Math.abs(q.delta)
  }
  distribution[hits]=(distribution[hits]||0)+1;
  assert.deepEqual(pos,[0,0,0]);maxHits=Math.max(hits,maxHits);
 }
 console.log('rail checks',n,'boards',boards.length,'dial',distribution.reduce((a,b)=>a+b,0),'max',maxHits);
 assert.equal(song.map(id=>syllables[id]).join(''),'惊艳我一下？');
 const p=new Meridian(()=>{});for(let i=0;i<2;i++){p.down(70,371);p.up()}
 assert.deepEqual(p.position,[0,8,1]);
 let tonesPlayed=[];
 const box=new Chimes((type,a)=>{if(type==='note')tonesPlayed.push(a.id)});
 for(let j=0;j<240;j++)box.update(1/60);
 assert.deepEqual(tonesPlayed,song);box.play(3);assert.equal(box.good,0);
 for(let k of song){assert.equal(box.keyboard(legend[k]),true);box.update(.2)}
 assert.ok(box.win);assert.equal(box.good,6);
 const choices=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 for(let perm of choices){
  const log=[];
  const v=new Voyage((name,a)=>{log.push([name,a?.to])},{calm:false},{mask:0,awake:false,stages:[null,null,null],deck:0});
  function wait(n){
   for(let i=0;i<Math.ceil(n*30);i++){
    let {s,cam}=v.step(1/30,i%2?.457:1.773);
    assert.ok(cam.a.every(Number.isFinite)&&cam.p.every(Number.isFinite)&&Number.isFinite(cam.lens));
    assert.ok(Number.isFinite(s.time)&&Number.isFinite(s.sky));
   }
  }
  v.startSail();wait(12);assert.equal(v.mode,'deck');assert.equal(v.seconds,53);
  for(let [i,station] of perm.entries()){
   v.enter(station);wait(1.224);
   v.machine.assist();v.exitDevice();wait(.273);
   let sav=openLog();assert.ok(sav.stages[station]);
   v.enter(station);wait(1.246);v.assist();wait(14.573);
   assert.equal(v.seconds,55+2*i);
   assert.equal(v.mode,i===2?'write':'deck');
  }
  assert.equal(v.seconds,59);v.send('从昨夜到今天。');wait(25.72);assert.equal(v.mode,'reply');
  assert.equal(v.seconds,60);v.roam();v.view('ride');wait(21);assert.equal(v.mode,'roam');
  v.enter(1);wait(1);assert.ok(v.free);v.exitDevice();wait(1);v.returnFromRoam();assert.equal(v.mode,'reply');
  assert.equal(openLog().post,'从昨夜到今天。');
  v.reset();assert.equal(v.mode,'cover');assert.equal(openLog().mask,0);
  console.log('permutation',perm.join(''),'ok');
 }
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1});
