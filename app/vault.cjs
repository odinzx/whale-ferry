const fs=require('fs'),zlib=require('zlib'),esbuild=require('esbuild'),path=require('path');
const bytes=(file)=>fs.readFileSync(file).toString('base64');
function file(type,f){return 'data:'+type+';base64,'+bytes(f)}
function pack(over={}){
 let textures={};for(let k of ['night','day','moon','card0','card1','dial','chart','deskAO'])textures[k]=file('image/webp','art/'+k+'.webp');
 for(let i of ['jove','ether','cassini'])textures[i]=i==='cassini'?file('image/png','art/cassini.png'):file('image/webp','art/'+i+'.webp');
 textures.paper=file('image/webp','art/virgin.webp');
 textures.ink=file('image/png','art/timing.png');
 textures.card1=file('image/webp','art/end.webp');
 return {textures,tips:JSON.parse(fs.readFileSync('art/tips.json','utf8')),sunletter:file('image/webp','art/sunletter.webp'),over:file('image/webp','art/over.webp'),cast:zlib.deflateSync(fs.readFileSync('art/cast.bin'),{level:9}).toString('base64'),ambient:zlib.deflateSync(fs.readFileSync('art/light.bin'),{level:9}).toString('base64'),name:file('image/webp','art/name.webp'),seal:file('image/png','art/red.png'),...over};
}
function page({src='app/test.mjs',target='output/stage.html',minify=false,template='app/test.html',extras={},finish=null,prod=false,debug=!prod,open=false}={}){
 const data=JSON.stringify(pack(extras)).replaceAll('<','\\u003c');
 const bundle=esbuild.buildSync({entryPoints:[src],bundle:true,format:'iife',platform:'browser',target:'es2021',minify,write:false,legalComments:'none',define:{__DEBUG__:String(debug),__OPEN__:String(open)},charset:'utf8'});
 const js=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 const license=fs.readFileSync('node_modules/three/LICENSE','utf8');
 let html=fs.readFileSync(template,'utf8')
  .replace('<!-- style -->',()=>prod?'<style>'+fs.readFileSync('app/folio.css','utf8')+fs.readFileSync('app/atlas.css','utf8')+fs.readFileSync('app/orbit.css','utf8')+fs.readFileSync('app/projector.css','utf8')+'</style>':'')
 ;
 if(finish)html=finish(html);
 html=html.replace('<!-- workshop -->',()=>'<script type="application/json" id="cargo">'+data+'</script>\n<!-- Three.js\n'+license+'-->\n<script>'+js+'</script>');
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);
 console.log(target,Math.round(Buffer.byteLength(html)/1024)+' KiB');
}
module.exports={page,pack,file,bytes};
if(require.main===module)page();
