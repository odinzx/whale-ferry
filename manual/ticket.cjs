// One page of an A4 pocket cinema. The canvas is 27 pixels per millimetre.
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const sharp=require('sharp'),fs=require('node:fs'),{glyph}=require('../art/brush.cjs'),{stamp,text,whaleSeal}=require('../art/paper.cjs');
const {sin,cos,PI,abs,sqrt,round,floor,max,min}=Math,tau=2*PI;
const WIDTH=1701,HEIGHT=864,w=1440,h=800;
const printDir='manual/interim',digital='manual/artwork';
const stock='#f7eed4',bone='#faefcf',aqua='#34867d',deep='#0c4447',blue='#173e41',green='#246765',red='#b9442a',amber='#be7634';
const rng=seed=>()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const lerp=(a,b,v)=>a+(b-a)*v,range=(a,b,t)=>min(1,max(0,(t-a)/(b-a)));
const smooth=(a,b,t)=>{let v=range(a,b,t);return v*v*(3-2*v)};
function blend(a,b,t){
 const rgb=n=>[1,3,5].map(i=>parseInt(n.slice(i,i+2),16));
 const r=rgb(a),s=rgb(b);
 return '#'+s.map((v,i)=>round(lerp(r[i],v,t)).toString(16).padStart(2,'0')).join('')
}
function polygon(g,pts,fill){
 g.fillStyle=fill;g.beginPath();for(let p of pts)g.lineTo(...p);g.closePath();g.fill()
}
function draw(g,pts,width=2,ink=blue){
 g.beginPath();g.strokeStyle=ink;g.lineWidth=width;
 for(let p of pts)g.lineTo(...p);
 g.stroke()
}
function disk(g,x,y,r,c,stroke=0){
 g.beginPath();g.arc(x,y,r,0,tau);
 if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
}
function prism(g,x,y,d,c,rot=0){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(d,d);polygon(g,[[0,-1],[.19,-.162],[.786,0],[.149,.212],[0,1],[-.148,.217],[-.817,0],[-.185,-.112]],c);g.restore()
}
function diamond(g,x,y,r,c=red){
 polygon(g,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c)
}
function bracket(g,x,y,w,h,r,fill,thick=2,outline=deep){
 g.beginPath();g.moveTo(x,y+r);
 g.arc(x,y,r,PI/2,0,true);g.arc(x+w,y,r,PI,PI/2,true);
 g.arc(x+w,y+h,r,-PI/2,-PI,true);g.arc(x,y+h,r,0,-PI/2,true);
 g.closePath();
 if(fill){g.fillStyle=fill;g.fill()}
 if(thick){g.lineWidth=thick;g.strokeStyle=outline;g.stroke()}
}
function frame(g,k){
 g.fillStyle=stock;g.fillRect(0,0,WIDTH,HEIGHT);
 g.lineWidth=3.2;g.strokeStyle=green;g.strokeRect(23,23,WIDTH-46,HEIGHT-46);
 g.lineWidth=1.41;g.strokeRect(17,17,WIDTH-34,HEIGHT-34);
 g.save();g.setLineDash([12,8]);draw(g,[[203,27],[203,HEIGHT-27]],2.7,green);g.restore();
 for(let y of [64,HEIGHT-64]){
  draw(g,[[55,y],[91,y]],2.1);draw(g,[[135,y],[171,y]],2.1);
  prism(g,113,y,14,deep);
 }
 text(g,'Nº 063',113,117,'500 36px Georgia',blue,'center',1.3);
 draw(g,[[62,157],[165,157]],1.43,deep);
 glyph(g,'鲸',45,214,137,124,-.064,deep,1.08,-.057);
 glyph(g,'渡',43,362,136,128,.023,deep,1.07,-.03);
 stamp(g,114,563,.283,red,true);
 draw(g,[[59,632],[168,632]],1.8,green);
 text(g,String(k+1).padStart(2,'0'),114,703,'bold 83px Georgia',red,'center',.4);
}
function cloud(g,x,y,m,tint,weave){
 g.save();g.translate(x,y);g.scale(m,m);
 let path=[];
 for(let i=-125;i<=125;i++){
  let r=i/125;
  let lobe=(a,d)=>sqrt(max(0,d*d-(i-a)**2));
  let h=max(lobe(-33,39),lobe(-78,24),lobe(9,62),lobe(59,33),lobe(91,18));
  path.push([i,-h*(1-r*r)*.924])
 }
 polygon(g,path,tint);draw(g,path,2.17,weave);
 for(let c=0;c<4;c++){
  let xx=c%2===0?-45:17;
  draw(g,[[c*37-151+xx,6*(c+1)],[167-c*44+xx,6*(c+1)]],c>0?1.78:3,weave);
 }
 g.restore()
}
function sea(g,t){
 const random=rng(1720);
 // A repeating triplet of ridges is cut from different plates.
 for(let j=0;j<3;j++){
  let path=[],o=j===2?754:j===1?725:692;
  let col=[blend('#75a9a0','#bfd3b8',t),blend('#408479','#78aba0',t),blend('#175963','#286966',t)][j];
  let d=42+59*j;
  const mountain=x=>{
   let k=tau*(x-t*d)/w;
   return o-23*cos(k*2.03+j*.2)-11*cos(k*7.749+1.74+j)-10*sin(14*k+j)-4*sin(24.1*k+j)-2.63*cos(45*k+t)-1.75*sin(k*111.7)
  };
  for(let u=-5;u<w+9;u+=2)path.push([u,mountain(u)]);
  polygon(g,[[-5,h+1],...path,[w+9,h+1]],col);
  draw(g,path,3.8,stock);draw(g,path,1.1,green);
  g.save();g.globalAlpha=j===0?.57:.33;
  for(let m=0;m<680;m++){
   let x=(random()*(w+24)+t*d)%(w+24),y=mountain(x)+6+random()*79;
   let p=x+1+random()*14;
   if(y<mountain(p)+2)continue;
   draw(g,[[x,y],[p,y]],1.12+random()*.7,j===2?bone:stock)
  }
  g.restore()
 }
 // Seigaiha-like engraved waves scroll at a separate speed from the hills.
 g.save();
 for(let level=0;level<5;level++){
  let size=49;
  for(let i=-3;i<19;i++){
   let x=(i*2+(level%2))*size+t*size*2,y=808+level*size*.42;
   g.fillStyle=level===0?green:deep;
   for(let h=0;h<6;h++){
    g.beginPath();g.arc(x,y,size-7.4*h,PI,tau);if(!h)g.fill();
    g.lineWidth=h===0?3.7:2.1;g.strokeStyle=h===0?stock:'#87ae94';g.stroke();
   }
  }
 }
 g.restore()
}
function light(g,t){
 let q=smooth(.025,.986,t);
 const sky=g.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,blend('#b2d0c6','#ffedbd',q));
 sky.addColorStop(.46,blend('#e7ead5','#ffedd0',q));
 sky.addColorStop(.82,blend(stock,'#f8c88e',q));sky.addColorStop(1,stock);
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 let sx=172+40*sin(t*2.88),sy=553-377*q,rad=111+.5*sin(tau*t);
 g.save();
 for(let i=0;i<127;i++){
  const angle=tau*i/127+.027;
  const r=151+49*cos(11*angle);
  const xy=d=>[sx+d*cos(angle),sy+d*sin(angle)];
  g.globalAlpha=i%3?.173:.281;
  draw(g,[xy(rad+14),xy(r+231)],1.13,amber)
 }
 g.globalAlpha=1;
 const tint=g.createLinearGradient(sx,sy-rad,sx,sy+rad);
 tint.addColorStop(0,blend('#d7984e','#ca4124',q));
 tint.addColorStop(1,blend('#f0bd61','#ed7230',q));
 disk(g,sx,sy,rad,tint);
 disk(g,sx,sy,rad+12,blend('#c99149','#b4442a',q),1.46);
 disk(g,sx,sy,rad+19,blend('#cea865','#d38033',q),1.1);
 g.globalAlpha=.55;
 for(let y=10;y<rad;y+=6.8){
  let x=sqrt(rad*rad-y*y);
  draw(g,[[sx-x,sy+y],[sx+x,sy+y]],.6+2.25*(y/rad)**1.8,stock);
 }
 if(t>.815){g.globalAlpha=smooth(.815,.935,t);glyph(g,'早',sx-69,sy-64,122,124,-.072,bone,1.17,-.074);prism(g,sx+58,sy+49,10,stock)}
 g.restore();
 let noise=rng(454);
 g.save();
 for(let i=0;i<152;i++){
  let x=(noise()*(w+420)+t*48)% (w+420)-240,y=noise()*h;
  if((x-sx)**2+(y-sy)**2<rad*rad)continue;
  const len=13+noise()**4*381;
  g.globalAlpha=.123+noise()**3*.374;
  draw(g,[[x,y],[x+len,y]],.89+noise()**2*2,noise()>.63?stock:blend(green,amber,t))
 }
 g.restore()
}
function school(g,t){
 for(let i=0;i<7;i++){
  const u=t*1.497-.053*i;
  if(u>1)continue;
  const r=u*4.6+i*1.78,k=40*(.77+.19*sin(3*i+.27))*(1-smooth(.781,.993,u));
  const x=1161-1006*u,y=83+139*smooth(839,1137,x)+134*smooth(438,161,x)+18.2*cos(r*1.6)+12*sin(r*.64);
  g.save();g.translate(x,y);g.rotate(.235*cos(r)-.36*smooth(477,264,x)+.14*sin(t*tau+i));g.scale(k,k);
  const paper=i===0?red:green;
  polygon(g,[[-1,0],[.31,.218],[.413,-.43]],paper);
  polygon(g,[[-.88,-.051],[.124,-.151],[.577,-.461],[.196,-.071]],amber);
  polygon(g,[[.111,-.043],[.729,-.263],[.617,.329]],paper);
  draw(g,[[-.75,0],[.159,-.076],[-.047,.092]],.026,stock);
  g.restore()
 }
}
function vignette(g,k,img){
 let t=k/23;
 g.save();g.translate(224,32);
 bracket(g,0,0,w,h,17,null,0);g.clip();
 light(g,t);
 for(let [x,y,sc] of [[31,380,.681],[-118,264,.772],[271,343,.75],[1143,265,1.07],[1266,621,1.08],[159,584,.72],[548,657,1.4]]){
  cloud(g,x+147*t*sc,y,sc,stock,blend(aqua,stock,.31))
 }
 g.save();g.globalAlpha=.63;
 for(let [x,y,k] of [[360,96,.74],[142,272,1.13],[1380,394,.676],[969,191,.84],[1049,415,.718],[69,694,.618]])prism(g,x,y,11*k*(1+.37*sin(12*t+x)),amber);
 g.restore();
 school(g,t);
 sea(g,t);
 g.save();g.shadowBlur=1;g.shadowColor=stock;
 for(const [u,v] of [[0,-2],[0,2.6],[2.7,.9],[-2.7,.9]]){
  g.shadowOffsetX=u;g.shadowOffsetY=v;
  g.drawImage(img,0,0,w,h);
 }
 g.restore();g.drawImage(img,0,0,w,h);
 let current=min(7,floor((k+.66)/3.334)),time=current<7?'23 ∶ 59 ∶ '+(53+current):'00 ∶ 00 ∶ 00';
 bracket(g,1103,31,303,73,10,stock,2.8,deep);
 text(g,time,1255,68,'500 37px Georgia, Songti SC',deep,'center',1.1);
 for(let j=0;j<7;j++){
  let c=j>=current?deep:red;
  disk(g,1146+j*36,129,6.78,j<current?red:stock);disk(g,1146+j*36,129,6.78,c,2.2)
 }
 g.restore();
 g.save();g.translate(224,32);
 bracket(g,0,0,w,h,17,null,3.7,deep);
 bracket(g,5.57,5.57,w-11.14,h-11.14,13,null,1.53,bronze());
 for(let [x,y] of [[4,4],[4,h-4],[w-4,h-4],[w-4,4]])diamond(g,x,y,9.4,red);
 g.restore();
 function bronze(){return '#937544'}
}
function tooth(g){
 let v=g.getImageData(0,0,WIDTH,HEIGHT),p=v.data,r=rng(318962);
 for(let k=0;k<p.length;k+=4){
  let scale=p[k]>210?3.7:6.39;
  let d=scale*(r()+r()+r()-1.5);
  p[k]+=d;p[k+1]+=d;p[k+2]+=d;
 }
 g.putImageData(v,0,0)
}
async function ticket(k){
 const n=String(k).padStart(2,'0'),src=await loadImage(printDir+'/flip'+n+'.png');
 const c=createCanvas(WIDTH,HEIGHT),g=c.getContext('2d');
 frame(g,k);vignette(g,k,src);tooth(g);
 const buf=c.toBuffer('image/png');
 await sharp(buf).resize(1260,640).jpeg({quality:92,chromaSubsampling:'4:4:4',mozjpeg:true}).toFile(printDir+'/art'+n+'.jpg');

}
(async()=>{
 fs.mkdirSync(digital,{recursive:true});
 const list=process.argv.slice(2);
 for(let k of list.length?list.map(Number):Array.from({length:24},(_,i)=>i)){
  await ticket(k);console.log('Folio',k+1)
 }
})().catch(e=>{console.error(e);process.exit(1)});

