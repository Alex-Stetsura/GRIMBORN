// Actual game and campaign HTML entry points, no gameplay mutation.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
// Active ordinary MobArtV2 dispatch; the 15 late-species bodies are covered separately.
const maps=[[0,1,2,3,5,6],[8,9,13,14,15,16,17,18,20],[10,11,41,42,43,44,60],[21,22,23,24],[25,26,27,28],[29,30,31,32],[33,34,35,36],[37,38,39,40]];
for(const entry of ['index.html','campaign.html'].filter(f=>fs.existsSync(path.join(root,f)))){
 const harness=src.replace("path.join(dir,'index.html')","path.join(dir,'"+entry+"')");
 const load=new Function('require','__dirname',harness+';return load;')(require,__dirname);
 for(const vp of [[390,844],[844,390]]){const app=load(root,vp),r=app.run;
  assert.equal(r('MobArtV2.ids.length'),44);
  assert.equal(maps.flat().length,42);
  assert.equal(r('MobArtV2.owns({type:0,big:true})'),false);
  assert.equal(r('MobArtV2.owns({type:0,finalGuardian:true})'),false);
  assert.equal(r('MobArtV2.owns({type:7})'),false);
  for(let m=0;m<8;m++){
   r(`start();map=${m};p.x=0;p.y=0;enemies.length=0;spawnCD=9999;nextBoss=9999;`);
   for(const [j,id] of maps[m].entries())r(`enemies.push({type:${id},x:${j*12-70},y:28,hp:100,max:100,attackAnim:0,dead:false})`);
   const before=r('JSON.stringify({enemies,p})');const trace=app.capture(()=>r('render()'));const after=r('JSON.stringify({enemies,p})');assert.equal(before,after,entry+' map '+m);assert(trace.includes('drawImage'));
   for(const id of maps[m]){const e=`({type:${id},x:0,y:0,attackAnim:.25})`;const sprite=JSON.parse(app.capture(()=>r(`MobArtV2.draw(${e},100,160)`)));assert.equal(sprite.filter(x=>x[0]==='drawImage').length,1);const deathSigs=[.05,.30,.55,.80].map(t=>app.capture(()=>r(`MobArtV2.drawDeath(${e},${t},100,160)`)));assert.equal(new Set(deathSigs).size,4);}
  }
  assert(r('MobArtV2.cacheSize()<=288'));
  console.log('PASS',entry,vp.join('×'),'all map regular models, explicit sprite draw, death sequence, no gameplay mutation, bounds');
 }
}
