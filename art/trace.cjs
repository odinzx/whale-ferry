const fs=require('fs'),{letters,inkline,glyph}=require('./brush.cjs'),{stamp}=require('./paper.cjs');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const c=createCanvas(1300,2490),g=c.getContext('2d'),{cos,sin,max,min,hypot,floor}=Math;
const lerp=(a,b,t)=>a+(b-a)*t;
function stroke(a,b,c,d,t){return b+(c-a)*.5*t+(a-2.5*b+2*c-.5*d)*t*t+(-.5*a+1.5*b-1.5*c+.5*d)*t*t*t}
function write(char,x,y,w,h,a,skew,initial,span){
 g.save();g.translate(x+w/2,y+h/2);g.rotate(a);g.scale(w/1000,h/1000);g.transform(1,0,skew,1,-500,-500);
 let travel=0,pts=[],dist=[];
 let last=null;
 for(const S of letters[char]){
  if(last)travel+=hypot(S[0][0]-last[0],S[0][1]-last[1])*.24;
  for(let i=0;i<S.length-1;i++){
   for(let n=0;n<86;n++){
    let pt=S[i].map((b,k)=>stroke(S[max(i-1,0)][k],b,S[i+1][k],S[min(i+2,S.length-1)][k],n/86));
    if(last&&n+i>0)travel+=hypot(pt[0]-last[0],pt[1]-last[1]);
    pts.push(pt);dist.push(travel);last=pt;
   }
  }
  travel+=153;
 }
 g.globalCompositeOperation='darken';
 for(let i=0;i<pts.length;i++){
  const q=floor(initial+span*dist[i]/travel);
  g.fillStyle='rgb('+q+','+q+','+q+')';
  g.beginPath();g.arc(pts[i][0],pts[i][1],8+pts[i][2]*.83,0,Math.PI*2);g.fill();
 }
 g.restore();
}
g.fillStyle='white';g.fillRect(0,0,c.width,c.height);
write('鲸',85,31,1140,1112,-.047,-.063,3,118);write('渡',65,1227,1153,1184,.013,-.046,131,118);
fs.writeFileSync('art/trace.png',c.toBuffer('image/png'))
const seal=createCanvas(432,502),z=seal.getContext('2d');
stamp(z,216,251,2.018,'#cf3a1f',true);
let seed=778;
z.globalCompositeOperation='destination-out';
function gen(){return (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32}
for(let i=0;i<3172;i++){z.globalAlpha=gen()*.6;z.fillRect(gen()*432,gen()*502,gen()*4.15+1,gen()*3.65+.5)}
fs.writeFileSync('art/red.png',seal.toBuffer('image/png'));
