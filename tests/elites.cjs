const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
r("save.campaign.unlocked.fill(true);hero=0;level=0;map=0;start();encounterPlan=null");
assert.equal(r("EliteEnemies.nextAt()"),140);
r("time=139;spawn();");assert.equal(r("enemies.some(e=>e.elite)"),false);
for(let m=0;m<8;m++){
 r(`main();map=${m};start();encounterPlan=null;time=140;for(let i=0;i<5;i++)spawn();`);
 assert.equal(r("EliteEnemies.nextAt()"),300);
 assert(r("enemies.filter(e=>e.elite).length<=1"));
 // Real eligible spawn plus forced empower verifies all map rosters.
 r("let ordinary"+m+"=enemies.find(e=>e.elite)||enemies.find(e=>![6,20,24,28,32,36,40].includes(e.type));if(!ordinary"+m+".elite)EliteEnemies.empower(ordinary"+m+",0,1);");
 assert(r("ordinary"+m+".elite"));assert(r("ordinary"+m+".speed===enemyMovementSpeed(ordinary"+m+".type,false)"));
 r("render();time=300;spawn()");assert(r("enemies.filter(e=>e.elite).length<=1"));
}
r("main();map=0;start();encounterPlan=null;spawn();let eliteTest=enemies[0];EliteEnemies.empower(eliteTest,0,2);eliteTest.elite.wardUntil=time+2");
assert.equal(r("EliteEnemies.mitigation(eliteTest,100)"),55.00000000000001);
r("time+=3");assert.equal(r("EliteEnemies.mitigation(eliteTest,100)"),100);
r("p.x=eliteTest.x;p.y=eliteTest.y;eliteTest.ghostPhase=0;p.crit=0;hit(eliteTest,1e9);render()");
assert(r("EliteEnemies.loot().options.length===2"));
r("let eliteGold=gold,eliteXP=p.xp;time+=1;Object.assign(p,EliteEnemies.loot().options[0]);EliteEnemies.update();EliteEnemies.update()");
assert.equal(r("p.xp-eliteXP"),13);assert.equal(r("gold-eliteGold"),0);assert.equal(r("EliteEnemies.loot()"),null);
for(let i=1;i<=2;i++){
 r(`main();map=0;start();encounterPlan=null;spawn();eliteTest=enemies[0];EliteEnemies.empower(eliteTest,${i},1);p.x=eliteTest.x+28;p.y=eliteTest.y;p.inv=0;eliteTest.elite.cd=0;EliteEnemies.tick(eliteTest,.01);render();`);
 assert(r("eliteTest.elite.warning"));
 r("let beforeEliteHP"+i+"=p.hp;p.y+=80;EliteEnemies.tick(eliteTest,1.1)");assert.equal(r("p.hp"),r("beforeEliteHP"+i));
 r("p.y-=80;p.inv=0;eliteTest.elite.cd=0;EliteEnemies.tick(eliteTest,.01);EliteEnemies.tick(eliteTest,1.1)");
 assert(r("p.hp<beforeEliteHP"+i));
}
r("main();start();encounterPlan=null;spawn();eliteTest=enemies[0];EliteEnemies.empower(eliteTest,0,1);p.challenge={id:'noheal'};eliteTest.ghostPhase=0;hit(eliteTest,1e9)");
assert.equal(r("EliteEnemies.loot().options.length"),1);
r("time+=36;EliteEnemies.update();");assert.equal(r("EliteEnemies.loot()"),null);
r("start();");assert.equal(r("EliteEnemies.nextAt()"),140);
console.log("Elite clock/cap, all maps, speed, ward, locked dodges and damage, exclusive XP, no gold, noheal, expiry and reset PASS");
