/* One genuine earned ordinary Berserker in Cave, Warrior. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),file=path.join(root,'tests','legal-campaign-audit.cjs'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';let source=fs.readFileSync(file,'utf8');assert(source.includes(anchor));const bytes=fs.readFileSync(process.env.EARNED_BERSERKER_PROFILE),previous=JSON.parse(bytes);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'74d281153140422bea49afa5f1facf0940238370f1066a5790dea93c41d3d891');assert.equal(previous.gold,1030);assert(previous.challengeHeroes['4']&&previous.morbius&&previous.equippedRelic==='silentBell'&&previous.campaign.cleared.every(Boolean)&&Object.values(previous.classRanks.berserker).every(x=>x===0));
assert(source.includes('land===0&&!scroll:Number.isInteger(land)'));source=source.replace('land===0&&!scroll:Number.isInteger(land)','land>=0&&land<=7&&!scroll:Number.isInteger(land)');
function addon(previous){
 assert(process.argv[4]==='1'&&process.env.BALANCE_HERO==='4'&&process.env.BALANCE_DIFFICULTY==='1'&&process.env.BALANCE_MAP==='1'&&process.env.BALANCE_SEED_OFFSET==='38'&&process.env.BALANCE_LIMIT_SECONDS==='2400'&&!process.env.BALANCE_TRIAL);assert(process.env.AUDIT_NO_BUDGET==='1'&&process.env.AUDIT_GOAL==='blades'&&process.env.AUDIT_GOAL_FOLLOW==='1'&&!process.env.BALANCE_BUILD&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_META&&!process.env.BALANCE_PROFILE&&!process.env.BALANCE_GIFTS&&!process.env.BALANCE_PORTAL&&!process.env.BALANCE_BOSS_FOCUS&&!process.env.BALANCE_LEGAL_SCROLL);
 patch("storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,forest:false,ashlands:false}));",`storage.set('grimborn_3d_solo_save_v1',${JSON.stringify(JSON.stringify(previous))});`);
 patch(s.split('\n').find(x=>x.startsWith(' if((hero>=3&&hero<=6)||mapId>0')),' // Exact previously settled genuinely acquired Berserker profile, historical fixtures removed.');
 const old=s.split('\n').find(x=>x.startsWith(' hero=heroId;level=difficulty;map=mapId;'));assert(old.includes('const purchaseLog=[];start();'));const choose=old.slice(old.indexOf('pause();'));
 patch(old,`const purchaseLog=[],archiveProfile=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')),loadedProfile=JSON.parse(JSON.stringify(save));
 if(JSON.stringify(archiveProfile)!==JSON.stringify(${JSON.stringify(previous)})||save.gold!==1030||!CampaignProgress.isUnlocked(1)||!CampaignProgress.isCleared(1)||!save.morbius||save.equippedRelic!=='silentBell'||!heroUnlocked(4)||!Object.values(save.classRanks.berserker).every(v=>v===0))throw Error('wrong genuine earned predecessor');
 main();heroSelect();const heroMenu=$('panel').innerHTML;if(!heroMenu.includes('selectHero(4)')||!heroMenu.includes('Берсерк'))throw Error('native Berserker menu unavailable');if(!selectHero(4)||hero!==4||!heroUnlocked(4))throw Error('actual Berserker selection');main();openHeroBuilds();const buildMenu=$('panel').innerHTML;if(!buildMenu.includes("selectHeroBuild('default')"))throw Error('native default archetype unavailable');selectHeroBuild('default');if(HeroBuilds.selected(4).id!=='default')throw Error('native archetype selection');
 main();characterProgression();if(state!=='progression'||!$('panel').innerHTML.includes("classPermanentMenu('berserker')"))throw Error('native progression unavailable');classPermanentMenu('berserker');
 for(const [id,key,count] of [['hp','health',2],['armor','armor',3],['damage','damage',3],['rate','damage',2],['speed','health',2]])for(let i=0;i<count;i++){
  classPermanentBranch('berserker',key);const target="buyClassUpgrade('berserker','"+key+"','"+id+"')",btn=$('panel').innerHTML.split('<button').find(t=>t.includes('onclick="'+target+'"'));
  if(!btn||btn.split('>')[0].includes('disabled'))throw Error('actual menu purchase not enabled '+target);
  const rank=save.classRanks.berserker[id],cash=save.gold,price=classUpgradePrice(rank);buyClassUpgrade('berserker',key,id);
  if(save.classRanks.berserker[id]!==rank+1||cash-save.gold!==price)throw Error('actual purchase failed '+id);
  const persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));if(persisted.gold!==save.gold||persisted.classRanks.berserker[id]!==rank+1)throw Error('actual purchase not persisted '+id);
  purchaseLog.push({id,key,rank:rank+1,cost:price,goldAfter:save.gold});
 }
 if(save.gold!==115||purchaseLog.reduce((n,x)=>n+x.cost,0)!==915||purchaseLog.length!==12)throw Error('wrong earned budget');
 main();openCampaignMaps();const mapMenu=$('panel').innerHTML;if(!selectCampaignMap(1)||map!==1||!CampaignMapLoad.ready(1))throw Error('native earned map selection');main();selectDifficulty(1);
 const startingProfile=JSON.parse(JSON.stringify(save)),storedBefore=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));if(JSON.stringify(startingProfile)!==JSON.stringify(storedBefore))throw Error('starting profile not persisted');
 startNormalRun(false);if(state!=='play'||p.challenge||Expedition.active()||hero!==4||level!==1||map!==1||p.lv!==1||p.xp!==0||HeroBuilds.active().id!=='default'||!heroUltimateUnlocked()||p.relic.id!=='silentBell'||challengeDiscovery||Object.getOwnPropertyDescriptor(p,'hp')?.set)throw Error('native ordinary start violated');${choose}`);
 patch('if(!metaRanks&&(save.damage','if(false&&(save.damage');
 patch('function score(name){',`function score(name){
 if(name==='Броня'&&p.armor<.30)return 35;
 if(name==='Страж рассвета'&&p.wardRank<2)return 34-p.wardRank;
 if(name==='Лёгкая поступь'&&(p.runSpeedRank||0)<2)return 33;
 if(p.max<235&&name==='Живучесть')return 32;
 if(p.max<235&&name==='Закалка')return 31;
 `);
 patch('picks.push({time:Math.round(time*100)/100,level:p.lv,offered:offered.map(o=>o.name),chosen:chosen.name});',`picks.push({time:Math.round(time*100)/100,level:p.lv,offered:offered.map(o=>o.name),chosen:chosen.name,before:{hp:p.hp,max:p.max,armor:p.armor,wardRank:p.wardRank,speedRank:p.runSpeedRank||0,blades:p.blades},ranked});`);
 patch('let ultimateUses=0;',`const proof={acceptedDashes:0,defended:{},guardianDeath:null,hurtCount:0,appliedHurt:0,traitMitigated:0,relicActivations:[],relicUnlocks:[],castsByKind:{},impactsByKind:{},acceptedDamage:{},ultimateHits:0,ultimateDamage:0,lowHealthCasts:0,firstCasts:[],firstImpacts:[]};
 GameEvents.on('player:dash',()=>proof.acceptedDashes++);
 GameEvents.on('player:defended',q=>proof.defended[q.kind]=(proof.defended[q.kind]||0)+1);
 GameEvents.on('player:hurt',q=>{proof.hurtCount++;proof.appliedHurt+=q.appliedDamage;if(p.classTrait?.flash===time)proof.traitMitigated++;});
 GameEvents.on('relic:activation',q=>proof.relicActivations.push({at:time,id:q.id,hp:p.hp,max:p.max}));
 GameEvents.on('relic:unlocked',q=>proof.relicUnlocks.push({at:time,id:q.id,map:q.map}));
 GameEvents.on('enemy:death',e=>{if(e.finalGuardian)proof.guardianDeath={time,kills,hp:p.hp,max:p.max,guardianMax:e.max};});
 GameEvents.on('weapon:cast',q=>{if(q.hero!==4)return;const k=q.kind;proof.castsByKind[k]=(proof.castsByKind[k]||0)+1;if(q.baseKind==='melee'&&p.hp/p.max<.45)proof.lowHealthCasts++;if(proof.firstCasts.length<8)proof.firstCasts.push({time,kind:k,baseKind:q.baseKind});});
 GameEvents.on('weapon:impact',q=>{const k=q.kind;proof.impactsByKind[k]=(proof.impactsByKind[k]||0)+1;if(proof.firstImpacts.length<8)proof.firstImpacts.push({time,kind:k,baseKind:q.baseKind});});
 GameEvents.on('analytics:damage-dealt',q=>{if(q.hero===4&&q.appliedDamage>0){const k=q.kind,entry=proof.acceptedDamage[k]||(proof.acceptedDamage[k]={hits:0,damage:0});entry.hits++;entry.damage+=q.appliedDamage;if(q.ultimate){proof.ultimateHits++;proof.ultimateDamage+=q.appliedDamage;}}});
 let ultimateUses=0;`);
 patch("const timeout=state!=='over';",`const timeout=state!=='over';const payout=state==='over'?Economy.payout(gold,win):null;const endingProfile=JSON.parse(JSON.stringify(save)),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}');
 if(!heroUnlocked(4)||!Object.keys(proof.castsByKind).length||!Object.keys(proof.acceptedDamage).length)throw Error('actual attack proof incomplete');
 if(payout&&(save.gold!==startingProfile.gold+payout.earned||persisted.gold!==save.gold||JSON.stringify(endingProfile)!==JSON.stringify(persisted)||saveWriteFailed))throw Error('actual ordinary payout/persistence mismatch');
 if(win&&!proof.guardianDeath)throw Error('false guardian win');
 if(p.challenge||hero!==4||map!==1||level!==1)throw Error('wrong ordinary outcome');`);
 patch('fixtureUnlock:heroId>=3&&heroId<=6','fixtureUnlock:false');patch('mapFixtureUnlocked:mapId>0','mapFixtureUnlocked:false');
 patch('return {legalBudget:',`return {policy:'armor<.30, ward<2, speedRank<2, maxHP<235, blades legal goal',finalWardRank:p.wardRank,finalBlades:p.blades,finalSpeedRank:p.runSpeedRank||0,payout,earnedPurchaseTotal:purchaseLog.reduce((n,x)=>n+x.cost,0),proof,heroMenu,buildMenu,mapMenu,archiveProfile,loadedProfile,startingProfile,storedBefore,endingProfile,persisted,finalEngineSeed:simSeed,finalControllerSeed:rng,legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')('+JSON.stringify(previous)+');\n'+anchor),file);
