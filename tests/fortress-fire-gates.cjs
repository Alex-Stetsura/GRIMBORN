const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',h+';return load;')(require,__dirname);
let results=[];
for(const viewport of [[390,844],[844,390]]){
 const a=load(root,viewport),r=a.run;
 r("var gateHits=0;GameEvents.on('player:hurt',q=>{if(q.kind==='boss-special')gateHits++});");
 function setup(hero,phase,angle=0,serial=1,distance=135){r(`main();hero=${hero};map=4;level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.hp=p.max=2000;p.regen=0;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:${distance}*Math.cos(${angle}),y:${distance}*Math.sin(${angle}),phase:${phase},hp:g.max*(${phase}===1?1:${phase}===2?.5:.2),attack:0,guardianAttackSerial:${serial}});GuardianArena.reset();GuardianArena.begin(g);Object.assign(g,{x:${distance}*Math.cos(${angle}),y:${distance}*Math.sin(${angle})});var raw=GuardianRules.attack(g.guardianProfile.kind,g.phase,g,p,${serial}),duration=Math.max(...raw.map(q=>q.t+q.d)),hp=p.hp;gateHits=0;beginGuardianWarning(g);`)}
 for(const hero of [0,2])for(const phase of [2,3])for(const hz of [22,60])for(const angle of [0,Math.PI/2]){
  const dt=1/hz;setup(hero,phase,angle);assert(r("g.specialKind==='guardianFortressGates'&&g.specialName==='ОГНЕННЫЕ ВОРОТА'&&g.specialDuration===duration&&g.specialZones.every(q=>q.shape==='disc')&&g.specialZones.some(q=>q.gateBeat===2&&q.x===0&&q.y===0)&&new Set(g.specialZones.map(q=>q.gateBeat)).size===3"));
  assert(r("Math.abs(Math.max(...g.specialZones.map(q=>q.t+q.d))-duration)<1e-8&&g.warn===1.30-(g.phase-1)*.04"));
  // Standing through the marked converging waves takes one actual special hit,
  // even when normal invulnerability is deliberately cleared for this fixture.
  r(`var before=JSON.stringify(g.specialZones),steps=0;while(g.warn>0||g.specialActive>0){p.inv=0;updateEnemies(${dt});if(++steps>250)throw Error('timing loop')}`);assert(r('gateHits===1&&g.specialHit&&p.hp<hp'));
  const loss=r('hp-p.hp');
  // Native legal joystick exit, sideways relative to the locked target axis.
  // No coordinate write after the initial controlled arena; attack zones stay put.
  setup(hero,phase,angle);r(`mx=Math.cos(${angle}+Math.PI/2);my=Math.sin(${angle}+Math.PI/2);var loadZones=JSON.stringify(g.specialZones),startX=p.x,startY=p.y,i=0;while(g.warn>0||g.specialActive>0){updatePlayer(${dt});updateEnemies(${dt});if(++i>250)throw Error('timing loop')}`);
  assert(r('gateHits===0&&p.hp===hp&&Math.hypot(p.x-startX,p.y-startY)>90'),r('JSON.stringify({gateHits,hp,current:p.hp,x:p.x,y:p.y})'));
  assert(r('JSON.stringify(g.specialZones.map(({fired,...q})=>q))===loadZones'));
  results.push({viewport,hero,phase,hz,angle,loss,runEscape:r('Math.hypot(p.x-startX,p.y-startY)')});
 }
 // Genuine close melee start (40 world units). The marked side exit
 // avoids the new hit and ordinary contact even before the boss moves.
 for(const angle of [0,Math.PI/2])for(const phase of [2,3]){
  setup(0,phase,angle,1,40);assert(r("g.specialKind==='guardianFortressGates'"));
  r(`mx=Math.cos(${angle}+Math.PI/2);my=Math.sin(${angle}+Math.PI/2);var k=0;while(g.warn>0||g.specialActive>0){updatePlayer(1/22);updateEnemies(1/22);if(++k>170)throw Error('close escape loop')}`);
  assert(r('gateHits===0&&p.hp===hp&&Math.hypot(p.x,p.y)>90'));
 }
 // Phase I and even II/III casts retain exact old fan + clipped geometry;
 // each new cast is otherwise alternated and does not change hit cooldown.
 for(const phase of [1,2,3]){setup(0,phase,0,0);assert(r("g.specialKind==='guardianFortress'&&JSON.stringify(g.specialZones)===JSON.stringify(FortressSiege.clip(g.guardianProfile.kind,raw,g,4))"));}
 // Existing real wall separates player/Marshal, line attack is blocked but
 // the expressly marked overhead center remains an actual falling impact.
 setup(0,2);r("var wall=LocationGeometry.cell(4,1,1).blocks.find(q=>q.kind==='fortWall');GuardianArena.reset();Object.assign(p,{x:wall.x+wall.w/2,y:wall.y+wall.h+60});GuardianArena.begin(g);Object.assign(g,{x:p.x,y:wall.y-55,guardianAttackSerial:1});beginGuardianWarning(g);var throughWall=!!LocationGeometry.projectileBlock(4,g.x,g.y,p.x-g.x,p.y-g.y,1)");
 assert(r("throughWall&&g.specialKind==='guardianFortressGates'&&g.specialZones.some(q=>q.gateBeat===2&&q.x===p.x&&q.y===p.y)"));
 r("while(g.warn>0||g.specialActive>0){p.inv=0;updateEnemies(.04)}");assert(r('gateHits===1'));
 // Attack does not home as player walks. A real phase interruption clears
 // the old pattern, and stationary freeze pauses the warning normally.
 setup(0,2);r("var immobile=JSON.stringify(g.specialZones),w=g.warn;g.frozen=.5;updateEnemies(.1)");assert(r('g.warn===w'));r("g.frozen=0;mx=1;my=0;updatePlayer(.08);updateEnemies(.08)");assert(r('JSON.stringify(g.specialZones)===immobile&&g.warn<w'));r('g.hp=g.max*.2;updateEnemies(.04)');assert(r('g.phase===3&&g.warn===0&&g.specialActive===0'));
 // Real pause state freezes warning and resumes once, death before the
 // attack never unlocks the relic or clears the region.
 setup(0,2);r('var pausedWarn=g.warn,pausedTime=time;pause();update(.5)');assert(r("state==='pause'&&g.warn===pausedWarn&&time===pausedTime"));r('resume();update(.04)');assert(r("state==='play'&&g.warn<pausedWarn&&time>pausedTime"));
 setup(0,2);r('p.hp=0;update(.04)');assert(r("state==='over'&&!save.relics.cinderStandard&&!save.campaign.cleared[4]"));
 // Cramped/slow setup with no safe walking path must fall back, no impossible barrage.
 setup(0,2);r('p.speed=0;g.guardianAttackSerial=1;beginGuardianWarning(g)');assert(r("g.specialKind==='guardianFortress'"));
 setup(0,2);const trace=a.capture(()=>r('bossSpecialShape(g,1,false)'));assert(trace.includes('arc')&&trace.includes('#ffd394')&&!trace.includes('NaN'));
 // Phase transitions and real death/victory use existing once-only reward.
 r('save.campaign.unlocked[5]=false;var old=gold;hit(g,1e9);completeGuardianVictory();var newGold=gold;completeGuardianVictory()');assert(r("state==='over'&&save.relics.cinderStandard&&save.campaign.unlocked[5]&&gold===newGold&&newGold>old"));
}
let unchanged=0;
if(process.argv[2]){
 const old=load(path.resolve(process.argv[2])).run,next=load(root).run;
 const sig=(r,map,phase,serial)=>r(`main();hero=0;map=${map};level=0;save.campaign.unlocked.fill(true);start();spawnCD=nextBoss=9999;p.hp=p.max=2000;p.need=p.cool=1e9;p.inv=0;enemies=[];p.x=p.y=0;time=1800;var g=spawnFinalGuardian();Object.assign(g,{x:135,y:0,phase:${phase},hp:g.max*(${phase}===1?1:${phase}===2?.5:.2),attack:0,guardianAttackSerial:${serial}});beginGuardianWarning(g);JSON.stringify({name:g.specialName,kind:g.specialKind,damage:g.specialDamage,duration:g.specialDuration,warn:g.warn,zones:g.specialZones})`);
 for(const map of [0,1,2,3,5,6,7])for(const phase of [1,2,3])for(const serial of [0,1,2,3]){assert.equal(sig(old,map,phase,serial),sig(next,map,phase,serial),`unrelated guardian map ${map} phase ${phase} serial ${serial}`);unchanged++;}
}
console.log(JSON.stringify({results,closeMeleeEscape:true,wallOverhead:true,originalFanExact:true,locked:true,frozen:true,phaseCancel:true,pause:true,deathClean:true,terrainFallback:true,rewardOnce:true,unchangedGuardianSignatures:unchanged},null,2));
