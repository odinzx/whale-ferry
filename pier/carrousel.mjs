/* A brass lantern slide carousel. The moving negative basket and fixed
 * optical head are separate plates, drawn once at print resolution. */
import {surface,solid,fill,stroke,circ,arc,line,rectangle,form,ring,poly,rimmed,tickring,rimText,
 metal,linear,radial,random,gear,gem,star,sun,pearl,gold,gilt,blued,copper,brass,ivory,ink,
 text,roman,serif,screw,sheen,scallop,machineGrain,wear,envelope} from '../app/instruments/brass.mjs';
import {watches,pad} from './watches.mjs';
const {PI,sin,cos}=Math,T=2*PI;
export const notch=T/7;
const dark='#061518',edge='#805432',soft='#e2bd83',ox='#381709',paper='#f4dfab',blue='#143332';
const alloy=[[0,'#8a552e'],[.196,'#f9d693'],[.31,'#bb7a3f'],[.54,'#805029'],[.73,'#daa86b'],[.9,'#ffdc9f'],[1,'#95612f']];
function station(g,x,y,im,k){
 solid(g,()=>{
  form(g,-86,-49,172,102,7,'#040d12','#edd7a7',.91);
  form(g,-87,-51,174,102,8,metal(g,0,0,73,brass,1.2),'#27180e',1);
  form(g,-85,-48.8,170,97.6,6,'#180f09','#d59655',1.23);
  g.save();
  g.beginPath();g.roundRect(-81,-45.6,162,91.2,3.1);g.clip();
  g.drawImage(im,-81,-45.6,162,91.2);
  g.fillStyle=linear(g,0,-46,0,46,['#281309ab','#13222406','#17202917','#08181956']);
  g.fillRect(-82,-46,164,93);
  g.restore();
  frameClips(g,-87,65);frameClips(g,-88,-64);
  for(let sign of [-1,1]){
   star(g,sign*73,-61,3.2,soft);
   circ(g,sign*63,60,1.5,soft)
  }
  text(g,watches[k][0],0,64.2,13.7,ivory,roman,500,'center',1.15);
  text(g,pad(k+1),0,-63.8,15.7,paper,roman,'italic','center',.89)
 },x,y)
}
function frameClips(g,x,y){
 for(let z of [-1,1])for(let i=0;i<4;i++){
  const h=(y<0?22:41)+i*6.7;
  line(g,z*h,y-2.7,z*h,y+2.7,1.28,i===3?gold:edge)
 }
}
function slideBasket(images){
 const a=surface(740,740,2.2),g=a.g;g.translate(370,370);
 // Hard black phenolic, with a scalloped outer grip.
 circ(g,0,4,345,'#27130b');
 circ(g,0,0,344,metal(g,0,0,346,alloy));
 rimmed(g,0,0,343,326,brass,3);
 for(let i=0;i<238;i++){
  const t=T*i/238;
  solid(g,()=>{
   line(g,0,-339,1.3,-331,2.37,'#46221688');
   line(g,1.5,-339,2.66,-331,.83,'#ffe9b2b8')
  },0,0,t)
 }
 rimmed(g,0,0,329,324,gilt,1.54);
 circ(g,0,0,325,radial(g,0,0,334,['#081616','#151f20','#1c302f','#070f10'],0,-37,-48));
 circ(g,0,0,320,null,'#b68346',1.1);circ(g,0,0,316,null,'#c796543f',.7);
 tickring(g,0,0,313,280,10,3.86,9.9,'#c28650',1.08);
 rimmed(g,0,0,303.6,300.9,brass,1);
 ring(g,0,0,300,160,metal(g,0,0,307,[[0,'#174f54'],[.33,'#103638'],[.6,'#081f21'],[.83,'#0f2827'],[1,'#163935']]));
 machineGrain(g,0,0,316,1613,843,.203);
 g.save();g.beginPath();g.arc(0,0,322,0,T);g.clip();wear(g,-323,-323,644,644,6579,516,.68);g.restore();
 for(let i=0;i<7;i++){
  solid(g,()=>{
   const b=notch/2;
   solid(g,()=>{
    line(g,0,-292,0,-172,1.57,'#cd9559');
    line(g,1.3,-290,1.3,-170,.844,'#080d0c');
    poly(g,[[0,-290],[8.2,-275],[0,-246],[-8.2,-275]],dark,'#ce8940',1.11);
    screw(g,0,-275,6.48,1.893*i+.45);
    star(g,0,-235,4.84,gold,0,4,.366);
    gem(g,0,-306,4.64,'#a93914')
   },0,0,b);
   for(let h of [-1,1]){
    line(g,h*37,-171,h*60,-171,.7,'#815630');
    line(g,h*18,-292,h*55,-292,.8,'#cf995c');
    screw(g,86*h,-265,3.116,i*.91)
   }
   station(g,0,-232,images[i],i)
  },0,0,notch*i)
 }
 circ(g,0,0,161,'#0a161b');
 rimmed(g,0,0,160,150,alloy,2);rimmed(g,0,0,148,138,copper,1);
 for(let i=0;i<28;i++){
  let t=(i+.5)*T/28;
  if(i%4===3)pearl(g,155*sin(t),-155*cos(t),2.957);
  else circ(g,155*sin(t),-155*cos(t),1.38,'#51250f')
 }
 return a.c
}
function rose(){
 const {c,g}=surface(740,740,2.2);g.translate(370,370);
 // The fixed central label stays upright. The time of opening sits
 // opposite the final numbered slot, under the cast brass gate.
 circ(g,0,8,147,'#090b0ab8');
 rimmed(g,0,0,145,137,gilt,2);
 circ(g,0,0,137,radial(g,0,0,138,['#246363','#114343','#0c2e31','#081c23'],8,-35,-68));
 circ(g,0,0,131,null,'#d99d5a',.9);
 circ(g,0,0,126,null,'#ddc69580',.75);
 tickring(g,0,0,124,120,10,2.7,7.093,'#daa36a',.71);
 machineGrain(g,0,0,129,514,19,.224);
 scallop(g,0,0,105,32,.73,'#b6a26a70');
 circ(g,0,0,96,null,'#efc27da6',.71);
 rimText(g,'N I G H T    P O S T',0,0,110,500,10.4,soft,1.79);
 rimText(g,'·   N  º     0  6  3   ·',0,0,108,500,11,soft,2.06,PI);
 for(let t of [-1,1]){
  screw(g,110*t,0,5.474,.531*t);
  star(g,74*t,0,5.027,soft);
  line(g,-41,39*t,41,39*t,1.37,gold);
  for(let n of [-1,1])circ(g,46*n,39*t,1.32,gold)
 }
 envelope(g,0,-60,12.3,-.16,false);
 text(g,'这一夜',0,1,34,paper,serif,700,'center',5.39);
 text(g,'23 : 59 : 53',0,61,16.32,paper,roman,500,'center',.68);
 sheen(g,0,0,137,.63);
 // Optical head on top of the selected transparency.
 g.save();g.translate(0,-232);
 const edge=metal(g,0,0,111,brass,.82);
 g.beginPath();g.roundRect(-98,-56,196,113,10);g.roundRect(-84,-46.7,168,93.4,3);
 g.fillStyle=edge;g.fill('evenodd');
 rectangle(g,-97.4,-55,195,112,null,'#f6d395',1.2,9.7);
 rectangle(g,-94,-52,188,106,null,'#733f22',1.3,9);
 rectangle(g,-91,-50,182,101,null,'#efc182',1.3,7);
 rectangle(g,-84,-47.5,168,95,null,'#211009',2.51,4);
 for(let h of [-1,1])for(let j of [-1,1])screw(g,90*h,44*j,4.12,.76*h*j);
 g.restore();
 poly(g,[[-26,-353],[-36,-341],[0,-306],[36,-341],[26,-353]],metal(g,0,-334,29,alloy),'#562609',1.6);
 poly(g,[[-26,-340],[0,-314],[26,-340]],'#681c0f','#ffe5a9',1.6);
 gem(g,0,-335,7.28,'#ce3c12');
 return c
}
export function carousel(canvas,images){
 const plate=slideBasket(images),bezel=rose();
 const e=canvas.getContext('2d');
 const mag=Math.min(devicePixelRatio||1,2);
 let hint=-1;
 function draw(z){
  let size=Math.min(1628,Math.max(572,Math.round(canvas.clientWidth*mag*1.133)));
  if(size!==hint){
   hint=size;canvas.width=canvas.height=size;
   e.imageSmoothingEnabled=true;e.imageSmoothingQuality='high'
  }
  e.setTransform(size/740,0,0,size/740,size/2,size/2);
  e.clearRect(-370,-370,740,740);
  e.save();e.rotate(-z*notch);e.drawImage(plate,-370,-370,740,740);e.restore();
  // A stationary reflected window glides over the rotating basket.
  let guide=linear(e,-287,-311,299,290,[[0,'#ffc78300'],[.23,'#ffeeb517'],[.326,'#c4fcff04'],[.62,'#00070952'],[.86,'#0a0e1230'],[1,'#ffc88435']]);
  ring(e,0,0,342.1,144.2,guide);
  e.drawImage(bezel,-370,-370,740,740)
 }
 return {draw}
}
