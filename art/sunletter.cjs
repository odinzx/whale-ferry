const {glyph}=require('./brush.cjs'),{createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp');
const c=createCanvas(798,644),g=c.getContext('2d');glyph(g,'早',48,46,564,546,-.046,'#fff',1.195,-.064);
for(let j=0;j<12;j++){let a=Math.PI*j/6;g.beginPath();g.moveTo(666+65*Math.cos(a),469+65*Math.sin(a));g.lineTo(666+83*Math.cos(a),469+83*Math.sin(a));g.lineWidth=6;g.strokeStyle='#fff';g.stroke()}
g.beginPath();g.arc(666,469,41,0,Math.PI*2);g.fillStyle='#fff';g.fill();
(async()=>{
await sharp(c.toBuffer('image/png')).webp({quality:78}).toFile('art/sunletter.webp');
await sharp('art/card1.png').webp({quality:77}).toFile('art/end.webp');
})()
