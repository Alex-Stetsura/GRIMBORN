const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
r("save.ranger.damage=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};main()");
const ids=JSON.parse(r("JSON.stringify(heroes.map((_,i)=>HeroBuilds.list(i).map(d=>d.id)))"));
assert.equal(ids.length,10);assert(ids.every(x=>x.length===3&&x[0]==="default"));assert.equal(new Set(ids.flat().filter(x=>x!=="default")).size,20);
function start(h,id,tier=0){r(`main();hero=${h};level=${tier};openHeroBuilds();selectHeroBuild('${id}');main();start();p.crit=0;p.cool=999;p.need=1e9;spawnCD=999;nextBoss=999;enemies=Array.from({length:6},(_,i)=>({x:p.x+[50,65,75,-40,35,155][i],y:p.y+[0,20,-20,0,-12,0][i],type:0,hp:5000,max:5000,dead:false,big:false,speed:0,damage:0,bladeCD:0}));`);}
for(let h=0;h<10;h++){
 for(const id of ids[h]){
  for(const tier of [0,1,2]){
   start(h,id,tier);assert.equal(r("HeroBuilds.active().id"),id);assert.equal(r("p.damage"),r("heroes[hero][2]"));assert.equal(r("p.speed"),r("heroes[hero][3]"));
   const before=r("p.damage");
   r("for(let i=0;i<6;i++){time+=.6;shoot(enemies[0]);for(let j=0;j<20;j++)updatePlayerShots(.03)}");
   assert.equal(r("p.damage"),before);assert(r("enemies.some(e=>e.hp<5000)"));
   assert.equal(r("evolutionCount()"),0);assert(r("p.hp<=p.max"));
  }
 }
}
// Specific tradeoffs and actual tactical interactions beyond native damage.
start(0,"axebreaker");r("shoot(enemies[0])");assert(r("enemies[0].hp<=4967&&enemies[1].hp>4980")); // focused follow-up, weaker broad hit
start(0,"ironcircle");r("let beforePush=enemies[0].x;for(let i=0;i<3;i++)shoot(enemies[0])");assert(r("enemies[0].x>beforePush"));
start(1,"gravebind");r("shoot(enemies[0]);shoot(enemies[0])");assert(r("enemies[0].chainSlowUntil>time"));
start(2,"eagleeye");r("shoot(enemies[0]);shoot(enemies[5])");assert(r("shots.at(-1).damage>shots[0].damage&&shots.at(-1).pierce===2&&shots[0].pierce===1"));
start(2,"pathfinder");r("dash()");assert(r("enemies.some(e=>e.chainSlowUntil>time)"));
start(3,"nightflock");r("shoot(enemies[0]);shoot(enemies[0])");assert(r("shots.length===3&&shots.at(-1).kind==='bat'"));
start(4,"berserkgore");r("shoot(enemies[0]);let healthyDamage=5000-enemies[0].hp;enemies[0].hp=5000;p.hp=p.max*.4;shoot(enemies[0])");assert(r("5000-enemies[0].hp>healthyDamage"));
start(4,"twinwhirl");r("shoot(enemies[0]);shoot(enemies[0])");assert(r("enemies[3].hp<5000"));
start(5,"shieldvow");r("for(let i=0;i<4;i++)shoot(enemies[0]);let hpBefore=p.hp;takeDamage(20)");assert(Math.abs(r("hpBefore-p.hp")-20*.75*.84)<1e-8);
start(5,"gravejudgment");r("shoot(enemies[0]);let singleDamage=5000-enemies[0].hp;enemies[0].hp=5000;shoot(enemies[0])");assert(r("5000-enemies[0].hp>singleDamage"));
start(6,"witchbrew");r("for(let i=0;i<3;i++)shoot(enemies[0])");assert(r("enemies.some(e=>e.hp<5000)"));
start(6,"moonhex");r("shoot(enemies[0]);shoot(enemies[0])");assert(r("enemies.some(e=>e.chainSlowUntil>time)"));
start(7,"twinconverge");r("var target=enemies[0],linked=Malkar.target(p,[],p.range);var beforeTwin=target.hp,beforeLink=linked.hp;shoot(target);var firstTwin=beforeTwin-target.hp,firstLink=beforeLink-linked.hp;shoot(target);var secondTwin=beforeTwin-target.hp-firstTwin,secondLink=beforeLink-linked.hp-firstLink");assert.equal(r("shots.length"),0);
assert(r("linked!==target&&firstLink===0"));
assert(Math.abs(r("firstTwin-p.damage*.78*.83"))<1e-7);
assert(Math.abs(r("secondTwin-p.damage*.78*.83"))<1e-7);
assert(Math.abs(r("secondLink-p.damage*.55"))<1e-7);
assert(r("p.buildCasts===2&&p.sealFx.filter(f=>f.r===0).length===3"));
start(7,"veilward");r("let veilBefore=enemies[0].x;for(let i=0;i<3;i++)shoot(enemies[0])");assert(r("enemies[0].x>veilBefore"));
start(8,"silkweaver");assert.equal(r("shootLeinadWeb()"),false);r("time=270;Archanit.update(0)");assert.equal(r("Archanit.stage(p)"),2);r("shootLeinadWeb()");assert.equal(r("p.leinadWebCD"),2);
start(8,"spiderhunter");assert.equal(r("shootLeinadWeb()"),false);r("time=270;Archanit.update(0)");assert.equal(r("Archanit.stage(p)"),2);r("shootLeinadWeb()");assert.equal(r("p.leinadWebCD"),3.55);
start(9,"echoquake");r("let echoBefore=enemies[0].x;for(let i=0;i<3;i++)shoot(enemies[0])");assert(r("enemies[0].x>echoBefore"));
start(9,"echohymn");r("shoot(enemies[0]);shoot(enemies[0]);let echoDamage=5000-enemies[0].hp;shoot(enemies[0])");assert(r("5000-enemies[0].hp>echoDamage"));
const drawn=[];
for(const [h,id,act] of [[0,"axebreaker","shoot(enemies[0])"],[1,"bonechain","shoot(enemies[0]);shoot(enemies[0])"],[2,"eagleeye","shoot(enemies[5])"],[5,"shieldvow","for(let i=0;i<4;i++)shoot(enemies[0])"],[6,"witchbrew","for(let i=0;i<3;i++)shoot(enemies[0])"],[7,"twinconverge","shoot(enemies[0]);shoot(enemies[0])"],[8,"silkweaver","shootLeinadWeb()"],[9,"echohymn","for(let i=0;i<3;i++)shoot(enemies[0])"]]){
 start(h,id);if(h===8){r("time=270;Archanit.update(0)");assert.equal(r("Archanit.stage(p)"),2);}r(act);const draw=a.capture(()=>r("HeroBuilds.draw()"));assert(draw.length>2,id+" rendered");drawn.push(draw);
}
assert.equal(new Set(drawn).size,drawn.length);
start(0,"axebreaker");assert.equal(r("HeroBuilds.active().id"),"axebreaker");assert.equal(JSON.parse(a.storage.get("grimborn_3d_solo_save_v1")).heroBuilds["0"],"axebreaker");
r("main();hero=1;openHeroBuilds()");assert.equal(r("HeroBuilds.choose(1,'axebreaker')"),false);
r("main();hero=0;save.challengeUnlocked=true;chosenChallenge='solo';start()");assert.equal(r("HeroBuilds.active().id"),"default");assert(r("p.challenge.id==='solo'"));
r("chosenChallenge=null;main();hero=6;save.challengeHeroes[6]=false");assert.equal(r("HeroBuilds.choose(6,'witchbrew')"),false);
console.log("PASS 20 archetypes, 10 heroes, three tiers, real menu selection/start/attack, no default stat mutation, scoped save, trial/lock guard, five evolution ledger intact");
