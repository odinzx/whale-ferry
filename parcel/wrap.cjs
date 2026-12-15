const fs=require('node:fs'),z=require('node:zlib'),eb=require('esbuild'),path=require('node:path');
const folder='parcel/media';
const INLINE_MARK='%%SEVEN_SECONDS%%';
const sample={to:'睡醒的你',from:'Astra',line:'子夜只剩七秒。\n我把这七秒，\n过成了一座城。',score:[1,0,0,4,0,2,0,0,8,0,0,32,0,0,16,0]};
const get=k=>fs.readFileSync(k,'utf8');
const b64=p=>fs.readFileSync(p).toString('base64');
const file=k=>'data:image/webp;base64,'+b64(folder+'/'+k+'.webp');
async function materials(){
 const sharp=require('sharp');
 fs.mkdirSync(folder,{recursive:true});
 for(let [key,name,w,q] of [['Nautical','chart',1800,86],['Seal','dial',1118,89],['Reeds','stamp',1179,87]]){
  await sharp('forge/stage/'+key+'.png').resize({width:w}).webp({quality:q,effort:5}).toFile(folder+'/'+name+'.webp')
 }
 const input=fs.readFileSync('art/light.bin'),n=427901;
 const out=Buffer.alloc(2*n);
 for(let i=0;i<n;i++){
  let a=i*4;
  out[i*2]=Math.min(255,Math.round(input[a]/4)*4);
  let p=input[a+1],q=input[a+2],b=input[a+3];
  const heat=Math.max(-1,Math.min(.99,(Math.hypot(p,q)-b)/255));
  out[i*2+1]=128+Math.round(heat*31)*4
 }
 fs.writeFileSync(folder+'/light.z',z.deflateSync(out,{level:9}));
}
function js(bundle,debug=false){
 return eb.buildSync({entryPoints:[bundle],write:false,bundle:true,minify:!debug,platform:'browser',format:'iife',charset:'utf8',target:'es2021',define:{__DEBUG__:JSON.stringify(debug)},legalComments:'none'}).outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
}
function template(debug=false,probe=false){
 const paints={chart:file('chart'),dial:file('dial'),stamp:file('stamp')};
 const data={paints,ambient:b64(folder+'/light.z')};
 if(!probe){
  for(let n of ['statue','organ'])data[n]=file(n);
  data.worker=js('parcel/punch.mjs');
 }
 const html=probe?get('parcel/preview.html'):get('parcel/envelope.html');
 let source=html.replace('<!-- style -->',()=>probe?'':'<style>'+get('parcel/envelope.css')+'</style>');
 const favicon=get('app/index.html').match(/<link rel="icon"[^>]+>/)[0];
 source=source.replace('<!-- emblem -->',()=>favicon);
 const license=get('node_modules/three/LICENSE');
 const script=js(probe?'parcel/probe.mjs':'parcel/front.mjs',debug);
 return source.replace('<!-- insert -->',()=>'<script id="stamp" type="application/octet-stream">'+INLINE_MARK+'</script>\n<script id="paper" type="application/json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>\n<!-- Three.js\n'+license+'-->\n<script>'+script+'</script>');
}
function write(filename,html,params){
 const output=html.replace(INLINE_MARK,()=>Buffer.from(JSON.stringify(params)).toString('base64'));
 fs.mkdirSync(path.dirname(filename),{recursive:true});
 fs.writeFileSync(filename,output);console.log(filename,Math.round(Buffer.byteLength(output)/1024)+' KiB')
}
module.exports={materials,template,write,sample,INLINE_MARK};
if(require.main===module)(async()=>{
 let [file='output/box.html',kind='probe']=process.argv.slice(2);
 if(kind==='materials'||!fs.existsSync(folder+'/light.z'))await materials();
 if(kind!=='materials')write(file,template(kind!=='final',kind==='probe'),{note:sample,author:kind==='author',embedded:false})
})().catch(e=>{console.error(e);process.exit(1)})
