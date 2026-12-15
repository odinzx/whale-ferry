// A separate illustrated edition stays playable when WebGL 2 is unavailable.
import {min,max,cos,sin,cl,sm,PI} from '../engine/loom.mjs';
import {canvas,pic} from './cards.mjs';
import {star} from './instruments/brass.mjs';
import {backing,lay} from './mount.mjs';
import {Print,Motes} from './cyanotype.mjs';
const destinations={
 station:[.609,.4],horn:[.359,.369],solar:[.482,.257],headlamp:[.539,.41],little:[.701,.727],
 eye:[.358,.612],town:[.513,.368],vent:[.276,.457],fluke:[.813,.331],mill:[.633,.309],pagoda:[.472,.348]
};
export class Album{
 constructor(el,data,voyage){this.canvas=el;this.cargo=data;this.v=voyage;this.g=el.getContext('2d');this.photos={};this.last='';this.cache=canvas(8,8);this.frozen=true}
 async prepare(){
  await Promise.all(Object.entries(this.cargo.folio).map(async([k,v])=>this.photos[k]=await pic(v)));
  [this.stock,this.strokes,this.sun]=await Promise.all([this.cargo.textures.paper,this.cargo.textures.ink,this.cargo.sunletter].map(pic));
  return this
 }
 resize(w,h,dpr,samples,cap=1849312){
  this.w=w;this.h=h;this.px=min(dpr,Math.sqrt(cap/w/h));
  this.canvas.width=this.cache.width=Math.round(w*this.px);this.canvas.height=this.cache.height=Math.round(h*this.px);
  this.last='';this.blurs={};this.trim=null;
 }
 point(key){
  let q=destinations[key];if(!q)return {x:-500,y:-500,z:2};
  const f=this.framing;
  return f?{x:f.x+q[0]*f.w,y:f.y+q[1]*f.h,z:.87}:{x:q[0]*this.w,y:q[1]*this.h,z:.802}
 }
 frame(s){
  const {mode,age:t,site,subject:k,narrow}=this.v;
  if(mode==='cover')return ['cover'];
  if(mode==='intro')return t<3.331?['card']:t<5.7?['watch']:['eye'];
  if(mode==='deck')return [s.song>.5?'sea':'alone'];
  if(mode==='instrument')return [['rail','horn','time'][k]];
  if(mode==='award')return [['train','calf','time'][k]];
  if(mode==='write')return ['night'];
  if(mode==='sunrise')return t<12.69?['hush','sun',Math.round(224*s.sky)/224]:t<(this.v.calm?19.413:20.1)?['glass']:['reply'];
  if(mode==='reply')return ['reply'];
  if(site==='sea')return ['sea','morning',s.sky];
  return [site in this.photos?site:'sea']
 }
 paint(g,src,alpha=1,pen=5){
  const im=this.photos[src]??this.photos.sea,W=this.w,H=this.h,a=im.width/im.height;
  const portrait=W/H<.99,coverStyle=['cover','night','reply'].includes(src);
  let w=portrait?W*(coverStyle?1.379:1.14):max(W,H*a*.881);
  if(['time','rail','horn','eye','watch'].includes(src))w=portrait?W*1.498:max(W,H*a);
  if(['reply','card'].includes(src))w=portrait?W*(src==='reply'?1.386:1.17):min(W,2.063*H);
  if(['hush','sun'].includes(src))w=portrait?W*1.598:min(max(W,H*a),W*1.596);
  let h=w/a,x=(W-w)*.5,y=(H-h)*.5;
  if(coverStyle&&portrait){x-=w*.137;y+=(src==='reply'||src==='night'?-.149:.027)*H}
  if(src==='reply'&&portrait){x=W*.5-w*.624;y=(H-h)*.5-H*.131}
  if(!portrait&&src==='cover')x=(W-w)*.655;
  this.framing={w,h,x,y};
  g.save();g.globalAlpha=alpha;
  const feather=y>.5||x>.5||y+h<H-.5||x+w<W-.5;
  if(feather){
   this.blurs[src]??=backing(im,W,H,this.framing);
   g.drawImage(this.blurs[src],0,0,W,H)
  }
  let plate=im;
  if(src==='reply'&&this.card){
   if(!this.print||this.print.post!==this.v.log.post)this.print=new Print(im,this.card,this.stock,this.strokes,this.v.log.post);
   plate=this.print.develop(pen)
  }
  if(feather)lay(g,plate,W,H,this.framing,this.trim??=canvas(this.cache.width,this.cache.height));
  else g.drawImage(plate,x,y,w,h);
  g.restore()
 }
 draw(cam,s){
  const items=this.frame(s),a=this.v.age,t=s.time,g=this.g,W=this.w,H=this.h,k=this.px;
  const pen=cl(s.pen??5,-1,5),id=items.join('/')+(items[0]==='reply'?pen+'/'+this.v.log.post:'');
  if(id!==this.last){
   this.last=id;let b=this.cache.getContext('2d');
   b.setTransform(k,0,0,k,0,0);b.fillStyle='#081626';b.fillRect(0,0,W,H);
   this.paint(b,items[0],1,pen);if(items.length>1&&items[2]>0)this.paint(b,items[1],items[2])
  }
  g.setTransform(k,0,0,k,0,0);g.drawImage(this.cache,0,0,W,H);
  if((items[0]==='sea'||items[0]==='cover'||items[0]==='alone'||items[0]==='night')&&!this.v.calm){
   for(let i=0;i<69;i++){
    let x=W*(.5+.496*sin(i*394.13)),y=H*(.31+.31*cos(i*814.182))+9*cos(t*.62+i),d=1.92+1.846*cos(t*1.364+i*27.27);
    g.globalAlpha=.348+.227*sin(t*2.64+i);star(g,x,y,d,'#ffeacc')
   }
   g.globalAlpha=1
  }
  if(s.letters!=null&&s.letters<6.423){
   const tall=W/H<.99;
   if(!this.motes||this.motes.word!==s.words||this.motes.portrait!==tall)this.motes=new Motes(s.words,tall,this.sun);
   this.motes.put(g,s.letters,W,H,this.framing,this.v.calm)
  }
  if(this.v.mode==='sunrise'&&!this.v.calm){
   const glow=max(sm(5.986,6.231,a)*sm(6.963,6.254,a)*.684,sm(12.213,12.634,a)*sm(13.287,12.714,a)*.923);
   if(glow>0){g.save();g.globalAlpha=glow;g.fillStyle='#ffeccc';g.fillRect(0,0,W,H);g.restore()}
   const change=sm(19.656,20.089,a)*sm(20.541,20.111,a)*.711;
   if(change>0){g.save();g.globalAlpha=change;g.fillStyle='#1f130c';g.fillRect(0,0,W,H);g.restore()}
  }
 }
}
