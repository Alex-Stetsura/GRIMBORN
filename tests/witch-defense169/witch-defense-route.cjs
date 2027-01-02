/* One full ordinary earned Witch route, exact TEST.168, no combat fixture. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),file=path.join(root,'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';assert(source.includes(anchor));const bytes=fs.readFileSync(process.env.EARNED_WITCH_PROFILE);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'7873c5dfe23517c744db9d649665d8e3fd8424673789b66e3e6b328838231ddf');const previous=JSON.parse(bytes);assert.equal(previous.gold,262);assert(previous.challengeUnlocked&&previous.campaign.cleared.every(Boolean)&&previous.campaign.victories[0]===4);assert.deepEqual(previous.challengeHeroes,{'4':true,'5':true,'6':true});assert(previous.mapChart&&previous.morbius&&previous.equippedRelic==='silentBell');
function addon(previous){
 assert(process.argv[4]==='1'&&process.env.BALANCE_HERO==='6'&&process.env.BALANCE_DIFFICULTY==='0'&&process.env.BALANCE_MAP==='0'&&process.env.BALANCE_SEED_OFFSET==='19'&&process.env.BALANCE_LIMIT_SECONDS==='2400'&&!process.env.BALANCE_TRIAL);assert(process.env.AUDIT_NO_BUDGET==='1'&&!process.env.AUDIT_GOAL&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_META&&!process.env.BALANCE_PROFILE&&!process.env.BALANCE_BOSS_FOCUS);
 patch("storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,forest:false,ashlands:false}));",`storage.set('grimborn_3d_solo_save_v1',${JSON.stringify(JSON.stringify(previous))});`);
 patch(s.split('\n').find(x=>x.startsWith(' if((hero>=3&&hero<=6)||mapId>0')),' // Exact persisted newly-earned Witch profile, historical fixtures disabled.');
 patch('if(trialMode){save.challengeUnlocked=true;chosenChallenge=trialMode;}const purchaseLog=[];start();',`const purchaseLog=[],archiveProfile=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')),loadedProfile=JSON.parse(JSON.stringify(save));
 if(JSON.stringify(archiveProfile)!==JSON.stringify(${JSON.stringify(previous)})||save.gold!==262||!save.challengeUnlocked||save.equippedRelic!=='silentBell'||!heroUnlocked(4)||!heroUnlocked(5)||!heroUnlocked(6))throw Error('wrong genuine earned Witch profile');
 main();heroSelect();const witchMenu=$('panel').innerHTML;
 if(!witchMenu.includes('Ведьма')||!witchMenu.includes('selectHero(6)'))throw Error('native Witch choice not rendered');
 if(!selectHero(6)||hero!==6||!heroUnlocked(hero))throw Error('actual unlocked Witch selection');main();const selectedMain=$('panel').innerHTML;
 characterProgression();if(state!=='progression'||!$('panel').innerHTML.includes("classPermanentMenu('witch')"))throw Error('real Witch progression unavailable');classPermanentMenu('witch');
 for(const [id,key,count] of [['armor','armor',1],['hp','health',1]])for(let i=0;i<count;i++){
  classPermanentBranch('witch',key);const target="buyClassUpgrade('witch','"+key+"','"+id+"')",btn=$('panel').innerHTML.split('<button').find(t=>t.includes('onclick="'+target+'"'));
  if(!btn||btn.split('>')[0].includes('disabled'))throw Error('actual menu purchase not enabled '+target);
  const old=save.classRanks.witch[id],cash=save.gold,price=classUpgradePrice(old);buyClassUpgrade('witch',key,id);
  if(save.classRanks.witch[id]!==old+1||cash-save.gold!==price)throw Error('actual class purchase failed '+id);
  const stored=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));if(stored.gold!==save.gold||stored.classRanks.witch[id]!==old+1)throw Error('actual purchase not persisted '+id);
  purchaseLog.push({id,key,rank:old+1,cost:price,goldAfter:save.gold});
 }
 if(save.gold!==22||purchaseLog.reduce((n,x)=>n+x.cost,0)!==240||purchaseLog.length!==2)throw Error('incorrect earned budget');
 main();openCampaignMaps();if(!selectCampaignMap(0)||map!==0||!CampaignMapLoad.ready(0))throw Error('actual map selection');main();selectDifficulty(0);
 const startingProfile=JSON.parse(JSON.stringify(save)),storedBefore=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));
 startNormalRun(false);if(state!=='play'||p.challenge||hero!==6||level!==0||map!==0||p.lv!==1||p.xp!==0||HeroBuilds.active().id!=='default'||!heroUltimateUnlocked()||p.relic.id!=='silentBell'||challengeDiscovery||Object.getOwnPropertyDescriptor(p,'hp')?.set)throw Error('native ordinary start violated');`);
 patch('function score(name){','function score(name){ if(name==="Страж рассвета"&&p.wardRank<3)return 32-p.wardRank;'); 
 patch('if(!metaRanks&&(save.damage','if(false&&(save.damage');
 patch('let ultimateUses=0;',`const proof={acceptedDashes:0,defended:{},guardianDeath:null,hurtCount:0,appliedHurt:0,revives:0,casts:0,impacts:0,acceptedPrimaryDamageCount:0,primaryAppliedDamage:0,firstCasts:[],firstImpacts:[],ultimateActivations:[],ultimateSteps:[],ultimateEnd:[],ultimateChargeReceipts:[]};
 GameEvents.on('player:dash',()=>proof.acceptedDashes++);
 GameEvents.on('player:defended',q=>proof.defended[q.kind]=(proof.defended[q.kind]||0)+1);
 GameEvents.on('player:hurt',q=>{proof.hurtCount++;proof.appliedHurt+=q.appliedDamage;});
 GameEvents.on('player:revive',()=>proof.revives++);
 GameEvents.on('enemy:death',e=>{if(e.finalGuardian)proof.guardianDeath={time,kills,hp:p.hp,max:p.max,guardianMax:e.max};});
 GameEvents.on('weapon:cast',q=>{if(q.hero===6&&q.baseKind==='hex'&&!(q.radius>0)){proof.casts++;if(proof.firstCasts.length<5)proof.firstCasts.push({time,x:q.x,y:q.y,kind:q.kind,baseKind:q.baseKind});}});
 GameEvents.on('weapon:impact',q=>{if(q.baseKind==='hex'||q.kind==='hex'){proof.impacts++;if(proof.firstImpacts.length<5)proof.firstImpacts.push({time,x:q.x,y:q.y,kind:q.kind,baseKind:q.baseKind});}});
 GameEvents.on('analytics:damage-dealt',q=>{if(q.hero===6&&q.baseKind==='hex'&&q.appliedDamage>0){proof.acceptedPrimaryDamageCount++;proof.primaryAppliedDamage+=q.appliedDamage;}});
 GameEvents.on('player:ultimate',q=>proof.ultimateActivations.push({time,kills,hero:q.hero,kind:q.kind,owner:q.owner}));GameEvents.on('player:ultimate-step',q=>proof.ultimateSteps.push({time,kind:q.kind,stage:q.stage,x:q.x,y:q.y}));GameEvents.on('player:ultimate-end',q=>proof.ultimateEnd.push({time,kind:q.kind,hero:q.hero}));
 let ultimateUses=0;`);
 patch("if(save.morbius&&p.ultimateReady&&!p.ultimateState){let near=enemies.filter(e=>!e.dead&&visible(e)&&dist(p,e)<135);if(near.length>=7||near.some(e=>e.big))ultimate();}",`if(save.morbius&&p.ultimateReady&&!p.ultimateState){let near=enemies.filter(e=>!e.dead&&visible(e)&&dist(p,e)<135);if(near.length>=7||near.some(e=>e.big)){proof.ultimateChargeReceipts.push({time,kills,charge:p.ultimateCharge,ready:p.ultimateReady,visibleNear:near.length});ultimate();}}`);
 patch("const timeout=state!=='over';",`const timeout=state!=='over';const payout=state==='over'?Economy.payout(gold,win):null;const endingProfile=JSON.parse(JSON.stringify(save)),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}');
 if(!heroUnlocked(6)||!persisted.challengeHeroes?.[6]||!proof.casts||!proof.impacts||!proof.acceptedPrimaryDamageCount)throw Error('earned Witch attack proof incomplete');
 if(payout&&(save.gold!==startingProfile.gold+payout.earned||persisted.gold!==save.gold||JSON.stringify(endingProfile)!==JSON.stringify(persisted)||saveWriteFailed))throw Error('actual ordinary payout/persistence mismatch');
 if(win&&!proof.guardianDeath)throw Error('false guardian win');
 if(p.challenge||hero!==6||map!==0||level!==0)throw Error('wrong ordinary outcome');`);
 patch('fixtureUnlock:heroId>=3&&heroId<=6','fixtureUnlock:false');
 patch('return {legalBudget:',`return {defensePolicy:"Dawn Guard rank<=3 first",finalWardRank:p.wardRank,finalWardCD:p.wardCD,payout,earnedPurchaseTotal:purchaseLog.reduce((n,x)=>n+x.cost,0),proof,witchMenu,selectedMain,archiveProfile,loadedProfile,startingProfile,storedBefore,endingProfile,persisted,rosterUnlockedAfter:{witch:heroUnlocked(6)},finalEngineSeed:simSeed,finalControllerSeed:rng,legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')('+JSON.stringify(previous)+');\n'+anchor),file);
