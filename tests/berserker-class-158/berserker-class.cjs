/* One predeclared ordinary Berserker class attempt, exact actually acquired
   persistent profile. QA controller/instrumentation only, no game source edits. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const file=path.join(__dirname,'balance-sim.cjs'),source=fs.readFileSync(process.env.BERSERKER_EARNED_PROFILE),profile=JSON.parse(source);
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'1ceb1a0eadc4c3add64d1cecb597f5752ab27cec3c61b0371d91f5f203364b7c');
assert(profile.challengeHeroes?.[4]===true&&profile.morbius&&profile.mapChart&&profile.gold===858&&profile.equippedRelic==='silentBell');
assert.equal(process.env.BALANCE_MAP,'0');assert.equal(process.env.BALANCE_HERO,'4');assert.equal(process.env.BALANCE_DIFFICULTY,'0');assert.equal(process.env.BALANCE_SEED_OFFSET,'9');assert.equal(Number(process.argv[4]),1);
assert(!process.env.BALANCE_PROFILE&&!process.env.BALANCE_META&&!process.env.BALANCE_TRIAL&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_BUILD);
let s=fs.readFileSync(file,'utf8');
function patch(old,next){assert(s.includes(old),'missing fixture marker: '+old.slice(0,100));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.startsWith(" storage.set('grimborn_3d_solo_save_v1'"))," storage.set('grimborn_3d_solo_save_v1',"+JSON.stringify(JSON.stringify(profile))+");");
patch(s.split("\n").find(x=>x.startsWith(" if((hero>=3&&hero<=6)||mapId>0"))," // Existing actual earned profile is untouched by test fixtures.");
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`  const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
patch(s.split("\n").find(x=>x.startsWith(" hero=heroId;level=difficulty;")),String.raw` const loadedProfile=JSON.parse(JSON.stringify(save));
 if(!heroUnlocked(4)||!save.morbius||!save.mapChart||save.gold!==858||save.equippedRelic!=="silentBell")throw Error("actual persisted acquisition missing");
 main();heroSelect();if(!selectHero(4)||hero!==4)throw Error("native acquired hero selection failed");
 openHeroBuilds();if(!$('panel').innerHTML.includes("Кровавый безумец"))throw Error("native archetype card absent");selectHeroBuild("berserkgore");if(HeroBuilds.selected(4).id!=="berserkgore")throw Error("native archetype selection failed");
 main();openCampaignMaps();if(!selectCampaignMap(0)||map!==0||!CampaignMapLoad.ready(0))throw Error("genuine Forest selection failed");
 level=0;const startSave=JSON.stringify(save),storedBefore=localStorage.getItem('grimborn_3d_solo_save_v1');
 startNormalRun(false);
 if(state!=="play"||p.challenge||Expedition.active()||hero!==4||map!==0||level!==0||!heroUnlocked(4)||!save.morbius||!heroUltimateUnlocked()||p.lv!==1||p.x!==0||p.y!==0||JSON.stringify(save)!==startSave)throw Error("wrong legal ordinary class start");
 const initialNative={hp:p.hp,damage:p.damage,speed:p.speed,rate:p.rate,range:p.range,armor:p.armor,regen:p.regen,leech:p.leech,relic:p.relic.id,shop:JSON.parse(JSON.stringify(p.shop)),trailActive:MorbiusTrail.active(),ultimateUnlocked:heroUltimateUnlocked(),archetype:HeroBuilds.active().id};`);
patch("if(!metaRanks&&(save.damage","if(false&&(save.damage");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("function score(name){",`function score(name){
 // Predeclared thematic recipe and ordinary survival, actual offered cards only.
 if(name==="Приём: Кровавый отход")return 26;
 if(name==="Перо Эдрика"&&(p.bloodQuill||0)<3)return 22;
 if(name==="Последний уголь"&&(p.emberRank||0)<1)return 21;
 if(name==="Броня"&&p.armor<.18)return 23;
 if(name==="Лёгкая поступь"&&(p.runSpeedRank||0)<2)return 23;
 `);
patch("let simFrames=0",String.raw`const rootCuts=[],phaseLog=[],focusLog=[],swingSamples=[],signatureSamples=[],ultSamples=[],swingStats={casts:0,visible:0,withinReach:0,lowHp:0,highHp:0,invalidTarget:0,hits:0,damage:0,outsideArc:0,outsideRadius:0,blocked:0,lowHits:0,lowDamage:0,highHits:0,highDamage:0,maxDistance:0},signatureStats={uses:0,usesWithMove:0,movedBodies:0,maxDisplacement:0,lowShoveCasts:0,lowShoveMoved:0},ultimateStats={uses:0,pulses:0,hits:0,damage:0,bossDamage:0,outside:0,maxDistance:0},damageByKind={},bossDamageByKind={},traitLog=[];let lastTrait=-10,swingContext=null;
 // Read-only observation of native functions with exactly one unchanged delegation.
 const nativeShoot=shoot;shoot=function(e,fire=false){if(hero!==4||fire||!e)return nativeShoot(e,fire);
 const ratio=p.hp/p.max,low=ratio<.45,oldSig=Number(HeroBuilds.signatureStatus().match(/применений ([0-9]+)/)?.[1]||0),possible=low&&(p.buildCasts+1)%3===0,near=low?enemies.filter(q=>!q.dead&&!q.big&&dist(p,q)<=100).map(q=>({q,x:q.x,y:q.y})):[];
 swingContext={ratio,low,visible:visibleSoloAim(e),distance:dist(p,e),reach:basicAttackReach(),origin:{x:p.x,y:p.y},target:{x:e.x,y:e.y},hits:[]};
 const out=nativeShoot(e,fire),after=Number(HeroBuilds.signatureStatus().match(/применений ([0-9]+)/)?.[1]||0),moves=near.map(z=>({m:Math.hypot(z.q.x-z.x,z.q.y-z.y),dead:z.q.dead})).filter(z=>z.m>1e-6);
 if(after>oldSig){signatureStats.uses+=after-oldSig;if(moves.length)signatureStats.usesWithMove++;signatureStats.movedBodies+=moves.length;signatureStats.maxDisplacement=Math.max(signatureStats.maxDisplacement,...moves.map(z=>z.m),0);if(signatureSamples.length<24)signatureSamples.push({time,ratio,uses:after,moves});}
 if(possible){signatureStats.lowShoveCasts++;signatureStats.lowShoveMoved+=moves.length;}
 swingContext=null;return out;};
 const nativeHit=hit;hit=function(e,damage,kind,effect){const ctx=swingContext,observe=!!ctx&&hero===4&&kind==="melee"&&!effect&&e,before=e?.hp,dx=e?.x-p.x,dy=e?.y-p.y,blocked=observe?!!LocationGeometry.firstBlock(map,p.x,p.y,dx,dy,0):false;const out=nativeHit(e,damage,kind,effect);
 if(observe&&Number.isFinite(before)&&before>0){const actual=Math.max(0,before-Math.max(0,e.hp));if(actual>0)ctx.hits.push({dx,dy,distance:Math.hypot(dx,dy),actual,rawDamage:damage,blocked,big:!!e.big});}return out;};
 GameEvents.on('weapon:cast',v=>{if(v.hero!==4||v.kind!=="melee"||!swingContext)return;const q=swingContext;swingStats.casts++;if(q.visible)swingStats.visible++;else swingStats.invalidTarget++;if(q.distance<=q.reach+1e-6)swingStats.withinReach++;else swingStats.invalidTarget++;
 if(q.low)swingStats.lowHp++;else swingStats.highHp++;
 for(const h of q.hits){const angle=Math.abs(Math.atan2(Math.sin(Math.atan2(h.dy,h.dx)-v.angle),Math.cos(Math.atan2(h.dy,h.dx)-v.angle)));swingStats.hits++;swingStats.damage+=h.actual;swingStats.maxDistance=Math.max(swingStats.maxDistance,h.distance);if(angle>v.halfArc+1e-6)swingStats.outsideArc++;if(h.distance>v.radius+1e-6)swingStats.outsideRadius++;if(h.blocked)swingStats.blocked++;
 if(q.low){swingStats.lowHits++;swingStats.lowDamage+=h.actual;}else{swingStats.highHits++;swingStats.highDamage+=h.actual;}}
 if(swingSamples.length<16||q.low&&swingSamples.filter(z=>z.low).length<16)swingSamples.push({time,ratio:q.ratio,low:q.low,target:q.target,origin:q.origin,visible:q.visible,distance:q.distance,reach:q.reach,radius:v.radius,halfArc:v.halfArc,hits:q.hits.slice(0,8)});});
 GameEvents.on('player:ultimate',v=>{if(v.hero===4&&v.kind==="rampage"){ultimateStats.uses++;if(ultSamples.length<12)ultSamples.push({time,ratio:p.hp/p.max,x:p.x,y:p.y,kind:v.kind});}});
 GameEvents.on('player:ultimate-step',v=>{if(v.hero===4&&v.kind==="rampage")ultimateStats.pulses++;});
 GameEvents.on('analytics:damage-dealt',v=>{if(v.hero!==4||v.ownerId!=="solo"||!(v.appliedDamage>0))return;const o=damageByKind[v.kind]||(damageByKind[v.kind]={hits:0,damage:0});o.hits++;o.damage+=v.appliedDamage;if(v.enemy.finalGuardian){const b=bossDamageByKind[v.kind]||(bossDamageByKind[v.kind]={hits:0,damage:0});b.hits++;b.damage+=v.appliedDamage;}
 if(v.ultimate&&v.ultimateKind==="rampage"){const d=dist(p,v.enemy);ultimateStats.hits++;ultimateStats.damage+=v.appliedDamage;ultimateStats.maxDistance=Math.max(ultimateStats.maxDistance,d);if(d>HeroUltimateDefs[4].radius+1e-6)ultimateStats.outside++;if(v.enemy.finalGuardian)ultimateStats.bossDamage+=v.appliedDamage;}});
 GameEvents.on('boss:phase',e=>{if(e.finalGuardian)phaseLog.push({phase:e.phase,time,hp:e.hp,playerHp:p.hp});});
 GameEvents.on('guardian:rootCut',z=>rootCuts.push({id:z.id,method:z.method,time,hp:p.hp}));
 let simFrames=0`);
patch("score+=botRnd()*.16;",`
 const roots=GuardianTransformations.targets();
 if(roots.length){const root=roots.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0];const dx=root.x-p.x,dy=root.y-p.y,n=Math.hypot(dx,dy),reach=GuardianTransformations.rootReach;
 const step=Math.hypot(dx-mx0*.52,dy-my0*.52);score+=Math.max(-20,Math.min(20,(n-step)/1.5));
 if(n<=reach+15&&step>n)score-=Math.min(15,step-n);}
 score+=botRnd()*.16;
 `);
patch("const dt=.04;\n  if(seekPortal",`
 const dt=.04;
 if(p.classTrait.flash!==lastTrait){lastTrait=p.classTrait.flash;if(lastTrait>=0)traitLog.push(lastTrait);}
 if(!p.guardianPrimaryFocus&&enemies.some(e=>!e.dead&&e.finalGuardian&&visible(e,10))){pause();pauseTab("build");if(GuardianPrimaryFocus.toggle(true))focusLog.push({time,mode:"guardian"});resume();}
 else if(!p.recurringPrimaryFocus&&!p.guardianPrimaryFocus&&enemies.some(e=>!e.dead&&e.big&&!e.finalGuardian&&e.bossKind==="mapRecurring"&&visible(e,10))){pause();pauseTab("build");if(RecurringPrimaryFocus.toggle(true))focusLog.push({time,mode:"recurring"});resume();}
 if(GuardianTransformations.prompt())sideQuestInteraction();
 if(seekPortal`);
patch("const timeout=state!=='over';",`const timeout=state!=='over';const finishSave=JSON.parse(JSON.stringify(save)),startProof=JSON.parse(startSave),persisted=JSON.parse(localStorage.getItem("grimborn_3d_solo_save_v1")||"{}");
 if(!finishSave.challengeHeroes?.[4]||!persisted.challengeHeroes?.[4]||!finishSave.morbius||!heroUltimateUnlocked()||ultimateUses!==ultimateStats.uses)throw Error("acquired class/scroll/ultimate state changed");
 if(JSON.stringify(startProof.challengeHeroes)!==JSON.stringify(finishSave.challengeHeroes))throw Error("normal run changed trial flags");
 for(const key of ["damage","health","speed","ranger","classRanks","chapterMastery","mapChart","equippedRelic"])if(JSON.stringify(startProof[key])!==JSON.stringify(finishSave[key]))throw Error("unexpected permanent purchase: "+key);
 const signatureFinal=HeroBuilds.signatureStatus();
 `);
patch("return {deathCause,fixtureUnlock",`return {initialNative,loadedProfile,startingProfile:startProof,endingProfile:finishSave,storedBefore,persisted,swingStats,swingSamples,signatureStats,signatureSamples,ultimateStats,ultSamples,damageByKind,bossDamageByKind,traitLog,phaseLog,rootCuts,focusLog,signatureFinal,deathCause,fixtureUnlock`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
