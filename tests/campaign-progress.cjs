const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
function make(storage){
 const code=harness.replace(/ storage\.set\('grimborn_test3_exp_save_v1'[^\n]*\n storage\.set\('grimborn_test3_exp_settings_v1'[^\n]*\n/,Object.entries(storage).map(([k,v])=>` storage.set(${JSON.stringify(k)},${JSON.stringify(JSON.stringify(v))});`).join("\n")+"\n");
 return new Function("require","__dirname",code+";return load;")(require,__dirname)(root,[390,844]);
}
const app=make({grimborn_test3_exp_save_v1:{gold:12000,forest:true,ashlands:true,relics:{ashenCrown:true}},grimborn_test3_exp_settings_v1:{music:false}}),r=app.run;
assert.equal(r("CampaignProgress.maps.length"),8);assert(r("CampaignProgress.isCleared(2)"));assert(r("CampaignProgress.isUnlocked(3)&&[4,5,6,7].every(i=>!CampaignProgress.isUnlocked(i))"));
assert(r("!CampaignProgress.purchase(3)&&!CampaignProgress.canPurchase(4)&&CampaignProgress.unlockCost(3)===0"));assert.equal(r("save.gold"),12000);
assert(r("CampaignProgress.recordClear(3)&&CampaignProgress.isUnlocked(4)"));assert.equal(r("save.gold"),12000);r("store()");
const loaded=make({grimborn_test3_exp_save_v1:JSON.parse(app.storage.get("grimborn_test3_exp_save_v1")),grimborn_test3_exp_settings_v1:{music:false}}).run;
assert(loaded("CampaignProgress.isUnlocked(4)&&CampaignProgress.isCleared(3)&&!CampaignProgress.isUnlocked(5)"));
assert(!loaded("CampaignProgress.purchase(7)||CampaignProgress.recordClear(8)||CampaignProgress.recordClear(-1)"));assert.equal(loaded("save.gold"),12000);
const fresh=make({grimborn_test3_exp_save_v1:{gold:0},grimborn_test3_exp_settings_v1:{music:false}}).run;assert(fresh("CampaignProgress.isUnlocked(0)&&[1,2,3,4,5,6,7].every(i=>!CampaignProgress.isUnlocked(i))"));
assert(!fresh("CampaignProgress.purchase(1)||CampaignProgress.recordClear(1)"));
assert(fresh("CampaignProgress.recordClear(0)&&CampaignProgress.isUnlocked(1)&&!CampaignProgress.isUnlocked(2)&&save.gold===0"));
assert(fresh("CampaignProgress.recordClear(1)&&CampaignProgress.isUnlocked(2)&&!CampaignProgress.isUnlocked(3)&&save.gold===0"));
const oldUnlocked=make({grimborn_test3_exp_save_v1:{gold:42,forest:true,ashlands:true,campaign:{unlocked:[true,true,true,false,true],cleared:[]}},grimborn_test3_exp_settings_v1:{music:false}}).run;
assert(oldUnlocked("CampaignProgress.isUnlocked(4)&&!CampaignProgress.isUnlocked(3)&&save.gold===42"));
console.log("Eight chapters: legacy migration, sequential Guardian seals, free maps, invalid IDs, normal save round-trip PASS");
for(let m=3;m<8;m++){
 const a=make({grimborn_test3_exp_save_v1:{},grimborn_test3_exp_settings_v1:{music:false}}).run;
 for(let k=0;k<12;k++)assert(a(`(()=>{let n=0;const q=rollEncounterPlan(()=>[.01,${k/12},.5][n++],${m});return LateEncounterPools[${m}].includes(q.index)})()`));
 assert(a(`rollEncounterPlan(()=>.031,${m})===null`));
 assert(a(`map=${m};Array.from({length:10},(_,i)=>encounterSpawnType({def:{id:'hunt'},spawned:i,index:2}).type).every(t=>t>=21+(${m}-3)*4&&t<24+(${m}-3)*4)`));
}
console.log("New map rare-event selection preserves 3% chance and map-local opponents PASS");
