/* Mechanics only, independent of the projection or input method.
 * Compass: north, east, south, west. Rotation is clockwise, in quarter turns.
 */
export const mod=(v,n)=>((v%n)+n)%n;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
export const lift=(x)=>{let t=clamp(x)-1;return 1+2.179*t*t*t+1.179*t*t};
const cells=16;
export const direction=(a,b)=>a===16?3:b===17?1:a===17?1:b===16?3:({1:1,'-1':3,4:2,'-4':0}[b-a]);
export const step=(i,k)=>{
 if(k===0)return i<4?-1:i-4;
 if(k===2)return i>=12?-1:i+4;
 if(k===1)return i%4===3?(i===3?17:-1):i+1;
 return i%4===0?(i===12?16:-1):i-1;
};
export const sides=(turn,corner)=>{
 const a=mod(Math.round(turn),4);return [a,(a+(corner?1:2))%4];
};
export const slot=(a,b)=>mod(b-a,4)===1?a:mod(b-a,4)===3?b:mod(a,2);
export const stationRoute=[12,13,9,8,4,0,1,5,6,10,14,15,11,7,3];
export function makeTrack(path=stationRoute,stamps=[4,14],mistakes=[0,-1,0,0,1,1,-1,0,-1,0,1,0,0,0,2,1]){
 const route=[16,...path,17],tiles=[];
 if(path[0]!==12||path.at(-1)!==3||new Set(path).size!==path.length)throw Error('invalid route');
 for(let i=0;i<cells;i++){
  let j=route.indexOf(i),idle=j<0;
  let enter=idle?0:direction(i,route[j-1]),exit=idle?1:direction(i,route[j+1]);
  if(!idle&&(step(i,enter)!==route[j-1]||step(i,exit)!==route[j+1]))throw Error('disjoint track '+i);
  let bend=mod(enter-exit,2)===1,correct=slot(enter,exit);
  tiles.push({id:i,bend,correct,enter,exit,idle,mail:stamps.includes(i),initial:mod(correct+mistakes[i],bend?4:2)});
 }
 return {tiles,path,stamps};
}
export function follow(board,turns){
 let walk=[],entry=3,cell=12,arrived=false,seen=0;
 for(let i=0;i<cells;i++){
  const item=board.tiles[cell];if(!item||item.idle||walk.some(w=>w.id===cell))break;
  let pair=sides(turns[cell],item.bend);
  if(!pair.includes(entry))break;
  const out=pair[0]===entry?pair[1]:pair[0];
  walk.push({id:cell,in:entry,out,mail:item.mail});
  if(item.mail)seen++;
  const dest=step(cell,out);
  if(dest===17){cell=17;arrived=true;break}
  if(dest<0||dest>=cells){cell=-1;break}
  cell=dest;entry=(out+2)%4;
 }
 return {walk,lit:walk.map(q=>q.id),seen,arrived,solved:arrived&&seen===board.stamps.length,next:cell};
}
export function railHint(board,turns){
 for(const id of board.path){
  const tile=board.tiles[id];
  const n=tile.bend?4:2,k=mod(tile.correct-turns[id],n);
  if(k)return {id,delta:k===3?-1:k};
 }
 return null;
}
export function enumerate(board){
 let solutions=[],C=[];
 const rec=(i,entry,mask,letters)=>{
  if(i===17){if(letters===board.stamps.length)solutions.push([...C]);return}
  if(i<0||i>=16||(mask>>i)&1)return;
  const item=board.tiles[i];if(item.idle)return;
  for(let a of item.bend?[1,3]:[2]){
   let out=(entry+a)%4,dest=step(i,out);
   C.push(i);rec(dest,(out+2)%4,mask|(1<<i),letters+Number(item.mail));C.pop();
  }
 };
 rec(12,3,0,0);return solutions;
}
export function extraTracks(){
 const choices=[];
 function rec(cell,ids){
  if(cell===3){
   if(ids.length<11)return;
   const mail=[ids[3],ids.at(-4)];
   let flips=Array.from({length:16},(_,j)=>Math.round(1.29*Math.sin(j*4.182+ids.length*2.41+ids[2])));
   flips[12]=0;
   const board=makeTrack(ids,mail,flips);
   if(enumerate(board).length===1&&!follow(board,board.tiles.map(t=>t.initial)).solved)choices.push(board);
   return;
  }
  for(let k=0;k<4;k++){
   const dest=step(cell,k);if(dest<0||dest>=16||ids.includes(dest))continue;
   rec(dest,[...ids,dest]);
  }
 }
 rec(12,[12]);return choices;
}
export const song=[0,2,1,3,5,4],pitches=[64,71,74,76,78,81],legend='ASDJKL';
export const syllables=['惊','我','艳','一','？','下'];
export const tones=['月','舟','云','灯','花','星'];
export const chimeColors=['#90d8e3','#ffc787','#add9c2','#ff8d69','#dab5ee','#ffda73'];
export const clockInitial=[2,6,1],gearing=[[1,-1,0],[0,1,-1],[0,0,1]],twelve=12;
export const rotate=(position,ring,delta)=>position.map((p,i)=>mod(p+gearing[ring][i]*delta,twelve));
export const straight=position=>position.every(x=>mod(x,twelve)===0);
export function dialHint(position){
 for(let i=0;i<3;i++){
  let q=mod(position[i],twelve);
  if(q)return {id:i,delta:q<=6?-q:twelve-q};
 }
 return null;
}
export function dialSteps(position){
 let arr=[],hint;
 while((hint=dialHint(position))&&arr.length<3){
  arr.push(hint);position=rotate(position,hint.id,hint.delta);
 }
 return arr;
}
function chartCell(id){
 if(id===16)return [-1,3];if(id===17)return [4,0];return [id%4,Math.floor(id/4)];
}
export function railPath(walk){
 // Swept centerline in units of tile spacings. Runs through the midpoint of each adjoining edge.
 const points=[[-.96,3]],pickup=[];let dist=0;
 function push(x,y){
  let p=points.at(-1);dist+=Math.hypot(x-p[0],y-p[1]);points.push([x,y,dist]);
 }
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
 points[0].push(0);
 for(let q of walk){
  const [x,y]=chartCell(q.id),[x0,y0]=dirs[q.in],[x1,y1]=dirs[q.out];
  for(let i=0;i<=24;i++){
   let u=i/24;
   if(q.in%2===q.out%2)push(x+x0*(.5-u),y+y0*(.5-u));
   else{
    let a=Math.PI*u/2;
    push(x+.5*(x0+x1)-.5*(x1*Math.cos(a)+x0*Math.sin(a)),y+.5*(y0+y1)-.5*(y1*Math.cos(a)+y0*Math.sin(a)));
   }
   if(i===12&&q.mail)pickup.push({id:q.id,dist});
  }
 }
 if(walk.at(-1)?.id===3&&walk.at(-1).out===1)push(3.96,0);
 function point(d){
  d=clamp(d,0,dist);
  let lo=0,hi=points.length-1;
  while(lo+1<hi){let m=(lo+hi)>>1;if(points[m][2]<=d)lo=m;else hi=m}
  let a=points[lo],b=points[hi],t=(d-a[2])/Math.max(.00001,b[2]-a[2]);
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 }
 return {point,dist,pickup,pose(d){let [x,y]=point(d),a=point(d-.036),b=point(d+.036);return {x,y,angle:Math.atan2(b[1]-a[1],b[0]-a[0])}}};
}
