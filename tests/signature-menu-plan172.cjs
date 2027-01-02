/* One optional prepared signature-recipe goal: actual menu callbacks,
 * honest initialized player, unchanged legal choices for manual or no goal.
 * Native game simulation through VM runtime; separate Chromium UI check.
 * Usage: node --expose-gc tests/signature-menu-plan172.cjs [prior checkout] */
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),before=process.argv[2]&&path.resolve(process.argv[2]);
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const read=(app,expr)=>JSON.parse(app.run("JSON.stringify("+expr+")"));
const stats="{p,save,gold,time,state}",opts="rollRunUpgradeChoices().map(o=>[o[0],o[4]?.id,o[4]?.category])";
const seed="var seed=873411;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)";
const begin=`main();if(!startStoryRun()||!skipRunIntroduction())throw Error('real ordinary entry failed');if(state==="story")StoryUI.skip()`;
const menu=(app,hero,build)=>{app.run(`main();save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};hero=${hero};map=0;level=0;openHeroBuilds();selectHeroBuild('${build}');`);};
const out=[];
for(const view of [[390,844],[844,390]]){
 const a=load(root,view),b=load(before||root,view);
 const builds=read(a,"heroes.flatMap((_,h)=>HeroBuilds.list(h).filter(d=>d.id!=='default').map(d=>({hero:h,id:d.id,weapon:HeroBuilds.signatureData(d).weapon})))");
 const rows=[];
 for(const q of builds){
  menu(a,q.hero,q.id);menu(b,q.hero,q.id);
  const old=read(a,stats),stored=a.storage.get("grimborn_3d_solo_save_v1");
  A(a.get("panel").innerHTML.includes("toggleSignatureWeaponPlan()"));A(a.get("panel").innerHTML.includes("Сделать оружие личного приёма целью"));
  A(a.run("toggleSignatureWeaponPlan()"));A(a.get("panel").innerHTML.includes("Цель следующего забега выбрана"));A(!a.run("RunWeaponPath.applyPlan()"));
  A.deepEqual(read(a,stats),old);A.equal(a.storage.get("grimborn_3d_solo_save_v1"),stored);
  a.run("main()");A(a.get("panel").innerHTML.includes(" · цель: "+a.run(`evolutionPresentationName('${q.weapon}')`)));
  for(const z of [a,b]){z.run(seed);z.run(begin);}
  A.equal(a.run("RunWeaponPath.selected()"),q.weapon);A.equal(a.run(`p['${q.weapon}']`),0);
  A.equal(b.run("RunWeaponPath.selected()"),null);A.equal(b.run("RunWeaponPath.canPlan('multi')"),!b.run("isMeleeHero(hero)"));if(q.hero===7){A.equal(b.run("weaponPresentationName('multi','Мультивыстрел')"),"Нити");A.equal(b.run("evolutionPresentationName('multi')"),"Тайное сплетение");}
  A.equal(a.run("evolutionCount()"),0);A.equal(a.run("p.lv"),1);
  A.deepEqual(read(a,stats),read(b,stats));A.equal(a.run("seed"),b.run("seed"));
  // Original already-legal pause plan is the exact counterpart. Future rolls
  // must be identical, with no free weapon or extra slots.
  A(b.run(`pause();pauseTab("build");$('weaponPathPlanned').value='${q.weapon}';selectPlannedWeaponPath()`));
  b.run("resume()");A.deepEqual(read(a,stats),read(b,stats));
  let offer=0;
  for(let i=0;i<18;i++){
   const aa=read(a,opts),bb=read(b,opts);A.deepEqual(aa,bb);A.equal(a.run("seed"),b.run("seed"));
   if(aa.some(v=>v[1]===q.weapon))offer++;
   if(q.hero===7&&aa.some(v=>v[1]==="multi"))A(aa.some(v=>v[0]==="Нити"));
  }
  A(offer>0);
  // Actual level-up card choice through ordinary upgrade; goal appears and
  // weapon acquires one rank only when the player chooses its offered card.
  a.run("var picked=null,origRank=rankPanel;rankPanel=function(v){picked=v;return origRank(v);};");
  a.run("p.xp=p.need;update(.035)");
  A.equal(a.run("p.lv"),2);A.equal(a.run("state"),"upgrade");A(!a.run("RunWeaponPath.chooseDuringUpgrade('fire')"));
  const idx=a.run(`picked.findIndex(o=>o[4]?.category==='weapon'&&o[4]?.id==='${q.weapon}')`);
  A(idx>=0,"actual next-level focused weapon missing");a.run(`selectSkill(${idx})`);
  const rank=a.run(`p['${q.weapon}']`);
  A.equal(rank,1);A(!a.run("RunWeaponPath.chooseDuringUpgrade('fire')"));
  a.run(`rankPanel=origRank;main();startStoryRun();skipRunIntroduction();if(state==="story")StoryUI.skip()`);
  A.equal(a.run("RunWeaponPath.selected()"),null);A.equal(a.run(`p['${q.weapon}']`),0);
  // Without menu opt-in, exact original legal card sequence, state, RNG.
  menu(a,q.hero,q.id);menu(b,q.hero,q.id);
  for(const z of [a,b]){z.run(seed);z.run(begin);}
  A.deepEqual(read(a,stats),read(b,stats));
  for(let i=0;i<18;i++){A.deepEqual(read(a,opts),read(b,opts));A.equal(a.run("seed"),b.run("seed"));}
  rows.push({...q,offered:offer,actualAcquiredRank:rank,rollsPerPair:18,controlledXpGate:true});
 }
 // No stale goal from switching hero/archetype, toggling, locked, unrelated mode.
 menu(a,7,"twinconverge");A(a.run("toggleSignatureWeaponPlan()"));A(a.run("toggleSignatureWeaponPlan()"));a.run(begin);A.equal(a.run("RunWeaponPath.selected()"),null);
 menu(a,7,"twinconverge");A(a.run("toggleSignatureWeaponPlan()"));a.run("selectHeroBuild('veilward');selectHeroBuild('twinconverge')");A(!a.get("panel").innerHTML.includes("Цель следующего забега выбрана"));a.run(begin);A.equal(a.run("RunWeaponPath.selected()"),null);
 menu(a,7,"twinconverge");A(a.run("toggleSignatureWeaponPlan()"));a.run("main();heroSelect();selectHero(0);selectHero(7);openHeroBuilds()");
 A.equal(a.run("hero"),7);A(!a.get("panel").innerHTML.includes("Цель следующего забега выбрана"));a.run(begin);A.equal(a.run("RunWeaponPath.selected()"),null);
 menu(a,7,"twinconverge");A(a.run("toggleSignatureWeaponPlan()"));a.run("main();save.challengeUnlocked=true;openChallenges();trialBegin('dash',false)");
 A(a.run("p.challenge?.id==='dash'&&!RunWeaponPath.selected()"));a.run(begin);A.equal(a.run("RunWeaponPath.selected()"),null);
 menu(a,7,"twinconverge");A(a.run("toggleSignatureWeaponPlan()"));a.run("main();Expedition.open();Expedition.begin()");
 A(a.run("Expedition.active()&&!RunWeaponPath.selected()"));a.run(begin);A.equal(a.run("RunWeaponPath.selected()"),null);
 menu(a,7,"twinconverge");A(a.run("toggleSignatureWeaponPlan()"));a.run(`main();hero=0;startStoryRun();skipRunIntroduction();if(state==="story")StoryUI.skip()`);A.equal(a.run("RunWeaponPath.selected()"),null);
 // Genuine challenge entry callbacks for both Echo rules with a verified-
 // eligible profile fixture; this is mode isolation, not an earned campaign.
 for(const rule of ["legacy","equal"]){
  menu(a,7,"twinconverge");A(a.run("toggleSignatureWeaponPlan()"));
  a.run(`main();save.campaign.unlocked.fill(true);save.campaign.cleared.fill(true);save.campaign.victories.fill(1);openChallenges();if(!trialBegin('echo',false,'${rule}'))throw Error('real Echo entry failed')`);
  A(a.run(`GuardianEcho.active()&&GuardianEcho.equal()===${rule==="equal"}&&!RunWeaponPath.enabled()&&!RunWeaponPath.selected()&&HeroBuilds.active().id==="default"`));
  a.run(begin);A.equal(a.run("RunWeaponPath.selected()"),null);
 }
 // Solo release has no network/co-op entry. Explicitly exercise the adapter
 // exclusion flag only, without starting or claiming a co-op session.
 menu(a,7,"twinconverge");a.run("window.CampaignCoop={active:true}");A(!a.run("RunWeaponPath.togglePlan()"));A(!a.run("RunWeaponPath.planControlMenu()"));a.run("delete window.CampaignCoop");
 menu(a,7,"default");A(!a.get("panel").innerHTML.includes("toggleSignatureWeaponPlan()"));A(!a.run("toggleSignatureWeaponPlan()"));
 menu(a,6,"moonhex");a.run("save.challengeHeroes[6]=false;openHeroBuilds()");A(!a.get("panel").innerHTML.includes("toggleSignatureWeaponPlan()"));A(!a.run("toggleSignatureWeaponPlan()"));
 out.push({view,rows,manualChoiceParity:true,noOptParity:true,modeAndHeroExclusions:true,echoRules:["legacy","equal"],coopFlagExclusion:true});
}
console.log(JSON.stringify({physicalIPhone:false,menuCallbacks:true,ordinaryEntry:true,results:out},null,2));
