/* Test-only legal reconstruction from proven Forest then Cave wins.
   No exact user save, no new game stats, no forced upgrades. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),A=require('node:assert/strict'),crypto=require('node:crypto');
const checkpoint=path.resolve(process.argv[2]),file=path.join(checkpoint,'tests','legal-campaign-audit.cjs');
const hero=Number(process.env.BALANCE_HERO),difficulty=Number(process.env.BALANCE_DIFFICULTY),forestFile=path.resolve(process.env.AUDIT_FOREST_PREVIOUS),caveFile=path.resolve(process.env.AUDIT_CAVE_PREVIOUS);
A([0,2].includes(hero));A([0,1].includes(difficulty));A.equal(Number(process.env.BALANCE_MAP),2);
A.equal(process.env.BALANCE_LEGAL_PROFILE,'prepared');A([5,6].includes(Number(process.env.BALANCE_SEED_OFFSET)));A.equal(hero,0);A.equal(difficulty,1);A.equal(process.env.AUDIT_GOAL,hero===0?'blades':'multi');A(!process.env.BALANCE_BUILD||process.env.BALANCE_BUILD==='default');
A(!process.env.AUDIT_FOREST_BUDGET&&!process.env.AUDIT_NO_BUDGET&&!process.env.BALANCE_LEGAL_SCROLL&&!process.env.BALANCE_SCROLL);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),fb=fs.readFileSync(forestFile),cb=fs.readFileSync(caveFile);
const forest=JSON.parse(fb).results.find(r=>r.seed===12764594&&r.hero===hero),cave=JSON.parse(cb).results.find(r=>r.seed===12764594&&r.hero===hero);
A(forest&&cave&&forest.win&&cave.win&&forest.map===0&&cave.map===1&&forest.difficulty===1&&cave.difficulty===0);
A.equal(forest.activeBuild,'default');A.equal(cave.activeBuild,'default');A(forest.goal===process.env.AUDIT_GOAL&&cave.goal===forest.goal);
A(!forest.fixtureUnlock&&!forest.mapFixtureUnlocked&&!cave.fixtureUnlock&&cave.caveProgressionAudit&&cave.caveCleared&&cave.villageUnlocked);
A.equal(cave.forestPrior.previousSha256,hash(fb));A.equal(cave.forestPrior.forestEarned,forest.earned);A.equal(forest.earned,522);A.equal(forest.legalBudget,660);A.equal(cave.legalBudget,1080);A.equal(cave.startingReserve,102);A.equal(cave.earnedRelic,'ancientHeart');
for(const r of [forest,cave]) A(r.bosses.filter(b=>!b.finalGuardian&&b.end!==null).length===9&&r.bosses.some(b=>b.finalGuardian&&b.end!==null));
const historical=[['damage',50],['damage',85],['damage',120],['regen',50],['regen',85],['hp',50],['hp',85],['armor',50],['armor',85]];
const caveMastery=['damage','health','armor'].flatMap(id=>[[`local-${id}`,60],[`local-${id}`,80]]);
A.deepEqual(forest.purchaseLog.map(x=>[x.id,x.cost]),historical);A.deepEqual(cave.purchaseLog.map(x=>[x.id,x.cost]),historical.concat(caveMastery));
const netCave=cave.earned-cave.startingReserve;A.equal(netCave,hero===0?463:434);
const startCash=660+forest.earned+netCave,totalSpent=660+420+480,reserve=startCash-totalSpent;
A.equal(reserve,hero===0?85:56);
const provenance={hero,priorFixtureSeed:forest.seed,seed:forest.seed,routeSeedOffset:Number(process.env.BALANCE_SEED_OFFSET),forestDifficulty:forest.difficulty,forestSeconds:forest.time,forestEarned:forest.earned,forestSha256:hash(fb),forestFile:path.basename(forestFile),caveDifficulty:cave.difficulty,caveSeconds:cave.time,caveNetPayout:netCave,caveSha256:hash(cb),caveFile:path.basename(caveFile),historicalClassSpend:660,historicalCaveMasterySpend:420,newVillageMasterySpend:480,reconstructedHistoricalCash:startCash};
let source=fs.readFileSync(file,'utf8');const anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';A(source.includes(anchor));
function change(old,next){A(source.includes(old),'missing wrapper marker: '+old.slice(0,100));source=source.replace(old,next);}
// Confirm progression starts locked, then replay only two proven prior clears.
change('save.gold=${budget+(scroll?500:0)};characterProgression();',`save.gold=${startCash};if(CampaignProgress.isUnlocked(1)||CampaignProgress.isUnlocked(2)||!CampaignProgress.recordClear(0)||!CampaignProgress.isUnlocked(1)||CampaignProgress.isUnlocked(2)||!CampaignProgress.recordClear(1)||!CampaignProgress.isUnlocked(2)||CampaignProgress.isUnlocked(3)||!CampaignProgress.isCleared(0)||!CampaignProgress.isCleared(1)||save.campaign.victories[0]!==1||save.campaign.victories[1]!==1)throw Error('verified prior campaign reconstruction failed');save.relics.ancientHeart=true;save.relics.fallenSeal=true;characterProgression();`);
change('if(!${forestBudget}){if(!ChapterMasteryUI.open(heroId,mapId))',`if(!ChapterMasteryUI.open(heroId,1))throw Error('Cave mastery menu failed');for(const id of ['damage','health','armor'])for(let i=0;i<2;i++){const cash=save.gold,old=ChapterMastery.rank(heroId,1,id);if(!ChapterMasteryUI.buy(heroId,1,id,old)||cash-save.gold!==ChapterMastery.price(1,old))throw Error('prior Cave purchase failed');purchaseLog.push({id:'cave-local-'+id,cost:cash-save.gold});}if(!\${forestBudget}){if(!ChapterMasteryUI.open(heroId,mapId))`);
change('if(save.gold!==0||purchaseLog.reduce((n,x)=>n+x.cost,0)!==${budget+(scroll?500:0)})throw Error("budget mismatch");main();',`if(save.gold!==${reserve}||purchaseLog.reduce((n,x)=>n+x.cost,0)!==${totalSpent})throw Error('reconstructed budget mismatch');main();openRelics();if(!equipRelic('fallenSeal')||save.equippedRelic!=='fallenSeal'||save.gold!==${reserve})throw Error('earned Cave relic equip failed');main();`);
function addon(){
 assert(land===2&&budget===1140&&profile==='prepared'&&!scroll);
 patch('forest:mapId>0,ashlands:mapId>=2,campaign:{unlocked:Array.from({length:8},(_,i)=>i<=mapId)}','forest:false,ashlands:false,campaign:{unlocked:[true,false,false,false,false,false,false,false]}');
 const survival=Number(process.env.BALANCE_HERO)===2;
 assert(!bossFocus&&process.env.AUDIT_ADAPTIVE==='1');
 patch("const focusLog=[],rootCuts=[],picks=[],giftChoices=[]","let adaptiveNext=0,adaptiveChecks=0;const focusLog=[],rootCuts=[],picks=[],giftChoices=[]");
 patch("const dt=.04;\n  if(seekPortal",`const dt=.04;
 if(time>=adaptiveNext){adaptiveNext=time+2;adaptiveChecks++;
   const crowd=enemies.filter(e=>!e.dead&&!e.big&&!ghostPhased(e)&&visible(e,10)&&dist(p,e)<=65).length,hp=p.hp/p.max;
   const guardian=!!(guardianRun?.enemy?.finalGuardian&&!guardianRun.enemy.dead&&GuardianArena.active());
   const mode=guardian?GuardianPrimaryFocus:RecurringPrimaryFocus,panel=mode.panel();
   const active=mode.selected(),range=basicAttackReach(),line=hero===7||isMeleeHero(hero)?true:'projectile';
   const reachable=enemies.some(e=>!e.dead&&e.big&&visible(e,10)&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead)&&(guardian?e===guardianRun.enemy:!e.miniBoss&&!e.finalGuardian&&e.bossKind==='mapRecurring')&&dist(p,e)<range&&!targetLineBlocked(p,e.x-p.x,e.y-p.y,line));
   const nearest=crowd>=3||hp<.45,clear=crowd<=1&&hp>=.60&&reachable;
   if(panel&&(active&&nearest||!active&&clear)){pause();pauseTab('build');const next=!active;if(!mode.toggle(next)||mode.selected()!==next)throw Error('adaptive existing UI failed');const label=next?(guardian?'ХРАНИТЕЛЬ · ФОКУС':'БОСС · ФОКУС'):'БЛИЖАЙШИЙ ВРАГ';const after=mode.panel();if((next||after)&&!after.includes(label))throw Error('adaptive label mismatch');focusLog.push({time:Math.round(time),mode:next?(guardian?'guardian':'recurring'):(guardian?'nearest-guardian':'nearest-recurring'),crowd,hp:Number(hp.toFixed(4)),reachable});resume();}
 }
 if(seekPortal`);
 if(survival)patch('function score(name){',`function score(name){if(p.evoMulti){if(name==='Страж рассвета'&&(p.wardRank||0)<1)return 29;if(name==='Лёгкая поступь'&&(p.runSpeedRank||0)<3)return 28;if(name==='Броня'&&p.armor<.26-1e-8)return 27;if(name==='Порыв воздуха'&&(p.gust||0)<3)return 26;if(name==='Регенерация'&&(p.runRegenRank||0)<3)return 25.5;}`);
 patch('return {legalBudget:1140,',`return {villageProgressionAudit:true,adaptiveTargetPolicy:true,adaptiveChecks,huntressControlPolicy:${survival},priorCampaign:${JSON.stringify(villagePrior)},startingReserve:${villageReserve},earnedRelic:p.relic?.id??null,relicCharged:!!p.relic?.charged,villageCleared:CampaignProgress.isCleared(2),swampUnlocked:CampaignProgress.isUnlocked(3),survivalRanks:{speed:p.runSpeedRank||0,regen:p.runRegenRank||0,ward:p.wardRank||0,armor:p.armor,gust:p.gust||0},legalBudget:1560,`);
}
source=source.replace(anchor,'const villagePrior='+JSON.stringify(provenance)+',villageReserve='+reserve+';('+addon.toString()+')();\n'+anchor);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source,file);
