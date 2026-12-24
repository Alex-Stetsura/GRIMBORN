/* Same seeded actual engine update+render trace with recurring Forest telegraphs. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,".."),baseline=path.resolve(process.argv[2]||path.join(root,"../grimborn-107-forest-integration"));
function load(dir){const h=fs.readFileSync(path.join(dir,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];return new Function("require","__dirname",h+";return load;")(require,path.join(dir,"tests"))(dir,[390,844]);}
function trace(dir){
 const a=load(dir),r=a.run;a.resetSeed();r('main();map=0;hero=2;start();time=900;nextBoss=900;spawnCD=.1;');
 let out=[];for(let i=0;i<600;i++){
  r(`keys={KeyD:${i%240<80},KeyW:${i%240>=80&&i%240<160},KeyA:${i%240>=160}};if(p.hp>0&&state==="play"){update(.04);anim+=.04;}if(${i%6===0})render();`);
  if(i%60===0)out.push(r('JSON.stringify({time,state,p,enemy:enemies.map(e=>({type:e.type,x:e.x,y:e.y,hp:e.hp,dead:e.dead,big:e.big,warn:e.warn,specialZones:e.specialZones})),gold,kills,save})'));
 }
 return out;
}
assert.deepEqual(trace(baseline),trace(root));console.log("PASS identical seeded actual update+render state: 600 frames, 100 renders, 10 checkpoints, bosses/positions/HP/loot/save unchanged.");
