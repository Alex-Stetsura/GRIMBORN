const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const a=new Function("require","__dirname",h+";return load;")(require,__dirname)(root,[390,844]),r=a.run;
const originalSave=a.storage.get("cb03"),originalSettings=a.storage.get("cb_settings");
r("enterOpening()");
assert.equal(r("save.gold"),100000);
assert(r("CampaignProgress.maps.every(d=>CampaignProgress.isUnlocked(d.id))"));
assert.match(a.get("panel").innerHTML,/100000/);assert.match(a.get("panel").innerHTML,/TEST1 QA/);
for(let m=0;m<8;m++){r("map="+m+";main();start()");assert(r("state==='play'&&map==="+m));r("main()");}
r("save.gold-=200;store();saveGameSettings()");assert.equal(JSON.parse(a.storage.get("grimborn_test1_qa_save_v1")).gold,99800);
assert.equal(a.storage.get("cb03"),originalSave);assert.equal(a.storage.get("cb_settings"),originalSettings);
assert(a.storage.has("grimborn_test1_qa_settings_v1"));
console.log("PASS QA starts with 100000 gold on fresh QA save, all eight maps, isolated storage");
