'use strict';
// 将本机首发分享版中的大附件与源码分开。以文件形式读取，绝不执行输入网页。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const shelf=['Whale-Film.mp4','Whale-Poster.jpg','Whale-Wallpaper.jpg'];
function split(root,target){
 const source=fs.readFileSync(path.join(root,'发给朋友','鲸渡.html'));
 assert.equal(hash(source),'6a6e6b0d47b04c8b3a61777f8e5dd28e9f26677d93a663c9c49fcf8a82abb456','需要首发分享版');
 const manual=path.join(root,'Whale-Book.html');
 assert.equal(hash(fs.readFileSync(manual)),'b948291c627bc6285c1b0d0245a2071b3c9791d5c5bce43d3376e139397d918d','手册校验失败');
 const raw=source.toString('utf8');
 const pick=prefix=>{
   const p=raw.indexOf(prefix);assert(p>0);
   const i=raw.indexOf('>',p)+1,j=raw.indexOf('</script>',i);
   assert(j>i);return Buffer.from(raw.slice(i,j),'base64');
 };
 assert(fs.readFileSync('forge/negative.bin').equals(pick('<script id="negatives"')));
 function save(file,bytes){
   const out=path.join(target,file);
   if(fs.existsSync(out)){
     assert(fs.lstatSync(out).isFile()&&fs.readFileSync(out).equals(bytes),'本机存在不同材料，停止覆盖 '+file);return;
   }
   fs.writeFileSync(out,bytes,{flag:'wx',mode:0o600});
 }
 fs.mkdirSync(target,{recursive:true,mode:0o700});
 assert.equal(fs.realpathSync(target),target);
 save('join.bin',pick('id="brass-join"'));
 for(const name of shelf){
   const bytes=raw.split('data-bundle="'+name+'">').slice(1).map(b=>Buffer.from(b.slice(0,b.indexOf('</script>')),'base64'));
   assert(bytes.length>0);save(name,Buffer.concat(bytes));
 }
 const i=raw.indexOf('<script type="application/json" id="cargo">');
 const payload=JSON.parse(raw.slice(raw.indexOf('>',i)+1,raw.indexOf('</script>',i)));
 save('logbook.webp',Buffer.from(payload.harbor.media.logbook.split(',')[1],'base64'));
 execFileSync(process.execPath,[path.resolve('manual/unbind.cjs'),manual],{cwd:target,stdio:'inherit'});
}
function verify(root){
 const manifest=require('./assets.json');
 assert.equal(Object.keys(manifest).length,115);
 for(const [file,digest] of Object.entries(manifest)){
   const p=path.resolve(root,file);
   assert(p.startsWith(root+path.sep)&&fs.realpathSync(p)===p&&fs.statSync(p).isFile());
   assert.equal(hash(fs.readFileSync(p)),digest,'缺失或不匹配 '+file);
 }
 return root;
}
if(require.main===module){
 if(!process.argv[2]||!process.argv[3])throw Error('需要原交付目录和独立素材目录');
 const src=path.resolve(process.argv[2]),dst=path.resolve(process.argv[3]);
 assert(!dst.startsWith(path.resolve('.')+path.sep),'请将素材放在仓库以外');
 split(src,dst);
 if(fs.existsSync(path.join(__dirname,'assets.json')))verify(dst);
 console.log('手册、海报、影片和八音匣材料已拆分。');
}
module.exports={verify,split};
