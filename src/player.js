// GRIMBORN | player
function start(){
GameEvents.emit("run:beforeStart");
resetBossGifts();
soundtrack.start("ambient");
morbiusFight=false;morbiusEncounterDone=!!save.morbiusHero;
if(save.pendingSoul)map=Number(save.pendingSoul.map)||0;
let h=heroes[hero];
let hp=h[1]+save.health*10;

const rg=hero===2?save.ranger:{};
p={
x:save.pendingSoul?Number(save.pendingSoul.x)||0:0,y:save.pendingSoul?Number(save.pendingSoul.y)||0:0,hp:hp+(rg.hp||0)*20,max:hp+(rg.hp||0)*20,
damage:h[2]*(1+save.damage*.05)*Math.pow(1.12,rg.damage||0),
speed:h[3]*(1+save.speed*.03)*Math.pow(1.08,rg.speed||0),
rate:h[4]*Math.pow(.9,rg.rate||0),cool:0,
lv:1,xp:0,need:6,
inv:0,dash:0,burst:0,
dx:1,dy:0,
multi:1,blades:0,bolt:0,
boltCD:0,fire:0,fireCD:0,
regen:(rg.regen||0)*.6+balanceProfile().regen,armor:Math.min(.55,(hero===0?.10:0)+(rg.armor||0)*.06),crit:Math.min(.65,.08+(rg.crit||0)*.07),rangerRevives:rg.revives||0,rangerReviveUsed:0,rangerDodge:Math.min(.35,(rg.dodge||0)*.05),rangerReflect:Math.min(.3,(rg.reflect||0)*.05),rangerDamageRank:rg.damage||0,rangerRateRank:rg.rate||0,rangerCritRank:rg.crit||0,rangerHpRank:rg.hp||0,rangerRegenRank:rg.regen||0,rangerSpeedRank:rg.speed||0,rangerArmorRank:rg.armor||0,rangerDodgeRank:rg.dodge||0,rangerReflectRank:rg.reflect||0,
magnet:48,leech:hero===3?.12:0,leechBudget:0,
xpBonus:0,projectileSpeed:195,range:hero===0?125:240,critPower:2,
evoFire:false,evoBolt:false,evoBlades:false,evoMulti:false,
ultimateCharge:0,ultimateReady:false,
spear:0,poison:0,ice:0,gust:0,dragon:0,
spearCD:0,poisonCD:0,iceCD:0,gustCD:0,dragonCD:0
};

applyClassRanks(p);
initializeRegisteredWeapons(p);
enemies=[];clearProjectiles();gems=[];clearEffects();poisonPools=[];
time=0;gold=0;kills=0;resetRandomEncounter();
soulCache=save.pendingSoul?{x:save.pendingSoul.x,y:save.pendingSoul.y,gold:save.pendingSoul.gold}:null;
spawnCD=0;nextBoss=180;resetBossEncounter();bossSpawnCount=0;mobFlankSerial=0;
altar=null;altarRollMinute=0;portal=null;portalMode=false;
$("portalEnter").classList.add("hidden");

release();
state="play";
$("menu").classList.add("hidden");
toast(save.pendingSoul?"КАМЕНЬ ДУШИ · ВЕРНИСЬ К МЕСТУ ГИБЕЛИ":["Лес проклятых","Забытые руины","Пепельные пустоши"][map]||"Лес проклятых");
$("ultimate").classList.toggle("hidden",!save.morbius);
}

function takeDamage(n,source=null){
if(p.inv>0||encounterSafeZone())return;
if(p.wardRank>0&&p.wardCD<=0){
 p.wardCD=22-2*p.wardRank;p.inv=.21;toast("СТРАЖ РАССВЕТА · УДАР ПОГЛОЩЁН");
 soundtrack.playSfx("dawnWard",false);GameEvents.emit("weapon:impact",{kind:"dawnWard",x:p.x,y:p.y});particle(p.x,p.y,"#e9d8a0",7);return;
}
if(hero===2&&p.rangerDodge>0&&Math.random()<p.rangerDodge){particle(p.x,p.y,"#a8e8d0",10);toast("УКЛОНЕНИЕ");p.inv=.18;return;}
if(hero===2&&p.rangerReflect>0&&Math.random()<p.rangerReflect){const target=nearest();if(target)hit(target,n*.8,"melee");particle(p.x,p.y,"#d8e6c2",12);toast("ОТРАЖЕНИЕ");p.inv=.35;return;}

 if(window.gameSettings?.shake!==false){
 screenShake=Math.min(5,1+n*.08);
}

n*=(p.curseIncoming||1)*encounterModifier("incoming");
p.hp-=n*(1-p.armor);
p.inv=balanceProfile().inv+(p.classInvTime||0);
const enemy=source?.type!==undefined?source:null;
const sourceType=source?.sourceType??enemy?.type??-1;
const kind=source?.kind||enemy?.attackKind||(enemy?.big?"boss":"contact");
const big=!!(source?.sourceBig??enemy?.big);
const sourceX=source?.sourceX??source?.x??p.x,sourceY=source?.sourceY??source?.y??p.y;
GameEvents.emit("player:hurt",{hero,sourceType,kind,big,enemy,sourceX,sourceY,x:p.x,y:p.y,damage:n*(1-p.armor)});
if(sourceType>=0)GameEvents.emit("enemy:impact",{type:sourceType,x:sourceX,y:sourceY,tx:p.x,ty:p.y,kind,big});
particle(p.x,p.y,"#bc304b",12);
}

function ultimate(){
 if(state!=="play"||!save.morbius||!p.ultimateReady)return;
 let count=0;for(const e of enemies){if(e.dead||ghostPhased(e)||dist(e,p)>235)continue;hit(e,p.damage*3.2,"morbius");if(!e.dead)e.frozen=Math.max(e.frozen||0,2.4);count++;}
 GameEvents.emit("player:ultimate",{hero});
 p.ultimateReady=false;p.ultimateCharge=0;particle(p.x,p.y,"#d69cff",55);toast("МОРБИУС · ВОЛНА ПОРАЖАЕТ "+count+" ВРАГОВ");
}
function dash(){
if(state!=="play"||p.dash>0)return;
p.dash=Math.max(1.2,(p.classDashCD??3)-(p.shadowStep||0)*.25);
p.inv=.32;
p.burst=.17;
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

p.x+=dx*p.speed*dt;
p.y+=dy*p.speed*dt;
boundEncounterArena();
// Каменная арена Морбиуса — физическая граница, а не декорация.
if(morbiusFight){const ax=p.x-morbiusPoint.x,ay=p.y-morbiusPoint.y,ad=Math.hypot(ax,ay)||1,limit=morbiusArenaRadius-28;if(ad>limit){p.x=morbiusPoint.x+ax/ad*limit;p.y=morbiusPoint.y+ay/ad*limit;}}

p.hp=Math.min(p.max,p.hp+p.regen*dt);
{
 const bp=balanceProfile();
 const recovery=bp.leechBase+Math.min(bp.leechMax,p.leech*bp.leechFactor)+(p.classLeechRecovery||0);
 p.leechBudget=Math.min(recovery*1.5,(p.leechBudget||0)+recovery*dt);
}


}
