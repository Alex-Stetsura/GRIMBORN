// GRIMBORN | player
// Only run-acquired sustain/mobility is limited on high tiers. Permanent
// class ranks and their unique bonuses remain effective on every difficulty.
const SustainBalance=Object.freeze([
 {regenAdd:.22,regenRanks:Infinity,regenWounded:1,regenDelay:0,leechBaseScale:1,dashPenalty:0,dashRank:.25,speedAdd:.08,speedRanks:Infinity},
 {regenAdd:.16,regenRanks:4,regenWounded:.80,regenDelay:2.4,leechBaseScale:.70,dashPenalty:.30,dashRank:.18,speedAdd:.05,speedRanks:5},
 {regenAdd:.08,regenRanks:3,regenWounded:.42,regenDelay:5,leechBaseScale:.34,dashPenalty:.65,dashRank:.12,speedAdd:.035,speedRanks:4}
].map(Object.freeze));
// Innate recovery for fragile ranged heroes; not a purchased rank.
// Wanderer-only survivability allowance for the three fragile specialist classes.
function heroInnateRegen(id,tier=level){return id===1?.12:id===2?.10:tier===0&&[6,7,8].includes(id)?.18:0;}
function sustainProfile(tier=level){return SustainBalance[Math.max(0,Math.min(2,tier|0))];}
function effectiveRegen(player=p,tier=level,at=time){const rule=sustainProfile(tier);return Math.max(0,player.regen||0)*(at<(player?.woundUntil||0)?rule.regenWounded:1);}
function runRegenAvailable(player=p){return level===0?player.regen<2.5:(player.runRegenRank||0)<sustainProfile().regenRanks;}
function buyRunRegen(player=p){if(!runRegenAvailable(player))return false;player.runRegenRank=(player.runRegenRank||0)+1;player.regen+=sustainProfile().regenAdd;return true;}
function runSpeedAvailable(player=p){return player.speed<150&&(level===0||(player.runSpeedRank||0)<sustainProfile().speedRanks);}
function buyRunSpeed(player=p){if(!runSpeedAvailable(player))return false;player.runSpeedRank=(player.runSpeedRank||0)+1;player.speed*=1+sustainProfile().speedAdd;return true;}
function runDashCooldown(player=p,tier=level){const rule=sustainProfile(tier);return CursedVows.dash(Math.max(1.2,(player.classDashCD??3)+rule.dashPenalty-(player.shadowStep||0)*rule.dashRank),player);}
function leechRecoveryRate(player=p,tier=level){const bp=DifficultyBalance[tier],rule=sustainProfile(tier);return Math.max(0,(bp.leechBase+Math.min(bp.leechMax,player.leech*bp.leechFactor))*rule.leechBaseScale+(player.classLeechRecovery||0));}

// Also used for the second network hero; no world resets.
function createRunPlayer(){
let h=heroes[hero];
let hp=h[1]+save.health*10;

const rg=hero===2?save.ranger:{};
const legacy=(value,base=0)=>ChapterMastery.legacyBlend(value,base,map);
p={
x:save.pendingSoul&&!chosenChallenge?Number(save.pendingSoul.x)||0:0,y:save.pendingSoul&&!chosenChallenge?Number(save.pendingSoul.y)||0:0,hp:hp+legacy((rg.hp||0)*20),max:hp+legacy((rg.hp||0)*20),
damage:h[2]*(1+save.damage*.05)*legacy(Math.pow(1.12,rg.damage||0),1),
speed:h[3]*(1+save.speed*.03)*legacy(Math.pow(1.08,rg.speed||0),1),
rate:h[4]*legacy(Math.pow(.9,rg.rate||0),1),cool:0,
lv:1,xp:0,need:6,
inv:0,dash:0,burst:0,woundUntil:0,runRegenRank:0,runSpeedRank:0,
dx:1,dy:0,
multi:1,blades:0,bolt:0,
boltCD:0,fire:0,fireCD:0,
regen:legacy((rg.regen||0)*.6)+balanceProfile().regen+heroInnateRegen(hero),armor:Math.min(.55,(hero===0?.10:hero===5?.16:hero===4?.04:0)+legacy((rg.armor||0)*.06)),crit:Math.min(.65,.08+legacy((rg.crit||0)*.07)),rangerRevives:rg.revives||0,rangerReviveUsed:0,rangerDodge:Math.min(.35,(rg.dodge||0)*.05),rangerReflect:Math.min(.3,(rg.reflect||0)*.05),rangerDamageRank:rg.damage||0,rangerRateRank:rg.rate||0,rangerCritRank:rg.crit||0,rangerHpRank:rg.hp||0,rangerRegenRank:rg.regen||0,rangerSpeedRank:rg.speed||0,rangerArmorRank:rg.armor||0,rangerDodgeRank:rg.dodge||0,rangerReflectRank:rg.reflect||0,
magnet:48,leech:hero===3?.12:0,leechBudget:0,
xpBonus:0,projectileSpeed:195,range:hero===0?125:hero===4?104:hero===5?138:hero===8?98:hero===9?108:240,critPower:2,
evoFire:false,evoBolt:false,evoBlades:false,evoMulti:false,
ultimateCharge:0,ultimateReady:false,ultimateState:null,
spear:0,poison:0,ice:0,gust:0,dragon:0,
spearCD:0,poisonCD:0,iceCD:0,gustCD:0,dragonCD:0
};

const initialLocation=LocationGeometry.free(map,p.x,p.y,12);p.x=initialLocation.x;p.y=initialLocation.y;
ChapterMastery.applyLegacyClass(p,map,()=>applyClassRanks(p));
ChapterMastery.apply(p,hero,map);
initializeRegisteredWeapons(p);initializeRunRelic(p);initializeChallenge(p);HeroBuilds.initialize(p);CursedVows.initialize(p);window.ClassTraits?.init(p,hero);
return p;
}

function start(options={}){
resetRunIntroduction();
if(challengeAvailable(chosenChallenge))level=Math.max(1,level);

if(!heroes[hero]||(hero>=4&&!heroUnlocked(hero)))hero=0;
GameEvents.emit("run:beforeStart");
resetBossGifts();resetGuardians();
if(!options.cinematic)soundtrack.start("ambient");
morbiusFight=false;morbiusEncounterDone=!!save.morbiusHero;
if(save.pendingSoul&&!chosenChallenge&&CampaignProgress.valid(Number(save.pendingSoul.map)))map=Number(save.pendingSoul.map);
if(map>=3)morbiusEncounterDone=true;
createRunPlayer();
enemies=[];clearProjectiles();gems=[];clearEffects();poisonPools=[];
time=0;gold=0;kills=0;WeatherState.reset(map);resetRandomEncounter();sideQuestReset();EliteEnemies.reset();
soulCache=save.pendingSoul&&!chosenChallenge?{x:save.pendingSoul.x,y:save.pendingSoul.y,gold:save.pendingSoul.gold}:null;
spawnCD=0;nextBoss=180;resetBossEncounter();bossSpawnCount=0;mobFlankSerial=0;
altar=null;altarRollMinute=0;portal=null;portalMode=false;
$("portalEnter").classList.add("hidden");

release();
state="play";
if(!options.cinematic)GameEvents.emit("run:started",{ownerId:"solo",hero,map,difficulty:level,hp:p.hp,maxHp:p.max,at:0});
$("menu").classList.add("hidden");
if(!options.cinematic)toast(save.pendingSoul?"КАМЕНЬ ДУШИ · ВЕРНИСЬ К МЕСТУ ГИБЕЛИ":CampaignProgress.maps[map]?.name||"Лес проклятых");
refreshHeroUltimateUI();
if(options.cinematic)beginRunIntroduction();
}

function takeDamage(n,source=null){
if(p.inv>0||encounterSafeZone()||window.CampaignCoop?.active&&p.hp<=0)return;
if(p.wardRank>0&&p.wardCD<=0){
 window.DeathReview?.defended("dawnWard",source,n);p.wardCD=22-2*p.wardRank;p.inv=.21;toast("СТРАЖ РАССВЕТА · УДАР ПОГЛОЩЁН");
 GameEvents.emit("player:defended",{ownerId:"solo",hero,kind:"dawnWard"});soundtrack.playSfx("dawnWard",false);GameEvents.emit("weapon:impact",{kind:"dawnWard",x:p.x,y:p.y});particle(p.x,p.y,"#e9d8a0",7);return;
}
if(nightRelicGuard()){window.DeathReview?.defended("silentBell",source,n);return;}
if(hero===2&&p.rangerDodge>0&&Math.random()<p.rangerDodge){window.DeathReview?.defended("dodge",source,n);particle(p.x,p.y,"#a8e8d0",10);toast("УКЛОНЕНИЕ");p.inv=.18;GameEvents.emit("player:defended",{ownerId:"solo",hero,kind:"dodge"});return;}
if(hero===2&&p.rangerReflect>0&&Math.random()<p.rangerReflect){window.DeathReview?.defended("reflect",source,n);const target=nearest();if(target)hit(target,n*.8,"melee",{analyticsKind:"rangerReflect"});particle(p.x,p.y,"#d8e6c2",12);toast("ОТРАЖЕНИЕ");p.inv=.35;GameEvents.emit("player:defended",{ownerId:"solo",hero,kind:"reflect"});return;}

 if(window.gameSettings?.shake!==false){
 screenShake=Math.min(5,1+n*.08);
}

n*=nightEnemyDamageFactor(source)*nightRelicIncomingFactor(source)*GuardianArena.damageFactor(source?.sourceBoss||source);
n*=(p.curseIncoming||1)*encounterModifier("incoming")*(p.ultimateState?.kind==="bastion"&&time<p.ultimateState.ends?.6:1);
n=CursedVows.incoming(HeroBuilds.incoming(n));
const hpBeforeDamage=Math.max(0,p.hp);
if(p.crowdGuard&&enemies.filter(e=>!e.dead&&!e.big&&!ghostPhased(e)&&dist(e,p)<=65).length>=3)n*=1-p.crowdGuard*.03;
const acceptedDamage=n*(1-p.armor);
const traitDamage=window.ClassTraits?.mitigate(p,acceptedDamage,source,time,level,enemies)??acceptedDamage;
p.hp-=traitDamage;
if(p.hp<hpBeforeDamage)p.woundUntil=Math.max(p.woundUntil||0,time+sustainProfile().regenDelay);
p.inv=balanceProfile().inv+(p.classInvTime||0);
const enemy=source?.type!==undefined?source:null;
const sourceType=source?.sourceType??enemy?.type??-1;
const kind=source?.kind||enemy?.attackKind||(enemy?.big?"boss":"contact");
const big=!!(source?.sourceBig??enemy?.big);
const sourceX=source?.sourceX??source?.x??p.x,sourceY=source?.sourceY??source?.y??p.y;
GameEvents.emit("player:hurt",{ownerId:"solo",hero,sourceType,sourceTitle:source?.sourceTitle||enemy?.bossTitle,kind,big,enemy,sourceX,sourceY,x:p.x,y:p.y,damage:traitDamage,traitAbsorbed:acceptedDamage-traitDamage,appliedDamage:Math.max(0,hpBeforeDamage-Math.max(0,p.hp)),hpAfter:Math.max(0,p.hp),maxHp:p.max});
window.DeathReview?.damage({source,kind,hpBefore:hpBeforeDamage,hpAfter:Math.max(0,p.hp),damage:traitDamage,traitAbsorbed:acceptedDamage-traitDamage,appliedDamage:Math.max(0,hpBeforeDamage-Math.max(0,p.hp)),armorAbsorbed:n*p.armor});
if(sourceType>=0)GameEvents.emit("enemy:impact",{type:sourceType,x:sourceX,y:sourceY,tx:p.x,ty:p.y,kind,big});
particle(p.x,p.y,"#bc304b",12);
relicLethalSave();
}

function dash(){
if(window.CampaignCoop?.guestActive()){CampaignCoop.requestDash();return;}
if(state!=="play"||p.dash>0)return;
p.dash=runDashCooldown();
p.inv=.32;
p.burst=.17;
window.ClassTraits?.dash(p,time,enemies);
GameEvents.emit("player:dash",{hero});
particle(p.x,p.y,["#b99b6c","#aa79ca","#7fa97d","#c5689a"][hero]||"#83cce4",12);
}

function updatePlayer(dt){
let dx=mx+(keys.KeyD||keys.ArrowRight?1:0)
-(keys.KeyA||keys.ArrowLeft?1:0);

let dy=my+(keys.KeyS||keys.ArrowDown?1:0)
-(keys.KeyW||keys.ArrowUp?1:0);

let length=Math.hypot(dx,dy);

if(length>.05){
p.dx=dx/length;
p.dy=dy/length;
}

if(length>1){
dx/=length;dy/=length;
}

p.inv-=dt;
p.wardCD=Math.max(0,(p.wardCD||0)-dt);
p.dash=Math.max(0,p.dash-dt);
p.burst-=dt;

if(p.burst>0){
dx=p.dx*4;
dy=p.dy*4;
particle(p.x,p.y,["#b99b6c","#aa79ca","#7fa97d","#c5689a"][hero]||"#75ccc6",1);
}

const webFactor=caveSlowFactor()*nightSlowFactor()*CursedVows.movement();
const oldX=p.x,oldY=p.y;
LocationGeometry.move(map,p,dx*p.speed*dt*webFactor,dy*p.speed*dt*webFactor,12);
GuardianArena.constrain(p,oldX,oldY);
window.CampaignCoop?.constrain(p,oldX,oldY);
boundEncounterArena();
// Каменная арена Морбиуса — физическая граница, а не декорация.
if(morbiusFight){const ax=p.x-morbiusPoint.x,ay=p.y-morbiusPoint.y,ad=Math.hypot(ax,ay)||1,limit=morbiusArenaRadius-28;if(ad>limit){p.x=morbiusPoint.x+ax/ad*limit;p.y=morbiusPoint.y+ay/ad*limit;}}

window.ClassTraits?.tick(p,time,dt,Math.hypot(p.x-oldX,p.y-oldY)>.05||length>.05||p.burst>0);
p.hp=Math.min(p.max,p.hp+effectiveRegen()*dt);
{
 const recovery=leechRecoveryRate();
 p.leechBudget=Math.min(recovery*1.5,(p.leechBudget||0)+recovery*dt);
}


}
