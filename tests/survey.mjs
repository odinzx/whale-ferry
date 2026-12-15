/* A virtual paper test. Draw at 355.6 dpi, colour a printed sheet with
 * rough strokes, then photograph a plane from different poses. Only JPEGs
 * go to the optical reader. No physical printing is asserted by this test. */
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {composeA4,a4File} from '../pier/houseprint.mjs';
import {page,stave,zero,slot,call,pins} from '../pier/paperfold.mjs';
import {receipt,sequence} from '../pier/pontoon.mjs';
import {readPage} from '../pier/photometry.mjs';
import {sealTime} from '../pier/watches.mjs';
import {random} from '../app/instruments/brass.mjs';
const require=createRequire(import.meta.url);
const sharp=require('sharp');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
globalThis.document={createElement:()=>createCanvas(1,1)};
const {sin,cos,round,max,min,abs,PI,floor}=Math,rnd=random(632031);
const faces=await Promise.all(Array.from({length:7},(_,i)=>loadImage('pier/media/hour'+i+'.webp')));
const frame=createCanvas(1,1),pass=createCanvas(1,1);
const n=Number(process.argv[2]||30);
function ink(g,mask,amount=1){
 g.save();g.scale(14,14);g.lineCap=g.lineJoin='round';
 for(let i=0;i<14;i++)for(let j=0;j<10;j++)if(mask[i]&1<<j){
  let [x,y]=slot(i,j);
  g.save();g.translate(x+(rnd()-.5)*.72,y+(rnd()-.5)*.62);g.rotate(rnd()*PI);
  g.lineWidth=.667;g.globalAlpha=amount;
  g.strokeStyle=['#24323d','#0c3555','#3f3d40','#261428'][floor(rnd()*4)];
  for(let l=0;l<9;l++){
   const a=(l-4)*.451,r=Math.sqrt(max(.23,3.888-a*a));
   g.beginPath();g.moveTo(-r-.075+rnd()*.482,a-.13);
   g.quadraticCurveTo(.35,a+(rnd()-.5)*.88,r-.162+rnd()*.477,a+.15);g.stroke()
  }
  g.restore()
 }
 g.restore()
}
async function camera(sheet,k){
 const tilt=((k*13)%59-29)*PI/180,bank=((k*19)%65-32)*PI/180;
 let turn=k%4*PI/2+((k*79)%57-28)*PI/180;
 const mirror=k%7===3;
 const R=[[cos(bank),sin(bank)*sin(tilt),sin(bank)*cos(tilt)],[0,cos(tilt),-sin(tilt)],[-sin(bank),cos(bank)*sin(tilt),cos(bank)*cos(tilt)]];
 const U=R[0].map((a,i)=>a*cos(turn)-R[1][i]*sin(turn)),V=R[1].map((a,i)=>a*cos(turn)+R[0][i]*sin(turn)),Z=R[2];
 const D=479+220*rnd();
 const h=[1440,1873,1170,1592,2210,1053,1281,1724,1811][k%9];
 const w=round(h*(.747+.10*rnd()));
 const W=k%2?h:w,H=k%2?w:h,shiftX=(rnd()-.5)*.061*W,shiftY=(rnd()-.5)*.066*H;
 const model=r=>[-105,105].flatMap(x=>[-148.5,148.5].map(y=>abs((r[0]*x+r[1]*y)/(D+Z[0]*x+Z[1]*y))));
 const L=(.41+.05*rnd())*min(W/max(...model(U)),H/max(...model(V)));
 const source=sheet.getContext('2d').getImageData(0,0,sheet.width,sheet.height).data,fw=sheet.width,fh=sheet.height;
 const pixels=Buffer.allocUnsafe(W*H*3);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const p=((mirror?W-1-x:x)+y*W)*3,u=(x-.5*W-shiftX)/L,v=(y-.5*H-shiftY)/L;
  const z=D*Z[2]/(u*U[2]+v*V[2]+Z[2]);
  const a=(z*(u*U[0]+v*V[0])+(z-D)*Z[0]+105)*14;
  const b=(z*(u*U[1]+v*V[1])+(z-D)*Z[1]+148.5)*14;
  const noise=(rnd()+rnd()-1)*(k%4===0?18:11);
  if(a<0||a>=fw-1||b<0||b>=fh-1){
   const table=k%3===0?161:55;
   const value=table+noise+8*sin(.307*x+.011*y)+19*cos(.021*x+.011*y);
   pixels[p]=value*1.112;pixels[p+1]=value*.936;pixels[p+2]=value*.758;
   continue
  }
  const x0=floor(a),y0=floor(b),dx=a-x0,dy=b-y0,q=4*(x0+fw*y0);
  const shade=.976-.176*(x/W)-.087*(y/H)-.27/(1+Math.exp((x/W-.32+.513*(y/H-.5))*(20+k%16)));
  for(let j=0;j<3;j++){
   let offset=q+j;
   let p0=source[offset]*(1-dx)+dx*source[offset+4];
   let p1=source[offset+4*fw]*(1-dx)+dx*source[offset+4*fw+4];
   let weight=(1-.039*j)*shade;
   pixels[p+j]=min(255,max(0,10+noise+weight*(p0*(1-dy)+p1*dy)))
  }
 }
 let op=sharp(pixels,{raw:{width:W,height:H,channels:3}}).blur(.465+(k%4)*.121);
 if(k%6===1)op=op.grayscale();
 return op.jpeg({quality:63+(k%5)*7}).toBuffer()
}
let fail=0,weak=0,time=0,mark=0;
for(let k=0;k<n;k++){
 const t=sealTime(Date.parse('2026-12-14T23:59:53+08:00')+(k>0?Math.floor(rnd()*3.38e11):0));
 const mask=k===0?call([2,6,5,7,9,8,4,5,1,3,5,7,8,9]):Array.from(zero(),()=>!floor(rnd()*6)?0:1<<floor(10*rnd())|(rnd()<.27?1<<floor(10*rnd()):0));
 if(!k||k%4===0){mask[6]=0;mask[9]|=36;mask[13]|=65}
 receipt(pass,faces,t);composeA4(frame,pass);ink(frame.getContext('2d'),mask,.827+.169*rnd());
 if(!k){
  const jpg=frame.toBuffer('image/jpeg',96);
  fs.writeFileSync('proof/real-page.pdf',Buffer.from(await a4File(jpg).arrayBuffer()));
  fs.writeFileSync('proof/real-page.jpg',jpg);
  fs.writeFileSync('proof/real.json',JSON.stringify({t,mask}))
 }
 const bytes=await camera(frame,k),info={};
 if(k<6)fs.writeFileSync('proof/bent-'+k+'.jpg',bytes);
 const im=await loadImage(bytes),start=performance.now();
 try{
  let r=readPage(im,info),ms=performance.now()-start;
  assert.deepEqual(r.mask,mask);
  assert.deepEqual(r.time,t);
  assert.equal(r.flipped,k%7===3);
  weak+=r.weak.length;
  mark+=mask.reduce((s,n)=>s+n.toString(2).split('1').length-1,0);time+=ms;
  console.log('OK',k,t.clock,r.quality.toFixed(3),r.score.toFixed(3),r.weak.length,Math.round(ms))
 }catch(e){
  console.log('BAD',k,e.message.split('\n').join(' ').slice(0,275),JSON.stringify(info).slice(0,230));
  fs.writeFileSync('proof/bent-fail-'+k+'.jpg',bytes);fail++
 }
}
for(let [x,y] of pins){
 let g=frame.getContext('2d'),r=g.getImageData(0,0,frame.width,frame.height);
 g.fillStyle='#fff';g.fillRect((x-6)*14,(y-6)*14,12*14,12*14);
 assert.throws(()=>readPage(frame));g.putImageData(r,0,0)
}
assert.throws(()=>readPage(pass));
for(let im of faces)assert.throws(()=>readPage(im));
console.log('Correct',n-fail,'of',n,'sheets,',mark,'marks,',weak,'faint,',Math.round(time/(n-fail)),'ms mean read, 14 invalid images rejected');
assert.equal(fail,0)
