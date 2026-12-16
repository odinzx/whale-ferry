'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),es=require('esbuild'),crypto=require('crypto');
const dir=__dirname,publicDir=path.resolve('private/build'),read=f=>fs.readFileSync(f,'utf8');
const html=n=>read(path.join(publicDir,n));
function change(s,a,b){assert.equal(s.indexOf(a)>=0,true,'Missing hook '+a.slice(0,92));assert.equal(s.indexOf(a),s.lastIndexOf(a),'Duplicate hook '+a.slice(0,92));return s.replace(a,()=>b)}
const safe=s=>JSON.stringify(s).replace(/[<\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
const escapeJS=s=>s.replace(/<\/script/gi,'<\\/script');
const onDeck={
  'manual/rostrum.mjs':s=>change(s,'aria-label="回到书页" autofocus','aria-label="回到书页"'),
  'app/main.mjs':s=>change(s,"const port=new NightShift(data);","window.FerryParcel.begin(data);const port=new NightShift(data);"),
  'pier/harbor.mjs':s=>{
    const start=s.indexOf("['logbook','Whale-Workshop.zip'"),end=s.indexOf('\n];',start);
    if(start<0||end<=start)throw Error('Shelf');
    s=s.slice(0,start)+"['logbook','Whale-Film.mp4','鲸渡短片','一头鲸背着一座城，把清晨运过来。九十六秒的动画和配乐都装在这封信里。']"+s.slice(end);
    s=change(s,"this.play('Whale-Film.mp4')","this.play(window.FerryParcel.filmURL())");
    // Attach the native transport after the first picture, so its empty-media
    // backdrop can never cover the picture when returning from another player.
    s=change(s,"video.src=url;",[
     "video.controls=false;video.preload='auto';",
     "const seq=this.playID=(this.playID||0)+1;",
     "const controls=()=>{if(this.filmOn&&this.playID===seq)video.controls=true};",
     "video.onloadeddata=()=>{requestAnimationFrame(()=>requestAnimationFrame(controls))};",
     "video.src=url;"
    ].join('\\n').replaceAll('\\n','\n'));
    s=change(s,"video.play().catch(e=>{if(this.filmOn&&video.error)this.replaceFilm()});","video.play().catch(e=>{controls();if(this.filmOn&&video.error)this.replaceFilm()});");
    s=change(s,"v.pause();v.removeAttribute('src');v.load();","v.pause();v.onloadeddata=null;v.controls=false;v.removeAttribute('src');v.load();");
    s=change(s,"if(!this.v.calm)$('artifact').animate","window.FerryParcel.shelf(file);if(!this.v.calm)$('artifact').animate");
    return s
  },
  'manual/orchestra.mjs':s=>{
    const start=s.indexOf("film.onclick=()=>{"),end=s.indexOf("   const clip=await unspool(file);",start);
    if(start<0||end<start)throw Error('Missing cinema');
    let sub=[
     "film.title='从这封信里装入电影，再为它混音';",
     "film.onclick=async()=>{",
     "  if(files){unload();return}",
     "  stop();film.disabled=true;",
     "  try{",
     "   const file=await new Promise((ok,no)=>{",
     "    const pair=new MessageChannel();",
     "    const t=setTimeout(()=>{pair.port1.close();no(Error('Timed out'))},15000);",
     "    pair.port1.onmessage=e=>{clearTimeout(t);pair.port1.close();ok(e.data)};",
     "    parent.postMessage('whale-book-film','*',[pair.port2]);",
     "   });",
    ].join('\n');
    s=s.slice(0,start)+sub+'\n'+s.slice(end);
    return change(s,'请选择随作品附上的 Whale-Film.mp4 原片。','暂时没装好电影，请回到渡口再试一次。')
  },
  'manual/main.mjs':s=>{
    s=change(s,"if(byHand)try{history.pushState(null,'','#'+spec[0])}catch{location.hash=spec[0]}","/* Keep the outer page in charge of navigation. */");
    return s+'\n'+read(path.join(dir,'back.js'));
  }
};
async function bundle(which,patch){
 const opts={entryPoints:[which+'/main.mjs'],platform:'browser',target:'es2021',bundle:true,charset:'utf8',define:{__DEBUG__:'false',__TRIAL__:'false',__OPEN__:'false'},format:'iife',minify:true,write:false,legalComments:'none'};
 if(patch)opts.plugins=[{name:'letter',setup(b){
  b.onLoad({filter:/\.mjs$/},args=>{
   const rel=path.relative(process.cwd(),args.path).split(path.sep).join('/');
   if(onDeck[rel])return {contents:onDeck[rel](read(args.path)),loader:'js'}
  })
 }}];
 return escapeJS((await es.build(opts)).outputFiles[0].text)
}
const node=(n,s)=>'<script type="application/octet-stream" id="'+n+'">'+s+'</script>\n';
const binary=(n,b)=>'<script type="application/octet-stream" data-bundle="'+n+'">'+b.toString('base64')+'</script>\n';
const dig=x=>crypto.createHash('sha256').update(x).digest('hex');
async function run(){
 const title='Whale-Share.html';
 const {execFileSync}=require('node:child_process');
 if(!process.argv[2])throw Error('需要本机素材目录。见 README。');
 const transit=require('./inputs.cjs').verify(path.resolve(process.argv[2]));
 fs.mkdirSync(publicDir,{recursive:true,mode:0o700});
 assert.equal(fs.realpathSync(publicDir),publicDir);
 const call=(...a)=>execFileSync(process.execPath,a,{stdio:'inherit'});
 call('manual/press.cjs',path.join(publicDir,'Whale-Book.html'),'press',transit);
 call('pier/build.cjs',path.join(publicDir,'Whale.html'),'final');
 let doc=html('Whale.html'),book=html('Whale-Book.html');
 const start=doc.indexOf('<script type="application/json" id="cargo">'),open=doc.indexOf('>',start)+1,stop=doc.indexOf('</script>',open);
 assert.ok(open>0&&stop>open);
 const main=JSON.parse(doc.slice(open,stop));
 main.harbor.media.logbook='data:image/webp;base64,'+fs.readFileSync(path.join(transit,'logbook.webp')).toString('base64');
 const visual={textures:{...main.textures},cast:main.cast,ambient:main.ambient};
 for(let k of ['jove','ether','cassini'])delete visual.textures[k];
 const camera=JSON.stringify(visual),idx=book.indexOf(camera),end=book.lastIndexOf('<script>');
 assert.ok(idx>0&&end>idx+camera.length,'shared camera unchanged');
 const front=book.slice(0,idx),spine=book.slice(idx+camera.length,end),tail=book.slice(end);
 const rawMain=await bundle('app',false),rawBook=await bundle('manual',false);
 assert.ok(tail.includes(rawBook),'manual must match the edition');
 assert.ok(doc.includes(rawMain),'main release must match the edition');
 const jacket=front+JSON.stringify(visual)+spine+tail;
 assert.ok(dig(jacket)===dig(book));
 const newBook=change(tail,rawBook,await bundle('manual',true));
 let paper=node('book-front',safe(front))+node('book-spine',safe(spine))+node('book-end',safe(tail))+node('bound-script',safe(newBook));
 doc=doc.slice(0,open)+JSON.stringify(main).replaceAll('<','\\u003c')+doc.slice(stop);
 doc=change(doc,rawMain,await bundle('app',true));
 doc=change(doc,'<video id="picturehouse" controls playsinline preload="none"','<video id="picturehouse" playsinline preload="auto"');
 doc=change(doc,'<title>鲸渡 · 夜航邮局第 063 号</title>','<title>鲸渡 · 送给你的夜航</title>');
 doc=change(doc,'<span>片场与源码</span><small>ZIP</small>','<span>鲸渡短片</span><small>MP4</small>');
 doc=change(doc,'海报、壁纸、八音匣、造鲸手册、片场和源码','海报、壁纸、八音匣、造鲸手册、电影');
 doc=change(doc,'请把胶片放回放映机','暂时无法放映');
 doc=change(doc,'电影文件 <bdi>Whale-Film.mp4</bdi> 和这本航海簿放在同一文件夹里，就能直接放映。也可以从本机选取这部电影。','电影已装在这封信里。请用新版 Chrome 打开，或从「珍藏」保存电影，再用视频播放器观看。');
 doc=change(doc,'<p class="in-folder">请把藏品文件和 Whale.html 放在同一文件夹。</p>','<p class="in-folder" id="portable-note" aria-live="polite"></p>');
 doc=change(doc,'<a class="leaf-visit" target="_blank" rel="noopener" href="Whale-Book.html">','<a class="leaf-visit" rel="noopener" href="#manual">');
 doc=doc.replaceAll('href="Whale.usdz"','href="#model"');
 const css='#bound-library{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#f6eedc;overflow:hidden}#bound-library iframe{display:block;border:0;width:100%;height:100%}#portable-note button{font:inherit;min-height:0;letter-spacing:.08em;text-decoration:underline;text-underline-offset:.29em;color:#ffe4bd;display:inline-block}#portable-note button:hover{color:white}#curator #object-link{font:600 1.033em var(--song);letter-spacing:.115em}#collection[data-media=logbook] #artifact{max-width:93%;border:1px solid #ecc68255}';
 doc=change(doc,'</head>','<style>'+css+'</style></head>');
 const parcel=escapeJS(es.transformSync(read(path.join(dir,'share.js')),{minify:true,target:'es2021',charset:'utf8'}).code);
 doc=change(doc,'<script type="application/json" id="cargo">','<script>'+parcel+'</script>\n<script type="application/json" id="cargo">');
 assert(!/Whale-Workshop\.zip|片场与源码|\/Users\/|<script[^>]+ src=|(?:src|href)="Whale/.test(doc));
 const part='<script id="negatives"';
 let left=doc.indexOf(part),right=doc.indexOf('</script>',left)+9;
 const metal=doc.slice(left,right);assert.equal((metal.match(/>(.*?)<\/script>/s))[1],fs.readFileSync('forge/negative.bin').toString('base64'));
 doc=doc.slice(0,left)+doc.slice(right);
 const job=doc.lastIndexOf('<script>');assert(job>0);
 const file=path.join(publicDir,title);
 // Place the payload before starting the app so a very early click works even off slow media.
 const fd=fs.openSync(file,'w');
 const write=s=>fs.writeFileSync(fd,s);
 write(doc.slice(0,job));write(metal);write(node('brass-join',fs.readFileSync(path.join(transit,'join.bin')).toString('base64')));
 write(paper);
 const parts=['Whale-Poster.jpg','Whale-Wallpaper.jpg','Whale-Film.mp4'].map(n=>[n,path.join(transit,n)]);
 for(const [name,src] of parts){
  const bytes=fs.readFileSync(src);
  console.log(name,bytes.length,dig(bytes));
  for(let i=0;i<bytes.length;i+=786432)write(binary(name,bytes.subarray(i,i+786432)))
 }
 write(doc.slice(job));fs.closeSync(fd);
 console.log('share',file,fs.statSync(file).size,dig(fs.readFileSync(file)));
}
run().catch(e=>{console.error(e.stack?.slice(0,750)||e);process.exitCode=1})
