// Dev-only fixture. Refuse to run if the separate in-memory store was not injected.
if(window.__qaStore instanceof Map){
 let sceneSerial=0,sceneArea=0,sceneLevel=0,deathScene=null;
 // QA only; the parent has already substituted in-memory localStorage.
 save.forest=true;save.ashlands=true;
 if(save.campaign)save.campaign.unlocked.fill(true);
 window.GrimbornQA=Object.freeze({
  run(id){sceneSerial++;deathScene=null;if(id>=4&&id<=6)save.challengeHeroes[id]=true;hero=id;map=sceneArea;level=sceneLevel;main();start();},
  scene(id,area,difficulty){sceneArea=Math.max(0,Math.min(7,area|0));sceneLevel=Math.max(0,Math.min(2,difficulty|0));this.run(id);},
  eliteDemo(id,index,area,difficulty){
   this.scene(id,area,difficulty);spawnCD=99999;nextBoss=99999;p.need=1e8;
   for(let j=0;j<20;j++){spawn();const e=enemies.at(-1);if(EliteEnemies.empower(e,index,2)){enemies=[e];Object.assign(e,LocationGeometry.free(map,p.x+70,p.y,11));e.elite.cd=.2;toast("ЭЛИТА · "+EliteAffixes[index].name);return;}enemies.pop();}
  },
  encounter(id,index){this.run(id);gold=30;/* Real HP, normal levels and ordinary spawn pressure. */if(index===16)p.ritualRank=2;forceRandomEncounter(index);},
  weatherDemo(id,kind){
   this.run(id);spawnCD=99999;nextBoss=99999;p.cool=999;p.need=1e8;
   if(map===1){WeatherState.preview(map,kind,time);toast("ПЕЩЕРА · НЕТ СОЛНЦА И ОСАДКОВ");return;}
   const q=LocationGeometry.cell(map,1,1).objects.find(o=>o.kind==="bridge"||o.kind==="villageLane");
   if(q)Object.assign(p,LocationGeometry.free(map,q.x+q.w/2,q.y+q.h/2,12));
   if(WeatherState.preview(map,kind,time))toast("ПОГОДА · "+(WeatherState.weatherLabels[kind]||WeatherState.skyLabels[kind]));
  },
  locationDemo(id){
   this.run(id);spawnCD=99999;nextBoss=99999;p.cool=999;p.need=1e8;
   const cell=LocationGeometry.cell(map,1,1),cross=cell.objects.find(o=>["bridge","cavePass","villageLane"].includes(o.kind));
   if(cross){const x=cross.x+cross.w/2,y=cross.y+cross.h/2;Object.assign(p,LocationGeometry.free(map,map===0?x-55:x,map===0?y:y-55,12));}
   toast("ТЕСТ ЛОКАЦИИ · попробуй пройти через препятствие и найти проход");
  },
  pressureDemo(id){
   this.scene(id,0,2);p.hp=p.max=2000;p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=99999;
   const cell=LocationGeometry.cell(0,1,1),stream=cell.blocks.find(q=>q.kind==="stream");
   if(!stream)return;Object.assign(p,LocationGeometry.free(0,stream.x+stream.w+65,stream.y+stream.h/2,12));
   spawn(true);const ground=boss;spawn(true);const flyer=boss;
   Object.assign(ground,LocationGeometry.free(0,stream.x-34,p.y-30,24));Object.assign(flyer,LocationGeometry.free(0,stream.x-34,p.y+28,24));
   for(let i=0;i<16;i++){spawn();const e=enemies.at(-1),angle=e.flankWorldAngle??i*Math.PI/4,d=110+(i%2)*30;Object.assign(e,LocationGeometry.free(0,p.x+Math.cos(angle)*d,p.y+Math.sin(angle)*d,11));}
   toast("КОШМАР · ОБХОД МОСТА И ОКРУЖЕНИЕ · HP 2000 ДЛЯ ТЕСТА");
  },
  traitDemo(id){
   this.scene(id,sceneArea,0);if(!window.ClassTraits)return;
   spawnCD=nextBoss=99999;p.need=1e8;p.cool=999;p.max=p.hp=200;p.armor=0;p.crit=0;p.wardRank=0;p.rangerDodge=p.rangerReflect=0;p.inv=0;p.dx=1;p.dy=0;release();
   const token=sceneSerial,mark=()=>({type:0,x:p.x+45,y:p.y,hp:500,max:500,speed:0,damage:0,dead:false});
   if(id===0||id===1){for(let j=0;j<(id===0?4:8);j++){const e=mark();e.hp=e.max=1;hit(e,10,"normal");}}
   if(id===2){enemies.push(mark());dash();p.burst=p.inv=0;}
   if(id===3){p.hp=180;p.leech=1;p.leechBudget=100;for(let j=0;j<20;j++)hit(mark(),10,"bat");}
   if(id===4)p.hp=65;
   if(id===6){for(let j=0;j<4;j++)hit(mark(),10,"hex");}
   if(id===7){for(let j=0;j<5;j++)castCue("ashasArc",null,false);}
   if(id===8)castCue("leinadWeb",null,false);
   if(id===9){for(let j=0;j<3;j++){const e=mark();e.y+=j*12;enemies.push(e);}}
   toast("ВРОЖДЁННАЯ · "+ClassTraits.hud(p,time));
   setTimeout(()=>{if(token!==sceneSerial||state!=="play")return;p.inv=0;const before=p.hp;takeDamage(36,{sourceType:0,kind:"contact",x:p.x+50,y:p.y});toast("УДАР 36 HP · ПОТЕРЯНО "+Math.round(before-p.hp)+" HP");},600);
  },
  friendDemo(id){
   this.scene(id,sceneArea,0);p.hp=p.max=2000;p.need=1e8;p.cool=0;p.crit=0;spawnCD=99999;nextBoss=99999;
   // Real enemy entities with deliberately high HP and low speed to show each ordinary auto-attack.
   for(let i=0;i<8;i++){spawn();const e=enemies.at(-1),a=i*Math.PI/4,r=id===7?105:67;
    Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,9));Object.assign(e,{type:0,hp:500,max:500,speed:2,damage:0.1,ghostPhaseCD:999,pursuitCD:999});}
   toast("ТЕСТ АТАКИ · "+heroes[id][0]);
  },
  ultimateDemo(id){
   this.run(id);save.morbius=true;spawnCD=99999;nextBoss=99999;p.cool=999;p.need=1e8;
   for(let i=0;i<14;i++){spawn();const e=enemies.at(-1),a=i*Math.PI*2/14,r=id===0?65+(i%3)*15:75+(i%3)*26;
    Object.assign(e,{x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,type:i%4,hp:85,max:85,speed:14,damage:1,ghostPhaseCD:999,pursuitCD:999});}
   // One genuine final kill completes the charge; the user presses the real button.
   p.ultimateCharge=HERO_ULTIMATE_KILLS-1;spawn();const last=enemies.at(-1);Object.assign(last,{x:p.x+10,y:p.y,hp:1,max:1});hit(last,10,"normal");refreshHeroUltimateUI();
   toast("УЛЬТА ГОТОВА · "+heroUltimateDef().name+" · нажми круглую кнопку");
  },
  introDemo(id){this.run(id);start({cinematic:true});},
  reportDemo(id){this.run(id);p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=99999;p.crit=0;
   // Isolated QA: real combat hooks generate the report; no fabricated ledger values.
   for(let i=0;i<4;i++){time=30+i*65;RunAnalytics.sample("solo",time,p.hp,p.max,hero);spawn();const e=enemies.at(-1);Object.assign(e,{x:p.x+25,y:p.y,hp:180,max:180});
    hit(e,24+i*12,["melee","ice","lightning","dragon"][i]);hit(e,180,["melee","ice","lightning","dragon"][i]);p.inv=0;takeDamage(8+i*2,e);p.dash=0;dash();}
   time=300;spawn(true);const e=boss;time=342;hit(e,1e9,"melee");p.inv=0;takeDamage(1e9,{sourceType:3,sourceTitle:"QA · проверочный удар",sourceBig:true,kind:"boss-special"});
   if(state==="play")finish(false);showRunAnalytics("damage");},
  // Actual hostile projectiles, real contact collision and a native boss warning
  // produce the timeline through update(), not by injecting analytics records.
  deathDemo(id){
   this.scene(id,0,0);p.hp=38;p.max=100;p.armor=.2;p.regen=0;p.cool=1e8;p.need=1e8;p.inv=0;p.dodge=0;p.rangerDodge=0;p.rangerReflect=0;p.rangerRevives=0;p.wardRank=0;p.wardCD=0;p.boneWard=0;p.relic=null;p.leech=0;p.burst=0;
   p.curseIncoming=1;p.runRegenRank=0;spawnCD=99999;nextBoss=99999;enemies=[];clearEnemyShots();
   deathScene={serial:sceneSerial,step:0,mob:null};toast("QA · ПОСЛЕДНИЕ 10 СЕКУНД · бой проверочного героя");
  },
  tickDeathDemo(){
   const q=deathScene;if(!q||q.serial!==sceneSerial||state!=="play")return;
   const fire=(damage)=>{addEnemyShot({x:p.x-74,y:p.y,vx:110,vy:0,life:2,damage,sourceType:5,sourceX:p.x-74,sourceY:p.y,kind:"ranged"});};
   if(q.step===0&&time>=1.0){fire(18);q.step++;}
   if(q.step===1&&time>=3.3){
    spawn();const e=enemies.at(-1);Object.assign(e,{x:p.x+10,y:p.y,type:0,big:false,speed:0,damage:14,hp:500,max:500,ghostPhaseCD:999,pursuitCD:999});q.mob=e;q.step++;
   }
   if(q.step===2&&time>=3.6){if(q.mob)q.mob.dead=true;q.step++;}
   if(q.step===3&&time>=5.1){p.wardRank=1;p.wardCD=0;fire(16);q.step++;}
   if(q.step===4&&time>=6.8){p.dx=1;p.dy=0;p.dash=0;dash();q.step++;}
   if(q.step===5&&time>=9.0){
    spawn(true);const e=enemies.at(-1);Object.assign(e,{x:p.x-60,y:p.y,type:0,big:true,speed:0,damage:0,hp:5000,max:5000,attack:999,bossKind:"martyr"});initRecurringBoss(e,1);beginRecurringWarning(e);q.step++;
   }
   if(q.step===6&&time>=12.5){deathScene=null;}
  },
  trialJudge(id){this.scene(id,sceneArea,2);save.challengeUnlocked=false;initializeChallenge(p);p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=99999;const q=challengeDiscovery;Object.assign(p,LocationGeometry.free(map,q.x-40,q.y,12));challengeUpdate();toast("СУДЬЯ ОБЕТОВ · проверочная сцена");},
  trialUnlock(id){this.trialJudge(id);const e=challengeDiscovery.enemy;if(e)hit(e,1e9,"normal");main();openChallenges();},
  trialPreview(id,challenge){this.run(id);save.challengeUnlocked=true;main();openChallenges();trialBegin(challenge,false);p.need=1e8;spawnCD=99999;nextBoss=99999;if(challenge==="dash")p.challenge.dashes=99;
   if(challenge==="swiftWaves"){for(let i=1;i<=2;i++){time=i*180+30;spawn(true);hit(boss,1e9);}time=565;spawn(true);}
   if(challenge==="hunterCount"){time=300;for(let i=0;i<149;i++)hit({x:p.x,y:p.y,type:0,hp:1,max:1},1e9);spawn();const e=enemies[enemies.length-1];if(e)e.hp=1;}
   if(challenge==="forge"){time=500;p.spear=5;p.ritualRank=3;evolveRunWeapon("spear");p.ice=5;p.giantRank=3;p.need=1;p.xp=1;}
   if(challenge==="brink"){p.hp=p.max*.30;for(let i=0;i<440;i++){time+=.1;challengeUpdate();}}
   toast(challenge==="dash"?"99/100 · нажми РЫВОК":"ИСПЫТАНИЕ · "+ChallengeDefinitions[challenge].title);},
  trialVictory(id,challenge){this.trialPreview(id,challenge);if(challenge==="dash"){p.dash=0;dash();}if(challenge==="solo"){for(let i=0;i<9;i++){spawn(true);hit(boss,1e9);}}
   if(challenge==="swiftWaves")hit(boss,1e9);
   if(challenge==="hunterCount")hit({x:p.x,y:p.y,type:0,hp:1,max:1},1e9);
   if(challenge==="forge")evolveRunWeapon("ice");
   if(challenge==="brink")for(let i=0;i<12;i++){time+=.1;challengeUpdate();}
   time=1800;nextBoss=1800;spawnFinalGuardian();if(guardianRun.enemy){hit(guardianRun.enemy,1e9,"normal");if(guardianRun.arm&&!guardianRun.arm.dead)hit(guardianRun.arm,1e9,"normal");completeGuardianVictory();}},
  buildDemo(id){this.run(id);main();openHeroBuilds();},
  vowDemo(id,area,difficulty){sceneSerial++;sceneArea=Math.max(0,Math.min(7,area|0));sceneLevel=Math.max(0,Math.min(2,difficulty|0));if(id>=4&&id<=6)save.challengeHeroes[id]=true;hero=id;map=sceneArea;level=sceneLevel;main();openCursedVows();},
  masteryDemo(id,area){this.scene(id,area,sceneLevel);main();characterProgression();ChapterMasteryUI.open(id,Math.max(1,area|0));},
  progression(id){sceneSerial++;hero=id;main();characterProgression();},
  dashDemo(id){this.run(id);spawnCD=99999;nextBoss=99999;const token=sceneSerial;keys.KeyD=true;p.dx=1;p.dy=0;dash();setTimeout(()=>{if(sceneSerial===token)release();},380);},
  ghostPhase(id){
   this.run(id);p.hp=p.max=2000;p.need=1e8;spawnCD=99999;nextBoss=99999;spawn();const e=enemies.at(-1);
   Object.assign(e,{type:1,big:false,x:p.x+65,y:p.y,hp:5000,max:5000,speed:0,damage:0,pursuitCD:999,ghostPhaseCD:.3});
  },
  pursuit(id){
   this.run(id);p.hp=p.max=2000;p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=99999;spawn();const e=enemies.at(-1),token=sceneSerial;
   Object.assign(e,{type:1,big:false,x:p.x-100,y:p.y,hp:500,max:500,speed:72,damage:12,pursuitCD:0});
   keys.KeyD=true;p.dx=1;p.dy=0;setTimeout(()=>{if(sceneSerial===token)release();},1600);
  },
  archers(id){
   this.run(id);p.hp=p.max=2000;p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=99999;
   for(let i=0;i<6;i++){spawn();const e=enemies.at(-1);Object.assign(e,{type:5,big:false,x:p.x+80,y:p.y,hp:500,max:500,speed:48,damage:2,shootCD:1.2+i*.18,shootWarn:0,archerCadence:.95+i*.04});}
   for(let i=0;i<8;i++){spawn();const e=enemies.at(-1),a=i*Math.PI/4;Object.assign(e,{type:i%4,big:false,x:p.x+Math.cos(a)*110,y:p.y+Math.sin(a)*110,hp:200,max:200,speed:[48,72,57,43][i%4],damage:2});}
  },
  multiBoss(id){
   this.run(id);p.hp=p.max=2000;p.need=1e8;p.cool=999;spawnCD=99999;
   time=179.98;update(.03);time=359.98;update(.03);
   const live=activeBosses();live.forEach((e,i)=>{e.x=p.x+(i===0?-65:65);e.y=p.y+(i===0?35:-35);});
  },
  mobs(id){
   this.run(id);
   spawnCD=99999;nextBoss=99999;p.hp=p.max=2000;p.need=1e8;
   for(let i=0;i<7;i++){
    spawn();const e=enemies.at(-1),a=i*Math.PI*2/7;
    Object.assign(e,{x:p.x+Math.cos(a)*125,y:p.y+Math.sin(a)*125,type:map===1?8+i%2:map===2?10+i%2:i,hp:180,max:180,speed:30,damage:5,shootCD:.8,shootWarn:0,big:false});
   }
   if(map===0){const guardian=enemies[6],ally=enemies[0];guardian.shieldTarget=ally;ally.immortalBy=guardian;}
  },
  nightDemo(id,area){
   this.scene(id,Math.max(3,Math.min(7,area|0)),sceneLevel);
   p.hp=p.max=2000;p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=99999;
   const first=21+(map-3)*4;
   for(let i=0;i<4;i++){const n=enemies.length;spawn(false,first+i);if(enemies.length===n)continue;const e=enemies.at(-1),a=i*Math.PI/2;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(a)*92,p.y+Math.sin(a)*92,11));e.nightCD=.1+i*.35;e.hp=e.max=500;}
   if(enemies.length)enemies[0].hp=70;
   toast("ЧЕТЫРЕ ВИДА · "+CampaignProgress.maps[map].name+" · HP 2000 ДЛЯ ТЕСТА");
  },
  sideQuestDemo(id,secret){
   this.run(id);p.hp=p.max=2000;p.need=1e8;p.cool=0;spawnCD=99999;nextBoss=99999;
   const q=secret?sideSecret:sideQuest;if(!q)return;Object.assign(p,LocationGeometry.free(map,q.x-12,q.y,12));sideQuestInteraction();
  },
  storyDemo(id,area){
   sceneArea=Math.max(0,Math.min(7,area|0));hero=id;map=sceneArea;main();startStoryRun();
  },
  caveDemo(id,type){
   this.scene(id,1,sceneLevel);p.hp=p.max=2000;p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=99999;
   const ids=type===-1?[13,14,15,16,17,18,20]:[type];
   ids.forEach((value,i)=>{const count=enemies.length;spawn(false,value);if(enemies.length===count)return;const e=enemies.at(-1),angle=ids.length===1?Math.PI:i*Math.PI*2/ids.length,radius=ids.length===1?102:110;
    Object.assign(e,LocationGeometry.free(1,p.x+Math.cos(angle)*radius,p.y+Math.sin(angle)*radius,11));e.caveCD=0;if(value===20)e.caveHealCD=0;});
   if(type===20){spawn();const ally=enemies.at(-1),healer=enemies[0];if(ally!==healer){Object.assign(ally,LocationGeometry.free(1,healer.x+30,healer.y+10,11));ally.hp=ally.max*.22;}}else if(type===-1&&enemies.length>1){enemies[0].hp=enemies[0].max*.25;}
   toast(type===-1?"СЕМЬ ВИДОВ ПЕЩЕРЫ · HP 2000 ДЛЯ ТЕСТА":MapEnemyNames[type]+" · HP 2000 ДЛЯ ТЕСТА");
  },
  weapon(id,weapon){
   this.mobs(id);p.cool=999; // test one extra weapon, not the hero's basic attack
   for(const e of enemies){e.hp=e.max=2500;e.speed=4;e.damage=1;}
   const settings={
    fire:["fire",3],lightning:["bolt",3],blades:["blades",3],multishot:["multi",3],
    spear:["spear",3],poison:["poison",3],ice:["ice",3],gust:["gust",3],dragon:["dragon",3],
    chakram:["chakram",3],runeMine:["runeMine",3],hammer:["hammer",3],vortex:["vortex",3],boneShield:["boneShield",3],voidBeam:["voidBeam",3],raven:["raven",3],graveChain:["graveChain",3],funeralLantern:["funeralLantern",3],
    evoFire:["fire",5,"evoFire"],evoBolt:["bolt",6,"evoBolt"],evoBlades:["blades",7,"evoBlades"],evoMulti:["multi",6,"evoMulti"]
   };
   let cfg=settings[weapon];
   if(!cfg){const entry=Object.entries(weaponSynergies).find(([,evo])=>evo.flag===weapon);if(entry){const [id,evo]=entry;cfg=[id,5,evo.flag];}}
   if(!cfg)return;
   p[cfg[0]]=cfg[1];if(cfg[2]){const evo=weaponSynergies[cfg[0]];if(evo){p[evo.passive]=evo.rank;evolveRunWeapon(cfg[0]);}else p[cfg[2]]=true;}
   if(cfg[0]==="multi"){p.cool=0;}
   // Move spawn targets into reach so every weapon can be observed quickly.
   for(let i=0;i<enemies.length;i++){const e=enemies[i],a=i*Math.PI*2/enemies.length;
    const r=cfg[0]==="blades"?43:cfg[0]==="gust"?74:cfg[0]==="runeMine"?35:cfg[0]==="boneShield"?44:cfg[0]==="graveChain"?58:96;
    e.x=p.x+Math.cos(a)*r;e.y=p.y+Math.sin(a)*r;
   }
  },
  dragonDemo(id,rank){
   rank=Math.max(1,Math.min(6,rank|0));
   this.weapon(id,rank===6?"evoDragon":"dragon");
   if(rank!==6)p.dragon=rank;
   p.need=1e8;p.dragonCD=0;
   // Durable clustered real enemies make the fire sweep visible over repeated casts.
   for(let i=0;i<enemies.length;i++){const e=enemies[i],angle=i*Math.PI*2/enemies.length;Object.assign(e,LocationGeometry.free(map,p.x+85+Math.cos(angle)*33,p.y+Math.sin(angle)*30,11));e.hp=e.max=15000;e.speed=4;e.damage=1;}
   toast(rank===6?"ПОЖИРАТЕЛЬ ДУШ · ЭВОЛЮЦИЯ":"ДРАКОН · УРОВЕНЬ "+rank);
  },
  synergy(id,weapon){
   const alias={lightning:"bolt",multishot:"multi",evoFire:"fire",evoBolt:"bolt",evoBlades:"blades",evoMulti:"multi"};
   const evolutionEntry=Object.entries(weaponSynergies).find(([key,evo])=>evo.flag===weapon);
   const preview=evolutionEntry?.[0]||({evoFire:"fire",evoBolt:"lightning",evoBlades:"blades",evoMulti:"multishot"}[weapon])||weapon;
   this.weapon(id,preview);
   const entry=Object.entries(weaponSynergies).find(([key,evo])=>key===weapon||evo.flag===weapon);
   if(entry){const [key,evo]=entry;p[key]=weaponDefinitions.get(key).maxLevel??5;p[evo.passive]=evo.rank;p[evo.flag]=false;}
   else {const key=alias[weapon]||weapon;
    if(key==="fire"){p.fire=5;p.critPower=2.5;p.evoFire=false;}
    else if(key==="bolt"){p.bolt=6;p.range=265;p.evoBolt=false;}
    else if(key==="blades"){p.blades=7;p.armor=.14;p.evoBlades=false;}
    else if(key==="multi"){p.multi=6;p.projectileSpeed=224;p.evoMulti=false;}
   }
   p.lv=12;upgrade();
  },
  deaths(id){
   this.mobs(id);p.cool=999;
   const token=sceneSerial;
   for(const e of enemies){e.speed=0;e.damage=0;e.immortalBy=null;e.shieldTarget=null;e.pendingShield=false;e.shootCD=99;}
   const targets=enemies.slice();
   const names=["Скелет","Призрак","Демон","Падший рыцарь","Мученик","Лучник","Маг оберега"];
   targets.forEach((e,i)=>setTimeout(()=>{
    if(token!==sceneSerial||state!=="play"||e.dead)return;
    toast("ГИБЕЛЬ · "+names[e.type]);hit(e,e.hp+1,"normal");
   },350+i*1250));
  },
  boss(id,wave,phase){
   this.run(id);p.hp=p.max=2000;p.need=1e8;spawnCD=99999;nextBoss=99999;
   bossSpawnCount=wave-1;spawn(true);boss.x=p.x+105;boss.y=p.y;this.phase(phase);
  },
  guardian(id,phase){
   this.run(id);p.hp=p.max=2000;p.need=1e8;spawnCD=99999;nextBoss=1800;time=1799.98;
   update(.03);if(guardianRun.enemy){boss=guardianRun.enemy;Object.assign(boss,LocationGeometry.free(map,p.x+100,p.y,24));this.phase(phase);}
  },
  guardianArenaDemo(id,aura=false){
   this.run(id);p.hp=p.max=2000;p.need=1e8;p.cool=999;spawnCD=99999;nextBoss=1800;
   // Actual three recurring bosses, initially outside the finale radius.
   for(let i=0;i<3;i++){time=180*(i+1);spawn(true);Object.assign(boss,LocationGeometry.free(map,p.x+1000+i*120,p.y-400+i*300,24));}
   time=1800;spawnFinalGuardian();const a=GuardianArena.snapshot();
   if(aura){time=a.startedAt+151;GuardianArena.tick();const g=guardianRun.enemy;Object.assign(p,LocationGeometry.free(map,g.x-50,g.y+18,12));}
   else {for(let i=0;i<16;i++){const x=a.x+Math.cos(i*Math.PI/8)*(a.radius-47),y=a.y+Math.sin(i*Math.PI/8)*(a.radius-47);if(!LocationGeometry.blocked(map,x,y,12)){p.x=x;p.y=y;break;}}}
   for(let i=0;i<4;i++){spawn();const e=enemies.at(-1),angle=i*Math.PI/2;Object.assign(e,LocationGeometry.free(map,p.x+Math.cos(angle)*95,p.y+Math.sin(angle)*95,11));}
   toast(aura?"АУРА ХРАНИТЕЛЯ · ПРОВЕРОЧНАЯ СЦЕНА":"ФИНАЛЬНАЯ АРЕНА · ПОПРОБУЙ ВЫЙТИ");
  },
  guardianVictory(id){
   this.guardian(id,1);p.cool=999;const token=sceneSerial,e=guardianRun.enemy;
   setTimeout(()=>{if(sceneSerial===token&&state==="play"&&e&&!e.dead){hit(e,1e9,"normal");if(guardianRun.arm&&!guardianRun.arm.dead)hit(guardianRun.arm,1e9,"normal");completeGuardianVictory();}},750);
  },
  cursedGift(id,wave){
   this.boss(id,wave,1);p.cool=999;const token=sceneSerial,e=boss;
   Object.assign(e,{x:p.x+75,y:p.y,speed:0,damage:0,attack:999,shootCD:999});
   setTimeout(()=>{
    if(token!==sceneSerial||state!=="play"||e.dead)return;
    hit(e,1e9,"normal");
    toast("ДУША БОССА · подойди, чтобы принять или отказаться");
   },500);
  },
  morbius(id,phase){
   this.run(id);p.hp=p.max=2000;p.need=1e8;morbiusEncounterDone=false;p.x=morbiusPoint.x;p.y=morbiusPoint.y;startMorbiusEncounter();this.phase(phase);
  },
  phase(phase){if(boss){boss.hp=boss.max*[1,.56,.24][phase-1];}},
  map(){if(state==="play")pause();if(state==="pause")pauseTab("map");}
 });
}
