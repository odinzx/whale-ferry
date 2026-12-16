import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import sharp from 'sharp';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {notes,punch,unpack,readLink,pageLink,master,music,count} from '../seven/score.mjs';
import {drawCard,readCard,x,y,width,height} from '../seven/card.mjs';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const photos = await Promise.all(['seven/sea.webp','art/folio/morning.webp'].map(name=>loadImage(name)));
const card=createCanvas(width,height), sensor=createCanvas(width,height);
const first=notes('惊艳我一下？');
assert.equal(first.keys.filter(Boolean).join(''),'265798');
assert.deepEqual(readLink(new URL(pageLink(notes('👩‍🚀你好，🌙'))).hash),notes('👩‍🚀你好，🌙'));
assert.throws(()=>notes('一'.repeat(count+1)));
assert.throws(()=>notes('   '));
assert.throws(()=>notes('\ud83c'));
assert.equal(new URL(pageLink(first,true)).search,'?lang=en');
assert.equal(new URL(pageLink(first)).search,'');
const firstTicket = readCard(await loadImage('guide/plates/ticket.jpg'),sensor);
assert.deepEqual(firstTicket.keys,notes('让生命影响生命').keys);
for(const input of ['#v1=%', '#v1='+'x'.repeat(181), '#t1=0000000000000000', '#t1=123'])assert.throws(()=>readLink(input));
const tracks = [notes('愿每一扇窗，都等得到清晨'),notes('Let there be ☀'),first,
  {text:'月舟云灯花星',keys:[9,8,7,6,5,4,3,2,1,0,3,1,0,6]}];
let pics=0,bad=0;
for(const [index,track] of tracks.entries()){
  const {keys}=track;
  const row=punch(keys);
  for (const [i,n] of row.entries())for(let k=0;k<10;k++) if(k!==n) {
    const forgery=row.slice();forgery[i]=k;
    assert.throws(()=>unpack(forgery));bad++;
  }
  drawCard(card,photos[index%2],track,index===1);
  const clean=card.toBuffer('image/png');
  assert.deepEqual(readCard(card,sensor).keys,keys);
  if(process.argv.includes('--proof')) {
    fs.mkdirSync('proof',{recursive:true});
    fs.writeFileSync('proof/seven-'+index+'.png',clean);
  }
  for (const w of [400,480,640,1080,1600]) {
    const jpg=await sharp(clean).resize(w).jpeg({quality:w<600?45:65}).toBuffer();
    const back=readCard(await loadImage(jpg),sensor);
    assert.deepEqual(back.keys,keys);
    assert.deepEqual(readLink(new URL(pageLink(back)).hash),back);
    pics++;
  }
  const g=card.getContext('2d');
  g.fillStyle='#f2ede3';g.fillRect(x(7)-19,y(row[7])-16,38,32);
  assert.throws(()=>readCard(card,sensor));bad++;
  g.fillStyle='#131b28';g.fillRect(x(7)-13,y((row[7]+1)%10)-12,26,24);
  assert.throws(()=>readCard(card,sensor));bad++;
}
const wav = async keys=> Buffer.from(await master(music(keys)).arrayBuffer());
const audio=await wav(first.keys);
assert.equal(audio.length,44+48000*7*4);
assert.equal(audio.toString('ascii',0,4),'RIFF');
assert.equal(audio.readUInt32LE(24),48000);
assert.equal(audio.readUInt16LE(22),2);
assert.equal(hash(audio),hash(await wav(unpack(punch(first.keys)).keys)));
assert.notEqual(hash(audio),hash(await wav(tracks[0].keys)));
assert(audio.some((v,i)=>i>44&&v>10&&v<245));
console.log('Seven Seconds ·',pics,'JPEGs played back,',bad,'damaged scores rejected, 7 s stereo WAV');
