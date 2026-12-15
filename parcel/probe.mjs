import {makeTexture} from './stock.mjs';
import {Partition} from './miniature.mjs';
const stamp=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(document.getElementById('stamp').textContent),c=>c.charCodeAt(0))));
let cargo=JSON.parse(document.getElementById('paper').textContent);
const film=new Partition(document.getElementById('test'),cargo,makeTexture());
const shots={
 front:{yaw:-.488,tilt:.282,aim:[-.413,7.732,0],r:51,span:23.44,ap:529},
 cover:{yaw:-.598,tilt:.279,aim:[-.413,7.732,0],r:51,span:24.041,ap:713,X:.154},
 sign:{yaw:-.154,tilt:.125,aim:[-.393,1.118,6.324],r:13.4,span:4.74,ap:331},
 close:{yaw:-.771,tilt:.013,aim:[-.981,11.934,.217],r:21.56,span:9.39,ap:319},
 back:{yaw:-2.544,tilt:.416,aim:[-.437,7.223,0],r:44,span:24.3},
 organ:{yaw:-2.837,tilt:.481,aim:[.154,2.894,-3.685],r:14.3,span:6.285,ap:221},
 bottom:{yaw:0,tilt:-Math.PI*.5+.0001,aim:[0,.29,0],r:33.617,span:15.894,ap:211},
 high:{yaw:-.488,tilt:.917,aim:[-.413,3.693,0],r:47.77,span:25.636},
 moon:{yaw:-.273,tilt:-.04,aim:[0,13.965,-.416],r:13.886,span:6.61,ap:418},
 nose:{yaw:-.919,tilt:.03,aim:[-5.265,8.441,1.817],r:13.241,span:5.31,ap:149}
};
function show(id,phase=.027,w=1510,h=873,dpr=1){
 const cam=typeof id==='string'?shots[id]:id;
 if(film.w!==w||film.h!==h)film.resize(w,h,dpr);
 film.draw(cam,{phase,now:phase*24,flip:id==='bottom'?1:0,awake:id==='cover'?0:1});
}
window.debug={film,show,shots,stamp};
window.pending=film.load().then(()=>{
 film.set(stamp.note);
 show('cover');
 document.body.setAttribute('data-loaded','')
});
