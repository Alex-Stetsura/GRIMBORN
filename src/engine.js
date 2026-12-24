// GRIMBORN | engine
function update(dt){
if(state!=="play")return;

time+=dt;
window.DeathReview?.sample();
if(window.__qaStore instanceof Map)window.GrimbornQA?.tickDeathDemo?.();
if(Math.floor(time*2)!==Math.floor((time-dt)*2))RunAnalytics.sample("solo",time,p.hp,p.max,hero);
if(level===2&&time>=1500&&!portal&&!portalMode&&!guardianRun.spawned){portal={x:p.x+Math.cos(Math.atan2(p.dy||0,p.dx||1)+Math.PI/2)*135,y:p.y+Math.sin(Math.atan2(p.dy||0,p.dx||1)+Math.PI/2)*135};Object.assign(portal,LocationGeometry.free(map,portal.x,portal.y,30));toast("ПОРТАЛ ОТКРЫТ · КОШМАР");}
const currentMinute=Math.floor(time/60);
if(currentMinute>altarRollMinute){altarRollMinute=currentMinute;if(currentMinute>0&&!altar&&Math.random()<.09){const angle=rnd(0,Math.PI*2),radius=rnd(115,175);altar={x:p.x+Math.cos(angle)*radius,y:p.y+Math.sin(angle)*radius,used:false};Object.assign(altar,LocationGeometry.free(map,altar.x,altar.y,30));toast("НАЙДЕН ЗОЛОТОЙ АЛТАРЬ");}}
if(portal){const nearPortal=dist(p,portal)<62;$("portalEnter").classList.toggle("hidden",!nearPortal);}
const goldPerRun=[100,150,200][level]||100;
gold+=goldPerRun*(save.midas?1.4:1)*(portalMode?2:1)*Math.max(0,Math.min(dt,1800-(time-dt)))/1800;
if(time>=600)award(9);
if(completeGuardianVictory())return;

if(window.CampaignCoop?.active)CampaignCoop.stepPlayers(dt);else updatePlayer(dt);
challengeUpdate();
atlasTravel();
spawnCD-=dt;
const bp=balanceProfile();
if(!morbiusFight&&spawnCD<=0&&enemies.length<Math.min(130,Math.floor(bp.capStart+time/bp.capRamp))){
spawn();
spawnCD=Math.max(time>=1800?.65:bp.spawnMin,bp.spawnStart-time*bp.spawnRamp);
}

// The clock is independent of boss deaths. An isolated secret duel
// defers scheduled waves, which resume immediately outside the arena.
if(!morbiusFight){
 while(time>=nextBoss&&nextBoss<1800){spawn(true);nextBoss+=180;}
}
updateGuardianClock();GuardianArena.tick();updateRunRelic();
if(completeGuardianVictory())return;
if(window.CampaignCoop?.active)CampaignCoop.stepUltimates(dt);else updateHeroUltimate(dt);
if(completeGuardianVictory())return;
if(window.CampaignCoop?.active)CampaignCoop.stepWeapons(dt);else updateWeapons(dt);
if(completeGuardianVictory())return;
if(state!=="play")return;
updateEnemies(dt);
updateMapEnemyHazards(dt);updateCaveHazards(dt);updateNightHazards(dt);
if(completeGuardianVictory())return;
if(state==="play")soundtrack.updateScene?.(dt);
updateEnemyShots(dt);
if(state!=="play")return;
if(window.CampaignCoop?.active)CampaignCoop.stepShots(dt);else updatePlayerShots(dt);
if(completeGuardianVictory())return;

if(state!=="play")return;

for(let g of gems){
if(window.CampaignCoop?.active){CampaignCoop.collectGem(g,dt,bp);continue;}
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
 const recovered=Math.max(0,Math.floor(soulCache.gold));save.gold+=recovered;
 save.pendingSoul=null;soulCache=null;store();toast("КАМЕНЬ ДУШИ: ВОЗВРАЩЕНО "+recovered+" ЗОЛОТА");
}
if(!guardianRun.spawned&&!morbiusEncounterDone&&!morbiusFight&&!encounterActive()&&!sideQuestActive()&&dist(p,morbiusPoint)<48)startMorbiusEncounter();
if(altar&&!altar.used&&dist(p,altar)<25){
altar.used=true;
p.hp=p.max;
p.damage*=1.15;
gold+=20*(save.midas?1.4:1)*(portalMode?2:1);
award(4);
particle(altar.x,altar.y,"#c481ff",30);
altar=null;
}

enemies=enemies.filter(e=>!e.dead);
recycleExpired(shots,shotPool);
recycleExpired(enemyShots,enemyShotPool);
gems=gems.filter(g=>!g.used&&dist(p,g)<900);

if(gems.length>350)gems.shift();

relicLethalSave();
if(window.CampaignCoop?.active&&CampaignCoop.checkDeaths())return;
if(p.hp<=0&&!window.CampaignCoop?.active){if(!challengeNoHeal()&&hero===2&&p.rangerReviveUsed<p.rangerRevives){p.rangerReviveUsed++;p.hp=Math.max(1,Math.round(p.max*.38));p.inv=2.2;particle(p.x,p.y,"#b6e7c8",34);toast("ВОСКРЕШЕНИЕ "+p.rangerReviveUsed+"/"+p.rangerRevives);GameEvents.emit("player:revive",{ownerId:"solo",hero});}else{finish(false);return;}}

if(window.CampaignCoop?.active){CampaignCoop.levelUp(bp);}else if(p.xp>=p.need){
p.xp-=p.need;
p.need=Math.floor(p.need*bp.xpRamp)+3;
p.hp=Math.min(p.max,p.hp+p.max*bp.levelHeal);
p.lv++;

if(p.lv>=10)award(3);

upgrade();
}
if(state==="play")updateBossSouls();
if(state==="play")sideQuestUpdate(dt);
if(state==="play"&&!sideQuestActive())updateRandomEncounter(dt);
if(state==="play")EliteEnemies.update();

$("stats").textContent=
"LV "+p.lv+"  ♥ "+Math.ceil(p.hp)+
"  ☠ "+kills+"  🪙 "+Math.floor(gold)+(level>0&&time<(p.woundUntil||0)?"  · РАНЕН":"")+(portalMode?"  ⛧ ПОРТАЛ ×2":"")+(bossGiftCount()?"  ✧ "+bossGiftCount():"");

$("hp").style.width=clamp(p.hp/p.max*100,0,100)+"%";
$("xp").style.width=clamp(p.xp/p.need*100,0,100)+"%";

$("timer").textContent=clock(time);

// All bosses are represented, even when off-screen. A compact, short
// label leaves room for the playfield on narrow phones.
const bossHud=activeBosses().map(e=>
 "☠ "+(e.finalGuardian?"ФИНАЛ · "+e.bossTitle:e.trialJudge?e.bossTitle:e.morbiusBoss?"МОРБИУС":"#"+e.wave+" "+(e.bossTitle||EnemyTypes.get(e.type)?.bossName||"БОСС"))+
 " · Ф"+(e.phase||1)+" · "+Math.ceil(Math.max(0,e.hp/e.max)*100)+"%"+
 ((e.warn>0||e.mWarn>0)&&e.specialName?" ⚠":"")
).concat(sideQuestStatus()?[sideQuestStatus()]:[],encounterStatus()?[encounterStatus()]:[],relicStatus()?[relicStatus()]:[],trialStatus()?[trialStatus()]:[],window.ClassTraits?.hud(p,time)?[ClassTraits.hud(p,time)]:[]).join("\n");
if($("boss").textContent!==bossHud)$("boss").textContent=bossHud;

$("dash").textContent=p.dash>0?p.dash.toFixed(1):"РЫВОК";
refreshHeroUltimateUI();

$("skills").textContent=
"🔥 "+p.fire+(p.evoFire?"★":"")+" ⚡ "+p.bolt+(p.evoBolt?"★":"")+" 🌀 "+p.blades+(p.evoBlades?"★":"")+" 🏹 "+p.multi+(p.evoMulti?"★":"");
}

let last=performance.now();

function loop(now){
countFPS(now);

let dt=Math.min(.045,(now-last)/1000);
last=now;

const speedFactor=save.clock?2:1;
if(window.CampaignCoop?.guestActive()){anim+=CampaignCoop.guestFrame(dt)??dt;}else if(state==="intro"){anim+=dt;updateRunIntroduction(dt);}else{if(state==="play"||state==="menu")anim+=dt*speedFactor;update(dt*speedFactor);}
refreshAtlas(now);

if(state==="play"&&!window.CampaignCoop?.guestActive()){
for(let f of fx){
f.x+=f.vx*dt;
f.y+=f.vy*dt;
f.life-=dt;
}

recycleExpired(fx,effectPool);

if(fx.length>250){const excess=fx.splice(0,fx.length-250);for(const f of excess)effectPool.release(f);}
}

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

if(window.CampaignCoop?.active)CampaignCoop.render();else render();

c.restore();

requestAnimationFrame(loop);
}

if(window.CampaignCoop)CampaignCoop.openLobby();else{showOpening();soundtrack.startMenu?.();}
requestAnimationFrame(loop);
