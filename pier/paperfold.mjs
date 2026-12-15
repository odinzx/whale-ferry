/* Millimetres on an A4 page, nominal ink geometry.
 * Ring centres in three pairs enclose two independently registered fields.
 * The middle pair gives both orientation and a crease to fold at. */
export const page={w:210,h:297,rx:15.8,rows:[16,136,281],R:5.01,r:1.81,b:3.37};
export const top={x:15.5,y:29.4,w:179,h:179*1860/4000};
export const stave={x:33.5,y:166.3,dx:11,dy:7.36,r:2.313};
export const pins=page.rows.flatMap(y=>[page.rx,page.w-page.rx].map(x=>[x,y]));
export const keys=['B3','D4','E4','F♯4','A4','B4','D5','E5','F♯5','A5'];
export const slot=(i,j)=>[stave.x+stave.dx*i,stave.y+stave.dy*(9-j)];
export const zero=()=>new Array(14).fill(0);
export const call=d=>d.map(k=>1<<k);
export const answer=m=>m.map(v=>keys.map((_,i)=>i).filter(i=>v&1<<i));
export const validLine=m=>Array.isArray(m)&&m.length===14&&m.every(x=>Number.isInteger(x)&&x>=0&&x<1024);
export const strokes=m=>answer(m).reduce((n,a)=>n+a.length,0);
export const repeat=m=>m.map(v=>Math.min(1,v));
export const replyBox={x:19.55,y:151,w:170.9,h:90.3};

// The first line borrows the six original characters. After one silent
// column comes the answer. The last E rings on three reeds, E4, B4, E5.
export const words=Array.from('惊艳我一下？ 给你，第一束光');
export const example=words.map((w,i)=>w===' '?0:(1<<((w.codePointAt(0)%9)+1))|(i===13?(1<<5)|(1<<7):0));
export const isVerse=m=>m.length===14&&m.every((k,i)=>k===example[i]);
