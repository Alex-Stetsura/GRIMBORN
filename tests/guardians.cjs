/* Engine integration: unique final bosses, actual kill victory and run relics. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),r=app.run;
const native=require("./guardian-native-harness.cjs"),artApp=native.load(root,[390,844]);
assert.equal(r('Object.values(save.relics).filter(Boolean).length'),0);
assert.equal(r('save.equippedRelic'),null);
assert(r('GuardianRules.profile(0,0,4).hp>GuardianRules.profile(0,0,1).hp'));
assert(r('GuardianRules.profile(0,2).hp>GuardianRules.profile(0,0).hp'));
const titles=new Set(),art=new Set(),zones=new Set();
for(let m=0;m<3;m++){
 r(`main();map=${m};level=0;start();encounterPlan=null;p.hp=p.max=1e8;p.need=1e9;p.cool=1e9;spawnCD=1e9;nextBoss=1620;time=1619.98;update(.03);let prev${m}=boss;time=1799.98;update(.03);`);
 assert(r(`state==="play"&&activeBosses().length===2&&guardianRun.spawned&&guardianRun.enemy===boss&&boss.guardianMap===${m}&&activeBosses().includes(prev${m})`));
 assert(r('!guardianRun.defeated&&nextBoss===1800'));
 titles.add(r('boss.bossTitle'));
 r('boss.x=p.x+50;boss.y=p.y;');
 artApp.run(`main();map=${m};level=0;save.campaign.unlocked.fill(true);start({cinematic:false});time=1800;spawnFinalGuardian();boss.x=p.x+50;boss.y=p.y;var beforeVisual=JSON.stringify(boss)`);
 art.add(native.capture(artApp,'drawFinalGuardian(boss,W/2,H/2)').hash);
 assert(artApp.run('JSON.stringify(boss)===beforeVisual'),'native art does not mutate boss');
 for(let phase=1;phase<=3;phase++){
  r(`boss.phase=${phase};beginGuardianWarning(boss);`);
  assert(r('boss.warn>=1.2&&boss.specialZones.length<=30&&boss.specialDuration>0'));
  zones.add(r('JSON.stringify(boss.specialZones.map(({shape,t,d,r,len,w,arc})=>({shape,t,d,r,len,w,arc})))'));
  r('var oldHPG=p.hp;var pXG=p.x,pYG=p.y;p.x+=10000;p.y+=10000;finishRecurringSpecial(boss);while(boss.specialActive>0)advanceRecurringSpecial(boss,.05);p.x=pXG;p.y=pYG;');
  assert(r('p.hp===oldHPG'));
  // Force a real hit on first telegraphed primitive, then prove no double harm.
  r('beginGuardianWarning(boss);var zzG=boss.specialZones[0];p.x=zzG.x+(zzG.shape==="disc"?0:Math.cos(zzG.a)*(zzG.shape==="strip"?zzG.len*.5:zzG.r-zzG.w*.5));p.y=zzG.y+(zzG.shape==="disc"?0:Math.sin(zzG.a)*(zzG.shape==="strip"?zzG.len*.5:zzG.r-zzG.w*.5));p.inv=0;var hitHPG=p.hp;finishRecurringSpecial(boss);while(boss.specialActive>0){p.inv=0;advanceRecurringSpecial(boss,.05);}');
  assert(r('Math.abs(hitHPG-p.hp-boss.specialDamage*(1-p.armor))<1e-5'));
  r('p.x=0;p.y=0;');
 }
 r('var priorGoldG=gold;finish(true);');assert.equal(r('state'),'play');
 r(`hit(prev${m},1e9);completeGuardianVictory();`);assert.equal(r('state'),'play');
 r('fixtureFinalHit(guardianRun.enemy,1e9);completeGuardianVictory()');
 if(m===2){assert(r('state==="play"&&guardianRun.arm&&!guardianRun.arm.dead&&!guardianRun.defeated'));r('hit(guardianRun.arm,1e9);completeGuardianVictory()');}
 assert.equal(r('state'),'over');assert.match(app.get('panel').innerHTML,/ПОБЕДА/);assert.match(app.get('panel').innerHTML,/НОВАЯ РЕЛИКВИЯ/);
 assert.equal(r('Object.values(save.relics).filter(Boolean).length'),m+1);
 assert(r('Math.abs(gold-priorGoldG-Economy.amount(Economy.guardian[level])-Economy.amount(Economy.boss[level]))<1e-8&&!bossSouls.some(s=>s.id===guardianRun.enemy.id)'));
 r('var persistedGoldG=save.gold;finish(true)');assert(r('save.gold===persistedGoldG'));
}
assert.equal(titles.size,3);assert.equal(art.size,3);assert.equal(zones.size,9);
// No arbitrary equip mid-run; one slot persists and is copied only at run start.
r('main();openRelics();');assert.match(app.get('panel').innerHTML,/Сердце древнего древа/);
assert(r('equipRelic("ancientHeart")&&save.equippedRelic==="ancientHeart"'));r('main();start();p.hp=2;p.inv=0;let hpBeforeRelic=p.max;takeDamage(1e6);');
assert(r('p.relic.used&&p.hp>0&&Math.abs(p.max-hpBeforeRelic*.85)<1e-8'));
r('p.inv=0;takeDamage(1e6)');assert(r('p.hp<=0'));assert.equal(r('equipRelic("fallenSeal")'),false);
r('main();openRelics();equipRelic("fallenSeal");main();start();spawn(true);hit(boss,1e9);');
assert(r('p.relic.charged'));r('let shockEnemy={x:p.x+20,y:p.y,type:0,hp:500,max:500,dead:false};enemies=[shockEnemy];dash()');
assert(r('!p.relic.charged&&shockEnemy.hp<500&&p.relic.shockUntil>time'));
r('main();openRelics();equipRelic("ashenCrown");main();start();let ringEnemy={x:p.x+10,y:p.y,type:0,hp:500,max:500,dead:false};enemies=[ringEnemy];time=180;updateRunRelic();');
assert(r('ringEnemy.hp<500&&p.relic.auraUntil===186&&p.relic.nextAt===360'));r('let firstPulseHP=ringEnemy.hp;updateRunRelic();');assert(r('ringEnemy.hp===firstPulseHP'));r('time+=.5;updateRunRelic()');assert(r('ringEnemy.hp<firstPulseHP'));
r('main();start()'); // replaced below: verify new run resets state.
assert(r('p.relic.id==="ashenCrown"&&p.relic.auraUntil===0&&!guardianRun.spawned'));
console.log("PASS all 3 final guardians × 3 phases, distinct art/patterns, real damage, prior waves, victory/relic idempotence, all three relic effects and slot/reset");
// The public stand must cross the actual 30-minute threshold, not 3 minutes.
const qa=load(root);qa.run('window.__qaStore=new Map()');qa.run(fs.readFileSync(path.join(root,'tests/playtest-fixture.js'),'utf8'));
qa.run('GrimbornQA.scene(0,2,0);GrimbornQA.guardian(0,1)');
assert(qa.run('time>=1800&&guardianRun.spawned&&guardianRun.enemy?.finalGuardian&&guardianRun.enemy.guardianMap===2'));console.log("Public guardian scene starts actual 30:00 encounter PASS");
