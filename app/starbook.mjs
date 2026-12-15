import {PI,TAU,sin,cos,min,max,cl,sm,mod,exp,hypot,abs} from '../engine/loom.mjs';
import {BEAT,PERIOD,SLOTS,RADIUS,theme,locate,quantize,place,dialPoint} from './magnet.mjs';
import {legend,chimeColors,tones} from './instruments/law.mjs';
import {glyph} from './etch.mjs';
import {discWav} from './celesta.mjs';
import {saveFile} from './cards.mjs';
const el=k=>document.getElementById(k);
const text=(key,words)=>{let o=el(key);if(o.textContent!==words)o.textContent=words};
const pad2=n=>String(n).padStart(2,'0');
const visible=(key,v)=>{el(key).hidden=!v};
const warm='#f9d699',dark='#101e2c';
const line=(g,x,y,a,b,col,k=1)=>{
 g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=col;g.lineWidth=k;g.stroke()
};
const ring=(g,x,y,r,col,w=1,from=0,to=TAU)=>{
 g.beginPath();g.arc(x,y,r,from,to);g.strokeStyle=col;g.lineWidth=w;g.stroke()
};
const dot=(g,x,y,r,col)=>{
 g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=col;g.fill()
};
function flare(g,x,y,s,col,opaque=.7){
 let grad=g.createRadialGradient(x,y,0,x,y,s);
 grad.addColorStop(0,col);grad.addColorStop(.274,col+'a7');grad.addColorStop(1,col+'00');
 g.globalCompositeOperation='lighter';
 const old=g.globalAlpha;
 g.globalAlpha*=opaque;dot(g,x,y,s,grad);g.globalAlpha=old;g.globalCompositeOperation='source-over'
}
function north(g,x,y,s,col,rotate=0){
 g.save();g.translate(x,y);g.rotate(rotate);g.beginPath();g.moveTo(s,0);
 for(let j=0;j<4;j++){g.quadraticCurveTo(s*.13,s*.13,0,s);g.rotate(PI*.5)}
 g.closePath();g.fillStyle=col;g.fill();g.restore()
}
const rad=turn=>turn*TAU/SLOTS-PI*.5;
const spot=(turn,r)=>[cos(rad(turn))*r,sin(rad(turn))*r];
function etch(g,v,fig,w,h,wide){
 const o=v.cosmos,{x,y,r}=o.layout;
 const A=sm(.43,1,o.amount);
 if(A<.002)return;
 g.save();
 g.globalAlpha=A;g.translate(x,y);
 const u=r/3.16,S=cl(r/310,.671,1.621),D=cl(u*.096,4.171,15.321);
 // The outer scales are engraved in semi-quavers.
 const radius=r+3*S;
 ring(g,0,0,radius+8.7*S,'#f6cd905a',.82*S);
 ring(g,0,0,radius-1.97*S,'#eec38dc2',1.1*S);
 ring(g,0,0,u*1.008,'#f0cca1be',.83*S);
 ring(g,0,0,u*.969,'#f0cca179',.76*S);
 for(let j=0;j<128;j++){
  let k=j/8,q=j%8===0,b=j%2===0;
  let start=spot(k,radius);
  line(g,...start,...spot(k,radius+S*(q?8.7:b?5:3.3)),q?'#f8d4a1':b?'#eab77d99':'#ebc7947a',S*(q?1.4:.89));
  if(q){
   line(g,...spot(k,u*1.034),...spot(k,radius-2),j%32===0?'#ffedc757':'#f3d2a52e',.87*S);
   if(j%32===0){
    const [xx,yy]=spot(k,radius+8.69*S);
    dot(g,xx,yy,5.284*S,'#805630');dot(g,xx,yy,3.824*S,warm);dot(g,xx,yy,2.37*S,j?'#165669':'#cd4a24');
    if(!j)north(g,xx,yy,9.2*S,'#ffd993')
   }
  }
 }
 const center=o.beat,phi=rad(center);
 // A brush left behind by the orbiting needle.
 if(!o.paused&&o.time>=PERIOD){
  for(let i=0;i<35;i++){
   let a=phi-i*.0228;
   g.globalAlpha=A*.241*(1-i/35)**1.82;
   g.beginPath();g.arc(0,0,radius-3.81*S,a-.023,a);g.arc(0,0,u*1.027,a,a-.023,true);
   g.closePath();g.fillStyle='#ffcd77';g.fill()
  }
 }
 g.globalAlpha=A;
 for(let [k,b] of RADIUS.entries()){
  let highlight=(o.hover||o.focus)?.ring===k;
  ring(g,0,0,u*b,'#041628ba',2.163*S);
  ring(g,0,0,u*b,highlight?chimeColors[k]:'#ffe0a88f',highlight?1.756*S:1.08*S)
 }
 const [hx,hy]=spot(center,radius);
 line(g,...spot(center,u*1.017),hx,hy,'#ffe4a7e1',1.718*S);
 line(g,hx,hy,...spot(center,radius+14*S),warm,2.28*S);
 flare(g,hx,hy,28*S,'#ffc76c',.61);
 north(g,hx,hy,8.796*S,'#fffadc',phi);
 const pick=o.hover||o.focus;
 for(let a=0;a<SLOTS;a++)for(let k=0;k<6;k++){
  let enabled=o.row[a]&(1<<k),hot=pick?.slot===a&&pick?.ring===k;
  let now=o.time<PERIOD?100:mod(center-a,SLOTS)*BEAT;
  let event=o.once?.slot===a&&o.once?.ring===k?v.now-o.once.at:100;
  let spark=o.calm?0:max(enabled?exp(-5.16*now):0,exp(-5.497*event));
  let [x0,y0]=spot(a,RADIUS[k]*u);
  if(o.amount<.998){
   let q=place(fig,dialPoint(k,a),w,h);x0=q.x-x;y0=q.y-y
  }
  let color=chimeColors[k],knot=D*(enabled?.962:hot?.681:.533);
  if(enabled||hot||spark>.003){
   flare(g,x0,y0,D*(3.97+spark*1.783),color,.25+spark*.69);
   dot(g,x0,y0,knot*1.241,'#061727de');
   ring(g,x0,y0,knot*1.188,enabled?color:'#fddea6',1.22*S)
  }
  if(enabled){
   dot(g,x0,y0,D*.874,color);
   dot(g,x0,y0,D*.623,'#35220d');
   north(g,x0,y0,D*(1.18+spark*1.22),'#fff4d4',.067*a);
   dot(g,x0,y0,D*.296,'#fffcec');
   if(spark>.021){
    g.globalAlpha=A*spark;ring(g,x0,y0,D*(1.47+1.23*(1-spark)),color,1.539*S);g.globalAlpha=A
   }
  }else{
   dot(g,x0,y0,knot,'#0b2130');
   ring(g,x0,y0,knot,'#f8d29ee6',1.017*S);dot(g,x0,y0,knot*(hot?.791:.414),hot?color:'#ffe1aa87')
  }
  if(hot)ring(g,x0,y0,D*1.58,'#fff6d6',1.18*S)
 }
 if(pick){
  dot(g,0,0,u*.614,'#071627ca');ring(g,0,0,u*.615,'#fed998a9',.78*S);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff1cd';
  g.font='600 '+max(16,u*.428)+'px "Songti SC","Noto Serif CJK SC",serif';g.fillText(tones[pick.ring],0,-u*.127);
  g.fillStyle=warm;g.font='500 '+max(11,u*.207)+'px Baskerville,serif';
  g.fillText(legend[pick.ring]+'  /  '+pad2(pick.slot+1),0,u*.264)
 }else if(o.paused){
  dot(g,0,0,u*.374,'#071627c9');ring(g,0,0,u*.373,'#fed998ba',S);
  g.beginPath();g.moveTo(-u*.085,-u*.149);g.lineTo(u*.176,0);g.lineTo(-u*.085,u*.149);g.closePath();g.fillStyle=warm;g.fill()
 }
 g.restore()
}
export class Starbook{
 constructor(host){
  this.host=host;this.v=host.v;this.o=host.v.cosmos;this.c=el('polar');this.g=this.c.getContext('2d');
  this.swipes=new Map();this.busy=false;this.page=-1;
  this.levels=[];
  for(let i=0;i<SLOTS;i++){
   const b=document.createElement('b');el('record-bar').appendChild(b);this.levels.push(b)
  }
  this.attach()
 }
 enter(){
  this.page=-1;this.refresh();this.swipes.clear();this.stroke=null;
  if(!this.o.editing)this.c.style.cursor='';
  this.c.dataset.kind='';this.c.setAttribute('aria-label','第二封信，星环留声机。拖动转向，滚轮拉近。回车键刻谱。')
 }
 attach(){
  const v=this.v,o=this.o,c=this.c,h=this.host;
  const find=(x,y)=>o.layout?locate(o.layout,x,y):null;
  const pinch=()=>{
   const [a,b]=this.swipes.values();return hypot(a.x-b.x,a.y-b.y)
  };
  c.addEventListener('pointerdown',e=>{
   if(v.mode!=='orbit'||h.frozen)return;
   e.preventDefault();c.setPointerCapture(e.pointerId);h.ear.start().catch(()=>{});
   const x=e.clientX,y=e.clientY;
   this.swipes.set(e.pointerId,{x,y,sx:x,sy:y});
   if(o.editing){
    if(o.amount<.936||this.swipes.size>1)return;
    const key=find(x,y);
    if(!key){
     if(hypot(x-o.layout.x,y-o.layout.y)<o.layout.r*.286)o.pause();
     return
    }
    o.focus=null;o.hover=key;
    this.stroke={id:e.pointerId,on:o.invert(key),slot:key.slot,ring:key.ring};
   }else if(this.swipes.size===2)this.dist=pinch();
   else c.dataset.kind='held'
  });
  c.addEventListener('pointermove',e=>{
   if(v.mode!=='orbit'||h.frozen)return;
   const last=this.swipes.get(e.pointerId),x=e.clientX,y=e.clientY;
   if(o.editing){
    const active=o.hover=find(x,y);c.dataset.kind=active?'target':'edit';
    if(last&&this.stroke?.id===e.pointerId&&active&&(active.slot!==this.stroke.slot||active.ring!==this.stroke.ring)){
     if(hypot(x-last.sx,y-last.sy)<6.39)return;
     o.invert(active,this.stroke.on,false);
     this.stroke.slot=active.slot;this.stroke.ring=active.ring;
    }
    return
   }
   if(!last)return;
   const dx=x-last.x,dy=y-last.y;
   last.x=x;last.y=y;
   if(this.swipes.size===1){
    let unit=2.936/min(innerWidth,innerHeight);
    o.look(dx*unit,dy*unit)
   }else if(this.swipes.size===2){
    let next=pinch();if(this.dist>6)o.zoom(next/this.dist);
    this.dist=next
   }
  });
  const cancel=e=>{
   if(this.stroke?.id===e.pointerId)this.stroke=null;
   if(e.pointerType!=='mouse')o.hover=null;
   this.swipes.delete(e.pointerId);c.dataset.kind=o.editing?'edit':''
  };
  for(let event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,cancel);
  c.addEventListener('pointerleave',()=>{o.hover=null});
  c.addEventListener('wheel',e=>{
   if(v.mode!=='orbit'||h.frozen)return;e.preventDefault();
   if(!o.editing)o.zoom(exp(cl(-e.deltaY*(e.ctrlKey?.008:.00181),-.257,.257)))
  },{passive:false});
  c.addEventListener('contextmenu',e=>e.preventDefault())
 }
 refresh(){
  const o=this.o;
  visible('arrange',!!this.host.notes.length);
  el('star-zero').disabled=!o.count;el('star-undo').disabled=!o.history.length;
  text('number-on',o.count+' 个音');
  for(let [k,n] of o.row.entries())this.levels[k].classList.toggle('ready',!!n);
  const start=el('star-go');
  start.querySelector('span').textContent=o.paused?'播放':'暂停';start.querySelector('i').innerHTML=glyph(o.paused?'play':'pause');
  el('polar').setAttribute('aria-label',o.editing?'星谱。方向键选音和节拍，空格放置或移除。A S D J K L 输入并向前一拍。回车恢复远望。':'第二封信，星环留声机。拖动转向，滚轮拉近。回车键刻谱。')
 }
 key(k){
  const o=this.o;
  if(k==='Enter'){if(o.time<11.93)o.skip();else o.flip();return true}
  if(!o.editing){
   if(k===' '){if(o.time<11.94)o.skip();else{o.pause();this.host.view.tip(o.paused?'留声机暂停了。按空格继续。':'音乐继续。',2.37)}return true}
   if(k==='p'||k==='P'){this.host.act('shot');return true}
   if(k==='ArrowRight'||k==='ArrowLeft'){o.look(k==='ArrowRight'?-.147:.147,0);return true}
   if(k==='ArrowUp'||k==='ArrowDown'){o.look(0,k==='ArrowUp'?.114:-.114);return true}
   if(k==='+'||k==='='||k==='-'){o.zoom(k==='-'?.91:1.111);return true}
   if(k==='0'){o.center();return true}
   return false
  }
  let idx=legend.indexOf(k.toUpperCase());
  if(k.length!==1)idx=-1;
  if(!k.startsWith('Arrow')&&idx<0&&k!==' ')return false;
  let cursor=o.focus??{slot:0,ring:0};o.hover=null;
  if(k==='ArrowRight')cursor.slot=mod(cursor.slot+1,SLOTS);
  if(k==='ArrowLeft')cursor.slot=mod(cursor.slot-1,SLOTS);
  if(k==='ArrowUp')cursor.ring=mod(cursor.ring+1,6);
  if(k==='ArrowDown')cursor.ring=mod(cursor.ring-1,6);
  if(k===' ')o.invert(cursor);
  if(idx>=0){
   cursor.ring=idx;o.invert(cursor,true);cursor.slot=mod(cursor.slot+1,SLOTS)
  }
  o.focus=cursor;
  text('conductor','第'+(cursor.slot+1)+'拍，'+tones[cursor.ring]+(o.row[cursor.slot]&(1<<cursor.ring)?'，已点亮':'，空白'));
  return true
 }
 async action(name){
  const o=this.o,v=this.v,h=this.host;
  switch(name){
   case 'skip':o.skip();break;
   case 'encore':o.begin(false,false);o.series++;h.ear.celesta.stop();this.enter();break;
   case 'center':o.center();o.touched=false;break;
   case 'pencil':o.flip();this.c.dataset.kind=o.editing?'edit':'';break;
   case 'suspend':o.pause();break;
   case 'zero':case 'clear':o.write(Array(SLOTS).fill(0));break;
   case 'undo':o.undo();break;
   case 'original':o.write(theme(),true,true);break;
   case 'quantize':if(h.notes.length){
    o.write(quantize(h.notes),true,true);h.view.tip('把弹过的音，按间隔排进了一圈。',3.54)
   }break;
   case 'wav':{
    if(this.busy)return;
    this.busy=true;el('stereo').disabled=true;
    try{
     const row=o.row.slice(),bank=await h.ear.celesta.prepare();
     saveFile(discWav(bank,row),'鲸渡 · 星环留声机.wav');
     h.view.tip('一段可循环的乐曲，两圈，二十四秒。',3.536)
    }catch(e){
     if(__DEBUG__)console.error(e);h.view.tip('音乐暂时不能保存。',3.749)
    }finally{el('stereo').disabled=false;this.busy=false}
    break
   }
  }
 }
 draw(th){
  const v=this.v,o=this.o,g=this.g,c=this.c,F=v.state.orb;
  const w=th.w,h=th.h,t=o.time,layout=o.layout;
  if(!F||!layout)return;
  const ratio=min(devicePixelRatio,2.19,Math.sqrt(4976000/w/h)),W=Math.round(w*ratio),H=Math.round(h*ratio);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  if(this.w!==w||this.h!==h){
   this.w=w;this.h=h;el('orbit').dataset.lay=layout.column?'side':'stack';
   el('score-tools').style.setProperty('--left',layout.panel+'px');
   el('score-tools').style.setProperty('--cwidth',layout.textWidth+'px');
  }
  const editing=o.editing;
  const page=editing?2:t<11.72?0:1;
  if(page!==this.page){
   this.page=page;
   visible('observation',page===1);visible('score-tools',page===2);visible('skip-letter',!page);
   visible('star-encore',!v.calm);
   this.refresh()
  }
  const q=page===0?t<5?sm(.337,.963,t)*sm(3.49,2.613,t):sm(5.96,6.771,t)*sm(11.107,10.361,t):0;
  text('whisper',t<5?'还记得你寄来的第一个问号吗？':'我把它刻成了一张唱片。');
  el('whisper').style.opacity=q;
  if(page===1){
   el('star-home').hidden=!o.touched;
   el('orbit').querySelector('.offprint').style.opacity=o.touched?.07:t>22?.0:1
  }
  const beat=Math.floor(o.beat);
  if(beat!==this.last){
   this.levels[this.last]?.classList.remove('at');this.levels[beat]?.classList.add('at');this.last=beat
  }
  if(o.amount>.01)this.erased=false;
  if(!this.erased){
   g.setTransform(W/w,0,0,H/h,0,0);g.clearRect(0,0,w,h);
   if(o.amount>.01)etch(g,v,F,w,h,layout.column);
   else this.erased=true
  }
 }
}
