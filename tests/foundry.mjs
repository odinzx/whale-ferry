// Independent one-off stock prints. Validate separately through USD.
import fs from 'node:fs';
import {wind,readStock} from '../forge/pocket.mjs';
import {standard} from '../forge/instrument.mjs';
import {deepStrictEqual} from 'node:assert';
const a=fs.readFileSync('forge/negative.bin'),photo=fs.readFileSync('forge/stock/Postmark.png');
const sleeve=readStock({textContent:a.toString('base64')});
deepStrictEqual(Buffer.from(sleeve),a);
const scores={mail:standard(),all:Array(16).fill(63),bare:Array(16).fill(0),fancy:[17,12,32,2,0,44,60,15,2,5,10,31,11,5,39,57]};
for(let [key,bars] of Object.entries(scores)){
 const now=performance.now(),model=await wind(sleeve,bars,photo);
 const p='proof/'+key;
 fs.writeFileSync(p+'.usdz',Buffer.from(await model.arrayBuffer()));
 fs.writeFileSync(p+'.json',JSON.stringify(bars));
 console.log(key,Math.round(performance.now()-now),model.size)
}

