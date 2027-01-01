// GRIMBORN | engine
// Resolve death at phase boundaries, before ordinary attacks, loot or healing
// can change the HP of a character whose lethal hit was already accepted.
function resolvePlayerLethal(){
 if(p.hp>0)return false;
 relicLethalSave();if(p.hp>0)return false;
 if(!challengeNoHeal()&&hero===2&&p.rangerReviveUsed<p.rangerRevives){
  p.rangerReviveUsed++;p.hp=Math.max(1,Math.round(p.max*.38));p.inv=2.2;particle(p.x,p.y,"#b6e7c8",34);toast("ВОСКРЕШЕНИЕ "+p.rangerReviveUsed+"/"+p.rangerRevives);GameEvents.emit("player:revive",{ownerId:"solo",hero});return false;
 }
 finish(false);return true;
}
function update(dt){
if(state!=="play"||resolvePlayerLethal())return;

time+=dt;
window.DeathReview?.sample();
if(Math.floor(time*2)!==Math.floor((time-dt)*2))RunAnalytics.sample("solo",time,p.hp,p.max,hero);
if(!Expedition.active()&&level===2&&time>=1500&&!portal&&!portalMode&&!guardianRun.spawned){portal={x:p.x+Math.cos(Math.atan2(p.dy||0,p.dx||1)+Math.PI/2)*135,y:p.y+Math.sin(Math.atan2(p.dy||0,p.dx||1)+Math.PI/2)*135};Object.assign(portal,LocationGeometry.free(map,portal.x,portal.y,30));toast("ПОРТАЛ ОТКРЫТ · КОШМАР");}
GoldAltar.tick();
if(portal){const nearPortal=dist(p,portal)<62;$("portalEnter").classList.toggle("hidden",!nearPortal);}
if(!Expedition.active())Economy.tick(time-dt,time);
if(!Expedition.active()&&time>=600)award(9);
if(completeGuardianVictory())return;

updatePlayer(dt);
if(!Expedition.active()&&typeof StoryConsequences!=="undefined")StoryConsequences.tick();
if(!Expedition.active())challengeUpdate();
if(state!=="play")return;
atlasTravel();
spawnCD-=dt;
const bp=balanceProfile();
if(!morbiusFight&&spawnCD<=0&&enemies.length+boneMusterReserved()<Math.min(130,Math.floor(bp.capStart+time/bp.capRamp))){
spawn();
spawnCD=Math.max((time>=1800||GuardianEcho.active()&&guardianRun.spawned)?.65:bp.spawnMin,bp.spawnStart-time*bp.spawnRamp);
}

// The clock is independent of boss deaths. An isolated secret duel
// defers scheduled waves, which resume immediately outside the arena.
if(!Expedition.active()&&!morbiusFight){
 while(time>=nextBoss&&(GuardianEcho.active()?!guardianRun.spawned&&nextBoss<GuardianEcho.END:nextBoss<1800)){spawn(true);if(boss?.big&&!boss.finalGuardian)boss.economyWave=Math.round(nextBoss/180);nextBoss+=180;}
}
if(!Expedition.active()){updateGuardianClock();GuardianArena.tick();}updateRunRelic();
if(completeGuardianVictory())return;
Archanit.update(dt);
if(completeGuardianVictory())return;
updateHeroUltimate(dt);
if(completeGuardianVictory())return;
updateWeapons(dt);
if(completeGuardianVictory())return;
if(state!=="play")return;
updateEnemies(dt);
if(resolvePlayerLethal())return;
if(typeof CaveSupports!=="undefined"){CaveSupports.tick();if(resolvePlayerLethal())return;}
updateMapEnemyHazards(dt);if(resolvePlayerLethal())return;
updateCaveHazards(dt);if(resolvePlayerLethal())return;
updateNightHazards(dt);if(resolvePlayerLethal())return;
if(completeGuardianVictory())return;
if(state==="play")soundtrack.updateScene?.(dt);
updateEnemyShots(dt);
if(state!=="play"||resolvePlayerLethal())return;
updatePlayerShots(dt);
if(completeGuardianVictory())return;

if(state!=="play")return;

GemField.restore(gems,p,time);
for(let g of gems){
// An encounter may have consumed this crystal after the preceding frame.
if(g.used||g.lateHolder)continue;
let n=dist(p,g);

if(n<RunShop.magnet()){
let f=Math.min(1,dt*10);
g.x+=(p.x-g.x)*f;
g.y+=(p.y-g.y)*f;
}

if(n<11){
p.xp+=CursedVows.gemXP(g.value*bp.xpScale*(1+p.xpBonus)*encounterModifier("xp"));
g.used=true;
}
}

if(soulCache&&dist(p,soulCache)<23){
 const recovered=Economy.recover();toast("КАМЕНЬ ДУШИ: ВОЗВРАЩЕНО "+recovered+" ЗОЛОТА");
}
if(!guardianRun.spawned&&!morbiusEncounterDone&&!morbiusFight&&!encounterActive()&&!sideQuestActive()&&!RouteChoices.active()&&dist(p,morbiusPoint)<48)startMorbiusEncounter();
if(altar&&!altar.used&&dist(p,altar)<25){
altar.used=true;
p.hp=p.max;
p.damage*=1.15;
Economy.grant(Economy.altar);
award(4);
GoldAltar.activate(altar);
altar=null;
}

enemies=enemies.filter(e=>!e.dead);
recycleExpired(shots,shotPool);
recycleExpired(enemyShots,enemyShotPool);
gems=GemField.prune(gems,p,time);

if(gems.length>350){const trim=gems.findIndex(g=>!g.lateHolder&&!(g.lateReturnUntil>time));if(trim>=0)gems.splice(trim,1);}

if(resolvePlayerLethal())return;

if(p.xp>=p.need){
p.xp-=p.need;
p.need=Math.floor(p.need*bp.xpRamp)+3;
p.hp=Math.min(p.max,p.hp+p.max*bp.levelHeal);
p.lv++;

if(p.lv>=10)award(3);

upgrade();
}
if(state==="play")updateBossSouls();
if(state==="play"&&!Expedition.active())sideQuestUpdate(dt);
if(state==="play")RouteChoices.update(dt);
if(state==="play")EliteEnemies.update();
if(state==="play"&&!Expedition.active()&&!sideQuestActive()&&!RouteChoices.active())updateRandomEncounter(dt);
if(state==="play"&&Expedition.active()){if(resolvePlayerLethal())return;Expedition.update(dt);}
if(state==="play"&&resolvePlayerLethal())return;

$("stats").textContent=
"LV "+p.lv+"  ♥ "+Math.ceil(p.hp)+
"  ☠ "+kills+"  🪙 "+Math.floor(gold)+(level>0&&time<(p.woundUntil||0)?"  · РАНЕН":"")+(VillageCenser.exposed()?"  · МОР":"")+(portalMode?"  ⛧ ПОРТАЛ ×2":"")+(bossGiftCount()?"  ✧ "+bossGiftCount():"");

$("hp").style.width=clamp(p.hp/p.max*100,0,100)+"%";
$("xp").style.width=clamp(p.xp/p.need*100,0,100)+"%";

$("timer").textContent=clock(time);

// All bosses are represented, even when off-screen. A compact, short
// label leaves room for the playfield on narrow phones.
const recurringFocusTarget=RecurringPrimaryFocus.current();
const bossHud=activeBosses().map(e=>
 (e.finalGuardian&&GuardianPrimaryFocus.selected()||e===recurringFocusTarget?"◎ ":"☠ ")+(e.finalGuardian?"ФИНАЛ · "+e.bossTitle:e.trialJudge?e.bossTitle:e.morbiusBoss?"МОРБИУС":e.expeditionId?e.bossTitle:"#"+e.wave+" "+(e.bossTitle||EnemyTypes.get(e.type)?.bossName||"БОСС"))+
 " · Ф"+(e.phase||1)+" · "+Math.ceil(Math.max(0,e.hp/e.max)*100)+"%"+
 ((e.warn>0||e.mWarn>0)&&e.specialName?(e.morbiusBoss?" ⚠ "+e.specialName:" ⚠"):"")
).concat(GuardianTransformations.status()?[GuardianTransformations.status()]:[],RegionalGuardianPhases.status()?[RegionalGuardianPhases.status()]:[],ChapterJourney.status()?[ChapterJourney.status()]:[],Expedition.active()?[Expedition.status()]:[],sideQuestStatus()?[sideQuestStatus()]:[],encounterStatus()?[encounterStatus()]:[],relicStatus()?[relicStatus()]:[],trialStatus()?[trialStatus()]:[],RouteChoices.status()?[RouteChoices.status()]:[],hero===8?[Archanit.hud(p)]:[],window.ClassTraits?.hud(p,time)?[ClassTraits.hud(p,time)]:[]).join("\n");
if($("boss").textContent!==bossHud)$("boss").textContent=bossHud;

const echoReady=!!Malkar.echo(),dashButton=$("dash");
dashButton.textContent=echoReady?"НАЗАД":p.dash>0?p.dash.toFixed(1):"РЫВОК";
const dashLabel=echoReady?"Вернуться к копии Малькара":p.dash>0?"Рывок, перезарядка "+p.dash.toFixed(1)+" сек.":"Рывок готов";
if(dashButton.getAttribute?.("aria-label")!==dashLabel)dashButton.setAttribute?.("aria-label",dashLabel);
dashButton.classList.toggle("seal-return",echoReady);
refreshHeroUltimateUI();

$("skills").textContent=
"🔥 "+p.fire+(p.evoFire?"★":"")+" ⚡ "+p.bolt+(p.evoBolt?"★":"")+" 🌀 "+p.blades+(p.evoBlades?"★":"")+" 🏹 "+p.multi+(p.evoMulti?"★":"");
}

let last=performance.now();

function loop(now){
countFPS(now);

let dt=Math.min(.045,(now-last)/1000);
last=now;

const speedFactor=save.clock&&!GuardianEcho.equal()?2:1;
if(state==="intro"){anim+=dt;updateRunIntroduction(dt);}else{if(state==="play"||state==="menu")anim+=dt*speedFactor;update(dt*speedFactor);}
refreshAtlas(now);

if(state==="play"){
for(let f of fx){
f.x+=f.vx*dt;
f.y+=f.vy*dt;
f.life-=dt;
}

recycleExpired(fx,effectPool);

if(fx.length>250){const excess=fx.splice(0,fx.length-250);for(const f of excess)effectPool.release(f);}
}

if(GuardianCinematic.active){GuardianCinematic.update(now);requestAnimationFrame(loop);return;}
if(state==="story"&&GuardianCinematic.dialogueActive){GuardianCinematic.updateDialogue(now);requestAnimationFrame(loop);return;}

c.save();

if(screenShake>0.1&&
state==="play"&&
window.gameSettings?.shake!==false){

 c.fillStyle="#080b12";
 c.fillRect(0,0,W,H);

 c.translate(
  Math.round((Math.random()-.5)*screenShake*2),
  Math.round((Math.random()-.5)*screenShake*2)
 );

 screenShake*=Math.exp(-14*dt);

}else{
 screenShake=0;
}

render();

c.restore();

requestAnimationFrame(loop);
}

showOpening();
soundtrack.startMenu?.();
requestAnimationFrame(loop);
