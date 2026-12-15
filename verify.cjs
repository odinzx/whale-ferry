'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const file=p=>fs.readFileSync(p);
function pick(s,flag) {
 const start=s.indexOf(flag),i=s.indexOf('>',start)+1,j=s.indexOf('</script>',i);
 assert(start>0&&j>i);
 return s.slice(i,j);
}
const page=file('output/Whale.html').toString();
const cargo=JSON.parse(pick(page,'<script type="application/json" id="cargo"'));
const letter=file('output/Letter.html').toString();
const source=Buffer.from(pick(page,'<script id="negatives"'),'base64');
assert.equal(hash(source),hash(file('forge/negative.bin')));
assert(cargo.paper.length>1000);
assert.equal(Object.keys(cargo.harbor.media).length,20);
assert.equal(Object.keys(cargo.audio).length,8);
assert(page.includes('惊艳我一下？')&&page.includes('265798'));
assert.equal(Array.from('惊艳我一下？',c=>c.codePointAt(0)%9+1).join(''),'265798');
assert(letter.includes('id="wind"')&&letter.includes('id="author"'));
for(const s of [page,letter]){
 assert(!/<(?:script|img|link|source)\b[^>]*\b(?:src|href)="https?:/i.test(s));
 assert(!s.includes('<!-- workshop -->'));
}
console.log('通过 · 两个入口、八轨音频、二十份渡口图版、乐谱、八音匣封装');

