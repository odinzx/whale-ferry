// The drawings inside the instrument canvas have a parallel, spoken
// representation. Announce a change after a key or a turn, never per frame.
import {sides,song,tones,legend} from './instruments/law.mjs';
const compass=['上','右','下','左'];
const faces=['外圈','中圈','内圈'];
const voice='night-reader';
const address=id=>'第 '+(Math.floor(id/4)+1)+' 行，第 '+(id%4+1)+' 列';
export function describe(v,change={}){
 const n=v.subject,m=v.machine;
 if(v.mode!=='instrument'||!m)return '';
 if(n===0){
  let id=change.id??(m.hover<0?m.trace.next:m.hover);
  if(!m.board.tiles[id])id=12;
  const tile=m.board.tiles[id];
  const port=id===12?'发车口，':id===3?'到达口，':'';
  const mail=tile.mail?'有信，':'';
  const path=sides(m.turns[id],tile.bend);
  const rail=tile.idle?'固定齿轮':mail+port+path.map(i=>compass[i]).join('连')+'，'+(m.trace.lit.includes(id)?'已接通':'还没接通');
  const count='已接 '+m.trace.lit.length+' 格，收到 '+m.trace.seen+' 封信。';
  return address(id)+'。'+rail+'。'+count+(m.win?'已经通车。':'')
 }
 if(n===1){
  const sounds=song.map(j=>tones[j]).join('、');
  if(change.id!=null)return tones[change.id]+(m.free?'。':m.good===6?'，六个音都对了。':'，已奏对 '+m.good+' 个音。');
  if(m.free&&!m.riddle)return '从左到右，琴键为 '+[...legend].join('、')+'。空格可以重听。';
  return '纸带上的图案依次是'+sounds+'。琴键从左到右是'+tones.join('、')+'，对应 '+[...legend].join('、')+'。'
 }
 if(n===2){
  const hour=k=>k===0?'正上方':k+' 点';
  return '选中'+faces[m.selection]+'。'+m.position.map((k,j)=>faces[j]+'在'+hour(k)).join('，')+'。'
 }
 return ''
}
export function say(v,change){
 const reader=document.getElementById(voice);if(!reader)return;
 const text=describe(v,change);
 if(text!==reader.textContent)reader.textContent=text;
}

