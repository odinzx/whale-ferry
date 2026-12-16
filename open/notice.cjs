'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = 'https://github.com/odinzx/whale-ferry';
const licence = fs.readFileSync(path.join(__dirname, '..', 'LICENSE'), 'utf8').trim();
const notice = [
  '<!-- Whale Ferry / 鲸渡 · v1.0.0',
  root,
  'Code only / 仅代码适用 MIT. Art and sound are licensed separately.',
  root + '/blob/v1.0.0/ARTWORK.md',
  '', licence, '-->'
].join('\n');
module.exports = { notice, root };
