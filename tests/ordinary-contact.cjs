const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(process.argv[2]||path.join(__dirname,"..")),mode=process.argv[3]||"candidate";
const harness=fs.readFileSync(path.join(root,"tests/regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,path.join(root,"tests"));
const results=[];
for(const viewport of [[390,844],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 r('var attacks=0;GameEvents.on("enemy:attack",e=>{if(e.attackKind==="contact")attacks++});var mk=(x,type=0,big=false)=>({x,y:0,type,big,speed:48,damage:12,hp:500,max:500,dead:false,hit:0,bladeCD:0,attackAnim:0,shieldFlash:0,shootCD:99});');
 const start=(hero=1,tier=0,area=0)=>r(`main();hero=${hero};level=${tier};map=${area};save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};save.campaign.unlocked.fill(true);start();spawnCD=9999;nextBoss=9999;p.need=1e9;p.x=p.y=0;p.crit=0;p.inv=0;p.ice=1;p.rangerDodge=p.rangerReflect=p.wardRank=0;p.cool=1e9;p.leech=0;attacks=0;enemies=[];clearProjectiles();`);
 for(let hero=0;hero<10;hero++)for(let tier=0;tier<3;tier++)for(let dt of [.016,.045]){
  start(hero,tier);
  r(`var mob=mk(11);enemies=[mob];weaponDefinitions.get("ice").fire(mob);updatePlayerShots(.08);var initial={hp:p.hp,frozen:mob.frozen,enemyHp:mob.hp};updateEnemies(${dt});var first={hp:p.hp,attack:attacks,frozen:mob.frozen,x:mob.x};`);
  assert(r("initial.enemyHp<500&&initial.frozen>1&&first.frozen>1&&first.x===11"));
  if(mode==="baseline"){assert(r("first.hp<initial.hp&&first.attack===1"));}
  else{
   assert(r("first.hp===initial.hp&&first.attack===0"));
   r(`while(mob.frozen>${dt}*1.1)updateEnemies(${dt});`);
   assert(r("mob.frozen>0&&p.hp===initial.hp&&attacks===0&&mob.x===11"));
   r("updateEnemies(mob.frozen+.001)");
   assert(r("mob.frozen===0&&p.hp<initial.hp&&attacks===1")); // no extra grace or altered damage
  }
  results.push({viewport:viewport.join("x"),hero,tier,dt,...JSON.parse(r("JSON.stringify({initial,first})"))});
 }
 if(mode==="baseline")continue;
 // Real ordinary archer retreats across original reach; no stale contact.
 start();r('mob=mk(12.9,5);enemies=[mob];var b=p.hp;updateEnemies(.04)');
 assert(r("dist(mob,p)>13&&p.hp===b&&attacks===0"));
 // Preserve existing cadence: newly entering contact is eligible next tick.
 start();r('mob=mk(13.5);enemies=[mob];b=p.hp;updateEnemies(.04)');
 assert(r("dist(mob,p)<13&&p.hp===b&&attacks===0"));
 r("updateEnemies(.04)");assert(r("dist(mob,p)<13&&p.hp<b&&attacks===1"));
 // Never enlarge range; exact boundary and dead enemies do not hit.
 start();r('mob=mk(13);mob.speed=0;enemies=[mob];b=p.hp;updateEnemies(.045)');
 assert(r("p.hp===b&&attacks===0"));
 r("mob.x=1;mob.dead=true;updateEnemies(.045)");assert(r("p.hp===b&&attacks===0"));
 // Existing large-boss contact remains intentional: frozen specials still
 // untouched; preserve same incoming contact while big body overlaps.
 start();r('mob=mk(11,0,true);mob.frozen=2;mob.speed=0;enemies=[mob];b=p.hp;updateEnemies(.04)');
 assert(r("p.hp<b&&attacks===1&&mob.frozen>1.9"));
 // Actual native eligible elite has existing warning cancellation on frost,
 // ordinary contacts use same freeze protection but its armor remains.
 start();r('mob=mk(11);enemies=[mob];EliteEnemies.empower(mob,1,1);mob.elite.cd=0;EliteEnemies.tick(mob,.01);var priorElite=mob.elite;weaponDefinitions.get("ice").fire(mob);updatePlayerShots(.08);b=p.hp;updateEnemies(.04)');
 assert(r("mob.elite===priorElite&&mob.frozen>0&&!mob.elite.warning&&p.hp===b"));
 // Existing physical arrows already launched remain harmful even after shooter freezes.
 start();r('mob=mk(90,5);enemies=[mob];mob.frozen=2;b=p.hp;addEnemyShot({x:p.x,y:p.y,vx:0,vy:0,life:1,damage:7,sourceType:5,kind:"ranged"});updateEnemyShots(.04)');
 assert(r("p.hp<b&&mob.frozen===2"));
 // Independent existing fields also remain fully harmful.
 start(1,0,1);r('mob=mk(0,9);enemies=[mob];mob.frozen=2;b=p.hp;AcidTrails.push({x:p.x,y:p.y,radius:18,life:1,maxLife:1,damage:7});updateMapEnemyHazards(.04)');
 assert(r("p.hp<b&&mob.frozen===2"));
 // Same actual frost cue only toward end, not at full freeze nor big boss.
 start();r('mob=mk(10);mob.frozen=1;');
 let freeze=a.capture(()=>r("drawFrozenArmor(mob,150,150)"));r("mob.frozen=.2");
 let thaw=a.capture(()=>r("drawFrozenArmor(mob,150,150)"));assert.notEqual(thaw,freeze);assert.match(thaw,/#e8ffff/);
 r("mob.big=true");let boss=a.capture(()=>r("drawFrozenArmor(mob,150,150)"));assert(!boss.includes("#e8ffff"));
}
console.log("PASS",mode,results.length,"native ice contacts, all 10 heroes ×3 difficulties × 16/45ms ×2 viewport sizes;"+(mode==="candidate"?" real thaw, post-move range/retreat, death, big boss, elite, independent projectiles/fields, truthful visual cue":" baseline bug reproduced"));
console.log(JSON.stringify(results.filter(v=>v.viewport==="390x844"&&v.tier===0&&v.dt===.045&&v.hero<3)));
