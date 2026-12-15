// A seamless light stock. Low contrast to let the presswork do the talking.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('node:fs'),sharp=require('sharp');
const {whaleSeal,stamp}=require('../art/paper.cjs');
let seed=17172;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function colour(p){return 'rgba(97,61,14,'+p+')'}
const root='manual/artwork/';
fs.mkdirSync(root,{recursive:true});
let c=createCanvas(452,452),g=c.getContext('2d');
let b=g.createImageData(452,452),p=b.data;
for(let i=0;i<p.length;i+=4){
 const v=round((rnd()+rnd()+rnd()+rnd()-2)*12.7);
 p[i]=p[i+1]=p[i+2]=132+v;p[i+3]=255;
 function round(n){return Math.round(n)}
}
g.putImageData(b,0,0);
for(let i=0;i<962;i++){
 let x=rnd()*452,y=rnd()*452,z=rnd()**4*11;
 g.strokeStyle=i%3===0?'rgba(255,255,255,.44)':colour(rnd()*.35);
 g.lineWidth=.2+rnd()*.91;
 g.beginPath();g.moveTo(x,y);
 g.quadraticCurveTo(x+z*.53,y+rnd()*1.4,x+z,y+z*(rnd()-.5)*.357);
 g.stroke()
}
sharp(c.toBuffer('image/png')).jpeg({quality:89}).toFile(root+'pulp.jpg');
c=createCanvas(740,436);g=c.getContext('2d');
g.save();g.fillStyle='#b4492a';g.beginPath();g.arc(327,169,121,0,Math.PI*2);g.fill();
g.beginPath();g.moveTo(48,209);g.lineTo(618,209);g.strokeStyle='#f5eedb';g.lineWidth=14;g.stroke();
whaleSeal(g,346,250,1.934,'#124444');g.restore();
g.beginPath();g.strokeStyle='#134d49';g.lineWidth=9;g.moveTo(294,353);g.lineTo(508,353);g.moveTo(532,355);g.lineTo(592,355);g.moveTo(344,379);g.lineTo(477,379);g.stroke();
fs.writeFileSync(root+'emblem.png',c.toBuffer('image/png'));
c=createCanvas(193,232);g=c.getContext('2d');stamp(g,97,113,.945,'#aa4529',true);
fs.writeFileSync(root+'chop.png',c.toBuffer('image/png'));
