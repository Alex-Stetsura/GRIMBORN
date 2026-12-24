const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.join(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const qaKey="grimborn_test1_qa_save_v1",seed={qaBaseStatsResetV1:true,qaClockResetV1:true,gold:4567,customField:123,challengeHeroes:{4:true,5:false,6:true,10:true,14:"true",99:true},morbiusHero:true,classRanks:{berserker:{damage:3},cursedKnight:{hp:2},witch:{damage:4},ashas:{rate:2},leinad:{dash:2},chapaevsk:{rate:1}},chapterMastery:{version:1,heroes:{4:{1:{damage:2}},7:{2:{health:3}}}},heroBuilds:{},awards:[1],trialSeals:{forgeSeal:true}};
const expect=(a,b)=>assert.deepEqual(JSON.parse(a),b);
for(const entry of ["index.html","play.html"]){
 // Same VM/browser storage shape, inject explicit pre-existing QA profile.
 const text=harness.replace("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.__actualTest1=true;storage.set("+JSON.stringify(qaKey)+","+JSON.stringify(JSON.stringify(seed))+");").replace("path.join(dir,'index.html')","path.join(dir,'"+entry+"')");
 const a=new Function("require","__dirname",text+";return load;")(require,__dirname)(root,[390,844]),r=a.run;
 assert.equal(r("save.gold"),4567,entry+" existing profile gold untouched");
 expect(r("JSON.stringify(HeroRoster.liveIds())"),[0,1,2,3,4,5,6,7,8,9]);
 expect(r("JSON.stringify(HeroRoster.targetIds())"),[0,1,2,3,8,9,10,11,12,13,14]);
 expect(r("JSON.stringify(HeroRoster.archiveIds())"),[4,5,6,7]);
 expect(r("JSON.stringify(HeroRoster.draftIds())"),[10,11,12,13,14]);
 assert.equal(r("heroes.length"),10);
 assert.equal(r("heroes[8][0]"),"Арханит");
 assert.equal(r("permanentClassDefinitions.leinad.name"),"Арханит");
 assert.equal(r("HeroRoster.get(8).key"),"leinad");
 assert.equal(r("new Set(HeroRoster.cards().map(d=>d.signature)).size"),15);
 assert.equal(r("new Set(HeroRoster.cards().map(d=>d.id)).size"),15);
 assert.equal(r("HeroRoster.promoted()"),false);
 assert.equal(r("HeroRoster.promotionReport({}).missing.length"),5);
 assert.equal(r("HeroRoster.promotionReport(Object.fromEntries(HeroRoster.draftIds().map(id=>[id,Object.fromEntries(HeroRoster.required.map(key=>[key,true]))]))).ready"),true);
 assert.equal(r("HeroRoster.promoted()"),false,"pure verifier cannot enable drafts");
 r("enterOpening();heroSelect()");
 for(const [id,name] of [[10,"Кукловод"],[11,"Проклятый кузнец"],[12,"Хрономант"],[13,"Демонолог"],[14,"Пожиратель богов"]]){
  assert(a.get("panel").innerHTML.includes(name));assert(!a.get("panel").innerHTML.includes("selectHero("+id+")"));
  assert.equal(r("heroUnlocked("+id+")"),false);assert.equal(r("selectHero("+id+")"),false);
  assert.equal(r("HeroBuilds.choose("+id+",'default')"),false);
  assert.equal(r("ChapterMastery.buy("+id+",1,'damage')"),false);
  r("hero="+id+";start()");assert.equal(r("hero"),0);assert(r("p.damage>0"));r("main();heroSelect()");
 }
 assert.equal(r("heroUnlocked(4)"),true);assert.equal(r("heroUnlocked(5)"),false);assert.equal(r("heroUnlocked(6)"),true);assert.equal(r("heroUnlocked(7)"),true);
 assert.equal(r("save.challengeHeroes[10]"),true,"retained raw future data never used to unlock draft");
 assert.equal(r("save.challengeHeroes[14]"),false);assert.equal(r("save.challengeHeroes[99]"),true);
 expect(r("JSON.stringify([ChallengeDefinitions.dash.hero,ChallengeDefinitions.solo.hero,ChallengeDefinitions.noheal.hero])"),[4,5,6]);
 assert.equal(r("save.classRanks.berserker.damage"),3);assert.equal(r("save.classRanks.cursedKnight.hp"),2);assert.equal(r("save.classRanks.witch.damage"),4);assert.equal(r("save.classRanks.ashas.rate"),2);assert.equal(r("save.classRanks.leinad.dash"),2);
 assert.equal(r("ChapterMastery.rank(4,1,'damage')"),2);assert.equal(r("ChapterMastery.rank(7,2,'health')"),3);
 assert.equal(r("save.trialSeals.forgeSeal"),true);
 r("main();characterProgression()");assert(a.get("panel").innerHTML.includes("Арханит"));assert(!a.get("panel").innerHTML.includes("Кукловод"));r("main();heroSelect()");
 // Every previously selectable character still launches, including pending legacy archive.
 for(const id of [0,1,2,3,4,6,7,8,9]){assert(r("selectHero("+id+")"));r("start();render()");assert.equal(r("hero"),id);r("main();heroSelect()");}
 const normal=a.storage.get("cb03");r("store()");assert.equal(a.storage.get("cb03"),normal,"production profile untouched");
 const saved=JSON.parse(a.storage.get(qaKey));assert.equal(saved.gold,4567);assert.equal(saved.customField,123);assert.equal(saved.challengeHeroes[99],true);assert.equal(saved.classRanks.berserker.damage,3);
 console.log("PASS",entry,"exact target roster, all legacy active, drafts disabled (even forged flags), no renumbering, real start/render, archive/rank/QA save isolation");
}
