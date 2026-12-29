const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname),a=load(path.resolve(__dirname,"..")),r=a.run;
r(`let qaE,qaCastEvents=0;GameEvents.on("elite:cast",ev=>{if(ev.enemy===qaE)qaCastEvents++});
function clearCorridor(m,range){
 for(let x=-1000;x<1000;x+=65)for(let y=-1000;y<1000;y+=65){
  if(LocationGeometry.blocked(m,x,y,24))continue;
  if([-1,0,1].every(s=>!LocationGeometry.blocked(m,x+range,y+s*75,12)&&!LocationGeometry.firstBlock(m,x,y,range,s*75,1)))return {x,y};
 }throw Error("no corridor");
}
function setup(m=0,d=0){
 main();map=m;hero=0;level=d;start();encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;p.hp=p.max=2000;p.need=p.cool=1e9;p.inv=0;mx=my=0;keys={};enemies=[];enemyShots.length=0;time=100;qaCastEvents=0;
}
function elite(i,rank){
 setup();for(let j=0;j<100;j++){spawn();qaE=enemies.find(e=>e.type===0&&!e.big);if(qaE)break;enemies=[];}
 if(!qaE)throw Error("no ordinary elite actor");enemies=[qaE];EliteEnemies.empower(qaE,i,rank);Object.assign(qaE,clearCorridor(0,65));p.x=qaE.x+65;p.y=qaE.y;qaE.elite.cd=0;EliteEnemies.tick(qaE,.01);
}
function tickElite(dt){time+=dt;EliteEnemies.tick(qaE,dt);}
function eliteAim(){const w=qaE.elite.warning||qaE.elite.last;return JSON.stringify([w.x,w.y,w.ux,w.uy,w.length,w.radius]);}
function bigArcher(){
 setup();for(let j=0;j<17;j++){spawn(true);qaE=enemies.find(e=>e.type===5&&e.big);if(qaE)break;}
 if(!qaE)throw Error("no actual large archer");enemies=[qaE];Object.assign(qaE,clearCorridor(0,105),{attack:999,shootCD:0,shootWarn:0});p.x=qaE.x+105;p.y=qaE.y;
}
function tickBoss(dt){time+=dt;updateEnemies(dt);}
function angleOk(e){return Math.abs(Math.atan2(Math.sin(e.specialAngle-Math.atan2(e.ty-e.specialOY,e.tx-e.specialOX)),Math.cos(e.specialAngle-Math.atan2(e.ty-e.specialOY,e.tx-e.specialOX))))<1e-8;}
`);
let elitePairs=0,bigArrows=0,mini=0,story=0,judge=0,expedition=0;
for(const hz of [22,60]){
 const dt=1/hz;
 for(const i of [1,2])for(const rank of [1,2])for(const leave of [false,true]){
  r(`elite(${i},${rank});var w0=eliteAim();p.y+=45;tickElite(${dt});var w1=eliteAim();`);
  assert.notEqual(r('w0'),r('w1'),'elite follows current player');
  r(`while(qaE.elite.warning.left>.48)tickElite(${dt});var lock=eliteAim();var hp=p.hp;if(${leave})p.y-=90;
  while(qaE.elite.warning){tickElite(${dt});if(qaE.elite.warning&&eliteAim()!==lock)throw Error("moving committed elite warning");}`);
  assert.equal(r('eliteAim()'),r('lock'));assert.equal(r('p.hp<hp'),!leave);assert.equal(r('qaCastEvents'),1);elitePairs++;
 }
 for(const i of [1,2]){
  r(`elite(${i},1);p.x+=300;tickElite(${dt});`);assert(r('!qaE.elite.warning&&qaE.elite.cd===.45&&qaCastEvents===0'));
 }
 r(`elite(0,2);var wardWarn=qaE.elite.warning.left;p.x+=400;while(qaE.elite.warning)tickElite(${dt});`);assert(r('qaE.elite.wardUntil>time&&qaCastEvents===1'),'self ward unchanged');
 // Native Crimson Archer basic arrow, not marked volley.
 r(`bigArcher();tickBoss(${dt});var before=qaE.shotTY;p.y+=60;
 while(qaE.shootWarn>0)tickBoss(${dt});`);
 assert(r('enemyShots.length===1&&qaE.shotTY===p.y&&qaE.shotTY!==before'));
 assert(r('Math.abs((p.x-enemyShots[0].x)*enemyShots[0].vy-(p.y-enemyShots[0].y)*enemyShots[0].vx)<1e-7'));
 r('BossArtV2.draw(qaE,100,100)');assert(r('BossArtV2.deathSnapshot(qaE).action===2'));
 bigArrows++;
 r(`bigArcher();tickBoss(${dt});p.x+=700;tickBoss(${dt});`);assert(r('!qaE.shootWarn&&enemyShots.length===0&&qaE.shootCD===.45'));
 // Actual eight side-quest boss spawns, two phases and all directions.
 for(let m=0;m<8;m++){
  r(`setup(${m});sideQuestReset();p.x=sideQuest.x;p.y=sideQuest.y;sideQuestUpdate(.04);sideQuestInteraction();resolveSideQuest(sideQuest.id,true);sideQuestUpdate(.04);qaE=sideQuest.boss;enemies=[qaE];`);
  for(const phase of [1,2]){
   for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    r(`qaE.phase=${phase};qaE.hp=qaE.max*${phase===1?.9:.3};qaE.warn=0;qaE.specialActive=0;qaE.attack=0;
    p.x=qaE.x+Math.cos(${a})*75;p.y=qaE.y+Math.sin(${a})*75;BossTypes.update(qaE,${dt},75);var lock=JSON.stringify(qaE.specialZones);
    if(!angleOk(qaE))throw Error("side quest stale aim");p.x+=77;BossTypes.update(qaE,${dt},125);if(lock!==JSON.stringify(qaE.specialZones)||!angleOk(qaE))throw Error("side quest retarget after warn");`);
    assert(r('qaE.warn>0'));r('BossArtV2.draw(qaE,100,100)');assert.equal(r('BossArtV2.deathSnapshot(qaE).dir'),[1,0,3,2][Math.round(a/(Math.PI/2))+ (a===-Math.PI/2?4:0)]);mini++;
   }
  }
 }
 // Both genuine story consequence spawns from a prior leave decision.
 for(const [m,id] of [[2,"edric"],[3,"leya"]]){
  r(`save.storyConsequences.choices[${JSON.stringify(id)}]={decision:"leave",resolved:false};setup(${m});StoryConsequences.tick();qaE=StoryConsequences.enemy;enemies=[qaE];`);
  assert(r('qaE?.miniBoss&&qaE.storyConsequence'));
  for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   r(`qaE.warn=0;qaE.specialActive=0;qaE.attack=0;p.x=qaE.x+Math.cos(${a})*75;p.y=qaE.y+Math.sin(${a})*75;BossTypes.update(qaE,${dt},75);var lock=JSON.stringify(qaE.specialZones);if(!angleOk(qaE))throw Error("story stale aim");p.y+=75;BossTypes.update(qaE,${dt},125);if(lock!==JSON.stringify(qaE.specialZones)||!angleOk(qaE))throw Error("story retarget");BossArtV2.draw(qaE,100,100)`);
   assert.equal(r('BossArtV2.deathSnapshot(qaE).dir'),[1,0,3,2][Math.round(a/(Math.PI/2))+(a===-Math.PI/2?4:0)]);story++;
  }
 }
 r(`save.challengeUnlocked=false;setup(0,2);if(!challengeDiscovery)throw Error("no judge site");p.x=challengeDiscovery.x;p.y=challengeDiscovery.y;challengeUpdate();qaE=challengeDiscovery.enemy;enemies=[qaE];`);
 assert(r('qaE?.trialJudge'));
 for(const phase of [1,2,3])for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  r(`qaE.phase=${phase};qaE.hp=qaE.max*${phase===1?.9:phase===2?.55:.25};qaE.warn=0;qaE.specialActive=0;qaE.attack=0;p.x=qaE.x+Math.cos(${a})*75;p.y=qaE.y+Math.sin(${a})*75;BossTypes.update(qaE,${dt},75);var lock=JSON.stringify(qaE.specialZones);if(!angleOk(qaE))throw Error("judge stale aim");p.y+=75;BossTypes.update(qaE,${dt},125);if(lock!==JSON.stringify(qaE.specialZones)||!angleOk(qaE))throw Error("judge retarget");BossArtV2.draw(qaE,100,100)`);
  assert.equal(r('BossArtV2.deathSnapshot(qaE).dir'),[1,0,3,2][Math.round(a/(Math.PI/2))+(a===-Math.PI/2?4:0)]);judge++;
 }
 // Genuine existing expedition hunt and captain through route choices.
 r(`main();map=0;hero=0;level=0;Expedition.open();Expedition.begin();var eq=Expedition.snapshot();p.x=eq.fire.x;p.y=eq.fire.y;Expedition.offer();Expedition.choose("hunt");p.x=eq.hunt.x;p.y=eq.hunt.y;Expedition.offer();qaE=eq.boss;enemies=[qaE];p.hp=p.max=2000;p.need=p.cool=1e9;`);
 for(const stage of ["hunt","final"]){
  if(stage==="final")r(`hit(qaE,1e9);Expedition.update(.04);p.x=eq.camp.x;p.y=eq.camp.y;Expedition.offer();Expedition.choose("risk");p.x=eq.final.x;p.y=eq.final.y;Expedition.offer();qaE=eq.boss;enemies=[qaE];`);
  assert(r('qaE?.miniBoss&&qaE.expeditionRole==='+JSON.stringify(stage)));
  r(`Object.assign(qaE,clearCorridor(0,100),{attack:0});p.x=qaE.x+100;p.y=qaE.y;BossTypes.update(qaE,${dt},100);var lock=JSON.stringify(qaE.specialZones);p.y+=80;BossTypes.update(qaE,${dt},130)`);
  assert(r('qaE.warn>0&&JSON.stringify(qaE.specialZones)===lock&&angleOk(qaE)'));expedition++;
 }
}
console.log("PASS",elitePairs,"offensive real elite casts: live aim, lock, standing hit/late evade; ward unchanged, range-cancel;",bigArrows,"native large archer arrow releases and cancel;",mini,"actual eight side-quest boss phase/facing locks at 22/60Hz;",story,"actual story mini-boss facing;",judge,"actual Judge phase/locks;",expedition,"actual expedition boss locks");
