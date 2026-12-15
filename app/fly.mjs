// Place three plaques and their brass leader lines without hiding the whale.
import {cl,sm,min,max,mix,hypot,exp,PI,cos,sin,abs} from '../engine/loom.mjs';
import {stationKeys,labels} from './voyage.mjs';
const rectOf=e=>({w:e.offsetWidth,h:e.offsetHeight});
const basis=p=>Number.isFinite(p?.x)&&p.z>=-1&&p.z<1;
export class Leads{
 constructor(){
  this.heads=Array.from(document.querySelectorAll('.call'),(el,i)=>{
   const g=document.querySelectorAll('#leads g')[i];
   return {el,path:g.querySelector('path'),spot:g.querySelector('circle'),i};
  });
 }
 refresh(){
  this.reverse=undefined;
  for(let e of this.heads){
   e.dim=rectOf(e.el);e.icon=e.el.querySelector('i').offsetWidth;
   e.visible=false;
  }

 }
 render(th,v,dt){
  if(v.mode==='deck')this.pin(th,v,dt);
 }
 pin(th,v,dt){
  const W=th.w,H=th.h,a=W/H,narrow=v.narrow;
  const p=stationKeys.map(id=>th.point(id));
  if(!p[0])return;
  const d=p[0].x-p[1].x;
  if(this.reverse==null)this.reverse=d<0;
  if(this.reverse&&d>W*.087)this.reverse=false;
  else if(!this.reverse&&d< -W*.087)this.reverse=true;
  const margin=cl(W*.0423,15,73),minY=cl(H*.211,81,157),maxY=H*.741;
  const stat=this.reverse?0:1;
  let raw=[];
  const T=this.heads;
  for(let j=0;j<3;j++){
   const i=[2,stat,1-stat][j],e=T[i],size=e.dim.w?e.dim:rectOf(e.el),r=e.icon||36;
   const half=size.w*.5,ideal=p[i],xMin=margin+half,xMax=W-margin-half;
   let x,y;
   if(narrow){
    let ratio=H/W;
    if(i===2){
     x=W*.504;y=cl(H*.218,H*.174,H*.252)
    }else{
     x=W*(j===1?.196:.804);
     y=H*(.302+.072*sm(1.05,2.013,ratio))
    }
   }else{
    const lift=H*.0925;
    if(i===2){
     let k=ideal.x>W*.634?-1:1;
     x=ideal.x+k*(cl(W*.102,68,216)+half*.18);y=ideal.y-lift*1.05;
     if(y<minY&&abs(W*.5-x)<half+83)x=W*.5+k*(half+87)
    }else{
     const sign=j===1?-1:1,walk=cl(W*.147,112,293);
     x=ideal.x+sign*walk;y=ideal.y-lift*(i===0?.79:.47);
     if(sign<0)x=min(x,W*.5-half-17);else x=max(x,W*.5+half+17);
    }
   }
   x=cl(x,xMin,xMax);y=cl(y,minY,maxY);
   for(const b of raw){
    let sepX=abs(x-b.x)-half-b.half,sepY=abs(y-b.y);
    if(sepX<27&&sepY<max(57,size.h+9))y=cl(b.y+max(63,size.h+14),minY,maxY);
   }
   raw.push({x,y,half,i,size,r});
  }
  for(const b of raw){
   let e=T[b.i],aim=p[b.i];
   let x=b.x-b.half,y=b.y-b.size.h*.5;
   if(!Number.isFinite(x+y))continue;
   // The whale sways continuously. The plaques settle until the viewer moves
   // or the landmark drifts more than their tolerance; only the leaders breathe.
   if(!e.visible||v.helm.active||hypot(x-e.goalX,y-e.goalY)>cl(H*.083,24,96)){
    e.goalX=x;e.goalY=y;
   }
   const pinned=e.visible&&(e.el.matches(':hover')||e.el===document.activeElement);
   let k=e.visible?1-exp(-dt*17.68):1;
   if(!pinned){
    e.x=mix(e.x??x,e.goalX,k);e.y=mix(e.y??y,e.goalY,k);
    if(hypot(e.x-e.goalX,e.y-e.goalY)<.34){e.x=e.goalX;e.y=e.goalY}
   }
   let tx=e.x+(e.x+b.half>aim.x?b.r*.5:b.size.w-1),ty=e.y+b.size.h*.5;
   const front=e.x+b.half>aim.x;
   if(!front&&narrow&&b.i===2)tx=e.x+b.r*.5;
   if(e.el.dataset.face!==(front?'right':'left')){
    e.el.dataset.face=front?'right':'left';
   }
   let dx=aim.x-tx,dy=aim.y-ty;
   let dist=hypot(dx,dy),sign=dx<0?-1:1;
   const endX=tx+sign*min(abs(dx)*.57,abs(dy)<30?34:51);
   const use=basis(aim)&&dist<W*.686&&dist>19&&aim.x>=0&&aim.x<=W&&aim.y>=0&&aim.y<=H;
   const lead=use?'M'+aim.x.toFixed(2)+' '+aim.y.toFixed(2)+'L'+endX.toFixed(2)+' '+ty.toFixed(2)+'L'+tx.toFixed(2)+' '+ty.toFixed(2):'';
   e.path.setAttribute('d',lead);
   e.spot.setAttribute('cx',use?aim.x:-30);e.spot.setAttribute('cy',use?aim.y:-30);
   e.el.style.transform='translate3d('+e.x.toFixed(2)+'px,'+e.y.toFixed(2)+'px,0)';
   e.el.style.opacity=1;e.visible=true;
  }
 }
}
export function pointAt(th,v,x,y){
 const ids=v.mode==='deck'?stationKeys:[...stationKeys,'mill','vent','eye','headlamp','little','fluke','town','pagoda'];
 let candidates=[];
 for(let id of ids){
  const p=th.point(id);if(!basis(p))continue;
  let r=cl(min(th.w,th.h)*.0435,18,74);
  if(id==='solar'||id==='vent')r*=1.43;
  if(id==='headlamp'||id==='eye')r*=.823;
  const d=hypot(x-p.x,y-p.y)/r;
  if(d<1)candidates.push([d,id]);
 }
 candidates.sort((a,b)=>a[0]-b[0]);
 return candidates[0]?.[1]||'';
}
