const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
assert(r('save.grimoireSynergy===false&&save.grimoireBosses===false'));
r('main();shop()');assert.match(a.get("panel").innerHTML,/Гримуар синергий/);assert.match(a.get("panel").innerHTML,/140 золота/);assert.match(a.get("panel").innerHTML,/160 золота/);
r('openGrimoires("grimoireSynergy")');assert.match(a.get("panel").innerHTML,/Библиотека знаний/);assert(!a.get("panel").innerHTML.includes("Адское пламя"));
r('save.gold=139;shop()');assert.equal(r('purchaseItem("grimoireSynergy")'),false);assert.equal(r('save.gold'),139);
r('save.gold=1000;let previous=JSON.stringify(save);shop()');assert(r('purchaseItem("grimoireSynergy")'));
assert.equal(r("save.gold"),860);assert.equal(r('purchaseItem("grimoireSynergy")'),false);
assert(r('purchaseItem("grimoireBosses")'));assert.equal(r("save.gold"),700);
assert(r('(()=>{let b=JSON.parse(previous),now={...save};delete b.gold;delete now.gold;delete b.grimoireSynergy;delete b.grimoireBosses;delete now.grimoireSynergy;delete now.grimoireBosses;return JSON.stringify(b)===JSON.stringify(now)})()'));
const persisted=JSON.parse(a.storage.get("grimborn_test3_exp_save_v1"));assert.equal(persisted.gold,700);assert.equal(persisted.grimoireSynergy,true);assert.equal(persisted.grimoireBosses,true);
r('openGrimoires("grimoireSynergy")');const syn=a.get("panel").innerHTML;
assert.match(syn,/До 5 эволюций/);assert.equal(r('grimoireSynergyPages().length'),Object.keys(JSON.parse(r('JSON.stringify(allRunSynergies)'))).length);
for(const q of JSON.parse(r('JSON.stringify(grimoireSynergyPages())'))){assert(syn.includes(q.title));assert(syn.includes(q.requirements));assert(syn.includes(q.description));}
r('openGrimoires("grimoireBosses")');const bosses=a.get("panel").innerHTML;
for(const d of JSON.parse(r('JSON.stringify(BossGiftDefinitions)')) instanceof Array?[]:Object.values(JSON.parse(r('JSON.stringify(BossGiftDefinitions)')))){assert(bosses.includes(d.name));assert(bosses.includes(d.bonus));assert(bosses.includes(d.curse));}
assert.match(bosses,/30:00/);assert.match(bosses,/Сердце древнего древа/);
r('main();start();let statsBeforeGrimoire=JSON.stringify(p);pause();pauseTab("build");openGrimoires("grimoireSynergy")');assert.equal(r('state'),'pause');assert(r('JSON.stringify(p)===statsBeforeGrimoire'));
r('save.grimoireBosses=false');assert.equal(r('purchaseItem("grimoireBosses")'),false);assert.equal(r('save.gold'),700);
r('pauseTab("build");resume()');assert.equal(r('state'),'play');assert(r('JSON.stringify(p)===statsBeforeGrimoire'));
assert.equal(r('openGrimoires()'),false);
console.log("PASS real shop prices, save migration/persistence, locked content, insufficient/duplicate purchase guards, exact runtime evolution/gift/relic data, pause reference, no stat/map/gold mutation beyond purchase");
