/* One predeclared ordinary Morbius class attempt, exact actually acquired
   persistent profile. QA controller/instrumentation only, no game source edits. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const file=path.join(__dirname,'balance-sim.cjs'),source=fs.readFileSync(process.env.MORBIUS_EARNED_PROFILE),profile=JSON.parse(source);
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'f368038ce42591e9b6adf1d954ae326847daf2465e4b65baf11e5a819af02f58');
assert(profile.morbiusHero&&!profile.morbius&&profile.mapChart&&profile.gold===836&&profile.equippedRelic==='silentBell');
assert.equal(process.env.BALANCE_MAP,'0');assert.equal(process.env.BALANCE_HERO,'3');assert.equal(process.env.BALANCE_DIFFICULTY,'0');assert.equal(process.env.BALANCE_SEED_OFFSET,'8');assert.equal(Number(process.argv[4]),1);
assert(!process.env.BALANCE_PROFILE&&!process.env.BALANCE_META&&!process.env.BALANCE_TRIAL&&!process.env.BALANCE_SCROLL&&!process.env.BALANCE_BUILD);
let s=fs.readFileSync(file,'utf8');
function patch(old,next){assert(s.includes(old),'missing fixture marker: '+old.slice(0,100));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.startsWith(" storage.set('grimborn_3d_solo_save_v1'"))," storage.set('grimborn_3d_solo_save_v1',"+JSON.stringify(JSON.stringify(profile))+");");
patch(s.split("\n").find(x=>x.startsWith(" if((hero>=3&&hero<=6)||mapId>0"))," // Existing actual earned profile is untouched by test fixtures.");
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`  const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
patch(s.split("\n").find(x=>x.startsWith(" hero=heroId;level=difficulty;")),String.raw` const loadedProfile=JSON.parse(JSON.stringify(save));
 if(!heroUnlocked(3)||save.morbius||!save.mapChart||save.gold!==836||save.equippedRelic!=="silentBell")throw Error("actual persisted acquisition missing");
 main();heroSelect();if(!selectHero(3)||hero!==3)throw Error("native acquired hero selection failed");
 openHeroBuilds();if(!$('panel').innerHTML.includes("Ночная стая"))throw Error("native archetype card absent");selectHeroBuild("nightflock");if(HeroBuilds.selected(3).id!=="nightflock")throw Error("native archetype selection failed");
 main();openCampaignMaps();if(!selectCampaignMap(0)||map!==0||!CampaignMapLoad.ready(0))throw Error("genuine Forest selection failed");
 level=0;const startSave=JSON.stringify(save),storedBefore=localStorage.getItem('grimborn_3d_solo_save_v1');
 startNormalRun(false);
 if(state!=="play"||p.challenge||Expedition.active()||hero!==3||map!==0||level!==0||!save.morbiusHero||!morbiusEncounterDone||save.morbius||heroUltimateUnlocked()||MorbiusTrail.active()||MorbiusTrail.atlasPoints().length||p.lv!==1||p.x!==0||p.y!==0||JSON.stringify(save)!==startSave)throw Error("wrong legal ordinary class start");
 const initialNative={hp:p.hp,damage:p.damage,speed:p.speed,rate:p.rate,range:p.range,armor:p.armor,regen:p.regen,leech:p.leech,relic:p.relic.id,shop:JSON.parse(JSON.stringify(p.shop)),trailActive:MorbiusTrail.active(),ultimateUnlocked:heroUltimateUnlocked(),archetype:HeroBuilds.active().id};`);
patch("if(!metaRanks&&(save.damage","if(false&&(save.damage");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("function score(name){",`function score(name){
 // Predeclared survival variant: real offered early-mid armor cards, at most two.
 if(name==="Броня"&&p.armor<.12&&p.lv<=20&&picks.filter(x=>x.chosen==="Броня").length<2)return 30;
 // Existing thematic recipe, only actual offered upgrade cards. No reroll.
 if(name==="Приём: Сторож ночи")return 26;
 if(name==="Чёрные вороны"&&p.raven<3)return 22;
 if(name==="Зоркий ворон"&&(p.farHunt||0)<1)return 21;
 `);
patch("let simFrames=0",String.raw`const rootCuts=[],phaseLog=[],focusLog=[],castSamples=[],extraSamples=[],castStats={casts:0,visible:0,withinRange:0,maxDistance:0,missing:0,invalid:0},extraStats={nightflock:{shots:0,visibleTarget:0,maxDistance:0,hitCount:0,damage:0,bossDamage:0},signature:{shots:0,visibleTarget:0,maxDistance:0,hitCount:0,damage:0,bossDamage:0}},damageByKind={},bossDamageByKind={},traitLog=[],leech={hits:0,hpGain:0,budgetSpent:0};let lastTrait=-10;
 // Read-only observation of the original functions: delegate exact arguments
 // once, no RNG, state edit, projectile field edit or damage override.
 const nativeShot=addShot;addShot=function(v){if(hero===3&&v.kind==="bat"&&!v.castKind){const kind=v.basicReach?"signature":"nightflock",st=extraStats[kind],lim=kind==="nightflock"?220:p.range;st.shots++;
 const ux=v.vx/Math.hypot(v.vx,v.vy),uy=v.vy/Math.hypot(v.vx,v.vy);
 const target=enemies.filter(e=>!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead)&&visibleSoloAim(e)&&Math.hypot(e.x-v.x,e.y-v.y)<=lim+1e-6&&Math.abs((e.x-v.x)*uy-(e.y-v.y)*ux)<1e-5&&(e.x-v.x)*ux+(e.y-v.y)*uy>0&&!LocationGeometry.firstBlock(map,v.x,v.y,e.x-v.x,e.y-v.y,0)).sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y))[0];
 if(target){st.visibleTarget++;st.maxDistance=Math.max(st.maxDistance,Math.hypot(target.x-v.x,target.y-v.y));if(extraSamples.length<24)extraSamples.push({time,kind,origin:{x:v.x,y:v.y},target:{x:target.x,y:target.y},distance:Math.hypot(target.x-v.x,target.y-v.y),maxRange:lim,life:v.life,damage:v.damage});}}
 return nativeShot(v);};
 const nativeHit=hit;hit=function(e,damage,kind,effect){const observe=hero===3&&e&&kind==="bat",before=e?.hp,oldHp=p?.hp,oldBudget=p?.leechBudget;const out=nativeHit(e,damage,kind,effect);
 if(observe&&effect?.kind==="bat"&&!effect.castKind&&Number.isFinite(before)&&before>0){const actual=Math.max(0,before-Math.max(0,e.hp));if(actual>0){let st=extraStats[effect.basicReach?"signature":"nightflock"];st.hitCount++;st.damage+=actual;if(e.finalGuardian)st.bossDamage+=actual;}}
 if(hero===3&&Number.isFinite(oldHp)&&p?.hp>oldHp&&p.leechBudget<oldBudget){leech.hits++;leech.hpGain+=p.hp-oldHp;leech.budgetSpent+=oldBudget-p.leechBudget;}
 return out;};
 GameEvents.on('weapon:cast',v=>{if(v.hero!==3||v.baseKind!=="bat"&&!["bat","multishot"].includes(v.kind))return;castStats.casts++;const d=v.target?Math.hypot(v.target.x-v.origin.x,v.target.y-v.origin.y):Infinity;let target=v.target?[...enemies,...GuardianTransformations.targets()].find(e=>e.x===v.target.x&&e.y===v.target.y):null;
 if(target&&visibleSoloAim(target))castStats.visible++;else if(!target)castStats.missing++;else castStats.invalid++;
 if(Number.isFinite(d)&&d<=p.range+1e-6)castStats.withinRange++;else castStats.invalid++;
 if(Number.isFinite(d))castStats.maxDistance=Math.max(castStats.maxDistance,d);
 if(castSamples.length<24)castSamples.push({time,kind:v.kind,origin:v.origin,target:v.target,distance:d,range:p.range,visible:!!target&&visibleSoloAim(target)});});
 GameEvents.on('analytics:damage-dealt',v=>{if(v.hero!==3||v.ownerId!=="solo"||!(v.appliedDamage>0))return;const o=damageByKind[v.kind]||(damageByKind[v.kind]={hits:0,damage:0});o.hits++;o.damage+=v.appliedDamage;if(v.enemy.finalGuardian){const b=bossDamageByKind[v.kind]||(bossDamageByKind[v.kind]={hits:0,damage:0});b.hits++;b.damage+=v.appliedDamage;}});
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
 if(!finishSave.morbiusHero||!persisted.morbiusHero||finishSave.morbius||heroUltimateUnlocked()||ultimateUses||MorbiusTrail.active()||MorbiusTrail.atlasPoints().length)throw Error("acquired class/trail/scroll state changed");
 for(const key of ["damage","health","speed","ranger","classRanks","chapterMastery","mapChart","equippedRelic"])if(JSON.stringify(startProof[key])!==JSON.stringify(finishSave[key]))throw Error("unexpected permanent purchase: "+key);
 const signatureFinal=HeroBuilds.signatureStatus();
 `);
patch("return {deathCause,fixtureUnlock",`return {initialNative,loadedProfile,startingProfile:startProof,endingProfile:finishSave,storedBefore,persisted,castStats,castSamples,extraStats,extraSamples,damageByKind,bossDamageByKind,traitLog,leech,phaseLog,rootCuts,focusLog,signatureFinal,deathCause,fixtureUnlock`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
