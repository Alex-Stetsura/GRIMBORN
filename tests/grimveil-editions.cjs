/* Exact production index/standalone entry; no test-only game-rule rewrite. */
const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const oldKey="grimborn_test1_qa_save_v1",old={gold:987654,forest:true,ashlands:true,campaign:{unlocked:Array(8).fill(true)},clock:true},mainKey="grimveil_main_save_v1",testKey="grimveil_test_save_v1";
const css=fs.readFileSync(path.join(root,"src/visual-refresh.css"),"utf8");
assert(css.includes('../assets/branding/grimveil-opening.webp')&&!css.includes("lobby-art"));
const asset=fs.readFileSync(path.join(root,"assets/branding/grimveil-opening.webp"));
assert(asset.toString("ascii",0,4)==="RIFF"&&asset.toString("ascii",8,12)==="WEBP"&&asset.length<300000);
for(const entry of ["index.html","play.html"]){
 const html=fs.readFileSync(path.join(root,entry),"utf8");
 assert(html.includes("<title>GRIMVEIL 0.1.0"));
 assert(html.includes('rel="preload" as="image" href="assets/branding/grimveil-opening.webp"'));
 assert(!html.includes("lobby-art.svg"));

 const a=load(root,[390,844],{entry,actualEdition:true,storage:{[oldKey]:old,grimborn_test1_qa_settings_v1:{music:false},cb_mobile_controls_v1:{version:1,hand:"left"},grimveil_main_save_v1:undefined,grimveil_test_save_v1:undefined}});
 const r=a.run,qa=r("GameEdition.qa"),key=qa?testKey:mainKey,other=qa?mainKey:testKey;
 assert.equal(r("GameEdition.brand"),"GRIMVEIL");assert.equal(r("GameEdition.saveKey"),key);
 assert.equal(r("save.gold"),qa?100000:0);assert.equal(r("save.clock"),false);
 assert.equal(r("save.campaign.unlocked.filter(Boolean).length"),qa?8:1);
 assert.equal(r("save.campaign.cleared.filter(Boolean).length"),0);
 assert.equal(r("gameSettings.music"),true);
 assert.match(a.get("panel").innerHTML,/GRIMVEIL/);
 r("showOpening()");assert(a.get("panel").innerHTML.includes("opening-fire"));assert(a.get("panel").innerHTML.includes("GRIMVEIL"));r("enterOpening()");
 r("main()");assert.match(a.get("panel").innerHTML,/GRIMVEIL/);
 assert(!a.get("panel").innerHTML.includes("grimborn-coop-test"));
 assert.equal(r("CampaignProgress.isUnlocked(1)"),qa);
 r("save.gold=123;store();gameSettings.music=false;saveGameSettings()");
 assert.equal(JSON.parse(a.storage.get(key)).gold,123);assert.equal(a.storage.get(other),undefined);
 assert.equal(JSON.parse(a.storage.get(oldKey)).gold,old.gold);
 assert.equal(JSON.parse(a.storage.get("cb03")).gold,777);
 const res=load(root,[390,844],{entry,actualEdition:true,storage:{[key]:a.storage.get(key),[other]:{gold:555555,clock:true},[qa?"grimveil_test_settings_v1":"grimveil_main_settings_v1"]:{music:false},[oldKey]:old}});
 assert.equal(res.run("save.gold"),123);assert.equal(res.run("save.clock"),false);
 assert.equal(res.run("gameSettings.music"),false);
 res.run("main();hero=0;map=0;start();update(.04)");assert.equal(res.run("state"),"play");
 assert.equal(res.run("time"),.04);
 res.run("CampaignProgress.recordClear(0);store()");
 assert.equal(res.run("CampaignProgress.isUnlocked(1)"),true);
 assert.equal(res.run("CampaignProgress.isCleared(0)"),true);
 assert.equal(JSON.parse(res.storage.get(other)).gold,555555);
 console.log("PASS",entry,qa?"TEST QA 100k and all maps, no free clears":"MAIN zero balance and first land only","independent save/settings, actual loop and earned seal, old GRIMBORN untouched");
}
