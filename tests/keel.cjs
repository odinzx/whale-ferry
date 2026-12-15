const {open,withChrome}=require('./browser.cjs'),fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const [file='output/limit.html',id='keel1',mode='full',release='0']=process.argv.slice(2);
withChrome(async b=>{
 let ctl=release!=='1';
 const {ctx,page:p,errors,alerts}=await open(b,{load:file,ctl,w:1356,h:792});
 const act=a=>p.locator('[data-act="'+a+'"]:visible').first().click();
 const wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k);
 let requests=[];p.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())});
 let views=[];
 const snap=async(name,d=661)=>{
  await wait(d);
  const data=await p.screenshot({path:'proof/'+id+'-'+name+'.jpg',type:'jpeg',quality:93});
  views.push(data);assert(!errors.length)
 };
 const cam=async key=>{
  if(!ctl)return;
  let data=await p.evaluate(()=>{
   const h=nightshift,v=h.v,cam=v.cam,m=v.helm;
   return [v.site,v.age,Math.hypot(...cam.p.map((x,i)=>cam.a[i]-x)),cam.lens,...cam.a,m.goal.r,!!v.transition]
  });
  console.log('POSE',key,data.map(x=>typeof x==='number'?x.toFixed(3):x).join(' '))
 };
 async function drag(x,y,u,v,steps=17){
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(u,v,{steps});await p.mouse.up()
 }
 const lens=n=>p.locator('#angle').selectOption(n);
 try{
  await wait(1036);await p.locator('#wander').click();await wait(1457);
  if(ctl){
   const diagnostic=await p.evaluate(()=>{
    const th=nightshift.th,t=performance.now(),p=[];
    for(let [x,y] of [[672,362],[551,422],[840,308],[685,336],[188,360],[777,143],[646,303],[725,608]])p.push(th.pick(x,y));
    return [(performance.now()-t)/p.length,p.filter(x=>!!x).length]
   });
   console.log('RAY',...diagnostic)
  }
  await snap('sea',410);
  await p.mouse.move(694,323);
  for(let j=0;j<9;j++)await p.mouse.wheel(0,-182);
  await snap('register',1219);await cam('zoom');
  await drag(506,370,1193,308);await snap('port');await cam('port');
  await drag(1133,395,403,157);await snap('reverse');await cam('reverse');
  await p.keyboard.down('Shift');await drag(801,491,361,614);await p.keyboard.up('Shift');await snap('pan');await cam('pan');
  await key('0');await snap('rest',1171);await cam('rest');
  await lens('ride');await snap('train',1851);await cam('ride');
  await drag(526,318,862,496);await snap('level',92);await cam('rise');
  await snap('new',1217);await cam('new');
  if(ctl)assert(await p.evaluate(()=>nightshift.v.site==='sea'&&nightshift.v.helm.pose.r>22));
  await lens('eye');await snap('eye',1671);
  await p.mouse.move(616,352);
  for(let i=0;i<12;i++){await p.mouse.wheel(0,-81);await wait(39)}
  await snap('nudge',1094);await cam('nudge');
  if(mode==='full'){
   for(let id of ['ride','train','post','eye','calf','horn','city','wind','time','bird','rear','sea']){
    await lens(id);await snap('mid-'+id,587);await snap('end-'+id,882);await cam(id)
   }
  }
  let rows=Math.ceil(views.length/5),pictures=[];
  for(let [i,buf] of views.entries())pictures.push({input:await sharp(buf).resize(273,159).png().toBuffer(),left:i%5*276,top:Math.floor(i/5)*162});
  await sharp({create:{width:1380,height:162*rows,channels:3,background:'#7d4b30'}}).composite(pictures).jpeg({quality:91}).toFile('proof/'+id+'-grid.jpg');
  console.log('PASS',id,requests.length,alerts.length,errors.length)
 }catch(e){await p.screenshot({path:'proof/'+id+'-issue.jpg'});throw e}
 finally{await ctx.close()}
}).catch(e=>{console.error(e);process.exit(1)})
