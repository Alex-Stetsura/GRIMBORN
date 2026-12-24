const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
function make(storage){
 const code=harness.replace(/ storage\.set\('cb03'[^\n]*\n storage\.set\('cb_settings'[^\n]*\n/,Object.entries(storage).map(([k,v])=>` storage.set(${JSON.stringify(k)},${JSON.stringify(JSON.stringify(v))});`).join("\n")+"\n");
 return new Function("require","__dirname",code+";return load;")(require,__dirname)(root,[390,844]);
}
const app=make({cb03:{gold:12000,forest:true,ashlands:true,relics:{ashenCrown:true}},cb_settings:{music:false}}),r=app.run;
assert.equal(r("CampaignProgress.maps.length"),8);assert(r("CampaignProgress.isCleared(2)"));assert(r("[3,4,5,6,7].every(i=>!CampaignProgress.isUnlocked(i))"));
assert(r("CampaignProgress.canPurchase(3)&&!CampaignProgress.canPurchase(4)"));assert(r("CampaignProgress.purchase(3)"));assert.equal(r("save.gold"),10400);assert(r("!CampaignProgress.purchase(3)&&!CampaignProgress.canPurchase(4)"));
assert(r("CampaignProgress.recordClear(3)&&CampaignProgress.canPurchase(4)"));assert.equal(r("save.gold"),10400);r("CampaignProgress.purchase(4);store()");
const loaded=make({cb03:JSON.parse(app.storage.get("cb03")),cb_settings:{music:false}}).run;
assert(loaded("CampaignProgress.isUnlocked(4)&&CampaignProgress.isCleared(3)&&!CampaignProgress.isUnlocked(5)"));
assert(!loaded("CampaignProgress.purchase(7)||CampaignProgress.recordClear(8)||CampaignProgress.recordClear(-1)"));
assert.equal(loaded("save.gold"),8500);
const fresh=make({cb03:{gold:0},cb_settings:{music:false}}).run;assert(fresh("CampaignProgress.isUnlocked(0)&&[1,2,3,4,5,6,7].every(i=>!CampaignProgress.isUnlocked(i))"));
console.log("Eight chapters: legacy migration, sequential paid gates, no double spending, invalid IDs, normal save round-trip PASS");
for(let m=3;m<8;m++){
 const a=make({cb03:{},cb_settings:{music:false}}).run;
 for(let k=0;k<12;k++)assert(a(`(()=>{let n=0;const q=rollEncounterPlan(()=>[.01,${k/12},.5][n++],${m});return LateEncounterPools[${m}].includes(q.index)})()`));
 assert(a(`rollEncounterPlan(()=>.031,${m})===null`));
 assert(a(`map=${m};Array.from({length:10},(_,i)=>encounterSpawnType({def:{id:'hunt'},spawned:i,index:2}).type).every(t=>t>=21+(${m}-3)*4&&t<24+(${m}-3)*4)`));
}
console.log("New map rare-event selection preserves 3% chance and map-local opponents PASS");
