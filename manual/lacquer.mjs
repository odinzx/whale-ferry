/* A tiny GIF89a printing press for the handwriting studio. One palette for
 * the entire animation. Encode only new ink; retained pixels are transparent.
 * This keeps the paper grain fixed from frame to frame and the file small.
 */
function gamut(rgba){
 const marks=32768,key=(r,g,b)=>(r>>3)*1024+(g>>3)*32+(b>>3);
 const bins=Array(marks);
 for(let j=0;j<rgba.length;j+=4){
  let r=rgba[j],g=rgba[j+1],b=rgba[j+2],i=key(r,g,b);
  if(!bins[i])bins[i]=[0,0,0,0];
  let c=bins[i];c[0]+=r;c[1]+=g;c[2]+=b;c[3]++
 }
 let pts=bins.filter(Boolean);
 for(let p of pts){
  for(let k=0;k<3;k++)p[k]/=p[3];
  p[3]=Math.pow(p[3],.62)
 }
 function packet(data){
  const low=[255,255,255],high=[0,0,0],rgb=[0,0,0];let sum=0;
  for(let p of data){
   sum+=p[3];
   for(let k=0;k<3;k++){rgb[k]+=p[k]*p[3];low[k]=Math.min(low[k],p[k]);high[k]=Math.max(high[k],p[k])}
  }
  let q=-1,c=0;
  for(let k=0;k<3;k++){
   rgb[k]=Math.round(rgb[k]/sum);
   let s=(high[k]-low[k])*(k===1?1.18:k===0?1:.83);
   if(s>q){q=s;c=k}
  }
  return {data,sum,c,rgb,mass:data.length>1?q*q*Math.sqrt(sum):0}
 }
 let boxes=[packet(pts)];
 while(boxes.length<255){
  let at=0;
  for(let j=1;j<boxes.length;j++)if(boxes[j].mass>boxes[at].mass)at=j;
  const {data,c,mass,sum}=boxes[at];if(!mass)break;
  data.sort((a,b)=>a[c]-b[c]);
  let n=1,t=data[0][3];
  while(t<.5*sum&&n<data.length-1)t+=data[n++][3];
  boxes[at]=packet(data.slice(0,n));boxes.push(packet(data.slice(n)))
 }
 let palette=new Uint8Array(3*256);
 for(let j=0;j<boxes.length;j++)palette.set(boxes[j].rgb,3*j+3);
 let map=new Uint8Array(marks);
 for(let j=0;j<marks;j++){
  const cell=bins[j];
  let r=cell?cell[0]:(j>>10)*8+4,g=cell?cell[1]:((j>>5)&31)*8+4,b=cell?cell[2]:(j&31)*8+4,choice=1,error=Infinity;
  for(let q=3;q<=boxes.length*3;q+=3){
   const x=palette[q]-r,y=palette[q+1]-g,z=palette[q+2]-b;
   const diff=3*x*x+4*y*y+2*z*z;
   if(diff<error){error=diff;choice=q/3}
  }
  map[j]=choice
 }
 return {palette,map}
}
export function writer(w,h,reference){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w*h>2000000||w*h*4!==reference.length)throw Error('Bad raster');
 const {map,palette}=gamut(reference),parts=[];
 let canvas=new Uint8Array(w*h),rect=new Uint8Array(w*h),delta=new Uint8Array(w*h);
 const lexicon=new Uint32Array(4096*256);
 let header=null,serial=0;
 const byte=(...a)=>parts.push(Uint8Array.from(a));
 const le=n=>[n&255,n>>8&255];
 const text=s=>parts.push(new TextEncoder().encode(s));
 text('GIF89a');byte(...le(w),...le(h),247,0,0);parts.push(palette);
 byte(33,255,11);text('NETSCAPE2.0');byte(3,1,0,0,0);
 function stream(a,size){
  let packed=new Uint8Array(size*2+32);
  let out=0,bits=0,v=0,d=9,next=258;
  const code=n=>{
   v|=n<<bits;bits+=d;
   while(bits>=8){packed[out++]=v&255;v>>>=8;bits-=8}
  };
  const reset=()=>{
   code(256);d=9;next=258;
   if(++serial>1048500){lexicon.fill(0);serial=1}
  };
  reset();let prefix=a[0];
  for(let k=1;k<size;k++){
   const ch=a[k],slot=prefix*256+ch,q=lexicon[slot];
   if((q>>>12)===serial){prefix=q&4095;continue}
   code(prefix);
   // Decoder creates its first association after reading its second code.
   if(next===(1<<d)&&d<12)d++;
   if(next<4096)lexicon[slot]=(serial<<12)|next++;
   else reset();
   prefix=ch
  }
  code(prefix);
  if(next===(1<<d)&&d<12)d++;
  code(257);
  if(bits)packed[out++]=v&255;
  const blocks=new Uint8Array(2+out+Math.ceil(out/255));
  let i=0;blocks[i++]=8;
  for(let k=0;k<out;k+=255){
   let n=Math.min(255,out-k);blocks[i++]=n;blocks.set(packed.subarray(k,k+n),i);i+=n;
  }
  parts.push(blocks)
 }
 let total=0;
 function push(data,delay){
  if(data.length!==w*h*4||!Number.isInteger(delay)||delay<2)throw Error('Bad exposure');
  let xmin=w,ymin=h,xmax=-1,ymax=-1;
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
   const i=k*4,r=data[i],g=data[i+1],b=data[i+2];
   const c=map[(r>>3)*1024+(g>>3)*32+(b>>3)];
   if(canvas[k]===c){delta[k]=0;continue}
   canvas[k]=delta[k]=c;
   if(x<xmin)xmin=x;if(x>xmax)xmax=x;
   if(y<ymin)ymin=y;if(y>ymax)ymax=y
  }
  total+=delay;
  if(xmax===-1&&header){
   const t=(header[4]|header[5]<<8)+delay;
   header[4]=t&255;header[5]=t>>>8;return
  }
  let cols=xmax+1-xmin,rows=ymax+1-ymin;
  for(let j=0;j<rows;j++)rect.set(delta.subarray((ymin+j)*w+xmin,(ymin+j)*w+xmax+1),j*cols);
  header=Uint8Array.of(33,249,4,5,...le(delay),0,0);
  parts.push(header);
  byte(44,...le(xmin),...le(ymin),...le(cols),...le(rows),0);
  stream(rect,cols*rows)
 }
 return {push,blob:()=>new Blob([...parts,Uint8Array.of(59)],{type:'image/gif'}),get seconds(){return total*.01}}
}
