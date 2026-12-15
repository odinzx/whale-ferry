/* A miniature hand-cranked film camera. The nodal point is (0,0,0).
 * A production camera looks down -Z with Y up. Dimensions are illustrative. */
import * as T from 'three';
import {Bench,PI,TAU,sin,cos,graphic,V} from '../engine/loom.mjs';
const bronze=0xca7133,glint=0xfee1a1,ink=0x14232a,leather=0x173b3c,crimson=0xc03a23;
const cX=[0,0,-PI/2],cZ=[PI/2,0,0];
function brass(b,p,size,r,col=bronze){b.box('gold',col,p,size,r)}
function rim(b,p,radius,width,direction=cZ,col=glint){b.torus('gold',col,p,radius,width,direction===cX?[0,PI/2,0]:[0,0,0],36,6)}
function axle(b,p,q,r,col=bronze,s=r){b.rod('gold',col,p,q,r,32,s)}
function shell(){
 const b=new Bench;
 b.box('oak',leather,[0,0,.822],[.591,.778,.922]);
 for(let z of [.361,1.282]){
  brass(b,[0,0,z],[.633,.795,.041],undefined,bronze);
  for(let i of [-1,1])brass(b,[0,.373*i,z],[.645,.031,.064],undefined,glint)
 }
 for(let x of [-.308,.308]){
  b.box('oak',ink,[x,0,.817],[.019,.696,.868]);
  for(let y of [-.37,.37])brass(b,[x,y,.817],[.036,.036,.94],undefined,glint);
  for(let z of [.421,1.215])brass(b,[x,0,z],[.035,.732,.017]);
  for(let y of [-.302,.302])for(let z of [.482,1.146])
   b.orb('gold',glint,[x*1.033,y,z],[.026,.026,.026],10);
  for(let k=0;k<7;k++)brass(b,[x*1.046,-.232,.539+k*.092],[.024,.025,.059]);
  rim(b,[x*1.045,.037,.819],.174,.016,cX);
  rim(b,[x*1.045,.037,.819],.123,.007,cX);
  axle(b,[x,.037,.819],[x*1.113,.037,.819],.076,bronze,.041);
  for(let j=0;j<6;j++){
   let an=j*PI/3;
   brass(b,[x*1.058,.037+.102*cos(an),.819+.102*sin(an)],[.025,.073,.016],[an,0,0],glint)
  }
 }
 axle(b,[0,0,.351],[0,0,.222],.244,ink);
 axle(b,[0,0,.224],[0,0,.095],.173,bronze,.246);
 axle(b,[0,0,.093],[0,0,.013],.246,ink);
 for(let [z,r] of [[.323,.242],[.26,.242],[.221,.222],[.174,.204],[.103,.248],[.063,.243],[.017,.251]])rim(b,[0,0,z],r,.015);
 b.orb('crystal',0x31acd7,[0,0,.038],[.216,.216,.056],28);
 b.orb('flame',0x83f2fa,[-.065,.088,-.012],[.035,.035,.011]);
 b.orb('flame',0xff5729,[.219,.245,.325],[.051,.051,.055]);
 for(let i=0;i<11;i++)brass(b,[0,.409,.529+i*.062],[.46,.016,.027]);
 b.box('oak',ink,[0,-.435,.821],[.491,.102,.647]);
 brass(b,[0,-.493,.814],[.397,.027,.676],undefined,glint);
 b.orb('gold',bronze,[0,-.551,.815],[.158,.099,.158],20);
 axle(b,[0,.064,1.267],[0,.064,1.5],.116,ink,.083);
 axle(b,[0,.064,1.497],[0,.064,1.563],.083,bronze,.111);
 for(let i of [-1,1])axle(b,[.31*i,.348,.829],[.247*i,.689,1.199],.027);
 for(let z of [.46,1.201]){
  axle(b,[-.234,.698,z],[.234,.698,z],.351,ink);
  for(let i of [-1,1])rim(b,[i*.167,.698,z],.338,.014,cX,bronze)
 }
 return b.root.seal()
}
function reel(){
 const b=new Bench;
 for(let s of [-1,1]){
  const x=.228*s;
  b.band('gold',bronze,[x,0,0],.291,.346,.044,cX,52);
  rim(b,[x*1.087,0,0],.344,.014,cX);
  rim(b,[x*1.097,0,0],.287,.01,cX);
  axle(b,[x*.963,0,0],[x*1.166,0,0],.113,bronze);
  rim(b,[x*1.171,0,0],.089,.013,cX);
  axle(b,[x*1.123,0,0],[x*1.24,0,0],.05,glint,.026);
  for(let i=0;i<6;i++){
   const a=i*TAU/6;
   brass(b,[x,.201*cos(a),.201*sin(a)],[.038,.216,.078],[a,0,0]);
   b.orb('gold',glint,[x*1.081,.228*cos(a),.228*sin(a)],[.011,.018,.018],8);
  }
 }
 return b.root.seal()
}
export function cameraBox(){
 const materials={
  gold:new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xe6ae66,shininess:28}),
  oak:new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x224649,shininess:42}),
  crystal:new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xeeffff,shininess:72,emissive:0x13496a}),
  flame:new T.MeshBasicMaterial({vertexColors:true})
 };
 function render(part){
  const o=new T.Group;
  for(let [key,mesh] of part.data)o.add(new T.Mesh(graphic(mesh),materials[key]));
  return o
 }
 const o=render(shell()),r=render(reel()),t=r.clone();
 r.position.set(0,.698,.46);t.position.set(0,.698,1.201);o.add(r,t);
 o.spin=(frame)=>{r.rotation.x=frame*-.084;t.rotation.x=frame*-.083+.792};
 return o
}
