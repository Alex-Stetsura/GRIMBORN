const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
function init(a){a.run("var specialHits=0;GameEvents.on('player:hurt',q=>{if(q.kind==='boss-special')specialHits++});");return a.run;}
function setup(r,phase,serial=1,map=7){
 r(`main();hero=1;map=${map};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.hp=p.max=2000;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:135,y:0,phase:${phase},hp:g.max*(${phase}===1?1:${phase}===2?.5:.2),attack:0,guardianAttackSerial:${serial}});specialHits=0;var expected=GuardianRules.attack(g.guardianProfile.kind,g.phase,g,p,${serial}),duration=Math.max(...expected.map(q=>q.t+q.d));updateEnemies(.016);expected=GuardianRules.attack(g.guardianProfile.kind,g.phase,{x:g.specialOX,y:g.specialOY},p,${serial});var hp=p.hp;`);
}
const results=[];
for(const viewport of [[390,844],[1024,768]]){
 const a=load(root,viewport),r=init(a);const phases=[];
 setup(r,1,1);assert(r("g.abyssJudgment===null&&g.specialKind==='guardianAbyss'&&JSON.stringify(g.specialZones)===JSON.stringify(expected)"),r("JSON.stringify({j:g.abyssJudgment,k:g.specialKind,z:g.specialZones,expected})"));
 setup(r,2,0);assert(r("g.abyssJudgment===null&&g.specialKind==='guardianAbyss'&&JSON.stringify(g.specialZones)===JSON.stringify(expected)"),r("JSON.stringify({j:g.abyssJudgment,k:g.specialKind,z:g.specialZones,expected})"));
 for(const [phase,serial] of [[2,1],[3,1],[3,3]]){
  setup(r,phase,serial);
  assert(r("g.specialKind==='guardianAbyssJudgment'&&g.abyssJudgment&&!g.abyssJudgment.locked&&g.specialDuration===duration"));
  assert.equal(r("g.specialZones.length"),phase===3?12:6);
  assert(r('g.specialZones.every(q=>q.w===3.05&&q.len>0)'));
  assert.equal(r('g.warnMax'),1.30-(phase-1)*.04);
  const trace=a.capture(()=>r('bossSpecialShape(g,1,false)'));
  assert(trace.includes('ellipse')&&trace.includes('#c89af1')&&!trace.includes('NaN'));
  r('var oldAngle=g.abyssJudgment.angle;p.y=38;updateEnemies(.04)');
  assert(r('g.abyssJudgment.angle!==oldAngle&&!g.abyssJudgment.locked'));
  r("while(!g.abyssJudgment.locked)updateEnemies(.04);var locked=JSON.stringify(g.specialZones),lockedAngle=g.abyssJudgment.angle;p.y=70;updateEnemies(.04)");
  assert(r('JSON.stringify(g.specialZones)===locked&&g.abyssJudgment.angle===lockedAngle'));
  assert(r('g.warn>0.5'));
  // Staying on the locked main ray receives exactly one hit, even across beats.
  setup(r,phase,serial);r("while(!g.abyssJudgment.locked)updateEnemies(.04);var at=g.specialZones[2];Object.assign(p,{x:at.x+Math.cos(at.a)*90,y:at.y+Math.sin(at.a)*90});while(g.warn>0||g.specialActive>0){p.inv=0;updateEnemies(.04)}");
  assert(r('specialHits===1&&g.specialHit'));
  const damage=r('hp-p.hp');
  setup(r,phase,serial);r('while(!g.abyssJudgment.locked)updateEnemies(.04);mx=0;my=1;var x0=g.x,y0=g.y;while(g.warn>0||g.specialActive>0){updatePlayer(.04);updateEnemies(.04)}');
  assert(r('specialHits===0&&p.hp===hp&&p.y>40&&g.x===x0&&g.y===y0'),r('JSON.stringify({specialHits,hp,current:p.hp,y:p.y,gx:g.x,gy:g.y,x0,y0})'));
  phases.push({phase,serial,damage,lockSeconds:0.66});
 }
 // In phase III the second beam is live, not decorative, but both beats share one hit.
 setup(r,3,1);r("while(!g.abyssJudgment.locked)updateEnemies(.04);var first=g.specialZones.find(q=>q.beat===0&&q.lane===2),echo=g.specialZones.find(q=>q.beat===1&&q.lane===2),pt=(q)=>({x:q.x+Math.cos(q.a)*85,y:q.y+Math.sin(q.a)*85});Object.assign(p,pt(first));while(g.warn>0)updateEnemies(.04);while(g.specialActive>0){if(g.specialElapsed>=echo.t-.04)Object.assign(p,pt(echo));p.inv=0;updateEnemies(.04)}");
 assert(r('specialHits===1&&g.specialHit'));
 setup(r,3,1);r("while(!g.abyssJudgment.locked)updateEnemies(.04);var echo=g.specialZones.find(q=>q.beat===1&&q.lane===2);Object.assign(p,{x:echo.x+Math.cos(echo.a)*85,y:echo.y+Math.sin(echo.a)*85});while(g.warn>0)updateEnemies(.04);while(g.specialElapsed<echo.t-.05)updateEnemies(.04)");
 assert(r('specialHits===0'));r('while(g.specialActive>0){p.inv=0;updateEnemies(.04)}');assert(r('specialHits===1'));
 // Real stone obstructs every ray to the player. Rift gaps are not cover.
 setup(r,2,1);r("var col=LocationGeometry.cell(7,0,0).blocks.find(q=>q.kind==='abyssColumn');GuardianArena.reset();Object.assign(p,{x:col.x+col.w+45,y:col.y+col.h/2});GuardianArena.begin(g);Object.assign(g,{x:col.x-100,y:p.y,guardianAttackSerial:1});beginGuardianWarning(g);var full=g.specialZones.map(q=>q.len);");
 assert(r("g.specialKind==='guardianAbyssJudgment'&&g.specialZones.length===6&&Math.max(...full)<100&&LocationGeometry.projectileBlock(7,g.x,g.y,p.x-g.x,p.y-g.y,0)"));
 r('var safeHp=p.hp;specialHits=0;while(g.warn>0||g.specialActive>0)updateEnemies(.04)');
 assert(r('specialHits===0&&p.hp===safeHp'));
 // Same setup over a real abyss rift: beam must cross it, unlike ground movement.
 setup(r,2,1);r("var gap=LocationGeometry.cell(7,0,0).blocks.find(q=>q.kind==='abyssRift');GuardianArena.reset();Object.assign(p,{x:gap.x+gap.w+20,y:gap.y+gap.h/2});GuardianArena.begin(g);Object.assign(g,{x:gap.x-30,y:p.y,guardianAttackSerial:1});beginGuardianWarning(g);");
 assert(r("g.specialKind==='guardianAbyssJudgment'&&LocationGeometry.firstBlock(7,g.x,g.y,p.x-g.x,p.y-g.y,0)&&!LocationGeometry.projectileBlock(7,g.x,g.y,p.x-g.x,p.y-g.y,0)&&g.specialZones.some(q=>insideBossZone(q,p.x,p.y))"));
 // Arena boundary samples check all actual lane endpoints.
 setup(r,3,1);r("var ar=GuardianArena.snapshot(),edge=0;for(let i=0;i<48;i++){const a=i*Math.PI*2/48;Object.assign(p,{x:ar.x+Math.cos(a)*435,y:ar.y+Math.sin(a)*435});if(LocationGeometry.blocked(7,p.x,p.y,12))continue;Object.assign(g,{x:ar.x+Math.cos(a)*300,y:ar.y+Math.sin(a)*300});const j=abyssJudgment(g,1,duration);if(!j)continue;g.abyssJudgment=j;updateAbyssJudgment(g,.65);edge++;for(const q of g.specialZones){const x=q.x+Math.cos(q.a)*q.len,y=q.y+Math.sin(q.a)*q.len;if(Math.hypot(x-ar.x,y-ar.y)>ar.radius+.01||![x,y,q.w,q.a].every(Number.isFinite))throw Error('edge');}}");
 assert(r('edge>=30'));const edge=r('edge');
 setup(r,2,1);r("g.hp=g.max*.2;updateEnemies(.04)");assert(r("g.phase===3&&g.warn===0&&g.specialActive===0&&g.abyssJudgment===null"));
 setup(r,2,1);r("var oldGold=gold;hit(g,1e9);completeGuardianVictory();var newGold=gold;completeGuardianVictory()");
 assert(r("state==='over'&&save.relics.firstEmber&&gold===newGold&&newGold>oldGold&&g.abyssJudgment===null&&CampaignStory.isCleared(7)&&CampaignStory.ending()===null"));
 results.push({viewport,phases,terrainCover:true,riftTransparent:true,edge,interrupt:true,echoOnly:true,sharedHitCap:true,endingPreserved:true});
}
let signatures=0;
if(baseline){
 const a=init(load(root)),b=init(load(baseline));
 for(const map of [0,1,2,3,4,5,6])for(let phase=1;phase<=3;phase++)for(let serial=0;serial<4;serial++){
  setup(a,phase,serial,map);setup(b,phase,serial,map);
  const sig="JSON.stringify({kind:g.specialKind,name:g.specialName,zones:g.specialZones,damage:g.specialDamage,duration:g.specialDuration,warn:g.warn})";
  assert.equal(a(sig),b(sig));signatures++;
 }
}
console.log(JSON.stringify({results,otherGuardianSignatures:signatures},null,2));
