/* One predeclared full actual Equal Echo Warrior viability attempt.
   QA input controller only; no gameplay source edits. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const file=path.join(__dirname,'balance-sim.cjs');
const src=fs.readFileSync(process.env.EARNED_ABYSS_ARCHIVE),arc=JSON.parse(src).results[0];
assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'4ade83dffb69e1a3df45c7e3293acd2987c375f0ad59ebdac87ca81d65a32fbd');
assert(arc.win&&arc.abyssCleared&&arc.abyssAfter.campaign.cleared.every(Boolean)&&arc.abyssAfter.relics.firstEmber&&!arc.abyssAfter.saveWriteFailed);
assert.equal(arc.abyssAfter.wallet,926);assert.equal(arc.legalBudget,5390);
const previous=arc.abyssAfter,history=arc.purchaseLog.map(x=>[x.id,x.cost]);assert.equal(history.reduce((a,x)=>a+x[1],0),5390);
assert.equal(process.env.BALANCE_MAP,'5');assert.equal(process.env.BALANCE_HERO,'8');assert.equal(process.env.BALANCE_DIFFICULTY,'1');assert.equal(process.env.BALANCE_SEED_OFFSET,'6');assert.equal(Number(process.argv[4]),1);
assert(!process.env.BALANCE_PROFILE&&!process.env.BALANCE_META&&!process.env.BALANCE_TRIAL&&!process.env.BALANCE_SCROLL);
let s=fs.readFileSync(file,'utf8');
function patch(old,next){assert(s.includes(old),'missing fixture marker: '+old.slice(0,100));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.startsWith(" if((hero>=3&&hero<=6)||mapId>0")),' storage.set("grimborn_3d_solo_save_v1",JSON.stringify({gold:0,forest:false,ashlands:false,campaign:{unlocked:[true,false,false,false,false,false,false,false]}}));');
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")), String.raw`  const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
patch("}start();",`}const purchaseLog=[];
 save.gold=6316;
 for(let land=0;land<8;land++){if(!CampaignProgress.isUnlocked(land)||CampaignProgress.isCleared(land)||!CampaignProgress.recordClear(land))throw Error("actual archived prior clear reconstruction failed");}
 if(JSON.stringify(save.campaign)!==JSON.stringify(${JSON.stringify(previous.campaign)}))throw Error("archived unlock mismatch");
 for(const [id,v] of Object.entries(${JSON.stringify(previous.relics)}))if(v)save.relics[id]=true;
 characterProgression();
 for(const [id,b,count] of [["damage","damage",3],["regen","health",2],["hp","health",2],["armor","armor",2]])for(let i=0;i<count;i++){rangerPermanentBranch(b);const old=save.ranger[id],cash=save.gold;buyRangerUpgrade(id,8,b);if(save.ranger[id]!==old+1||cash-save.gold!==classUpgradePrice(old))throw Error("class purchase failed");purchaseLog.push({id,cost:cash-save.gold});}
 const landPurchase=(land,prefix,ac)=>{if(!ChapterMasteryUI.open(2,land))throw Error("local menu absent");for(const [id,count] of [["damage",2],["health",2],["armor",ac]])for(let i=0;i<count;i++){const cash=save.gold,old=ChapterMastery.rank(2,land,id);if(!ChapterMasteryUI.buy(2,land,id,old)||cash-save.gold!==ChapterMastery.price(land,old))throw Error("mastery purchase failed");purchaseLog.push({id:prefix+id,cost:cash-save.gold});}};
 for(const [land,prefix] of [[1,"cave-local-"],[2,"village-local-"],[3,"swamp-local-"],[4,"fortress-local-"],[5,"local-"]])landPurchase(land,prefix,2);
 shop();for(const id of ["damage","health"])for(let i=0;i<3;i++){const cash=save.gold,old=save[id];buy(id);if(save[id]!==old+1||cash-save.gold!==60+old*50)throw Error("global purchase failed");purchaseLog.push({id:"death-retry-global-"+id,cost:cash-save.gold});}
 landPurchase(6,"necropolis-local-",1);landPurchase(7,"abyss-local-",2);
 if(save.gold!==926||JSON.stringify(purchaseLog.map(x=>[x.id,x.cost]))!==JSON.stringify(${JSON.stringify(history)}))throw Error("earned budget mismatch");
 main();openRelics();if(!equipRelic("silentBell")||save.equippedRelic!=="silentBell"||save.gold!==926)throw Error("earned relic equip failed");main();
 heroSelect();selectHero(8);if(hero!==8||!heroUnlocked(8))throw Error("native class selection failed");main();openCampaignMaps();if(!selectCampaignMap(5)||map!==5||!CampaignMapLoad.ready(5)||!GuardianEcho.unlocked())throw Error("genuine map entry failed");
 level=1;const startSave=JSON.stringify(save),storedBefore=localStorage.getItem('grimborn_3d_solo_save_v1');
 openChallenges();if(!$('panel').innerHTML.includes("РАВНЫЕ УСЛОВИЯ")||!trialBegin('echo',false,'equal'))throw Error("genuine Equal Echo entry failed");
 if(!GuardianEcho.equal()||!heroUltimateUnlocked()||p.relic?.id!==null||p.shop.flask!==1||p.shop.bell!==1||p.shop.dice!==1||p.lv!==1||p.xp!==0||hero!==8||map!==5||level!==1||save.challengeUnlocked||JSON.stringify(save)!==startSave)throw Error("wrong legal loan/start");
 const actualLoan={hp:p.hp,damage:p.damage,speed:p.speed,rate:p.rate,range:p.range,armor:p.armor,regen:p.regen,relic:p.relic.id,shop:JSON.parse(JSON.stringify(p.shop)),site:p.challenge.echo.site};`);
patch("if(!metaRanks&&(save.damage","if(false&&(save.damage");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("let simFrames=0","const echoEvents=[],phaseLog=[],toolsUsed=[],traitLog=[];const classDamage={},classBossDamage={},classCasts={},mutationLog=[];let lastStage=-1,peakBrood=0,peakCocoons=0;GameEvents.on('analytics:damage-dealt',v=>{if(v.hero!==8||v.ownerId!=='solo'||!(v.appliedDamage>0))return;const k=v.kind,o=classDamage[k]||(classDamage[k]={hits:0,damage:0});o.hits++;o.damage+=v.appliedDamage;if(v.enemy?.finalGuardian){const b=classBossDamage[k]||(classBossDamage[k]={hits:0,damage:0});b.hits++;b.damage+=v.appliedDamage;}});GameEvents.on('weapon:cast',v=>{if(v.hero===8)classCasts[v.kind]=(classCasts[v.kind]||0)+1;});let lastTrait=-10;GameEvents.on('guardian:echo-called',v=>echoEvents.push({kind:'call',time:v.at,x:v.x,y:v.y,map:v.map,difficulty:v.difficulty,siteDistance:dist(p,p.challenge.echo.site),hp:p.hp,lv:p.lv,aliveBosses:enemies.filter(e=>e.big&&!e.dead).length}));GameEvents.on('guardian:echo-record',v=>echoEvents.push({kind:'record',...v}));GameEvents.on('boss:phase',e=>{if(e.finalGuardian)phaseLog.push({phase:e.phase,time,hp:e.hp,playerHp:p.hp});});GameEvents.on('shop:activation',v=>toolsUsed.push(v));let simFrames=0");
patch("score+=botRnd()*.16;",`
 const marker=GuardianEcho.marker();
 // Real current visible HUD bearing. Remain near it while fighting, then
 // seek first legal summon at 08:15. No future spawn, teleport or hidden RNG.
 if(marker){const before=dist(p,marker),after=Math.hypot(marker.x-p.x-mx0*.52,marker.y-p.y-my0*.52),want=time>=495?35:190;
  if(before>want)score+=Math.max(-30,Math.min(30,(before-after)*(time>=495?1.15:.65)));
 }
 score+=botRnd()*.16;
`);
patch("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&simFrames<Math.ceil(901/.04)){");
patch("const dt=.04;\n  if(seekPortal",`
 const dt=.04;
 if(time>=495&&GuardianEcho.prompt()){if(!sideQuestInteraction())throw Error("visible legal call not accepted");reactAt=time;}
 if(p.hp/p.max<.4&&p.shop.flask>0){pause();if(!RunShop.activate('blackFlask'))throw Error("loaned flask failed");reactAt=time;}
 if(p.archanit.stage!==lastStage){lastStage=p.archanit.stage;mutationLog.push({stage:lastStage,time,hp:p.hp,level:p.lv});}peakBrood=Math.max(peakBrood,p.archanit.minions.length);peakCocoons=Math.max(peakCocoons,p.archanit.cocoons.length);
 if(p.classTrait.flash!==lastTrait){lastTrait=p.classTrait.flash;if(lastTrait>=0)traitLog.push(lastTrait);}
 if(seekPortal`);
patch("if(save.morbius&&p.ultimateReady&&!p.ultimateState)","if(heroUltimateUnlocked()&&p.ultimateReady&&!p.ultimateState)");
patch("const timeout=state!=='over';",`const timeout=state!=='over';const finishSave=JSON.parse(JSON.stringify(save)),startProof=JSON.parse(startSave),equalRecord=GuardianEcho.record(map,level,'equal'),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}');
const afterWithoutRecord={...finishSave};delete afterWithoutRecord.guardianEchoEqual;const baseWithoutRecord={...startProof};delete baseWithoutRecord.guardianEchoEqual;
if(JSON.stringify(afterWithoutRecord)!==JSON.stringify(baseWithoutRecord))throw Error("Echo changed campaign/account rewards");
if(win&&(!p.challenge.completed||!equalRecord||equalRecord.callMs<495000||equalRecord.callMs>=540000||equalRecord.ms>=900000||JSON.stringify(equalRecord)!==JSON.stringify(persisted.guardianEchoEqual?.maps?.[map]?.[level])))throw Error("invalid saved Equal win");
if(!win&&equalRecord)throw Error("false Equal record");
`);
patch("return {deathCause,fixtureUnlock",`return {classDamage,classBossDamage,classCasts,mutationLog,peakBrood,peakCocoons,actualLoan,startingProfile:startProof,endingProfile:finishSave,storedBefore,persisted,equalRecord,echoEvents,phaseLog,traitLog,toolsUsed,challengeReason:p.challenge?.echo?.reason??null,purchaseLog,deathCause,fixtureUnlock`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
