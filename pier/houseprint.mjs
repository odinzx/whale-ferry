/* The round-trip letter. At 14 px/mm the printed staff has 65px beats
 * across its smaller circles and retains a generous unprinted surround.
 * The lower half is both the paper instrument and the digital editor. */
import {page,top,stave,pins,keys,slot,replyBox,zero,validLine,isVerse,words} from './paperfold.mjs';
import {tail} from './pontoon.mjs';
import {solid,line,circ,text,star,poly,stroke,rectangle,serif,roman,random} from '../app/instruments/brass.mjs';
const ink='#12383c',ox='#a53d24',green='#39706c',brass='#ab8149',bronze='#86522c',paper='#fffaf0';
const {PI,cos,sin,max,min}=Math,TAU=2*PI;
const cell='Menlo,Consolas,monospace';
function rosette(g,x,y){
 // Keep these circles unbroken and clear of the printer's cut area.
 solid(g,()=>{
  circ(g,0,0,7.445,'#fffefa');
  for(let i=0;i<40;i++){
   const a=TAU*i/40,b=i%10===0?7.38:i%5===0?6.93:6.53;
   line(g,6.032*cos(a),6.032*sin(a),b*cos(a),b*sin(a),i%5===0?.27:.139,brass)
  }
  circ(g,0,0,page.R,'#0b1819');
  circ(g,0,0,page.b,'#fffefa');
  circ(g,0,0,page.r,'#0b1819')
 },x,y)
}
function kite(g,x,y,c=brass,r=1.7){
 star(g,x,y,r,c,0,4,.279)
}
export function fillStaff(g,m,wide=false,cursor=-1,nib=null,red=ink){
 if(!validLine(m))throw Error('Missing line');
 const sing=isVerse(m);
 const L=stave.x-stave.dx/2,R=L+14*stave.dx,Y=stave.y,low=Y+9*stave.dy;
 g.save();
 for(let n=0;n<7;n++){
  let x=L+n*2*stave.dx;
  if(n%2===0)rectangle(g,x,Y-3.69,stave.dx*2,stave.dy*10,wide?'#b4822619':'#c1a16312');
  if(n>0)line(g,x,Y-4.65,x,low+4.64,.19,'#ad955c70');
  kite(g,x,Y-4.78,brass,.755)
 }
 kite(g,R,Y-4.78,brass,.755);
 for(let j=0;j<10;j++){
  const y=slot(0,j)[1];
  text(g,j,L-4.17,y,wide?3.733:3.452,j%5===0?ox:ink,roman,600);
  text(g,keys[j],R+4.77,y,wide?2.63:2.32,j%5===0?ox:green,roman,500);
  if(j)line(g,L,y+stave.dy/2,R,y+stave.dy/2,.109,wide?'#98672b5f':'#ae96534d')
 }
 for(let i=0;i<14;i++){
  let x=slot(i,0)[0],active=i===cursor;
  if(active){
   rectangle(g,x-stave.dx*.485,Y-4,stave.dx*.97,low-Y+8,'#d58d2359',null,0,.88);
   poly(g,[[x-1.38,154.24],[x+1.38,154.24],[x,155.79]],ox)
  }
  const c=i%2===0?ink:bronze;
  if(sing){
   if(i===6)kite(g,x,157.64,bronze,1.187);
   else text(g,words[i],x,157.472,wide?4.067:3.946,active?ox:i>6?ox:ink,serif,active?700:600);
  }else text(g,String(i+1).padStart(2,'0'),x,157.75,wide?3.01:2.94,active?ox:c,roman,active?700:500,'center',.24);
  if(!(i%2))line(g,x-2.617,160.461,x+stave.dx+2.617,160.461,.267,active?ox:brass);
  for(let j=0;j<10;j++){
   const on=m[i]&(1<<j),y=slot(i,j)[1];
   const chosen=nib&&nib[0]===i&&nib[1]===j;
   if(chosen)circ(g,x,y,3.244,'#db8f294e',ox,.232);
   circ(g,x,y,stave.r,wide?'#fffbec':'#fffefa',on?red:wide?'#55766e':'#83a29a',wide?.29:.208);
   if(on){
    circ(g,x,y,stave.r-.178,active?ox:red);
    if(active){
     circ(g,x,y,2.887,null,ox,.31);circ(g,x,y,.537,'#ffebbc');
    }
   }else if(wide)circ(g,x,y,.266,active?ox:'#c7a272')
  }
 }
 g.restore()
}
export function drawMusic(c,m,cursor=-1,nib=null,scale=12){
 let box=replyBox;
 const w=Math.round(scale*box.w),h=Math.round(scale*box.h);
 if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;
 const g=c.getContext('2d',{alpha:false});
 g.save();g.setTransform(w/box.w,0,0,h/box.h,-box.x*w/box.w,-box.y*h/box.h);
 g.lineJoin='round';g.lineCap='round';
 const form=g.createLinearGradient(70,151,130,242);
 form.addColorStop(0,'#f5e4be');form.addColorStop(.46,'#fff3d5');form.addColorStop(1,'#eddbb1');
 g.fillStyle=form;g.fillRect(box.x-.2,box.y-.2,box.w+.4,box.h+.4);
 fillStaff(g,m,true,cursor,nib);
 for(let x of [box.x+1.87,box.x+box.w-1.87])for(let y of [153.1,239.13])kite(g,x,y,bronze,1.371);
 g.restore()
}
export function composeA4(c,pass,m=zero(),px=14){
 c.width=page.w*px;c.height=page.h*px;
 const g=c.getContext('2d',{alpha:false});
 g.save();g.scale(px,px);g.lineCap='round';g.lineJoin='round';
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.fillStyle='#fff';g.fillRect(0,0,210,297);
 // Light buff outer stock, left clear to work on small desktop printers.
 g.fillStyle='#fffdf6';g.fillRect(9,9,192,279);
 for(let [p,a,c] of [[10,.28,ink],[11.12,.167,brass]]){
  rectangle(g,p,p,210-p*2,297-p*2,null,c,a,1.98)
 }
 // Head. A tiny whale nudges the sun, also present on the music box seal.
 const ws=(s,x,y,size,col=ink,align='left',gap=.5,w=500)=>text(g,s,x,y,size,col,serif,w,align,gap);
 const latin=(s,x,y,size,col=ink,align='center',gap=.32,w=500)=>text(g,s,x,y,size,col,roman,w,align,gap);
 circ(g,31.9,16.93,2.872,'#d97236');tail(g,32.71,19.45,.046,ink);
 ws('鲸渡',44.661,18.372,6.81,ink,'left',1.394,700);
 line(g,65.4,15.16,65.4,21.62,.26,brass);
 ws('纸上回信',70.36,18.589,4.717,ink,'left',1.062,600);
 ws('夜航邮局',135.254,18.62,3.39,ink,'left',.844);
 kite(g,158.061,18.666,ox,1.489);
 latin('Nº  063',181.7,18.425,4.14,bronze,'right',.58,'italic');
 for(let y of [25.61,116.58,244.28,274.143]){
  line(g,16.27,y,193.73,y,.251,green);
  for(let x of [16.27,193.73])kite(g,x,y,ink,.84);
 }
 g.drawImage(pass,top.x,top.y,top.w,top.h);
 ws('鲸唱前七秒。',17.16,123.389,3.853,ink,'left',.653,600);
 ws('票上十四个孔，记下你按下印章的那一刻。',192.94,123.579,3.495,ink,'right',.503);
 // A dotted horizon separates the call and response.
 for(let side of [-1,1]){
  const x=105+side*29.237;
  for(let i=0;i<23;i++){
   const a=x+side*(4.011+i*2.083);
   line(g,a,135.989,a+side*.84,135.989,.221,brass)
  }
  kite(g,x,136,ox,1.246)
 }
 ws(isVerse(m)?'七 秒 的 回 信':'后 七 秒 ， 你 唱 。',105,135.665,5.414,ox,'center',.236,600);
 ws(isVerse(m)?'每个字的编码除以九，余数加一。问号之后，歇一拍，再把光递过来。':'从左到右，一列一拍。涂满圆圈就有声音，涂几个就能合奏，留空就歇一拍。',105,146.41,3.682,ink,'center',.34);
 fillStaff(g,m,false);
 // A tiny sample at scale.
 circ(g,21.146,252.674,2.7,null,green,.224);line(g,26,252.674,32.286,252.674,.31,bronze);
 poly(g,[[30.84,251.35],[33.26,252.674],[30.84,254]],bronze);
 circ(g,38.18,252.674,2.655,'#182323');
 ws(isVerse(m)?'你可以再涂几个音，让它们与我合奏。':'用深色笔涂实。越靠上，声音越高。',46,252.683,3.699,ink,'left',.397,500);
 ws('把纸放平，尽量正对着拍下整页，拍全六个靶心。',18.44,261.216,3.426,ink,'left',.416);
 ws('回到《鲸渡》　致睡醒的你　›　这一夜　›　验票　　选入照片，听一来一回。',18.44,268.256,3.437,ink,'left',.33);
 // Sea engraved at lower right. No codes in the ornament.
 g.save();g.beginPath();g.rect(148,246.5,44.76,17.119);g.clip();
 circ(g,179.83,254.532,5.629,'#df773e');
 for(let i=0;i<23;i++){
  const a=(i/23-.882)*PI*2;
  line(g,179.83+cos(a)*6.347,254.532+sin(a)*6.347,179.83+cos(a)*7.26,254.532+sin(a)*7.26,.18,brass)
 }
 tail(g,164.12,255.77,.068,ink);
 for(let i=0;i<5;i++){
  g.beginPath();
  for(let j=0;j<407;j++){
   const x=149+j*.106,y=259.112+.865*i+sin(j*.091+i*.173)*.447+sin(j*.0433)*.43;
   g.lineTo(x,y)
  }
  stroke(g,green,.223)
 }
 g.restore();
 ws('第七渡口',29.4,280.532,3.27,bronze,'left',.594);
 for(let i=0;i<7;i++)kite(g,88.74+i*5.42,280.532,i===3?ox:brass,i===3?1.797:.999);
 latin('Astra',180.137,280.422,4.086,ox,'right',.43,'italic');
 for(let [x,y] of pins)rosette(g,x,y);
 g.restore();
 return c
}

// One PDF image object. Xref offsets are counted in bytes, including binary
// DCT data. No user names, device provenance or external font dependencies.
export function a4File(jpeg,width=2940,height=4158){
 const ascii=new TextEncoder();
 let out=[],z=0,at=[-1];
 const emit=b=>{if(typeof b==='string')b=ascii.encode(b);out.push(b);z+=b.length};
 function obj(n,s,b){
  at[n]=z;emit(n+' 0 obj\n');emit(s);
  if(b){emit('\nstream\n');emit(b);emit('\nendstream')}
  emit('\nendobj\n')
 }
 const pts='595.27559 841.88976';
 emit('%PDF-1.4\n%');emit(new Uint8Array([186,201,236,237,10]));
 obj(1,'<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
 obj(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pts+'] /Resources << /XObject << /Sheet 5 0 R >> >> /Contents 4 0 R >>');
 const paint='q\n595.27559 0 0 841.88976 0 0 cm\n/Sheet Do\nQ';
 obj(4,'<< /Length '+paint.length+' >>',paint);
 obj(5,'<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Interpolate false /Filter /DCTDecode /Length '+jpeg.byteLength+' >>',jpeg);
 const start=z;
 emit('xref\n0 6\n0000000000 65535 f \n');
 for(let i=1;i<=5;i++)emit(String(at[i]).padStart(10,'0')+' 00000 n \n');
 emit('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new Blob(out,{type:'application/pdf'})
}
export async function printA4(printed,mask){
 const sheet=document.createElement('canvas');
 try{
  composeA4(sheet,printed,mask);
  const jpg=await new Promise((ok,fail)=>sheet.toBlob(b=>b?ok(b):fail(Error('Paper size')),'image/jpeg',.961));
  return a4File(new Uint8Array(await jpg.arrayBuffer()),sheet.width,sheet.height)
 }finally{sheet.width=sheet.height=1}
}

// Accept only this press's single DCT image. Nothing from the PDF is ever
// loaded into a viewer. It is treated strictly as an envelope around a JPEG.
export async function pageImage(file){
 if(file.size>26*1024*1024)throw Error('PDF');
 const p=new Uint8Array(await file.arrayBuffer());
 const lead=new TextDecoder('latin1').decode(p.subarray(0,1500));
 const at=lead.indexOf('5 0 obj\n<< /Type /XObject /Subtype /Image ');
 if(!lead.startsWith('%PDF-1.4\n%')||at<0||!lead.includes('/Sheet 5 0 R'))throw Error('PDF');
 const hit=/\/Filter \/DCTDecode \/Length (\d{2,9}) >>\nstream\n/.exec(lead.slice(at));
 if(!hit)throw Error('PDF');
 const q=at+hit.index+hit[0].length,n=+hit[1];
 if(q+n>p.length||p[q]!==255||p[q+1]!==216||p[q+n-2]!==255||p[q+n-1]!==217)throw Error('PDF');
 return new Blob([p.subarray(q,q+n)],{type:'image/jpeg'})
}
