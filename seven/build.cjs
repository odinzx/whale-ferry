'use strict';
const fs=require('node:fs'), path=require('node:path'), es=require('esbuild');
const {notice}=require('../open/notice.cjs');
const read=file=>fs.readFileSync(file,'utf8');
const inline=(file,type)=>'data:image/'+type+';base64,'+fs.readFileSync(file).toString('base64');
function build(){
  const bundle=es.buildSync({
    entryPoints:['seven/main.mjs'], write:false, platform:'browser', bundle:true,
    format:'iife', minify:true, charset:'utf8', target:'es2021', legalComments:'none',
    metafile:true
  });
  if(Object.keys(bundle.metafile.inputs).some(n=>n.includes('node_modules')))throw Error('Seven Seconds should have no runtime packages');
  const code=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
  const style=es.transformSync(read('seven/post.css'),{loader:'css',minify:true,charset:'utf8',target:['safari16','chrome104','firefox108']}).code;
  const favicon=read('app/index.html').match(/<link rel="icon"[^>]+>/)[0];
  const html=read('seven/index.html')
    .replace('<!-- style -->',()=>'<style>'+style+'</style>')
    .replace('<!-- icon -->',()=>favicon)
    .replace('<!-- notice -->',()=>notice)
    .replace('%%SEA%%',()=>inline('seven/sea.webp','webp'))
    .replace('%%SEAL%%',()=>inline('art/red.png','png'))
    .replaceAll('%%GRAIN%%',()=>inline('seven/grain.png','png'))
    .replace('<!-- play -->',()=>'<script>'+code+'</script>');
  if(html.includes('%%') || Buffer.byteLength(html)>780000)throw Error('Check the placeholders and the page size');
  return html;
}
function save(file){
  const html=build();
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,html);
  console.log(file,Buffer.byteLength(html),'bytes');
}
module.exports={build,save};
if(require.main===module)save(process.argv[2]||'output/Seven.html');
