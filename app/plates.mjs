import {Drive} from './drive.mjs';
// A second arrangement of the real meshes. The rail bed and locomotive
// leave together. All positions, normals and AO come from the live scene.
import * as T from 'three';
function reframe(mesh,start,end,removeStart,removeEnd){
 const g=mesh.geometry,split=new T.BufferGeometry();
 for(const [k,a] of Object.entries(g.attributes))split.setAttribute(k,a);
 if(removeEnd>removeStart){
  const f=g.getIndex().array,r=new f.constructor(end-start-(removeEnd-removeStart));
  r.set(f.subarray(start,removeStart));r.set(f.subarray(removeEnd,end),removeStart-start);
  split.setIndex(new T.BufferAttribute(r,1))
 }else{
  split.setIndex(g.getIndex());split.setDrawRange(start,end-start)
 }
 const m=new T.Mesh(split,mesh.material);m.frustumCulled=false;
 return m;
}
export class Disassembly{
 constructor(ferry,node,mats){
  this.mats=mats;
  this.frame=ferry;this.on=false;
  this.live=[];this.intact=[];this.stats=[0,0,0,0,0];
  this.saddle=new T.Group();this.roofs=new T.Group();
  this.saddle.name='permanent way';this.roofs.name='workshop';
  for(const mesh of ferry.children.slice()){
   if(!mesh.isMesh)continue;
   this.intact.push(mesh);
   const key=mesh.userData.key,g=mesh.geometry;
   const [v,n]=node.saddle?.get(key)??[0,0],n2=g.index.count;
   const skip=key==='iron'&&node.stayStart>n;
   if(n>0)this.saddle.add(reframe(mesh,0,n));
   if(n2>n)this.roofs.add(reframe(mesh,n,n2,skip?node.stayStart:0,skip?node.stayEnd:0));
   this.stats[2]+=(n2-n-(skip?(node.stayEnd-node.stayStart):0))/3;
   this.stats[3]+=n/3;
  }
  this.cap(this.roofs,4.37,1.879,2.089,.137);
  this.cap(this.saddle,3.47,1.496,1.205,.091);
  for(const p of ferry.children){
   if(p.isMesh)continue;
   const key=p.name==='zenith'?1:/^(cetacean|flipper )/.test(p.name)?4:/^tram /.test(p.name)?3:2;
   const floating=p.name==='zenith'||key===4;
   this.live.push({obj:p,key,base:p.position.y,floating});
   p.traverse(q=>{if(q.isMesh)this.stats[key]+=(q.geometry.index?.count??q.geometry.getAttribute('position').count)/3});
  }
  this.stats[0]=this.stats.reduce((x,y)=>x+y,0);
  for(const [group,key] of [[this.saddle,3],[this.roofs,2]]){
   group.visible=false;ferry.add(group);this.live.push({obj:group,key,base:0,floating:true,extra:true})
  }
 }
 cap(holder,w,d,y,h){
  const m=new T.MeshBasicMaterial({color:0x826343});
  const g=new T.CylinderGeometry(1,.997,h,88);
  const mesh=new T.Mesh(g,m);mesh.scale.set(w,1,d);mesh.position.set(-.19,y,.0);holder.add(mesh)
 }
 apply(state){
  const e=state.plate;
  if(!e&&!this.on)return;
  if(this.on!==!!e){
   this.on=!!e;
   for(const m of this.intact)m.visible=!this.on;
  }
  if(e){
   if(!this.drive){
    this.deck=new T.Group();this.saddle.add(this.deck);
    this.drive=new Drive(this.deck,this.mats)
   }
   this.deck.visible=e.index===3||e.split>.167;
   if(this.deck.visible)this.drive.tick(state.distance);
   const s=1-e.split;
   this.frame.position.y*=s;
   this.frame.rotation.x*=s;this.frame.rotation.y*=s;this.frame.rotation.z*=s;
   this.frame.updateMatrix();
  }
  for(const {obj,key,base,floating,extra} of this.live){
   obj.visible=e?(!e.index||e.index===key):!extra;
   if(floating)obj.position.y=base;
   if(e&&e.offsets[key])obj.position.y+=e.offsets[key];
   obj.updateMatrix();
  }
 }
}
export const etching=`
 uniform sampler2D pressSheet;
 uniform float uPlate;
 float shadeAt(vec2 uv){
  vec4 v=texture2D(source,uv);return dot(v.rgb,vec3(.238,.668,.094))+(1.-v.a);
 }
 float strokeAt(float d,float a){
  float aa=max(.082,fwidth(d)*.373);
  return (1.-smoothstep(a-aa,a+aa,abs(fract(d)-.5)))*clamp(a*34.,.0,1.);
 }
 vec3 letterpress(vec2 q){
  vec4 v=texture2D(source,q);
  vec2 tx=1./uSize;
  float u=max(.7,min(uSize.x,uSize.y)/905.);
  float a=v.a;
  float soft=textureLod(source,q+vec2(-.0089,.0181)*tx*min(uSize.x,uSize.y),max(.1,log2(u*15.))).a;
  float smallShadow=textureLod(source,q+vec2(-.0013,.0054)*tx*min(uSize.x,uSize.y),max(.1,log2(u*5.17))).a;
  vec3 paper=texture2D(pressSheet,q).rgb;
  vec2 xy=q*uSize;
  float grain=fract(52.982*fract(dot(floor(xy),vec2(.06711056,.00583715))))-.5;
  float rough=fract(37.71*fract(dot(floor(xy*.43),vec2(.311,.837))))-.5;
  float tooth=grain*.041+rough*.014;
  paper+=tooth;
  float brushed=smoothstep(1.,2.,uPlate);
  float shadow=(.119*soft+.087*smallShadow)*(.37+.74*brushed);
  if(a<.001)return paper*(1.-shadow);
  vec2 cell=tx*max(.927,u*.938);
  float p0=shadeAt(q+vec2(cell.x,0.)),p1=shadeAt(q-vec2(cell.x,0.));
  float p2=shadeAt(q+vec2(0.,cell.y)),p3=shadeAt(q-vec2(0.,cell.y));
  vec2 gr=vec2(p0-p1,p2-p3);
  float edge=smoothstep(.054,.44,length(gr));
  vec3 c=sqrt(max(vec3(0.),v.rgb/max(.067,a)));
  float lum=dot(c,vec3(.271,.636,.093));
  float warm=smoothstep(-.014,.207,c.r-c.b);
  vec3 color=clamp(c,0.,1.);
  vec3 printed=mix(vec3(.064,.186,.229),vec3(.232,.119,.047),warm);
  float fill=smoothstep(.041,.893,lum);
  // Two screens, with different pitch and direction. Incision width comes
  // from surface brightness, dark edges from the relief in the depth pass.
  vec2 mm=xy/u;float wave=.157*sin(mm.x*.038+mm.y*.018)+.137*sin(mm.x*.02-mm.y*.071);
  float steer=clamp(dot(gr,vec2(.726,-.385)),-.19,.19);
  float p=dot(mm,vec2(.781,-.623))*.369+wave+.28*steer;
  float alt=dot(mm,vec2(.488,.869))*.314-wave;
  float h0=strokeAt(p,max(0.,.446-.727*fill));
  float h1=strokeAt(alt,max(0.,.287-.89*fill));
  float depth=texture2D(depthImage,q).x;
  float nd=texture2D(depthImage,q+vec2(cell.x,cell.y)).x;
  float contour=smoothstep(.000039,.000141,abs(depth-nd));
  float bite=max(max(.751*h0,.627*h1),max(.779*edge,.654*contour));
  vec3 stain=paper*mix(vec3(.283,.479,.533),vec3(1.),fill);
  stain=mix(stain,paper*mix(vec3(.633,.297,.124),vec3(1.),fill),warm);
  stain=mix(stain,paper,.277+.263*fill);
  vec3 ink=mix(stain,printed,clamp(bite*.962+.073*(1.-fill)-tooth,0.,1.));
  vec3 hand=mix(vec3(lum),color,1.137)*vec3(1.07,1.014,.956)*1.057+.022;
  hand=mix(hand,printed,(edge+.58*contour)*.209);
  hand=mix(hand,ink,.117)+tooth*.526;
  vec3 outColor=mix(ink,hand,brushed);
  return mix(paper*(1.-shadow),outColor,clamp(a*1.21,0.,1.));
 }
`;

// A print is reframed from the actual drawn triangles, including the bent
// flippers. A loose box around the neutral whale would crop a raised tail.
export function printCamera(th,cam,s){
 th.observe(cam);th.ship.update(s);
 const c=th.camera,m=new T.Matrix4(),p=new T.Vector3(),view=c.projectionMatrix.clone().multiply(c.matrixWorldInverse);
 let left=1,right=-1,bottom=1,top=-1;
 function measure(o){
  if(!o.isMesh)return;
  const geo=o.geometry,atts=geo.getAttribute('position'),idx=geo.index;
  const a=geo.drawRange.start,b=Math.min(a+geo.drawRange.count,idx?idx.count:atts.count);
  const projected=idx?new Uint8Array(atts.count):null;
  m.multiplyMatrices(view,o.matrixWorld);
  for(let j=a;j<b;j++){
   const k=idx?idx.getX(j):j;
   if(projected){if(projected[k])continue;projected[k]=1}
   o.getVertexPosition(k,p);p.applyMatrix4(m);
   if(p.x<left)left=p.x;if(p.x>right)right=p.x;
   if(p.y<bottom)bottom=p.y;if(p.y>top)top=p.y;
  }
 }
 th.ship.ferry.traverseVisible(measure);
 if(left>=right||top<=bottom)return cam;
 const n=s.plate.index;
 // Printable rectangle excludes legends, running title, footer and press marks.
 const L=n?.337:.292,R=n?.938:.786,U=.114,B=.876;
 let scale=Math.min((R-L)*2/(right-left),(B-U)*2/(top-bottom),n?1.26:1.168);
 const cx=(left+right)*.25-(cam.offsetX??0),cy=-(bottom+top)*.25-(cam.offsetY??0);
 return {...cam,lens:cam.lens*scale,offsetX:(L+R-1)*.5-cx*scale,offsetY:(U+B-1)*.5-cy*scale}
}

// Only run the exact triangle test on a click. A drag may start anywhere.
export function pickLeaf(th,x,y){
 if(th.ship.state?.plate?.index!==0)return 0;
 const r=th.raycaster;
 r.setFromCamera({x:x/th.w*2-1,y:1-y/th.h*2},th.camera);
 let hit=0,d=Infinity;
 for(const {obj,key} of th.ship.dissection.live){
  if(!obj.visible)continue;
  const list=[];
  obj.traverseVisible(m=>{if(m.isMesh)m.raycast(r,list)});
  for(const t of list)if(t.distance<d&&t.distance>=th.camera.near){d=t.distance;hit=key}
 }
 return hit
}
