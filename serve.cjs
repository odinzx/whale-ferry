'use strict';
// 只在回环接口展示本项目编译结果。无目录列表，无外部代理。
const {createServer}=require('node:http');
const fs=require('node:fs'),path=require('node:path');
const {pipeline}=require('node:stream');
const types={html:'text/html; charset=utf-8',png:'image/png',jpg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',usdz:'model/vnd.usdz+zip'};
function serve(folder,entry,port){
 const dir=path.resolve(__dirname,folder);
 if(!fs.existsSync(path.join(dir,entry)))throw Error('请先运行 npm run build');
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('端口无效');
 const base=fs.realpathSync(dir);
 const server=createServer((req,res)=>{
   const stop=code=>{res.statusCode=code;res.end()};
   if(!['GET','HEAD'].includes(req.method))return stop(405);
   if(!/^127\.0\.0\.1(:\d+)?$/.test(req.headers.host||''))return stop(403);
   let raw;
   try{raw=decodeURIComponent(req.url.split('?')[0])}catch{return stop(400)}
   if(raw==='/favicon.ico')return stop(204);
   const name=raw==='/'?entry:raw.slice(1);
   if(!raw.startsWith('/')||!/^[-A-Za-z0-9_\u3400-\u9fff·]+[.](html|jpg|png|mp4|usdz|webp)$/.test(name))return stop(404);
   const file=path.join(dir,name);
   let stat;
   try{
     stat=fs.lstatSync(file);
     if(!stat.isFile()||path.dirname(fs.realpathSync(file))!==base)return stop(404);
   }catch{return stop(404)}
   res.setHeader('Content-Type',types[path.extname(file).slice(1)]);
   res.setHeader('Cache-Control','no-store');res.setHeader('Accept-Ranges','bytes');
   res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
   let start=0,end=stat.size-1;
   if(req.headers.range){
     const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
     if(!m||+m[1]>=stat.size||(m[2]&&+m[2]<+m[1])){
       res.setHeader('Content-Range','bytes */'+stat.size);return stop(416);
     }
     start=+m[1];end=m[2]?Math.min(end,+m[2]):end;
     res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+stat.size);
     res.statusCode=206;
   }
   res.setHeader('Content-Length',Math.max(0,end-start+1));
   if(req.method==='HEAD'||!stat.size)return res.end();
   pipeline(fs.createReadStream(file,{start,end}),res,()=>{});
 });
 return server.listen(port,'127.0.0.1',()=>console.log('本机预览 http://127.0.0.1:'+server.address().port+'/'));
}
module.exports=serve;
if(require.main===module)serve(process.argv[2]||'dist',process.argv[3]||'index.html',Number(process.env.PORT||4173));
