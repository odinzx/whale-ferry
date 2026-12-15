import {school} from './shoal.mjs';
import {desk} from './desk.mjs';
import {harbour} from './harbour.mjs';
import {Bench,Part} from './loom.mjs';
import {sculptWhale,sculptCalf} from './whale.mjs';
export function build(detail=1,what='all'){
 const b=new Bench(new Part('wharf'),detail);
 b.child('ferry',[0,0,0],[0,0,0],'swim',{},()=>{
  sculptWhale(b);
  if(what!=='whale')harbour(b);
 });
 if(what!=='whale'&&what!=='city')sculptCalf(b);
 if(what==='studio'||what==='dome')desk(b);
 if(what==='film')school(b);
 return b.root.seal();
}
