import {PI,TAU,min,max,abs,mix,sin,cos,cl,hypot} from '../engine/loom.mjs';
import {drawers} from './specimen.mjs';
import {india,slate,vermilion,ink,align,ring,cross,diamond,roman,mincho,line} from './papier.mjs';
const el=id=>document.getElementById(id);
const signs=['','Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
const altTitles=['总图','图一','图二','图三','图四'];
const set=(k,t)=>{if(el(k).textContent!==t)el(k).textContent=t};
const btn=q=>document.querySelector('#atlas button[data-act="'+q+'"]');
const press=(e,p)=>e.setAttribute('aria-pressed',p?'true':'false');
const number=n=>String(n).padStart(2,'0');
// Line anchors are in coordinates of the live model. Choose a visible shoulder
// as it turns, do not attach the type blocks to moving UI transforms.
function source(th,i){
 const d=th.ship.state.plate.offsets;
 const pts=[[],
  [[1.413,.225,.142],[-1.351,.177,.363],[.063,.33,1.087]],
  [[3.083,.513,.649],[-3.417,.493,.667],[.771,.197,1.19],[-.87,.318,-1.067]],
  [[3.272,.14,1.46],[-3.533,.07,1.323],[1.426,.33,1.723],[.79,.24,-1.86]],
  [[3.611,.13,1.228],[-3.967,-.036,1.473],[-1.086,.028,-1.689],[-.319,.17,2.1]]
 ][i];
 let aim=[0,5.676,3.119,1.651,-.31][i];
 const p=pts.map(([a,b,c])=>th.point([a,b+aim+d[i],c])).filter(p=>p.z<1);
 if(!p.length)return null;
 p.sort((a,b)=>b.x-a.x);
 return p[0]
}
export class AlbumLeaves{
 constructor(host){
  this.host=host;this.v=host.v;this.stage=this.v.specimen;
  el('folio-seal').src=host.payload.seal;
  this.faces=Array.from(document.querySelectorAll('#plate-labels button'),(button,i)=>{
   button.style.setProperty('--num',i+1);
   let g=document.querySelectorAll('#callouts g')[i];return {button,g,line:g.querySelector('path'),circle:g.querySelector('circle')};
  });
  el('regulator').addEventListener('input',e=>{
   let old=this.stage.value;this.stage.tune(Number(e.target.value));this.read();
   if(Math.floor(old/20)!==Math.floor(this.stage.value/20))this.host.ear.chime(3,.23);
  });
  el('regulator').addEventListener('change',e=>this.host.ear.chime(0,-.19))
 }
 prepare(){
  const a=this.stage,n=a.n,d=a.desc;
  el('atlas').toggleAttribute('data-overview',!n);
  set('plate-title',d.name);set('plate-edition',d.sub);set('plate-copy',d.caption);
  let range=el('regulator');range.min=d.min;range.max=d.max;range.value=a.value;
  range.setAttribute('aria-label',d.tool);
  set('plate-unit',d.tool);
  set('plate-help',n?'拖动转向，滚轮或双指放大。':'拖动转向，点部件细看。');
  this.read();this.refresh();this.tools();
 }
 read(){set('readout',this.stage.readout);el('regulator').setAttribute('aria-valuetext',this.stage.readout)}
 tools(){
  const a=this.stage;
  press(btn('pigment'),a.paint===2);btn('pigment').querySelector('span').textContent=a.paint===2?'线刻':'设色';
  press(btn('wheel'),a.spin);btn('wheel').querySelector('span').textContent=a.spin?'停转':'自转';
 }
 refresh(){
  for(let a of this.faces){
   const r=a.button.getBoundingClientRect();a.x=r.left-7;a.y=r.top+.5*r.height
  }
 }
 mark(th){
  if(this.stage.n)return;
  for(let [i,b] of this.faces.entries()){
   let {x,y,line,circle,g}=b,start=source(th,i+1);
   if(!start||start.x>=x-7||start.y<=0||start.y>th.h){
    g.style.visibility='hidden';continue
   }
   let ax=start.x,ay=start.y,m=mix(ax,x,.76);
   g.style.visibility='visible';
   line.setAttribute('d','M'+ax.toFixed(2)+' '+ay.toFixed(2)+'L'+m.toFixed(2)+' '+y+'H'+x);
   circle.setAttribute('cx',ax);circle.setAttribute('cy',ay);
  }
 }
}
function run(g,text,x,y,F,C,L){
 let p=x;for(let c of text){
  align(g,c,p,y,F,C,'left');p+=g.measureText(c).width+L;
 }
}
function para(g,text,x,y,w,size,spacing=1.7){
 let line='';
 g.font=size+'px '+mincho;
 for(let c of text){
  if(g.measureText(line+c).width>w&&!'，。；？、！』'.includes(c)){
   align(g,line,x,y,g.font,slate,'left');line='';y+=size*spacing
  }
  line+=c
 }
 align(g,line,x,y,g.font,slate,'left');return y
}
const printNotes=[
 '从上往下，天文钟收光，灯市分信，环线载客。最下面那一层，负责让整座城浮起来。',
 '太阳悬在交错的三重星环之内。顶端的星永远朝上，下面的城才知道哪边是天。',
 '风车替街灯扇风，喇叭替鲸说话。站台上有两个值夜的邮差，一个提灯，一个捧信。',
 '环线绕鲸背一周，中央大轮正好转一圈。从鲸首向尾数去，五轮依次有二十五、四十二、六十一、三十六、二十一齿。',
 '先动的是背，最后才轮到尾巴。它每天练习同一件事，游得再远，也不把灯里的火摇醒。'
];
export function labelPlate(th,paper,dev,seal){
 const g=paper.getContext('2d'),w=paper.width,h=paper.height,u=w/1800,H=h/u,n=dev.n,t=drawers[n];
 g.save();g.scale(u,u);const x=112;
 ink(g,india,1.31);line(g,x,120,439,120);diamond(g,x,120,3.7,true);diamond(g,439,120,3.7,true);
 run(g,'夜航邮局',x+4,95,'bold 20px '+mincho,india,9.3);
 align(g,'Nº  063',434,96,'italic 23px '+roman,vermilion,'right');
 align(g,'鲸  渡　 ／　'+altTitles[n],1694,94,'bold 20px '+mincho,india,'right');
 let mid=n?.191:.207;
 run(g,altTitles[n],x,H*mid,'bold 23px '+mincho,vermilion,6);
 const size=n===1?62:64;
 run(g,t.name,x-4,H*(mid+.083),'bold '+size+'px '+mincho,india,4);
 let y=para(g,printNotes[n],x,H*(mid+.177),n?412:359,25,1.87);
 ink(g,'#8b482066',1.123);line(g,x,y+51,x+(n?377:304),y+51);
 align(g,t.fact,x+1,y+87,'600 19px '+mincho,india,'left');
 align(g,dev.paint===2?'铜版设色':'铜版线刻',x+(n?377:304),y+87,'20px '+mincho,vermilion,'right');
 if(!n){
  for(let i=1;i<5;i++){
   const oh=H*(.198+(i-1)*.191),ox=1468,sourceP=source(th,i);
   if(sourceP){
    const ax=sourceP.x/u,ay=sourceP.y/u;
    ink(g,vermilion,1.211);ring(g,ax,ay,4.73,true);ink(g,'#f7e7bf',1.17);ring(g,ax,ay,4.73);
    ink(g,'#85401ec4',1.177);g.beginPath();g.moveTo(ax,ay);g.lineTo(mix(ax,ox,.706),oh);g.lineTo(ox-32,oh);g.stroke();
   }
   ink(g,'#99442199',1.1);ring(g,ox,oh,24);align(g,signs[i],ox,oh+1,'25px '+roman,vermilion);
   run(g,drawers[i].name,ox+49,oh-7,'600 24px '+mincho,india,3);
   align(g,drawers[i].fact,ox+50,oh+26,'17px '+mincho,slate,'left');
  }
 }
 g.save();g.translate(n?459:452,y+167);g.rotate(-.168);g.globalCompositeOperation='multiply';g.drawImage(seal,-29,-29,58,58);g.restore();
 align(g,'二 〇 二 六 年　十 二 月　　夜 班 造',x,H-92,'19px '+mincho,slate,'left');
 align(g,'夜 航 第 七 渡 口',1690,H-91,'19px '+mincho,slate,'right');
 line(g,819,H-92,857,H-92);line(g,943,H-92,981,H-92);
 align(g,'0'+n,900,H-91,'italic 23px '+roman,vermilion);
 g.restore();return paper;
}
