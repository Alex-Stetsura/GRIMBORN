const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run,sites=new Set(),poses=new Set();
for(let m=0;m<3;m++){
 r(`main();map=${m};startNormalRun()`);
 assert(r('state==="intro"&&time===0&&!enemies.length&&gold===0&&p.xp===0'));
 assert(r('funeralCamp.map===map&&!LocationGeometry.blocked(map,funeralCamp.x,funeralCamp.y,20)'));
 assert(r('RunAnalytics.getReport()===null'));
 r('dash();ultimate();update(1);');assert(r('state==="intro"&&time===0&&p.dash===0&&!enemies.length'));
 sites.add(a.capture(()=>r('drawFuneralCamp()')));
 poses.add(a.capture(()=>r('drawIntroductionHero()')));
 r('let initialHpIntro'+m+'=p.hp;updateRunIntroduction(.61)');assert.match(a.get('introLine').textContent,/Смерть вновь/);
 r('updateRunIntroduction(1.0)');assert(r('runIntroduction.stage===2&&time===0'));
 poses.add(a.capture(()=>r('drawIntroductionHero()')));
 r('updateRunIntroduction(2.1)');assert(r('state==="play"&&time===0&&!runIntroduction&&!!funeralCamp&&!enemies.length'));
 assert(r('p.hp===initialHpIntro'+m));r('update(.04)');assert(r('time>.03&&enemies.length>0'));
}
assert.equal(sites.size,3);assert(poses.size>=2);
r('main();save.challengeUnlocked=true;openChallenges();trialBegin("dash")');assert(r('state==="intro"&&p.challenge.id==="dash"&&!p.challenge.dashes'));
r('skipRunIntroduction();dash()');assert(r('state==="play"&&time===0&&p.challenge.dashes===1'));
r('finish(false);start({cinematic:true})');assert(r('state==="intro"&&p.challenge.dashes===0'));
r('main()');assert(r('state==="menu"&&!runIntroduction&&!funeralCamp'));
r('window.__qaStore=new Map()');a.run(fs.readFileSync(path.join(root,"tests/playtest-fixture.js"),"utf8"));r('GrimbornQA.introDemo(0)');assert(r('state==="intro"'));
console.log("PASS 3 distinct camp drawings, prone/rising poses, no pre-run gameplay/clock, challenge starts from zero, skip, retry, reset and QA scene");
