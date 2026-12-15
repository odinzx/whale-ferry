/* Bind an offline edition. Type has no network fonts. All the photography,
 * tickets and sound reels live inside the file, fetched lazily by tag. */
const fs=require('fs'),path=require('path'),eb=require('esbuild'),crypto=require('node:crypto');
const [name='output/Atlas.html',mode='proof']=process.argv.slice(2);
const final=mode==='press',sourceDir=process.argv[4]||'.',root=path.join(sourceDir,'manual/artwork')+path.sep;
const get=k=>fs.readFileSync(k,'utf8'),json=k=>JSON.parse(get(root+k+'.json'));
const meta=json('frames'),book=json('index');
if(final&&meta.draft)throw Error('A proof cannot be bound');
const content={edition:1,proof:!!meta.draft,frames:meta.log,waves:json('waves'),leader:json('leader'),glide:json('glide'),book};
const bytes=[];
const ids=new Set();
function image(id,file,type=null){
 if(ids.has(id))throw Error(id);
 ids.add(id);
 const data=fs.readFileSync(file);
 if(id==='filmstrip'&&crypto.createHash('sha256').update(data).digest('hex')!==book.hash)throw Error('Unexpected edition');
 const ext=path.extname(file).slice(1);
 type=type||({mp3:'audio/mpeg',pdf:'application/pdf',jpg:'image/jpeg',webp:'image/webp',png:'image/png'}[ext]);
 if(!type)throw Error('Unknown medium '+file);
 bytes.push('<script id="asset-'+id+'" type="application/octet-stream" data-kind="'+type+'">'+data.toString('base64')+'</script>');
}
for(let id of ['emblem','chop'])image(id,root+id+'.png');
image('filmstrip',path.join(sourceDir,'output/pdf/Whale-Flipbook.pdf'));
image('arrival',root+'arrival.png');
for(let k of ['wash','yesterday'])image(k,root+k+'.webp');
for(let {serial:k} of meta.log)for(let tag of ['thumb','frame','plan','cast'])image(tag+k,root+tag+k+'.webp');
for(let v=0;v<6;v++)image('bus'+v,root+'bus'+v+'.mp3');
for(let src of ['bridge','post','high','iris'])for(let j=0;j<4;j++){
 const key=src+'-'+j,path=root+key+'.webp';
 if(final||fs.existsSync(path))image(key,path);
 else image(key,root+'bridge-'+j+'.webp');
}
const bundle=eb.buildSync({entryPoints:['manual/main.mjs'],platform:'browser',target:'es2021',bundle:true,charset:'utf8',define:{__DEBUG__:'false',__TRIAL__:String(!final)},format:'iife',minify:final,write:false,legalComments:'none'});
const js=bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const paper='data:image/jpeg;base64,'+fs.readFileSync(root+'pulp.jpg').toString('base64');
const license=get('node_modules/three/LICENSE');
const css=['leaves','photograph','turns','night','melody','concert','brush','current','rostrum'].map(t=>get('manual/'+t+'.css')).join('\n').replaceAll('%%PULP%%',paper);
const jacket='data:image/webp;base64,'+fs.readFileSync('pier/media/binding.webp').toString('base64');
const roll=require('../app/vault.cjs').pack();
for(let key of ['jove','ether','cassini'])delete roll.textures[key];
const view=JSON.stringify({textures:roll.textures,cast:roll.cast,ambient:roll.ambient});
const leaf=get('manual/index.html').replace('%%BINDING%%',jacket).replace('<!-- stock -->',()=>'<style>'+css+'</style>')
 .replace('<!-- signatures -->',()=>'<script type="application/json" id="camera-stock">'+view+'</script><script type="application/json" id="colophon">'+JSON.stringify(content).replaceAll('<','\\u003c')+'</script>\n'+bytes.join('\n')+'\n<!-- Three.js\n'+license+'-->\n<script>'+js+'</script>');
fs.mkdirSync(path.dirname(name),{recursive:true});
fs.writeFileSync(name,leaf);
console.log(mode,name,Math.round(Buffer.byteLength(leaf)/1024)+' KiB',ids.size+' assets')
