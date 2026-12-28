const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const baseroot=process.argv[2];
const tests=[];
for(const viewport of [[390,844],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 r('var warnings=0,hits=0;GameEvents.on("boss:warn",e=>{if(e.guardianId==="swamp")warnings++});GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special")hits++});');
 const setup=(wet=true,phase=1)=>r(`main();hero=1;map=3;level=0;save.campaign.unlocked.fill(true);start();encounterPlan=null;spawnCD=9999;nextBoss=1800;p.need=1e9;p.cool=1e9;p.hp=p.max=2000;p.crit=0;p.inv=0;enemies=[];var pool=LocationGeometry.cell(3,1,1).blocks.find(q=>q.kind==="bogPool");if(${wet}){p.x=pool.x+pool.w/2;p.y=pool.y+pool.h+35;}else p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,${wet}?{x:pool.x+pool.w/2,y:pool.y-35}:{x:120,y:0});g.phase=${phase};g.hp=g.max*([${phase}===1?1:${phase}===2?.5:.2][0]);g.attack=0;g.guardianAttackSerial=0;warnings=hits=0;`);
 for(const wet of [true,false])for(let phase=1;phase<=3;phase++){
  setup(wet,phase);
  r("updateEnemies(.016);var dive=g.swampDive,z=g.specialZones[0],startPos={x:g.x,y:g.y};");
  assert(r("g.finalGuardian&&g.guardianId==='swamp'&&g.specialKind==='guardianSwampDive'&&warnings===1&&g.warn>1&&g.specialZones.length===1"));
  assert.equal(r("dive.wet"),wet);
  assert(r("!LocationGeometry.blocked(3,dive.x,dive.y,24)&&dive.len<=166&&dive.len>=46&&Math.hypot(dive.x-GuardianArena.snapshot().x,dive.y-GuardianArena.snapshot().y)<GuardianArena.snapshot().radius-24"));
  assert(r("!LocationGeometry.firstBlock(3,dive.ox,dive.oy,dive.dx,dive.dy,24,o=>o.kind!=='bogPool')"));
  const lock=JSON.parse(r("JSON.stringify(dive)"));
  // Move to safe position outside locked disc during warning; native dash
  // is not required by the fixture and the locked target cannot home.
  r("p.x=dive.x+60;p.y=dive.y;var hp=p.hp;var crossed=false,maxStep=0;while(g.warn>0)updateEnemies(.045);");
  assert(r("g.specialActive>0&&g.specialElapsed===0&&p.hp===hp&&g.x===dive.ox&&g.y===dive.oy"));
  const trace=a.capture(()=>r("render()"));assert(trace.includes("ellipse"));
  r("var ox=g.x,oy=g.y;for(let i=0;i<8;i++){updateEnemies(.045);maxStep=Math.max(maxStep,Math.hypot(g.x-ox,g.y-oy));ox=g.x;oy=g.y;crossed||=LocationGeometry.blocked(3,g.x,g.y,24);}");
  assert(r("SwampPatriarch.submerged(g)&&maxStep<=166/.72*.045+.001"));
  assert.equal(r("crossed"),wet);
  // Real weapon remains accepted while submerged; frost pauses transit, not
  // the ability to damage. A health threshold may not strand it in the pool.
  r("var hpG=g.hp;hit(g,20,'magic');var frozenPos={x:g.x,y:g.y};g.frozen=.2;var elapsed=g.specialElapsed;updateEnemies(.04)");
  assert(r("g.hp<hpG&&g.x===frozenPos.x&&g.y===frozenPos.y&&g.specialElapsed===elapsed"));
  r("g.frozen=0;while(g.specialActive>0){updateEnemies(.04);crossed||=LocationGeometry.blocked(3,g.x,g.y,24)}");
  assert(r("Math.hypot(g.x-dive.x,g.y-dive.y)<.001&&!LocationGeometry.blocked(3,g.x,g.y,24)&&p.hp===hp&&hits===0"));
  assert.deepEqual(JSON.parse(r("JSON.stringify(dive)")),lock);
  // Alternate unchanged ordinary swamp attack; no extra immediate cast.
  r("var cd=g.attack;g.attack=0;updateEnemies(.016)");
  assert(r("cd>=3.3&&warnings===2&&g.specialKind==='guardianSwamp'&&g.specialZones.length>1"));
  tests.push({viewport:viewport.join("x"),wet,phase,lock,maxStep:r("maxStep"),crossed:r("crossed")});
 }
 // Native endpoint hit: same profile damage once, no invisible contact in
 // transit, then dry emergence/recovery. Position player at endpoint AFTER warning.
 setup(true,1);r("updateEnemies(.016);dive=g.swampDive;while(g.warn>0)updateEnemies(.045);p.x=dive.x;p.y=dive.y;hp=p.hp;var damage=g.specialDamage;while(g.specialActive>0){p.inv=0;updateEnemies(.04)}");
 assert(r("hits===1&&Math.abs(hp-p.hp-damage*(1-p.armor))<1e-6&&Math.hypot(g.x-dive.x,g.y-dive.y)<.001"));
 // Mid-water HP phase threshold must defer until safe dry emergence.
 setup(true,1);r("updateEnemies(.016);while(g.warn>0)updateEnemies(.04);dive=g.swampDive;p.x=dive.x+80;p.y=dive.y;while(g.specialElapsed<.35)updateEnemies(.04);g.hp=g.max*.30;updateEnemies(.04);");
 assert(r("g.phase===1&&SwampPatriarch.submerged(g)"));
 r("while(g.specialActive>0)updateEnemies(.04);updateEnemies(.04)");
 assert(r("g.phase===3&&!LocationGeometry.blocked(3,g.x,g.y,24)&&Math.hypot(g.x-dive.x,g.y-dive.y)<4"));
 // Actual solid monolith cannot be crossed, and landing must remain within
 // guardian arena boundary even if desired target is farther than arena edge.
 setup(true,1);r("var mono=LocationGeometry.cell(3,1,1).blocks.find(q=>q.kind==='bogMonolith');Object.assign(g,{x:mono.x-30,y:mono.y+mono.h/2});var plan=SwampPatriarch.plan(g,{x:mono.x+mono.w+100,y:g.y});");
 assert(r("plan===null||!LocationGeometry.firstBlock(3,plan.ox,plan.oy,plan.dx,plan.dy,24,o=>o.kind!=='bogPool')"));
 r("var ar=GuardianArena.snapshot();var angle=Math.atan2(g.y-ar.y,g.x-ar.x);Object.assign(g,LocationGeometry.free(3,ar.x+Math.cos(angle)*(ar.radius-30),ar.y+Math.sin(angle)*(ar.radius-30),24));plan=SwampPatriarch.plan(g,{x:ar.x+1000*Math.cos(angle),y:ar.y+1000*Math.sin(angle)})");
 assert(r("plan===null||Math.hypot(plan.x-ar.x,plan.y-ar.y)<=ar.radius-25"));
 // Actual Guardian kill still commits existing reward/relic/next map once.
 setup(false,1);r("var priorGold=gold;save.campaign.unlocked[4]=false;hit(g,1e9);completeGuardianVictory()");
 assert(r("state==='over'&&save.relics.bogLantern&&save.campaign.unlocked[4]&&gold>priorGold"));r("var settled=save.gold;finish(true)");assert(r("save.gold===settled"));
 console.log('PASS',viewport.join('x'),'all 3 phases wet/dry, locked vector/no obstacle clipping or contact, visible native ripple, accepted damage/frost, dry recovery, real hit once, threshold defer, monolith/edge, unchanged relic/seal');
}
if(baseroot){
 const b=load(baseroot),c=load(root);
 for(const map of [0,1,2,4,5,6,7])for(let phase=1;phase<=3;phase++){
  const sig=app=>app.run(`main();map=${map};level=1;start();time=1800;p.x=p.y=0;var g=spawnFinalGuardian();g.phase=${phase};var result=[];for(let i=0;i<4;i++){beginGuardianWarning(g);result.push([g.specialKind,g.specialName,g.specialZones,g.specialDamage,g.specialDuration,g.warn]);}JSON.stringify(result)`);
  assert.equal(sig(c),sig(b));
 }
 console.log('PASS 84 exact ordered native warnings of other seven Guardians, all 3 phases, matched pristine .27+contact v2');
}
console.log(JSON.stringify(tests.slice(0,6)));
