const {createCanvas}=require('@napi-rs/canvas'),{text,whaleSeal}=require('../art/paper.cjs'),{glyph}=require('../art/brush.cjs'),fs=require('fs');
const dir='manual/interim',ink='#123c40',red='#ac3823',gold='#996432';
function label(name,render){
 const s=createCanvas(3780,180),g=s.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,3780,180);
 render(g);
 fs.writeFileSync(dir+'/'+name+'.png',s.toBuffer('image/png'))
}
const title='bold 96px "Songti SC","STSong",serif',body='500 58px "PingFang SC","Heiti SC",sans-serif',book='500 60px "Songti SC","STSong",serif';
label('band',g=>{
 whaleSeal(g,91,89,.523,ink);
 text(g,'鲸渡',246,88,title,ink,'left',11);
 text(g,'／',511,93,book,gold,'left',1);
 text(g,'口袋手翻书',628,92,'bold 79px "Songti SC",serif',ink,'left',10);
 text(g,'夜航邮局',1534,92,book,red,'left',14);
 text(g,'Nº 063',1881,94,'italic 63px Georgia',red,'left',2);
 text(g,'A4   单面  ·  100% 原大',3706,92,body,ink,'right',5);
});
label('footer',g=>{
 let at=0;
 for(const [n,msg,x] of [['1','沿四周裁切标记，裁成 24 张。',13],['2','按编号叠齐右边，01 在最上。',1300],['3','夹住左侧，拇指从右下角松开。',2562]]){
  g.beginPath();g.fillStyle=red;g.arc(x+48,93,43,0,Math.PI*2);g.fill();
  text(g,n,x+48,92,'bold 54px Times New Roman', '#fff','center');
  text(g,msg,x+139,91,body,ink,'left',3);
 }
});

