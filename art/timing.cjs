const fs=require('node:fs'),sharp=require('sharp');
const path=fs.readFileSync('art/dawn-tip.txt','utf8').trim().split('\n').map(l=>l.split(' ').map(Number));
const b=fs.readFileSync('art/dawn-time.f32'),w=696,h=665;
const px=new Uint8Array(w*h*3);
for(let i=0;i<w*h;i++){
 let d=b.readFloatLE(i*8),t=b.readFloatLE(i*8+4)-89.25;
 px[3*i]=Math.round(Math.max(0,Math.min(255,t*64)));px[3*i+1]=Math.round(Math.max(0,Math.min(1,(17-d)/8))*255)
}
const tips=[];
for(let i=0;i<153;i++){
 const t=89.25+i/40;let j=path.findIndex(a=>a[0]>=t),q=path[j],p=path[j-1];
 tips.push(j>0&&q[4]===p[4]?[Math.round(q[1]*2),Math.round(q[2]*2),Math.round(q[3]*3),q[4]]:null);
}
fs.writeFileSync('art/tips.json',JSON.stringify(tips));
sharp(px,{raw:{width:w,height:h,channels:3}}).png({compressionLevel:9}).toFile('art/timing.png').then(x=>console.log(x.size,'B',tips.filter(Boolean).length,'tips'));

