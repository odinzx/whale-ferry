import {currents} from '../engine/currents.mjs';
import {Disassembly} from './plates.mjs';
import * as T from 'three';
import {V,O,graphic,paints,PI,TAU,cl,sm,cos,sin,mod,mix,max,min,rnd} from '../engine/loom.mjs';
import {pose,weights,skinKeys} from '../engine/rig.mjs';
import {build} from '../engine/build.mjs';
import {schooling,kite} from '../engine/shoal.mjs';
import {Part,Bench} from '../engine/loom.mjs';
import {mechMaterial,U} from './spectral.mjs';
const attr=(arr,n)=>new T.BufferAttribute(arr,n);
export function mapSheet(g,key){
 const src=g.getAttribute('position').array;let lo=1e5,ro=-1e5,top=-1e5,btm=1e5;
 for(let i=0;i<src.length;i+=3){lo=min(lo,src[i]);ro=max(ro,src[i]);btm=min(btm,src[i+2]);top=max(top,src[i+2]);}
 const uv=new Float32Array(src.length/3*2);
 for(let i=0,j=0;i<src.length;i+=3,j+=2){uv[j]=(src[i]-lo)/(ro-lo);uv[j+1]=(top-src[i+2])/(top-btm)}
 // The pocket watch lies at an angle. Its crown, hands and Roman numerals
 // share local twelve o'clock. A bounding rectangle would rotate the dial.
 if(key==='dial'){
  const count=src.length/6;
  for(let k=0;k<count;k++){
   let phase=TAU*k/count;
   uv[2*k]=uv[2*k+1]=.5;
   uv[2*(k+count)]=.5+.5*cos(phase);
   uv[2*(k+count)+1]=.5-.5*sin(phase);
  }
 }
 g.setAttribute('uv',attr(uv,2));
}
export function flex(g,b,bend){
 const [base,...delta]=skinKeys(bend,b.p);
 const neutral=attr(base,3);
 g.setAttribute('position',neutral);g.computeVertexNormals();
 const norm=g.getAttribute('normal').array.slice();
 g.morphTargetsRelative=true;
 for(let d of delta){
  let temp=new Float32Array(base.length);
  for(let k=0;k<temp.length;k++)temp[k]=base[k]+d[k];
  g.setAttribute('position',attr(temp,3));g.computeVertexNormals();
  const normals=g.getAttribute('normal').array.slice();
  for(let k=0;k<normals.length;k++)normals[k]-=norm[k];
  (g.morphAttributes.position??=[]).push(attr(d,3));
  (g.morphAttributes.normal??=[]).push(attr(normals,3));
 }
 g.setAttribute('position',neutral);g.setAttribute('normal',attr(norm,3));
 g.computeBoundingSphere();g.boundingSphere.radius+=.131;
}
export async function loadTextures(dict){
 const src=Object.entries(dict),output={};
 const white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.needsUpdate=true;
 output.white=white;
 await Promise.all(src.map(async([key,url])=>{
  const im=new Image();
  im.src=url;
  await im.decode();
  const tex=new T.Texture(im);
  tex.name=key;tex.needsUpdate=true;tex.anisotropy=key==='night'||key==='day'?1:4;
  if(key==='night'||key==='day')tex.wrapS=T.RepeatWrapping;
  output[key]=tex;
 }));
 return output;
}
export async function decodeRad(raw){
 if(!raw)return null;
 let bin=atob(raw);const arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
 if(typeof DecompressionStream==='undefined')return null;
 const stream=new Blob([arr]).stream().pipeThrough(new DecompressionStream('deflate'));
 return new Uint8Array(await new Response(stream).arrayBuffer());
}
const copyTr=(obj,p)=>{
 obj.position.fromArray(p.pos);obj.rotation.set(...p.rot);obj.scale.fromArray(p.scl);obj.updateMatrix();
};
export class Ship{
 constructor(globals,textures,radiance,cast){
  const start=performance.now();
  this.globals=globals;this.textures=textures;this.mats={};this.tags={};this.spots={};
  this.groups=[];this.movers=[];this.named=new Map();this.meshes=[];this.time=0;
  let b=build(1,'studio'),cursor=0;
  this.channel=currents(b);this.stats=b.stats();if(radiance&&radiance.length!==this.stats.vert*4)throw Error('The city changed. Rebuild the lighting.');
  const material=k=>this.mats[k]??=mechMaterial(k,globals,textures);
  const spawn=(node,parent)=>{
   let group=new T.Group();if(parent)parent.add(group);
   group.name=node.name;copyTr(group,node);group.matrixAutoUpdate=false;
   this.named.set(node.name,group);
   const record={node,group,skin:[],live:!!(node.motion||node.bend),young:node.name==='yearling'||node.name==='young flipper'};
   this.groups.push(record);if(record.live)this.movers.push(record);
   for(const [key,val] of Object.entries(node.tags)){
    this.tags[key]={group,v:V(...val)};this.spots[key]=V();
   }
   for(const [key,batch] of node.data){
    const g=graphic(batch),mat=material(key),n=batch.n*4;
    if(radiance)g.setAttribute('radiosity',new T.BufferAttribute(radiance.subarray(cursor,cursor+n),4,true));if(cast)g.setAttribute('irradiance',new T.BufferAttribute(cast.subarray(cursor,cursor+n),4,true));cursor+=n;
    if(paints[key].map)mapSheet(g,key);
    if(node.bend)flex(g,batch,node.bend);
    const mesh=new T.Mesh(g,mat);mesh.name=node.name+' / '+key;
    mesh.matrixAutoUpdate=false;mesh.userData.unit=node.name;mesh.userData.key=key;
    if(node.bend)record.skin.push(mesh);
    if(key==='crystal')mesh.renderOrder=2;
    group.add(mesh);this.meshes.push(mesh);
   }
   node.data.clear();
   for(let child of node.children)spawn(child,group);
   return group;
  };
  this.root=spawn(b,null);
  this.ferry=this.named.get('ferry');this.cabinet=this.named.get('cabinet');
  this.young=this.named.get('little tide');
  this.dissection=new Disassembly(this.ferry,this.groups.find(v=>v.node.name==='ferry').node,this.mats);
  const tag=(name,id,xyz)=>{this.tags[name]={group:this.named.get(id),v:V(...xyz)};this.spots[name]=V()};
  tag('eye','cetacean',[-4.074,.2785,2.226]);tag('fluke','cetacean',[9.19,2.27,0]);
  tag('little','little tide',[-4.06,.183,2.117]);tag('eddy','little tide',[-5.39,1.346,0]);
  tag('mill','four winds',[0,0,.124]);tag('bell','ferry',[-4.305,3.746,.483]);
  tag('seal','sun seal',[0,.044,0]);tag('mail','mail',[0,.04,0]);
  tag('front','ferry',[-6.466,.893,1.12]);
  tag('town','ferry',[.1,3,1.17]);
  this.tags.track={group:this.dissection.saddle,v:V(3.826,1.713,1.141)};this.spots.track=V();
  this.mapSchool();
  this.stats.ms=performance.now()-start;
 }
 mapSchool(){
  const root=new T.Group();this.root.add(root);this.kites=[];this.flags=root;
  const r=rnd(653511),params=[];
  for(let i=0;i<45;i++)params.push({i,shift:r(),depth:r(),y:r.n(),rate:r(),lift:r(),phase:r()*TAU,mag:r()});
  for(let k=0;k<2;k++){
   const g=new Bench(new Part('origami'),1);kite(g,k);g.root.seal();
   const meshList=[],data=params.filter(p=>Number(p.i%3===1)===k);
   for(let [key,b] of g.root.data){
    const geo=graphic(b);
    const mat=this.mats[key]??=mechMaterial(key,this.globals,this.textures);
    const im=new T.InstancedMesh(geo,mat,data.length);im.count=0;im.frustumCulled=false;
    im.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(im);meshList.push(im);
   }
   this.kites.push({meshList,data});
  }
  this.dummy=new T.Object3D();
 }
 update(state){
  this.clearance=this.channel(state);
  if(this.clearance>0)state={...state,calfZ:(state.calfZ||0)+this.clearance};
  const {time,train,song,sun,room=0,sky=0,spread=0}=state,dummy=this.dummy;
  this.time=time;this.state=state;
  this.cabinet.visible=room>.001;
  this.ferry.visible=!(state.letterStage!=null&&room>.5);
  this.mats.letter.uniforms.uSheet.value=state.sheet??0;
  this.mats.letter.uniforms.uStroke.value=state.pen??9;
  this.mats.letter.uniforms.uPeriod.value=state.letterStage!=null?sm(2.64,2.98,state.letterStage):0;
  for(let it of this.movers){
   const {node,group,skin,young}=it;
   let v=pose(node,state);
   if(node.motion==='blink'&&state.blink){
    v=pose(node,{...state,lid:state.blink});
   }
   if(node.motion==='wind'&&state.wind)v.rot[2]+=state.wind;
   if(node.motion==='gimbal'&&state.gears){
    const idx=+node.name.at(-1)-1;
    v.rot[node.params.axis]+=state.gears[idx]||0;
   }
   if(node.motion==='seal'&&state.pen!=null)v.scl=v.scl.map(n=>n*max(.0001,sm(-.217,.063,state.pen)));
   copyTr(group,v);
   if(node.bend){
    const w=weights(node.bend,time*(young?1.187:1));
    for(let mesh of skin){
     let target=mesh.morphTargetInfluences;
     for(let k=0;k<4;k++)target[k]=w[k];
    }
   }
  }
  this.young.visible=!state.plate&&song>.013;
  this.dissection.apply(state);
  const fish=state.fish??-1;
  this.flags.visible=fish>=0&&fish<18;
  if(this.flags.visible){
   for(let {meshList,data} of this.kites){
    let j=0;
    for(const p of data){
     let tr=schooling(p,time,fish);
     if(tr.scl[0]<.005)continue;
     copyTr(dummy,tr);
     for(const mesh of meshList)mesh.setMatrixAt(j,dummy.matrix);
     j++;
    }
    for(let mesh of meshList){mesh.count=j;mesh.instanceMatrix.needsUpdate=true}
   }
  }
  this.root.updateMatrixWorld(true);
  for(let k in this.tags){const {group,v}=this.tags[k];this.spots[k].copy(v).applyMatrix4(group.matrixWorld)}
  let g=this.globals,p=this.spots;
  g.uJovian.value=state.orb?.wake??0;
  g.uLamps.value=state.plate?.lamps??1;g.uDay.value=sky;g.uTime.value=time;g.uSun.value=sun;g.uSong.value=song;g.uTrain.value=train;g.uRoom.value=room;
  g.uLive.value=state.energy??1;g.uPulse.value=state.pulse??0;
  g.uSolar.value.copy(p.solar);g.uSolar.value.z+=.345;
  g.uStation.value.copy(p.station);g.uStation.value.add(V(-.188,-.551,.426));
  g.uHead.value.copy(p.headlamp);g.uHorn.value.copy(p.horn);
 }
}
