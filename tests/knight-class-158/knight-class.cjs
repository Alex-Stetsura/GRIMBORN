/* One predeclared ordinary Cursed Knight class attempt, exact actually acquired
   persistent profile. QA controller/instrumentation only, no game source edits. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const file=path.join(__dirname,'balance-sim.cjs'),source=fs.readFileSync(process.env.KNIGHT_EARNED_PROFILE),profile=JSON.parse(source);
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'23264017919a12d3ec901b074e9e074440513d879234c4f5bf016b41b9500ebf');
assert(profile.challengeHeroes?.[5]===true&&profile.morbius&&profile.mapChart&&profile.gold===1380&&profile.equippedRelic==='silentBell');
assert.equal(process.env.BALANCE_MAP,'0');assert.equal(process.env.BALANCE_HERO,'5');assert.equal(process.env.BALANCE_DIFFICULTY,'0');assert.equal(process.env.BALANCE_SEED_OFFSET,'10');assert.equal(Number(process.argv[4]),1);
assert(!process.env.BALANCE_PROFILE&&!process.env.BALANCE_META&&!process.env.BALANCE_TRIAL&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_BUILD);
let s=fs.readFileSync(file,'utf8');
function patch(old,next){assert(s.includes(old),'missing fixture marker: '+old.slice(0,100));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.startsWith(" storage.set('grimborn_3d_solo_save_v1'"))," storage.set('grimborn_3d_solo_save_v1',"+JSON.stringify(JSON.stringify(profile))+");");
patch(s.split("\n").find(x=>x.startsWith(" if((hero>=3&&hero<=6)||mapId>0"))," // Existing actual earned profile is untouched by test fixtures.");
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`  const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
patch(s.split("\n").find(x=>x.startsWith(" hero=heroId;level=difficulty;")),String.raw` const loadedProfile=JSON.parse(JSON.stringify(save));
 if(!heroUnlocked(5)||!save.morbius||!save.mapChart||save.gold!==1380||save.equippedRelic!=="silentBell")throw Error("actual persisted acquisition missing");
 main();heroSelect();if(!selectHero(5)||hero!==5)throw Error("native acquired hero selection failed");
 openHeroBuilds();if(!$('panel').innerHTML.includes("Обет щита"))throw Error("native archetype card absent");selectHeroBuild("shieldvow");if(HeroBuilds.selected(5).id!=="shieldvow")throw Error("native archetype selection failed");
 main();openCampaignMaps();if(!selectCampaignMap(0)||map!==0||!CampaignMapLoad.ready(0))throw Error("genuine Forest selection failed");
 level=0;const startSave=JSON.stringify(save),storedBefore=localStorage.getItem('grimborn_3d_solo_save_v1');
 startNormalRun(false);
 if(state!=="play"||p.challenge||Expedition.active()||hero!==5||map!==0||level!==0||!heroUnlocked(5)||!save.morbius||!heroUltimateUnlocked()||p.lv!==1||p.x!==0||p.y!==0||JSON.stringify(save)!==startSave)throw Error("wrong legal ordinary class start");
 const initialNative={hp:p.hp,damage:p.damage,speed:p.speed,rate:p.rate,range:p.range,armor:p.armor,regen:p.regen,leech:p.leech,relic:p.relic.id,shop:JSON.parse(JSON.stringify(p.shop)),trailActive:MorbiusTrail.active(),ultimateUnlocked:heroUltimateUnlocked(),archetype:HeroBuilds.active().id};`);
patch("if(!metaRanks&&(save.damage","if(false&&(save.damage");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("function score(name){",`function score(name){
 // Predeclared thematic defense and ordinary survival, actual offered cards only.
 if(name==="Приём: Ответный блок")return 26;
 if(name==="Костяной заслон"&&(p.boneShield||0)<3)return 22;
 if(name==="Страж рассвета"&&(p.wardRank||0)<1)return 21;
 if(name==="Броня"&&p.armor<.28)return 23;
 if(name==="Лёгкая поступь"&&(p.runSpeedRank||0)<2)return 23;
 `);
patch("let simFrames=0",String.raw`const rootCuts=[],phaseLog=[],focusLog=[],swingSamples=[],defenseSamples=[],ultSamples=[],swingStats={casts:0,visible:0,withinReach:0,invalidTarget:0,hits:0,damage:0,outsideArc:0,outsideRadius:0,blocked:0,maxDistance:0},defenseStats={guardPrepared:0,guardConsumed:0,guardPreArmorAbsorbed:0,signatureUses:0,signaturePreArmorAbsorbed:0,signatureInvalidFront:0,traitUses:0,traitAbsorbed:0,traitInvalidFront:0,bastionHits:0,bastionPreArmorAbsorbed:0,hurtChecks:0,formulaMismatch:0,maxError:0,boneIntercept:0,boneIncomingRaw:0,boneRetaliation:0,defended:{}},ultimateStats={uses:0,pulses:0,hits:0,damage:0,bossDamage:0,outside:0,maxDistance:0},damageByKind={},bossDamageByKind={},traitLog=[];let lastTrait=-10,swingContext=null,hurtContext=null;
 // Read-only observation of native functions with exactly one unchanged delegation.
 const nativeShoot=shoot;shoot=function(e,fire=false){if(hero!==5||fire||!e)return nativeShoot(e,fire);
 const beforeGuard=p.buildGuardUntil||0;swingContext={visible:visibleSoloAim(e),distance:dist(p,e),reach:basicAttackReach(),origin:{x:p.x,y:p.y},target:{x:e.x,y:e.y},hits:[]};
 const out=nativeShoot(e,fire);if((p.buildGuardUntil||0)>Math.max(time,beforeGuard))defenseStats.guardPrepared++;swingContext=null;return out;};
 const nativeHit=hit;hit=function(e,damage,kind,effect){const ctx=swingContext,observe=!!ctx&&hero===5&&kind==="melee"&&!effect&&e,before=e?.hp,dx=e?.x-p.x,dy=e?.y-p.y,blocked=observe?!!LocationGeometry.firstBlock(map,p.x,p.y,dx,dy,0):false;const out=nativeHit(e,damage,kind,effect);
 if(observe&&Number.isFinite(before)&&before>0){const actual=Math.max(0,before-Math.max(0,e.hp));if(actual>0)ctx.hits.push({dx,dy,distance:Math.hypot(dx,dy),actual,rawDamage:damage,blocked,big:!!e.big});}return out;};
 const nativeDamage=takeDamage;takeDamage=function(n,source=null){
 if(hero!==5||!(p.hp>0)||p.inv>0||!Number.isFinite(n))return nativeDamage(n,source);
 const prev=hurtContext,dx=(source?.sourceX??source?.x??p.x)-p.x,dy=(source?.sourceY??source?.y??p.y)-p.y,d=Math.hypot(dx,dy),dot=d>1?(dx*p.dx+dy*p.dy)/d:0;
 // SilentBell's incoming factor is 1 (guard separately may deflect entirely);
 // other source factors below are read-only and identical to the native formula.
 const base=n*nightEnemyDamageFactor(source)*GuardianArena.damageFactor(source?.sourceBoss||source)*(p.curseIncoming||1)*encounterModifier("incoming"),bastion=p.ultimateState?.kind==="bastion"&&time<p.ultimateState.ends,guard=(p.buildGuardUntil||0)>time,sigText=HeroBuilds.signatureStatus(),signatureBefore=Number(sigText.match(/применений ([0-9]+)/)?.[1]||0),oldCool=p.cool,traitBefore=p.classTrait.flash,armor=p.armor,max=p.max,vow=CursedVows.current().incoming||1,crowd=p.crowdGuard&&enemies.filter(e=>!e.dead&&!e.big&&!ghostPhased(e)&&dist(e,p)<=65).length>=3?1-p.crowdGuard*.03:1;
 hurtContext={event:null};const ctx=hurtContext,out=nativeDamage(n,source);hurtContext=prev;
 if(ctx.event){const q=ctx.event,guardUsed=guard&&!(p.buildGuardUntil>time),signatureUsed=Number(HeroBuilds.signatureStatus().match(/применений ([0-9]+)/)?.[1]||0)>signatureBefore||(!guardUsed&&sigText.includes("ЗАРЯД")&&p.cool>=Math.max(0,oldCool)+.249999),traitUsed=p.classTrait.flash!==traitBefore;
 const afterBastion=base*(bastion?.6:1),afterArchetype=afterBastion*(guardUsed?.75:signatureUsed?.8:1),afterArmor=afterArchetype*vow*crowd*(1-armor),traitAbsorb=traitUsed?Math.min(afterArmor*.40,max*.09):0,expected=afterArmor-traitAbsorb,err=Math.abs(expected-q.damage);
 defenseStats.hurtChecks++;defenseStats.maxError=Math.max(defenseStats.maxError,err);if(err>1e-6)defenseStats.formulaMismatch++;
 if(guardUsed){defenseStats.guardConsumed++;defenseStats.guardPreArmorAbsorbed+=afterBastion-afterArchetype;}
 if(signatureUsed){defenseStats.signatureUses++;defenseStats.signaturePreArmorAbsorbed+=afterBastion-afterArchetype;if(dot<.45||d<=1)defenseStats.signatureInvalidFront++;}
 if(traitUsed){defenseStats.traitUses++;defenseStats.traitAbsorbed+=afterArmor-q.damage;if(dot<.45||d<=1)defenseStats.traitInvalidFront++;}
 if(bastion){defenseStats.bastionHits++;defenseStats.bastionPreArmorAbsorbed+=base-afterBastion;}
 if((guardUsed||signatureUsed||traitUsed||bastion)&&defenseSamples.length<60)defenseSamples.push({time,raw:n,base,bastion,guardUsed,signatureUsed,traitUsed,dot,afterBastion,afterArchetype,afterArmor,expected,actual:q.damage,err});
 }return out;};
 const nativeIntercept=interceptBoneShot;interceptBoneShot=function(b){const raw=b.damage;const out=nativeIntercept(b);if(hero===5&&out){defenseStats.boneIntercept++;defenseStats.boneIncomingRaw+=raw;}return out;};
 GameEvents.on('player:hurt',v=>{if(hurtContext&&v.hero===5)hurtContext.event=v;});
 GameEvents.on('player:defended',v=>{if(v.hero===5)defenseStats.defended[v.kind]=(defenseStats.defended[v.kind]||0)+1;});
 GameEvents.on('weapon:boneInterceptVisual',v=>{if(hero===5&&v.target)defenseStats.boneRetaliation++;});
 GameEvents.on('weapon:cast',v=>{if(v.hero!==5||v.kind!=="melee"||!swingContext)return;const q=swingContext;swingStats.casts++;if(q.visible)swingStats.visible++;else swingStats.invalidTarget++;if(q.distance<=q.reach+1e-6)swingStats.withinReach++;else swingStats.invalidTarget++;
 for(const h of q.hits){const angle=Math.abs(Math.atan2(Math.sin(Math.atan2(h.dy,h.dx)-v.angle),Math.cos(Math.atan2(h.dy,h.dx)-v.angle)));swingStats.hits++;swingStats.damage+=h.actual;swingStats.maxDistance=Math.max(swingStats.maxDistance,h.distance);if(angle>v.halfArc+1e-6)swingStats.outsideArc++;if(h.distance>v.radius+1e-6)swingStats.outsideRadius++;if(h.blocked)swingStats.blocked++;}
 if(swingSamples.length<24)swingSamples.push({time,target:q.target,origin:q.origin,visible:q.visible,distance:q.distance,reach:q.reach,radius:v.radius,halfArc:v.halfArc,hits:q.hits.slice(0,8)});});
 GameEvents.on('player:ultimate',v=>{if(v.hero===5&&v.kind==="bastion"){ultimateStats.uses++;if(ultSamples.length<12)ultSamples.push({time,ratio:p.hp/p.max,x:p.x,y:p.y,kind:v.kind});}});
 GameEvents.on('player:ultimate-step',v=>{if(v.hero===5&&v.kind==="bastion")ultimateStats.pulses++;});
 GameEvents.on('analytics:damage-dealt',v=>{if(v.hero!==5||v.ownerId!=="solo"||!(v.appliedDamage>0))return;const o=damageByKind[v.kind]||(damageByKind[v.kind]={hits:0,damage:0});o.hits++;o.damage+=v.appliedDamage;if(v.enemy.finalGuardian){const b=bossDamageByKind[v.kind]||(bossDamageByKind[v.kind]={hits:0,damage:0});b.hits++;b.damage+=v.appliedDamage;}
 if(v.ultimate&&v.ultimateKind==="bastion"){const d=dist(p,v.enemy);ultimateStats.hits++;ultimateStats.damage+=v.appliedDamage;ultimateStats.maxDistance=Math.max(ultimateStats.maxDistance,d);if(d>HeroUltimateDefs[5].radius+1e-6)ultimateStats.outside++;if(v.enemy.finalGuardian)ultimateStats.bossDamage+=v.appliedDamage;}});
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
 if(!finishSave.challengeHeroes?.[5]||!persisted.challengeHeroes?.[5]||!finishSave.morbius||!heroUltimateUnlocked()||ultimateUses!==ultimateStats.uses)throw Error("acquired class/scroll/ultimate state changed");
 if(JSON.stringify(startProof.challengeHeroes)!==JSON.stringify(finishSave.challengeHeroes))throw Error("normal run changed trial flags");
 for(const key of ["damage","health","speed","ranger","classRanks","chapterMastery","mapChart","equippedRelic"])if(JSON.stringify(startProof[key])!==JSON.stringify(finishSave[key]))throw Error("unexpected permanent purchase: "+key);
 const signatureFinal=HeroBuilds.signatureStatus();
 `);
patch("return {deathCause,fixtureUnlock",`return {initialNative,loadedProfile,startingProfile:startProof,endingProfile:finishSave,storedBefore,persisted,swingStats,swingSamples,defenseStats,defenseSamples,ultimateStats,ultSamples,damageByKind,bossDamageByKind,traitLog,phaseLog,rootCuts,focusLog,signatureFinal,deathCause,fixtureUnlock`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
