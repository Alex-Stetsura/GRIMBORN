const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
assert.equal(r('GuardianRules.profiles.length'),8);
const paths=new Set();
for(let m=3;m<=7;m++){
 const first=21+(m-3)*4;
 r(`main();map=${m};level=0;start();encounterPlan=null;time=300;for(let i=0;i<100;i++)spawn();`);
 assert(r(`enemies.every(e=>NightRules.roster(${m}).includes(e.type))&&enemies.filter(e=>e.type===${first+3}).length<=1`));
 r(`enemies=[];for(let i=${first};i<=${first+3};i++)spawn(false,i);spawn(false,${first+3});`);
 assert(r('enemies.length===4'));assert(r(`enemies.every(e=>e.speed===NightRules.defs[e.type].stats[1])`));
 r('spawn(true);spawn(true)');assert(r(`activeBosses().map(e=>e.type).join(",")==="${first},${first+1}"`));
 r('p.hp=p.max=1e8;p.cool=1e8;p.need=1e8;time=1800;nextBoss=1800;spawnFinalGuardian();');
 assert(r(`guardianRun.enemy.guardianMap===${m}&&activeBosses().length===3`));
 for(let ph=1;ph<=3;ph++){
  r(`guardianRun.enemy.phase=${ph};beginGuardianWarning(guardianRun.enemy)`);
  if(m===6&&ph===2){
   // The current Necropolis phase-two action is a one-use physical summoning
   // ritual, not a damage disc. Assert both real typed locations and release.
   assert(r('guardianRun.enemy.specialKind==="guardianNecropolisRitual"&&guardianRun.enemy.warn>=1.2&&guardianRun.enemy.specialZones.length===0&&guardianRun.enemy.royalTombs.length===2'));
   assert(r('(()=>{const e=guardianRun.enemy,ar=GuardianArena.snapshot(),q=e.royalTombs;return q.map(t=>t.type).join()=== "33,34"&&dist(q[0],q[1])>=100&&q.every(t=>Number.isFinite(t.x)&&Number.isFinite(t.y)&&Math.hypot(t.x-ar.x,t.y-ar.y)<=ar.radius-28&&!LocationGeometry.blocked(map,t.x,t.y,23)&&!LocationGeometry.firstBlock(map,t.x,t.y,p.x-t.x,p.y-t.y,11)&&dist(t,e)>=80)})()'));
   paths.add(r('JSON.stringify({kind:guardianRun.enemy.specialKind,types:guardianRun.enemy.royalTombs.map(t=>t.type)})'));
   r('var expectedRoyal=guardianRun.enemy.royalTombs.map(t=>({...t}));releaseRoyalRetainers(guardianRun.enemy)');
   assert(r('guardianRun.enemy.royalRitualUsed&&!guardianRun.enemy.royalTombs&&enemies.filter(t=>t.royalRetainer).length===2&&expectedRoyal.every(q=>enemies.some(t=>t.royalRetainer&&!t.big&&!t.dead&&t.type===q.type&&t.x===q.x&&t.y===q.y&&t.frozen===1.1))'));
  }else{
   assert(r('guardianRun.enemy.specialZones.length>0&&guardianRun.enemy.warn>=1.2'));
   paths.add(r('JSON.stringify(guardianRun.enemy.specialZones.map(({shape,t,d,r,len,w,arc})=>({shape,t,d,r,len,w,arc})))'));
  }
 }
 r('hit(guardianRun.enemy,1e9);completeGuardianVictory()');assert(r('state==="over"&&save.relics[guardianRun.enemy.guardianProfile.relic]'));
}
assert.equal(paths.size,15);
r('main();map=3;start();p.hp=p.max=1000;p.crit=0;let eventHits=[];GameEvents.on("enemy:attack",e=>eventHits.push(e.attackKind));let dummy={type:21,x:p.x-100,y:p.y,hp:100,max:100,dead:false,big:false,speed:53,damage:10};enemies=[dummy];');
for(const id of [21,22,23,25,26,27,29,30,31,33,34,35,37,38,39,40]){
 r(`map=${3+Math.floor((id-21)/4)};Object.assign(dummy,{type:${id},x:p.x-80,y:p.y,nightCD:0,nightDash:0,nightWarn:0,nightActive:0,damage:10});var nightDefT=NightRules.defs[${id}];nightStart(dummy,nightDefT,p);moveNight(dummy,nightDefT.warn+.01,80,1,0);`);
 assert(r(`eventHits.includes("night-"+NightRules.defs[${id}].kind+"-warn")&&eventHits.includes("night-"+NightRules.defs[${id}].kind)`));
}
r('main();map=3;start();time=400;p.hp=p.max=1000;let healer={type:32,x:0,y:0,dead:false,big:false};let ally={type:29,x:40,y:0,hp:10,max:100,dead:false,big:false};map=5;p.x=40;p.y=0;enemies=[healer,ally];nightStart(healer,NightRules.defs[32],p);moveNight(healer,1.3,100,1,0);');
assert(r('ally.hp===10&&healer.nightCD===7&&nightCenserFieldFactor()===.45&&NightHazards.some(q=>q.kind==="incense"&&q.radius===38)'));r('resetNightHazards()');
r('map=3;healer.type=24;ally.type=21;ally.hp=100;nightStart(healer,NightRules.defs[24],ally);moveNight(healer,1.3,100,1,0)');assert(r('ally.nightWardUntil>time&&nightEnemyProtection(ally,100)===70'));
r('map=4;healer.type=28;ally.type=25;nightStart(healer,NightRules.defs[28],ally);moveNight(healer,1.3,100,1,0)');assert(r('nightEnemyDamageFactor(ally)===1.2'));
r('map=6;healer.type=36;ally.type=33;ally.nightWardUntil=0;nightStart(healer,NightRules.defs[36],ally);moveNight(healer,1.3,100,1,0)');assert(r('ally.nightShield===20&&nightEnemyProtection(ally,12)===0&&ally.nightShield===8'));
r('map=7;healer.type=40;p.x=40;p.y=0;p.inv=0;p.burst=0;nightStart(healer,NightRules.defs[40],p);moveNight(healer,1.3,100,1,0)');assert(r('nightPlayerDamageFactor()===.75'));r('time+=3');assert(r('nightPlayerDamageFactor()===1'));
r('for(let i=0;i<60;i++)nightField({x:p.x,y:p.y,r:20,t:0},NightRules.defs[22],{damage:8});updateNightHazards(.04)');assert(r('NightHazards.length===24&&nightSlowFactor()===.76'));
r('updateNightHazards(4)');assert(r('NightHazards.length===0'));
r('main();map=3;start();p.relic={id:"silentBell",nightRelicReadyAt:0};p.hp=p.max=100;p.inv=0;takeDamage(50);');assert(r('p.hp===100&&p.relic.nightRelicReadyAt===60'));
r('p.inv=0;takeDamage(50)');assert(r('p.hp<100'));
r('p.relic={id:"bogLantern"}');assert(r('nightRelicIncomingFactor({kind:"acid"})===.70&&nightRelicIncomingFactor({kind:"contact"})===1'));
r('p.relic={id:"cinderStandard",nightBuffUntil:time+12}');assert(r('nightRelicDamageFactor()===1.18'));
r('p.relic={id:"graveCrown",nightRelicReadyAt:0};let foe={type:21,x:p.x+10,y:p.y,dead:false,big:false};enemies=[foe];p.dash=0;dash()');assert(r('foe.relicSlowUntil===time+2&&p.relic.nightRelicReadyAt===time+30'));
r('p.relic={id:"firstEmber",nightKills:49};let victim={type:21,x:p.x+20,y:p.y,hp:1000,max:1000,dead:false,big:false};enemies=[victim];GameEvents.emit("enemy:death",{type:21,dead:true,big:false});');assert(r('victim.hp<1000&&p.relic.nightKills===0'));
console.log("PASS five map pools and recurring/final guardians, 15 distinct final phase geometries, 16 attack warnings/casts, three actual ally support effects + local incense + weakness, bounded field slow/expiry and five relic effects");
