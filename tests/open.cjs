'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {notice}=require('../open/notice.cjs');
const {links}=require('../open/shelf.cjs');
const {readFileSync:read}=fs;
const main=read('output/Whale.html','utf8');
const letter=read('output/Letter.html','utf8');
const seven=read('output/Seven.html','utf8');
for(const doc of [main,letter,seven]){
  assert(doc.includes(notice));
  assert(!doc.includes('Whale-Workshop.zip'));
  assert(!doc.includes('letter-cargo'));
  assert(!doc.includes('heyi-stock'));
  assert(!doc.includes('/Users/'));
  assert(!/<(?:script|img|link|source)\b[^>]*\b(?:src|href)="https?:/i.test(doc));
}
for(const file of Object.values(links))assert(main.includes(file));
assert(!/href="Whale/.test(main));
const payload=/<script id="stamp"[^>]*>([^<]+)<\/script>/.exec(letter);
const {note}=JSON.parse(Buffer.from(payload[1],'base64'));
const expected=require('../examples/letter.json');
for(const key of ['to','from','line'])assert.equal(note[key],expected[key].trim().normalize('NFC'));
assert(note.score.length===16 && note.score.some(Boolean));
assert(seven===read('docs/index.html','utf8'),'Refresh docs/index.html with npm run pages');
assert(Buffer.byteLength(seven)<780000);
assert.equal(require('../package.json').private,true);
assert(!read('LICENSE','utf8').includes('All rights reserved'));
console.log('Open edition · code notices, shelf, sample letter and standalone Pages artifact verified');
