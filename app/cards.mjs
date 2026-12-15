import * as T from 'three';
import {cl,sm,min,max,PI,sin,cos,rnd} from '../engine/loom.mjs';
import {units,proper} from './glyphs.mjs';
import {text,roman,serif,radial,linear,fill,stroke,line,circ,arc,halo,sun,star,random,rectangle,form,solid,tickring,rimmed,pearl,wear} from './instruments/brass.mjs';
export async function pic(src){
 if(!src)return;
 const p=new Image();p.src=src;await p.decode();return p
}
export function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c
}
function lettered(g,msg,x,y,pt,col,spacing,mw,weight=600){
 let glyphs=units(msg);g.save();
 g.font=weight+' '+pt+'px '+serif;g.textAlign='left';g.textBaseline='middle';g.fillStyle=col;
 let widths=glyphs.map(u=>g.measureText(u).width);
 let w=widths.reduce((a,b)=>a+b,0)+spacing*max(0,widths.length-1);
 if(w>mw){let k=mw/w;g.translate(x,y);g.scale(k,k);x=y=0}
 for(let [i,u] of glyphs.entries()){g.fillText(u,x,y);x+=widths[i]+spacing}
 g.restore()
}
const ivory='#f8e8bf',ink='#263334',ochre='#935433',gold='#deb069',red='#9f3c22';
export class Letterpress{
 constructor(){this.note='';this.body=canvas(2400,1310);this.card=canvas(2400,1310)}
 async load(data){
  [this.template,this.clear,this.name,this.seal,this.sun]=await Promise.all([pic(data.textures.card1),pic(data.over),pic(data.name),pic(data.seal),pic(data.sunletter)]);
  this.compose('');return this;
 }
 attach(theatre){
  this.stage=theatre;
  if(theatre.ship){
   if(this.texture)this.texture.dispose();
   let t=this.texture=new T.CanvasTexture(this.body);t.anisotropy=4;t.needsUpdate=true;t.name='morning';
   theatre.ship.mats.letter.uniforms.uMask.value=t
  }else theatre.card=this.card;
 }
 compose(value){
  let msg=this.note=proper(value);
  const g=this.body.getContext('2d');
  g.drawImage(this.template,0,0,2400,1310);
  if(msg){
   g.drawImage(this.clear,108,252,1464,183);
   let pt=units(msg).length<=9?95:82;
   lettered(g,msg,164,333,pt,'#563e2e',5.13,1397,600);
  }
  g.save();g.globalAlpha=.93;
  for(let [i,v] of Array.from('265798').entries()){
   text(g,v,171+i*74,1134,40.4,red,roman,500)
  }
  g.restore();
  if(this.texture)this.texture.needsUpdate=true;
  const b=this.card.getContext('2d');
  b.drawImage(this.body,0,0);
  circ(b,1290,883,51.84,'#90471c34');
  circ(b,1285,874,50.12,radial(b,1285,874,57,['#fff2a6','#ffa92e','#f07517','#b83f0e'],0,-19,-25),'#ca7a33',3);
  arc(b,1285,874,43.49,PI*1.032,PI*1.727,3.6,'#ffe184c3');
  star(b,1253,838,11.73,'#fff6c4',.167);
 }
 // 2400 × 1310 per side. A small interstice leaves room to fold.
 sheet(front){
  const W=2400,H=1310,M=77,seam=56;
  let q=canvas(W+2*M,2*H+M*2+seam),g=q.getContext('2d');
  rectangle(g,0,0,q.width,q.height,linear(g,0,0,q.width,q.height,['#efe3cb','#fff1d8','#eee0bc']));
  wear(g,0,0,q.width,q.height,39216,1832,.712);
  function corner(x,y,a,b){
   line(g,x+a*16,y,x+a*46,y,1.93,'#917551');line(g,x,y+b*16,x,y+b*46,1.93,'#917551')
  }
  for(let x of [0,W])for(let y of [0,H]){
   corner(M+x,M+y,x?1:-1,y?1:-1);
   corner(M+x,M+H+seam+y,x?1:-1,y?1:-1);
  }
  text(g,'夜 航 邮 局',M+4,39,23,'#715843',serif,600,'left',5);
  text(g,'Nº 063     ·     23:59:53',q.width-M,39,25,'#715843',roman,500,'right',3);
  g.save();g.translate(M,M);
  rectangle(g,0,0,W,H,ink);g.clip();
  // Crop the image symmetrically to postcard proportion.
  const width=front.naturalWidth||front.width,height=front.naturalHeight||front.height;
  const k=max(W/width,H/height);
  g.drawImage(front,(W-k*width)/2,(H-k*height)/2,k*width,k*height);
  const fall=linear(g,0,0,W*.393,0,[[0,'#000c23a7'],[.55,'#000c2344'],[1,'#00111b00']]);
  rectangle(g,0,0,W,H,fall);
  rectangle(g,34,34,W-68,H-68,null,'#ffe1a598',2.52);
  rectangle(g,45,45,W-90,H-90,null,'#ffecbf70',1.38);
  for(let x of [40,W-40])for(let y of [40,H-40])star(g,x,y,13,ivory);
  g.drawImage(this.name,158,245,340,650.4);
  g.drawImage(this.seal,474,822,87,101);
  text(g,'第 七 渡 口',177,1086,41,ivory,serif,600,'left',9);
  text(g,'Nº  063     ·     265798',177,1144,31,ivory,roman,500,'left',3.56);
  g.restore();
  g.drawImage(this.card,M,M+H+seam);
  g.save();g.setLineDash([9,11]);line(g,M-23,M+H+seam/2,M+W+23,M+H+seam/2,1.72,'#90724c');g.restore();
  text(g,'鲸　渡',q.width*.5,q.height-36,24,'#735b40',serif,600);
  return q;
 }
}
export const asPng=(c)=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('Cannot encode PNG')),'image/png'));
export function saveFile(blob,filename){
 const url=URL.createObjectURL(blob);
 let a=document.createElement('a');a.href=url;a.download=filename;
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
