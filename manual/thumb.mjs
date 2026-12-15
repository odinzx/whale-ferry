// The printed cards form a small cantilever. A thumb loads the fore-edge,
// releases a leaf and lets its neighbour ring. Tangents are integrated in
// the XZ plane so the paper remains the same length even as it bends.
const {sin,cos,abs,PI,sqrt,max,min,round,exp}=Math;
function wood(g,x,y,w,h,colour){
 g.fillStyle=colour;g.fillRect(x,y,w,h)
}
function paper(g,x,y,w,h,colour='#ebe0c8',line='#a98954'){
 wood(g,x,y,w,h,colour);
 g.lineWidth=.84;g.strokeStyle=line;g.strokeRect(x,y,w,h)
}
function bracket(g){
 // Curved stamped steel with two thin brass wire handles.
 g.save();g.translate(3,319);
 const shape=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 const wash=(a,b,stops)=>{let l=g.createLinearGradient(a,0,b,0);for(let [k,c] of stops)l.addColorStop(k,c);return l};
 g.shadowBlur=15;g.shadowOffsetY=8;g.shadowOffsetX=7;g.shadowColor='#1615045c';
 g.fillStyle='#142e2e';shape(-21,-107,65,211,6);g.fill();
 g.shadowBlur=0;g.shadowColor='transparent';
 let metal=wash(-19,46,[[0,'#101819'],[.124,'#346260'],[.158,'#73928a'],[.194,'#173536'],[.633,'#134040'],[.93,'#143734'],[1,'#295954']]);
 g.fillStyle=metal;shape(-19,-107,65,211,7);g.fill();
 for(let sign of [-1,1]){
  g.save();g.translate(0,sign*101);
  let y=sign<0?0:-6;
  g.fillStyle='#0d2827';shape(29,y-3,23,13,4);g.fill();g.restore();
 }
 const wire=()=>{
  g.beginPath();g.moveTo(38,-103);g.lineTo(20,-103);g.bezierCurveTo(7,-103,5,-83,-18,-69);
  g.lineTo(-61,-47);g.bezierCurveTo(-85,-32,-85,31,-61,47);
  g.lineTo(-18,69);g.bezierCurveTo(5,83,7,101,20,101);g.lineTo(38,101)
 };
 g.lineJoin='round';g.lineCap='round';
 g.shadowColor='#2c1d0c60';g.shadowBlur=5;g.shadowOffsetX=3;g.shadowOffsetY=4;
 g.lineWidth=10;g.strokeStyle='#69391d';wire();g.stroke();g.shadowColor='transparent';
 g.lineWidth=7;g.strokeStyle=wash(-76,40,[[0,'#fee2ae'],[.145,'#b17c43'],[.47,'#e8c286'],[.76,'#9f6231'],[1,'#d0a772']]);wire();g.stroke();
 g.translate(0,-1.75);g.lineWidth=1.64;g.strokeStyle='#fff0cbd3';wire();g.stroke();g.restore()
}
function deflect(g,im,distance,force){
 const n=72,flex=638,start=1260-flex,ds=flex/n;
 let x=start,z=0;
 g.drawImage(im,0,0,start+1,640,0,0,start+1,640);
 const tilt=.266,angle=Math.atan(tilt);
 for(let k=0;k<n;k++){
  let u=(k+.5)/n,theta=force*u*(2-u);
  theta*=.36+.64*u;
  let y=-z*tilt,s=start+ds*k;
  let X=x+ds*cos(theta),Z=z+ds*sin(theta);
  let ax=(X-x)/ds,ay=-tilt*(Z-z)/ds;
  let shine=.14*(cos(theta+angle)-cos(angle))+.077*sin(2.65*theta);
  g.save();g.transform(ax,ay,0,1,x,y);
  g.drawImage(im,s,0,ds+.83,640,0,0,ds+.83,640);
  if(abs(shine)>.002){
   g.fillStyle=shine<0?'rgba(28,18,9,'+abs(shine)+')':'rgba(255,249,231,'+shine+')';g.fillRect(0,0,ds+.61,640)
  }
  g.restore();x=X;z=Z
 }
 return x;
}
export function displayCard(canvas,images,page,energy=0,bounce=0){
 const g=canvas.getContext('2d');
 const scale=canvas.width/1510;
 g.save();g.scale(scale,scale);g.clearRect(0,0,1510,812);
 g.translate(154,68);
 g.transform(1,-.01,.014,1,0,8);
 const n=24-page,deep=n*1.03;
 g.save();g.shadowColor='#39270e5c';g.shadowBlur=32*scale;g.shadowOffsetX=7*scale;g.shadowOffsetY=19*scale;
 wood(g,0,22,1260,640,'#9a7946');g.restore();
 for(let i=23;i>page;i--){
  const x=(i-page)*.37+(sin(i*17)+cos(i*7.3534))*1.26;
  const y=24-(24-i)*1.073;
  paper(g,x,y,1260,640,i%3?'#e7d9bb':'#ffefcb','#af9568');
 }
 g.save();g.translate(0,24-deep);
 if(page<23&&images[page+1]){
  g.drawImage(images[page+1],.54,.78,1260,640);
  if(energy>0){
   let shade=g.createLinearGradient(942,0,1260,0);
   shade.addColorStop(0,'#10090077');shade.addColorStop(.77,'#2c190851');shade.addColorStop(1,'#31160016');
   wood(g,934,0,327,642,shade)
  }
 }
 const side=images[page];
 if(side){
  let force=max(-.105,min(.85,energy*.76+bounce));
  if(abs(force)<.008)g.drawImage(side,0,0,1260,640);
  else deflect(g,side,page,force)
 }
 let bevel=g.createLinearGradient(0,0,138,0);
 bevel.addColorStop(0,'#281d1526');bevel.addColorStop(.5,'#37240211');bevel.addColorStop(1,'#55300000');wood(g,0,0,145,640,bevel);
 g.restore();bracket(g);g.restore()
}

