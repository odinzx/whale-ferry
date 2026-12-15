/* A stock .mid and an uncompressed stereo print. Ink on each card is only
 * an annotation; the text never goes near an HTML or SVG parser. */
import {timing} from '../app/negative.mjs';
import {swing,setting,original,pluck} from '../app/cantilena.mjs';
import {proper,units} from '../app/glyphs.mjs';
export {original,pluck};
export const pitch=['D4','E4','F♯4','A4','B4','D5','E5','F♯5','A5'],rate=timing.rate;
export function clean(str){return units(proper(str)).slice(0,12).join('')}
export function letterpress(ink){
 const voices=setting(clean(ink)||original),zero=voices[0].t;
 return voices.map(o=>({...o,t:o.t-zero,cp:o.char.codePointAt(0),name:pitch[o.id]}))
}
export function printVoices(a){
 // Exact dyads, unisons, hammer and echoes from the moving postcard.
 const ch=[new Float32Array(timing.N),new Float32Array(timing.N)];
 swing(ch,a.map(({id,t})=>({id,t:t+.12})));
 const len=Math.round(rate*(a.at(-1).t+4.72)),fade=Math.round(rate*.37);
 return ch.map(b=>{
  const out=b.slice(0,len);
  for(let j=0;j<fade;j++)out[len-1-j]*=(.5-.5*Math.cos(Math.PI*j/fade));
  return out
 })
}
export function wave(left,right,hz=rate,fader=1){
 if(left.length!==right.length)throw Error('Two channels, one clock');
 const n=left.length,raw=new ArrayBuffer(44+n*4),view=new DataView(raw);
 function title(k,s){for(let j=0;j<s.length;j++)view.setUint8(k+j,s.charCodeAt(j))}
 const h=(k,x)=>view.setUint16(k,x,true),w=(k,x)=>view.setUint32(k,x,true);
 title(0,'RIFF');w(4,36+n*4);title(8,'WAVEfmt ');w(16,16);h(20,1);h(22,2);w(24,hz);w(28,4*hz);h(32,4);h(34,16);title(36,'data');w(40,n*4);
 let scale=32767*fader;
 for(let i=0;i<n;i++){
  view.setInt16(44+4*i,Math.min(32767,Math.max(-32768,Math.round(scale*left[i]))),true);
  view.setInt16(46+4*i,Math.min(32767,Math.max(-32768,Math.round(scale*right[i]))),true);
 }
 return new Blob([raw],{type:'audio/wav'})
}
export function midi(a){
 const out=[],ppq=840,latin=s=>[...s].map(c=>c.charCodeAt(0));
 const tempo=a.length===6?525000:a.length<4?601000:543750;
 const ticks=s=>Math.round(s*1e6*ppq/tempo);
 function vlq(n){let v=[n&127];while((n>>>=7)>0)v.unshift((n&127)|128);return v}
 const music=[0,255,3,14,...latin('Whale Post 063'),
    0,255,81,3,tempo>>>16,tempo>>>8&255,tempo&255,
    0,255,88,4,4,2,24,8,0,255,89,2,2,0,0,192,10];
 let last=0;
 for(let [i,o] of a.entries()){
  const start=ticks(o.t),finish=i===a.length-1?start+2*ppq:Math.min(start+2*ppq,ticks(a[i+1].t)-10);
  const word=new TextEncoder().encode(o.char);
  music.push(...vlq(start-last),255,5,...vlq(word.byteLength),...word,
  0,144,o.note,i%3?79:92,...vlq(finish-start),128,o.note,0);
  last=finish;
 }
 music.push(0,255,47,0);
 const n=music.length;
 out.push(...latin('MThd'),0,0,0,6,0,0,0,1,ppq>>>8,ppq&255,...latin('MTrk'),n>>>24,n>>>16&255,n>>>8&255,n&255,...music);
 return new Blob([Uint8Array.from(out)],{type:'audio/midi'})
}
