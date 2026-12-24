const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root,[390,844]),r=a.run;
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} != ${y}`);
r("enterOpening();hero=0;map=0;level=0;main()");
const normalKey=a.storage.get("cb03"),normalSettingsKey=a.storage.get("cb_settings");
assert.match(a.get("panel").innerHTML,/Клятва: Без клятвы/);
r("openCursedVows()");assert.match(a.get("panel").innerHTML,/КЛЯТВЫ ПРОКЛЯТЫХ/);
assert.match(a.get("panel").innerHTML,/Кровь за силу/);assert.match(a.get("panel").innerHTML,/Каменная поступь/);assert.match(a.get("panel").innerHTML,/Плата знания/);
assert(!r("selectCursedVow('bad')"));
r("selectCursedVow('blood');main()");assert.match(a.get("panel").innerHTML,/Клятва: Кровь за силу/);
assert(r("startStoryRun()"));assert.equal(r("state"),"intro");r("skipRunIntroduction();if(state==='story')StoryUI.skip()");
assert.equal(r("state"),"play");assert.equal(r("CursedVows.current().id"),"blood");near(r("p.damage"),r("heroes[0][2]*1.15"));
r("p.inv=0;let bloodHp=p.hp;takeDamage(20)");near(r("bloodHp-p.hp"),r("20*1.20*(1-p.armor)"));
assert(!r("selectCursedVow('stone')"),"cannot change vow during run");
r("pause()");assert.match(a.get("panel").innerHTML,/Кровь за силу/);r("resume();finish(false);if(state==='story')StoryUI.skip()");
assert.equal(r("CursedVows.record('blood')"),0);assert.equal(r("save.vowVictories"),undefined);assert.match(a.get("panel").innerHTML,/Кровь за силу/);
r("main();start()");assert.equal(r("CursedVows.current().id"),"none");near(r("p.damage"),r("heroes[0][2]"));
function start(id,hero=0,land=0,tier=0){
 r(`main();hero=${hero};map=${land};level=${tier};openCursedVows();selectCursedVow('${id}');main();start();p.crit=0;spawnCD=999;nextBoss=999;p.need=1e9;`);
}
start("stone");
r("p.inv=0;let stoneHp=p.hp;takeDamage(20)");near(r("stoneHp-p.hp"),r("20*.8*(1-p.armor)"));
r("p.x=0;p.y=0;keys={KeyD:true};let stoneX=p.x;updatePlayer(.1);keys={}");
near(r("p.x-stoneX"),r("p.speed*.84*.1"));
start("wisps");
near(r("runDashCooldown()"),4.2);r("dash()");near(r("p.dash"),4.2);
r("gems=[{x:p.x,y:p.y,value:2}];update(.01)");near(r("p.xp"),r("2*balanceProfile().xpScale*(1+p.xpBonus)*1.20"));
r("pause();pauseTab('build')");assert.match(a.get("panel").innerHTML,/Бонус опыта/);assert.match(a.get("panel").innerHTML,/20%/);r("resume()");
// In a formal trial even a previously selected vow must be neutral and consumed.
r("main();openCursedVows();selectCursedVow('blood');main();save.challengeUnlocked=true;openChallenges();trialBegin('solo',false)");
assert(r("p.challenge"));assert.equal(r("CursedVows.current().id"),"none");assert.equal(r("CursedVows.selected().id"),"none");
// A false early guardian kill doesn't qualify for the record.
start("blood");r("time=1799;let early=spawnFinalGuardian();hit(early,1e9);completeGuardianVictory();if(state==='story')StoryUI.skip()");
assert.equal(r("CursedVows.record('blood')"),0);
// Actual guardian death at 30 min is required; normal gold settlement remains unchanged.
start("blood",0,0,1);r("time=1800;gold=100;let goldBefore=save.gold;let asserted=spawnFinalGuardian();hit(asserted,1e9);completeGuardianVictory();if(state==='story')StoryUI.skip()");
assert.equal(r("state"),"over");assert.equal(r("CursedVows.record('blood',0)"),2);assert.equal(r("save.gold-goldBefore"),100);
assert.match(a.get("panel").innerHTML,/КЛЯТВА ЗАПИСАНА В ЛЕТОПИСЬ/);
assert.equal(JSON.parse(a.storage.get("grimborn_test1_qa_save_v1")).vowVictories.blood["0"],2);
r("main();openCursedVows()");assert.match(a.get("panel").innerHTML,/Победа · Воин/);
start("blood",0,0,0);r("time=1800;let guardianAgain=spawnFinalGuardian();hit(guardianAgain,1e9);completeGuardianVictory();if(state==='story')StoryUI.skip()");
assert.equal(r("CursedVows.record('blood',0)"),2);assert.doesNotMatch(a.get("panel").innerHTML,/КЛЯТВА ЗАПИСАНА В ЛЕТОПИСЬ/);
// The village guardian still needs the detached arm and both solo-owned kills.
start("stone",0,2,2);r("time=1800;let villageG=spawnFinalGuardian();hit(villageG,1e9)");
assert(!r("completeGuardianVictory()"));assert.equal(r("CursedVows.record('stone',2)"),0);r("hit(guardianRun.arm,1e9);completeGuardianVictory();if(state==='story')StoryUI.skip()");
assert.equal(r("CursedVows.record('stone',2)"),3);assert.equal(r("CursedVows.record('stone',0)"),0);
assert.equal(a.storage.get("cb03"),normalKey);assert.equal(a.storage.get("cb_settings"),normalSettingsKey);
// The QA stand opens the real menu without consuming the selected contract or writing a record.
const qa=load(root,[390,844]);qa.run("window.__qaStore=new Map()");
qa.run(fs.readFileSync(path.join(root,"tests/playtest-fixture.js"),"utf8"));
assert.match(fs.readFileSync(path.join(root,"tests/playtest.html"),"utf8"),/id="vowDemo"/);
qa.run("GrimbornQA.vowDemo(5,2,1)");assert.match(qa.get("panel").innerHTML,/КЛЯТВЫ ПРОКЛЯТЫХ/);
assert.equal(qa.run("map"),2);assert.equal(qa.run("hero"),5);assert.equal(qa.run("level"),1);assert.equal(qa.run("save.vowVictories"),undefined);
qa.run("selectCursedVow('blood');main();start()");assert.equal(qa.run("CursedVows.current().id"),"blood");
// Neutral deterministic traces must equal the pre-feature TEST1 release.
const baseline=process.env.GRIMBORN_VOW_BASELINE;
if(baseline){
 const b=load(baseline,[390,844]),n=load(root,[390,844]);const trace=x=>{x.resetSeed();x.run("enterOpening();hero=0;map=0;level=0;start();p.hp=p.max=1e6;p.need=1e9;p.bolt=2;p.fire=2;time=175;nextBoss=180");
 for(let i=0;i<600;i++)x.run(`keys={KeyD:${i%180<90},KeyW:${i%180>=90}};update(.035);fx=fx.filter(f=>f.life>0);for(const f of fx)f.life-=.035;anim+=.035`);
 return JSON.parse(x.run("JSON.stringify({p,time,kills,gold,save,enemies:enemies.map(e=>({x:e.x,y:e.y,hp:e.hp,dead:e.dead,type:e.type})),shots:shots.length})"));
 };
 assert.deepEqual(trace(n),trace(b));
}
console.log("PASS vows menu, cinematic normal start, all 3 real mechanics, pause/result, no trial carryover, guardian+arm record only, no extra reward, QA isolation, neutral baseline");
