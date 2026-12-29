// GRIMBORN | weapons
// Automatic attacks target the closest vulnerable enemy in range. Movement
// input is independent of targeting and remains available for running/dodging.
function aimAngle(target,origin=p){
 if(target){
  const dx=target.x-origin.x,dy=target.y-origin.y;
  if(Math.abs(dx)+Math.abs(dy)>.001)return Math.atan2(dy,dx);
 }
 return Math.atan2(p.dy||0,p.dx||0);
}
function targetLineBlocked(origin,dx,dy,requireLine){
 return requireLine&&(requireLine==="projectile"?LocationGeometry.projectileBlock(map,origin.x,origin.y,dx,dy,1):LocationGeometry.firstBlock(map,origin.x,origin.y,dx,dy,0));
}
function autoTarget(origin=p,used=[],range=p.range,requireLine=false){
 let best=null,blocked=null,bestDist=range*range,blockedDist=bestDist;
 for(const e of enemies){
  if(e.dead||ghostPhased(e)||used.includes(e))continue;
  const dx=e.x-origin.x,dy=e.y-origin.y,n=dx*dx+dy*dy;
  if(e.immortalBy&&!e.immortalBy.dead){
   if(n<blockedDist&&!targetLineBlocked(origin,dx,dy,requireLine)){blocked=e;blockedDist=n;}
  }else if(n<bestDist&&!targetLineBlocked(origin,dx,dy,requireLine)){best=e;bestDist=n;}
 }
 return best||blocked;
}
function castCue(kind,target,animate=true,options={}){
 const evolution=options.evolution??(kind==="fire"?p.evoFire:kind==="lightning"?p.evoBolt:kind==="blades"?p.evoBlades:kind==="multishot"?p.evoMulti:isWeaponEvolved(kind));
 const origin=options.origin||{x:p.x,y:p.y};
 GameEvents.emit("weapon:cast",{kind,hero,evolution:!!evolution,origin,target:target?{x:target.x,y:target.y}:null,angle:options.angle??aimAngle(target,origin),radius:options.radius,halfArc:options.halfArc,baseKind:options.baseKind});
 if(animate)GameEvents.emit("player:shoot",{x:target?.x??p.x,y:target?.y??p.y,angle:options.angle??aimAngle(target,origin)});
}
// Reach of the visible primary weapon, separate from the existing arsenal
// targeting stat. Purchased range remains fully usable by secondary skills.
const meleeReachCaps=Object.freeze({
 0:Object.freeze({base:124,statBase:125,cap:154,halfArc:1.31}),
 4:Object.freeze({base:104,statBase:104,cap:136,halfArc:1.12}),
 5:Object.freeze({base:138,statBase:138,cap:176,halfArc:1.50}),
 8:Object.freeze({base:98,statBase:98,cap:130,halfArc:1.12}),
 9:Object.freeze({base:108,statBase:108,cap:148,halfArc:Math.PI})
});
function basicAttackReach(player=p,id=hero,stat=player.range){
 const q=meleeReachCaps[id];return q?Math.max(1,Math.min(q.cap,q.base+stat-q.statBase)):stat;
}
function basicFanBias(e,count){
 if(!e||count%2||Math.sin(.085)*dist(p,e)<=(e.big?23:10))return 0;
 p.rangedFanSide=p.rangedFanSide===1?-1:1;return p.rangedFanSide*.085;
}
function basicProjectileLifetime(speed,diagonalPadding=0,minLife=1.4){
 const life=Math.max(minLife,(p.range-10+diagonalPadding)/speed);
 return {life,...(life>minLife?{basicReach:{x:p.x,y:p.y,r2:p.range*p.range}}:{})};
}
function basicRangeCardText(){
 if(!isMeleeHero(hero))return "+25 к дальности основной автоатаки и выбору цели оружия";
 const base=basicAttackReach(),next=basicAttackReach(p,hero,p.range+25),extra=Math.round(next-base);
 return "+25 к дальности выбора цели дополнительного оружия"+(extra?"; основной удар +"+extra+" (предел "+meleeReachCaps[hero].cap+")":"; основной удар достиг предела "+meleeReachCaps[hero].cap);
}
function shoot(e,fire=false){return HeroBuilds.basic(e,fire,shootNative);}
function shootNative(e,fire=false,nativeDamage=p.damage,extraPierce=0){
if(!fire&&hero===7){
 // Both hands really launch a projectile, sharing one attack budget.
 const angle=aimAngle(e),count=Math.max(1,p.multi),evo=!!p.evoMulti,bias=basicFanBias(e,count),travel=basicProjectileLifetime(p.projectileSpeed,1);
 for(let i=0;i<count;i++)for(const hand of [-1,1]){
  const offset={x:p.x-Math.sin(angle)*hand*8,y:p.y+Math.cos(angle)*hand*8};
  const origin=LocationGeometry.blocked(map,offset.x,offset.y,1)?p:offset;
  const a=aimAngle(e,origin)+(i-(count-1)/2)*.17+bias;
  addShot({x:origin.x,y:origin.y,vx:Math.cos(a)*p.projectileSpeed,vy:Math.sin(a)*p.projectileSpeed,...travel,damage:nativeDamage*.55*(evo?1.35:1),pierce:evo?2:1,hitTargets:[],kind:"ashasArc",castKind:"ashasArc",evolution:evo,hand});
 }
 Malkar.volley(nativeDamage);
 castCue("ashasArc",e,true,{baseKind:"ashasArc",angle,evolution:evo});return;
}
if(!fire&&(hero===8||hero===9)){
 const angle=aimAngle(e),radius=basicAttackReach(),kind=hero===8?"leinadClaw":"chapaEcho",halfArc=meleeReachCaps[hero].halfArc;
 for(const target of enemies.slice()){
  if(target.dead||ghostPhased(target)||dist(p,target)>radius)continue;
  const a=Math.atan2(target.y-p.y,target.x-p.x)-angle;
  if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>halfArc||LocationGeometry.firstBlock(map,p.x,p.y,target.x-p.x,target.y-p.y,0))continue;
  hit(target,nativeDamage*(hero===8?1:.86)*(target.big?.90:1),kind);
 }
 castCue(kind,e,true,{baseKind:kind,angle,radius,halfArc});return;
}
if(isMeleeHero(hero)&&!fire){
 const angle=aimAngle(e),radius=basicAttackReach(),halfArc=meleeReachCaps[hero].halfArc;
 const frenzy=hero===4?1+(.25+(p.frenzyBonus||0))*clamp(1-p.hp/p.max,0,1):1;
 const targets=enemies.filter(o=>{
  if(o.dead||ghostPhased(o))return false;
  const dx=o.x-p.x,dy=o.y-p.y,distance=Math.hypot(dx,dy);
  const delta=Math.atan2(Math.sin(Math.atan2(dy,dx)-angle),Math.cos(Math.atan2(dy,dx)-angle));
  return distance<=radius&&Math.abs(delta)<=halfArc&&!LocationGeometry.firstBlock(map,p.x,p.y,dx,dy,0);
 });
 for(const target of targets){hit(target,nativeDamage*frenzy*(target.big ? 0.90 : 1),"melee");particle(target.x,target.y,hero===4?"#f78854":hero===5?"#92c6a9":"#d8a45c",4);}
 castCue("melee",e,true,{angle,radius,halfArc});return;
}
let angle=aimAngle(e);
let count=fire?p.fire:p.multi;
// Fragile ranged basic attacks: keep the original near/odd fan exactly,
// but a far selected target must not fall through the even fan's central gap.
// Shift by half one existing .17 step, alternating deterministically.
const honestBasic=!fire&&!isMeleeHero(hero),shotSpeed=p.projectileSpeed*(hero===3?1.12:1);
const bias=honestBasic?basicFanBias(e,count):0;
// Preserve native speed, damage, shot count and pierce. Only a purchased
// primary range beyond the old lifetime gets an extended travel budget.
const travel=honestBasic?basicProjectileLifetime(shotSpeed):{life:1.4};

for(let i=0;i<count;i++){
 let a=angle+(i-(count-1)/2)*.17;if(bias)a+=bias;
 const kind=fire?"fire":hero===3?"bat":hero===2?"arrow":hero===6?"hex":"magic";
 const castKind=!fire&&count>1?"multishot":kind;
 addShot({castKind,evolution:fire?p.evoFire:p.evoMulti,x:p.x,y:p.y,vx:Math.cos(a)*p.projectileSpeed*(hero===3?1.12:1),vy:Math.sin(a)*p.projectileSpeed*(hero===3?1.12:1),...travel,fire,damage:nativeDamage*(fire?(p.evoFire?1.8:1.35):(p.evoMulti?1.35:1))*(hero===3?1.08:1),pierce:(p.evoMulti?2:1)+extraPierce,hitTargets:[],kind});
}
const baseKind=fire?"fire":hero===3?"bat":hero===2?"arrow":hero===6?"hex":"magic";
castCue(!fire&&count>1?"multishot":baseKind,e,true,{baseKind,evolution:fire?p.evoFire:p.evoMulti,angle});
}

function lightning(){
let origin=p;
let used=[];

for(let i=0;i<p.bolt+1+(p.evoBolt?3:0);i++){
let e=autoTarget(origin,used);
if(!e)break;
if(i&&dist(e,origin)>(p.evoBolt?165:110))break;

addEffect({
x:origin.x,y:origin.y,
x2:e.x,y2:e.y,
bolt:true,life:.18,
vx:0,vy:0,color:"#80e8ff"
});

if(!i)castCue("lightning",e);
used.push(e);
hit(e,p.damage*(p.evoBolt?1.15:.85),"lightning",{evolution:p.evoBolt});
origin=e;
}
}

const weaponDefinitions=new Map();
function registerWeapon(id,def){
 if(!/^[a-z][a-zA-Z0-9]*$/.test(id)||weaponDefinitions.has(id)||typeof def.fire!=="function")throw Error("Invalid weapon: "+id);
 weaponDefinitions.set(id,Object.freeze({...def}));
}
const weaponSynergies={
 tollBell:{flag:"evoTollBell",passive:"veilRank",rank:3,name:"Набат",description:"Расширяет звон и наносит полный урон даже в центре"},
 glassBow:{flag:"evoGlassBow",passive:"hunterRank",rank:3,name:"Призма",description:"Три пробивающих выстрела веером"},
 bloodQuill:{flag:"evoBloodQuill",passive:"emberRank",rank:3,name:"Книга долгов",description:"Ещё две цели и усиление урона по раненым"},
 starCompass:{flag:"evoStarCompass",passive:"rushRank",rank:3,name:"Роза ветров",description:"Четыре усиленных разреза вместо двух"},

 spear:{flag:"evoSpear",passive:"ritualRank",rank:3,name:"Копьё вечности",description:"Два усиленных копья расходятся веером и пронзают больше целей"},
 poison:{flag:"evoPoison",passive:"areaRank",rank:3,name:"Чумной котёл",description:"Разросшееся облако сильнее отравляет и намного дольше остаётся"},
 ice:{flag:"evoIce",passive:"giantRank",rank:3,name:"Хрустальный ледник",description:"Ледяной снаряд разбивается с замораживающей волной по группе врагов"},
 gust:{flag:"evoGust",passive:"areaRank",rank:3,name:"Ураган",description:"Расширенная воздушная волна наносит больше урона и отбрасывает дальше"},
 dragon:{flag:"evoDragon",passive:"execution",rank:3,name:"Пожиратель душ",description:"Дракон вылетает к врагу, после короткого предупреждения выжигает область (до 5 целей) и возвращается"},
 chakram:{flag:"evoChakram",passive:"ritualRank",rank:3,name:"Луна жнеца",description:"Два диска возвращаются разными путями и режут больше целей"},
 runeMine:{flag:"evoRuneMine",passive:"areaRank",rank:3,name:"Руническая засада",description:"Две разросшиеся ловушки возникают по обе стороны героя"},
 hammer:{flag:"evoHammer",passive:"giantRank",rank:3,name:"Молот титанов",description:"За сильным ударом проходит отдельная мощная ударная волна"},
 vortex:{flag:"evoVortex",passive:"execution",rank:3,name:"Чёрная дыра",description:"Печать сильнее стягивает врагов и повторно затягивает их второй волной"},
 boneShield:{flag:"evoBoneShield",passive:"wardRank",rank:2,name:"Цитадель костей",description:"Щит дольше защищает, поглощает пять снарядов и отвечает костяными осколками"},
 raven:{flag:"evoRaven",passive:"farHunt",rank:3,name:"Погребальная стая",description:"Больше воронов; каждый получает ещё одну атаку по новой цели"},
 graveChain:{flag:"evoGraveChain",passive:"closeOath",rank:3,name:"Цепи заточения",description:"Больше связанных врагов; повторный удар по каждой цели"},
 funeralLantern:{flag:"evoFuneralLantern",passive:"crowdGuard",rank:3,name:"Вечное бдение",description:"Больше времени горения, широкий круг и пятая волна"},
 voidBeam:{flag:"evoVoidBeam",passive:"shadowStep",rank:3,name:"Разлом бездны",description:"Два пересекающихся широких луча поражают больше целей"}
};
// Four original evolutions remain prerequisites based on ordinary stats.
// All eighteen share one per-player, run-only ledger.
const MAX_RUN_EVOLUTIONS=5;
const LegacyWeaponSynergies=Object.freeze({
 fire:{flag:"evoFire",max:5,stat:"critPower",rank:2.5,name:"Адское пламя",description:"Огненные сферы взрываются сильнее и наносят больше урона"},
 bolt:{flag:"evoBolt",max:6,stat:"range",rank:265,name:"Грозовой разряд",description:"Молния поражает больше целей и прыгает дальше"},
 blades:{flag:"evoBlades",max:7,stat:"armor",rank:.14,name:"Клинки жнеца",description:"Клинки расширяют орбиту и наносят больше урона"},
 multi:{flag:"evoMulti",max:6,stat:"projectileSpeed",rank:224,heroRestricted:0,name:"Тайная очередь",description:"Снаряды наносят больше урона и пробивают дополнительную цель"}
});
const allRunSynergies=Object.freeze({...LegacyWeaponSynergies,...weaponSynergies});
const evolutionLedgers=new WeakMap();
function initializeEvolutionSlots(player){
 if(evolutionLedgers.has(player))return;
 const claimed=new Set();evolutionLedgers.set(player,claimed);
 for(const [id,d] of Object.entries(allRunSynergies)){
  // True is monotonic for this run, including old/QA flag writes. An
  // equipped synergy can't be un-evolved to buy a sixth. Fresh players get
  // an entirely new ledger, so teammates have independent slots.
  Object.defineProperty(player,d.flag,{enumerable:true,configurable:false,get:()=>claimed.has(id),
   set:val=>{if(val===true&&(claimed.has(id)||claimed.size<MAX_RUN_EVOLUTIONS))claimed.add(id);}});
 }
}
function evolutionCount(player=p){return evolutionLedgers.get(player)?.size??Object.values(allRunSynergies).filter(e=>player[e.flag]).length;}
function isWeaponEvolved(id,player=p){return !!(allRunSynergies[id]&&player[allRunSynergies[id].flag]);}
function canEvolveWeapon(id,player=p,heroId=hero){
 const evo=allRunSynergies[id];if(!evo||player[evo.flag]||evolutionCount(player)>=MAX_RUN_EVOLUTIONS)return false;
 const legacy=LegacyWeaponSynergies[id];
 if(legacy)return legacy.heroRestricted!==heroId&&!(id==="multi"&&isMeleeHero(heroId))&&player[id]>=legacy.max&&player[legacy.stat]>=legacy.rank;
 const def=weaponDefinitions.get(id);
 return !!(def&&player[id]>=(def.maxLevel??5)&&player[evo.passive]>=evo.rank);
}
function evolveRunWeapon(id,player=p,heroId=hero){if(!canEvolveWeapon(id,player,heroId))return false;player[allRunSynergies[id].flag]=true;const evolved=isWeaponEvolved(id,player);if(evolved)GameEvents.emit("run:synergy",{id,hero:heroId,ownerId:player.ownerId||"solo"});return evolved;}
const runPassiveDefinitions=[
 {id:"veilRank",name:"Покров",max:4,description:"+0,035 с неуязвимости при рывке за уровень",status:n=>n+"/4"},
 {id:"hunterRank",name:"Первая кровь",max:4,description:"+9% урона врагам с 90% здоровья и выше за уровень",status:n=>n+"/4"},
 {id:"emberRank",name:"Последний уголь",max:4,description:"+8% урона, когда ваше здоровье ниже 40% за уровень",status:n=>n+"/4"},
 {id:"rushRank",name:"Шаг палача",max:4,description:"+6% урона на 1,5 с после рывка за уровень",status:n=>n+"/4"},

 {id:"ritualRank",name:"Ритм ритуала",max:4,description:"−5% перезарядки дополнительных оружий за уровень",status:n=>"−"+(n*5)+"%"},
 {id:"giantRank",name:"Убийца великанов",max:4,description:"+8% урона по боссам за уровень",status:n=>"+"+(n*8)+"%"},
 {id:"wardRank",name:"Страж рассвета",max:3,description:"Поглощает один удар, восстанавливается; следующий уровень ускоряет восстановление",status:n=>"щит раз в "+(22-2*n)+" с"},
 {id:"shadowStep",name:"Шаг тени",max:4,get description(){return "−"+sustainProfile().dashRank.toFixed(2)+" с перезарядки рывка за уровень"},status:n=>"−"+(n*sustainProfile().dashRank).toFixed(2)+" с"},
 {id:"execution",name:"Кровавая метка",max:4,description:"Добивает обычных врагов с остатком HP ≤2,5% за уровень; боссы не подвержены",status:n=>(n*2.5)+"% HP"},
 {id:"farHunt",name:"Зоркий ворон",max:4,description:"+5% урона врагам на расстоянии свыше 135 за ранг",status:n=>"+"+(n*5)+"% вдали"},
 {id:"closeOath",name:"Обет железа",max:4,description:"+5% урона врагам ближе 65 за ранг",status:n=>"+"+(n*5)+"% вблизи"},
 {id:"crowdGuard",name:"Погребальный воск",max:4,description:"−3% входящего урона за ранг, когда ≥3 живых обычных врага в радиусе 65",status:n=>"−"+(n*3)+"% в толпе"},
 {id:"areaRank",name:"Кристалл эха",max:4,description:"+6% радиуса взрывов, облаков и зон за уровень",status:n=>"+"+(n*6)+"%"}
];
function specialCooldown(seconds){return seconds*(1-(p.ritualRank||0)*.05)*(p.curseCooldown||1);}
function weaponRadius(radius){return radius*(1+(p.areaRank||0)*.06)*(p.curseArea||1);}
function initializeRegisteredWeapons(player){
 for(const [id,def] of weaponDefinitions){
  if(!(id in player))player[id]=def.initialLevel||0;
  if(!(id+"CD" in player))player[id+"CD"]=0;
 }
 for(const def of runPassiveDefinitions)player[def.id]=0;
 initializeEvolutionSlots(player);
 player.wardCD=0;player.boneWard=0;player.boneCharges=0;player.boneRadius=0;
 weaponZones.length=0;
}
registerWeapon("spear",{targetRequired:true,fire(target){
 const a=aimAngle(target),evo=isWeaponEvolved("spear");
 for(const offset of evo?[-.09,.09]:[0]){
  const angle=a+offset;addShot({x:p.x,y:p.y,vx:Math.cos(angle)*p.projectileSpeed*1.35,vy:Math.sin(angle)*p.projectileSpeed*1.35,life:1.9,damage:p.damage*(1+p.spear*.16)*(evo?1.12:1),pierce:Math.min(7,2+p.spear)+(evo?2:0),hitTargets:[],kind:"spear",evolution:evo});
 }
 p.spearCD=Math.max(.65,2.4-p.spear*.18);castCue("spear",target,true,{evolution:evo});
}});
registerWeapon("poison",{targetRequired:true,fire(target){const a=aimAngle(target),evo=isWeaponEvolved("poison");addShot({x:p.x,y:p.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175,life:1.15,damage:p.damage*.48*(1+p.poison*.12),pierce:1,hitTargets:[],kind:"poison",evolution:evo});p.poisonCD=Math.max(1.7,4.2-p.poison*.3);castCue("poison",target,true,{evolution:evo});}});
registerWeapon("ice",{targetRequired:true,fire(target){const a=aimAngle(target),evo=isWeaponEvolved("ice");addShot({x:p.x,y:p.y,vx:Math.cos(a)*145,vy:Math.sin(a)*145,life:1.35,damage:p.damage*.72*(1+p.ice*.12),pierce:1,hitTargets:[],kind:"ice",evolution:evo});p.iceCD=Math.max(1.4,3.8-p.ice*.28);castCue("ice",target,true,{evolution:evo});}});
registerWeapon("gust",{targetRequired:true,fire(target){const evo=isWeaponEvolved("gust"),radius=weaponRadius((72+p.gust*9)*(evo?1.28:1));for(const e of enemies){if(e.dead||ghostPhased(e))continue;const vx=e.x-p.x,vy=e.y-p.y,n=Math.hypot(vx,vy)||1;if(n<radius){hit(e,p.damage*.22*(1+p.gust*.1)*(evo?1.35:1),"gust",{evolution:evo});LocationGeometry.move(map,e,vx/n*(52+p.gust*8)*(evo?1.35:1),vy/n*(52+p.gust*8)*(evo?1.35:1),e.big?24:11);particle(e.x,e.y,"#a9c7d2",3);}}p.gustCD=Math.max(1.2,3.5-p.gust*.22);castCue("gust",target,true,{radius,evolution:evo});}});
registerWeapon("dragon",{targetRequired:false,fire(){DragonCompanion.fire();}});
// Expanded arsenal. Separate active zones are bounded and reset when a run starts.
const weaponZones=[];
GameEvents.on("run:beforeStart",()=>{weaponZones.length=0;});
function placeWeaponZone(zone){if(weaponZones.length>=16)weaponZones.shift();weaponZones.push(zone);}
function zoneHit(kind,x,y,radius,damage,evolution=isWeaponEvolved(kind)){
 // Snapshot the targets; killing a shield caster or boss mustn't invalidate iteration.
 for(const e of enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<=radius+(e.big?8:0))hit(e,damage,kind,{evolution});
 castCue(kind,null,false,{origin:{x,y},radius,angle:0,evolution});
}
function updateWeaponZones(dt){
 p.boneWard=Math.max(0,(p.boneWard||0)-dt);
 if(p.boneWard<=0)p.boneCharges=0;
 let write=0;
 for(const z of weaponZones){
  z.life-=dt;z.arm=Math.max(0,z.arm-dt);
  if(z.kind==="runeMine"){
   if(z.life<=0)continue;
   if(z.arm<=0&&enemies.some(e=>!e.dead&&!ghostPhased(e)&&Math.hypot(e.x-z.x,e.y-z.y)<=z.radius*.76)){
    zoneHit(z.kind,z.x,z.y,z.radius,z.damage,z.evolution);continue;
   }
  }else if(z.kind==="hammer"&&z.arm<=0){
   zoneHit(z.kind,z.x,z.y,z.radius,z.damage,z.evolution);
   if(z.evolution){z.kind="hammerShock";z.arm=.20;z.life=.32;z.radius*=1.35;z.damage*=.52;}
   else continue;
  }else if(z.kind==="hammerShock"&&z.arm<=0){zoneHit("hammer",z.x,z.y,z.radius,z.damage,true);continue;}
  else if(z.kind==="funeralLantern"&&z.arm<=0&&z.pulses>0){
   const targets=enemies.filter(e=>!e.dead&&!ghostPhased(e)&&Math.hypot(e.x-z.x,e.y-z.y)<=z.radius+(e.big?8:0));
   targets.sort((a,b)=>Math.hypot(a.x-z.x,a.y-z.y)-Math.hypot(b.x-z.x,b.y-z.y));
   for(const e of targets.slice(0,z.maxHits))hit(e,z.damage,z.kind,{evolution:z.evolution});
   castCue(z.kind,null,false,{origin:{x:z.x,y:z.y},radius:z.radius,evolution:z.evolution});
   z.pulses--;z.arm=.64;if(!z.pulses)continue;
  }
  else if(z.kind==="graveChain"&&z.arm<=0){
   const e=z.target;if(e&&!e.dead&&!ghostPhased(e)&&dist(e,p)<=160){hit(e,z.damage,"graveChain",{evolution:true});castCue("graveChain",e,false,{radius:dist(p,e),evolution:true});}
   continue;
  }
  else if(z.kind==="vortexEcho"&&z.arm<=0){vortexPulse(z.x,z.y,z.radius,z.damage,26,true);continue;}

  if(z.life>0)weaponZones[write++]=z;
 }
 weaponZones.length=write;
}
function interceptBoneShot(b){
 if(b.life<=0||p.boneWard<=0||p.boneCharges<=0||Math.hypot(b.x-p.x,b.y-p.y)>p.boneRadius)return false;
 window.DeathReview?.defended("boneShield",b,b.damage);p.boneCharges--;b.life=0;
 GameEvents.emit("player:defended",{ownerId:"solo",hero,kind:"boneShield"});
 const evo=isWeaponEvolved("boneShield");
 if(evo)GameEvents.emit("analytics:synergy-used",{id:"boneShield",ownerId:"solo",hero});
 soundtrack.playSfx("boneShield",false,{evolution:evo});GameEvents.emit("weapon:impact",{kind:"boneShield",x:b.x,y:b.y,evolution:evo,origin:{x:p.x,y:p.y}});
 if(evo){const target=autoTarget({x:b.x,y:b.y},[],90);if(target){hit(target,p.damage*.75,"boneShield",{evolution:true});castCue("boneShield",target,false,{origin:{x:b.x,y:b.y},evolution:true,radius:20});}}
 particle(b.x,b.y,"#e9dfc5",4);return true;
}
registerWeapon("chakram",{
 maxLevel:5,upgrade:{name:"Лунный чакрам",description:"Лезвие возвращается к герою, нанося урон на обоих путях; уровень повышает урон и число целей"},
 targetRequired:true,fire(target){const r=p.chakram,a=aimAngle(target),evo=isWeaponEvolved("chakram");
  for(const offset of evo?[-.19,.19]:[0]){const angle=a+offset;addShot({x:p.x,y:p.y,vx:Math.cos(angle)*225,vy:Math.sin(angle)*225,life:1.75,damage:p.damage*(.62+.13*r),pierce:99,hitTargets:[],kind:"chakram",maxHits:1+r+(evo?1:0),returning:false,evolution:evo});}
  p.chakramCD=Math.max(2.1,3.55-r*.19);castCue("chakram",target,false,{angle:a,evolution:evo});
 },
 updateProjectile(b){
  if(b.life<=.88){if(!b.returning){b.returning=true;b.hitTargets.length=0;}
   const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);if(d<13){b.life=0;return;}
   b.vx=dx/(d||1)*285;b.vy=dy/(d||1)*285;
  }
 },canHit(b){return b.hitTargets.length<(b.maxHits||2);}
});
registerWeapon("runeMine",{
 maxLevel:5,upgrade:{name:"Рунные мины",description:"Ставит печать под героем: взрывается, когда враг приближается; уровень усиливает взрыв"},targetRequired:false,
 fire(){const r=p.runeMine,evo=isWeaponEvolved("runeMine"),radius=weaponRadius((36+r*6)*(evo?1.18:1)),a=aimAngle(null)+Math.PI/2;
  for(const offset of evo?[-34,34]:[0]){const x=p.x+Math.cos(a)*offset,y=p.y+Math.sin(a)*offset;
   placeWeaponZone({kind:"runeMine",x,y,arm:evo?.22:.35,life:5,damage:p.damage*(.90+r*.19)*(evo?.88:1),radius,evolution:evo});
   castCue("runeMine",null,false,{origin:{x,y},radius,evolution:evo});
  }
  p.runeMineCD=Math.max(2.5,4.1-r*.21);
 }
});
registerWeapon("hammer",{
 maxLevel:5,upgrade:{name:"Небесный молот",description:"Отмечает ближайшего врага; через 0,42 с тяжёлый удар поражает зону; уровень усиливает урон и радиус"},targetRequired:true,
 fire(target){const r=p.hammer,evo=isWeaponEvolved("hammer"),radius=weaponRadius((47+r*6)*(evo?1.14:1));
  placeWeaponZone({kind:"hammer",x:target.x,y:target.y,arm:.42,life:.65,damage:p.damage*(1.13+r*.20),radius,evolution:evo});
  p.hammerCD=Math.max(2.5,4.35-r*.23);castCue("hammer",target,false,{origin:{x:target.x,y:target.y},radius,evolution:evo});
 }
});
function vortexPulse(x,y,radius,damage,force,evo){
 for(const e of enemies.slice()){
  if(e.dead||ghostPhased(e))continue;const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy);if(d>radius)continue;
  hit(e,damage,"vortex",{evolution:evo});
  if(!e.dead&&!e.big&&!(e.immortalBy&&!e.immortalBy.dead)&&d>1){const move=Math.min(d,force);LocationGeometry.move(map,e,dx/d*move,dy/d*move,11);}
 }
 castCue("vortex",null,false,{origin:{x,y},radius,evolution:evo});
}
registerWeapon("vortex",{
 maxLevel:5,upgrade:{name:"Гравитационная печать",description:"Стягивает обычных врагов к выбранной цели и ранит их; боссы не смещаются"},targetRequired:true,
 fire(target){const r=p.vortex,evo=isWeaponEvolved("vortex"),x=target.x,y=target.y,radius=weaponRadius((48+r*7)*(evo?1.26:1)),damage=p.damage*(.45+r*.14);
  vortexPulse(x,y,radius,damage,(20+r*5)*(evo?1.3:1),evo);
  if(evo)placeWeaponZone({kind:"vortexEcho",x,y,arm:.36,life:.53,damage:damage*.58,radius,evolution:true});
  p.vortexCD=Math.max(2.45,3.9-r*.20);
 }
});
registerWeapon("boneShield",{
 maxLevel:5,upgrade:{name:"Костяной заслон",description:"Волна ранит врагов рядом; короткий щит поглощает 1–3 вражеских снаряда"},targetRequired:false,
 fire(){const r=p.boneShield,evo=isWeaponEvolved("boneShield"),radius=weaponRadius((43+r*6)*(evo?1.18:1));
  const close=autoTarget(p,[],radius)||enemyShots.some(b=>b.life>0&&Math.hypot(b.x-p.x,b.y-p.y)<radius+54);
  if(!close)return;
  p.boneWard=evo?2.20:.68+r*.11;p.boneCharges=evo?5:1+Math.floor(r/2);p.boneRadius=radius;
  zoneHit("boneShield",p.x,p.y,radius,p.damage*(.36+r*.12),evo);
  p.boneShieldCD=Math.max(2.65,4.4-r*.22);
 }
});
registerWeapon("voidBeam",{
 maxLevel:5,upgrade:{name:"Луч бездны",description:"Пронзает цели мгновенным лучом в направлении ближайшего врага; уровень усиливает ширину, урон и число целей"},targetRequired:true,
 fire(target){const r=p.voidBeam,a=aimAngle(target),evo=isWeaponEvolved("voidBeam"),reach=p.range+35+(evo?40:0),width=weaponRadius((11+r*2)*(evo?1.2:1)),used=new Set();
  for(const offset of evo?[-.095,.095]:[0]){
   const angle=a+offset,vx=Math.cos(angle),vy=Math.sin(angle),targets=[];
   for(const e of enemies){if(e.dead||ghostPhased(e)||used.has(e))continue;const dx=e.x-p.x,dy=e.y-p.y,along=dx*vx+dy*vy,across=Math.abs(dx*vy-dy*vx);if(along>=0&&along<=reach&&across<=width+(e.big?12:5))targets.push([e,along]);}
   targets.sort((a,b)=>a[1]-b[1]);for(const [e] of targets.slice(0,3+r)){used.add(e);hit(e,p.damage*(.78+r*.18)*(evo?1.08:1),"voidBeam",{evolution:evo});}
   castCue("voidBeam",target,offset<=0,{angle,radius:reach,evolution:evo});
  }
  p.voidBeamCD=Math.max(2.15,3.65-r*.23);
 }
});
// Night arsenal: bounded target counts, shared cooldown/event/evolution systems.
registerWeapon("raven",{
 maxLevel:5,upgrade:{name:"Чёрные вороны",description:"Стая выбирает разные цели, вороны находят их в полёте; уровень повышает урон и размер стаи"},
 targetRequired:true,fire(target){const r=p.raven,evo=isWeaponEvolved("raven"),used=[],count=1+Math.floor((r+1)/2)+(evo?1:0);
  for(let i=0;i<count;i++){const e=autoTarget(p,used,Math.max(240,p.range));if(!e)break;used.push(e);const a=aimAngle(e)+((i%2)*2-1)*.18;
   addShot({x:p.x,y:p.y,vx:Math.cos(a)*225,vy:Math.sin(a)*225,life:1.55,damage:p.damage*(.64+r*.15),pierce:evo?2:1,hitTargets:[],kind:"raven",ravenTarget:e,evolution:evo});
  }
  p.ravenCD=Math.max(2.25,3.8-r*.23);castCue("raven",target,false,{evolution:evo});
 },updateProjectile(b){
  if(!b.ravenTarget||b.ravenTarget.dead||ghostPhased(b.ravenTarget)||b.hitTargets.includes(b.ravenTarget))b.ravenTarget=autoTarget(b,b.hitTargets,160);
  const e=b.ravenTarget;if(e){const dx=e.x-b.x,dy=e.y-b.y,d=Math.hypot(dx,dy)||1;b.vx=dx/d*235;b.vy=dy/d*235;}
 }
});
registerWeapon("graveChain",{
 maxLevel:5,upgrade:{name:"Могильная цепь",description:"Бьёт ближайших врагов на короткой дистанции и ненадолго замедляет обычных врагов. Уровень усиливает цепь"},
 targetRequired:true,fire(){const r=p.graveChain,evo=isWeaponEvolved("graveChain"),reach=105+r*5,used=[];
  for(let i=0;i<2+Math.floor(r/2)+(evo?1:0);i++){const e=autoTarget(p,used,reach);if(!e)break;used.push(e);
   if(LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))continue;
   hit(e,p.damage*(.90+r*.18),"graveChain",{evolution:evo});
   if(!e.dead&&!e.big&&!(e.immortalBy&&!e.immortalBy.dead))e.chainSlowUntil=Math.max(e.chainSlowUntil||0,time+1.1);
   castCue("graveChain",e,false,{radius:dist(p,e),evolution:evo});
   if(evo&&!e.dead)placeWeaponZone({kind:"graveChain",target:e,x:e.x,y:e.y,radius:12,arm:.42,life:.6,damage:p.damage*.48,evolution:true});
  }
  if(used.length)p.graveChainCD=Math.max(2.4,3.8-r*.22);
 }
});
registerWeapon("funeralLantern",{
 maxLevel:5,upgrade:{name:"Погребальный фонарь",description:"Ставит тлеющий фонарь на земле рядом с врагом: четыре волны ранят ограниченное число целей; уровень усиливает горение"},
 targetRequired:true,fire(target){const r=p.funeralLantern,evo=isWeaponEvolved("funeralLantern"),radius=weaponRadius((38+r*4)*(evo?1.18:1));
  placeWeaponZone({kind:"funeralLantern",x:target.x,y:target.y,arm:.30,life:evo?3.4:2.7,pulses:evo?5:4,maxHits:3+r,damage:p.damage*(.25+r*.06),radius,evolution:evo});
  castCue("funeralLantern",null,false,{origin:{x:target.x,y:target.y},radius,evolution:evo});
  p.funeralLanternCD=Math.max(3.2,5-r*.24);
 }
});
// Independent aimed silk shot. Later mutations add seven radial strands.
// No upgrade slot or extra RNG; each enemy can be struck once per burst.
const LEINAD_WEB=Object.freeze({cooldown:2.5,radius:160,trigger:164,speed:210,count:8,slow:.75,slowSeconds:1.10});
function arachnidSpit(dt){
 p.spitCD=Math.max(0,(p.spitCD||0)-dt);
 if(p.spitCD>0)return;
 const reach=basicAttackReach(),limit=185+Math.min(35,Math.max(0,p.range-98));
 let target=null,nearest=limit;
 for(const e of enemies){
  if(e.dead||ghostPhased(e)||e.immortalBy&&!e.immortalBy.dead)continue;
  const d=dist(e,p);
  if(d<=reach||d>nearest||LocationGeometry.projectileBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,1))continue;
  target=e;nearest=d;
 }
 if(!target)return;
 const a=aimAngle(target),speed=p.projectileSpeed*1.25,form=Archanit.stage(p);
 addShot({x:p.x,y:p.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:limit/speed,damage:p.damage*(.91+.045*form),pierce:1,hitTargets:[],kind:"spiderSpit",castKind:"poison",analyticsKind:"spiderSpit",basicReach:{x:p.x,y:p.y,r2:limit*limit}});
 p.spitCD=Math.max(.56,p.rate*2.15);
}
function shootLeinadWeb(){
 if(!Archanit.allowWeb(p))return false;
 if(hero!==8||state!=="play"||(p.leinadWebCD||0)>0)return false;
 const origin={x:p.x,y:p.y},webHits=new Set();
 const radius=LEINAD_WEB.radius;
 // Prefer a second enemy outside claw reach, even when surrounded.
 let target=Archanit.webTarget(p,origin,radius),near=null,far=null;
 if(!target){
  let n=Infinity,f=Infinity;const reach=basicAttackReach();
  for(const e of enemies){
   if(e.dead||ghostPhased(e)||(e.immortalBy&&!e.immortalBy.dead))continue;
   const d=dist(origin,e);if(d>radius||LocationGeometry.firstBlock(map,origin.x,origin.y,e.x-origin.x,e.y-origin.y,0))continue;
   if(d>reach&&d<f){far=e;f=d;}else if(d<=reach&&d<n){near=e;n=d;}
  }
  target=far||near;
 }
 if(!target)return false;
 const heading=aimAngle(target,origin);
 for(let i=0;i<LEINAD_WEB.count;i++){
  const a=heading+i*Math.PI*2/LEINAD_WEB.count;
  addShot({x:origin.x,y:origin.y,originX:origin.x,originY:origin.y,vx:Math.cos(a)*LEINAD_WEB.speed,vy:Math.sin(a)*LEINAD_WEB.speed,life:LEINAD_WEB.radius/LEINAD_WEB.speed,damage:p.damage*.48,pierce:1,hitTargets:[],webHits,webIndex:i,kind:"leinadWeb",castKind:"leinadWeb",evolution:false});
 }
 p.leinadWebCD=HeroBuilds.webCooldown(LEINAD_WEB.cooldown);
 castCue("leinadWeb",target,false,{baseKind:"leinadWeb",origin,angle:heading,radius:LEINAD_WEB.radius,evolution:false});return true;
}
function updateWeapons(dt){
DragonCompanion.update(dt);

p.cool-=dt;
if(hero===8){arachnidSpit(dt);p.leinadWebCD=Math.max(0,(p.leinadWebCD||0)-dt);shootLeinadWeb();}
p.fireCD-=dt;
p.boltCD-=dt;
// Cooldowns for active weapon definitions, in original order.
for(const id of weaponDefinitions.keys())p[id+"CD"]=Math.max(0,p[id+"CD"]-dt);

let target=autoTarget();
const basicTarget=hero===8?Archanit.clawTarget(p):isMeleeHero(hero)?autoTarget(p,[],basicAttackReach(),true):hero===2?autoTarget(p,[],p.range,"projectile"):target;
if(basicTarget&&p.cool<=0&&!heroUltimateLocksBasic()){
shoot(basicTarget);
p.cool=p.rate*(hero===8?Archanit.rate(p):1);
}

if(target?.dead)target=autoTarget();
if(target&&p.fire&&p.fireCD<=0){
shoot(target,true);
p.fireCD=specialCooldown(1.6);
}

if(p.bolt&&p.boltCD<=0&&autoTarget()){lightning();p.boltCD=specialCooldown(2);}
for(const [id,def] of weaponDefinitions){
 if(target?.dead)target=autoTarget();
 const chosen=id==="gust"?autoTarget(p,[],weaponRadius((72+p.gust*9)*(isWeaponEvolved("gust")?1.28:1))):id==="spear"?autoTarget(p,[],p.range,"projectile"):target;
 if(p[id]&&p[id+"CD"]<=0&&(!def.targetRequired||chosen)){
  def.fire(chosen);if(p[id+"CD"]>0)p[id+"CD"]=specialCooldown(p[id+"CD"]);
 }
}
updateWeaponZones(dt);
}
function updateBladeHits(e,size){
if(ghostPhased(e))return;
if(e.bladeCD<=0){
for(let i=0;i<p.blades;i++){
let a=time*3+i*Math.PI*2/p.blades;
let orbit=p.evoBlades?56:43;
let x=p.x+Math.cos(a)*orbit;
let y=p.y+Math.sin(a)*orbit;
if(Math.hypot(e.x-x,e.y-y)<size+(p.evoBlades?12:6)){
hit(e,p.damage*(p.evoBlades?1.8:1.2),"melee",{castKind:"blades",evolution:p.evoBlades});
castCue("blades",e,false,{origin:{x,y},angle:a});
e.bladeCD=specialCooldown(p.evoBlades ? .22 : .35);
break;
}
}
}
}

// Seal arsenal. Reuse normal damage, cooldown, evolution and analytics paths.
for(const [id,name,description,color,cd,sound] of [
 ["tollBell","Колокол Леи","Удар вокруг цели. Чем дальше враг от центра звона, тем сильнее урон.","#ffc879",3.9,"gust"],
 ["glassBow","Зеркальный лук","Стрела прошивает строй. Каждое попадание усиливает следующее.","#83f0ef",2.9,"arrow"],
 ["bloodQuill","Перо Эдрика","Пишет приговор самым раненым врагам. Урон растёт с потерей здоровья цели.","#ff7983",3.4,"hex"],
 ["starCompass","Компас изгнанника","Два пересекающихся разреза на земле под ближайшим врагом.","#c1a0ff",4.1,"voidBeam"]
]){
 registerWeapon(id,{maxLevel:5,upgrade:{name,description},targetRequired:true,fire(){
  const target=autoTarget(p,[],p.range,true);if(!target)return;
  const r=p[id],evo=isWeaponEvolved(id),angle=aimAngle(target),base=p.damage*(.65+.15*r);
  const list=enemies.filter(e=>!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead));
  const clear=(a,b)=>!LocationGeometry.firstBlock(map,a.x,a.y,b.x-a.x,b.y-a.y,0);
  const strike=(e,k)=>hit(e,base*k,id,{evolution:evo,castKind:sound,analyticsKind:id});
  const ray=(a,b)=>Malkar.fx(a,b,color);
  if(id==="tollBell"){
   const radius=weaponRadius(48+4*r+(evo?20:0));
   Malkar.fx(target,target,color,radius,.52);Malkar.fx(target,target,"#fff8cd",radius*.76,.4);
   for(const e of list){const d=dist(e,target);if(d<=radius&&clear(target,e))strike(e,evo?2.1:1+.8*d/radius);}
  }else if(id==="glassBow"){
   for(const a of evo?[angle,angle-.25,angle+.25]:[angle]){
    const dx=Math.cos(a)*p.range,dy=Math.sin(a)*p.range,b=LocationGeometry.firstBlock(map,p.x,p.y,dx,dy,0);
    const end={x:p.x+dx*(b?.t??1),y:p.y+dy*(b?.t??1)};ray(p,end);
    let n=0;
    for(const e of list.filter(e=>ultimateSegmentHit(p.x,p.y,end.x,end.y,e,9)&&clear(p,e)).sort((a,b)=>dist(p,a)-dist(p,b))){
     if(n>=r+2)break;strike(e,1+.16*n++);
    }
   }
  }else if(id==="bloodQuill"){
   const targets=list.filter(e=>dist(p,e)<=p.range&&clear(p,e)).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,2+Math.floor(r/2)+(evo?2:0));
   for(const e of targets){ray({x:e.x-9,y:e.y-14},{x:e.x+9,y:e.y+14});Malkar.fx(e,e,color,13);strike(e,1+(1-e.hp/e.max)*(evo?1.8:1));}
  }else{
   const span=weaponRadius(49+5*r),seen=new Set(),axes=evo?4:2;
   for(let j=0;j<axes;j++){
    const a=angle+j*Math.PI/axes;
    for(const sign of [-1,1]){
     const dx=span*sign*Math.cos(a),dy=span*sign*Math.sin(a),b=LocationGeometry.firstBlock(map,target.x,target.y,dx,dy,0);
     const end={x:target.x+dx*(b?.t??1),y:target.y+dy*(b?.t??1)};ray(target,end);
     for(const e of list)if(!seen.has(e)&&ultimateSegmentHit(target.x,target.y,end.x,end.y,e,12)&&clear(target,e)){seen.add(e);strike(e,evo?2.25:1.55);}
    }
   }
  }
  castCue(id,target,false,{evolution:evo});p[id+"CD"]=cd-.17*r;
 }});
}
