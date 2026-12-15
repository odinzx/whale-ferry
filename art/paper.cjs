const {createCanvas}=require('@napi-rs/canvas'),{glyph}=require('./brush.cjs'),fs=require('fs');
const PI=Math.PI,T=PI*2,{sin,cos}=Math;
const shell='#eee0c4',red='#ae3c29',brown='#635239',ink='#203436',sea='#1b5254',gold='#d6a464',navy='#101e24';
function rng(s){return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
function line(g,points,width=2,color=brown){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();for(let p of points)g.lineTo(p[0],p[1]);g.stroke();
}
function arc(g,x,y,r,w,col,start=0,end=T){
 g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,start,end);g.stroke();
}
function dot(g,x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,T);g.fill()}
function text(g,s,x,y,font,c,al='left',gap=0){
 g.save();g.fillStyle=c;g.font=font;g.textBaseline='middle';g.textAlign=al;
 if(!gap)g.fillText(s,x,y);
 else{g.textAlign='left';let widths=Array.from(s,c=>g.measureText(c).width+gap);let total=widths.reduce((a,b)=>a+b)-gap;
 if(al==='center')x-=total*.5;if(al==='right')x-=total;
 Array.from(s).forEach((c,i)=>{g.fillText(c,x,y);x+=widths[i]})}
 g.restore()
}
function stamp(g,x,y,s,col,solid=false){
 g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.125);
 g.lineJoin='round';g.lineCap='round';
 if(solid){g.fillStyle=col;g.beginPath();g.roundRect(-82,-96,164,196,16);g.fill();col=shell}
 else{g.strokeStyle=col;g.lineWidth=10;g.beginPath();g.roundRect(-82,-96,164,196,17);g.stroke()}
 // stylised seal of the moon ferry
 for(let j of [-1,1]){
  line(g,[[j*13,-69],[j*60,-69],[j*60,58],[j*46,70]],9,col);
  line(g,[[j*13,-42],[j*36,-42],[j*36,-13]],8,col);
  line(g,[[j*12,67],[j*12,44],[j*36,44]],9,col)
 }
 line(g,[[0,-71],[0,-34]],8,col);
 line(g,[[-42,10],[-29,20],[28,20],[45,10]],8,col);
 arc(g,0,2,19,7,col,PI,2*PI);dot(g,0,1,6,col);g.restore();
}
function compass(g,x,y,r,clr,secondary){
 g.save();g.translate(x,y);
 for(let j of [.19,.247,.665,.724,.741,.86,.93,.945,1])arc(g,0,0,r*j,j===.86?4:1.8,clr);
 for(let j=0;j<120;j++){
  let a=T*j/120;g.save();g.rotate(a);
  line(g,[[r*(j%5===0?.749:.807),0],[r*.86,0]],j%5===0?3:1.45,clr);
  if(j%5===0)dot(g,.896*r,0,j%10?2:4,clr);
  g.restore()
 }
 for(let j=0;j<16;j++){
  g.save();g.rotate(j*T/16);
  let s=j%2?.38:j%4?.558:.727;
  g.beginPath();g.moveTo(0,0);g.lineTo(0,-s*r);g.lineTo(r*.062,-.09*r);g.closePath();g.fillStyle=clr;g.fill();
  line(g,[[0,-s*r],[-r*.062,-r*.09],[0,0]],2,clr);g.restore()
 }
 dot(g,0,0,.082*r,secondary);arc(g,0,0,.101*r,3,clr);
 g.restore();
}
function fiber(g,w,h,power=1,seed=376){
 const r=rng(seed);g.save();let a=g.getImageData(0,0,w,h),v=a.data;
 for(let i=0;i<v.length;i+=4){
  const t=(r()+r()+r()+r()-2)*9.78*power;
  v[i]+=t;v[i+1]+=t;v[i+2]+=t
 }g.putImageData(a,0,0);g.globalAlpha=.133;
 for(let i=0;i<w*h*.004;i++){
  let x=r()*w,y=r()*h,s=r()*23;
  line(g,[[x,y],[x+s*.65,y+1.31*r()],[x+s,y+s*(r()-.5)]],r()*.83,r()>.5?'#5c421a':'#fffce5');
 }
 g.restore()
}
function whaleSeal(g,x,y,k=1,col=ink){
 g.save();g.translate(x,y);g.scale(k,k);
 g.fillStyle=col;g.beginPath();g.moveTo(-152,4);g.bezierCurveTo(-131,-62,-60,-47,-10,-30);g.bezierCurveTo(50,-8,80,23,108,-29);g.bezierCurveTo(90,-41,78,-50,83,-78);g.quadraticCurveTo(104,-52,117,-44);g.quadraticCurveTo(146,-64,177,-51);g.quadraticCurveTo(135,-12,123,-23);g.bezierCurveTo(100,52,11,76,-132,36);g.closePath();g.fill();
 dot(g,-109,-3,5,shell);line(g,[[-144,9],[-117,13],[-74,11]],3.5,shell);
 g.beginPath();g.moveTo(-29,29);g.bezierCurveTo(-9,72,5,78,51,87);g.lineTo(-5,33);g.closePath();g.fill();
 for(let p of [[-97,-61],[-81,-88],[-62,-69],[136,-89]])dot(g,...p,3,col);g.restore()
}
function paper(day,watermark=false){
 const W=2400,H=1310,c=createCanvas(W,H),g=c.getContext('2d'),r=rng(75983);
 let grad=g.createLinearGradient(0,0,1257,H);grad.addColorStop(0,'#e6d2ad');grad.addColorStop(.43,'#f1e7cd');grad.addColorStop(1,'#e7d6b4');
 g.fillStyle=grad;g.fillRect(0,0,W,H);
 g.lineWidth=2;g.strokeStyle='#a1855c';g.strokeRect(45,45,W-90,H-90);g.strokeRect(52,52,W-104,H-104);
 for(let x of [48,W-48])for(let y of [48,H-48]){dot(g,x,y,11,brown);dot(g,x,y,5,shell)}
 g.save();g.globalAlpha=.42;
 for(let z of [381,594,807,1020]){g.setLineDash([3,9]);line(g,[[128,z],[1731,z]],1.68,'#956e52')}
 g.restore();
 text(g,'夜　航　邮　局',131,153,'bold 57px "Songti SC"',sea);
 text(g,'NOCTURNE    /    POSTE  AÉRIENNE',132,219,'24px Baskerville',sea,'left',3.6);
 text(g,'Nº   0 6 3',2188,1081,'42px Baskerville',brown,'right',4);
 line(g,[[1828,122],[1828,1184]],2,'#8f7656');
 // Hand-engraved stamp, perforations and postal cancellation.
 g.save();g.translate(2083,358);
 g.fillStyle='#faf1db';g.fillRect(-184,-210,368,420);
 for(let x of [-184,184])for(let i=0;i<=18;i++)dot(g,x,-210+420*i/18,7.965,'#decca7');
 for(let y of [-210,210])for(let i=0;i<=16;i++)dot(g,-184+368*i/16,y,8,'#decca7');
 g.strokeStyle=sea;g.lineWidth=4;g.strokeRect(-161,-186,322,372);g.strokeRect(-150,-175,300,350);
 for(let k=0;k<29;k++){
  let a=T*k/29;line(g,[[30*cos(a),30*sin(a)-40],[113*cos(a),113*sin(a)-40]],1.61,sea)
 }
 dot(g,0,-41,62,red);
 for(let j=0;j<10;j++)line(g,Array.from({length:90},(_,i)=>{let x=i/89*285-143;return [x,31+j*9+sin(x*.052+j*.32)*4.7]}),1.25,sea);
 whaleSeal(g,-3,10,.786,sea);
 text(g,'六 三 号',-116,145,'bold 29px "Songti SC"',sea);text(g,'07',112,143,'46px Baskerville',sea,'right');
 g.restore();
 g.save();g.translate(1771,361);g.rotate(-.17);g.globalAlpha=.84;
 for(let j=0;j<4;j++)line(g,Array.from({length:62},(_,i)=>[136+i*5,31*j-33+sin(i*.22)*11]),3,ink);
 for(let rad of [156,145,105])arc(g,0,0,rad,3,ink);
 text(g,'23·59·53',0,1,'46px Baskerville',ink,'center');
 text(g,'子 夜',0,-73,'32px "Songti SC"',ink,'center');
 text(g,'12 月 14 日',0,65,'25px "Songti SC"',ink,'center');
 for(let a of [-1,1])for(let k=0;k<9;k++){const angle=a*.75+k*PI/14-.85;dot(g,128*cos(angle),128*sin(angle),3.4,ink)}
 g.restore();
 text(g,'夜 班',1955,692,'bold 49px "Songti SC"',ink);
 text(g,'第 七 渡 口',1954,773,'33px "Songti SC"',ink,'left',3);
 for(let j=0;j<3;j++)line(g,[[1955,847+j*49],[2221,847+j*49]],1.85,brown);
 for(let j=0;j<6;j++){g.strokeStyle=red;g.lineWidth=2.72;g.strokeRect(143+j*74,1104,56,59)}
 text(g,'2  0  2  6   ·   1  2   ·   1  4',1696,1141,'32px Baskerville',ink,'right',2);
 if(watermark){
  fiber(g,W,H,1.18,1313);
  return c.toBuffer('image/png')
 }
 for(let i=0;i<4;i++){
  let t=day?.36:1;
  let w=[381,339,379,344][i]*t,ax=day?178+i*159:178+i*358;
  glyph(g,'我去睡了'[i],ax,(day?289:468)+15*sin(i*5.6),w,369*t,i%2?.031:-.063,day?'#826958':'#213133',1.12,-.083);
 }
 if(!day)glyph(g,'。',1559,472,367,368,0,ink,1.19);
 else{
  glyph(g,'。',791,288,151,133,0,brown,1.24);
  glyph(g,'早',682,439,563,546,-.046,ink,1.195,-.064);
  stamp(g,1560,904,.81,red,true);
  // The stamped orb is a physical insert on the last shot.
  for(let j=0;j<12;j++){let a=T*j/12;line(g,[[1285+61*cos(a),874+61*sin(a)],[1285+79*cos(a),874+79*sin(a)]],4.65,'#ae621b')}
 }
 fiber(g,W,H,1.18,1313);
 fs.writeFileSync('art/card'+(day?'1':'0')+'.png',c.toBuffer('image/png'));
}
function chart(){
 const W=3000,H=1900,c=createCanvas(W,H),g=c.getContext('2d'),r=rng(12313);
 g.fillStyle='#12333e';g.fillRect(0,0,W,H);g.save();g.globalAlpha=.21;
 for(let j=-30;j<=30;j++){
  line(g,[[W*.5+j*82,0],[W*.5+j*82,H]],1.31,gold);
  line(g,[[0,H*.5+j*82],[W,H*.5+j*82]],1.31,gold);
 }
 g.restore();g.save();g.globalAlpha=.78;
 for(let i=0;i<11400;i++){
  const a=r()*W,b=r()*H;dot(g,a,b,.5+r()**6*3,r()<.5?'#ecce8d':'#7ca19f');
 }
 for(let k=0;k<174;k++){
  let x=r()*W,y=r()*H,m=[];
  for(let j=0;j<4;j++){
   x+=r()*191-112;y+=r()*181-86;dot(g,x,y,r()*2+2.8,gold);m.push([x,y]);
  }
  line(g,m,1.36,'#8e8e6e');
 }
 g.globalAlpha=.53;
 for(let [x,y,sz] of [[W*.5,H*.5,795],[324,411,278],[2737,1366,249],[517,1400,132]]){
  compass(g,x,y,sz,gold,'#234650');
 }
 g.restore();for(let gap of [22,31,67]){g.lineWidth=gap===31?5:3;g.strokeStyle=gold;g.strokeRect(gap,gap,W-gap*2,H-gap*2)}
 text(g,'渡 口 星 图',158,1537,'bold 83px "Songti SC"',gold);
 text(g,'航 路 二 十 七　 ·　初 冬',158,1640,'36px "Songti SC"',gold);
 text(g,'O C E A N U S    N O C T I S',158,1729,'32px Baskerville',gold,'left',3);
 text(g,'A T L A S    C Æ L I',W-141,138,'48px Baskerville',gold,'right',2);
 fiber(g,W,H,.89);fs.writeFileSync('art/chart.png',c.toBuffer('image/png'));
}
function dialmap(){
 let c=createCanvas(1024,1024),g=c.getContext('2d');
 g.fillStyle='#ead8b4';g.fillRect(0,0,1024,1024);g.translate(512,512);
 for(let i=0;i<240;i++){
  let a=T*i/240;g.save();g.rotate(a);
  line(g,[[i%20===0?397:i%4?454:435,0],[476,0]],i%20===0?10:i%4?1.61:4.5,ink);
  g.restore()
 }
 for(let i=1;i<=12;i++){
  let a=i*PI/6;
  text(g,['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i],sin(a)*334,-cos(a)*331,'82px Baskerville',ink,'center');
 }
 for(const r of [119,260,277,484,497])arc(g,0,0,r,2.75,ink);
 text(g,'ASTRA',0,-186,'43px Optima',ink,'center',8);
 text(g,'Nº 063',0,196,'32px Baskerville',ink,'center',4);
 compass(g,0,0,113,brown,'#f0e1c5');
 fiber(g,1024,1024,.8);fs.writeFileSync('art/dial.png',c.toBuffer('image/png'));
}
if(require.main===module){chart();dialmap();paper(false);paper(true);}
module.exports={paper,stamp,compass,whaleSeal,text,glyph};
