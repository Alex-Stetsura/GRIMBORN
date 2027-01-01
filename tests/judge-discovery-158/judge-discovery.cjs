/* One legal Nightmare discovery route from exact archived earned profile.
 * Chart-visible objective navigation only; no teleport, free gold, rank or unlock. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),file=path.join(root,'tests','legal-campaign-audit.cjs'),source=fs.readFileSync(file,'utf8'),anchor='const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);';assert(source.includes(anchor));
const bytes=fs.readFileSync(process.env.EARNED_PROFILE_ARCHIVE);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),'838d5de2d1a2872a59efb2d7d03677fc23c7f8e387c336a8446b4e532f538a5d');const previous=JSON.parse(bytes).results[0].persisted;
assert.equal(previous.gold,926);assert(previous.campaign.cleared.every(Boolean)&&previous.campaign.victories.every(v=>v===1));assert.equal(previous.challengeUnlocked,false);assert.deepEqual(previous.challengeHeroes,{'4':false,'5':false,'6':false});assert(!previous.mapChart&&!previous.morbius&&previous.equippedRelic==='silentBell');
function addon(previous){
 assert(process.env.BALANCE_HERO==='2'&&process.env.BALANCE_DIFFICULTY==='2'&&process.env.BALANCE_MAP==='0'&&process.env.BALANCE_SEED_OFFSET==='4');
 assert(process.env.AUDIT_NO_BUDGET==='1'&&process.env.AUDIT_GOAL==='multi'&&process.env.AUDIT_GOAL_FOLLOW==='1'&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_META&&!process.env.BALANCE_PROFILE);assert(!process.env.BALANCE_BUILD||process.env.BALANCE_BUILD==='default');
 patch("storage.set('grimborn_3d_solo_save_v1',JSON.stringify({gold:0,forest:false,ashlands:false}));",`storage.set('grimborn_3d_solo_save_v1',${JSON.stringify(JSON.stringify(previous))});`);
 patch('const elements=new Map(),storage=new Map(),frames=[];', 'const elements=new Map(),storage=new Map(),frames=[],mapDrawProof=[];');
 patch("if(k==='createImageData')", "if(k==='fillText')return (...args)=>{if(args[0]==='?'&&mapDrawProof.length<800)mapDrawProof.push(args.slice(0,3));};if(k==='createImageData')");
 patch('const ctx=vm.createContext({crypto:', 'const ctx=vm.createContext({mapDrawProof,crypto:');
 patch('const purchaseLog=[];start();',`const purchaseLog=[],archivedProfile=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')),loadedProfile=JSON.parse(JSON.stringify(save));
 if(JSON.stringify(archivedProfile)!==JSON.stringify(${JSON.stringify(previous)})||save.gold!==926||save.challengeUnlocked||save.mapChart||save.morbius||save.equippedRelic!=='silentBell'||!save.campaign.cleared.every(Boolean)||Object.values(save.challengeHeroes).some(Boolean))throw Error('wrong earned archive');
 main();openChallenges();const lockPanel=$('panel').innerHTML;if(!lockPanel.includes('Судью Обетов')||challengeAvailable('dash')||trialBegin('dash',false))throw Error('unexpected roster unlock');main();
 shop();for(const id of ['mapChart','morbius']){const cash=save.gold,price=Economy.prices[id];if(!$('panel').innerHTML.includes("purchaseItem('"+id+"')"))throw Error('actual shop button missing '+id);purchaseItem(id);if(!save[id]||cash-save.gold!==price||saveWriteFailed)throw Error('real purchase failed '+id);purchaseLog.push({id,cost:price,before:cash,after:save.gold});}
 if(save.gold!==336)throw Error('wrong remaining genuine gold');main();heroSelect();if(!selectHero(2)||hero!==2||!heroUnlocked(hero))throw Error('actual hero selection');main();openCampaignMaps();if(!selectCampaignMap(0)||map!==0||!CampaignMapLoad.ready(0))throw Error('actual map selection');main();selectDifficulty(2);if(level!==2||state!=='menu')throw Error('actual difficulty selection');
 const afterPurchase=JSON.parse(JSON.stringify(save)),storedAfterPurchase=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1'));if(!startNormalRun(false)&&state!=='play')throw Error('normal start rejected');
 if(hero!==2||level!==2||map!==0||p.lv!==1||p.xp!==0||p.challenge||!heroUltimateUnlocked()||!trialMapMarker()||!p.relic||p.relic.id!=='silentBell')throw Error('not actual nightmare discovery start');`);
 patch('if(!metaRanks&&(save.damage','if(false&&(save.damage');
 patch('let ultimateUses=0;',`const judgeLog={startPosition:{x:p.x,y:p.y},chartChecks:[],closestMarkerDistance:Infinity,marker:null,judgeSpawn:null,phases:[],warningCount:0,acceptedJudgeHits:0,acceptedJudgeDamage:0,judgeDeath:null,keySaveAtDeath:null,cutoff:900};
 let chartTarget=null,nextChart=0;
 function readChart(){if(state!=='play'||save.challengeUnlocked||challengeDiscovery?.enemy)return;const before=mapDrawProof.length;pause();pauseTab('map');if(state!=='pause'||!Atlas.full||!$('panel').innerHTML.includes('fullMap'))throw Error('actual map unavailable');atlasZoom(true);drawAtlas('fullMap',performance.now(),true);const marker=atlasMarkers(true).find(q=>q.symbol==='?'&&q.name==='Обитель Обетов');if(!marker||mapDrawProof.length<=before)throw Error('question marker not rendered on actual chart');chartTarget={x:marker.x,y:marker.y};judgeLog.marker=chartTarget;judgeLog.chartChecks.push({time,p:{x:p.x,y:p.y},distance:dist(p,chartTarget),drawnGlyphs:mapDrawProof.length-before});judgeLog.closestMarkerDistance=Math.min(judgeLog.closestMarkerDistance,dist(p,chartTarget));resume();nextChart=time+5;}
 GameEvents.on('boss:spawn',e=>{if(e.trialJudge){judgeLog.judgeSpawn={time,x:p.x,y:p.y,distance:dist(p,chartTarget),hp:p.hp,lv:p.lv,enemyHp:e.hp};chartTarget=null;}});
 GameEvents.on('boss:phase',e=>{if(e.trialJudge)judgeLog.phases.push({time,phase:e.phase,hp:e.hp,playerHp:p.hp});});
 GameEvents.on('boss:warn',e=>{if(e.trialJudge)judgeLog.warningCount++;});
 GameEvents.on('analytics:damage-dealt',q=>{if(q.enemy?.trialJudge&&q.appliedDamage>0){judgeLog.acceptedJudgeHits++;judgeLog.acceptedJudgeDamage+=q.appliedDamage;}});
 GameEvents.on('enemy:death',e=>{if(e.trialJudge){judgeLog.judgeDeath={time,x:p.x,y:p.y,hp:p.hp,lv:p.lv,unlocked:save.challengeUnlocked};judgeLog.keySaveAtDeath=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}');}});
 let ultimateUses=0;`);
 patch('score+=botRnd()*.16;',`if(chartTarget){const d=dist(p,chartTarget),after=Math.hypot(chartTarget.x-p.x-mx0*.52,chartTarget.y-p.y-my0*.52);score+=Math.max(-32,Math.min(32,(d-after)*.85));}\n score+=botRnd()*.16;`);
 patch('while(state!==\'over\'&&simFrames<Math.ceil(2400/.04)){',"while(state!=='over'&&!save.challengeUnlocked&&simFrames<Math.ceil(900/.04)){");
 patch('const dt=.04;\n if(!p.guardianPrimaryFocus',`const dt=.04;\n if(time>=nextChart&&!challengeDiscovery?.enemy)readChart();\n if(!p.guardianPrimaryFocus`);
 patch("const timeout=state!=='over';",`const timeout=state!=='over'&&!save.challengeUnlocked; const endingProfile=JSON.parse(JSON.stringify(save)),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}');if(save.challengeUnlocked&&(!judgeLog.judgeDeath||!judgeLog.keySaveAtDeath?.challengeUnlocked||!persisted.challengeUnlocked||saveWriteFailed||Object.values(save.challengeHeroes).some(Boolean)))throw Error('key not genuine/persisted');`);
 patch('return {legalBudget:',`return {judgeLog,archivedProfile,loadedProfile,afterPurchase,storedAfterPurchase,endingProfile,persisted,discoveryOutcome:save.challengeUnlocked?'key':state==='over'?'death':'cutoff',legalBudget:`);
 patch('death:!win&&!timeout,','death:!win&&!timeout&&!save.challengeUnlocked,');
}
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(anchor,'('+addon.toString()+')('+JSON.stringify(previous)+');\n'+anchor),file);
