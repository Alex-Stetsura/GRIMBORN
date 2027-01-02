/* One predeclared earned-development Witch trial from actual prior Knight loss, TEST.166. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),file=path.join(root,'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';assert(source.includes(anchor));const bytes=fs.readFileSync(process.env.EARNED_KNIGHT_PROFILE);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'6021e63c5db5181923182895887dfb71af39f39936582bb8b225dcd31ea57031');const previous=JSON.parse(bytes);assert.equal(previous.gold,1724);assert(previous.challengeUnlocked&&previous.campaign.cleared.every(Boolean)&&previous.campaign.victories[0]===3);assert.deepEqual(previous.challengeHeroes,{'4':true,'5':true,'6':false});assert(previous.mapChart&&previous.morbius&&previous.equippedRelic==='silentBell');
function addon(previous){
 assert(process.argv[4]==='1'&&process.env.BALANCE_HERO==='5'&&process.env.BALANCE_DIFFICULTY==='1'&&process.env.BALANCE_MAP==='0'&&process.env.BALANCE_SEED_OFFSET==='4'&&process.env.BALANCE_TRIAL==='noheal');assert(process.env.AUDIT_NO_BUDGET==='1'&&!process.env.AUDIT_GOAL&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_META&&!process.env.BALANCE_PROFILE&&!process.env.BALANCE_BOSS_FOCUS);
 patch("storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,forest:false,ashlands:false}));",`storage.set('grimborn_3d_solo_save_v1',${JSON.stringify(JSON.stringify(previous))});`);
 patch(s.split('\n').find(x=>x.startsWith(' if((hero>=3&&hero<=6)||mapId>0')),' // Exact persisted earned profile; historical trial fixtures deliberately disabled.');
 patch('if(trialMode){save.challengeUnlocked=true;chosenChallenge=trialMode;}const purchaseLog=[];start();',`const purchaseLog=[],archiveProfile=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')),loadedProfile=JSON.parse(JSON.stringify(save));
 if(JSON.stringify(archiveProfile)!==JSON.stringify(${JSON.stringify(previous)})||save.gold!==1724||!save.challengeUnlocked||save.equippedRelic!=='silentBell'||!heroUnlocked(4)||!heroUnlocked(5)||heroUnlocked(6))throw Error('wrong genuine earned Knight profile');
 main();heroSelect();if(!selectHero(5)||hero!==5||!heroUnlocked(hero))throw Error('actual hero selection');main();
 characterProgression();if(state!=='progression'||!$('panel').innerHTML.includes("classPermanentMenu('cursedKnight')"))throw Error('actual Knight progression unavailable');classPermanentMenu('cursedKnight');
 for(const [id,key,count] of [['hp','health',4],['armor','armor',4],['damage','damage',4],['rate','damage',3],['speed','health',2],['dash','armor',1]])for(let i=0;i<count;i++){
  classPermanentBranch('cursedKnight',key);const target="buyClassUpgrade('cursedKnight','"+key+"','"+id+"')",btn=$('panel').innerHTML.split('<button').find(t=>t.includes('onclick="'+target+'"'));
  if(!btn||btn.split('>')[0].includes('disabled'))throw Error('native menu purchase not enabled '+target);
  const old=save.classRanks.cursedKnight[id],cash=save.gold,price=classUpgradePrice(old);buyClassUpgrade('cursedKnight',key,id);
  if(save.classRanks.cursedKnight[id]!==old+1||cash-save.gold!==price)throw Error('actual class purchase failed '+id);
  const stored=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));if(stored.gold!==save.gold||stored.classRanks.cursedKnight[id]!==old+1)throw Error('actual purchase not persisted '+id);
  purchaseLog.push({id,key,rank:old+1,cost:price,goldAfter:save.gold});
 }
 if(save.gold!==54||purchaseLog.reduce((n,x)=>n+x.cost,0)!==1670||purchaseLog.length!==18)throw Error('incorrect earned budget');
 main();openCampaignMaps();if(!selectCampaignMap(0)||map!==0||!CampaignMapLoad.ready(0))throw Error('actual map selection');main();selectDifficulty(1);openChallenges();const actualMenu=$('panel').innerHTML;if(!challengeAvailable('noheal')||!actualMenu.includes("trialBegin('noheal')")||!actualMenu.includes('Ведьма')||!actualMenu.includes('без восстановления HP и воскрешений'))throw Error('native noheal challenge option unavailable');
 const startingProfile=JSON.parse(JSON.stringify(save)),storedBefore=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));
 if(!trialBegin('noheal',false)||state!=='play'||!p.challenge||p.challenge.id!=='noheal'||!challengeNoHeal()||hero!==5||level!==1||map!==0||p.lv!==1||p.xp!==0||HeroBuilds.active().id!=='default'||!heroUltimateUnlocked()||p.relic.id!=='silentBell'||challengeDiscovery||!Object.getOwnPropertyDescriptor(p,'hp')?.set)throw Error('native trial start violated');`);
 patch('if(!metaRanks&&(save.damage','if(false&&(save.damage');
 patch('function score(name){',`function score(name){
 // Defense-first offer ranking, fixed before running; choose a legal offered card only.
 if(name==='Живучесть'||name==='Закалка'||name==='Регенерация'||name==='Вампиризм')return -10;
 if(name==='Страж рассвета'&&(p.wardRank||0)<3)return 40;
 if(name==='Броня'&&p.armor<.49)return 39;
 if(name==='Лёгкая поступь'&&(p.runSpeedRank||0)<3)return 38;
 if(name==='Эволюция: Цитадель костей')return 37;
 if(name==='Костяной заслон'&&(p.boneShield||0)<5)return 36;
 if(name==='Шаг тени'&&(p.shadowStep||0)<2)return 35;
 if(name==='Эволюция: Клинки жнеца')return 34;
 if(name==='Клинки'&&p.blades<7)return 33;
 if(name==='Порыв воздуха'&&(p.gust||0)<3)return 32;
 if(name==='Ярость')return 31;
 if(name==='Сила')return 30;
 if(name==='Тяжёлые удары')return 29;
 if(name==='Точность')return 27;


 `);
 patch('let ultimateUses=0;',`const nohealProof={nativeHpSetter:!!Object.getOwnPropertyDescriptor(p,'hp')?.set,initialHp:p.hp,initialMax:p.max,initialRegen:p.regen,initialLeech:p.leech,observations:0,hpIncreaseCount:0,positiveIncreaseSum:0,maxHpChanges:[],reviveEvents:0,flaskEvents:0,shopEvents:[],wardEvents:0,boneInterceptEvents:0,innateFrontShieldEvents:0,innateMinDot:null,innateConeViolations:0,bastionDamageEvents:0,relicEvents:[],offeredHealCards:0,offerChecks:0,offeredCount:0,acceptedDashEvents:0,failedFrames:0,hurtTotal:0,guardianDeath:null,hpViolations:[]};let prevHp=p.hp,prevMax=p.max,lastTraitFlash=p.classTrait?.flash;
 function obsHp(where){const t=nohealProof,x=p.hp,m=p.max;t.observations++;if(x>prevHp+1e-8){t.hpIncreaseCount++;t.positiveIncreaseSum+=x-prevHp;if(t.hpViolations.length<12)t.hpViolations.push({where,time,before:prevHp,after:x});}if(m!==prevMax){if(t.maxHpChanges.length<50)t.maxHpChanges.push({where,time,hpBefore:prevHp,hpAfter:x,maxBefore:prevMax,maxAfter:m});}prevHp=x;prevMax=m;}
 GameEvents.on('player:revive',()=>nohealProof.reviveEvents++);GameEvents.on('player:dash',()=>nohealProof.acceptedDashEvents++);GameEvents.on('player:defended',q=>{if(q.kind==='dawnWard')nohealProof.wardEvents++;if(q.kind==='boneShield')nohealProof.boneInterceptEvents++;});GameEvents.on('relic:activation',q=>{nohealProof.relicEvents.push({id:q.id,time});});GameEvents.on('shop:activation',q=>{nohealProof.shopEvents.push(q);if(q.id==='blackFlask')nohealProof.flaskEvents++;});GameEvents.on('player:hurt',q=>{nohealProof.hurtTotal+=q.appliedDamage;if(p.ultimateState?.kind==='bastion'&&time<p.ultimateState.ends)nohealProof.bastionDamageEvents++;if(p.classTrait?.flash!==lastTraitFlash){lastTraitFlash=p.classTrait?.flash;nohealProof.innateFrontShieldEvents++;const dx=q.sourceX-p.x,dy=q.sourceY-p.y,n=Math.hypot(dx,dy),dot=n>1?(dx*p.dx+dy*p.dy)/n:0;nohealProof.innateMinDot=Math.min(nohealProof.innateMinDot??Infinity,dot);if(dot<.45-1e-8)nohealProof.innateConeViolations++;}obsHp('damage');});GameEvents.on('enemy:death',e=>{if(e.finalGuardian)nohealProof.guardianDeath={time,hp:p.hp,max:p.max,failed:p.challenge.failed};});
 let ultimateUses=0;`);
 patch("if(!offered.length||typeof window.selectSkill!=='function')",`nohealProof.offerChecks++;nohealProof.offeredCount+=offered.length;nohealProof.offeredHealCards+=offered.filter(o=>['Регенерация','Вампиризм'].includes(o.name)).length;
 if(!offered.length||typeof window.selectSkill!=='function')`);
 patch('window.selectSkill(chosen.i);','window.selectSkill(chosen.i);obsHp("upgrade:"+chosen.name);');
 patch('anim+=dt;const previous=p.hp;update(dt);','anim+=dt;const previous=p.hp;update(dt);obsHp("update");if(p.challenge.failed)nohealProof.failedFrames++;');
 patch("const timeout=state!=='over';",`const timeout=state!=='over';const endingProfile=JSON.parse(JSON.stringify(save)),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}'),payout=state==='over'?Economy.payout(gold,win):null;
 if(win&&!p.challenge.failed&&(!p.challenge.completed||p.challenge.reward!=='Ведьма'||!heroUnlocked(6)||!persisted.challengeHeroes?.[6]))throw Error('actual earned reward missing');
 if((!win||p.challenge.failed)&&(p.challenge.completed||save.challengeHeroes[6]))throw Error('false reward');
 if(!save.challengeHeroes[4]||!save.challengeHeroes[5]||!save.challengeUnlocked||saveWriteFailed)throw Error('other roster flags changed');
 if(payout&&save.gold!==startingProfile.gold+payout.earned)throw Error('actual ordinary payout mismatch');`);
 patch('fixtureUnlock:heroId>=3&&heroId<=6','fixtureUnlock:false');
 patch('return {legalBudget:',`return {nohealProof,earnedPurchaseTotal:purchaseLog.reduce((n,x)=>n+x.cost,0),archiveProfile,loadedProfile,startingProfile,storedBefore,endingProfile,persisted,payout,rosterUnlockedAfter:{berserker:heroUnlocked(4),knight:heroUnlocked(5),witch:heroUnlocked(6)},trialReward:p.challenge.reward,finalEngineSeed:simSeed,finalControllerSeed:rng,legalBudget:`);
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')('+JSON.stringify(previous)+');\n'+anchor),file);
