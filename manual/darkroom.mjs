/* Four exposures are mixed in scene-linear light. The small CPU fallback
 * uses the very same inverse transfer, tone curve and control values. */
const vertex=`#version 300 es
precision highp float;
out vec2 tex;
void main(){
 vec2 xy=vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
 tex=vec2(xy.x,1.-xy.y);
 gl_Position=vec4(xy*2.-1.,0.,1.);
}`;
const film=`#version 300 es
precision highp float;
in vec2 tex;
out vec4 frag;
uniform sampler2D A;
uniform sampler2D B;
uniform sampler2D C;
uniform sampler2D D;
uniform vec4 gains;
vec3 scan(sampler2D im){
 return 8.*pow(texture(im,tex).rgb,vec3(1./.373));
}
void main(){
 vec3 q=gains.x*scan(A)+gains.y*scan(B)+gains.z*scan(C)+gains.w*scan(D);
 vec3 v=(q+vec3(.0026,.0056,.0093))*.859;
 vec3 rgb=clamp((v*(2.37*v+.065))/(v*(2.36*v+.689)+.186),0.,1.);
 float l=dot(rgb,vec3(.2126,.7152,.0722));
 vec3 pos=sqrt(max(vec3(0.),mix(vec3(l),rgb,1.008)))*.99+vec3(.014,.018,.022);
 vec2 b=fract(vec2(253.738,517.448)*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 pos+=.0061*(b.x+b.y-1.);
 frag=vec4(pos,1.);
}`;

class LightTable {
 constructor(canvas,gpu){
  const gl=this.gl=gpu;this.c=canvas;
  const program=gl.createProgram();this.program=program;
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,film]]){
   const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
   gl.attachShader(program,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  this.gain=gl.getUniformLocation(program,'gains');
  this.handles=['A','B','C','D'].map((name,i)=>{
   const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);
   gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.uniform1i(gl.getUniformLocation(program,name),i);
   return tex
  })
 }
 mount(images){
  const gl=this.gl;
  if(gl.isContextLost())throw Error('No GPU');
  for(let [i,img] of images.entries()){
   gl.activeTexture(gl.TEXTURE0+i);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
   gl.generateMipmap(gl.TEXTURE_2D)
  }
 }
 draw(values,w){
  const h=w*9/16;
  if(this.c.width!==w||this.c.height!==h){this.c.width=w;this.c.height=h}
  const gl=this.gl;gl.viewport(0,0,w,h);gl.uniform4fv(this.gain,values);gl.drawArrays(gl.TRIANGLES,0,3);
 }
 close(){
  for(let t of this.handles)this.gl.deleteTexture(t);
  this.gl.deleteProgram(this.program)
 }
}
const look=Float32Array.from({length:256},(_,i)=>8*Math.pow(i/255,1/.373));
const filmic=v=>Math.min(1,(v*(2.37*v+.065))/(v*(2.36*v+.689)+.186));
class Print {
 constructor(c){
  this.c=c;
  this.g=c.getContext('2d',{alpha:false,willReadFrequently:true});
 }
 mount(images){this.imgs=images;this.layers=null}
 draw(values,w){
  const c=this.c,g=this.g,h=w*9/16;
  if(!this.layers||c.width!==w||c.height!==h){
   c.width=w;c.height=h;this.layers=null;
   this.layers=this.imgs.map(im=>{g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data});
   this.output=g.createImageData(w,h)
  }
  let [A,B,C,D]=this.layers,[a,b,d,e]=values;
  let px=this.output.data,n=px.length;
  const point=i=>a*look[A[i]]+b*look[B[i]]+d*look[C[i]]+e*look[D[i]];
  for(let i=0;i<n;i+=4){
   let r=filmic(.859*(point(i)+.0026));
   let v=filmic(.859*(point(i+1)+.0056));
   let u=filmic(.859*(point(i+2)+.0093));
   let k=.008*(.2126*r+.7152*v+.0722*u);
   px[i]=252.45*Math.sqrt(Math.max(0,1.008*r-k))+3.57;
   px[i+1]=252.45*Math.sqrt(Math.max(0,1.008*v-k))+4.59;
   px[i+2]=252.45*Math.sqrt(Math.max(0,1.008*u-k))+5.61;
   px[i+3]=255
  }
  g.putImageData(this.output,0,0)
 }
 close(){this.imgs=null;this.layers=null;this.output=null}
}
export function station(canvas,cpu=false){
 const gl=!cpu&&canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
 if(!gl)return new Print(canvas);
 if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<2560)throw Error('Small screen');
 return new LightTable(canvas,gl);
}

