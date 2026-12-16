const {assemble}=require('../app/pack.cjs');
const {file}=require('../app/vault.cjs');
const {sample}=require('../parcel/wrap.cjs');
const fs=require('node:fs');
const get=x=>fs.readFileSync('pier/'+x,'utf8');
const media=Object.fromEntries(['poster','base','paper','horizon','portrait','logbook','binding','postmark','workings','underside','page','book','scope',...Array.from({length:7},(_,k)=>'hour'+k)].map(k=>[k,file('image/webp','pier/media/'+k+'.webp')]));
const mail={...sample,line:'你说去睡了。\n离明天只剩七秒。\n我把它过成了一座城。'};
function finish(html){
 const first=html.indexOf('<section id="cover"'),last=html.indexOf('<section id="deck"');
 if(first<0||last<=first)throw Error('Missing title leaf');
 let result=html.slice(0,first)+get('landing.html')+html.slice(last);
 return result.replace('</head>',()=>'<style>'+get('landing.css')+'\n'+get('nightbook.css')+'</style></head>')
  .replace('</body>',()=>'<script id="negatives" type="application/octet-stream">'+fs.readFileSync('forge/negative.bin').toString('base64')+'</script>\n</body>')
  .replace('<body data-mode','<body data-harbor data-mode')
  .replace('<dialog id="book"',()=>get('lobby.html')+'\n<dialog id="book"')
  .replace('<p class="initials">','<a class="leaf-visit" target="_blank" rel="noopener" href="Whale-Book.html"><i data-i="book"></i>翻开造鲸手册<i data-i="right"></i></a><p class="initials">')
  .replace('<div id="sea" aria-hidden="true">','<div id="sea" aria-hidden="true"><div id="backdrop"></div>')
}
const [target='output/Pier.html',mode='debug']=process.argv.slice(2);
const open=mode==='open';
const harbor={media,mail};
if(open)harbor.links=require('../open/shelf.cjs').links;
assemble({target,release:mode==='final'||open,open,extra:{harbor},
 finish:open?html=>require('../open/shelf.cjs').jacket(finish(html)):finish})
