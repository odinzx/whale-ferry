import fs from 'node:fs';
import {nodeMatrix} from '../engine/rig.mjs';
export function writeProof(take,track,key,ticket=false){
 const no=take.frame,file=take.room?'studio':'film';
 const model=JSON.parse(fs.readFileSync('film/'+file+'.json'));
 const bin=fs.readFileSync('film/'+file+'.bin'),all=[];
 const array=([o,length],type=Float32Array)=>new type(bin.buffer,bin.byteOffset+o,length);
 const [x0,y0,z0,fx,fy,fz,rx,ry,rz,ux,uy,uz]=track.slice(12,24);
 const fd=fs.openSync(key+'.dat','w');
 const write=a=>fs.writeSync(fd,Buffer.from(a.buffer,a.byteOffset,a.byteLength));
 const counts={frame:no,name:take.name,lens:track[9]*36,parts:0,faces:0,v:0};
 write(new Float32Array([track[9]]));
 for(let part of model.parts){
  let [pos,rot,scl,weights]=take.poses[part.index];
  let m=nodeMatrix({pos,rot,scl});
  if(part.parent>=0)m.premultiply(all[part.parent]);
  all.push(m);
  const t=m.elements;
  for(const batch of part.batches){
   let id=batch.material;
   if(ticket&&part.motion==='shoal')continue;
   if(id==='crystal')continue;
   let p=array(batch.p),idx=array(batch.f,Uint32Array),c=array(batch.c),ds=batch.delta.map(a=>array(a)),n=p.length/3;
   const v=new Float32Array(n*4);
   for(let i=0;i<n;i++){
    const j=i*3,h=i*4;
    let x=p[j],y=p[j+1],z=p[j+2];
    for(let w=0;w<ds.length;w++){
     x+=weights[w]*ds[w][j];y+=weights[w]*ds[w][j+1];z+=weights[w]*ds[w][j+2];
    }
    let a=t[0]*x+t[4]*y+t[8]*z+t[12]-x0;
    let b=t[1]*x+t[5]*y+t[9]*z+t[13]-y0;
    let d=t[2]*x+t[6]*y+t[10]*z+t[14]-z0;
    v[h]=rx*a+ry*b+rz*d;v[h+1]=-ux*a-uy*b-uz*d;v[h+2]=fx*a+fy*b+fz*d;
    v[h+3]=c[j]*.2126+c[j+1]*.7152+c[j+2]*.0722;
   }
   const tone=['gold','rim','horn','candle','wick','flame','star','stamp','leaf'].includes(id)?1:id==='skin'?2:0;
   const material=ticket?
     ['candle','wick','flame','star','tide','glaze'].includes(id)?3:
     ['tile','silk','leaf'].includes(id)?4:['onyx','ink'].includes(id)?5:id==='gold'||id==='rim'||id==='horn'?1:id==='skin'?2:0
    :tone;
   write(new Uint32Array([n,idx.length,material,part.index]));write(v);write(idx);
   counts.faces+=idx.length/3;counts.v+=n
  }
  if(part.batches.length)counts.parts++
 }
 fs.closeSync(fd);
 fs.writeFileSync(key+'.json',JSON.stringify(counts));
 return counts;
}
