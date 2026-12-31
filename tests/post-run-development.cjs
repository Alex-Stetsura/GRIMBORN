const assert=require("node:assert/strict"),fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root,[390,844]),r=a.run;
for(let heroId=0;heroId<10;heroId++){
 r(`main();hero=${heroId};map=0;level=0;save.morbiusHero=true;save.challengeHeroes={4:true,5:true,6:true};save.gold=100;start();`);
 assert.equal(r("hero"),heroId);assert(!r("openRunDevelopment()"));r("gold=80;time=360;p.hp=0;finish(false)");
 assert(r("state==='over'&&!!RunAnalytics.getReport()"));
 assert(a.get("panel").innerHTML.includes("ПРОКАЧАТЬ: "));const outcome=r("RunAnalytics.getReport()"),settled=r("save.gold"),snapshot=r("JSON.stringify({p,save,gold,time})");
 assert(r("openRunDevelopment()&&state==='progression'"));
 assert(a.get("panel").innerHTML.includes("ВЕРНУТЬСЯ К ИТОГУ ЗАБЕГА")&&a.get("panel").innerHTML.includes("ВЕТКИ ПРОКАЧКИ"));
 assert.equal(r("JSON.stringify({p,save,gold,time})"),snapshot);assert(!r("openRunDevelopment()"));
 const price=r("classUpgradePrice(hero===2?save.ranger.damage:save.classRanks[runDevelopmentClass()].damage)");
 if(heroId===2)r("rangerPermanentBranch('damage');buyRangerUpgrade('damage',8,'damage');rangerPermanentMenu()");
 else r("var cid=runDevelopmentClass();classPermanentBranch(cid,'damage');buyClassUpgrade(cid,'damage','damage');classPermanentMenu(cid)");
 assert(r("backPostRunDevelopment()&&state==='over'"));assert.equal(r("save.gold"),settled-price);assert.equal(r("RunAnalytics.getReport()"),outcome);
 assert(a.get("panel").innerHTML.includes("ТЫ ПАЛ"));assert(!r("finish(false)"));assert.equal(r("save.gold"),settled-price);
 assert(!r("backPostRunDevelopment()"));assert(r("openRunDevelopment()"));r("main();characterProgression()");assert(!a.get("panel").innerHTML.includes("ВЕРНУТЬСЯ К ИТОГУ ЗАБЕГА"));
}
r("main();hero=0;save.gold=100;start({expedition:true});p.hp=0;finish(false)");assert(a.get("panel").innerHTML.includes("openRunDevelopment")&&r("openRunDevelopment()&&backPostRunDevelopment()"));assert.equal(r("save.gold"),100);assert(!r("finish(false)"));
r("main();save.challengeUnlocked=true;chosenChallenge='dash';start();gold=80;p.hp=0;finish(false)");assert(!a.get("panel").innerHTML.includes("openRunDevelopment")&&!r("openRunDevelopment()"));
console.log("PASS selected hero progression from all ten actual settlements; no automatic purchase, real class purchase, exact result return, no duplicate gold, no stale back, expedition now uses same return; challenge excluded");
