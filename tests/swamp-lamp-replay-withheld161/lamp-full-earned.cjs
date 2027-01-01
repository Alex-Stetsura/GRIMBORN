/* One predeclared actual earned full normal replay commission. No teleport,
   direct damage, stat writes, time jump, fixture kills or reroll. */
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const file=path.join(__dirname,'balance-sim.cjs'),source=fs.readFileSync(process.env.EARNED_KNIGHT_PROFILE),profile=JSON.parse(source);
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'23264017919a12d3ec901b074e9e074440513d879234c4f5bf016b41b9500ebf');
assert(profile.campaign.cleared[3]&&profile.mapChart&&profile.morbius&&profile.gold===1380&&!profile.story.swampLightsReplay);
assert.equal(process.env.BALANCE_MAP,'3');assert.equal(process.env.BALANCE_HERO,'2');assert.equal(process.env.BALANCE_DIFFICULTY,'0');assert.equal(process.env.BALANCE_SEED_OFFSET,'5');assert.equal(Number(process.argv[4]),1);
assert(!process.env.BALANCE_PROFILE&&!process.env.BALANCE_META&&!process.env.BALANCE_TRIAL&&!process.env.BALANCE_SCROLL);
let s=fs.readFileSync(file,'utf8');
function patch(old,next){assert(s.includes(old),'missing fixture marker: '+old.slice(0,100));s=s.replace(old,next);}
patch("ctx.window=ctx;ctx.globalThis=ctx;","ctx.window=ctx;ctx.globalThis=ctx;ctx.atob=atob;ctx.btoa=btoa;ctx.ImageData=class ImageData{constructor(data,w,h){this.data=data;this.width=w;this.height=h;}};");
patch("getContext:()=>canvasContext(),addEventListener","getContext:()=>canvasContext(),toDataURL:()=>\"data:image/png;base64,\",addEventListener");
patch(s.split("\n").find(x=>x.startsWith(" storage.set('grimborn_3d_solo_save_v1'"))," storage.set('grimborn_3d_solo_save_v1',"+JSON.stringify(JSON.stringify(profile))+");");
patch(s.split("\n").find(x=>x.startsWith(" if((hero>=3&&hero<=6)||mapId>0"))," // Existing actual earned profile untouched by test fixtures.");
patch(s.split("\n").find(x=>x.includes("const offered=Array.from(raw.matchAll")),String.raw`  const offered=Array.from(raw.matchAll(/<button\b[^>]*onclick="selectSkill\((\d+)\)"[^>]*>([\s\S]*?)<\/button>/g),m=>{const t=m[2],title=t.match(/<span class="upgrade-copy">[\s\S]*?<b>(?:<em>[^<]+<\/em>)?([^<]+)<\/b>/);if(!title)throw Error('Missing button title');const evo=/<span class="rank-line">Эволюция/.test(t);return {i:Number(m[1]),name:(evo?'Эволюция: ':'')+title[1].trim()};});`);
patch(s.split("\n").find(x=>x.startsWith(" hero=heroId;level=difficulty;")),String.raw` const loadedProfile=JSON.parse(JSON.stringify(save));
 main();heroSelect();if(!selectHero(2)||hero!==2)throw Error("actual hero selection failed");
 main();openCampaignMaps();if(!selectCampaignMap(3)||!CampaignMapLoad.ready(3)||!ChapterReplayChoice.select(true))throw Error("real replay UI failed");level=0;
 const startSave=JSON.stringify(save),storedBefore=localStorage.getItem('grimborn_3d_solo_save_v1');startNormalRun(false);
 if(state!=="play"||p.challenge||Expedition.active()||hero!==2||map!==3||!sideQuest.swampLamps||!ChapterReplayChoice.activeFor(3)||p.x!==0||p.y!==0||p.lv!==1||JSON.stringify(save)!==startSave)throw Error("wrong legal normal replay start");
 pause();if(!RunWeaponPath.canPlan("multi")||!selectWeaponPath("multi")||RunWeaponPath.active()!=="multi")throw Error("legal weapon plan failed");pauseTab("build");ThreatPrimaryFocus.toggle(true);resume();
 const initialNative={hp:p.hp,damage:p.damage,speed:p.speed,rate:p.rate,range:p.range,armor:p.armor,regen:p.regen,relic:p.relic.id,shop:JSON.parse(JSON.stringify(p.shop)),site:sideQuest.swampLamps};
 `);
patch("if(!metaRanks&&(save.damage","if(false&&(save.damage");
patch("const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)}));","const dirs=Array.from({length:16},(_,i)=>({x:Math.cos(i*Math.PI/8),y:Math.sin(i*Math.PI/8)})).concat([{x:0,y:0}]);");
patch("function score(name){",`function score(name){
 const option=getRunUpgradeOptions().find(o=>o[0]===name||weaponPresentationName(o[4]?.id,o[0])===name);
 if(name.startsWith("Эволюция:"))return 23;
 if(p.evoMulti){if(name==="Страж рассвета"&&(p.wardRank||0)<1)return 29;if(name==="Лёгкая поступь"&&(p.runSpeedRank||0)<3)return 28;if(name==="Броня"&&p.armor<.26-1e-8)return 27;if(name==="Порыв воздуха"&&(p.gust||0)<3)return 26;if(name==="Регенерация"&&(p.runRegenRank||0)<3)return 25.5;}
 if(option&&RunWeaponPath.matchesOption(option))return 24;
 `);
patch("let simFrames=0",String.raw`const qLamp=sideQuest,fieldEvents=[],pathLog=[],holdLog=[],bossPhases=[],focusLog=[];let approachStage=0,lastHeld=0,lastPos=-10,questStart=null;
 GameEvents.on('sidequest:complete',e=>{if(e.id==='marshLights'&&!e.secret)fieldEvents.push({kind:'quest',time,gold,xp:p.xp});});
 GameEvents.on('chapter:replay-field-complete',e=>{if(e.outcome==="lights")fieldEvents.push({kind:'field',time,code:e.outcome});});
 GameEvents.on('boss:phase',e=>{if(e.finalGuardian)bossPhases.push({phase:e.phase,time,hp:e.hp,playerHp:p.hp});});
 function lampGoal(){if(qLamp.phase==="waiting"){const mark=ChapterJourney.target();if(!mark)return null;
 if(approachStage===0&&Math.abs(p.x-mark.x)<30)approachStage=1;
 return approachStage===0?{x:mark.x,y:p.y}:mark;}
 if(qLamp.phase==="active"){const a=qLamp.points.find(v=>!v.done);if(a)return a;const e=qLamp.targets.filter(v=>!v.dead).sort((a,b)=>dist(p,a)-dist(p,b))[0];if(e)return {x:e.x,y:e.y,fight:true};}
 return null;}
 let simFrames=0`);
patch("score+=botRnd()*.16;",`
 const target=lampGoal();
 if(target){const before=dist(p,target),after=Math.hypot(target.x-p.x-mx0*.52,target.y-p.y-my0*.52);
 if(!target.fight){score+=Math.max(-45,Math.min(45,(before-after)*1.0));if(before<15&&d.x===0&&d.y===0)score+=25;}
 else if(before>p.range*.7)score+=Math.max(-18,Math.min(18,(before-after)*.5));
 if(qLamp.phase==="active"&&dist({x:p.x+mx0*.52,y:p.y+my0*.52},qLamp)>310)score-=50;
 }
 score+=botRnd()*.16;`);
patch("const dt=.04;\n  if(seekPortal",`
 const dt=.04;
 if(qLamp.phase==="waiting"&&sideQuestNearby()===qLamp){if(!sideQuestInteraction()||!resolveSideQuest(qLamp.id,true))throw Error("actual replay quest interaction refused");questStart={time,hp:p.hp,x:p.x,y:p.y};reactAt=time;}
 if(qLamp.phase==="active"){if(time>=lastPos+5){pathLog.push({time,x:p.x,y:p.y,hp:p.hp,lit:qLamp.points.filter(a=>a.done).length});lastPos=time;}const done=qLamp.points.filter(a=>a.done).length;if(done!==lastHeld){holdLog.push({time,done});lastHeld=done;}}
 if(!p.guardianPrimaryFocus&&enemies.some(e=>!e.dead&&e.finalGuardian&&visible(e,10))){pause();pauseTab("build");if(GuardianPrimaryFocus.toggle(true))focusLog.push({time,mode:"guardian"});resume();}
 if(seekPortal`);
patch("const timeout=state!=='over';",`const timeout=state!=='over';const finishSave=JSON.parse(JSON.stringify(save)),startProof=JSON.parse(startSave),persisted=JSON.parse(localStorage.getItem("grimborn_3d_solo_save_v1")||"{}"),lore=ChapterJourney.swampReplayRecord();
 if(!win&&lore)throw Error("false replay record");if(win&&lore&&(!qLamp.rewarded||!qLamp.points.every(a=>a.done)||!qLamp.targets.every(e=>e.dead&&e.questKilled&&e.killOwnerId==="solo")))throw Error("false lore success");
 `);
patch("return {deathCause,fixtureUnlock",`return {initialNative,loadedProfile,startingProfile:startProof,endingProfile:finishSave,storedBefore,persisted,questStart,qLamp,fieldEvents,pathLog,holdLog,bossPhases,focusLog,lore,deathCause,fixtureUnlock`);
patch("timeout:300000","timeout:600000");
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(s,file);
