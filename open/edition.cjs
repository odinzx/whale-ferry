'use strict';
/* A single, checksummed public HTML is also the source of the optional art
 * pack. Only read data fields from the known edition. Never evaluate HTML. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { tmpdir } = require('node:os');
const { notice } = require('./notice.cjs');
const { split, verify } = require('../share/inputs.cjs');
const hash = b => createHash('sha256').update(b).digest('hex');
const base = '6a6e6b0d47b04c8b3a61777f8e5dd28e9f26677d93a663c9c49fcf8a82abb456';
const bookHash = 'b948291c627bc6285c1b0d0245a2071b3c9791d5c5bce43d3376e139397d918d';
const suffix = Buffer.from('\n' + notice + '\n');
const shelf = path.resolve('private/art-v1');
const source = 'private/build/Whale-Share.html';
const out = 'output/Whale-Ferry.html';

function recover(input) {
  const size = fs.statSync(input).size;
  assert([185389279, 185389279 + suffix.length].includes(size), 'Expected Whale-Ferry.html from v1.0.0');
  const bytes = fs.readFileSync(input);
  const original = bytes.subarray(0, 185389279);
  assert(hash(original) === base && (size === original.length || bytes.subarray(original.length).equals(suffix)), 'Edition checksum failed');
  const html = original.toString();
  function content(id) {
    const tag = 'id="' + id + '"';
    const start = html.indexOf(tag);
    assert(start > 0);
    return JSON.parse(html.slice(html.indexOf('>', start) + 1, html.indexOf('</script>', start)));
  }
  const { textures, cast, ambient } = content('cargo');
  for (const key of ['jove', 'ether', 'cassini']) delete textures[key];
  const book = content('book-front') + JSON.stringify({textures, cast, ambient}) +
    content('book-spine') + content('book-end');
  assert.equal(hash(book), bookHash);
  const dir = fs.mkdtempSync(path.join(tmpdir(), 'whale-art-'));
  try {
    fs.mkdirSync(path.join(dir, '发给朋友'));
    fs.writeFileSync(path.join(dir, '发给朋友', '鲸渡.html'), original);
    fs.writeFileSync(path.join(dir, 'Whale-Book.html'), book);
    split(dir, shelf);
    verify(shelf);
    console.log('Verified all 115 files in private/art-v1');
  } finally {
    fs.rmSync(dir, { recursive:true, force:true });
  }
}

function bind(from = shelf) {
  const art = verify(path.resolve(from));
  execFileSync(process.execPath, ['share/make.cjs', art], { stdio:'inherit' });
  const original = fs.readFileSync(source);
  const book = fs.readFileSync('private/build/Whale-Book.html');
  fs.mkdirSync('output', { recursive:true });
  fs.writeFileSync(out, Buffer.concat([original, suffix]));
  fs.writeFileSync('output/Whale-Book.html', Buffer.concat([book, suffix]));
  if (hash(original) === base && hash(book) === bookHash) console.log('Original masters match v1.0.0');
  else console.log('Local variation. Do not use as stock for npm run restore.');
  console.log(hash(fs.readFileSync(out)), out);
}

if (require.main === module) {
  try {
    const [, , action, input] = process.argv;
    if (action === 'restore') {
      assert(input, 'npm run restore -- "/path/to/Whale-Ferry.html"');
      recover(input);
    } else if (action === 'edition') bind(input);
    else throw new Error('Choose restore or edition');
  } catch (error) {
    console.error(error.message.slice(0,500)); process.exitCode = 1;
  }
}
module.exports = { recover, bind };
