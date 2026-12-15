/* A camera report with its own contact sheet. The distance plot is
 * evaluated at each exposure, including any operator-applied dolly. */
import {meta,picture,tag} from './table.mjs';
import {rnd,TAU} from '../engine/loom.mjs';
import {sceneAt} from '../film/director.mjs';
const blue='#143d42',ink='#233e3a',red='#ae4327',ochre='#9d753b',faint='#9676446f',cream='#f9edcc',fine='#17444450';
const face='"Songti SC","Noto Serif CJK SC","Songti TC",SimSun,serif';
const arabic='Baskerville,"Times New Roman",serif';
const mono='Menlo,Consolas,"Courier New",monospace';
const serial=n=>String(n).padStart(4,'0');
function blank(){
 const c=document.createElement('canvas');c.width=3400;c.height=2200;
 const g=c.getContext('2d',{alpha:false,willReadFrequently:true});
 const r=rnd(631413);
 const gradient=g.createRadialGradient(1587,870,150,1590,1040,2214);
 gradient.addColorStop(0,'#fff6dd');gradient.addColorStop(.82,'#f0e6ca');gradient.addColorStop(1,'#dfcbaa');
 g.fillStyle=gradient;g.fillRect(0,0,3400,2200);
 for(let n=0;n<24000;n++){
  let x=r()*3400,y=r()*2200,t=r()*.4;
  g.fillStyle=n%2?'#97723d0f':'#ffffeb3a';g.fillRect(x,y,2+r()*4,1+t)
 }
 const data=g.getImageData(0,0,c.width,c.height),d=data.data;
 for(let j=0;j<d.length;j+=4){
  const a=11.932*(r()+r()-1);
  d[j]+=a;d[j+1]+=a;d[j+2]+=a
 }
 g.putImageData(data,0,0);
 return {c,g}
}
function plot(shot,frame,ratio,dolly){
 const path=[];
 for(let i=shot.start;i<shot.end;i++){
  const {p,a,focus}=sceneAt(i/24).cam;
  const d=p.map((x,j)=>(x-a[j])*(dolly?ratio:1)+a[j]-focus[j]);
  path.push(Math.hypot(...d))
 }
 const mx=Math.max(...path),mn=Math.min(...path),mid=(mx+mn)/2;
 const span=Math.max(mx-mn,.013*mid);
 const px=i=>2290+879*(i/(path.length-1));
 const py=d=>1432-111*(d-mid)/span;
 return {path:path.map((v,i)=>[px(i),py(v)]),at:frame-shot.start,lo:mid-span/2,hi:mid+span/2}
}
export async function slate(glass,n,shot,follow,time){
 const w=2076,h=1314,x=129,y=328,X=2293,W=974,Y=769,R=X+W;
 const {c,g}=blank(),ratio=glass.ratio;
 let lens;
 try{
  glass.resize(w,h,W);glass.draw(n);lens=glass.readout;
  g.drawImage(glass.monitor,x,y,w,h);
  g.drawImage(glass.finder,X,y,W,Y-y)
 }finally{
  glass.resize();glass.draw(n)
 }
 const [seal,whale,...strip]=await Promise.all([picture('chop'),picture('emblem'),...meta.frames.map(q=>picture('thumb'+q.serial))]);
 const idx=lens.index,N=tag(idx+1),scale=Math.round(ratio*100)+'%';
 const text=(s,a,b,S,colour=ink,align='left',family=face,weight='400',spacing=0,max=Infinity)=>{
  g.font=weight+' '+S+'px '+family;g.textBaseline='middle';g.textAlign=align;g.fillStyle=colour;
  g.letterSpacing=spacing+'px';if(Number.isFinite(max))g.fillText(s,a,b,max);else g.fillText(s,a,b);
  g.letterSpacing='0px'
 };
 function line(x,y,u,v,col=fine,l=2){
  g.beginPath();g.strokeStyle=col;g.lineWidth=l;g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function rect(x,y,w,h,col=ink,l=2){
  g.strokeStyle=col;g.lineWidth=l;g.strokeRect(x,y,w,h)
 }
 function spot(x,y,r,col,ring=0){
  g.beginPath();g.arc(x,y,r,0,TAU);
  if(ring){g.strokeStyle=col;g.lineWidth=ring;g.stroke()}else{g.fillStyle=col;g.fill()}
 }
 function knot(x,y,r,col=blue){
  spot(x,y,r,col,2.1);spot(x,y,r*.34,col);
  for(let s of [-1,1]){line(x+s*r*.79,y,x+s*r*1.74,y,col,2);line(x,y+s*r*.79,x,y+s*r*1.74,col,2)}
 }
 rect(59,58,3282,2084,blue,2.6);rect(68,67,3264,2066,faint);
 for(let a of [64,3336])for(let b of [62.5,2137.5]){
  spot(a,b,17,cream);knot(a,b,12)
 }
 for(let i of [-1,1]){
  let a=1700+i*1637,b=1100+i*1038;
  knot(a,1100,10,ochre);knot(1700,b,10,ochre)
 }
 // Title block and report number
 g.drawImage(whale,111,102,213,125);
 text('鲸渡',376,160,95,blue,'left',face,'bold',11);
 line(651,119,651,210,blue,2.7);
 text('摄影场记',709,164,60,blue,'left',face,'500',10);
 text('NOCTURNE     /     CAMERA  REPORT',1060,169,31,ink,'left',arabic,'400',4);
 g.drawImage(seal,3170,102,99,116);
 line(2229,116,2229,208,faint);
 text('镜号',2295,163,37,red,'left',face,'500',4);
 text(N,2438,165,88,red,'left',arabic,'italic');
 text(shot.title,2624,163,54,blue,'left',face,'600',6,483);
 line(x,249,R,249,blue,3);line(x,256,R,256,faint,1.7);
 text('甲　机位与取景范围',x,292,33,blue,'left',face,'500',4);
 text('SET  VIEW',x+w,291,27,ochre,'right',arabic,'italic',4);
 text('乙　镜内预演',X,292,33,blue,'left',face,'500',4);
 text('VIEWFINDER',R,291,27,ochre,'right',arabic,'italic',4);
 for(let [a,b,t,j] of [[x,y,w,h],[X,y,W,Y-y]]){
  rect(a-6,b-6,t+12,j+12,blue,2.6);
  for(let u of [-1,1])for(let v of [-1,1]){
   let U=a+(u<0?0:t)-u*26,V=b+(v<0?0:j)-v*26;
   line(U,V,U-u*37,V,'#fff3cdce',2.6);line(U,V,U,V-v*36,'#fff3cdce',2.6)
  }
 }
 // The right panel is the camera operator's technical record.
 text('第 '+serial(n)+' 格',X,835,42,blue,'left',face,'600',2);
 text('TC   '+time,R,837,36,blue,'right',mono);
 line(X,892,R,892,blue,2.7);
 const index=(s,value,y,j)=>{const x=X+515*j;
  text(s,x,y,32,ink,'left',face,'500',4);
  text(value,x+(j?459:445),y,39,blue,'right',arabic,'400',.8,257)
 };
 index('镜头',lens.f.toFixed(2)+' mm',959,0);
 index('原焦距',lens.base.toFixed(2)+' mm',959,1);
 index('水平视角',(Math.atan(18/lens.f)*360/Math.PI).toFixed(2)+'°',1065,0);
 index('虚拟光圈','ƒ  '+lens.ap.toFixed(3),1065,1);
 index('变焦比例',scale,1171,0);
 index('镜长',((shot.end-shot.start)/24).toFixed(2)+' s',1171,1);
 for(let i of [1012,1118])line(X,i,R,i,fine,1.55);
 line(X+478,920,X+478,1208,fine);line(X,1229,R,1229,blue,2.7);
 const p=plot(shot,n,ratio,follow);
 text('对焦距离',X,1294,37,blue,'left',face,'600',5);
 text(lens.dist.toFixed(3),X+247,1295,39,red,'left',mono);
 text('场景单位',X+444,1296,29,ink,'left',face,'400',2);
 text(follow?'推轨变焦':'原地变焦',R,1294,37,red,'right',face,'600',4);
 const L=2290,B=1536;
 for(let i=0;i<5;i++)line(L,1330+51.5*i,3169,1330+51.5*i,fine,1.6);
 for(let i=0;i<=24;i++){
  let a=L+879*i/24;
  line(a,B,a,i%6===0?1330:B-(i%3===0?17:9),fine,1.65)
 }
 g.beginPath();g.moveTo(L,B);
 for(let a of p.path)g.lineTo(...a);
 g.lineTo(3169,B);g.closePath();g.fillStyle='#167d8128';g.fill();
 g.beginPath();for(let a of p.path)g.lineTo(...a);
 g.strokeStyle=blue;g.lineWidth=4;g.lineJoin='round';g.stroke();
 const [A,D]=p.path[p.at];line(A,1330,A,B,red,2.6);spot(A,D,13,cream);spot(A,D,10,red);
 text(p.hi.toFixed(1),R+7,1377,24,ink,'right',mono);
 text(p.lo.toFixed(1),R+7,1488,24,ink,'right',mono);
 text(serial(shot.start),L,1597,33,ink,'left',mono);
 text('始止帧',2730,1597,29,ink,'center',face,'400',9);
 text(serial(shot.end-1),3169,1597,33,ink,'right',mono);
 line(L,1646,R,1646,blue,2.7);
 // Actual negative thumbnails, 19 cuts. Red pencil around the selected one.
 text('丙　全片接触印样',x,1730,34,blue,'left',face,'600',5);
 text('十九镜　·　每秒二十四格',R,1730,33,ink,'right',face,'500',4);
 line(550,1724,2650,1724,faint,1.7);
 const step=(R-x)/19,base=1777,high=153;
 g.fillStyle='#192e30';g.fillRect(x,base,R-x,high);
 g.fillStyle='#efe4c8';
 for(let i=0;i<19*7;i++)for(let y0 of [base+9,base+high-22]){
  let a=x+step*(i+.5)/7;
  g.beginPath();g.roundRect(a-6,y0,12,13,3);g.fill()
 }
 for(let [i,img] of strip.entries()){
  let a=x+i*step;
  const f=i===idx;
  g.drawImage(img,Math.floor(a+5),base+41,Math.floor(step-10),71);
  if(f){
   rect(a+2,base+32,step-4,89,'#e9b354',4.2);
   g.save();g.translate(a+step/2,base+high+36);g.rotate(-.153);
   g.beginPath();g.ellipse(0,0,53,28,0,0,TAU*1.058);g.lineWidth=4.4;g.strokeStyle=red;g.stroke();g.restore()
  }
  text(tag(i+1),a+step/2,base+high+36,31,f?red:ink,'center',mono)
 }
 line(x,2022,R,2022,blue,2.7);
 text('夜航邮局　·　放映室',x,2074,32,blue,'left',face,'500',6);
 text('№  063',1700,2075,38,red,'center',arabic,'italic',4);
 text('2048 × 928    /    24 fps    /    2 304 frames',R,2075,32,ink,'right',arabic,'400',2);
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('Missing plate')),'image/png'))
}
