/* One earned Necromancer ordinary Cave route from an actual saved Forest win. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),file=path.join(root,'tests','legal-campaign-audit.cjs'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';let source=fs.readFileSync(file,'utf8');assert(source.includes(anchor));const bytes=fs.readFileSync(process.env.EARNED_NECRO_PROFILE),previous=JSON.parse(bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'6c6a8104bc19808544321450ec98e92e5670e95535d85e415524939f7212be21');assert.equal(previous.gold,428);assert.deepEqual(previous.campaign.unlocked,[true,true,false,false,false,false,false,false]);assert.deepEqual(previous.campaign.cleared,[true,false,false,false,false,false,false,false]);assert(previous.relics.ancientHeart&&!previous.equippedRelic&&!previous.morbius&&!previous.challengeUnlocked&&Object.values(previous.classRanks.necromancer).every(x=>x===0));
// Allow explicit noBudget earned-map path instead of historical map fixture.
assert(source.includes('land===0&&!scroll:Number.isInteger(land)'));source=source.replace('land===0&&!scroll:Number.isInteger(land)','land>=0&&land<=7&&!scroll:Number.isInteger(land)');
function addon(previous){
 assert(process.argv[4]==='1'&&process.env.BALANCE_HERO==='1'&&process.env.BALANCE_DIFFICULTY==='0'&&process.env.BALANCE_MAP==='1'&&process.env.BALANCE_SEED_OFFSET==='37'&&process.env.BALANCE_LIMIT_SECONDS==='2400'&&!process.env.BALANCE_TRIAL);assert(process.env.AUDIT_NO_BUDGET==='1'&&process.env.AUDIT_GOAL==='boneShield'&&process.env.AUDIT_GOAL_FOLLOW==='1'&&process.env.BALANCE_BUILD==='gravebind'&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_META&&!process.env.BALANCE_PROFILE&&!process.env.BALANCE_GIFTS&&!process.env.BALANCE_PORTAL&&!process.env.BALANCE_BOSS_FOCUS&&!process.env.BALANCE_LEGAL_SCROLL);
 patch("storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,forest:false,ashlands:false}));",`storage.set('grimborn_3d_solo_save_v1',${JSON.stringify(JSON.stringify(previous))});`);
 patch(s.split('\n').find(x=>x.startsWith(' if((hero>=3&&hero<=6)||mapId>0')),' // Exact persisted Forest victory, all earlier fixture opens disabled.');
 const old=s.split('\n').find(x=>x.startsWith(' hero=heroId;level=difficulty;map=mapId;'));assert(old.includes('const purchaseLog=[];start();'));const choose=old.slice(old.indexOf('pause();'));
 patch(old,`const purchaseLog=[],archiveProfile=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')),loadedProfile=JSON.parse(JSON.stringify(save));
 if(JSON.stringify(archiveProfile)!==JSON.stringify(${JSON.stringify(previous)})||save.gold!==428||!CampaignProgress.isUnlocked(1)||CampaignProgress.isCleared(1)||!save.relics.ancientHeart||save.equippedRelic||save.morbius||!Object.values(save.classRanks.necromancer).every(v=>v===0))throw Error('wrong genuine earned predecessor');
 main();heroSelect();const necroMenu=$('panel').innerHTML;if(!necroMenu.includes('selectHero(1)')||!necroMenu.includes('Некромант'))throw Error('native Necromancer menu unavailable');if(!selectHero(1)||hero!==1||!heroUnlocked(1))throw Error('actual Necromancer selection');main();openHeroBuilds();const buildMenu=$('panel').innerHTML;if(!buildMenu.includes("selectHeroBuild('gravebind')")||!buildMenu.includes('Могильная печать'))throw Error('native archetype unavailable');selectHeroBuild('gravebind');if(HeroBuilds.selected(1).id!=='gravebind')throw Error('native archetype selection');
 main();characterProgression();if(state!=='progression'||!$('panel').innerHTML.includes("classPermanentMenu('necromancer')"))throw Error('native progression unavailable');classPermanentMenu('necromancer');
 for(const id of ['hp','armor','regen'])for(let i=0;i<2;i++){
  const key='armor';classPermanentBranch('necromancer',key);const target="buyClassUpgrade('necromancer','"+key+"','"+id+"')",btn=$('panel').innerHTML.split('<button').find(t=>t.includes('onclick="'+target+'"'));
  if(!btn||btn.split('>')[0].includes('disabled'))throw Error('actual menu purchase not enabled '+target);
  const rank=save.classRanks.necromancer[id],cash=save.gold,price=classUpgradePrice(rank);buyClassUpgrade('necromancer',key,id);
  if(save.classRanks.necromancer[id]!==rank+1||cash-save.gold!==price)throw Error('actual purchase failed '+id);
  const persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));if(persisted.gold!==save.gold||persisted.classRanks.necromancer[id]!==rank+1)throw Error('actual purchase not persisted '+id);
  purchaseLog.push({id,key,rank:rank+1,cost:price,goldAfter:save.gold});
 }
 if(save.gold!==23||purchaseLog.reduce((n,x)=>n+x.cost,0)!==405||purchaseLog.length!==6)throw Error('wrong earned budget');
 main();openRelics();const relicMenu=$('panel').innerHTML;if(!relicMenu.includes("equipRelic('ancientHeart')")||!equipRelic('ancientHeart')||save.equippedRelic!=='ancientHeart')throw Error('actual earned relic selection');
 main();openCampaignMaps();const mapMenu=$('panel').innerHTML;if(!selectCampaignMap(1)||map!==1||!CampaignMapLoad.ready(1))throw Error('native earned map selection');main();selectDifficulty(0);
 const startingProfile=JSON.parse(JSON.stringify(save)),storedBefore=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));if(JSON.stringify(startingProfile)!==JSON.stringify(storedBefore))throw Error('starting profile not persisted');
 startNormalRun(false);if(state!=='play'||p.challenge||Expedition.active()||hero!==1||level!==0||map!==1||p.lv!==1||p.xp!==0||HeroBuilds.active().id!=='gravebind'||heroUltimateUnlocked()||p.relic.id!=='ancientHeart'||challengeDiscovery||Object.getOwnPropertyDescriptor(p,'hp')?.set)throw Error('native ordinary start violated');${choose}`);
 patch('if(!metaRanks&&(save.damage','if(false&&(save.damage');
 patch('function score(name){',`function score(name){
 if(name==='Приём: Прах опоры')return 35;
 if(name==='Страж рассвета'&&p.wardRank<2)return 34-p.wardRank;
 if(p.max<170&&name==='Живучесть')return 32;
 if(p.max<170&&name==='Закалка')return 31;
 if(name==='Лёгкая поступь'&&(p.runSpeedRank||0)<2)return 30;
 `);
 patch('picks.push({time:Math.round(time*100)/100,level:p.lv,offered:offered.map(o=>o.name),chosen:chosen.name});',`picks.push({time:Math.round(time*100)/100,level:p.lv,offered:offered.map(o=>o.name),chosen:chosen.name,before:{hp:p.hp,max:p.max,wardRank:p.wardRank,speedRank:p.runSpeedRank||0,boneRank:p.boneShield,evolved:!!p.evoBoneShield},ranked});`);
 patch('let ultimateUses=0;',`const proof={acceptedDashes:0,defended:{},guardianDeath:null,hurtCount:0,appliedHurt:0,traitMitigated:0,heartActivations:[],relicUnlocks:[],casts:0,impacts:0,acceptedMagicCount:0,magicAppliedDamage:0,boneShieldCasts:0,boneShieldEvolvedCasts:0,firstCasts:[],firstImpacts:[],signatureSamples:[]};
 GameEvents.on('player:dash',()=>proof.acceptedDashes++);
 GameEvents.on('player:defended',q=>proof.defended[q.kind]=(proof.defended[q.kind]||0)+1);
 GameEvents.on('player:hurt',q=>{proof.hurtCount++;proof.appliedHurt+=q.appliedDamage;if(p.classTrait?.flash===time)proof.traitMitigated++;});
 GameEvents.on('relic:activation',q=>{if(q.id==='ancientHeart')proof.heartActivations.push({at:time,hp:p.hp,max:p.max,used:p.relic.used});});
 GameEvents.on('relic:unlocked',q=>proof.relicUnlocks.push({at:time,id:q.id,map:q.map}));
 GameEvents.on('enemy:death',e=>{if(e.finalGuardian)proof.guardianDeath={time,kills,hp:p.hp,max:p.max,guardianMax:e.max};});
 GameEvents.on('weapon:cast',q=>{if(q.hero===1&&q.baseKind==='magic'&&!(q.radius>0)){proof.casts++;if(proof.firstCasts.length<5)proof.firstCasts.push({time,kind:q.kind,baseKind:q.baseKind});}if(q.hero===1&&q.kind==='boneShield'){proof.boneShieldCasts++;if(q.evolution)proof.boneShieldEvolvedCasts++;}});
 GameEvents.on('weapon:impact',q=>{if(q.baseKind==='magic'||q.kind==='magic'){proof.impacts++;if(proof.firstImpacts.length<5)proof.firstImpacts.push({time,kind:q.kind,baseKind:q.baseKind});}});
 GameEvents.on('analytics:damage-dealt',q=>{if(q.hero===1&&q.baseKind==='magic'&&q.appliedDamage>0){proof.acceptedMagicCount++;proof.magicAppliedDamage+=q.appliedDamage;}});
 let ultimateUses=0;`);
 patch('if(time>=nextMinute){minuteStats.push(',`if(time>=nextMinute){proof.signatureSamples.push({time,boneRank:p.boneShield,wardRank:p.wardRank,speedRank:p.runSpeedRank||0,status:HeroBuilds.signatureStatus()});minuteStats.push(`);
 patch("const timeout=state!=='over';",`const timeout=state!=='over';const payout=state==='over'?Economy.payout(gold,win):null;const endingProfile=JSON.parse(JSON.stringify(save)),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}');
 if(!heroUnlocked(1)||!proof.casts||!proof.impacts||!proof.acceptedMagicCount)throw Error('actual attack proof incomplete');
 if(payout&&(save.gold!==startingProfile.gold+payout.earned||persisted.gold!==save.gold||JSON.stringify(endingProfile)!==JSON.stringify(persisted)||saveWriteFailed))throw Error('actual ordinary payout/persistence mismatch');
 if(win&&!proof.guardianDeath)throw Error('false guardian win');
 if(p.challenge||hero!==1||map!==1||level!==0||ultimateUses)throw Error('wrong ordinary outcome');`);
 patch('fixtureUnlock:heroId>=3&&heroId<=6','fixtureUnlock:false');patch('mapFixtureUnlocked:mapId>0','mapFixtureUnlocked:false');
 patch('return {legalBudget:',`return {defensePolicy:'signature, ward<2, maxHP<170, speedRank<2, boneShield legal goal',finalWardRank:p.wardRank,finalBoneRank:p.boneShield,finalBoneEvolved:!!p.evoBoneShield,finalSpeedRank:p.runSpeedRank||0,finalSignature:HeroBuilds.signatureStatus(),finalHeartUsed:p.relic.used,payout,earnedPurchaseTotal:purchaseLog.reduce((n,x)=>n+x.cost,0),proof,necroMenu,buildMenu,relicMenu,mapMenu,archiveProfile,loadedProfile,startingProfile,storedBefore,endingProfile,persisted,finalEngineSeed:simSeed,finalControllerSeed:rng,legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')('+JSON.stringify(previous)+');\n'+anchor),file);
