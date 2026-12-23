const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0].replaceAll("grimborn_test1_qa_save_v1","cb03").replaceAll("grimborn_test1_qa_settings_v1","cb_settings");
const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,[390,844]),r=a.run;
const originalSave=a.storage.get("cb03"),originalSettings=a.storage.get("cb_settings");
r("enterOpening()");
assert.equal(r("save.gold"),100000);
assert(r("save.forest&&save.ashlands"));
assert.match(a.get("panel").innerHTML,/100000/);
assert.match(a.get("panel").innerHTML,/map=1;main\(\)/);
assert.match(a.get("panel").innerHTML,/map=2;main\(\)/);
r("save.gold-=200;store()");
assert.equal(JSON.parse(a.storage.get("grimborn_test1_qa_save_v1")).gold,99800);
assert.equal(a.storage.get("cb03"),originalSave);
assert.equal(a.storage.get("cb_settings"),originalSettings);
assert.match(fs.readFileSync(path.join(root,"settings.js"),"utf8"),/grimborn_test1_qa_settings_v1/);
for(let m=0;m<3;m++){r("map="+m+";main();startNormalRun(false)");assert(r("state==='play'&&map==="+m));r("main()");}
console.log("PASS test1 starts with 100000 gold, all maps selectable and playable, isolated storage and settings namespace");
