/* Rebuild the book directly from the print run that came with the source.
 * No browser, external packages, network connection or production negatives
 * needed. Never evaluate the book and never use a path supplied by the book. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');
const defaults=['../打开造鲸手册.html','../Whale-Book.html','../../Whale-Book.html'];
const src=process.argv.slice(2).find(s=>!s.startsWith('--'))||defaults.find(s=>fs.existsSync(s));
if(!src)throw Error('Specify the path to Whale-Book.html');
const replace=process.argv.includes('--replace'),root='manual/artwork/';
const book=fs.readFileSync(src,'utf8');
const data=JSON.parse(book.match(/<script type="application\/json" id="colophon">([^<]+)<\/script>/)[1]);
assert.equal(data.edition,1);assert.equal(data.frames.length,19);
assert.equal(data.book.sheets.length,24);assert.equal(data.waves.length,6);assert.equal(data.leader.length,6);
assert.equal(data.glide.length,6);
let generated=new Map(),raw=new Map();
function file(name,b){assert(!generated.has(name));generated.set(name,b)}
function json(k,v){file(root+k+'.json',Buffer.from(JSON.stringify(v)))}
json('frames',{track:'feature',draft:!!data.proof,log:data.frames});
json('waves',data.waves);json('leader',data.leader);json('glide',data.glide);json('index',data.book);
let pattern=/<script id="asset-([A-Za-z0-9-]+)" type="application\/octet-stream" data-kind="([a-z/]+)">([A-Za-z0-9+/=]+)<\/script>/g;
for(let [,id,type,b64] of book.matchAll(pattern)){
 assert(!raw.has(id));raw.set(id,{type,bytes:Buffer.from(b64,'base64')})
}
assert.equal(raw.size,104);
const pulp=book.match(/url\("data:image\/jpeg;base64,([a-zA-Z0-9+/=]+)"\)/);
assert(pulp);file(root+'pulp.jpg',Buffer.from(pulp[1],'base64'));
const asset=(id,ext)=>{
 const {type,bytes}=raw.get(id);
 assert.equal(type,({webp:'image/webp',png:'image/png',mp3:'audio/mpeg'})[ext]);
 file(root+id+'.'+ext,bytes)
};
for(let key of ['emblem','chop','arrival'])asset(key,'png');
for(let key of ['wash','yesterday'])asset(key,'webp');
for(let f of data.frames){
 assert.match(f.serial,/^[0-9]{4}$/);
 for(let tag of ['thumb','frame','plan','cast'])asset(tag+f.serial,'webp')
}
for(let v=0;v<6;v++)asset('bus'+v,'mp3');
for(let src of ['bridge','post','high','iris'])for(let j=0;j<4;j++)asset(src+'-'+j,'webp');
let pdf=raw.get('filmstrip').bytes;
assert.equal(crypto.createHash('sha256').update(pdf).digest('hex'),data.book.hash);
file('output/pdf/Whale-Flipbook.pdf',pdf);
for(let [name,b] of generated){
 const folder=path.dirname(name);
 fs.mkdirSync(folder,{recursive:true});
 assert.equal(fs.realpathSync(folder),path.resolve(folder));
 if(!fs.existsSync(name))continue;
 if(!fs.lstatSync(name).isFile())throw Error('Unexpected entry at '+name);
 if(!replace&&!fs.readFileSync(name).equals(b))throw Error('Different generated material at '+name+'. Move it first, or use --replace.')
}
let count=0;
for(let [name,b] of generated){
 if(fs.existsSync(name)&&fs.readFileSync(name).equals(b))continue;
 fs.writeFileSync(name,b,{flag:replace?'w':'wx'});count++
}
console.log('Recovered',generated.size,'items from',src,'('+count+' new).');
