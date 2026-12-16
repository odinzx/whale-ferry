'use strict';
// Rebuild the meshes and camera poses in a disposable folder, not over
// a contributor's film plates. No Blender, photos or FFmpeg required.
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'whale-strait-'));
function run(file,args,control=false){
  const env={...process.env,REEL:'feature',NORMAL:control?'old':'current',SHIFT:'0',LIFT:'0',HORIZONTAL:'0'};
  const {stdout,stderr,error,status}=spawnSync(process.execPath,[path.join(root,file),...args],{cwd:temp,env,encoding:'utf8'});
  if(error)throw error;
  if(stderr)process.stderr.write(stderr);
  console.log(stdout.trim());
  if(control) {
    assert.equal(status,1,'The uncorrected animation should expose the collision');
    assert.match(stdout,/"intersections":\[\[\d+/);
  } else assert.equal(status,0,file);
}
try{
  fs.mkdirSync(path.join(temp,'film'));
  for(const scene of ['film','studio'])run('film/export.mjs',[scene,'1.52']);
  run('film/slate.mjs',['all','feature']);
  if(process.argv.includes('--compare')){
    console.log('Control · separating current disabled (expected collision)');
    run('tests/strait.mjs',['live'],true);
  }
  console.log('Final · look for empty intersection lists');
  run('tests/strait.mjs',['film','studio','live','pier','reunion','dome']);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
