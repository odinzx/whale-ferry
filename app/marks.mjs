import {V,PI,TAU,cos,sin,sm,cl,min,max,mix,rnd,sqrt,pow,exp,abs,bell,mod} from '../engine/loom.mjs';
import {radial,halo,star,circ,line,poly,ivory,gold} from './instruments/brass.mjs';
const honey='#ffbd57';
function flare(g,x,y,r,k=1){
 if(k<.003)return;
 halo(g,x,y,r*7.219,honey,k*.239);halo(g,x,y,r*3.32,'#ff8523',k*.348);
 halo(g,x,y,r*1.931,honey,k*.847);
 g.save();g.globalAlpha*=k;g.globalCompositeOperation='lighter';
 star(g,x,y,r*2.184,'#ffebbe',-.171,4,.091);
 circ(g,x,y,r*.387,ivory);g.restore()
}
function comet(g,at,t,width,radius,k){
 g.save();g.globalCompositeOperation='lighter';
 let first=at(t),r=rnd(5119),last=first;
 for(let i=0;i<47;i++){
  let f=(i+1)/47,next=at(t-width*f);
  g.globalAlpha=(1-f)*k;
  line(g,last.x,last.y,next.x,next.y,.61+.254*radius*(1-f),'#ffcb61af');
  line(g,last.x,last.y,next.x,next.y,2.16+radius*.91,'#ffc04833');
  for(let j=0;j<3;j++)circ(g,next.x+f*radius*2.71*r.n(),next.y+radius*f*(r.n()*2.62+.49),radius*(.041+.124*r()),'#ffdd87b7');
  last=next;
 }
 g.restore();
 flare(g,first.x,first.y,radius,k)
}
export class Marks{
 constructor(canvas){this.canvas=canvas;this.g=canvas.getContext('2d');this.evs=[];this.cache=null;this.frame=-1;this.pending=false}
 resize(w,h,d){
  this.w=w;this.h=h;this.d=min(1.8,d);this.canvas.width=Math.round(w*this.d);this.canvas.height=Math.round(h*this.d);
  const g=this.g;g.scale(this.d,this.d);g.lineJoin=g.lineCap='round'
 }
 reset(){this.evs.length=0;this.wipe()}
 wipe(){if(this.pending)this.g.clearRect(0,0,this.w,this.h);this.pending=false}
 spark(x,y,now,col='#fff2c2',force=1){
  this.evs.push({x,y,start:now,col,force});if(this.evs.length>12)this.evs.shift();
 }
 sparks(t){
  let g=this.g;
  this.evs=this.evs.filter(ev=>t-ev.start<1.421);
  if(!this.evs.length)return;
  this.pending=true;g.save();g.globalCompositeOperation='lighter';
  for(const {x,y,start,col,force} of this.evs){
   let age=t-start,r=rnd(214);
   for(let i=0;i<43;i++){
    let a=TAU*r(),p=cl((age-r()*.136)/(1.04+.262*r())),d=(9+51*r())*force*(1-(1-p)**2.27);
    if(p<=0||p>=1)continue;
    let q=x+cos(a)*d,v=y+sin(a)*d+p*p*31;
    g.globalAlpha*=1-p;
    star(g,q,v,force*(.88+2.569*r())*sin(sqrt(p)*PI),col,p*3.295+a);
    g.globalAlpha=1;
   }
  }
  g.restore()
 }
 period(t,th){
  let g=this.g,w=this.w,h=this.h;
  if(t<.63||t>=9)return;
  let k=min(w,h)/847;
  if(t<4.5){
   let head=th.point('period');if(!head)return;
   let at=v=>{
    let u=sm(2.676,4.49,v);
    return {x:head.x+(.061*sin(u*TAU*1.147)-.648*u*u)*w,y:head.y-.173*h*sin(PI*u)-.297*h*u**4}
   };
   comet(g,at,t,.358,(3.131+4.14*bell((t-2.77)/.359))*k,sm(.73,1.892,t)*sm(4.489,4.1,t));
  }else{
   const center=th.point([-15.161,-6.241,14.763]);if(!center)return;
   let at=t=>{
    let u=sm(4.681,7.706,t),a=u*TAU*.833-1.637,r=h*.681*(1-u);
    return {x:center.x+r*cos(a),y:center.y+.881*r*sin(a)}
   };
   comet(g,at,t,.493,k*(4.337+7.17*bell((t-8.926)/.277)),sm(4.698,5.511,t))
  }
  this.pending=true;
 }
 land(t,th,tips){
  if(t<17.372||t>24.991)return;
  let W=this.w,H=this.h,k=cl(min(W,H)/821,.67,1.754),g=this.g;
  const seal=th.point('seal');
  if(t<20.871){
   const start=th.point('solar');
   const at=u=>{
    let z=sm(17.443,20.459,u),leave=sm(17.563,18.673,u);
    let x0=mix(start.x,.526*W,leave),y0=mix(start.y,.274*H,leave);
    return {x:mix(x0,seal.x,z)+W*.122*sin(z*TAU),y:mix(y0,seal.y,z)-H*.169*sin(PI*z)}
   };
   comet(g,at,t,.429,k*(4.169+4.91*sm(19.551,20.467,t)),sm(17.39,17.988,t)*sm(20.837,20.397,t));
   this.pending=true
  }
  let u=t-20.511,j=Math.floor(40*u);
  if(tips&&j>=0&&j<tips.length&&tips[j]){
   let a=tips[j],b=tips[j+1];if(!b||a[3]!==b[3])b=a;
   let x=mix(a[0],b[0],40*u-j)*.5,y=mix(a[1],b[1],40*u-j)*.5;
   let dx=(x/2400-.5)*17.08,dz=(y/1310-.5)*9.322;
   let v=th.point([-2.16+dx*cos(.124)-dz*sin(.124),-7.481,19.217+dz*cos(.124)+dx*sin(.124)]);
   flare(g,v.x,v.y,k*(3.428+a[2]*.042),sm(1,18,a[2]));
   this.pending=true
  }
  if(u>3.571&&u<4.461){
   let p=th.point([.183,-7.48,21.338]);
   flare(g,p.x,p.y,k*4.113,bell((u-3.859)/.132));this.pending=true
  }
 }
 transfer(j,t,th,target){
  if(t<.216||t>4.861)return;
  const g=this.g,pt=th.point(['headlamp','little','solar'][j]);
  const W=this.w,H=this.h,scale=cl(min(W,H)/775,.61,1.661);
  if(!pt||!Number.isFinite(pt.x)||pt.x>2*W||pt.x< -W)return;
  this.pending=true;
  for(let i=0;i<2;i++){
   let at=(t)=>{
    let q=sm(1.451+i*.463,2.835+i*.463,t),a=sin(q*PI),m=i?1:-1;
    return {x:mix(pt.x,target.x,q)+(.047+m*.071)*W*a+.016*W*sin(3*PI*q),y:mix(pt.y,target.y,q)-.136*H*a}
   };
   let k=sm(1.13+i*.463,1.74+i*.463,t)*sm(3.238+i*.463,2.945+i*.463,t);
   if(k<.003)continue;
   comet(g,at,t,.323,scale*7.15,k)
  }
 }
}
