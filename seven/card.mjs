// The perforated strip is the entire machine-readable payload. It survives
// stripping of metadata, resizing, and ordinary JPEG compression.
import {punch,unpack,letters} from './score.mjs';
import {random,star} from '../app/instruments/brass.mjs';
export const width = 1600, height = 2000;
export const x = i => 132 + i * (1336 / 15);
export const y = k => 1772 - k * 29;
const ink = '#102f39', rust = '#9c422a', gold = '#947039', milk = '#fff1d1';
const song = '"Songti SC","STSong","Noto Serif CJK SC","Songti TC",SimSun,serif';
const serif = 'Baskerville,"Iowan Old Style",Georgia,"Times New Roman",serif';

export function drawCard(canvas, photo, piece, en = false) {
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext('2d'), rng = random(235953);
  const line = (x0,y0,x1,y1,c=gold,pen=2) => {
    g.strokeStyle=c;g.lineWidth=pen;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
  };
  const dot = (u,v,r,c) => {
    g.fillStyle=c;g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fill();
  };
  function text(s,u,v,size,color=ink,face=song,align='center',spacing=0,limit=1470,weight=500) {
    g.save();g.font=weight+' '+size+'px '+face;g.textBaseline='middle';g.fillStyle=color;
    const words=letters(s), widths=words.map(ch=>g.measureText(ch).width);
    const w=widths.reduce((a,b)=>a+b,0)+(words.length-1)*spacing;
    g.translate(u,v);
    if(w>limit)g.scale(limit/w,limit/w);
    let at=align==='center'?-w/2:align==='right'?-w:0;
    for (const [i,ch] of words.entries()) {g.fillText(ch,at,0); at+=widths[i]+spacing}
    g.restore();
  }
  g.fillStyle='#f5e9cc';g.fillRect(0,0,width,height);
  for(let n=0;n<48000;n++){
    g.fillStyle=rng()<.47?'#94561c10':'#fffefa52';
    g.fillRect(rng()*width,rng()*height,1+rng()*7,.55+rng()*1.3);
  }
  for(const [margin,c,pen] of [[30,ink,3],[42,gold,1.5]]) {
    g.strokeStyle=c;g.lineWidth=pen;g.strokeRect(margin,margin,width-margin*2,height-margin*2);
  }
  text('鲸 渡',92,114,56,ink,song,'left',3,210,700);
  line(295,85,295,142);
  text('WHALE FERRY',335,117,31,ink,serif,'left',5.1);
  text('Nº 063     ·     23:59:53   —   00:00:00',1504,115,31,rust,serif,'right',3);
  const left=80,top=190,w=1440,h=900;
  g.drawImage(photo,left,top,w,h);
  g.strokeStyle=gold;g.lineWidth=2;g.strokeRect(left-7,top-7,w+14,h+14);
  // A corresponding point of light hangs in the sky for each played note.
  g.save();g.globalCompositeOperation='lighter';
  for (const [i,n] of piece.keys.entries()) if (n) {
    const u=left+76+i*99,v=top+180-n*11+78*Math.sin(i*.5+.3);
    const light=g.createRadialGradient(u,v,1,u,v,24);
    light.addColorStop(0,'#ffca8dcc');light.addColorStop(1,'#d3964200');
    dot(u,v,24,light);dot(u,v,3.2,milk);
    line(u-9,v,u+9,v,milk,1.5);line(u,v-14,u,v+14,milk,1.2);
  }
  g.restore();
  text('S E V E N    S E C O N D S',800,1176,29,rust,serif,'center',3.4);
  line(94,1176,477,1176);line(1123,1176,1506,1176);
  for(const u of [479,1121])dot(u,1176,5.3,gold);
  text(piece.text||(en?'A melody for you':'一封没有字的回信'),800,1289,78,ink,song,'center',7,1370,600);
  text(en?'A WISH AT MIDNIGHT':'给 世 界 七 秒',800,1391,32,rust,en?serif:song,'center',7,750);
  g.setLineDash([9,8]);line(60,1450,1540,1450,'#aa9069');g.setLineDash([]);
  // Dark punches on pale paper. Rows ascend with pitch; zero means silence.
  for(let j=0;j<10;j++)line(102,y(j),1498,y(j),j%3?'#93774742':'#91582f6b',1.25);
  const holes=punch(piece.keys);
  for (const [i,k] of holes.entries()){
    const guard=i===0||i===15;
    if(i%2===1&&i>1)line(x(i)-44.5,y(9)-12,x(i)-44.5,y(0)+12,'#b5a37c',1);
    for(let j=0;j<10;j++)dot(x(i),y(j),2.8,'#ab925f');
    dot(x(i),y(k),13.5,guard?rust:gold);dot(x(i),y(k),11.3,ink);
    if(guard)star(g,x(i),1817,15,rust);
    else text(String(k),x(i),1820,25,ink,serif);
  }
  line(92,1852,1508,1852);
  text(en?'To play, open this image at':'把整张票放回网页，就能听见它。',95,1908,29,ink,en?serif:song,'left',1.5,730);
  text('odinzx.github.io/whale-ferry',1505,1908,31,rust,serif,'right',2.2,635);
  return canvas;
}

export function readCard(source, canvas = document.createElement('canvas')) {
  const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
  if (w < 400 || !h || Math.abs(w / h - width / height) > .004) throw Error('size');
  canvas.width=width;canvas.height=height;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.fillStyle='#ffffff';g.fillRect(0,0,width,height);
  g.drawImage(source,0,0,width,height);
  const top=1480, pixels=g.getImageData(0,top,width,330).data;
  function tone(u,v) {
    let sum=0;
    for (let a=-5;a<=5;a++) for (let b=-5;b<=5;b++) {
      const p=((v-top+b)*width+Math.round(u)+a)*4;
      sum+=pixels[p]*.26+pixels[p+1]*.65+pixels[p+2]*.09;
    }
    return sum/121;
  }
  return unpack(Array.from({length:16},(_,i)=>{
    const row = Array.from({length:10},(_,j)=>[tone(x(i),y(j)),j]).sort(([a],[b])=>a-b);
    if(row[0][0]>118 || row[1][0]<145 || row[1][0]-row[0][0]<68) throw Error('pitch');
    return row[0][1];
  }));
}
