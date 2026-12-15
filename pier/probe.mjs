import {Observatory} from './observatory.mjs';
const display=document.querySelector('#sky');
const data=JSON.parse(document.querySelector('#cargo').textContent);
const p=new Observatory(display,data);
window.sail=p;
window.prepared=p.prepare().then(()=>true);
