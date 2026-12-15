import fs from 'node:fs';
import {Bench,Part,PI,TAU,abs,sin,cos,cl,mix,sm,lerp,V,toV,O,dye,curve,rnd,tint,BRASS,LIGHT,paints} from '../engine/loom.mjs';
import {skiff} from './skiff.mjs';
import {kite} from '../engine/shoal.mjs';
import {nodeMatrix} from '../engine/rig.mjs';
import {filmState} from '../film/director.mjs';
import {posePack} from '../film/poses.mjs';
const root='tide/models/';
fs.mkdirSync(root,{recursive:true});
function write(key,model){
 let stats=model.stats(),p=model;
 const out=fs.openSync(root+key+'.bin','w');
 let total=0;const raw=q=>{let n=[total,q.length];let b=Buffer.from(q.buffer,q.byteOffset,q.byteLength);total+=b.length;fs.writeSync(out,b);return n};
 const batches=[];
 for(let [material,g] of p.data)batches.push({material,p:raw(g.p),c:raw(g.c),f:raw(Uint32Array.from(g.f)),delta:[]});
 const {name,pos,rot,scl,lights,tags}=model;
 fs.closeSync(out);fs.writeFileSync(root+key+'.json',JSON.stringify({paints,parts:[{index:0,parent:-1,name,pos,rot,scl,motion:'',params:{},bend:null,lights,tags,batches}]}));
 console.log(key,stats)
}
function migration(){
 let b=new Bench(new Part('koi'),1.6);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  const theta=.051+1.084*(i/4)+.14*cos(j*13);
  const p=[(i-1.5)*3,(1.5-j)*3,0];
  b.local(p,[j*.712-.965,theta-.18,.014*cos(i+j)],()=>{
   kite(b,i+j);
   for(let sign of [-1,1])b.orb('onyx',0x151925,[-.521,.081,.196*sign],[.044,.048,.026],15)
  })
 }
 return b.root.seal()
}
write('boat',skiff());write('pond',migration());
const parts=JSON.parse(fs.readFileSync('film/film.json','utf8')).parts;
function bearing(i,t,angle,tilt,roll,aim,f,time){
 const state=filmState(t);state.fish=-22;state.sun=.478;
 if(time!==undefined)state.time=time;
 // The print camera stages a separate still. Hold the calf below the
 // outstretched fin, independent of any retiming of the moving shot.
 if(i===3)Object.assign(state,{
  calfX:-1.1108467816418217,calfZ:.04651660637292144,calfLift:-.3390422062599885
 });
 const pose=posePack(parts,state);
 const babe=pose[parts.findIndex(o=>o.motion==='calf')];
 babe[0][1]-=i===2?.774:1.127;
 babe[0][0]+=[.863,.414,.817,.691][i]??.51;
 babe[1][2]+=[.058,-.012,.131,.064][i]??0;
 const cam=V(-sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)).multiplyScalar(37.69).add(toV(aim));
 const mat=[],tags={};
 for(let [i,p] of parts.entries()){
  let [pos,rot,scl]=pose[i],m=nodeMatrix({pos,rot,scl});
  if(p.parent>=0)m.premultiply(mat[p.parent]);
  mat.push(m);
  for(const [k,xyz] of Object.entries(p.tags))tags[k]=toV(xyz).applyMatrix4(m).toArray()
 }
 const q={t,state,pose,p:cam.toArray(),a:aim,f,roll,tags};
 fs.writeFileSync(root+'whale'+i+'.json',JSON.stringify(q));
}
bearing(0,59.375,.544,-.111,-.091,[.562,1.08,.06],63.447);
bearing(1,59.582,.421,.013,-.09,[.831,1.053,.062],60.911);
bearing(2,58.412,.727,-.098,.083,[.84,1.124,.06],66.451,51.551);
bearing(3,58.693,.67,-.041,-.143,[.462,1.065,.063],67.361,52.567);
