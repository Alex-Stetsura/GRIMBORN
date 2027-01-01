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
function effectiveRegen(player=p,tier=level,at=time){const rule=sustainProfile(tier);return Math.max(0,player.regen||0)*(at<(player?.woundUntil||0)?rule.regenWounded:1)*(player===p&&typeof VillageCenser!=="undefined"&&VillageCenser.exposed(player)?VillageCenser.R.regen:1);}
function runRegenAvailable(player=p){return level===0?player.regen<2.5:(player.runRegenRank||0)<sustainProfile().regenRanks;}
function buyRunRegen(player=p){if(!runRegenAvailable(player))return false;player.runRegenRank=(player.runRegenRank||0)+1;player.regen+=sustainProfile().regenAdd;return true;}
function runSpeedAvailable(player=p){return player.speed<150&&(level===0||(player.runSpeedRank||0)<sustainProfile().speedRanks);}
function buyRunSpeed(player=p){if(!runSpeedAvailable(player))return false;player.runSpeedRank=(player.runSpeedRank||0)+1;player.speed*=1+sustainProfile().speedAdd;return true;}
function runDashCooldown(player=p,tier=level){const rule=sustainProfile(tier);return CursedVows.dash(Math.max(1.2,(player.classDashCD??3)+rule.dashPenalty-(player.shadowStep||0)*rule.dashRank),player);}
function leechRecoveryRate(player=p,tier=level){const bp=DifficultyBalance[tier],rule=sustainProfile(tier);return Math.max(0,(bp.leechBase+Math.min(bp.leechMax,player.leech*bp.leechFactor))*rule.leechBaseScale+(player.classLeechRecovery||0));}

function readyToStartHero(){
 const id=!heroes[hero]||(hero>=4&&!heroUnlocked(hero))?0:hero;
 if(window.HeroMotion?.readyHero?.(id)===true)return true;
 // Defensive gate for any entry point, including a future restored selection.
 // Do not start a partial run or render an inherited fallback body.
 selectHero(id);return false;
}
function readyToStartRegion(){
 if(CampaignMapLoad.active())return false;
 if(CampaignMapLoad.ready(map))return true;
 // Defensive entry guard, including direct/retry restored selections.
 // No run mode, time, rewards or player state have been initialized yet.
 main();CampaignMapLoad.choose(map);return false;
}
function readyToStartRun(){return readyToStartRegion()&&readyToStartHero();}
function start(options={}){
if(!readyToStartRun())return false;
resetRunIntroduction();
Expedition.prepare(!!options.expedition);
if(challengeAvailable(chosenChallenge))level=Math.max(1,level);

if(!heroes[hero]||(hero>=4&&!heroUnlocked(hero)))hero=0;
GameEvents.emit("run:beforeStart");
resetBossGifts();resetGuardians();
if(!options.cinematic)soundtrack.start("ambient");
morbiusFight=false;morbiusEncounterDone=!!save.morbiusHero;

if(map>=3||Expedition.active())morbiusEncounterDone=true;
let h=heroes[hero];
const equal=GuardianEcho.equalSelected(),general=(key)=>equal?GuardianEcho.LOAN_GLOBAL:save[key];
let hp=h[1]+general("health")*10;

const rg=hero===2?(equal?GuardianEcho.rangerLoan:save.ranger):{};
const legacy=(value,base=0)=>ChapterMastery.legacyBlend(value,base,map);
p={
x:0,y:0,hp:hp+legacy((rg.hp||0)*20),max:hp+legacy((rg.hp||0)*20),
damage:h[2]*(1+general("damage")*.05)*legacy(PermanentCombat.factor(12,rg.damage||0),1),
speed:h[3]*legacy(PermanentSpeed.multiplier(general("speed"),equal?(hero===2||Object.values(permanentClassDefinitions).some(d=>d.hero===hero&&Object.values(d.branches).some(b=>b.nodes.some(n=>n[0]==="speed")))?GuardianEcho.classRank(8):0):PermanentSpeed.rankFor(hero)),PermanentSpeed.multiplier(general("speed"),0)),
rate:h[4]*legacy(PermanentCombat.factor(10,rg.rate||0,true),1),cool:0,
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
ChapterMastery.applyLegacyClass(p,map,()=>applyClassRanks(p,equal?GuardianEcho.classRank:null));
ChapterMastery.apply(p,hero,map,equal?GuardianEcho.landLoan(map):null);
initializeRegisteredWeapons(p);initializeRunRelic(p,equal);initializeChallenge(p);HeroBuilds.initialize(p);CursedVows.initialize(p);window.ClassTraits?.init(p,hero);Archanit.init(p,hero);
enemies=[];clearProjectiles();gems=[];clearEffects();poisonPools=[];
time=0;gold=0;kills=0;WeatherState.reset(map);resetRandomEncounter();sideQuestReset();RouteChoices.reset();EliteEnemies.reset();
if(Expedition.active()){sideQuest=sideSecret=null;encounterPlan=null;challengeDiscovery=null;}
if(GuardianEcho.active()){encounterPlan=null;morbiusEncounterDone=true;}
soulCache=!chosenChallenge&&!Expedition.active()?Economy.cacheFor(map):null;
spawnCD=0;nextBoss=180;resetBossEncounter();bossSpawnCount=0;mobFlankSerial=0;
altar=null;altarRollMinute=0;portal=null;portalMode=false;
$("portalEnter").classList.add("hidden");

release();
state="play";
if(!options.cinematic)GameEvents.emit("run:started",{ownerId:"solo",hero,map,difficulty:level,hp:p.hp,maxHp:p.max,at:0});
$("menu").classList.add("hidden");
if(!options.cinematic)toast(soulCache?"КАМЕНЬ ДУШИ · ВЕРНИСЬ К МЕСТУ ГИБЕЛИ":CampaignProgress.maps[map]?.name||"Лес проклятых");
refreshHeroUltimateUI();
if(options.cinematic)beginRunIntroduction();
}

function takeDamage(n,source=null){
if(p.hp<=0||p.inv>0||encounterSafeZone())return;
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
n=CursedVows.incoming(HeroBuilds.incoming(n,source));
const hpBeforeDamage=Math.max(0,p.hp);
if(p.crowdGuard&&enemies.filter(e=>!e.dead&&!e.big&&!ghostPhased(e)&&dist(e,p)<=65).length>=3)n*=1-p.crowdGuard*.03;
const acceptedDamage=n*(1-p.armor);
const traitDamage=Archanit.mitigate(p,window.ClassTraits?.mitigate(p,acceptedDamage,source,time,level,enemies)??acceptedDamage);
p.hp-=traitDamage;
if(p.hp<hpBeforeDamage)p.woundUntil=Math.max(p.woundUntil||0,time+sustainProfile().regenDelay);
p.inv=balanceProfile().inv+(p.classInvTime||0);
const enemy=source?.type!==undefined?source:null;
const sourceType=source?.sourceType??enemy?.type??-1;
const kind=source?.kind||enemy?.attackKind||(enemy?.big?"boss":"contact");
const big=!!(source?.sourceBig??enemy?.big);
const sourceX=source?.sourceX??source?.x??p.x,sourceY=source?.sourceY??source?.y??p.y;
GameEvents.emit("player:hurt",{ownerId:"solo",hero,sourceType,sourceTitle:source?.sourceTitle||enemy?.bossTitle,kind,big,enemy,sourceX,sourceY,x:p.x,y:p.y,damage:traitDamage,appliedDamage:Math.max(0,hpBeforeDamage-Math.max(0,p.hp)),hpAfter:Math.max(0,p.hp),maxHp:p.max});
window.DeathReview?.damage({source,kind,hpBefore:hpBeforeDamage,hpAfter:Math.max(0,p.hp),damage:traitDamage,traitAbsorbed:acceptedDamage-traitDamage,appliedDamage:Math.max(0,hpBeforeDamage-Math.max(0,p.hp)),armorAbsorbed:n*p.armor});
if(sourceType>=0)GameEvents.emit("enemy:impact",{type:sourceType,x:sourceX,y:sourceY,tx:p.x,ty:p.y,kind,big});
particle(p.x,p.y,"#bc304b",12);
relicLethalSave();
}

function dash(){
if(state!=="play")return;
if(hero===7&&Malkar.echo()){Malkar.recall();return;}
if(p.dash>0)return;
if(hero===7)Malkar.anchor();
p.sealRush=time+1.5;
p.dash=runDashCooldown();
p.inv=.32+.035*(p.veilRank||0);
p.burst=hero===7?.21:.17;
window.ClassTraits?.dash(p,time,enemies);Archanit.dash(p);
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
// Integrate the exact remaining burst before finishing the frame with
// ordinary movement. Previously the last partial burst frame was dropped,
// reducing the dash distance on slow phones.
const burstDt=Math.min(dt,Math.max(0,p.burst||0)),walkDt=dt-burstDt;
p.burst=Math.max(0,(p.burst||0)-burstDt);
const webFactor=caveSlowFactor()*nightSlowFactor()*CursedVows.movement();
const traitOldX=p.x,traitOldY=p.y;
function moveSlice(sx,sy,duration,burst=false){
 if(duration<=0)return;
 const oldX=p.x,oldY=p.y;
 const regionalFactor=burst?1:RegionalGuardianPhases.movement();
 LocationGeometry.move(map,p,sx*p.speed*duration*webFactor*regionalFactor,sy*p.speed*duration*webFactor*regionalFactor,12);
 GuardianArena.constrain(p,oldX,oldY);
 if(burst){GuardianBattleShifts.dashCross(oldX,oldY);if(typeof RecurringDistinctTurns!=="undefined")RecurringDistinctTurns.dashCross(oldX,oldY,p.x,p.y);}
 boundEncounterArena();
 // Каменная арена Морбиуса — физическая граница, а не декорация.
 if(morbiusFight){const ax=p.x-morbiusPoint.x,ay=p.y-morbiusPoint.y,ad=Math.hypot(ax,ay)||1,limit=morbiusArenaRadius-28;if(ad>limit){p.x=morbiusPoint.x+ax/ad*limit;p.y=morbiusPoint.y+ay/ad*limit;}}
}
if(burstDt>0){
 particle(p.x,p.y,["#b99b6c","#aa79ca","#7fa97d","#c5689a"][hero]||"#75ccc6",1);
 moveSlice(p.dx*4,p.dy*4,burstDt,true);
}
moveSlice(dx,dy,walkDt);

window.ClassTraits?.tick(p,time,dt,Math.hypot(p.x-traitOldX,p.y-traitOldY)>.05||length>.05||burstDt>0);
p.hp=Math.min(p.max,p.hp+effectiveRegen()*dt*nightCenserFieldFactor());
{
 const recovery=leechRecoveryRate();
 p.leechBudget=Math.min(recovery*1.5,(p.leechBudget||0)+recovery*dt);
}


}

// Malkar occupies the original save slot 7. All temporary effects belong to p.
const Malkar=(()=>{
 const gold="#ffcf72",ice="#7cffed";
 // Render-only metadata: neither echo world state nor saved/run mechanics
 // acquire animation timestamps. Weak keys expire with the real objects.
 const echoArt=new WeakMap(),echoThreads=new WeakMap(),primaryArt=new WeakMap(),primaryThreads=new WeakMap(),opaqueEchoSprites=new WeakMap();
 function opaqueCopy(sprite){
  if(window.HeroMotion?.has?.(7))return sprite;
  if(opaqueEchoSprites.has(sprite))return opaqueEchoSprites.get(sprite);
  const src=sprite.getContext?.("2d"),im=src?.getImageData?.(0,0,sprite.width,sprite.height);
  if(!im?.data)return sprite;
  const cv=document.createElement("canvas");cv.width=sprite.width;cv.height=sprite.height;const g=cv.getContext("2d");
  if(!g?.putImageData)return sprite;
  for(let i=3;i<im.data.length;i+=4)if(im.data[i]>=224)im.data[i]=255;
  g.putImageData(im,0,0);opaqueEchoSprites.set(sprite,cv);return cv;
 }
 const facing=(dx,dy)=>Math.abs(dx)>=Math.abs(dy)?(dx>=0?1:3):(dy>=0?0:2);
 const hand=(dir,progress,dashing=false)=>window.HeroMotion?.castHand?.(7,dir,progress,dashing)||[{x:-10,y:-18},{x:10,y:-19},{x:-11,y:-20},{x:-11,y:-19}][dir&3];
 function fx(a,b,color,r=0,life=.35){
  const list=p.sealFx??=[]; if(list.length>=60)list.shift();
  list.push({x:a.x,y:a.y,tx:b.x,ty:b.y,color,r,time,life});
 }
 // The viewport is projected at Y scale .72; don't invent a circular phone
 // radius. Only the visible body (small edge allowance) may supply a target.
 function visibleEnemy(e){return visibleCombatBody(e);}
 function visibleAnchor(a){const dx=a.x-p.x,screenY=(a.y-p.y)*.72;return Math.abs(dx)<W/2+12&&screenY>-H/2-4&&screenY<H/2+24;}
 function target(a,used=[],range=p.range){return autoTarget(a,used,range,true,visibleEnemy);}
 function echo(){return hero===7&&p.echo?.end>time?p.echo:null;}
 function anchor(){p.echo={x:p.x,y:p.y,end:time+1.65};echoArt.set(p.echo,{dir:facing(p.dx||0,p.dy||0),at:-Infinity});fx(p,p,ice,19);}
 function recall(){
  const o=echo();if(!o||p.burst>.01)return;
  if(LocationGeometry.firstBlock(map,p.x,p.y,o.x-p.x,o.y-p.y,12)||LocationGeometry.blocked(map,o.x,o.y,12)){toast("ПУТЬ ЗАКРЫТ");return;}
  const a={x:p.x,y:p.y};p.x=o.x;p.y=o.y;GuardianArena.constrain(p,a.x,a.y);boundEncounterArena();
  if(dist(p,o)>.1||(morbiusFight&&dist(p,morbiusPoint)>morbiusArenaRadius-28)){
   p.x=a.x;p.y=a.y;toast("ЗА ГРАНИЦЕЙ АРЕНЫ");return;
  }
  p.echo=null;p.burst=0;p.inv=Math.max(.32,p.inv);
  for(const e of enemies.slice())if(!e.dead&&ultimateSegmentHit(a.x,a.y,o.x,o.y,e,14)&&!LocationGeometry.firstBlock(map,e.x,e.y,o.x-e.x,o.y-e.y,0))hit(e,p.damage*1.65,"ashasArc");
  fx(a,o,gold);fx(o,o,ice,25);particle(o.x,o.y,ice,12);soundtrack.playSfx("ashasArc");
 }
 // The primary bind is instantaneous, just like the secondary copy. Its
 // accepted hand pose/visual origin are presentation only, not a hitbox.
 function primaryPose(){
  const q=primaryArt.get(p),age=q?time-q.at:Infinity;
  return hero===7&&age>=0&&age<.30&&AnimationState.attackProgress>=0&&AnimationState.direction===q.dir?{...q,age}:null;
 }
 function bind(a,e,power,third,color,mainDir=null){
  if(!e||LocationGeometry.firstBlock(map,a.x,a.y,e.x-a.x,e.y-a.y,0))return;
  const z={x:e.x,y:e.y},span=weaponRadius(41+Math.min(23,Math.max(0,p.projectileSpeed-195)*.1)),near=ultimateTargets(z,span).filter(v=>v!==e&&visibleEnemy(v)&&!LocationGeometry.firstBlock(map,z.x,z.y,v.x-z.x,v.y-z.y,0));
  fx(a,z,color,0,.24);
  // Only an actually accepted secondary bind animates the fixed echo.
  if(a===p.echo){const dir=facing(z.x-a.x,z.y-a.y);echoArt.set(a,{dir,at:time});echoThreads.set(p.sealFx.at(-1),dir);}
  else if(a===p&&mainDir!==null){
   const q={dir:mainDir,at:time,dashing:!!(p.burst>0&&AnimationState.dashVisual?.active)};
   primaryArt.set(p,q);primaryThreads.set(p.sealFx.at(-1),q);
  }
  if(third){
   fx(z,z,gold,span,.34);p.sealFx.at(-1).knot=true;
   for(const v of near.slice(0,6)){fx(v,z,gold,0,.24);hit(v,power*.76,"ashasArc");}
  }
  hit(e,power*(third?1.67:.83),"ashasArc");
 }
 function weave(e,base){
  const third=(p.threadCount=(p.threadCount||0)+1)%3===0;
  const count=Math.max(1,p.multi||1),power=base*(p.evoMulti?1.35:1)*(1+.12*(count-1));
  castCue("ashasArc",e,true,{baseKind:"ashasArc",angle:aimAngle(e),evolution:!!p.evoMulti});
  const links=ultimateTargets(p,p.range).filter(v=>v!==e&&visibleEnemy(v)&&!LocationGeometry.firstBlock(map,p.x,p.y,v.x-p.x,v.y-p.y,0)).slice(0,count-1+(p.evoMulti?1:0));
  const o=echo(),second=o&&visibleAnchor(o)?target(o,[],p.range*.90):null;
  const dir=facing(e.x-p.x,e.y-p.y);
  bind(p,e,power,third,gold,dir);
  for(const v of links)if(!v.dead)bind(p,v,base*.56,false,gold,dir);
  if(second&&!second.dead)bind(o,second,power*.60,third,ice);
 }
 function host(u,def){
  const centre=u.centre??={x:p.x,y:p.y};
  const angle=u.serial*Math.PI/12;
  u.shades=Array.from({length:6},(_,i)=>{
   const a=angle+i*Math.PI/3,dx=def.radius*Math.cos(a),dy=def.radius*Math.sin(a);
   const wall=LocationGeometry.firstBlock(map,centre.x,centre.y,dx,dy,1),t=wall?Math.max(0,wall.t-.01):1;
   return {x:centre.x+dx*t,y:centre.y+dy*t};
  });
  const targets=ultimateTargets(centre,def.radius),seen=new Set();
  for(let i=0;i<3;i++){
   const a=u.shades[i],b=u.shades[i+3];fx(a,b,i===1?ice:gold,0,.52);
   for(const e of targets)if(!seen.has(e)&&ultimateSegmentHit(a.x,a.y,b.x,b.y,e,21)&&!LocationGeometry.firstBlock(map,centre.x,centre.y,e.x-centre.x,e.y-centre.y,0)){
    seen.add(e);ultimateDamage(e,u.damage*1.6,"ashasArc",u.owner);
   }
  }
  ultimateCue(u,"pulse",centre.x,centre.y);u.serial++;u.next+=def.interval;
 }
 // The fixed copy is a real solid body, not another ghost on the dash
 // trail. World rendering may defer just this body until after that trail.
 function copyBody(o){
  const meta=echoArt.get(o),elapsed=meta?time-meta.at:Infinity,dir=meta?.dir??0,stage=elapsed<.12?2:elapsed<.24?3:-1;
  c.save();c.globalAlpha=1;c.imageSmoothingEnabled=artDensity>1;
  c.drawImage(opaqueCopy(GraphicsPacks.heroSprite(7,dir,0,stage)),X(o.x)-18,Y(o.y)-34,36,36);c.restore();
  c.globalAlpha=1;weaponEllipse(X(o.x),Y(o.y),14,6,ice,1.3);
 }
 function drawEchoOverlay(){
  const o=state==="over"?null:echo();if(!o)return;
  c.save();copyBody(o);c.globalAlpha=.94;weaponEllipse(X(o.x),Y(o.y),16,8,gold,1);c.restore();
 }
 function draw(deferEcho=false){
  const o=state==="over"?null:echo(),shades=p.ultimateState?.shades;
  if(!o&&!shades&&!p.sealFx?.length)return;
  c.save();
  function line(a,b,col,w,origin=null){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(X(a.x)+(origin?.x||0),Y(a.y)+(origin?.y??-8));c.lineTo(X(b.x),Y(b.y)-8);c.stroke();}
  function shade(a){
   c.globalAlpha=.68;c.drawImage(GraphicsPacks.heroSprite(7,0,Math.floor(time*6)%6,1),X(a.x)-18,Y(a.y)-34,36,36);
   weaponEllipse(X(a.x),Y(a.y),14,6,ice,1.3);
  }
  if(o){if(!deferEcho)copyBody(o);c.globalAlpha=1;line(o,p,gold,1);c.globalAlpha=.94;if(!deferEcho)weaponEllipse(X(o.x),Y(o.y),16,8,gold,1);}
  if(shades)for(const a of shades)shade(a);
  if(p.sealFx)p.sealFx=p.sealFx.filter(a=>{
   const t=(time-a.time)/a.life;if(t>=1)return false;
   c.globalAlpha=1-t;
   if(a.knot){
    const x=X(a.x),y=Y(a.y)-8,r=a.r*(1-t);
    c.strokeStyle=gold;c.lineWidth=1.6;c.beginPath();
    for(let i=0;i<=6;i++){const angle=i*Math.PI/3+t*1.3;c.lineTo(x+r*Math.cos(angle),y+r*.72*Math.sin(angle));}
    c.stroke();weaponEllipse(x,y,r*.8,r*.57,ice,1);
   }else if(a.r)weaponEllipse(X(a.x),Y(a.y),a.r*(.35+.65*t),a.r*(.35+.65*t)*.72,a.color,2);
   else {const b={x:a.tx,y:a.ty},dir=echoThreads.get(a),main=primaryThreads.get(a),
    origin=dir!==undefined?hand(dir,t):main?hand(main.dir,t,main.dashing):null;line(a,b,a.color,4*(1-t),origin);line(a,b,"#fff9d9",1,origin);
    if(origin&&t<.62){c.save();c.fillStyle="#ffdc8c";c.globalAlpha*=1-t/.62;c.beginPath();c.arc(X(a.x)+origin.x,Y(a.y)+origin.y,1.8-1.1*t,0,Math.PI*2);c.fill();c.restore();}
   }
   return true;
  });c.restore();
 }
 return {anchor,recall,echo,weave,host,fx,draw,drawEchoOverlay,target,visibleEnemy,primaryPose};
})();

/* Арахнид / ID8. Run-only mutation progression, authoritative single-owner events.
   No permanent stat or save mutations, no custom damage path, no new audio. */
(()=>{
"use strict";
const ID=8,FORMS=Object.freeze(["Заражённый человек","Мутант","Полупаук","Панцирный паук"]);
const RULES=Object.freeze({timeGoals:[0,90,270,600],poisonTargets:24,poisonStacks:3,poisonInterval:.85,poisonLife:3.1,
 cocoonEvery:7,cocoons:4,cocoonLife:14,hatchDelay:3.5,minions:2,minionLife:12,trailMax:8,trailLife:3.2,trailRadius:23,trailInterval:.52,
 pounceRadius:70,pounceCooldown:9,healCooldown:14,bossWebVenom:.12,bossWebDuration:3.1});
function solo(a){return !!a?.archanit&&(!a.ownerId||a.ownerId==="solo")&&!window.CampaignCoop?.active;}
function init(a,id){if(id!==ID)return; a.archanit={stage:0,kills:0,cocoonCharge:0,poison:new Map(),cocoons:[],minions:[],trail:[],victims:new WeakSet(),nextTrail:0,lastX:a.x,lastY:a.y,lastDuel:false,nextHeal:0,nextPounce:0,pounce:null,flash:null,aux:0};}
function stage(a){return solo(a)?a.archanit.stage:0;}
function size(a){return [36,41,48,57][stage(a)];}
function rate(a){return solo(a)&&stage(a)>=1?.92:1;}
function allowWeb(a){return !solo(a)||stage(a)>=2;}
function scale(){return [1,.75,.50][level]??.5;}
function ready(a){return state==="play"&&hero===ID&&solo(a)&&a.hp>0;}
function blocker(x,y,e){return !!LocationGeometry.firstBlock(map,x,y,e.x-x,e.y-y,0);}
function eligible(e){return e&&!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead);}
function ordinary(e){return e&&!e.royalRetainer&&!e.big&&!e.trialJudge&&!e.storyConsequence&&!e.morbiusBoss&&!e.miniBoss&&!e.finalGuardian;}
function mutation(a,s){
 while(s.stage<3&&time>=RULES.timeGoals[s.stage+1]){
  s.stage++;s.flash={kind:"mutation",x:a.x,y:a.y,at:time};toast("МУТАЦИЯ "+(s.stage+1)+" · "+FORMS[s.stage]);
 }
}
function damage(a,e,amount,kind){if(!ready(a)||!eligible(e)||!Number.isFinite(amount)||amount<=0)return;const s=a.archanit;s.aux++;try{hit(e,amount,"leinadClaw",{ownerId:"solo",analyticsKind:kind});}finally{s.aux--;}}
// A close, unobstructed boss is a natural priority for the fourth form.
 // This never increases reach, nor changes targeting of other weapons/classes.
function clawTarget(a){
 if(!ready(a))return null;
 const reach=basicAttackReach(a,8);let best=null,boss=null,bestDist=reach*reach,bossDist=bestDist;
 for(const e of enemies){
  if(!eligible(e)||a===p&&!visibleSoloAim(e))continue;
  const dx=e.x-a.x,dy=e.y-a.y,d=dx*dx+dy*dy;
  if(d>reach*reach||blocker(a.x,a.y,e))continue;
  if(d<bestDist){best=e;bestDist=d;}
  if(stage(a)===3&&e.big&&!e.trialJudge&&!e.storyConsequence&&!e.morbiusBoss&&d<bossDist){boss=e;bossDist=d;}
 }
 return boss||best;
}
function webTarget(a,origin,radius){
 if(!ready(a)||stage(a)!==3)return null;
 let best=null,n=radius;
 for(const [e,v] of a.archanit.poison){
  if(!eligible(e)||!e.big||e.trialJudge||e.storyConsequence||e.morbiusBoss||v.expires<=time||!enemies.includes(e)||a===p&&!visibleSoloAim(e))continue;
  const d=dist(origin,e);if(d<n&&!blocker(origin.x,origin.y,e)){best=e;n=d;}
 }
 return best;
}
function accepted(ev){
 if(!ready(p)||ev?.ownerId!=="solo"||ev.hero!==ID||ev.ultimate||ev.appliedDamage<=0||ev.lethal||!eligible(ev.enemy))return;
 const s=p.archanit;if(s.aux)return;
 const e=ev.enemy,old=s.poison.get(e);
 if(ev.baseKind==="leinadWeb"){
  // A real web impact carries already-applied claw venom into the boss.
  // No ranged first mark, extra shot, extra tick, boss slow or stack overflow.
  if(s.stage===3&&e.big&&!e.trialJudge&&!e.storyConsequence&&!e.morbiusBoss&&old&&old.expires>time){
   old.expires=time+RULES.poisonLife;old.webbedUntil=time+RULES.bossWebDuration;
  }
  return;
 }
 if(ev.baseKind!=="leinadClaw"||!old&&s.poison.size>=RULES.poisonTargets)return;
 // Reapplication renews duration, but never refreshes tick timer or adds an immediate duplicate hit.
 s.poison.set(e,{stacks:Math.min(RULES.poisonStacks,(old?.stacks||0)+1),next:old?.next??time+RULES.poisonInterval,expires:time+RULES.poisonLife,webbedUntil:old?.webbedUntil||0});
}
function killed(e){
 if(!ready(p)||e?.killOwnerId!=="solo"||!e.dead||!ordinary(e))return;
 const s=p.archanit;if(s.victims.has(e))return;s.victims.add(e);s.poison.delete(e);s.kills++;mutation(p,s);
 // A minion/poison/pounce kill is rewarded once by the native hit() but cannot
 // reproduce an army, and neither duel nor scripted NPC deaths seed cocoons.
 if(s.stage<1||s.aux||morbiusFight)return;
 s.cocoonCharge++;
 if(s.cocoonCharge<RULES.cocoonEvery)return;s.cocoonCharge=0;
 if(s.cocoons.length>=RULES.cocoons||LocationGeometry.blocked(map,e.x,e.y,3))return;
 s.cocoons.push({x:e.x,y:e.y,born:time,expires:time+RULES.cocoonLife});
}
function dash(a){
 if(!ready(a)||stage(a)!==3)return;
 const s=a.archanit;if(s.pounce||time<s.nextPounce)return;
 s.pounce={x:a.x,y:a.y,born:time};s.nextPounce=time+RULES.pounceCooldown;
}
function land(a,s){
 const v=s.pounce;if(!v||a.burst>0)return;s.pounce=null;
 if(Math.hypot(a.x-v.x,a.y-v.y)<10)return;
 s.flash={kind:"pounce",x:a.x,y:a.y,at:time};
 const targets=enemies.filter(e=>eligible(e)&&dist(a,e)<=RULES.pounceRadius&&!blocker(a.x,a.y,e)).sort((a1,b1)=>dist(a,a1)-dist(a,b1)).slice(0,7);
 for(const e of targets)damage(a,e,a.damage*(e.big?.38:.70)*scale(),"archanitPounce");
}
function update(dt){
 if(!ready(p))return;const a=p,s=a.archanit;mutation(a,s);
 // Prevent a previously spawned minion, trail or cocoon entering an isolated duel.
 if(morbiusFight!==s.lastDuel){s.cocoons.length=s.minions.length=s.trail.length=0;s.poison.clear();s.pounce=null;s.lastDuel=morbiusFight;}
 for(const [e,v] of s.poison){
  if(e.dead||v.expires<=time||dist(a,e)>240){s.poison.delete(e);continue;}
  if(time>=v.next){if(!enemies.includes(e)){s.poison.delete(e);continue;}v.next=time+RULES.poisonInterval;if(eligible(e))damage(a,e,a.damage*v.stacks*(e.big?(s.stage===3&&v.webbedUntil>time?RULES.bossWebVenom:.065):.105)*scale(),"archanitVenom");}
 }
 if(!ready(a))return;
 if(s.stage>=2&&!morbiusFight&&time>=s.nextTrail&&Math.hypot(a.x-s.lastX,a.y-s.lastY)>19){
  s.nextTrail=time+RULES.trailInterval;s.lastX=a.x;s.lastY=a.y;
  if(s.trail.length>=RULES.trailMax)s.trail.shift();s.trail.push({x:a.x,y:a.y,born:time,expires:time+RULES.trailLife,next:time});
 }
 for(const v of s.trail){
  if(v.expires<=time||time<v.next)continue;v.next=time+.32;
  for(const e of enemies)if(ordinary(e)&&eligible(e)&&dist(v,e)<=RULES.trailRadius&&!blocker(v.x,v.y,e))e.webSlowUntil=Math.max(e.webSlowUntil||0,time+.50);
 }
 s.trail=s.trail.filter(v=>v.expires>time&&dist(a,v)<220);
 if(!morbiusFight){
  for(const v of s.cocoons){
   if(v.expires<=time||dist(a,v)>230){v.used=true;continue;}
   // Automatic consumption ONLY when wounded and touching a cocoon. Low,
   // difficulty-scaled heal with independent cooldown; forbidden by blood vow.
   if(s.stage===3&&a.hp/a.max<=.70&&time>=s.nextHeal&&!challengeNoHeal()&&dist(a,v)<=19&&!blocker(a.x,a.y,v)){
    const before=a.hp;a.hp=Math.min(a.max,a.hp+a.max*.045*scale());if(a.hp>before){s.nextHeal=time+RULES.healCooldown;v.used=true;s.flash={kind:"heal",x:v.x,y:v.y,at:time};continue;}
   }
   if(s.minions.length<RULES.minions&&time>=v.born+RULES.hatchDelay){
    v.used=true;s.minions.push({x:v.x,y:v.y,dx:1,dy:0,born:time,expires:time+RULES.minionLife,nextAttack:time+.7,nextSearch:0,target:null});
   }
  }
  s.cocoons=s.cocoons.filter(v=>!v.used);
  for(const m of s.minions){
   if(m.expires<=time||dist(a,m)>210){m.expires=0;continue;}
   if(time>=m.nextSearch){m.nextSearch=time+.35;let n=110;m.target=null;for(const e of enemies){const d=dist(m,e);if(eligible(e)&&d<n&&dist(a,e)<180&&!blocker(m.x,m.y,e)){m.target=e;n=d;}}}
   let target=eligible(m.target)?m.target:a;const dx=target.x-m.x,dy=target.y-m.y,d=Math.hypot(dx,dy);
   if(d>11){m.dx=dx/d;m.dy=dy/d;const step=Math.min(d-9,88*dt);LocationGeometry.move(map,m,m.dx*step,m.dy*step,3);}
   if(target!==a&&time>=m.nextAttack&&dist(m,target)<17&&!blocker(m.x,m.y,target)){m.nextAttack=time+1.05;damage(a,target,a.damage*(target.big?.12:.22)*scale(),"archanitBrood");}
  }
 }
 s.minions=s.minions.filter(m=>m.expires>time);
 if(ready(a))land(a,s);
}
function mitigate(a,n){if(!solo(a)||stage(a)!==3||!(n>0))return n;return n-Math.min(n*.10*scale(),a.max*.025*scale());}
function hud(a){
 if(!solo(a)||hero!==ID)return "";
 const s=a.archanit;
 const next=s.stage<3?"":" · прыжок "+(time>=s.nextPounce?"✓":Math.ceil(s.nextPounce-time)+"с");
 return (s.stage+1)+"/4 · "+FORMS[s.stage]+next+(s.stage>0?" · пауки "+s.minions.length+"/2":"");
}
function description(){return "<p>Когти отравляют врагов вблизи. Ядовитый плевок поражает дальние цели независимо от когтей.</p>";}
window.Archanit=Object.freeze({init,stage,size,rate,allowWeb,clawTarget,webTarget,dash,update,mitigate,hud,description,RULES,FORMS});
GameEvents.on("analytics:damage-dealt",accepted);GameEvents.on("enemy:death",killed);
})();
