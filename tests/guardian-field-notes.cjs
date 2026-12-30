const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
function appFor(land,view=[390,844]){
 const a=load(root,view),r=a.run;a.resetSeed();r(`main();save.campaign.unlocked.fill(true);hero=0;map=${land};level=0;startNormalRun(false);encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;p.hp=p.max=3000;p.need=p.cool=1e9;p.crit=0;var before=JSON.stringify(save);time=1799.99;update(.04);var g=guardianRun.enemy,dt=.04;var castTrace=[];GameEvents.on("boss:warn",e=>{if(e===g)castTrace.push({phase:e.phase,kind:e.specialKind,serial:e.guardianAttackSerial});});function step(){update(dt)}
 function legal(v){const ar=GuardianArena.snapshot();return Math.hypot(v.x-ar.x,v.y-ar.y)<=ar.radius-20&&!LocationGeometry.blocked(map,v.x,v.y,12);}
 function pointIn(z){if(z.shape==="disc")return{x:z.x,y:z.y};if(z.shape==="strip")return{x:z.x+Math.cos(z.a)*z.len*.5,y:z.y+Math.sin(z.a)*z.len*.5};return{x:z.x+Math.cos(z.a)*(z.r-z.w*.5),y:z.y+Math.sin(z.a)*(z.r-z.w*.5)};}
 function stayClear(){
  if(!g.specialZones?.length)return;
  if(legal(p)&&!g.specialZones.some(z=>insideBossZone(z,p.x,p.y)))return;
  let ar=GuardianArena.snapshot(),pts=[];
  for(let dist of [35,70,105,145,185,240,290,360])for(let i=0;i<32;i++){let b=i*Math.PI/16;let v={x:ar.x+Math.cos(b)*dist,y:ar.y+Math.sin(b)*dist};if(legal(v)&&!g.specialZones.some(z=>insideBossZone(z,v.x,v.y))&&Math.hypot(g.x-v.x,g.y-v.y)>38)pts.push(v);}
  if(!pts.length)throw Error("no legal test clear point");pts.sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y));Object.assign(p,pts[0]);
 }
 function moveInside(){
  const z=g.specialZones.find(v=>legal(pointIn(v)));if(!z)return false;Object.assign(p,pointIn(z));return true;
 }
 function cast(mode="clear"){
  let n=0;while(g.warn<=0&&g.specialActive<=0&&n++<1000){if(Math.hypot(g.x-p.x,g.y-p.y)>245){const v=LocationGeometry.free(map,g.x+85,g.y+70,12);if(legal(v))Object.assign(p,v);}if(map===7&&Math.hypot(g.x-p.x,g.y-p.y)<85){for(let i=0;i<16;i++){const ang=i*Math.PI/8,v={x:g.x+Math.cos(ang)*130,y:g.y+Math.sin(ang)*130};if(legal(v)&&!LocationGeometry.firstBlock(map,g.x,g.y,v.x-g.x,v.y-g.y,0)){Object.assign(p,v);break;}}}step();}
  if(n>=1000)throw Error("no actual warning");
  const phase=g.phase,serial=g.guardianAttackSerial;let contactAttempt=false;
  while(g.warn>0&&n++<1300){if(mode==="clear")stayClear();else {if(moveInside())contactAttempt=true;if(mode==="shield")p.inv=999;}step();}
  while(g.specialActive>0&&n++<1700&&state==="play"){
   if(mode==="clear")stayClear();else {
    const next=Math.min(g.specialDuration,g.specialElapsed+dt),actual=g.specialZones.filter(z=>z.t<=next&&z.t+z.d>=g.specialElapsed);
    const z=actual.find(v=>legal(pointIn(v)));if(z){Object.assign(p,pointIn(z));contactAttempt=true;}if(mode==="shield")p.inv=999;
   }step();
  }
  if(n>=1700)throw Error("actual cast did not finish");
  const kind=g.specialKind==="guardianCathedralResonance"&&g.cathedralResonance?.reverse?"guardianCathedralResonanceReverse":g.specialKind;
  return {phase,kind,serial,hit:g.specialHit,contactAttempt,completed:g.specialActive===0&&g.specialElapsed>=g.specialDuration};
 }
 function phaseTo(target){if(target===3&&g.rootHearts)for(const pt of GuardianTransformations.targets().slice())hit(pt,pt.hp,"normal");const want=target===2?.55:.25;hit(g,Math.max(1,g.hp-g.max*want),"normal",{terrainDamage:true});while(g.phase<target)step();}
 `);assert(r('state==="play"&&g===guardianRun.enemy&&g.finalGuardian&&GuardianArena.active()'));return {a,r};
}
const results=[];
for(let m=0;m<8;m++){
 const {a,r}=appFor(m,[m%2?844:390,m%2?390:844]);const trace=[];
 for(let phase=1;phase<=3;phase++){
  if(phase>1)r(`phaseTo(${phase})`);
  for(let i=0;i<4;i++){const c=JSON.parse(r("JSON.stringify(cast('clear'))"));assert(c.completed&&c.phase===phase,`actual finished phase ${m} ${phase}`);trace.push(c);}
 }
 // Nothing persisted until normal settlement; actual controlled guardian victory.
 assert(r('!save.guardianFieldNotes'));r('fixtureFinalHit(g,1e9,"normal",{terrainDamage:true});if(guardianRun.arm)hit(guardianRun.arm,1e9,"normal",{terrainDamage:true});completeGuardianVictory()');
 assert(r('state==="over"&&GuardianFieldNotes.count()===3'));
 const rows=JSON.parse(r('JSON.stringify(GuardianFieldNotes.current())'));
 for(const phase of [1,2,3])assert(Object.keys(rows[phase]).length>0);
 for(const c of trace){const v=rows[c.phase]?.[c.kind];if(v)assert(v===1||v===2);if(c.kind==="guardianNecropolisRitual"&&v)assert.equal(v,1);}
 assert(a.get('panel').innerHTML.includes("БЕСТИАРИЙ"));
 const saved=JSON.parse(a.storage.get('grimborn_3d_solo_save_v1'));assert(saved.guardianFieldNotes?.maps[m]);results.push({map:m,rows,trace});
}
const allKinds=new Set(results.flatMap(q=>q.trace.map(c=>c.kind)));
// Actual variant coverage: common profiles + alternate dive, gates, resonance,
// royal ritual and judgment. Reverse only available in real phase3.
for(const k of ["guardianForest","guardianCave","guardianVillage","guardianSwamp","guardianSwampDive","guardianFortressGates","guardianCathedralResonance","guardianNecropolisRitual","guardianAbyssJudgment"])assert(allKinds.has(k),k);
const shield=appFor(0),r=shield.r;
const first=JSON.parse(r("JSON.stringify(cast('shield'))"));assert(first.hit&&first.contactAttempt);r("finish(false)");assert(r("GuardianFieldNotes.current()[1].guardianForest===1"));assert(shield.a.get('panel').innerHTML.includes('НОВЫЕ ПРИЁМЫ: 1')&&!shield.a.get('panel').innerHTML.includes('БЕЗ КОНТАКТА С ЗОНОЙ: 1'));
const savedShield=JSON.parse(shield.a.storage.get('grimborn_3d_solo_save_v1'));
function reload(saveData){const h=harness.replace(harness.split('\n').find(x=>x.includes("storage.set('grimborn_3d_solo_save_v1'")),"storage.set('grimborn_3d_solo_save_v1',"+JSON.stringify(JSON.stringify(saveData))+");");return new Function('require','__dirname',h+';return load;')(require,__dirname)(root);}
const again=appFor(0),x=again.r;x("save.guardianFieldNotes="+JSON.stringify(savedShield.guardianFieldNotes));x("cast('shield');finish(false)");assert(!again.a.get('panel').innerHTML.includes("НОВЫЕ ПРИЁМЫ")&&!again.a.get('panel').innerHTML.includes("БЕЗ КОНТАКТА С ЗОНОЙ"));
const improve=appFor(0),y=improve.r;y("save.guardianFieldNotes="+JSON.stringify(savedShield.guardianFieldNotes));const clean=JSON.parse(y("JSON.stringify(cast('clear'))"));assert(!clean.hit);y("finish(false)");assert(y("GuardianFieldNotes.current()[1].guardianForest===2"));assert(improve.a.get('panel').innerHTML.includes("БЕЗ КОНТАКТА С ЗОНОЙ: 1")&&!improve.a.get('panel').innerHTML.includes("НОВЫЕ ПРИЁМЫ"));
const dead=appFor(0),z=dead.r;z("cast('clear');phaseTo(2);var n=0;while(g.warn<=0&&n++<1000)step();p.hp=1;while(state==='play'&&n++<1500){if(g.warn>0)moveInside();else {const next=Math.min(g.specialDuration,g.specialElapsed+dt),actual=g.specialZones.filter(v=>v.t<=next&&v.t+v.d>=g.specialElapsed),q=actual.find(v=>legal(pointIn(v)));if(q)Object.assign(p,pointIn(q));}step()}");assert(z('state==="over"&&p.hp<=0&&GuardianFieldNotes.current()[1].guardianForest===2&&!GuardianFieldNotes.current()[2]'));
const skipped=appFor(0),u=skipped.r;u("var n=0;while(g.warn<=0&&n++<1000)step();fixtureFinalHit(g,1e9,'normal',{terrainDamage:true});completeGuardianVictory()");assert(u('state==="over"&&!save.guardianFieldNotes&&GuardianFieldNotes.count()===0'));
const bad=reload(savedShield);assert(bad.run('GuardianFieldNotes.count()===1&&GuardianFieldNotes.current(0)[1].guardianForest===1'));bad.run("save.guardianFieldNotes={version:1,maps:{0:{1:{guardianForest:99,guardianCave:2},4:{guardianForest:2}},5:{1:{guardianCathedralResonanceReverse:2}},6:{2:{guardianNecropolisRitual:2}}}}");assert(bad.run('GuardianFieldNotes.count()===0'));
const echo=load(root),e=echo.run;e("main();save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);save.challengeUnlocked=true;hero=0;map=0;level=1;openChallenges();trialBegin('dash',false);time=1799.99;p.hp=p.max=3000;p.need=p.cool=1e9;spawnCD=nextBoss=9999;update(.04);var g=guardianRun.enemy,n=0;while(n++<250)update(.04);finish(false)");assert(e("!save.guardianFieldNotes"));
const fail=appFor(2),f=fail.r;f("cast('clear')");const setter=fail.a.storage.set.bind(fail.a.storage);fail.a.storage.set=()=>{throw Error('quota')};f("finish(false)");assert(f("saveWriteFailed&&GuardianFieldNotes.count()===1"));assert(fail.a.get('panel').innerHTML.includes("НЕ СОХРАНЕНО"));fail.a.storage.set=setter;assert(f("store()&&!saveWriteFailed"));assert(JSON.parse(fail.a.storage.get("grimborn_3d_solo_save_v1")).guardianFieldNotes);
const menu=reload(savedShield);menu.run("main();save.bestiary=true;bestiary()");assert(menu.get("panel").innerHTML.includes("ДОСЬЕ ХРАНИТЕЛЕЙ · 1/24")&&menu.get("panel").innerHTML.includes("Шипы растут дорожками")&&!menu.get("panel").innerHTML.includes("Сталактиты падают"));
console.log(JSON.stringify({maps:results.map(q=>({map:q.map,rows:q.rows,casts:q.trace.length,kinds:Array.from(new Set(q.trace.map(c=>c.kind)))})),actualClearedCasts:true,falseShieldNotClear:true,deathKeepsOnlyEarlier:true,cancelledNoRecord:true,repeatNoDuplicate:true,improveOnce:true,invalidSaveIgnored:true,noTrialCredit:true,quota:true,bestiary:true},null,2));
