// One character, one tine. Zero is a rest. The same Unicode rule powers
// the hidden six-note phrase in the original Whale Ferry.
import {cutDisc, beat, offset, duration, rate, master} from '../pier/sleeper.mjs';
export {beat, offset, duration, rate, master};
export const count = 14;
export const site = 'https://odinzx.github.io/whale-ferry/';
export const letters = s => typeof Intl.Segmenter === 'function'
  ? Array.from(new Intl.Segmenter('zh', {granularity:'grapheme'}).segment(s), item => item.segment)
  : Array.from(s);
export const tidy = s => String(s || '').normalize('NFC')
  .replace(/[\u0000-\u001f\u007f-\u009f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g,'')
  .replace(/\s+/gu,' ').trim();

export function notes(line) {
  const text = tidy(line);
  const glyphs = letters(text);
  if (!text || /[\ud800-\udfff]/u.test(text) || text.length > 180 || glyphs.length > count || glyphs.some(x => x.length > 40)) throw Error('length');
  const keys = Array(count).fill(0);
  const captions = Array(count).fill('');
  glyphs.forEach((c, i) => {
    // Short wishes leave a little more air between words.
    const slot = glyphs.length <= 7 ? i * 2 : i;
    if (c !== ' ') keys[slot] = c.codePointAt(0) % 9 + 1;
    captions[slot] = c;
  });
  return { keys, captions, text };
}

export function music(keys) {
  if (!valid(keys)) throw Error('score');
  return cutDisc(Array(count).fill(0), keys.map(key => key ? 1 << key : 0));
}

export const valid = keys => Array.isArray(keys) && keys.length === count &&
  keys.every(n => Number.isInteger(n) && n >= 0 && n <= 9) && keys.some(n => n > 0);

// Two independently punched checks, separate from the melody. A changed
// digit cannot pass the first sum. These are for damage, not authentication.
export function punch(keys) {
  if (!valid(keys)) throw Error('score');
  const a = keys.reduce((s,n) => s + n, 7) % 10;
  const b = keys.reduce((s,n,i) => s + n * (i + 1), 3) % 10;
  return [a, ...keys, b];
}
export function unpack(row) {
  const keys = row.slice(1,-1);
  if (row.length !== 16 || !valid(keys) || !punch(keys).every((n,i) => row[i] === n)) throw Error('checksum');
  return { keys, captions:Array(count).fill(''), text:'' };
}
export function pageLink(song, en = false) {
  // The fragment carries only the current message (or a score-only ticket).
  return site + (en ? '?lang=en' : '') + (song.text ? '#v1=' + encodeURIComponent(song.text) : '#t1=' + punch(song.keys).join(''));
}
export function readLink(hash) {
  if (!hash || hash === '#') return null;
  if (hash.length > 2200) throw Error('link');
  if (hash.startsWith('#v1=')) return notes(decodeURIComponent(hash.slice(4)));
  if (/^#t1=\d{16}$/.test(hash)) return unpack(Array.from(hash.slice(4),Number));
  throw Error('link');
}
