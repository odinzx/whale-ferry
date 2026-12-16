// Seven cuts under seven characters. A score change needs no new 3D render.
// Use only the original 24 fps film recovered by "npm run restore".
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createCanvas} from '@napi-rs/canvas';
import {notes,music,master,letters,offset,beat} from '../seven/score.mjs';
import {star} from '../app/instruments/brass.mjs';

const film='private/art-v1/Whale-Film.mp4';
const ff=process.env.FFMPEG || 'ffmpeg';
const song=notes(process.argv[2] || '让生命影响生命');
const words=letters(song.text);
if(words.length!==7 || words.some(w=>!w.trim()))throw Error('请给七个字，空格不占一拍。 / Use seven non-space characters.');
if(!fs.existsSync(film))throw Error('Run npm run restore -- /path/to/Whale-Ferry.html first.');
const digest=createHash('sha256').update(fs.readFileSync(film)).digest('hex');
if(digest!==JSON.parse(fs.readFileSync('share/assets.json'))['Whale-Film.mp4'])throw Error('Unexpected film edition');
const fps=24,frames=7*fps;
const cuts=words.map((_,i)=>Math.round((offset+2*i*beat)*fps));
const starts=[157,396,462,665,1300,1536,805];
const strip=createCanvas(1920,210),g=strip.getContext('2d');
const gold='#ecc483',cream='#fff0cb',dim='#a69273';
const cn='"Songti SC","STSong","Noto Serif CJK SC",SimSun,serif';
const latin='Baskerville,Georgia,"Times New Roman",serif';
function label(text,x,y,font,colour,align='center'){
  g.font=font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=colour;g.fillText(text,x,y);
}
function line(x,y,a,b,colour){
  g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=colour;g.lineWidth=1.6;g.stroke();
}
function plate(frame){
  g.fillStyle='#071d2a';g.fillRect(0,0,1920,210);
  line(0,0,1920,0,gold);
  for (const x of [501,1419]){
    line(x,38,x,82,'#b8a47899');line(x,128,x,172,'#b8a47899');star(g,x,105,11,gold);
  }
  label('给 世 界 七 秒',258,86,'600 39px '+cn,cream);
  label('S E V E N    S E C O N D S',258,137,'21px '+latin,gold);
  const stamp=frame>=fps*6.5?'00:00:00':'23:59:'+String(53+Math.floor(frame/fps));
  label(stamp,1661,88,'italic 49px '+latin,cream);
  label('W H A L E    F E R R Y     /     1 . 0',1661,139,'19px '+latin,gold);
  for(const [i,cut] of cuts.entries()){
    const x=960+(i-3)*114,dt=frame-cut,on=dt>=0;
    const flash=on?Math.exp(-dt/6):0;
    if (on) {
      g.save();g.shadowColor='#fbc06c';g.shadowBlur=flash*24;
      label(words[i],x,85-5*flash,'600 59px '+cn,flash>.23?'#fffade':cream);
      g.restore();
    }
    const y=159-2.85*(song.keys[i*2]-5);
    line(x-37,159,x+37,159,'#bea47444');
    if(on)star(g,x,y,9+7*flash,gold);
    else {g.beginPath();g.arc(x,159,4.2,0,Math.PI*2);g.strokeStyle=dim;g.stroke()}
  }
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'whale-trailer-'));
try{
  fs.mkdirSync('output',{recursive:true});
  fs.writeFileSync(path.join(dir,'score.wav'),Buffer.from(await master(music(song.keys)).arrayBuffer()));
  for(let f=0;f<frames;f++){
    plate(f);
    fs.writeFileSync(path.join(dir,String(f).padStart(3,'0')+'.png'),strip.toBuffer('image/png'));
  }
  const selects=starts.map((n,i)=>{
    const length=(cuts[i+1]??frames)-(i?cuts[i]:0);
    return '[s'+i+']trim=start_frame='+n+':end_frame='+(n+length)+',setpts=PTS-STARTPTS[p'+i+']';
  });
  const filter=['[0:v]split=7'+starts.map((_,i)=>'[s'+i+']').join(''),...selects,
    starts.map((_,i)=>'[p'+i+']').join('')+'concat=n=7:v=1:a=0,scale=1920:870:flags=lanczos,setsar=1,format=yuv420p[picture]',
    '[1:v]format=yuv420p[letters]','[picture][letters]vstack=inputs=2:shortest=1[v]'].join(';');
  const out='output/Seven-Seconds.mp4';
  execFileSync(ff,['-hide_banner','-loglevel','error','-nostdin','-y','-i',film,'-framerate','24','-i',path.join(dir,'%03d.png'),
    '-i',path.join(dir,'score.wav'),'-filter_complex',filter,'-map','[v]','-map','2:a','-map_metadata','-1',
    '-t','7','-c:v','libx264','-crf','16','-preset','medium','-r','24','-pix_fmt','yuv420p',
    '-c:a','aac','-b:a','224k','-movflags','+faststart',out],{stdio:'inherit'});
  console.log(out,fs.statSync(out).size,'bytes. Music and typography follow seven graphemes.');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
