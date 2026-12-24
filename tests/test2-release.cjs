const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
function make(storage){
 const code=harness.replace(/ storage\.set\('grimborn_test3_exp_save_v1'[^\n]*\n storage\.set\('grimborn_test3_exp_settings_v1'[^\n]*\n/,Object.entries(storage).map(([k,v])=>` storage.set(${JSON.stringify(k)},${JSON.stringify(JSON.stringify(v))});`).join("\n")+"\n");
 assert.notEqual(code,harness,"test seed replacement");
 return new Function("require","__dirname",code+";return load;")(require,__dirname)(root,[390,844]);
}
const fresh=make({grimborn_test1_qa_save_v1:{gold:100000,forest:true,ashlands:true},grimborn_test1_qa_settings_v1:{music:false},cb03:{gold:9999,forest:true,ashlands:true},cb_settings:{music:false}}),r=fresh.run;
r("enterOpening()");
assert.equal(r("save.gold"),0);assert(r("!save.forest&&!save.ashlands"));
assert(r("[7,8,9].every(heroUnlocked)"));
assert(r("[3,4,5,6].every(id=>!heroUnlocked(id))"));
assert.match(fresh.get("panel").innerHTML,/0\.7\.0 TEST3/);
assert.match(fresh.get("panel").innerHTML,/🔒 Печать Хранителя: Лес проклятых/);assert.match(fresh.get("panel").innerHTML,/🔒 Печать Хранителя: Пещера/);
r("store();saveGameSettings()");assert(fresh.storage.has("grimborn_test3_exp_save_v1")&&fresh.storage.has("grimborn_test3_exp_settings_v1"));
assert.equal(JSON.parse(fresh.storage.get("grimborn_test1_qa_save_v1")).gold,100000);
assert.equal(JSON.parse(fresh.storage.get("grimborn_test1_qa_settings_v1")).music,false);assert.equal(JSON.parse(fresh.storage.get("cb03")).gold,9999);assert.equal(JSON.parse(fresh.storage.get("cb_settings")).music,false);
const prior={gold:342,forest:true,ashlands:false,customField:123,ranger:{damage:2},morbiusHero:true,challengeHeroes:{4:true},classRanks:{barbarian:{damage:3},ashas:{damage:2},leinad:{armor:1},chapaevsk:{rate:2}}};
const resumed=make({grimborn_test3_exp_save_v1:prior,grimborn_test3_exp_settings_v1:{music:false}}),run=resumed.run;
assert.equal(run("save.gold"),342);assert(run("save.forest&&!save.ashlands"));
assert(run("save.ranger.damage===2&&save.classRanks.barbarian.damage===3&&save.classRanks.ashas.damage===2&&save.classRanks.leinad.armor===1&&save.classRanks.chapaevsk.rate===2"));
assert(run("save.customField===123&&heroUnlocked(3)&&heroUnlocked(4)&&heroUnlocked(7)&&heroUnlocked(8)&&heroUnlocked(9)&&!heroUnlocked(5)"));
assert.equal(run("gameSettings.music"),false);
run("store()");assert.equal(JSON.parse(resumed.storage.get("grimborn_test3_exp_save_v1")).classRanks.ashas.damage,2);
const stand=fs.readFileSync(path.join(root,"tests/playtest.html"),"utf8");
assert.match(stand,/window\.__qaStore=new Map\(\[\["grimborn_test3_exp_save_v1"/);assert.match(stand,/\["grimborn_test3_exp_settings_v1"/);assert.match(stand,/Object\.defineProperty\(window,"localStorage"/);assert.doesNotMatch(stand,/grimborn_test1_qa_/);
console.log("PASS T3 0.7.0 normal fresh progress, locked maps, 3 open friends, T1/T2 saves untouched, existing money and ranks preserved, QA in-memory only");
