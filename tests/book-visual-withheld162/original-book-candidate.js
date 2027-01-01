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
// Initial aimed casts may choose a body that is genuinely in the projected
// viewport, including the same small visible-edge allowance once reserved
// for Malkar. Secondary flight, chain propagation and physical area hits
// keep their existing world-space reach.
function inVisibleCombatViewport(dx,screenY,side,below){
 // The canvas covers the layout viewport in CSS pixels. Browser bars or
 // zoom may clip that viewport without resizing W/H. Convert only a genuine
 // visible intersection to the same logical coordinates as X()/Y(); never
 // change world range, backing density or co-op targeting.
 const v=window.visualViewport;
 if(v&&!window.CampaignCoop?.active){
  const x=v.offsetLeft,y=v.offsetTop,w=v.width,h=v.height,cw=innerWidth,ch=innerHeight;
  if(Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(w)&&Number.isFinite(h)&&w>0&&h>0&&cw>0&&ch>0){
   const l=Math.max(0,x),t=Math.max(0,y),r=Math.min(cw,x+w),b=Math.min(ch,y+h);
   if(r>l&&b>t&&(l>.5||t>.5||r<cw-.5||b<ch-.5)){
    const sx=W/cw,sy=H/ch;
    return dx>l*sx-W/2-side&&dx<r*sx-W/2+side&&screenY>t*sy-H/2-4&&screenY<b*sy-H/2+below;
   }
  }
 }
 // The ordinary full viewport (or unavailable/malformed metadata) keeps
 // the exact original boundaries and asymmetric body-edge allowance.
 return Math.abs(dx)<W/2+side&&screenY>-H/2-4&&screenY<H/2+below;
}
function visibleCombatBody(e){
 const dx=e.x-p.x,screenY=(e.y-p.y)*.72;
 const side=e.big?26:e.type>=8?13:9,below=e.big?48:e.type>=8?28:20;
 return inVisibleCombatViewport(dx,screenY,side,below);
}
function visibleSoloAim(e){return !!window.CampaignCoop?.active||visibleCombatBody(e);}
function autoTarget(origin=p,used=[],range=p.range,requireLine=false,eligible=null){
 let best=null,blocked=null,bestDist=range*range,blockedDist=bestDist;
 for(const e of enemies){
  if(e.dead||ghostPhased(e)||used.includes(e)||origin===p&&!visibleSoloAim(e)||eligible&&!eligible(e))continue;
  const dx=e.x-origin.x,dy=e.y-origin.y,n=dx*dx+dy*dy;
  if(e.immortalBy&&!e.immortalBy.dead){
   if(n<blockedDist&&!targetLineBlocked(origin,dx,dy,requireLine)){blocked=e;blockedDist=n;}
  }else if(n<bestDist&&!targetLineBlocked(origin,dx,dy,requireLine)){best=e;bestDist=n;}
 }
 return best||blocked;
}
// Optional, run-local preference for the *ordinary primary* attack alone.
// Physical projectile collision, class reach, rates and all secondary
// targeting stay in their original native paths.
const GuardianPrimaryFocus=(()=>{
 function guardian(){
  const g=guardianRun?.enemy;
  return !window.CampaignCoop?.active&&!p.challenge&&!chosenChallenge&&!Expedition.active()&&
   GuardianArena.active()&&g?.finalGuardian&&g.guardianMap===map&&!g.dead&&g.hp>0&&enemies.includes(g)?g:null;
 }
 const selected=()=>p.guardianPrimaryFocus===true&&!!guardian();
 function choose(fallback){
  // Fallback being present also preserves class-specific native readiness,
  // including Archanit's four-stage claw adapter.
  if(!fallback||!p.guardianPrimaryFocus||state!=="play")return fallback;
  const g=guardian();if(!g||ghostPhased(g)||g.immortalBy&&!g.immortalBy.dead||!visibleCombatBody(g))return fallback;
  const range=basicAttackReach(),dx=g.x-p.x,dy=g.y-p.y;
  if(dx*dx+dy*dy>=range*range)return fallback;
  // Ranged preference requires a visually clear projectile line; ordinary
  // magical fallback retains its inherited ability to pass through scenery.
  const line=hero===7||isMeleeHero(hero)?true:"projectile";
  return targetLineBlocked(p,dx,dy,line)?fallback:g;
 }
 function toggle(on){
  if(state!=="pause"||typeof on!=="boolean"||!guardian())return false;
  if(on){p.guardianPrimaryFocus=true;delete p.recurringPrimaryFocus;ThreatPrimaryFocus.reset();}else delete p.guardianPrimaryFocus;
  pauseTab("build");return true;
 }
 function panel(){
  if(!guardian())return RecurringPrimaryFocus.panel();
  return '<div class="pause-build-card" style="margin:8px 0"><b>ЦЕЛЬ ОСНОВНОЙ АТАКИ</b><button class="full" aria-pressed="'+selected()+'" onclick="GuardianPrimaryFocus.toggle('+!selected()+')">'+(selected()?'◎ ХРАНИТЕЛЬ · ФОКУС':'○ БЛИЖАЙШИЙ ВРАГ')+'</button><small>Только основная атака. Если хранитель вне дальности или за укрытием, удар по ближайшей доступной цели. Если толпа перекрывает путь, переключись на ближайшего врага. Доп. оружие не меняется.</small></div>';
 }
 function reset(){if(p?.guardianPrimaryFocus)delete p.guardianPrimaryFocus;}
 GameEvents.on("enemy:death",e=>{if(e?.finalGuardian&&e===guardianRun.enemy)reset();});
 return Object.freeze({selected,choose,toggle,panel,reset});
})();
// Optional extension of the existing arsenal target preference. Only the
// closest visible, legally reachable recurring boss gets primary priority.
// A real closer body can still intercept a physical projectile; no secondary
// targeting, damage, reach, loot or stored character data is changed.
const RecurringPrimaryFocus=(()=>{
 const open=()=>!window.CampaignCoop?.active&&!p.challenge&&!chosenChallenge&&!Expedition.active()&&!GuardianArena.active()&&!morbiusFight&&!portalMode&&!sideQuestActive()&&!encounterActive();
 const recurring=e=>!!(e?.big&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!e.morbiusBoss&&(e.bossKind==="martyr"||e.bossKind==="mapRecurring"));
 const available=()=>enemies.some(recurring),selected=()=>open()&&p.recurringPrimaryFocus===true;
 function current(){if(!selected()||state!=="play")return null;const range=basicAttackReach(),line=hero===7||isMeleeHero(hero)?true:"projectile";
  return autoTarget(p,[],range,line,e=>recurring(e)&&Malkar.visibleEnemy(e)&&!(e.immortalBy&&!e.immortalBy.dead));
 }
 function choose(fallback){return fallback&&current()||fallback;}
 function toggle(on){if(state!=="pause"||typeof on!=="boolean"||!open()||!available()&&!p.recurringPrimaryFocus)return false;if(on){p.recurringPrimaryFocus=true;delete p.guardianPrimaryFocus;ThreatPrimaryFocus.reset();}else delete p.recurringPrimaryFocus;pauseTab("build");return true;}
 function panel(){if(!open()||!available()&&!p.recurringPrimaryFocus)return "";return '<div class="pause-build-card" style="margin:8px 0"><b>ЦЕЛЬ ОСНОВНОЙ АТАКИ</b><button class="full" aria-pressed="'+selected()+'" onclick="RecurringPrimaryFocus.toggle('+!selected()+')">'+(selected()?'◎ БОСС · ФОКУС':'○ БЛИЖАЙШИЙ ВРАГ')+'</button><small>Ради фокуса выбирай видимого босса в настоящей дальности оружия. Если он скрыт или за стеной, атака вернётся к ближайшему врагу. В плотной толпе фокус опасен: ближайшие враги не получат основной удар. Мобы всё ещё могут перехватить снаряд; дополнительное оружие не меняется.</small></div>';}
 function reset(){if(p?.recurringPrimaryFocus)delete p.recurringPrimaryFocus;}
 GameEvents.on("run:beforeStart",reset);
 return Object.freeze({current,selected,choose,toggle,panel,reset});
})();
// One optional run-local primary priority, built on the existing boss/guardian
// preference rather than a second attack system or a persistent class bonus.
const ThreatPrimaryFocus=(()=>{
 let activeTarget=null;
 const open=()=>!window.CampaignCoop?.active&&!p?.challenge&&!chosenChallenge&&!Expedition.active()&&!GuardianEcho.active()&&!GuardianArena.active()&&!morbiusFight&&!portalMode&&!sideQuestActive()&&!encounterActive();
 const selected=()=>open()&&p.threatPrimaryFocus===true;
 const special=e=>e&&!e.dead&&!e.big&&!e.trialJudge&&!e.storyConsequence&&!e.royalRetainer&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead);
 function score(e){
  if(!special(e))return 0;
  // Actual stolen crystals outrank generic body controls. The rest are the
  // authored interruptible supports and movement-disrupting regional roles.
  if(e.type===46)return e.lateGems?.length?100+Math.min(5,e.lateGems.length):e.lateTarget||e.lateWarn>0?70:30;
  if(e.type===20)return e.caveHealWarn>0?95:65;
  if(e.type===6)return e.shieldTarget&&!e.shieldTarget.dead?88:60;
  if(e.type===60)return 75;
  if(e.type===41)return 63;
  if(NightRules.defs[e.type]?.support)return e.nightWarn>0||e.nightActive>0?82:59;
  if(e.type===49)return e.lateMirrorReady&&e.lateMirror>0?0:45;
  if([42,47,48,50,51,52,54,55,56,57,58,59].includes(e.type))return e.lateWarn>0||e.lateActive>0||e.lateGuardBraced?69:41;
  return 0;
 }
 function eligible(e){
  if(!score(e)||!visibleCombatBody(e))return false;
  const dx=e.x-p.x,dy=e.y-p.y,range=basicAttackReach();
  if(dx*dx+dy*dy>=range*range)return false;
  const line=hero===2?"projectile":true;
  return !targetLineBlocked(p,dx,dy,line);
 }
 function choose(fallback){
  activeTarget=null;if(!selected()||state!=="play"||!fallback)return fallback;
  // Do not abandon an imminent contact threat merely to interrupt a caster.
  const immediate=(fallback.big?27:fallback.type===8?18:fallback.type===6?15:13)+10;
  if(!fallback.frozen&&dist(p,fallback)<immediate)return fallback;
  let best=null,rank=0,distance=Infinity;
  for(const e of enemies){if(!eligible(e))continue;const s=score(e),d=dist(p,e);if(s>rank||s===rank&&d<distance){best=e;rank=s;distance=d;}}
  activeTarget=best;return best||fallback;
 }
 function toggle(on){
  if(state!=="pause"||typeof on!=="boolean"||!open())return false;
  if(on){p.threatPrimaryFocus=true;delete p.guardianPrimaryFocus;delete p.recurringPrimaryFocus;}else reset();
  pauseTab("build");return true;
 }
 function panel(){
  if(!open())return "";
  return `<div class="pause-build-card" style="margin:8px 0"><b>ПРИОРИТЕТ ОБЫЧНОЙ АТАКИ</b><button class="full" aria-pressed="${selected()}" onclick="ThreatPrimaryFocus.toggle(${!selected()})">${selected()?"ПОМЕХИ · ПРИОРИТЕТ":"БЛИЖАЙШАЯ ЦЕЛЬ"}</button><small>Поиск в пределах видимости и дальности: целители, защитники, воры опыта и мобы с преградами. При угрозе ближнего удара или отсутствии помех выбирает ближайшую цель. В плотной толпе фокус может быть опаснее. Другие оружия не меняют цель.</small></div>`;
 }
 function draw(){
  const e=activeTarget;if(!selected()||!eligible(e)||!enemies.includes(e))return;
  const x=X(e.x),y=Y(e.y)-(e.type===46&&e.lateGems?.length?52:42);c.save();c.strokeStyle="#f1ca83";c.lineWidth=1.55;c.beginPath();c.moveTo(x-6,y-5);c.lineTo(x,y+1);c.lineTo(x+6,y-5);c.moveTo(x-4,y-10);c.lineTo(x,y-6);c.lineTo(x+4,y-10);c.stroke();c.restore();
 }
 function confirm(e){if(e!==activeTarget)activeTarget=null;return e;}
 function reset(){activeTarget=null;if(p?.threatPrimaryFocus)delete p.threatPrimaryFocus;}
 GameEvents.on("run:beforeStart",reset);GameEvents.on("enemy:death",e=>{if(e===activeTarget)activeTarget=null;});
 return Object.freeze({score,eligible,selected,choose,confirm,toggle,panel,draw,reset,get target(){return activeTarget;}});
})();
function castCue(kind,target,animate=true,options={}){
 const evolution=options.evolution??(kind==="fire"?p.evoFire:kind==="lightning"?p.evoBolt:kind==="blades"?p.evoBlades:kind==="multishot"?p.evoMulti:isWeaponEvolved(kind));
 const origin=options.origin||{x:p.x,y:p.y};
 GameEvents.emit("weapon:cast",{kind,hero,evolution:!!evolution,origin,target:target?{x:target.x,y:target.y}:null,angle:options.angle??aimAngle(target,origin),radius:options.radius,halfArc:options.halfArc,baseKind:options.baseKind,...(Number.isFinite(options.width)?{width:options.width}:{}),...(options.hammerPhase?{hammerPhase:options.hammerPhase}:{})});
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
 if(hero===7)return "+25 к максимальной дальности и выбору цели оружия. Нити — только по видимым целям; эхо — 90% дальности.";
 if(!isMeleeHero(hero))return "+25 к дальности основной автоатаки и выбору видимой цели оружия";
 const base=basicAttackReach(),next=basicAttackReach(p,hero,p.range+25),extra=Math.round(next-base);
 return "+25 к дальности выбора видимой цели дополнительного оружия"+(extra?"; основной удар +"+extra+" (предел "+meleeReachCaps[hero].cap+")":"; основной удар достиг предела "+meleeReachCaps[hero].cap);
}
function shoot(e,fire=false){return HeroBuilds.basic(e,fire,shootNative);}
function shootNative(e,fire=false,nativeDamage=p.damage,extraPierce=0){
if(!fire&&hero===7){Malkar.weave(e,nativeDamage);return;}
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
 addShot({castKind,evolution:fire?p.evoFire:p.evoMulti,x:p.x,y:p.y,vx:Math.cos(a)*p.projectileSpeed*(hero===3?1.12:1),vy:Math.sin(a)*p.projectileSpeed*(hero===3?1.12:1),...travel,fire,damage:nativeDamage*(fire?(p.evoFire?1.8:1.35):(p.evoMulti?1.35:1))*(hero===3?1.08:1),pierce:(fire?1:p.evoMulti?2:1)+extraPierce,hitTargets:[],kind});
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
 funeralLantern:{flag:"evoFuneralLantern",passive:"crowdGuard",rank:3,name:"Руки забытых",description:"Древний реликварий раскрывается шире: пятая волна и увеличенный радиус; из трещин поднимаются призрачные руки"},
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
// Display-only class vocabulary: the underlying weapon/evolution recipe
// remains the same ID, ranks, stat prerequisite and analytics ledger.
function weaponPresentationName(id,fallback,heroId=hero){
 return id==="multi"&&heroId===7?"Нити":fallback;
}
function evolutionPresentationName(id,heroId=hero){
 return id==="multi"&&heroId===7?"Тайное сплетение":allRunSynergies[id]?.name;
}
function evolutionPresentationDescription(id,heroId=hero){
 return id==="multi"&&heroId===7?"+1 видимая цель; +35% урона главной нити и эха. Дополнительные нити без усиления.":allRunSynergies[id]?.description;
}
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
registerWeapon("gust",{targetRequired:true,fire(target){const evo=isWeaponEvolved("gust"),radius=weaponRadius((72+p.gust*9)*(evo?1.28:1)),moves=[];for(const e of enemies){if(e.dead||ghostPhased(e))continue;const vx=e.x-p.x,vy=e.y-p.y,n=Math.hypot(vx,vy)||1;if(n<radius){hit(e,p.damage*.22*(1+p.gust*.1)*(evo?1.35:1),"gust",{evolution:evo});const ox=e.x,oy=e.y;LocationGeometry.move(map,e,vx/n*(52+p.gust*8)*(evo?1.35:1),vy/n*(52+p.gust*8)*(evo?1.35:1),e.big?24:11);if(moves.length<6&&Math.hypot(e.x-ox,e.y-oy)>1e-6)moves.push({x:ox-p.x,y:oy-p.y,dx:e.x-ox,dy:e.y-oy});particle(e.x,e.y,"#a9c7d2",3);}}p.gustCD=Math.max(1.2,3.5-p.gust*.22);castCue("gust",target,true,{radius,evolution:evo});GameEvents.emit("weapon:areaVisual",{kind:"gust",x:p.x,y:p.y,radius,evolution:evo,moves});}});
registerWeapon("dragon",{targetRequired:false,fire(){DragonCompanion.fire();}});
// Expanded arsenal. Separate active zones are bounded and reset when a run starts.
const weaponZones=[];
GameEvents.on("run:beforeStart",()=>{weaponZones.length=0;});
function placeWeaponZone(zone){if(weaponZones.length>=16)weaponZones.shift();weaponZones.push(zone);}
function zoneHit(kind,x,y,radius,damage,evolution=isWeaponEvolved(kind),hammerPhase){
 // Snapshot the targets; killing a shield caster or boss mustn't invalidate iteration.
 for(const e of enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.y-y)<=radius+(e.big?8:0))hit(e,damage,kind,{evolution});
 castCue(kind,null,false,{origin:{x,y},radius,angle:0,evolution,hammerPhase});
 if(kind==="runeMine"||kind==="boneShield")GameEvents.emit("weapon:areaVisual",{kind,x,y,radius,evolution});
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
   zoneHit(z.kind,z.x,z.y,z.radius,z.damage,z.evolution,"fall");
   if(z.evolution){z.kind="hammerShock";z.arm=.20;z.life=.32;z.radius*=1.35;z.damage*=.52;}
   else continue;
  }else if(z.kind==="hammerShock"&&z.arm<=0){zoneHit("hammer",z.x,z.y,z.radius,z.damage,true,"shock");continue;}
  else if(z.kind==="funeralLantern"&&z.arm<=0&&z.pulses>0){
   const targets=enemies.filter(e=>!e.dead&&!ghostPhased(e)&&Math.hypot(e.x-z.x,e.y-z.y)<=z.radius+(e.big?8:0));
   targets.sort((a,b)=>Math.hypot(a.x-z.x,a.y-z.y)-Math.hypot(b.x-z.x,b.y-z.y));
   const hitOffsets=[];
   for(const e of targets.slice(0,z.maxHits)){const hp=e.hp,dx=e.x-z.x,dy=e.y-z.y;hit(e,z.damage,z.kind,{evolution:z.evolution});if(e.hp<hp)hitOffsets.push({x:dx,y:dy});}
   castCue(z.kind,null,false,{origin:{x:z.x,y:z.y},radius:z.radius,evolution:z.evolution});
   // The original cast/audio and per-target hit events remain unchanged.
   // One visual pulse at the actual locked center/radius, even when empty.
   GameEvents.emit("weapon:lanternVisual",{x:z.x,y:z.y,radius:z.radius,evolution:z.evolution,final:z.pulses===1,hitOffsets});
   z.pulses--;z.arm=.64;if(!z.pulses)continue;
  }
  else if(z.kind==="graveChain"&&z.arm<=0){
   const e=z.target;if(e&&!e.dead&&!ghostPhased(e)&&dist(e,p)<=160&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0)){hit(e,z.damage,"graveChain",{evolution:true});graveChainCue(e,true,true);}
   continue;
  }
  else if(z.kind==="vortexEcho"&&z.arm<=0){vortexPulse(z.x,z.y,z.radius,z.damage,26,true,true);continue;}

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
 let retaliation=null;
 if(evo){const target=autoTarget({x:b.x,y:b.y},[],90);if(target){const hp=target.hp;hit(target,p.damage*.75,"boneShield",{evolution:true});castCue("boneShield",target,false,{origin:{x:b.x,y:b.y},evolution:true,radius:20});if(target.hp<hp)retaliation={x:target.x,y:target.y};}}
 GameEvents.emit("weapon:boneInterceptVisual",{x:b.x,y:b.y,evolution:evo,target:retaliation});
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
function vortexPulse(x,y,radius,damage,force,evo,echo=false){
 const moves=[];
 for(const e of enemies.slice()){
  if(e.dead||ghostPhased(e))continue;const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy);if(d>radius)continue;
  hit(e,damage,"vortex",{evolution:evo});
  if(!e.dead&&!e.big&&!(e.immortalBy&&!e.immortalBy.dead)&&d>1){const move=Math.min(d,force),ox=e.x,oy=e.y;LocationGeometry.move(map,e,dx/d*move,dy/d*move,11);if(Math.hypot(e.x-ox,e.y-oy)>1e-6)moves.push({fromX:ox-x,fromY:oy-y,toX:e.x-x,toY:e.y-y});}
 }
 castCue("vortex",null,false,{origin:{x,y},radius,evolution:evo});
 // One presentation-only cue per actual native pulse. Each endpoint is
 // measured AFTER collision-limited movement; no guessed boss/pull trace.
 GameEvents.emit("weapon:vortexVisual",{x,y,radius,evolution:evo,echo,moves});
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
   castCue("voidBeam",target,offset<=0,{angle,radius:reach,width,evolution:evo});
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
// Preserve the legacy cast/sound event, plus an immutable purely visual
// endpoint snapshot for the physical chain and the later earned echo.
function graveChainCue(e,evolution,echo=false){
 const origin={x:p.x,y:p.y},target={x:e.x,y:e.y};
 castCue("graveChain",e,false,{radius:dist(p,e),evolution});
 GameEvents.emit("weapon:chainVisual",{origin,target,evolution,echo});
}
registerWeapon("graveChain",{
 maxLevel:5,upgrade:{name:"Могильная цепь",description:"Бьёт ближайших врагов на короткой дистанции и ненадолго замедляет обычных врагов. Уровень усиливает цепь"},
 targetRequired:true,fire(){const r=p.graveChain,evo=isWeaponEvolved("graveChain"),reach=105+r*5,used=[];
  for(let i=0;i<2+Math.floor(r/2)+(evo?1:0);i++){const e=autoTarget(p,used,reach);if(!e)break;used.push(e);
   if(LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0))continue;
   hit(e,p.damage*(.90+r*.18),"graveChain",{evolution:evo});
   if(!e.dead&&!e.big&&!(e.immortalBy&&!e.immortalBy.dead))e.chainSlowUntil=Math.max(e.chainSlowUntil||0,time+1.1);
   graveChainCue(e,evo);
   if(evo&&!e.dead)placeWeaponZone({kind:"graveChain",target:e,x:e.x,y:e.y,radius:12,arm:.42,life:.6,damage:p.damage*.48,evolution:true});
  }
  if(used.length)p.graveChainCD=Math.max(2.4,3.8-r*.22);
 }
});
registerWeapon("funeralLantern",{
 maxLevel:5,upgrade:{name:"Погребальный реликварий",description:"Запечатанный реликварий раскрывается рядом с врагом: четыре волны раскалывают землю и ранят ограниченное число целей; уровень усиливает урон"},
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
  if(e.dead||ghostPhased(e)||e.immortalBy&&!e.immortalBy.dead||!visibleSoloAim(e))continue;
  const d=dist(e,p);
  if(d<=reach||d>nearest||LocationGeometry.projectileBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,1))continue;
  target=e;nearest=d;
 }
 if(!target){p.spitPose=null;return;}
 const a=aimAngle(target),speed=p.projectileSpeed*1.25,form=Archanit.stage(p);
 if(!p.spitPose||p.spitPose.fired){p.spitPose={angle:a,at:time};return;}
 p.spitPose.angle=a;if(time-p.spitPose.at<.14)return;
 p.spitPose.fired=true;
 GameEvents.emit("weapon:cast",{kind:"spiderSpit",hero,origin:{x:p.x,y:p.y},target:{x:target.x,y:target.y},angle:a});
 addShot({x:p.x,y:p.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:limit/speed,damage:p.damage*(.91+.045*form),pierce:1,hitTargets:[],kind:"spiderSpit",castKind:"poison",analyticsKind:"spiderSpit",originX:p.x,originY:p.y,basicReach:{height:[25,26,34,15][form],x:p.x,y:p.y,r2:limit*limit}});
 p.spitCD=Math.max(.56,p.rate*2.15)-.14;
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
   if(e.dead||ghostPhased(e)||(e.immortalBy&&!e.immortalBy.dead)||!visibleSoloAim(e))continue;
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
const ordinaryBasicTarget=hero===7?Malkar.target(p,[],p.range):hero===8?Archanit.clawTarget(p):isMeleeHero(hero)?autoTarget(p,[],basicAttackReach(),true):hero===2?autoTarget(p,[],p.range,"projectile"):target;
const basicTarget=ThreatPrimaryFocus.confirm(GuardianTransformations.rangedTarget(GuardianPrimaryFocus.choose(RecurringPrimaryFocus.choose(ThreatPrimaryFocus.choose(ordinaryBasicTarget)))));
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
 if(p[id]&&ArsenalFX.lead[id]&&!ArsenalFX.prepare(id))continue;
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
function tollBellRadius(rank=p.tollBell,evo=isWeaponEvolved("tollBell")){return weaponRadius(48+4*rank+(evo?20:0));}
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
  const burst=ArsenalFX.launch(id,target,evo);
  const strike=(e,k)=>{if(!e.dead){ArsenalFX.impact(id,e);hit(e,base*k,id,{evolution:evo,castKind:sound,analyticsKind:id});}};
  const ray=(a,b)=>burst.rays.push({x:b.x,y:b.y});
  if(id==="tollBell"){
   const radius=tollBellRadius(r,evo);
   burst.radius=radius;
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
   const targets=ArsenalFX.quillTargets(evo);
   for(const e of targets){burst.marks.push({x:e.x,y:e.y});strike(e,1+(1-e.hp/e.max)*(evo?1.8:1));}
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

// Art is decoded once. Simulation owns wind-ups and hit locations. Render never consumes gameplay RNG.
const ArsenalFX=(()=>{
 const art={"tollBell":[92,112,"NCQXAE4/LxUyJBhPFQ0M8Uk2JvzKl1f8SjIb/BsYFbBcQyr8mHhY/HxTKPxHKhb8/Prq/HNNMfz27dn9KCgn3SQbGPw2Jhr80bSQ/IdYJ/xIJgv8zZNJ/Ny3efyqhVr8x6mH/OvZt/yJaEj8VUUxClFHOvlXOiX8aEYo/JdnNfxZKQb8RCEE/DQZBPxoNQn8OhwJ/LiLT/x1Syb8JBQJjzcqJfyPZy/8uHo1/DsaA/xMIwP8CwQB/DQUAvxVLBP8ZzoX/DhKVfk0IhP8qnU4/CsTA/wEAgH8IgwB/BsLAvwUCQP8JBEE/KZpKPz7+vb9GA8LzishGPzpyof8DQgF/BIFAfxrQxj82KtS/F5BI+9ui535Oysb/IZLFvwZEAn78ePN/DYmFy0oMTb4KxwT/Oy3WPzLhyr8NCca6QsKCvxcMgz8r3As/MR6Kvw3VWv5PCIL/DMbC/woFQn6WDYZ/G2ox/qZZSn8cpep/Kp5UfyJZDj8GgwF+NStb/wpHRVweEca/MiJN/wcNEj4UDMZ6SwaDPyYWyj8fUcP/RgWFfzu38n816pn/CMaEvwYHCL8eWVR/GQ8J/zIpnb8PCQS/HdXOPyIWzX8Ig4I+TM6RvwjFAr82suu/Lukif2ri2/8uYQ1/GYrFP3zzW78U05L/D4lErKSnqD5GxIL/IhFCfxEGAT8SDo0/Kd6SfzTkC/8dTsV/FR6kPpsVDn8kVMU/Pbouv1WHAH8mVgV/IxvV/x4XEf8GQYA/FSApfj79sj92adY/fvslPwSDQr8Uz0x/FlGN/z22pX9t4pW/Jt1Sfzntm789+nI/O3Vp/3syXn8nIVu/N6+kvzqy5P8RS0i/JVsR/y5lmr83ceV/XZxbfw8MSj8uJl4/Pv22fxoSjb8lLrL+05bYfwoJSX8dzcG/Ddph/v32Yb9uGgY/ZAvCfynZRr8ptHc/HcrA/zHnGf8mkgH/EsdAvxpVUb87LBK/Gl4hPyqWAj8zphJ/O7WmvyIOQP8Kg0A/PnoqP3ZhRD857dp/aVIBPy3axD8rJVo/FBpePo7FQH86bAu/VQjAvxlk631Z1tV/a9TD/yaYRb9jlAt/dBzDfyFXEX9NzY3/OqXJfwwFwz5jnho/JGttvv1yFX9+/Wz/Hc+IvxnKgP8qDYI/cs2BP380yr8/exX/fCwMPzTTgb8rVYp/Pzubf3ujRD86VME/W9WSvyvMwf9OmJ47kYPAP376S/8gRoD/XiDgvpDGwH8fRwH/bOahv3iwn38vaiW/aGAaP0+hKP9628B/Q==","/wCJAAAB1wAFAgMEBQYC0wAJBwgJCgsMDQ4JD9AADBARBhITFBUWFxgZGgHMAA8bHB0eHyAhIiMgJCIlDiYnygARASgdKSorLCMhKy0uIC8wDCUHyQASMTIzFhQ0NTY3Nzg2OSIUOjsmG8cAEzw9KT4jIjg1P0BALT84NyJBQg5DxwAGREVGBSI3AoUABxtHNyQTSBMBxQAGSUomRjA0B4cABklLORNMTU7FAAU8ER4WRiKJAAVPOVBRUh7FAAVTS1QFE1WJAAUHVlA6QlfFAAVYPUEfHgOEAAAngwAFAjlUWRVQxQAFWkUmW1xdgwACBl5fggAFJzkLYGEUxQAFYj0UWR8LggAMY2QFXBsAAANWV2VmC8UAFTxnZCloCwEbHxMGGR5pXxtqZAsYMAbFABVJa2xcHm0aVBQLBm5vJS9wHh1xSHJyxQAVX3N0MCFvMDNkVAZ1dh5oJncUeHl6TsMAGScDewY0CDclFCEUdSZ1GnUsIAxlXAotMDp8wAAbSX1HVjg9dH4vOjcLV1deDiIeN38kgAkvLyGAcsAAGkpqVoFXJiQ5ODU1S3WCMx0tNFQjWUyDL4Q5AcAAGQKFMlY3NX5HPx4NHg0OBR9uhksLNkAhK4d0wQAZAj01LUdkb2otVSALRYgUiSqKEYsajAs1jVfBABkbP45nBh4UVTVAQDlgj5AvFEcEF4iRXG9vA8IAGIUQkmodHpOUHR04N5U5cYIXlhcXlwhLBnzBABpnHAiGcSYaJjAXJR8Ei5dbmI8ODA6ZmpiCKV++AB4PewZXQVxXBmQwV3EpH1cMghWbBRici26dmp5pghN8ugAiSY5Kn0UGVwpkcTcyHoacHCYMi6ChFoKgcB+CogydBBegFRu3ACQHWKOBEGpvBqSGpR5xDaCMBEamiAmlXpkOEopcSBinFyBxoB8CtQAmB6ipqhp+RR4EpAiWCx0ep3AzeKt6E3ehoqKnRm4ZdRcJMFJXE1cbswAnRKyFqqoTfhEyBn5grW+fBASCKq40r5WEGBh1P7AWEhicbFGQpx4GFLIAKQJKsXNngUFXaj1FRywUHQRcoDqyL7NAtK2CGnYGLrWGEpy2abdpHR2nPLEAKURKU0q4Jh5BCxE9PTBcPZ8pM4A3gh4fN7mIBIt0I5qMpYabiIA+Vx6TPrAALBtsa0pzUFZAQRNwfj1BOmoEM3lVbi81I5Y0ua2GaiMZjIydDGWhgDqfBF5JX6wAL0kCfVlnZ1CNVkE5L2AydJYTbzBROWlAkmotIhJAurtLhJmipQ5GnF46vDqfZaFjAqsAL6k8a0VnBlY0Ky1XLSkUFBVuL0I2KlBLKDNLLVmbvQy7tL4fUiOgBjc6VL9wVBcyd6oAMBu2Z5QEoxMiZDU/NQZ0OgbAsxRGYTR0gQStBBEtN03BiFGZYI9XI2qSLZA2OmSiVbOqADExn2cQkpdWNzWSPZJPV3FvBQa6Izl0pIF5iB2UgTc2NmFRFlGrJD+kBDUUI4cTC3BdQ6kAMTFPhZ97LlA1kn4dZ5I1EVcVIyArfiikMhMObae2gS1gIBeYFVcoewRFKC03L4MkHlUdqAAyG6pnBKpvITk/Z2dvP2dPHIOIUjBqKCgRFa1RUkaMkwQ3vcIMGVd7lwRxaqQtYYomE4zDqAAzPBDEdKozCjhnC58EdGcXOEGKxYMEWQvGsIkOsj6tZQWARse5qyBwknSGcA1+pbC0CG4vfKYANBvIZ8kyRVYzZGd+PUsQqn5kIIoiLT1RQrA2N7o2jcqZMwgtq7yKFHvJe3GBe58fg4AebxoapgAIXzKSpGeAFDk1hGcnEGeSNCsjEQpCf8ufC7enMre0mcwRI4k2PcnJez17ez0tLFGzHqcFAqUANUoQuAQeNzktkpJnqqpndWc1Hs0IKE1NQJ8LeYgwn0s1whUEIs2wgRqze4F7HKSSOC4wHs4KJ6UANAKSz0U5NzVPgZydEGdnBghPZYpqKiPQKJ8dr4+8HZ/Rg8peVLk6pJs6e3sziAyWkj8jsNJVpgA1G9OgdlQ/Z8QEHpoaZ08GF346YT8ViTaTn23U1bcep583slI3uZAvoYN7EZumm1ykamQgDGkbpQA1PJJkN42SZygECHCeVJINVjigsCRlNCgRbdavvq/MDaefxb45sr4LNoccrkKtM1waKDg0NCsHpQAJZ3sdJjVna6QoXIJUKG9vBFWKI0FRUp9t1q+vkcofcc4dt3ov13gkJCNvxSzFK4IZqmc0YSZypQA1B8RwOE9rqp+WORQtNQYGVjRe14PXNwZt2Nna29zd3swdQLlMsogGV4RZNS0j1wUdGig/MKBfpQA1AoVFZ0+4gRFAJDc4NUUEdFSIhM1Wn3mv3+Dd1eHbvtgNb43LwYgLJkFBNyIrIDgKi+J+FD4CpQA1J11kT1MEi34/LS01cAtwSy+PI1ULC6+Rr9jjj9nY3ZHMHSLHwb5QCh8pXkBALTgwsxZLcYJ8pQA1RDJvTyihcpMEfn4RDR8ydBSaedEy15Gvr93fDL7d3s3aRle1vE1GcGAUPltAQCSIhJkFSy/RpQA15C81qAQatqARS6Rwloo9SxTAtXQL3eGv3NTZDOEM4cqRwS82181lHh21m004MmmbnaVxCAswpQA1yEs1fQhFGGo+lE8mty9FRy+/LFZ52q/d27LjDK/YDN3d4MeNteDeMh4010xkV5BVzD6gcR6CpQA2SjJnS3CGdnuTS6eIvW+kODC/eYCv263a2NjZptiv3d+32rK95eDKakUgtcq71gpwGZ2gs0s+G6MANwILZ1pwCYa2kwkSFitAChE1YNCEiebb2ODhr9g72N5M4dnm1ICJzc1FHas3Nbk+lS91C5pxkhdfowA3Sh9PqASGdH4ebVw2EWQkPX6r0Dor59/n44/d49Xj2ZGv2NrYxau5kB0gjY1QLauuFh4IJqGUJgujADfEET+qlLaBajIfLUfigS10MrTNKnKJ3LLX2drU1dqP46/Y4Xkuf7SVBCsuLDMkjYNRJqKXF5wdV6MAN+hLNZSLlEV0BumSdIyUOTVkTcofN1Xn6oS84+Gm4djeoNjYp3R/uY8LOIdgI1cif4okdAaXlwSWogA5B290T6dLBC0/OBQy66e2NWcykK5xalUUrzAwr9sM397MW7KnbEtmTZUIki1GxxlgNGQtNQoJw34WSaEAFTFxksg9toY1ZzgGoRoatjVnESqHHRCCCyAdDavjDN3MzgkJlLYoI81RE4EtFISbPh4LMi1hGguSMGOhADnTb0+Ftig0PxELPXSUWxySkqcwujI9EZNFCy+E4zu0H6BwjLbJKCGyqxOUPySQmHQaVAgtxaAEkh1XoAA6X2dHNVjiBDVnMpc+BHslBJKSVJ5pEaoQKB0d1ofaO+BRCRqLbMnPdD7KOhFqJJaQhhIecUs1lqdqHm6gADtTXJI1xDIGNZKUS3FunLpqZ8kdTBYoPaQogZQNtM0M4WWld5xse4FAYa66caQhoSWi0m4KBDUkbks3HyefADtaCGo1zx41khAGM2QfEuweZx2+UsKqECgop6dwRq+myh9bEhrrbIE4us0MYapQFIqKb4NXcS04Jh1PcAaeAD0HPUUtLZNcNRBwRSkLHqEWfh00RrWwqqoIV6fijHG81WVcpQmLnKPJR9erKhQINRSHhO0lBR2BNTOhkgtoSZ0APTEGpzVPCzU1z1Yfahccl25nkleDQjbPKB0vDYyncbKmW24YpXfS0qNyNKu3KSgtVlmhSG9pcaQ1JHFnKCUanAA+MX4yETXEVzVrMh5WKG6LoQRPqh5NrSPPKB1xp3Btl2C+l3eLEmic0sk4LLl6upMQC4J1Hx4LJXCqNyUohmmznAA/RBMRfk+jNTWBV1aBCgUekHBPKDOwwDCBpw0dHqeGoKB6cHelEpx1nNIoVU1CpnGkMGG6MJt3Cx8aXRSkkoIlfJoAQal1PaQ1TzJPqgQdKJMyR0CSOH4dvkZ/QZOGHlyGCRqLd5AJGHZ3nBic0skUYYpCKqRVfkdBOTCfV5inPzNngh+aAZgAQl9nCBERNapPHGQQn4ynEap+CIFsHq27lRolTBUFPj6QwL6bPrsMDA4MOwwMSLmDTJGaCW2cEgt1GKcLHj04Zx4vWVSYAEIHSpQIPWeqMZQEnw0KJiZXLxQLBD3NfyE3LUdkBqcIhoyUCRqMtotspwRkdHQ2I823MGU6usA+mxagHpqX0oF+JmEwmABDxIyUPTUxyQYyZDdkOD9HRZMEEDVvRldLlOKMhncazoxs7hLOd3elGHZ2GOucPTbHun7J69IofmQECzAzeIIEah1xu3yWACYxPXB9qUtqkj9+ZxAEkwSTCAgdERBHMpZuFbpZM7dMTNR6rb6Pj6aCOxsMDg4WFR8hYLbSdots0pzJk5RFOFULVxqnbiYblAAgB0qoPZJnqs+qEEURPQSnGnFBRmE6h3+rIVY5N0BALTUtgjcilRQ0NjRANzk2ICMg138qBT6+mru7pRqUk+KUgYE9OFVVcQuTAEl9WmdPyGJKzyh7tlcwUCs3LThAjTcURjMEPZJ+UXhgwBqBHMC+FJU+bWwIErtRGW9+FxpkEwqNjTYkIYdRTCoWHoG2gSiBfguifJAASoU9krGxrIV7BhQ5Py1HOFALV0ufBpAUQBRGBgSzEwQoOCkYumk2Gi2ynqBpuqcINpoYdnaPDS+eF7Z0nFEKLThUx2ATJhcotkdHV5AAS6o4yO99b341LRFvV2o9eFU/CxcekDekgX4vGGVMhra2HJa3KjB3EhpxwYiesxjrpY2RE7sei9I0s6HtRjgyOs5qbhM1OBRGMJQoOCePAEtnqM+SNUsyOJQ3T0Vvl349PZSCE5eUgacoV2B4BIzOGh0qaYJWjLsfCqfevhcSmhJFL6aIL3Xt6xeamW17HG8mGik1ggZqHjUkVwQCjgAtAqmSMWcoNap7VWdrn6cGKBEoTx+zBpMeoKdqYBq2GhoKFa5AvoJpwF4SghW0DoIZG3Wlvr51GRkYiySZdNJse2VeC5RLBR1vcFVV0R6OAE1nMTGFqZJnKB1+SqrP7EWkn6d+QWUmHnEeoAtctuKMaQU6dCg1V9E+BSQUVVaHDDuaSJk6pkhoSBl2bMCU0tLitpsRtpS7MB0RJhincguMAE4BU32SxIaqqhB+qkqqRQufBh4EPSYmEzMNcA2Cu4aMJSo3CGxsi1aViJAwnHechi6+DGloZQwSDLOeGHeIHtLSi2wTF4ank5YegR0mBh4tjABOB8SSMR49z6pbqs8oqjKkBA0dpx6CHnC2hp8aHyXAOjMqQrppFcCVPq2Rm9UMpgwODIiRO5jUaBKZiBIYgp3r7hcXjGAeDRqMRpQcBgR0EYsAJBtPMcRET3PPuBDPzyjJjAQICFyCBTMzlodMYWEVUXhgYDBQUAaCHgAIgh4kVzAwhFBgYHiiGXoMO4hCvr6ZlbNwCVsJmg0NcKcZtpSnHYFxHooAMKpTa4Uxc3PPpKnPlA0mBiZgVzJkHpdxE1lZYa63t1JNt016THrAvq27rdWPvo8MjwyDOxsMmZutlZuipdIIBoLuEx8lmMwNhp+WlIF3gYERigAZkkRYxKpzqckyHh0yMqcdRR0eHnETwLphv7+CzQm012arx8csIOnFgukLLOkr6bUsI3+rwrl/gs0YxreVu5VMwLsXXBcJBD0IBmAlceKUGoEYHIgADzGsuKmxPaQ5e4FFBAQmEzqCfw0gICEr6SvH1yMsIjQ4LYc1gi2FNSEtQDciISAUICzpLunptX+83a5MJRqghqegDTIeV1uTlBEbhgAXG2LTqKpEc6RvMlVmIyAhLukUVDdALTUtgz+DQIItC0BALS1APy2NjS01NYUthECDPxYtNS03IVAs6SF/ubS5riYNbXAGGh2Ln4YAD0qo00TPZDYjZiHpUDk4ODeFOAc/LS0/OEAtQII4hEAHjUCSLTYujTWFLQxAQI2NNzdAPzhAQD8tgkAQNzdALSRQICEhubKEJm2nVm2FAA4PhdOqORQhKyQ4QDY2NDaCOQI2NjmGOAlAQDg3QI1AQDdAgo0EZzcu6TaELYJABo03N42NNzeDOAZHODg3NzY2gzcKQC0sLCEsuSMeBkuEABLkcyAiNFQ/ODY2KyvFLsUiNC40gjkKODiSOF1dODc3NjeFjRA2QE82LNc4QC0tQEAtQDeNN4I2ATc2hDcVRzc5NCs0xcU5Njg3OC0tVCsgIFAeB4IAF18GfmQLNzc4Nisr6enHLoDHNC4u6TQ3N4Q4gjcANIM2CTc2Nr01NS2NQC2CQAAthI0INja9vTY0Njc3gjkLNDTFxekuLsW9Njc3gjgFPzjpLscEggAZBzl+LEA3Nzk2Lum118fXvOksx+khLjQ4dHSCNwU2Nr02vb2DNgdAjS1AQI00NoKNAECCjQQ2jTY2vYIuATQ2gjkVLjQiK8erx+ksxTQ0Njc5ODg/NyIrIYIAHAFWNy43Nzk0LsUsILyysqvXf8fHITQ0NzY5Nzk2gjQ4vb0uLjQ2LUBANjcrISEgITY3NECNjTaNNja9LsUuKzQuOTQrIunHq6u81+khKzQ5N3JdODgkNCIngwA4PHRWsDQ5NCzHx8G8ucHKq4C1tcU0NDk3NzQ2Ny40xekuLr0uLTk4OTTHIyOwrkYUVDkijTc3vS40gsUatek0NCIuLCMg17zBwbIgxyErOTldN0cwLjQ8hQA4AmQ0xdcg6dfBvLTdtMG818fpKyI0OTc5Ni4rLum9Lum9vcW1OTYiIiGwg9/UtzpBISI3jTe9Nr3FgukYILXpx9csICyyq7zNtNeyITQ5NC4UIjlVG4gAAwddIteCwUmyucHKvNfXf8fpLjQhLjQuLCzp6cWAiYAuQKo5JCIvE3rf1TvbxiohNMU2vS4u6cW1x4myxbXHIDQgLH/KUre8vNfXq4cgIjRyAYwAMAI0OSvBkdnw2Lwjx8fpLCIUIsU0K9fpgInXiYDFxYRnOVQUYFlN35UM37eEIywrLTaCLhfFtdfHq9ey6dfXICO1IMLg4NDN1yw5NF+SAEVJPDQgr9zczavFLukrOSsrIcUsgLWyvNeJ6ccoEDkiL4SwTUuc1JG3OqvHLD80Ni4uK8fXsqvX1+nHx6t/zbfUucciOTwbmQA+Ajw3OcertKu8qyEh6S7px7yJ14nH5YDPSjkUI0a5RhoqTdTGriAhxzm9vTTptSHX17K8vODQtCDFIjc3JxsboQAyAgc4NzkiK8ertM3g4Lmyude1SqRWVFAjIzIK0HC5roog6X80xbUsf7K816vFLjk2XSdJrgAlGwFfPEBAXXJyXTk3ERQ5IiJWMGkj4DphJCMgLNBAXV05AzwnAhvAABIbais5OVAj6VQjrlYiwsF/IYQByQAQXx40NzQ5L7IgtK6yNsfpfxTLAA9WLDk0KyKrNLXHLNcrIq4nzAANSyE0NCI0K4CK6SHpIHLNAAwbVi80NjnXvCsu6asD0AAJB1U0NjYgNCAiX9IABhtqK8Xpil3WAAM8FCQC/wCHAA=="],"glassBow":[36,112,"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"],"bloodQuill":[102,112,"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"],"starCompass":[101,112,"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"]},cache=new Map();
 const lead={tollBell:.33,glassBow:.22,bloodQuill:.27,starCompass:.31};
 const inks={tollBell:"#ffbf47",glassBow:"#73fbff",bloodQuill:"#ff3755",starCompass:"#c691ff",spiderSpit:"#bcff52"};
 const tau=Math.PI*2,sat=n=>Math.min(1,Math.max(0,n)),out=t=>1-(1-sat(t))**3;
 const point=a=>({x:a.x,y:a.y});
 function icon(id){
  if(cache.has(id))return cache.get(id);
  if(!art[id])return null;
  const [w,h,pal,seq]=art[id],colors=atob(pal),r=atob(seq),v=document.createElement("canvas");
  v.width=w;v.height=h;const g=v.getContext("2d"),im=g.createImageData(w,h);
  let i=0,j=0;
  function put(n){for(let k=0;k<4;k++)im.data[j++]=colors.charCodeAt(4*n+k);}
  while(i<r.length){const n=r.charCodeAt(i++);if(n>=128){const q=r.charCodeAt(i++);for(let z=0;z<n-127;z++)put(q);}else for(let z=0;z<=n;z++)put(r.charCodeAt(i++));}
  if(j!==im.data.length)throw Error("Weapon frame "+id);
  g.putImageData(im,0,0);cache.set(id,v);return v;
 }
 function prepare(id){
  if(!lead[id])return true;
  const winding=p.weaponDraw??={};
  if((p[id+"CD"]||0)>lead[id])return false;
  const target=autoTarget(p,[],p.range,true);
  if(!target){delete winding[id];return false;}
  const q=winding[id]??={id,at:time,span:lead[id],evo:isWeaponEvolved(id)};
  q.origin=point(p);q.target=point(target);q.angle=aimAngle(target);
  // Preview the currently legal Bell radius; level-up/evolution during
  // wind-up can change it, but never changes the original launch timing.
  if(id==="tollBell"){q.evo=isWeaponEvolved(id);q.radius=tollBellRadius(p.tollBell,q.evo);}
  if(id==="bloodQuill")q.marks=quillTargets(q.evo).map(point);
  return time-q.at>=q.span-.0001;
 }
 function quillTargets(evo){
  return enemies.filter(e=>!e.dead&&!ghostPhased(e)&&!(e.immortalBy&&!e.immortalBy.dead)&&dist(p,e)<=p.range&&!LocationGeometry.firstBlock(map,p.x,p.y,e.x-p.x,e.y-p.y,0)).sort((a,b)=>a.hp/a.max-b.hp/b.max).slice(0,2+Math.floor(p.bloodQuill/2)+(evo?2:0));
 }
 function launch(id,e,evo){
  if(p.weaponDraw)delete p.weaponDraw[id];
  const q={id,evo,origin:point(p),target:point(e),angle:aimAngle(e),at:time,rays:[],marks:[],life:id==="tollBell"?.78:.54};
  const list=p.weaponBursts??=[];if(list.length>=12)list.shift();list.push(q);return q;
 }
 function impact(id,e){
  const list=p.weaponSparks??=[];if(list.length>=32)list.shift();
  list.push({...point(e),id,at:time});
 }
 function path(vertices,col,width=1,fill=false){
  c.beginPath();for(let i=0;i<vertices.length;i+=2)c.lineTo(vertices[i],vertices[i+1]);
  if(fill){c.fillStyle=col;c.fill();}else{c.lineWidth=width;c.strokeStyle=col;c.stroke();}
 }
 function orb(x,y,r,col,sy=1){
  if(r<=.01)return;
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,r*sy,0,0,tau);c.fill();
 }
 function halo(x,y,r,col){
  if(r<.1)return;
  const gradient=c.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,col+"a8");gradient.addColorStop(.38,col+"54");gradient.addColorStop(1,col+"00");orb(x,y,r,gradient);
 }
 function prop(id,x,y,h,angle=0,model=null){
  // The destination and pivot remain the approved live prop's footprint.
  // Optional evolved art swaps only the source bitmap, never motion/size.
  const base=icon(id),cv=model||base,w=base.width*h/base.height;
  c.save();c.translate(x,y);c.rotate(angle);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(cv,-w/2,-h/2,w,h);c.restore();
 }
 function streak(x,y,angle,n,col,w){
  if(n<.4)return;
  c.save();c.translate(x,y);c.rotate(angle);
  path([0,0,n*.34,-w,n,0,n*.34,w],col,0,true);
  path([0,0,n*.78,0],"#fffde1",Math.min(w,.9));c.restore();
 }
 function shards(x,y,t,col,n=10,venom=false){
  if(t<0||t>=1||window.gameSettings?.particles===false)return;
  c.save();c.globalAlpha*=1-t*t;
  for(let j=0;j<(window.gameSettings?.graphics==="low"?Math.ceil(n/2):n);j++){
   const a=j*2.39996+.5,d=(13+(j*13%19))*out(t*.72),dx=Math.cos(a)*d,dy=Math.sin(a)*d*.72-12*t+18*t*t;
   if(venom){orb(x+dx,y+dy,1.1+(j%3)*.65,"#54871a");orb(x+dx-.4,y+dy-.7,.7+j%3*.42,col);}
   else streak(x+dx,y+dy,a,3+j%5,col,1.1);
  }c.restore();
 }
 function bell(q,x,y,u,t,col){
  const wind=t<0,angle=wind?-.56*out(u):.46*Math.sin(t*21-1.3)*Math.exp(-4*t);
  const height=q.evo?40:32;
  c.save();c.translate(x,y-48-(wind?13*(1-u):0));c.rotate(angle);
  halo(0,height*.68,22,col);prop(q.id,0,height*.48,height);c.restore();
  if(!wind)shards(x,y-6,t/.53,col,13);
 }
 function bow(q,u,t,col){
  const ox=X(q.origin.x),oy=Y(q.origin.y)-12,a=Math.atan2(.72*Math.sin(q.angle),Math.cos(q.angle));
  const wind=t<0,draw=wind?u:Math.max(0,1-t*15);
  c.save();c.translate(ox,oy);c.rotate(a);c.translate(18-(wind?0:4*Math.sin(t*35)*Math.exp(-10*t)),0);
  halo(0,0,17,col);prop(q.id,0,0,q.evo?46:38);
  path([-4,-17,-4-draw*10,0,-4,17],"#e3ffff",.9);
  if(wind)streak(-4-draw*10,0,0,29,col,2);c.restore();
  for(const z of q.rays||[]){
   const dx=X(z.x)-ox,dy=Y(z.y)-12-oy,n=Math.hypot(dx,dy);
   c.save();c.translate(ox,oy);c.rotate(Math.atan2(dy,dx));
   const k=sat(t/.4);
   c.globalAlpha*=1-k;path([0,0,n,0],"#3fefff66",6*(1-k)+1);
   path([0,0,n,0],"#efffff",1.65*(1-k)+.3);
   for(let j=1;j<=6;j++){
    const at=n*j/7,off=Math.sin(j*4)*k*10;
    path([at-5,off,at,off-2,at+7,off,at,off+2],j%2?col:"#f5fffe",0,true);
   }
   c.restore();
  }
 }
 function quill(q,u,t,col){
  const wind=t<0,k=wind?u:1;
  // The actual evolved card is an open ledger, not a second flying feather.
  // Show one book beside the caster for this existing cast only; the quills
  // on the accepted targets continue to write exactly as before.
  if(q.evo&&typeof MenuIcons!=="undefined"&&q.origin){
   const book=MenuIcons.icon("EbloodQuill");
   if(book){
    const lift=wind?out(u):Math.exp(-5*Math.max(0,t)),size=30+5*lift;
    const bx=X(q.origin.x)+42,by=Y(q.origin.y)-17-5*lift;
    c.save();c.globalAlpha*=wind?.75+.25*lift:sat(1-t/.43);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
    c.drawImage(book,bx-size/2,by-size/2,size,size);c.restore();
   }
  }
  for(const [j,m] of q.marks.entries()){
   const x=X(m.x),y=Y(m.y)-10;
   if(x<-45||x>W+45||y<-50||y>H+40)continue;
   c.save();c.translate(x,y);const spin=k*5.2;
   const tx=-11+20*k,ty=-9+19*k+Math.sin(spin*1.9)*4;
   c.strokeStyle="#660820";c.lineWidth=3.4;c.beginPath();
   for(let z=0;z<=16*k;z++)c.lineTo(-11+20*z/16,-9+19*z/16+Math.sin(9.88*z/16)*4);
   c.stroke();c.lineWidth=1.2;c.strokeStyle="#ffbac1";c.stroke();
   if(j===0||window.gameSettings?.graphics==="high"){
    c.save();c.globalAlpha*=wind?1:sat(1-t*4);
    const h=j?21:34;prop(q.id,tx+h*.42,ty-h*.46-Math.max(0,t)*45,h,.15*Math.sin(spin));c.restore();
   }
   if(!wind){halo(0,0,19,col);streak(-13,12,-.76,35,col,3);streak(12,-10,2.4,28,"#ffabb5",1.2);
    weaponEllipse(0,0,13+7*t,13+7*t,col,1);shards(0,0,t/.38,col,6);}
   c.restore();
  }
 }
 function compass(q,x,y,u,t,col){
  const wind=t<0,a=q.angle+(wind?(1-u)**2*4:0);
  halo(x,y,26,col);
  // Rose of Winds already has a distinct authored upgrade-card model.
  // It is the same eight-spoked artifact and carries no baked ray effects.
  // Keep the original timing, target pivot, scale and actual cuts.
  const model=q.evo&&typeof MenuIcons!=="undefined"?MenuIcons.icon("EstarCompass"):null;
  c.save();c.translate(x,y);c.scale(1,.72);prop(q.id,0,0,(wind?22+18*u:40+14*t)*(q.evo?1.18:1),a,model);
  if(wind)for(let j=0;j<4;j++)streak(0,0,a+j*Math.PI/2,24+5*u,"#ebdeff",1.7);c.restore();
  for(const e of q.rays||[]){
   const dx=X(e.x)-x,dy=Y(e.y)-y,n=Math.hypot(dx,dy);
   c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
   const k=sat(t/.42),w=6*(1-k);
   path([0,0,n*.62,-w,n,0,n*.62,w],"#9250f789",0,true);
   streak(0,0,0,n,col,2.4*(1-k));
   for(let j=0;j<3;j++){const pos=n*(.2+.22*j+.30*k);streak(pos,0,-Math.PI/2,13*(1-k),"#ede3ff",1.4);}
   c.restore();
  }
 }
 function drawCast(q,wind){
  const t=wind?-1:time-q.at,u=wind?sat((time-q.at)/q.span):1;
  const x=X(q.target.x),y=Y(q.target.y),col=inks[q.id];
  c.save();c.lineCap="round";c.lineJoin="round";c.globalAlpha*=wind?.35+.65*out(u):sat((q.life-t)/.26);
  if(q.id==="tollBell")bell(q,x,y,u,t,col);
  if(q.id==="glassBow")bow(q,u,t,col);
  if(q.id==="bloodQuill")quill(q,u,t,col);
  if(q.id==="starCompass")compass(q,x,y,u,t,col);
  c.restore();
 }
 function pose(){
  const q=p.spitPose;if(hero!==8||!q||time-q.at>.33)return null;
  const age=time-q.at,angle=q.angle,dx=Math.cos(angle),dy=Math.sin(angle),dir=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?0:2;
  const lean=age<.14?-out(age/.14):Math.sin((age-.14)*Math.PI/.19);
  return {dir,age,lean,dx,dy,stage:age<.14?0:age<.27?2:3};
 }
 function venom(x,y,r){
  halo(x,y,r*3.1,"#9bef20");
  const shade=c.createRadialGradient(x-.32*r,y-.5*r,.2,x,y,r);shade.addColorStop(0,"#fbffba");shade.addColorStop(.42,"#c1ff12");shade.addColorStop(.78,"#75c400");shade.addColorStop(1,"#254f12");
  orb(x,y,r,shade);orb(x-.28*r,y-.47*r,.22*r,"#ffffed");
 }
 function spit(b,x,y){
  const d=Math.hypot(b.x-b.originX,b.y-b.originY),h=b.basicReach.height;
  const start=sat(d/36),z=(h-12)*(1-start)+Math.sin(sat(d/140)*Math.PI)*6;
  c.save();const offset=(h===15?17:h===34?9:5)*(1-start),a=Math.atan2(b.vy,b.vx);c.translate(x+offset*Math.cos(a),y-z+offset*Math.sin(a)*.72);c.rotate(Math.atan2(.72*b.vy,b.vx));
  const len=Math.min(d+2,29);
  c.fillStyle="#70a92fa6";c.beginPath();c.moveTo(2,-4);c.quadraticCurveTo(-len*.48,-2,-len,1);c.quadraticCurveTo(-len*.54,3,1,4);c.fill();
  if(window.gameSettings?.particles!==false)for(let i=1;i<=5;i++){
   const k=(i*.19+time*2)%1;orb(-k*len,Math.sin(i*8+time*23)*5*k,2.1-k*1.6,i%2?"#cbff59":"#94c835");
  }
  venom(0,0,4.7+.45*Math.sin(time*32));c.restore();
 }
 // The pressure crest is a real ground-plane cue, beneath actors and
 // damage numbers; prop, cast sparks and the other weapons stay above.
 function ground(){
  if(!p)return;
  const drawGround=(q,wind)=>{
   if(q.id!=="tollBell")return;
   const t=wind?-1:time-q.at,u=wind?sat((time-q.at)/q.span):1;
   if(!wind&&t>=q.life)return;
   c.save();c.globalAlpha*=wind?.35+.65*out(u):sat((q.life-t)/.26);
   BellPressureArt.draw(q,X(q.target.x),Y(q.target.y),u,t);c.restore();
  };
  if(p.weaponDraw)for(const q of Object.values(p.weaponDraw))drawGround(q,true);
  if(p.weaponBursts)for(const q of p.weaponBursts)drawGround(q,false);
 }
 function draw(){
  if(!p)return;
  if(p.weaponDraw)for(const q of Object.values(p.weaponDraw))drawCast(q,true);
  if(p.weaponBursts?.length)p.weaponBursts=p.weaponBursts.filter(q=>{if(time-q.at>=q.life)return false;drawCast(q,false);return true;});
  if(p.weaponSparks?.length)p.weaponSparks=p.weaponSparks.filter(v=>{
   const k=(time-v.at)/.4;if(k>=1)return false;
   const x=X(v.x),y=Y(v.y)-11,col=inks[v.id],acid=v.id==="spiderSpit";
   c.save();c.globalAlpha*=1-k;halo(x,y,acid?22:14,col);
   if(acid){orb(x,y+12,14*out(k),"#749929aa",.36);weaponEllipse(x,y+12,15*out(k),6*out(k),col,1.1);}
   shards(x,y,k,col,acid?15:5,acid);c.restore();return true;
  });
  const a=pose();if(!a)return;
  const h=[25,26,34,15][Archanit.stage(p)],offset=h===15?17:h===34?9:5;
  let x=W/2+a.dx*(offset+4*a.lean),y=H/2-h+a.dy*(h===15?10:5);
  // The actual shot can fire during a dash. Preserve its visible head cue
  // without interrupting the dash silhouette or changing attack timing.
  const dash=p.burst>0?AnimationState.dashVisual:null;
  if(dash?.kind===8&&dash.active){
   const dx=dash.direction===1?1:dash.direction===3?-1:0,dy=dash.direction===0?1:dash.direction===2?-1:0;
   const lx=dx*offset*1.14,ly=(-h+dy*(h===15?10:5))*.88,angle=.06*dash.dx;
   x=Math.round(W/2+a.dx*a.lean*3)+lx*Math.cos(angle)-ly*Math.sin(angle);
   y=Math.round(H/2)+lx*Math.sin(angle)+ly*Math.cos(angle);
  }
  c.save();
  if(!p.spitPose.fired)venom(x,y,1.1+a.age*28);
  else{
   if(dash?.kind===8&&dash.active){
    const k=sat((a.age-.14)/.19);
    // Body faces along the dodge; this small release streak follows the actual shot.
    streak(x,y,Math.atan2(.72*a.dy,a.dx),13*(1-k),"#beff3c",1.7*(1-k));
   }
   shards(x,y,(a.age-.14)/.19,"#beff3c",6,true);
  }
  c.restore();
 }
 return Object.freeze({ground,draw,icon,prepare,launch,impact,spit,pose,quillTargets,lead});
})();
