const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2],tests=path.join(root,"tests");
const harness=fs.readFileSync(path.join(tests,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,tests);
const trace=[];
for(const viewport of [[390,844],[1024,768]]){
 const a=load(root,viewport),r=a.run;
 for(const covered of [true,false]){
  r(`main();hero=1;map=4;level=0;save.campaign.unlocked.fill(true);start();spawnCD=9999;nextBoss=9999;p.hp=p.max=2000;p.need=1e9;p.cool=1e9;p.inv=0;enemies=[];var wall=LocationGeometry.cell(4,1,1).blocks.find(q=>q.kind==="fortWall"),gate=LocationGeometry.cell(4,1,1).objects.find(q=>q.kind==="fortGate");var x=${covered}?wall.x+wall.w/2:gate.x+gate.w/2;var archer={x,y:wall.y-27,type:26,big:false,speed:45,damage:12,hp:500,max:500,dead:false,hit:0,bladeCD:0,attackAnim:0,shieldFlash:0,nightCD:0,shootCD:99};enemies=[archer];p.x=x;p.y=wall.y+wall.h+60;var pre={hp:p.hp,blocked:!!LocationGeometry.projectileBlock(map,archer.x,archer.y,p.x-archer.x,p.y-archer.y,1)};var raw=NightRules.attack('siegeBolt',1,archer,p,0);updateEnemies(.016);var warning={warn:archer.nightWarn,zones:archer.nightZones,origin:{x:archer.nightOX,y:archer.nightOY}};while(archer.nightWarn>0)updateEnemies(.04);while(archer.nightActive>0){p.inv=0;updateEnemies(.04);}var post={hp:p.hp,hit:archer.nightHit,duration:archer.nightDuration};`);
  const result=JSON.parse(r("JSON.stringify({pre,warning,post})"));assert.equal(result.pre.blocked,covered);assert.equal(result.warning.warn,1.12);
  assert.equal(result.post.duration,r("Math.max(...raw.map(q=>q.t+q.d))"));
  if(covered){assert.equal(result.post.hp,result.pre.hp);assert(result.warning.zones.length===1&&result.warning.zones[0].len<27);}
  else{assert.equal(result.post.hp,1987.52);assert.equal(r("JSON.stringify(warning.zones.map(({fired,...q})=>q))"),r("JSON.stringify(raw)"));}
  trace.push({viewport:viewport.join("x"),covered,...result});
 }
 // Native final and recurring fortress guardian: strip from same origin clips
 // at actual wall, falling discs and original attack duration unchanged.
 r("main();map=4;level=0;start();time=1800;nextBoss=1800;var wall=LocationGeometry.cell(4,1,1).blocks.find(q=>q.kind==='fortWall');p.x=wall.x+wall.w/2;p.y=wall.y+wall.h+55;var g=spawnFinalGuardian();Object.assign(g,{x:p.x,y:wall.y-35});");
 for(let phase=1;phase<=3;phase++){
  r(`g.phase=${phase};g.guardianAttackSerial=0;var serial=g.guardianAttackSerial,raw=GuardianRules.attack(g.guardianProfile.kind,g.phase,g,p,serial);beginGuardianWarning(g)`);
  assert.equal(r("JSON.stringify(g.specialZones.filter(q=>q.shape!=='strip'))"),r("JSON.stringify(raw.filter(q=>q.shape!=='strip'))"));
  assert.equal(r("g.specialDuration"),r("Math.max(...raw.map(q=>q.t+q.d))"));
  assert(r("g.specialZones.filter(q=>q.shape==='strip').length>0&&g.specialZones.filter(q=>q.shape==='strip').every(q=>q.len<205)"));
 }
 // An authored gate, existing flag, three mixed native defenders. Real
 // formation, rally, legal physical travel and explicit flag recovery.
 function quest(){r("main();hero=1;map=4;level=0;start();encounterPlan=null;spawnCD=9999;nextBoss=9999;p.hp=p.max=2000;p.need=1e9;p.cool=1e9;p.inv=0;var q=sideQuest;var s=q.fortress;Object.assign(p,{x:q.x,y:q.y});sideQuestInteraction();resolveSideQuest(q.id,true);sideQuestUpdate(.04)");}
 for(const pathName of ["front","flank"]){
  quest();assert(r("q.targets.map(e=>e.type).join(',')==='25,26,28'&&s.gate.kind==='fortGate'&&q.targets.every(e=>FortressSiege.hold(e))"));
  assert(r("['front','flank'].every(k=>s[k].every((v,i,a)=>!LocationGeometry.blocked(4,v.x,v.y,12)&&(!i||!LocationGeometry.firstBlock(4,a[i-1].x,a[i-1].y,v.x-a[i-1].x,v.y-a[i-1].y,12))))"));
  r("var banner=q.targets[2],arbalest=q.targets[1];banner.nightCD=0;updateEnemies(.016);var rallyTarget=banner.nightSupportTarget;while(banner.nightWarn>0)updateEnemies(.04)");
  assert(r("rallyTarget===arbalest&&arbalest.nightRallyUntil>time"));
  // Drive native joystick around exact chosen waypoints. No position
  // writes between entry and flag; native collision and active combat.
  r(`var steps=0;for(const pt of s.${pathName})for(let i=0;i<500&&dist(p,pt)>8;i++){const dx=pt.x-p.x,dy=pt.y-p.y,n=Math.hypot(dx,dy);mx=dx/n;my=dy/n;keys={};updatePlayer(.04);updateEnemies(.04);sideQuestUpdate(.04);steps++;if(p.hp<=0)throw Error('fixture died');}`);
  assert(r("s.breached&&dist(p,s.flag)<10&&steps>0"));assert.equal(r("s.breach"),pathName==="front"?"gate":"flank");
  assert(r("!q.rewarded&&gold===0"));
  // Native kill path: all three are real enemies, but completion is held
  // until physical flag and one 1.2s uninterrupted capture.
  r("p.crit=0;for(const e of q.targets)hit(e,1e9);sideQuestUpdate(.04)");
  assert(r("s.ready&&!q.rewarded&&q.phase==='active'&&gold===0"));
  r("for(let i=0;i<31;i++)sideQuestUpdate(.04)");
  assert(r("s.cap&&q.rewarded&&q.phase==='done'&&gold===Economy.amount(35)"));
  r("var reward=gold;sideQuestUpdate(.04);sideQuestGrant(q)");assert.equal(r("gold"),r("reward"));
  assert(r("!save.campaign.cleared[4]&&!save.relics.cinderStandard"));
 }
 // Partial objective, partial hold and retired (not killed) target:
 // no capture progress/reward until every actual quest kill is credited.
 quest();r("Object.assign(p,s.flag);for(let i=0;i<35;i++)sideQuestUpdate(.04)");assert(r("s.capture===0&&!q.rewarded&&gold===0"));
 r("p.crit=0;hit(q.targets[0],1e9);hit(q.targets[1],1e9);for(let i=0;i<35;i++)sideQuestUpdate(.04)");assert(r("s.capture===0&&!s.ready&&!q.rewarded&&gold===0"));
 r("hit(q.targets[2],1e9);for(let i=0;i<15;i++)sideQuestUpdate(.04)");assert(r("s.ready&&s.capture>.5&&s.capture<1.2&&!q.rewarded"));
 r("p.x+=45;sideQuestUpdate(.04)");assert(r("s.capture===0&&!q.rewarded"));
 r("Object.assign(p,s.flag);for(let i=0;i<31;i++)sideQuestUpdate(.04)");assert(r("q.rewarded&&gold===Economy.amount(35)"));
 quest();r("p.crit=0;hit(q.targets[0],1e9);hit(q.targets[1],1e9);retireEnemy(q.targets[2]);Object.assign(p,s.flag);for(let i=0;i<35;i++)sideQuestUpdate(.04)");assert(r("q.targets.every(e=>e.dead)&&!q.targets[2].questKilled&&!q.rewarded&&s.capture===0&&gold===0"));
 r("time=q.deadline+.01;sideQuestUpdate(.04)");assert(r("q.phase==='failed'&&gold===0&&!q.rewarded"));
 quest();r("p.x=q.x+600;sideQuestUpdate(.04)");assert(r("q.phase==='failed'&&q.targets.every(e=>e.dead)&&gold===0"));
 quest();r("p.hp=0;sideQuestCancel()");assert(r("q.phase==='failed'&&q.targets.every(e=>e.dead)&&gold===0"));
 console.log('PASS',viewport.join('x'),'actual arbalest wall/gate, original duration & open damage, guardian strips/discs, legal joystick front/flank, mixed defenders/rally, standard capture/reward once, death/abandon');
}
if(baseline){
 const a=load(root),b=load(baseline);
 // Compare actual pure geometry and warning state for every non-Fortress
 // late species; no cover rule leaks across maps or elemental/disc attacks.
 for(const id of [21,22,23,24,29,30,31,32,33,34,35,36,37,38,39,40]){
  const sig=app=>app.run(`main();map=${3+Math.floor((id-21)/4)};start();var auditDef=NightRules.defs[${id}],auditE={x:0,y:0,type:${id},big:false,dead:false};p.x=110;p.y=20;nightStart(auditE,auditDef,p);JSON.stringify({zones:auditE.nightZones,warn:auditE.nightWarn,tx:auditE.nightTX,ty:auditE.nightTY,kind:auditE.nightKind})`);
  assert.equal(sig(a),sig(b));
 }
 console.log('PASS 16 non-Fortress native species warning signatures exact');
}
console.log(JSON.stringify(trace));
