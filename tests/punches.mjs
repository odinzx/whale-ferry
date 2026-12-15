/* Regression test for printed timestamps. Test on a fresh copy after
 * npm run extras. No browser, private photos or image metadata needed. */
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {receipt,parseMask,sequence,piece} from '../pier/pontoon.mjs';
import {sealTime} from '../pier/watches.mjs';
import {master,cutDisc} from '../pier/sleeper.mjs';
const require=createRequire(import.meta.url);
const sharp=require('sharp');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
globalThis.document={createElement:name=>{assert.equal(name,'canvas');return createCanvas(8,8)}};
const images=await Promise.all(Array.from({length:7},(_,i)=>loadImage('pier/media/hour'+i+'.webp')));
const c=createCanvas(12,12);
let ok=0,bad=0,heart=0,seen=new Set();
for(let at of ['2026-12-15T06:01:06','2026-12-15T13:54:29','2026-12-14T23:59:53','2028-02-29T23:59:59','2029-01-01T00:00:00','2038-07-18T18:01:07']){
 const first=sealTime(new Date(at+'+08:00').getTime()),s=sequence(first);
 assert.equal(s.join(''),at.replace(/\D/g,''));
 receipt(c,images,first);assert.deepEqual(parseMask(c),first);
 s.forEach(d=>seen.add(d));
 const b=c.toBuffer('image/png');
 for(let n of [448,571,693,1112,2082,4000]){
  const j=await sharp(b).resize(n).flatten({background:'#ece8dd'}).jpeg({quality:n===448?66:71}).toBuffer();
  const im=await loadImage(j);
  assert.deepEqual(parseMask(im),first);ok++
 }
 const g=c.getContext('2d');
 // The checker must reject damage to a single digit, an extra punch,
 // or a missing punch.
 const restore=g.getImageData(0,0,c.width,c.height);
 for(let i=0;i<14;i++){
  let x=piece.x+i*piece.dx,y=j=>piece.y+(9-j)*piece.dy;
  g.fillStyle='#f1d9ad';g.fillRect(x-29,y(s[i])-29,58,58);
  assert.throws(()=>parseMask(c));bad++;
  g.fillStyle='#151d19';g.fillRect(x-21,y((s[i]+1)%10)-21,42,42);
  assert.throws(()=>parseMask(c));bad++;
  g.putImageData(restore,0,0)
 }
 const [a,t]=cutDisc(s);assert.equal(a.length,48000*7);
 const wave=new Uint8Array(await master([a,t]).arrayBuffer());assert.equal(wave.length,44+48000*7*4);
 for(let i=0;i<a.length;i++){
  assert(Math.abs(a[i])<.74&&Math.abs(t[i])<.74);
  heart+=a[i]*a[i]+t[i]*t[i]
 }
}
assert(heart>2100);assert.equal(seen.size,10);
console.log('PASS',seen.size,'digits',ok,'JPEG recoveries',bad,'damaged plates rejected.')

