'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { template, write } = require('../parcel/wrap.cjs');
const { notice } = require('./notice.cjs');

async function letter(file) {
  // Share the actual letter engine, including the character-to-reed mapping.
  const { address, valid, compose } = await import('../parcel/stock.mjs');
  assert(fs.statSync(file).size < 32768, 'Keep the JSON under 32 KiB.');
  const spec = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  assert(spec && typeof spec === 'object' && !Array.isArray(spec), 'Expected an object');
  assert(Object.keys(spec).every(key => ['to','from','line','score'].includes(key)), 'Use to, from, line and optional score');
  const note = address(spec);
  for (const key of ['to','from','line']) {
    assert(typeof spec[key] === 'string' && note[key].length && note[key] === spec[key].trim().normalize('NFC'),
      '请检查 ' + key + '。署名最多 10 个字，正文最多 36 个字、三行。');
  }
  if (spec.score === undefined) note.score = compose(note.line);
  else assert(valid(spec.score) && spec.score.some(Boolean), 'score needs 16 integers from 0 to 63 and at least one note');
  write('output/Letter.html', template().replace('</head>', notice + '\n</head>'), {
    note, author:false, embedded:false
  });
}
module.exports = letter;
if (require.main === module) letter(process.argv[2] || 'examples/letter.json').catch(error => {
  console.error(error.message); process.exitCode = 1;
});
