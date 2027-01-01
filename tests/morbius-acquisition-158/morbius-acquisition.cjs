/* One predeclared full actual Equal Echo Warrior viability attempt.
   QA input controller only; no gameplay source edits. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const file=path.join(__dirname,'balance-sim.cjs');
const src=fs.readFileSync(process.env.EARNED_ABYSS_ARCHIVE),arc=JSON.parse(src).results[0];
assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'4ade83dffb69e1a3df45c7e3293acd2987c375f0ad59ebdac87ca81d65a32fbd');
assert(arc.win&&arc.abyssCleared&&arc.abyssAfter.campaign.cleared.every(Boolean)&&arc.abyssAfter.relics.firstEmber&&!arc.abyssAfter.saveWriteFailed);
assert.equal(arc.abyssAfter.wallet,926);assert.equal(arc.legalBudget,5390);
const previous=arc.abyssAfter,history=arc.purchaseLog.map(x=>[x.id,x.cost]);assert.equal(history.reduce((a,x)=>a+x[1],0),5390);
assert.equal(process.env.BALANCE_MAP,'0');assert.equal(process.env.BALANCE_HERO,'2');assert.equal(process.env.BALANCE_DIFFICULTY,'0');assert.equal(process.env.BALANCE_SEED_OFFSET,'7');assert.equal(Number(process.argv[4]),1);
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
 if(save.morbiusHero||save.morbius||save.mapChart||!heroUnlocked(2)||heroUnlocked(3))throw Error("incorrect earned starting profile");
 heroSelect();if(!selectHero(2)||hero!==2)throw Error("native Huntress selection failed");main();shop();if(!$('panel').innerHTML.includes("алый След крови"))throw Error("no genuine shop clue");const chartStart=save.gold;purchaseItem("mapChart");if(!save.mapChart||chartStart-save.gold!==90||save.gold!==836)throw Error("native map purchase failed");
 main();openCampaignMaps();if(!selectCampaignMap(0)||map!==0||!CampaignMapLoad.ready(0))throw Error("genuine Forest selection failed");
 level=0;const startSave=JSON.stringify(save),storedBefore=localStorage.getItem('grimborn_3d_solo_save_v1');
 startNormalRun(false);
 if(state!=="play"||p.challenge||Expedition.active()||hero!==2||map!==0||level!==0||save.morbiusHero||morbiusEncounterDone||save.morbius||p.lv!==1||p.x!==0||p.y!==0||JSON.stringify(save)!==startSave)throw Error("wrong legal normal start");
 const initialNative={hp:p.hp,damage:p.damage,speed:p.speed,rate:p.rate,range:p.range,armor:p.armor,regen:p.regen,relic:p.relic.id,shop:JSON.parse(JSON.stringify(p.shop)),site:null};`);
patch("if(!metaRanks&&(save.damage","if(false&&(save.damage");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("let simFrames=0",String.raw`const duelEvents=[],phaseLog=[],atlasLog=[],toolLog=[],pathLog=[],warns=[],duelHits=[],duelDamage={},atlasReadTimes=[];let marker=null,nextAtlasAt=0,nextPathAt=0,prevPoint={x:p.x,y:p.y},pathLength=0,seenDuel=false;
 GameEvents.on('boss:spawn',e=>{if(e.morbiusBoss){seenDuel=true;duelEvents.push({kind:'spawn',time,x:p.x,y:p.y,hp:p.hp,lv:p.lv,bossHp:e.hp,arenaDistance:dist(p,morbiusPoint),count:activeBosses().length,ordinary:enemies.filter(v=>!v.big).length,enemyShots:enemyShots.length});}});
 GameEvents.on('boss:phase',e=>{if(e.morbiusBoss)phaseLog.push({phase:e.phase,time,hp:e.hp,playerHp:p.hp});});
 GameEvents.on('boss:warn',e=>{if(e.morbiusBoss)warns.push({time,phase:e.phase,name:e.specialName,pattern:e.mPattern,zoneCount:e.mZones.length});});
 GameEvents.on('player:hurt',v=>{if(morbiusFight)duelHits.push({time,hp:p.hp,kind:v.kind,sourceTitle:v.sourceTitle});});
 GameEvents.on('analytics:damage-dealt',v=>{if(v.enemy?.morbiusBoss&&v.ownerId==='solo'&&v.appliedDamage>0){const d=duelDamage[v.kind]||(duelDamage[v.kind]={hits:0,damage:0});d.hits++;d.damage+=v.appliedDamage;}});
 GameEvents.on('enemy:death',e=>{if(e.morbiusBoss)duelEvents.push({kind:'death',time,heroUnlocked:heroUnlocked(3),saveFlag:save.morbiusHero,done:morbiusEncounterDone,duel:morbiusFight,normalResumed:!morbiusFight,enemyShots:enemyShots.length,activeBosses:activeBosses().length});});
 let simFrames=0`);
patch("function bossDangerAt(e,x,y,ahead){",`function bossDangerAt(e,x,y,ahead){
 if(e.morbiusBoss){const t=e.mWarn>0?ahead-e.mWarn:e.mElapsed+ahead;if(t<-.20)return false;return (e.mZones||[]).some(q=>q.t<=t+.20&&q.t+q.d>=t-.20&&insideBossZone(q,x,y));}
`);
patch("(e.warn>0||e.specialActive>0)","(e.warn>0||e.specialActive>0||e.morbiusBoss&&(e.mWarn>0||e.mActive>0))");
patch("(v.e.warn>0||v.e.specialActive>0)","(v.e.warn>0||v.e.specialActive>0||v.e.morbiusBoss&&(v.e.mWarn>0||v.e.mActive>0))");
patch("score+=botRnd()*.16;",`
 // Marker read from the actual pause atlas, not secret boss position.
 if(!morbiusFight&&marker){const before=dist(p,marker),after=Math.hypot(marker.x-p.x-mx0*.52,marker.y-p.y-my0*.52);score+=Math.max(-55,Math.min(55,(before-after)*1.0));}
 if(morbiusFight){const end=Math.hypot(p.x+mx0*.52-morbiusPoint.x,p.y+my0*.52-morbiusPoint.y);if(end>morbiusArenaRadius-28)score-=18;for(const e of bossThreats)if(e.morbiusBoss&&bossDangerAt(e,p.x+mx0*.65,p.y+my0*.65,.65))score-=22;}
 score+=botRnd()*.16;`);
patch("while(state!=='over'&&simFrames<Math.ceil(2400/.04)){","while(state!=='over'&&!save.morbiusHero&&simFrames<Math.ceil(1800/.04)){");
patch("const dt=.04;\n  if(seekPortal",`
 const dt=.04;
 if(!morbiusFight&&time>=nextAtlasAt){pause();pauseTab('map');if(state!=='pause'||!Atlas.full||!$('panel').innerHTML.includes("СЛЕД КРОВИ"))throw Error("actual purchased atlas not visible");
 const q=atlasMarkers(true).find(x=>x.bloodTrail);if(!q)throw Error("physical route absent");
 marker={x:q.x,y:q.y};const d=dist(p,marker),prior=atlasLog.at(-1);
 atlasReadTimes.push(time);
 if(!prior||prior.mx!==q.x||prior.my!==q.y||time-prior.time>15)atlasLog.push({time,x:p.x,y:p.y,mx:q.x,my:q.y,distance:d,named:q.name,ui:$('panel').innerHTML.match(/До следующей метки: [0-9]+ ед[.]/)?.[0]});
 nextAtlasAt=time+(d<500?.56:5);resume();reactAt=time;
 }
 if(time>=nextPathAt){pathLog.push({time,x:p.x,y:p.y,hp:p.hp,lv:p.lv,duel:morbiusFight});nextPathAt=time+5;}
 if(seekPortal`);
patch("anim+=dt;const previous=p.hp;update(dt);","anim+=dt;const previous=p.hp;update(dt);pathLength+=Math.hypot(p.x-prevPoint.x,p.y-prevPoint.y);prevPoint={x:p.x,y:p.y};");
patch("const win=state==='over'&&/ПОБЕДА/.test($('panel').innerHTML);","const win=save.morbiusHero&&heroUnlocked(3)&&!morbiusFight;");
patch("const timeout=state!=='over';",`const timeout=!win&&state!=='over';
 const finishSave=JSON.parse(JSON.stringify(save)),startProof=JSON.parse(startSave),persisted=JSON.parse(localStorage.getItem('grimborn_3d_solo_save_v1')||'{}');
 if(win&&(!seenDuel||duelEvents.filter(q=>q.kind==='death').length!==1||!persisted.morbiusHero||!morbiusEncounterDone||save.morbius||morbiusFight||!persisted.awards.includes(4)))throw Error("native unlock/settlement mismatch");
 if(!win&&(save.morbiusHero||persisted.morbiusHero||heroUnlocked(3)))throw Error("false hero unlock");
 if(JSON.stringify(startProof.campaign)!==JSON.stringify(finishSave.campaign))throw Error("secret unexpectedly changed campaign");
`);
patch("return {deathCause,fixtureUnlock",`return {initialNative,startingProfile:startProof,endingProfile:finishSave,storedBefore,persisted,duelEvents,phaseLog,duelDamage,duelHits,warns,atlasLog,atlasReadTimes,pathLog,pathLength,seenDuel,purchaseLog,deathCause,fixtureUnlock`);
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
