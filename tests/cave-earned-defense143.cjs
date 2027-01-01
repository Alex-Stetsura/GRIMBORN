/* Test-only reconstruction of confirmed Forest progression from actual audit
 * results, then a legal Cave run. No game code or rule changes. Both tiers
 * use the same hero-specific strategy, actual previous 660 class purchases,
 * Forest Guardian seal, earned 522 gold, local mastery420, reserve102.
 * Previous result is evidence, not the user's saved profile. */
const fs=require("node:fs"),path=require("node:path"),Module=require("node:module"),A=require("node:assert/strict"),crypto=require("node:crypto");
const checkpoint=path.resolve(process.argv[2]),file=path.join(checkpoint,"tests","legal-campaign-audit.cjs");
const hero=Number(process.env.BALANCE_HERO),difficulty=Number(process.env.BALANCE_DIFFICULTY),priorFile=path.resolve(process.env.AUDIT_PREVIOUS_FILE);
A([0,2].includes(hero));A([0,1].includes(difficulty));A.equal(Number(process.env.BALANCE_MAP),1);
A.equal(process.env.BALANCE_LEGAL_PROFILE,"prepared");A.equal(process.env.BALANCE_SEED_OFFSET,"4");
A.equal(process.env.AUDIT_GOAL,hero===0?"blades":"multi");A(!process.env.BALANCE_BUILD||process.env.BALANCE_BUILD==="default");
A(!process.env.AUDIT_FOREST_BUDGET&&!process.env.AUDIT_NO_BUDGET&&!process.env.BALANCE_LEGAL_SCROLL&&!process.env.BALANCE_SCROLL);
const priorBytes=fs.readFileSync(priorFile),previous=JSON.parse(priorBytes).results.find(r=>r.seed===12764594&&r.hero===hero);
A(previous&&previous.win&&previous.map===0&&previous.difficulty===1&&!previous.fixtureUnlock&&!previous.mapFixtureUnlocked);
A.equal(previous.activeBuild,"default");A.equal(previous.legalBudget,660);A.equal(previous.earned,522);
A.equal(previous.goal,process.env.AUDIT_GOAL);
A(previous.bosses.filter(b=>!b.finalGuardian&&b.end!==null).length===9&&previous.bosses.some(b=>b.finalGuardian&&b.end!==null));
const historical=[["damage",50],["damage",85],["damage",120],["regen",50],["regen",85],["hp",50],["hp",85],["armor",50],["armor",85]];
A.deepEqual(previous.purchaseLog.map(x=>[x.id,x.cost]),historical);
const provenance={hero,forestSeed:previous.seed,forestDifficulty:previous.difficulty,forestSeconds:previous.time,forestEarned:previous.earned,forestClassSpent:previous.legalBudget,previousFile:path.basename(priorFile),previousSha256:crypto.createHash("sha256").update(priorBytes).digest("hex")};
let source=fs.readFileSync(file,"utf8");
const anchor="const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);";
A(source.includes(anchor));
function change(old,next){A(source.includes(old),"missing wrapper marker: "+old.slice(0,100));source=source.replace(old,next);}
const reserve=previous.earned-420;
A.equal(reserve,102);
// Reconstruct former 660-rank purchase credit and the actually earned reward.
// Record the confirmed prior clear through the real campaign API, not an
// arbitrary map skip. Earned Guardian relic is equipped through its real menu.
change("save.gold=${budget+(scroll?500:0)};characterProgression();", "save.gold=${budget+(scroll?500:0)+"+reserve+"};if(CampaignProgress.isUnlocked(1)||!CampaignProgress.recordClear(0)||!CampaignProgress.isUnlocked(1)||!CampaignProgress.isCleared(0)||save.campaign.victories[0]!==1)throw Error('verified prior clear reconstruction failed');save.relics.ancientHeart=true;characterProgression();");
change("if(save.gold!==0||purchaseLog.reduce((n,x)=>n+x.cost,0)!==${budget+(scroll?500:0)})throw Error(\"budget mismatch\");main();","if(save.gold!=="+reserve+"||purchaseLog.reduce((n,x)=>n+x.cost,0)!==${budget+(scroll?500:0)})throw Error(\"budget mismatch\");main();openRelics();if(!equipRelic('ancientHeart')||save.equippedRelic!=='ancientHeart'||save.gold!=="+reserve+")throw Error('earned relic equip failed');main();");
function addon(){
 assert(land===1&&budget===1080&&profile==="prepared"&&!scroll);
 patch("forest:mapId>0,ashlands:mapId>=2,campaign:{unlocked:Array.from({length:8},(_,i)=>i<=mapId)}","forest:false,ashlands:false,campaign:{unlocked:[true,false,false,false,false,false,false,false]}");
 const survival=Number(process.env.BALANCE_HERO)===2;
 if(survival)patch("function score(name){",`function score(name){
  if(p.evoMulti){
   if(name==="Страж рассвета"&&(p.wardRank||0)<1)return 29;
   if(name==="Лёгкая поступь"&&(p.runSpeedRank||0)<3)return 28;
   if(name==="Броня"&&p.armor<.26-1e-8)return 27;
   if(name==="Порыв воздуха"&&(p.gust||0)<3)return 26;
   if(name==="Регенерация"&&(p.runRegenRank||0)<3)return 25.5;
  }
 `);
 const defensiveOpening=process.env.AUDIT_DEFENSE_OPENING==="1";
 if(defensiveOpening)patch("function score(name){",`function score(name){
  if(p.lv===2&&name===${JSON.stringify(survival?"Живучесть":"Лёгкая поступь")})return 100;
 `);
 patch("return {legalBudget:",`return {caveProgressionAudit:true,defensiveOpening:${defensiveOpening},huntressControlPolicy:${survival},forestPrior:${JSON.stringify(cavePrior)},startingReserve:102,earnedRelic:p.relic?.id??null,relicUsed:!!p.relic?.used,caveCleared:CampaignProgress.isCleared(1),villageUnlocked:CampaignProgress.isUnlocked(2),survivalRanks:{speed:p.runSpeedRank||0,regen:p.runRegenRank||0,ward:p.wardRank||0,armor:p.armor,gust:p.gust||0},legalBudget:`);
}
source=source.replace(anchor,"const cavePrior="+JSON.stringify(provenance)+";("+addon.toString()+")();\n"+anchor);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source,file);
