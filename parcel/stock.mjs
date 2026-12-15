import {standard} from '../forge/instrument.mjs';
import {cl,min,max,rnd,mod} from '../engine/loom.mjs';
import {PI,TAU,cos,sin,solid,circ,line,oval,arc,fill,stroke,rectangle,star,text,serif,roman,linear,radial,wear,icon,sun} from '../app/instruments/brass.mjs';
import {units} from '../app/glyphs.mjs';
export const asChars=units;
export const signals='月舟云灯花星',code='256789';
export const six=standard;
export const valid=a=>Array.isArray(a)&&a.length===16&&a.every(x=>Number.isInteger(x)&&x>=0&&x<64);
export function clean(s,n,wrap=false){
 let t=String(s||'').normalize('NFC').replace(/[\u0000-\u0009\u000B-\u001F\u202A-\u202E\u2066-\u2069\uFEFF\u200B\u007F]/g,'');
 t=t.replace(/[\u2028\u2029]/g,'\n').replace(/\s*\n+\s*/g,wrap?'\n':' ').trim();
 if(wrap)t=t.split('\n').map((s,i)=>s+(i<2?'\n':'')).join('').trim();
 // A long sequence of combining marks can be a single grapheme.
 return units(t).slice(0,n).map(x=>x.length<64?x:units(x.slice(0,60))[0]?.replace(/[\uD800-\uDFFF]$/,'')||'').join('').trim()
}
export function address(obj={}){
 return {to:clean(obj.to,10),from:clean(obj.from,10),line:clean(obj.line,36,true),score:valid(obj.score)&&obj.score.some(Boolean)?obj.score.slice():six()}
}
export function compose(words=''){
 const a=units(clean(words,36,true)).filter(c=>!/\s/.test(c));
 if(!a.length)return six();
 // Preserve the original six notes. Chords carry the rest of a long letter.
 const lookup=[0,0,1,4,1,2,3,4,5],rhythm=[0,3,5,8,11,14];
 const mask=Array(16).fill(0);
 for(let [i,ch] of a.entries()){
  const j=a.length<=6?rhythm[i]:(a.length<=15?Math.round(i*14/(a.length-1)):(i%16));
  const p=lookup[ch.codePointAt(0)%9];
  mask[j]|=1<<p;
 }
 return mask
}
export function model(draft={}){
 const a=address(draft),lines=a.line||'早。';
 return {...a,lines,friend:a.to||'收信人'}
}
function linesOf(s){
 // Aim for balanced lines, then favour an actual pause in the sentence.
 let rows=s.split('\n').filter(Boolean),target=12,groups=rows.map(w=>units(w));
 let b=[];
 for(const a of groups){
  if(a.length<=target+1){b.push(a.join(''));continue}
  const n=Math.ceil(a.length/target);
  let i=0;
  for(let l=0;l<n-1;l++){
   const ideal=(a.length-i)/(n-l);
   let x=i+Math.ceil(ideal),cost=100;
   for(let j=i+2;j<=a.length-2;j++){
    const u=Math.abs(j-i-ideal)+(j-i>target?1:0)+(/[；！、，。？！…」”！？,.!?]/.test(a[j])?4:0)-(/[；！、，。？！…」”！？,.!?]/.test(a[j-1])?2.5:0);
    if(u<cost){cost=u;x=j}
   }
   b.push(a.slice(i,x).join('').trim());i=x
  }
  b.push(a.slice(i).join('').trim())
 }
 if(b.length>4)return linesOf(rows.join(' '));
 return b.filter(Boolean);
}
function lineType(g,s,x,y,pt,maxWidth,gap,color,weight=600){
 const glyph=units(s);
 if(!glyph.length)return;
 g.save();g.font=weight+' '+pt+'px '+serif;g.textBaseline='middle';g.textAlign='left';
 const widths=glyph.map(k=>g.measureText(k).width);
 let width=widths.reduce((a,b)=>a+b)+(glyph.length-1)*gap;
 const z=min(1,maxWidth/max(width,.01));g.translate(x,y);g.scale(z,z);
 for(let [j,col] of ['#491c0d',color].entries()){
  let px=-width/2;g.fillStyle=col;
  for(const [i,k] of glyph.entries()){
   g.fillText(k,px,j?0:pt*.034);
   px+=widths[i]+gap
  }
 }
 g.restore()
}
export function stock(w=2048,h=1375){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d'),r=rnd(4245);
 g.scale(w/2048,h/1375);g.translate(1024,687.5);
 const golden='#e8ae65',ochre='#ad6a34',honey='#fcc977';
 rectangle(g,-1024,-692,2048,1384,linear(g,-913,-444,901,429,['#381912','#7a3623','#4d211c','#8d4a2e','#311a15']));
 for(let i=0;i<1931;i++){
  const y=r.between(-756,766);
  g.beginPath();g.moveTo(-1053,y);g.bezierCurveTo(-556,y-16*r(),68,y+41*r(),1037,y+13*r.n());stroke(g,i%4?'#fcc1780e':'#26070617',.577+1.89*r())
 }
 rectangle(g,-1024,-692,2048,1384,radial(g,0,0,1017,['#16090867','#34171377','#220c08b2','#321b1611']));
 for(let [radius,thin] of [[1005,7],[994,2],[938,3.1],[909,5.8],[896,1.67],[787,2.6],[774,5.211],[751,1.88]])oval(g,0,0,radius,radius*.671,0,thin>2?golden:ochre,thin);
 for(let i=0;i<144;i++){
  let t=i*TAU/144;
  let j=i%12===0,k=i%3===0;
  line(g,976*sin(t),976*cos(t)*.671,(k?947:959)*sin(t),(k?947:959)*cos(t)*.671,j?6:2.3,golden);
  if(j)star(g,843*sin(t),843*cos(t)*.671,31,golden,-t);
  else if(i%3===0)circ(g,843*sin(t),843*cos(t)*.671,4.49,golden);
 }
 for(let i=0;i<6;i++){
  let a=(i-2.5)*.137;
  icon(g,signals[[0,2,1,3,5,4][i]],668*sin(a),431*cos(a),19.71,honey);
  if(i!==5)circ(g,668*sin(a+.0685),431*cos(a+.0685),2.81,ochre)
 }
 star(g,0,-440,25,honey);
 for(let s of [-1,1])line(g,s*39,-440,s*167,-440,2.866,golden);
 for(let s of [-1,1]){
  line(g,s*42,229,s*296,229,2.37,ochre);
  circ(g,s*309,229,3.67,golden);
 }
 sun(g,0,229,13.4,golden);
 wear(g,-1024,-687,2048,1375,6534,427,.353);
 return c
}
export function letter(g,stock,note){
 const s=model(note),a=linesOf(s.lines);
 const w=g.canvas.width,h=g.canvas.height;
 g.drawImage(stock,0,0,w,h);
 g.save();g.scale(w/2048,h/1375);g.translate(1024,687.5);
 const center=a.length>2?-61:-58;
 lineType(g,'致　'+s.friend,0,-337,59.23,758,7.1,'#ffcb78');
 const size=a.length===1?128:a.length===2?108:a.length===3?93:76;
 for(let i=0;i<a.length;i++){
  let y=center+size*1.391*(i-(a.length-1)*.5);
  lineType(g,a[i],0,y,size,1118,6.83,'#ffe9bf')
 }
 lineType(g,s.from||'夜航邮局',0,327,60,635,6.47,'#ffcc81');
 g.restore();
}
export function makeTexture(){
 const board=stock(),surface=document.createElement('canvas');
 surface.width=board.width;surface.height=board.height;
 return {surface,set(note){letter(surface.getContext('2d'),board,note)}}
}
