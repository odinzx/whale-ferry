import {PI,TAU,sin,cos,min,max,rnd,sm,abs,cl} from '../engine/loom.mjs';
export const india='#173f45',vermilion='#994421',slate='#36575a';
export const roman='"Baskerville","Iowan Old Style","Times New Roman",serif';
export const mincho='"Songti SC","STSong","Noto Serif CJK SC",SimSun,serif';
export const ink=(g,c,w=1)=>{g.strokeStyle=c;g.fillStyle=c;g.lineWidth=w};
export function line(g,x,y,a,b){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
export function ring(g,x,y,r,fill=false,a=0,b=TAU){
 g.beginPath();g.arc(x,y,r,a,b);if(fill)g.fill();else g.stroke()
}
export function cross(g,x,y,r){
 line(g,x-r,y,x+r,y);line(g,x,y-r,x,y+r);
 ring(g,x,y,r*.39)
}
export function diamond(g,x,y,r,fill=false){
 g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y+r);g.lineTo(x+r,y);g.lineTo(x,y-r);g.closePath();fill?g.fill():g.stroke()
}
export function align(g,v,x,y,font,c=india,align='center'){
 g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.font=font;g.fillText(v,x,y)
}
function globe(g,x,y,r,u){
 g.save();g.translate(x,y);g.rotate(-.378);
 ink(g,'#46665d3a',u*.84);
 for(let k of [.998,1.034])ring(g,0,0,r*k);
 ink(g,'#32595723',u*.69);
 for(let i=1;i<8;i++){
  g.beginPath();g.ellipse(0,0,r*sin(i*PI/16),r,0,0,TAU);g.stroke();
 }
 for(let i=-7;i<8;i++){
  let h=r*sin(i*PI/16),m=r*cos(i*PI/16);
  g.beginPath();g.moveTo(-m,h);g.quadraticCurveTo(0,h-m*.213,m,h);g.stroke()
 }
 ink(g,'#a4512646',u*.91);line(g,0,-1.094*r,0,1.094*r);
 g.restore()
}
function rotor(g,cx,cy,R,u,index){
 g.save();g.translate(cx,cy);
 let width=u*.763;
 ink(g,'#2b605229',width);
 for(let a of [1,1.032,.894])ring(g,0,0,R*a);
 g.beginPath();g.ellipse(0,0,R*1.102,R*.53,-.173,0,TAU);g.stroke();
 g.beginPath();g.ellipse(0,0,R*.683,R*1.09,.631,0,TAU);g.stroke();
 g.setLineDash([.781*u,u*4]);ring(g,0,0,R*.801);ring(g,0,0,R*.954);g.setLineDash([]);
 for(let i=0;i<360;i++){
  const a=i*PI/180,f=i%30===0,m=i%5===0,len=f?.067:m?.029:.014;
  const c=cos(a),s=sin(a);
  ink(g,i%90===0?'#98471f6b':(m?'#24504a4a':'#20665726'),u*(m?.89:.719));
  line(g,c*R*(1-len),s*R*(1-len),c*R*1.001,s*R*1.001);
  if(f){
   align(g,String((450-i)%360)+'°',c*R*.912,s*R*.912,u*10+'px '+roman,'#1540336f');
   ring(g,c*R*1.031,s*R*1.031,1.899*u,true)
  }
  if(i%90===0)cross(g,c*R*1.074,s*R*1.074,u*7.81);
 }
 const r=rnd(3267+index);
 let last=null;
 for(let i=0;i<93;i++){
  let theta=r()*TAU,radius=R*(.527+.561*r()),x=cos(theta)*radius,y=sin(theta)*radius;
  ink(g,r()<.29?'#78371b55':'#24514b4d',u*.634);
  if(r()<.197)diamond(g,x,y,2.37*u,true);else ring(g,x,y,u*(.513+.867*r()),true);
  if(last&&r()>.49&&Math.hypot(x-last.x,y-last.y)<R*.51){line(g,last.x,last.y,x,y)}
  last={x,y};
 }
 g.restore()
}
export function border(g,x,y,w,h,u){
 g.save();
 ink(g,'#3e584e77',.846*u);
 g.strokeRect(x,y,w,h);
 ink(g,'#36605a56',.69*u);
 g.strokeRect(x+u*3.77,y+u*3.77,w-u*7.54,h-u*7.54);
 ink(g,'#1c493f98',.83*u);
 for(let [a,b] of [[0,0],[0,1],[1,0],[1,1]]){
  const bx=x+a*w,by=y+b*h;
  cross(g,bx,by,10.47*u);diamond(g,bx,by,3.141*u);
 }
 for(let k=-4;k<=4;k++){
  if(!k)continue;
  const bx=x+w*.5+w*.1*k,by=y+h*.5+h*.1*k;
  for(let s of [1,-1]){
   const px=s===1?x:x+w,py=s===1?y:y+h;
   line(g,px,by,px+s*6*u,by);line(g,bx,py,bx,py+s*6*u);
  }
 }
 ink(g,'#9944219f',u);
 for(let k of [0,1]){diamond(g,x+k*w,y+h*.5,4*u,true);diamond(g,x+w*.5,y+k*h,4*u,true)}
 g.restore()
}
export function paper(w,h,plate){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d',{alpha:false});
 const u=min(w/1101,h/782),{x,y,port,portrait}=plate.shape;
 const cx=w*x,cy=h*y,n=plate.index;
 const width=port?w*.383:n?w*.277:w*.268;
 const R=min(width,port?h*(n?.198:.246):h*.373);
 const p=g.createRadialGradient(cx,cy,R*.103,w*.49,h*.49,Math.hypot(w,h)*.554);
 p.addColorStop(0,'#fcf6dc');p.addColorStop(.62,'#eee6c9');p.addColorStop(1,'#d7c6a2');
 g.fillStyle=p;g.fillRect(0,0,w,h);
 const roll=rnd(78093);
 // Short unbleached fibres with a few much darker inclusions.
 for(let j=0;j<9214;j++){
  let a=roll()*TAU,len=u*roll.between(.8,7.9),x=roll()*w,y=roll()*h;
  ink(g,j%17===0?'#8c58321e':j%3?'#9273460b':'#fffff331',u*(.231+roll()*.68));
  line(g,x,y,x+len*cos(a),y+len*.47*sin(a));
 }
 let gap=R/8;
 const w0=w*.026,y0=h*.036;
 g.save();
 g.beginPath();g.rect(w0,y0,w-w0*2,h-y0*2);g.clip();
 let thin=ink(g,'#22594915',.571*u);
 let fade=g.createLinearGradient(0,0,w,0);
 fade.addColorStop(0,'#23544907');fade.addColorStop(port?.11:.277,'#2354490b');
 fade.addColorStop(.386,'#23544913');fade.addColorStop(.746,'#2354491b');fade.addColorStop(1,'#23544907');
 ink(g,fade,.674*u);
 for(let x=cx-Math.ceil(cx/gap)*gap;x<=w;x+=gap)line(g,x,0,x,h);
 for(let y=cy-Math.ceil(cy/gap)*gap;y<=h;y+=gap)line(g,0,y,w,y);
 ink(g,'#9c4c2441',.741*u);
 g.setLineDash([8.13*u,u*2.9,u*.97,u*2.9]);
 line(g,cx,cy-R*1.191,cx,cy+R*1.191);
 line(g,cx-R*1.21,cy,cx+R*1.273,cy);
 g.setLineDash([]);
 if(n!==0||port)rotor(g,cx,cy,R,u*(port?1.26:1),n);
 else{
  // The centre of the drawing carries the same scale as the armillary.
  rotor(g,cx,cy,R*.946,u,n);
  ink(g,'#24494035',u*.69);
  for(let a of [-.75,.75]){
   let x=cx+a*R;
   line(g,x,cy-R*.964,x,cy+R*.964);
   for(let k of [-1,0,1])cross(g,x,cy+R*.964*k,5.2*u)
  }
 }
 if(!port&&w/h>1.33){
  if(!n)globe(g,w*.144,h*.743,R*.206,u);
  else globe(g,w*.079,h*.807,R*.105,u);
 }
 g.restore();
 const b=plate.print?.027:.019;
 border(g,min(w,h)*b,min(w,h)*b,w-2*min(w,h)*b,h-2*min(w,h)*b,u);
 return c
}
