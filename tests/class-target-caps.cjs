/* True menu-selected build, actual attack/dash paths. Compare optional exact
 * pre-fix baseline: unaffected builds, near-order and damage remain equal. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
const harness=fs.readFileSync(path.join(root,"tests","regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,path.join(root,"tests"));
const a=load(root),old=baseline&&load(path.resolve(baseline)),apps=old?[a,old]:[a];
for(const app of apps)app.run('save.ranger.damage=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};main();function make(x,y,big=false){return {x,y,big,type:0,hp:50000,max:50000,dead:false,speed:0,damage:0,bladeCD:0,attack:999}}');
function fresh(app,h,id,tier=0){
 app.resetSeed();app.run('chosenChallenge=null;main();hero='+h+';map=0;level='+tier+';openHeroBuilds();selectHeroBuild("'+id+'");main();start();p.crit=0;p.need=1e9;spawnCD=999;nextBoss=999;p.x=p.y=0;time=10;anim=10;enemies=[];');
 assert.equal(app.run("HeroBuilds.active().id"),id);assert.equal(app.run("hero"),h);
}
function casts(app,n){if(!n)app.run("dash()");else for(let i=0;i<n;i++)app.run("p.cool=0;updateWeapons(.01);time+=p.rate;anim+=p.rate;");}
function status(app){return JSON.parse(app.run('JSON.stringify({enemies:enemies.map((e,i)=>({big:e.big,x:e.x,y:e.y,moved:Math.hypot(e.x-origin[i].x,e.y-origin[i].y),slow:e.chainSlowUntil||0,hp:e.hp})),time,p,shots,weaponZones})'));}
let actual=0,parity=0;
for(const [h,id,steps,cap,force] of [[0,"ironcircle",3,4,26],[7,"veilward",3,3,31],[9,"echoquake",3,4,25],[4,"berserkgore",3,3,18],[2,"pathfinder",0,3,0],[6,"moonhex",2,3,0]]){
 for(const boss of [false,true])for(const tier of [0,1,2]){
  for(const app of apps){fresh(app,h,id,tier);app.run('enemies=[make(12,1,'+boss+'),make(22,0),make(32,8),make(42,-8),make(53,5),make(58,-5)];if(hero===4)p.hp=p.max*.4;var origin=enemies.map(e=>({x:e.x,y:e.y}));');casts(app,steps);}
  const now=status(a),normal=now.enemies.filter(e=>!e.big),affected=normal.filter(e=>force?e.moved>0:e.slow>0);
  assert.equal(affected.length,cap,id+" ordinary cap");
  for(let i=0;i<normal.length;i++){assert.equal(force?normal[i].moved>0:normal[i].slow>0,i<cap,"nearest ordinary order");if(force&&i<cap)assert(Math.abs(normal[i].moved-force)<1e-8);}
  if(boss)assert(now.enemies[0].moved===0&&now.enemies[0].slow===0);
  if(old){const before=status(old);if(!boss){assert.deepEqual(now,before);parity++;}
    else{assert.equal(before.enemies.filter(e=>!e.big&&(force?e.moved>0:e.slow>0)).length,cap-1);assert.deepEqual(now.enemies.map(e=>e.hp),before.enemies.map(e=>e.hp));}}
  actual++;
 }
}
// Necromancer primary and two eligible ordinary neighbors; boss cannot use a
// neighbor slot, nor do phased or invulnerable targets receive the control.
for(const boss of [false,true])for(const tier of [0,1,2]){
 for(const app of apps){fresh(app,1,"gravebind",tier);app.run('enemies=[make(18,0),make(25,1,'+boss+'),make(34,3),make(44,-3),make(50,5)];var origin=enemies.map(e=>({x:e.x,y:e.y}));');casts(app,2);}
 const now=status(a),normal=now.enemies.filter(e=>!e.big);
 assert.equal(normal.filter(e=>e.slow>0).length,3);assert(normal.slice(0,3).every(e=>e.slow>0));assert(normal.slice(3).every(e=>e.slow===0));
 if(boss)assert.equal(now.enemies[1].slow,0);
 if(old){const before=status(old);if(!boss){assert.deepEqual(now,before);parity++;}else assert.equal(before.enemies.filter(e=>e.slow>0).length,2);}
 actual++;
}
// Rear cap is independently three valid nearest enemies, regardless of the
// number of closer front targets. Ordinary vs boss is not changed here.
for(const crowd of [1,15,32])for(const tier of [0,1,2]){
 for(const app of apps){fresh(app,4,"twinwhirl",tier);app.run('enemies=[...Array.from({length:'+crowd+'},(_,i)=>make(20+(i%5)*3,(Math.floor(i/5)-1)*5)),make(-70,0),make(-80,10),make(-90,-10),make(-97,-3)];var origin=enemies.map(e=>({x:e.x,y:e.y}));');casts(app,2);}
 const now=status(a),rear=now.enemies.slice(-4);
 assert(rear.slice(0,3).every(e=>e.hp===50000-11));assert.equal(rear[3].hp,50000);
 if(old){const before=status(old);assert.deepEqual(now.enemies.slice(0,crowd),before.enemies.slice(0,crowd));if(crowd===1){assert.deepEqual(now,before);parity++;}else assert(before.enemies.slice(-4).every(e=>e.hp===50000));}
 actual++;
}
// A real forest obstacle, phased ghost, immune shield target, and boss all
// lie within Pathfinder's radius; only three next valid ordinary targets
// get the actual 1.2s slow, preserving existing LOS/eligibility filters.
for(const app of apps){
 fresh(app,2,"pathfinder");app.run('var log=LocationGeometry.cell(0,0,0).blocks.find(o=>o.kind==="fallenLog");p.x=log.x+log.w/2;p.y=log.y-15;var nearBoss=make(p.x+8,p.y,true),ghost=make(p.x-8,p.y),blocked=make(p.x,log.y+log.h+10),shield=make(p.x,p.y-10),source=make(p.x+200,p.y);ghost.type=1;ghost.ghostPhase=1;shield.immortalBy=source;enemies=[nearBoss,ghost,shield,blocked,source,make(p.x-18,p.y-5),make(p.x+22,p.y-6),make(p.x-30,p.y-8),make(p.x+48,p.y-15)];var origin=enemies.map(e=>({x:e.x,y:e.y}));');
 assert(app.run('dist(p,blocked)<75&&LocationGeometry.firstBlock(map,p.x,p.y,blocked.x-p.x,blocked.y-p.y,0)'));casts(app,0);
}
const physical=status(a).enemies;assert.deepEqual(physical.map(e=>e.slow>0),[false,false,false,false,false,true,true,true,false]);
if(old)assert.equal(status(old).enemies.filter(e=>e.slow>0).length,2);
actual++;
// Same ordinary geometry and actual cast sequences for every archetype:
 // untouched damage, cooldowns, native RNG, state, and ordered targeting.
if(old)for(let h=0;h<10;h++)for(const id of JSON.parse(a.run('JSON.stringify(HeroBuilds.list('+h+').map(d=>d.id))'))){
 for(const app of apps){fresh(app,h,id);app.run('enemies=[make(22,0),make(38,10),make(43,-8),make(-65,8),make(-80,10),make(90,20)];if(hero===8){time=270;Archanit.update(0);}var origin=enemies.map(e=>({x:e.x,y:e.y}));');casts(app,6);}
 assert.deepEqual(status(a),status(old),id+" ordinary scene");parity++;
}
console.log("PASS",actual,"actual legal build target-cap configurations across three tiers and",parity,"exact unaffected paired states");
