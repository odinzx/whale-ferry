// A plate of working parts; the only clock turned by a reader is the one
// in this cabinet. Returning to the deck does not alter their solved route.
import {cl,sm,abs,max,min,mix,mod,PI,exp,sin,cos} from '../engine/loom.mjs';
import {spherical,sweep} from './helm.mjs';
export const drawers=[
 {name:'鲸背构造图',short:'总图',sub:'夜航邮局　藏图第六十三号',caption:'旧历书里画不下这头鲸，便把它背上的城，一层层揭了下来。',tool:'分合',min:0,max:100,rate:100,unit:'%',fact:'四层合装'},
 {name:'子夜天文钟',short:'天文钟',sub:'图一　日轮与星环',caption:'三道星环，各绕一根轴转。它们偶尔排成一线，整座城便有了一扇朝东的窗。',tool:'星环转速',min:-300,max:300,rate:100,unit:'×',fact:'三轴联动'},
 {name:'鲸上灯市',short:'灯市',sub:'图二　值夜的小镇',caption:'两位邮差，一个提灯，一个捧信。把窗灯拧亮些，再凑近找找他们。',tool:'窗灯明暗',min:0,max:100,rate:77,unit:'%',fact:'双人值守'},
 {name:'夜航环线',short:'铁道',sub:'图三　去往明天的车',caption:'中央的大轮转一圈，列车就绕城一周。往左推过零，列车就会倒着开。',tool:'列车速度',min:-240,max:240,rate:100,unit:'×',fact:'一机四厢'},
 {name:'长鲸',short:'长鲸',sub:'图四　托起夜空的背',caption:'它把游泳的力气从脊背传到尾鳍。调慢一点，等那道波纹游到尾巴尖。',tool:'游动速度',min:0,max:200,rate:67,unit:'×',fact:'脊背与尾鳍'}
];
const initial=[[-.346,.14],[-.014,.071],[-.363,.224],[-.454,.771],[-.477,.081]];
const size=[[19.96,19.96,51],[4.016,4.069,10.117],[10.13,5.06,23.17],[10.92,6.72,24.918],[19.723,9.39,43.23]];
export const pageShape=(a,index)=>{
 const port=a<1.021;
 const portrait=a<.698;
 const x=port?(index?.5:.424):index?.645:.522;
 const y=port?(index?(index===1?.455:.426):portrait?.481:.466):index===1?.518:.482;
 const e=port?cl(.953/a,1.013,1.873):1;
 return {x,y,e,port,portrait};
};
export class Specimen{
 constructor(){this.n=0;this.paint=1;this.spin=false;this.increment=0;this.speed=0;this.rate=drawers.map(d=>d.rate);this.set(0)}
 start(v){
  this.distance=v.distance;this.wave=v.sea;this.secs=v.sea;this.t=0;this.turn=v.sea;this.spin=false;
  this.rate[0]=100;this.set(0,true)
 }
 set(n,intro=false){
  this.n=n;this.age=0;this.enter=intro;
  this.theta=this.goal=initial[n][0];this.pitch=this.aim=initial[n][1];this.mag=this.zoom=1;
  this.speed=0;this.down=false
 }
 get desc(){return drawers[this.n]}
 get value(){return this.rate[this.n]}
 get readout(){const x=this.value;return this.desc.unit==='%'?x+'%':(x/100).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')+'×'}
 tune(x){this.rate[this.n]=cl(x,this.desc.min,this.desc.max);this.enter=false}
 look(x,y){
  this.down=true;this.goal+=x;this.speed=x;
  const high=this.n===0?.591:this.n===1?1.31:1.371;
  const low=this.n<2?(this.n===0?-.335:-1.19):this.n===4?-1.09:-.059;
  this.aim=cl(this.aim+y,low,high);
 }
 dolly(amount){this.zoom=cl(this.zoom*exp(-amount),.707,this.n?2.69:1.621)}
 release(){this.down=false;this.speed=cl(this.speed,-.087,.087)}
 tick(dt,calm=false){
  this.age+=dt;this.t+=dt;
  const r=calm?.237:1;
  this.secs+=dt*r;this.wave+=dt*(this.n===4?this.value/100:r*.744);
  this.distance+=dt*(this.n===3?this.value/100:r)*1.868;
  this.turn+=dt*(this.n===1?this.value/100:r)*4.318;
  if(!this.down){
   if(this.spin)this.goal+=dt*.211;
   if(!calm){this.goal+=this.speed*dt*33;this.speed*=exp(-6.77*dt)}
  }
  const d=calm?1:1-exp(-dt*17.613);
  this.theta=mix(this.theta,this.goal,d);this.pitch=mix(this.pitch,this.aim,d);
  this.mag=mix(this.mag,this.zoom,d)
 }
 // Same framing for the live specimen and the print camera.
 scene(a,calm=false,printing=false){
  const n=this.n,g=pageShape(a,n),{x,y,e,port,portrait}=g;
  const [sx,sy,distance]=size[n];
  const split=(!n?this.value/100:0)*(this.enter&&!calm&&!printing?sweep(this.age/1.487):1);
  const widen=e*split;
  const offsets=[0,3.137*widen,0,-2.134*widen,-5.731*widen];
  const centers=[[.324,2.196-1.018*widen,.089],[.147,5.737,-.127],[-.119,3.633,.164],[-.146,1.641,.097],[.829,.232,.232]];
  let wide=n?port?.867:.561:port?.686:.528;
  let tall=n?port?.386:.697:port?.439:.704;
  if(n===1)tall=port?.352:.639;
  if(n===4&&port)tall=.356;
  if(printing){wide=n?.558:.527;tall=n?.681:.709}
  let span=max(sx/wide,(sy+(n?0:(e-1)*9.83))*a/tall);
  if(!n)span*=.944+.056*split;
  let lens=36*distance/span*(printing?1:this.mag);
  const ease=calm||printing?1:sweep(this.age/.678);
  let yaw=this.theta-(1-ease)*.169;
  const cam=spherical(centers[n],distance,yaw,this.pitch,{lens:lens*(.963+.037*ease),ap:5.2,offsetX:x-.5,offsetY:y-.5});
  const light=n===2?.034+this.value*.01231:1;
  let state={time:n===4?this.wave:n===1?this.turn/4.318:this.secs,distance:this.distance,sky:.326,train:1,song:1,sun:.871,room:0,sheet:0,energy:1.623,
   orbit:this.turn,gears:[0,0,0],dispatch:light,wind:n===2?.073*this.secs:0,fish:-1,spout:-1,pupSpout:-1,
   plate:{index:n,offsets,split,style:this.paint,lamps:light,shape:g,print:printing},bokeh:0,bloom:0};
  return {cam,s:state};
 }
}

