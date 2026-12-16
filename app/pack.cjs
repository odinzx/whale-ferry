const {page,pack,file,bytes}=require('./vault.cjs');
const fs=require('fs'),path=require('path');
function assemble({target='output/play.html',release=false,open=false,extra={},finish=null,audioDir='music/compressed'}={}){
 const extras={...extra,paper:require('../parcel/wrap.cjs').template(false,false),planet:{},folio:{},audio:{},letterMusic:bytes('music/compressed/pocket.mp3'),letterPreset:bytes('music/compressed/standard.aac')};
 if(open)extras.paper=extras.paper.replace('</head>',require('../open/notice.cjs').notice+'</head>');
 for(let part of ['birth','waltz','gems'])extras.planet[part]=bytes('music/compressed/'+part+'.mp3');
 for(let img of fs.readdirSync('art/folio').filter(x=>x.endsWith('.webp')))extras.folio[path.basename(img,'.webp')]=file('image/webp','art/folio/'+img);
 if(fs.existsSync(audioDir))for(let name of ['bed','night','day','intro','sunrise','train','cousin','sun']){
  let p=path.join(audioDir,name+'.mp3');
  if(fs.existsSync(p))extras.audio[name]=bytes(p);else if(release)throw Error("Missing cue "+name)
 }
 page({src:'app/main.mjs',template:'app/index.html',finish,prod:true,open,minify:release,target,debug:!release,extras})
}
module.exports={assemble};
if(require.main===module){const argv=process.argv.slice(2);assemble({target:argv[0],release:argv.includes('final')})}
