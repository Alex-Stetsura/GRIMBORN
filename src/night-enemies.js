// Late-map combat adapters. All attacks use locked world-space warnings;
// effects are bounded and ordinary support never targets a boss or itself.
const NightHazards=[];
const CenserRules=Object.freeze({radius:38,life:3.8,healing:.45});
const AbyssMarkRules=Object.freeze({duration:2.5,damage:.75});
function nightAllySupport(d){return !!d.support&&d.support!=="weak"&&d.support!=="incense";}
let nightFieldCD=0;
function resetNightHazards(){NightHazards.length=0;nightFieldCD=0;if(p){p.nightSlowUntil=0;p.nightWeakUntil=0;}}
GameEvents.on("run:beforeStart",resetNightHazards);
GameEvents.on("boss:spawn",e=>{if(e.morbiusBoss)resetNightHazards();});
function nightMapType(area,roll){return NightRules.typeFor(area,roll,time);}
function nightBossType(area,wave){return 21+(area-3)*4+(wave-1)%2;}
function nightSpawnCap(type){
 const d=NightRules.defs[type];if(!d)return type;const first=NightRules.roster(NightRules.areaFor(type))[0];
 if(([55,56,57,58,59].includes(type))&&enemies.filter(e=>!e.dead&&!e.big&&e.type===type).length>=2)return first;
 if(d.late&&enemies.filter(e=>!e.dead&&!e.big&&e.type===type).length>=Math.max(1,Math.min(4,Math.floor((enemies.length+1)*.075))))return first;
 if(d.support&&enemies.some(e=>!e.dead&&e.type===type))return first;
 if(d.ranged){let count=0,total=0;for(const e of enemies)if(!e.dead&&!e.big){total++;if(NightRules.defs[e.type]?.ranged)count++;}
  if(count>=Math.min(7+level*2,Math.max(1,Math.floor((total+1)*.14))))return first;}
 return type;
}
function nightForcedAllowed(type){const d=NightRules.defs[type];return !!d&&map===NightRules.areaFor(type)&&(![55,56,57,58,59].includes(type)||enemies.filter(e=>!e.dead&&!e.big&&e.type===type).length<2)&&(!d.support||!enemies.some(e=>!e.dead&&e.type===type));}
function nightFlies(e){return !!((NightRules.defs[e.type]?.fly)||(e.finalGuardian&&["cathedral","abyss"].includes(e.guardianId)));}
const NightRecurringProfiles=Object.freeze(Object.fromEntries([21,22,25,26,29,30,33,34,37,38].map(id=>{
 const d=NightRules.defs[id],moves={
  21:["Грязевой рывок","Прорыв и удар трясины","Хватка утопшего"],22:["Трясинная ловушка","Затягивание в ил","Круг мёртвой воды"],
  25:["Щитовой наскок","Пролом ворот","Казнь легиона"],26:["Осадный болт","Обстрел позиции","Последний залп"],
  29:["Мёртвая процессия","Обряд безмолвия","Последний хор"],30:["Каменное пике","Крючья свода","Падение хора"],
  33:["Крышка саркофага","Погребальная плита","Царский приговор"],34:["Таран колесницы","Костяной разгон","Погребальный натиск"],
  37:["Разлом","Пожирающий разлом","Слом короны"],38:["Взгляд Бездны","Двойной взгляд","Око трона"]
 }[id];return [id,{title:"ВЕЛИКИЙ "+d.name.toUpperCase(),kind:d.kind,names:moves,color:d.color}];
})));
function initNightBoss(e,wave){
 const d=NightRecurringProfiles[e.type];if(!d)return false;
 Object.assign(e,{wave,phase:1,bossKind:"mapRecurring",bossTitle:d.title,guardianProfile:{kind:d.kind,damage:30*diff[level][2],color:d.color,names:d.names},guardianAttackSerial:0,specialZones:[],specialActive:0,specialColor:d.color,warn:0,attackAnim:0});return true;
}
// The recurring Cathedral gargoyle is a flying body, not a lane projectile.
// It climbs along a committed curved flight and strikes only at the visibly
// marked landing point. The original short choir dive is still its close cast.
const GargoyleIntercept=(()=>{
 const R=Object.freeze({warn:1.04,lock:.50,retreat:.52,flight:.56,impact:.16,range:515,radius:31,bend:37});
 const eligible=e=>map===5&&e?.type===30&&e.big&&e.bossKind==="mapRecurring"&&e.wave>=2&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 function sample(e,dt){
  if(e?.type!==30||e.bossKind!=="mapRecurring"||e.wave<2)return;
  if(!eligible(e)){e.gargoyleRetreat=0;return;}
  e.gargoyleRetreat=recurringRetreat(e)?Math.min(R.retreat,(e.gargoyleRetreat||0)+dt):0;
 }
 function point(q,t){const u=1-t;return {x:u*u*q.ox+2*u*t*q.cx+t*t*q.tx,y:u*u*q.oy+2*u*t*q.cy+t*t*q.ty};}
 function safe(e,q,a,remaining){
  // At least one real walking exit must be open before the strike lands.
  const length=Math.min(68,p.speed*nightSlowFactor()*CursedVows.movement()*(Math.max(R.lock,remaining)+R.flight));
  for(const sign of [-1,1]){
   const x=p.x-Math.sin(a)*length*sign,y=p.y+Math.cos(a)*length*sign;
   if(length<40||Math.hypot(x-q.tx,y-q.ty)<=R.radius+12||LocationGeometry.blocked(map,x,y,12)||LocationGeometry.firstBlock(map,p.x,p.y,x-p.x,y-p.y,12))continue;
   if(enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(z=>insideBossZone(z,x,y))))continue;
   return {x,y};
  }
  return null;
 }
 function plan(e,v,remaining){
  if(!eligible(e)||!v||v.n<155||v.n>390)return null;
  const a=Math.atan2(v.y,v.x),speed=Math.hypot(v.x,v.y)*nightSlowFactor()*CursedVows.movement(),lead=Math.min(190,speed*(remaining+R.flight+.025));
  const tx=p.x+Math.cos(a)*lead,ty=p.y+Math.sin(a)*lead,ox=e.x,oy=e.y,far=Math.hypot(tx-ox,ty-oy);
  if(far>R.range||far<160||!pressureAllowed(e,a)||LocationGeometry.blocked(map,tx,ty,R.radius))return null;
  // A ground shadow marks the exact landing; masonry is never hit through.
  // Curve both sides to find one physically legal air path. Ground-only
  // gaps may be overflown, but solid projectile cover clips the attempt.
  for(const sign of [e.wave%2?1:-1,e.wave%2?-1:1]){
   const heading=Math.atan2(ty-oy,tx-ox),q={ox,oy,tx,ty,cx:(ox+tx)/2-Math.sin(heading)*R.bend*sign,cy:(oy+ty)/2+Math.cos(heading)*R.bend*sign,angle:heading,locked:false};
   let prior=point(q,0),clear=true;
   for(let i=1;i<=16;i++){const at=point(q,i/16);if(LocationGeometry.projectileBlock(map,prior.x,prior.y,at.x-prior.x,at.y-prior.y,12)){clear=false;break;}prior=at;}
   if(!clear)continue;
   q.safe=safe(e,q,a,remaining);if(q.safe)return q;
  }
  return null;
 }
 function commit(e,q){e.gargoyleIntercept=q;e.tx=q.tx;e.ty=q.ty;e.specialAngle=q.angle;e.specialOX=q.ox;e.specialOY=q.oy;e.specialZones=[{shape:"disc",x:q.tx,y:q.ty,r:R.radius,t:R.flight,d:R.impact}];}
 function begin(e){
  if((e.gargoyleRetreat||0)<R.retreat)return false;
  const q=plan(e,recurringRetreat(e),R.warn);if(!q)return false;
  commit(e,q);e.specialKind="gargoyleIntercept";e.specialName="КАМЕННОЕ ПИКЕ · ПЕРЕХВАТ";e.specialType=e.phase;
  e.specialDamage=e.guardianProfile.damage*(1+(e.phase-1)*.12);e.specialColor=e.guardianProfile.color;e.specialDuration=R.flight+R.impact;e.specialElapsed=0;e.specialHit=false;e.specialActive=0;e.warnMax=e.warn=R.warn;e.attackAnim=0;e.gargoyleRetreat=0;e.gargoyleLift=0;
  e.guardianAttackSerial++;GameEvents.emit("boss:warn",e);return true;
 }
 function cancel(e){e.gargoyleIntercept=null;e.gargoyleLift=0;e.warn=e.specialActive=e.attackAnim=0;e.specialZones=[];e.attack=.9;}
 function aim(e,remaining){
  if(!eligible(e)){cancel(e);return false;}
  if(e.gargoyleIntercept.locked)return true;
  const q=plan(e,recurringRetreat(e),Math.max(R.lock,remaining));
  if(q)commit(e,q);
  if(remaining<=R.lock)e.gargoyleIntercept.locked=true;
  return true;
 }
 function advance(e,dt){
  if(!eligible(e)||!e.gargoyleIntercept){cancel(e);return;}
  const q=e.gargoyleIntercept,to=Math.min(e.specialDuration,e.specialElapsed+dt),t=Math.min(1,to/R.flight),next=point(q,t);
  // Same real airborne body; do not jump across newly obstructed masonry.
  if(LocationGeometry.projectileBlock(map,e.x,e.y,next.x-e.x,next.y-e.y,12)){cancel(e);return;}
  e.x=next.x;e.y=next.y;e.gargoyleLift=52*Math.sin(Math.PI*t);
  const zone=e.specialZones[0];
  if(to>=R.flight){
   if(!zone.fired){zone.fired=true;particle(q.tx,q.ty,e.specialColor,9);}
   if(!e.specialHit&&insideBossZone(zone,p.x,p.y)&&!LocationGeometry.firstBlock(map,q.tx,q.ty,p.x-q.tx,p.y-q.ty,0)){
    e.specialHit=true;takeDamage(e.specialDamage,{sourceType:e.type,sourceTitle:e.bossTitle,sourceBig:true,x:q.tx,y:q.ty,kind:"boss-special",sourceBoss:e});
   }
  }
  e.specialElapsed=to;e.specialActive=Math.max(0,e.specialDuration-to);e.attackAnim=e.specialActive;
  if(e.specialActive===0){e.gargoyleLift=0;e.gargoyleIntercept=null;}
 }
 GameEvents.on("guardian:arena",()=>{for(const e of enemies)if(e.gargoyleIntercept){e.gargoyleIntercept=null;e.gargoyleLift=0;}});
 return Object.freeze({eligible,sample,begin,aim,advance,plan,point});
})();
// The incense is a physical world field, not a lingering player debuff.
function nightCenserFieldFactor(player=p){
 if(map!==5||morbiusFight||!player)return 1;
 return NightHazards.some(q=>q.kind==="incense"&&q.life>0&&dist(player,q)<=q.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,player.x-q.x,player.y-q.y,0))?CenserRules.healing:1;
}
function nightSlowFactor(){return map>=3&&time<(p.nightSlowUntil||0)&&!(p.burst>0)?.76:1;}
function nightPlayerDamageFactor(){return map===7&&time<(p.nightWeakUntil||0)?AbyssMarkRules.damage:1;}
function nightEnemyDamageFactor(e){return e&&!e.big&&time<(e.nightRallyUntil||0)?1.20:1;}
function nightEnemyProtection(e,damage){
 if(!e||e.big)return damage;
 if(time<(e.nightWardUntil||0))damage*=.70;
 if(time<(e.nightShieldUntil||0)&&e.nightShield>0){const blocked=Math.min(damage,e.nightShield);e.nightShield-=blocked;damage-=blocked;}
 return Math.max(0,damage);
}
function nightValidAlly(e,o,d,range=d.range){
 if(!o||o===e||o.dead||o.big||!NightRules.defs[o.type]||NightRules.defs[o.type].support||o.encounterId||dist(e,o)>range||LocationGeometry.firstBlock(map,e.x,e.y,o.x-e.x,o.y-e.y,0))return false;
 if(d.support==="heal")return o.hp>0&&o.hp<o.max*.80&&time>=(o.nightHealLock||0);
 if(d.support==="ward")return time>=(o.nightWardUntil||0);
 if(d.support==="rally")return time>=(o.nightRallyUntil||0);
 if(d.support==="shield")return time>=(o.nightShieldUntil||0);
 return false;
}
function nightChooseAlly(e,d,range=d.range){
 let best=null,score=Infinity;for(const o of enemies)if(nightValidAlly(e,o,d,range)){const q=d.support==="heal"?o.hp/o.max:dist(o,p);if(q<score){score=q;best=o;}}return best;
}
function nightSupportCancel(e){e.nightWarn=0;e.nightSupportTarget=null;e.attackAnim=0;e.nightCD=2.2;}
function nightSupportCast(e,d){
 const o=e.nightSupportTarget;if(!enemies.includes(o)||!nightValidAlly(e,o,d)){nightSupportCancel(e);return;}
 let amount=0;
 if(d.support==="heal"){amount=Math.min(60,o.max*.18,o.max-o.hp);if(amount<=0){nightSupportCancel(e);return;}o.hp+=amount;o.nightHealLock=time+5;GameEvents.emit("enemy:heal",{source:e,enemy:e,target:o,amount,x:o.x,y:o.y});}
 else if(d.support==="ward")o.nightWardUntil=time+3.1;
 else if(d.support==="rally")o.nightRallyUntil=time+3;
 else if(d.support==="shield"){amount=Math.min(40,o.max*.20);o.nightShield=amount;o.nightShieldUntil=time+4;}
 e.nightSupportFX=.45;e.attackAnim=.45;e.nightCD=d.cool;e.attackKind="night-"+d.kind;
 GameEvents.emit("enemy:attack",e);GameEvents.emit("enemy:support",{source:e,target:o,kind:d.support,amount,x:o.x,y:o.y});
}
GameEvents.on("enemy:death",e=>{if(map<3)return;for(const s of enemies)if(s.nightWarn>0&&s.nightSupportTarget===e)nightSupportCancel(s);if(e.nightSupportTarget)nightSupportCancel(e);});
function nightAim(e,d,target,serial){
 e.nightOX=e.x;e.nightOY=e.y;e.nightAimX=target.x;e.nightAimY=target.y;e.nightTX=target.x;e.nightTY=target.y;
 e.nightAngle=Math.atan2(target.y-e.y,target.x-e.x);
 if(nightAllySupport(d)){e.nightSupportTarget=target;e.nightZones=[];}
 else if(d.dash){
  const [length,width]=({mudLunge:[112,16],shieldRush:[115,22],choirDive:[143,13],chariotCharge:[147,19],shadowLunge:[146,11]})[d.kind];
  const dx=Math.cos(e.nightAngle)*length,dy=Math.sin(e.nightAngle)*length,wall=d.fly?null:LocationGeometry.firstBlock(map,e.x,e.y,dx,dy,11),f=wall?Math.max(0,wall.t-.002):1;
  e.nightTX=e.x+dx*f;e.nightTY=e.y+dy*f;e.nightZones=[{shape:"strip",x:e.x,y:e.y,a:e.nightAngle,len:length*f,w:width,t:0,d:.5}];
 }else {
  e.nightZones=NightRules.attack(d.kind,1,e,target,serial);
  if(Object.hasOwn(e,"nightPhysicalDuration"))delete e.nightPhysicalDuration;
  if(map===4&&d.kind==="siegeBolt"&&typeof FortressSiege!=="undefined"){
   e.nightPhysicalDuration=Math.max(...e.nightZones.map(q=>q.t+q.d));
   e.nightZones=FortressSiege.clip(d.kind,e.nightZones,e,map);
  }
 }
 e.attackTX=e.nightTX;e.attackTY=e.nightTY;
}
function nightStart(e,d,target){
 e.nightKind=d.kind;e.nightWarn=e.nightWarnMax=d.warn;e.nightElapsed=0;e.nightActive=0;e.nightHit=false;
 nightAim(e,d,target,e.nightSerial||0);
 e.nightSerial=(e.nightSerial||0)+1;e.attackAnim=d.warn;e.attackKind="night-"+d.kind+"-warn";GameEvents.emit("enemy:attack",e);
}
function nightAimReachable(e,d){
 // Physical siege cover clips marked strips exactly as before; flying
 // creatures retain their over-terrain attack identity.
 return OrdinaryAim.reachable(e,p,d.range,!d.fly&&d.kind!=="siegeBolt");
}
function nightField(q,d,e){
 if(!d.field)return;
 if(d.field==="incense"){
  if(map!==5||e.dead||e.big||LocationGeometry.firstBlock(map,e.x,e.y,q.x-e.x,q.y-e.y,0)||dist(e,q)>d.range)return;
  for(let i=NightHazards.length-1;i>=0;i--)if(NightHazards[i].kind==="incense")NightHazards.splice(i,1);
  if(NightHazards.length>=24)NightHazards.shift();
  NightHazards.push({kind:"incense",x:q.x,y:q.y,radius:CenserRules.radius,life:CenserRules.life,maxLife:CenserRules.life,damage:0,color:d.color});
  GameEvents.emit("enemy:incense",{source:e,x:q.x,y:q.y,radius:CenserRules.radius,life:CenserRules.life});return;
 }
 const radius=q.r||18,life=d.field==="bog"?2.7:d.field==="venom"?2.5:d.field==="ember"?2.8:2.1;
 if(NightHazards.length>=24)NightHazards.shift();
 NightHazards.push({kind:d.field,x:q.x,y:q.y,radius,life,maxLife:life,damage:d.field==="bog"?0:e.damage*.43});
}
function nightHurt(e,d){
 if(d.support==="incense")return;
 if(d.support==="weak"){
  // The actual locked sign was hit. A dash/protected frame avoids this one
  // attempt, and an existing mark never stacks or renews its remaining time.
  if(map!==7||e.dead||p.hp<=0||p.inv>0||p.burst>0||time<(p.nightWeakUntil||0))return;
  if(!Number.isFinite(e.nightTX)||!Number.isFinite(e.nightTY)||Math.hypot(e.nightTX-e.x,e.nightTY-e.y)>d.range||LocationGeometry.firstBlock(map,e.x,e.y,e.nightTX-e.x,e.nightTY-e.y,0))return;
  p.nightWeakUntil=time+AbyssMarkRules.duration;GameEvents.emit("enemy:void-mark",{source:e,until:p.nightWeakUntil,damage:AbyssMarkRules.damage});return;
 }
 takeDamage(e.damage*(d.dash?1.18:1.04)*nightEnemyDamageFactor(e),{sourceType:e.type,x:e.nightOX,y:e.nightOY,kind:"night-"+d.kind});
}
function nightAdvance(e,d,dt){
 const from=e.nightElapsed,to=Math.min(e.nightDuration,from+dt);
 for(const q of e.nightZones){
  if(q.t>to||q.t+q.d<from)continue;
  if(!q.fired){q.fired=true;if(d.field)nightField(q,d,e);}
  if(!e.nightHit&&insideBossZone(q,p.x,p.y)&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)&&!(map===4&&d.kind==="siegeBolt"&&FortressSiege.blockedStrip(d.kind,q,e.nightOX,e.nightOY,p))){
   e.nightHit=true;nightHurt(e,d);
  }
 }
 e.nightElapsed=to;e.nightActive=Math.max(0,e.nightDuration-to);
}
// A committed dash is a physical, visibly marked lane. External force after
// lock must not silently translate that lane into previously unmarked ground.
const nightDashPosition=new WeakMap();
function nightDashDisplaced(e,x,y){return Math.hypot(e.x-x,e.y-y)>1e-4;}
function nightDashCancel(e,cd){
 e.nightWarn=e.nightDash=e.nightActive=e.attackAnim=0;e.nightZones=[];e.nightCD=cd;nightDashPosition.delete(e);
}
function nightCast(e,d){
 e.nightWarn=0;e.nightCD=d.cool;e.attackAnim=.42;e.attackKind="night-"+d.kind;
 if(nightAllySupport(d)){nightSupportCast(e,d);return;}
 GameEvents.emit("enemy:attack",e);
 if(d.support==="incense"){e.nightSupportFX=.45;e.attackAnim=.45;}
 if(d.dash){
  const q=e.nightZones[0];e.nightDashSpeed=e.speed*2.45;e.nightDash=q.len/e.nightDashSpeed;e.nightDashHit=false;
  e.nightActive=e.nightDash;e.nightDuration=e.nightDash;nightDashPosition.set(e,{x:e.x,y:e.y});return;
 }
 e.nightDuration=e.nightPhysicalDuration||Math.max(0,...e.nightZones.map(q=>q.t+q.d));e.nightElapsed=0;e.nightActive=e.nightDuration;nightAdvance(e,d,0);
}
function nightDashStep(e,d,dt){
 const expected=nightDashPosition.get(e);
 if(expected&&nightDashDisplaced(e,expected.x,expected.y)){nightDashCancel(e,Math.max(e.nightCD,OrdinaryAim.retry));return;}
 const step=Math.min(dt,e.nightDash)*e.nightDashSpeed,ox=e.x,oy=e.y,dx=Math.cos(e.nightAngle)*step,dy=Math.sin(e.nightAngle)*step;
 if(d.fly){e.x+=dx;e.y+=dy;}else LocationGeometry.move(map,e,dx,dy,11);
 if(expected){expected.x=e.x;expected.y=e.y;}
 if(!e.nightDashHit&&cavePointSegment(p.x,p.y,ox,oy,e.x,e.y)<e.nightZones[0].w&&!LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0)){e.nightDashHit=true;nightHurt(e,d);}
 e.nightDash=Math.max(0,e.nightDash-dt);e.nightActive=e.nightDash;e.nightElapsed=e.nightDuration-e.nightDash;
 if(!e.nightDash)nightDashPosition.delete(e);
}
function nightTick(e,dt){
 const d=NightRules.defs[e.type];if(e.dead||e.big||!d||map<3)return;
 e.nightCD=Math.max(0,(e.nightCD??(1.8+(e.shootCD||1.5)))-dt);e.nightSupportFX=Math.max(0,(e.nightSupportFX||0)-dt);
 if(e.nightWarn>0&&(d.support==="incense"||d.support==="weak")&&e.frozen>0){nightSupportCancel(e);e.nightZones=[];return;}
 if(e.nightWarn>0&&nightAllySupport(d)){
  const o=e.nightSupportTarget;if(e.frozen>0||!enemies.includes(o)||!nightValidAlly(e,o,d)){nightSupportCancel(e);return;}
  e.nightTX=o.x;e.nightTY=o.y;
 }else if(!e.nightWarn&&!e.nightSupportFX)e.nightSupportTarget=null;
}
// The broad tomb slab needs a slightly earlier visible commitment for a normal walking escape.
function nightAimTracking(e){return e.type===33?e.nightWarn>.62:OrdinaryAim.tracking(e.nightWarn);}
function moveNight(e,dt,n,vx,vy){
 const d=NightRules.defs[e.type];if(!d||e.big||map<3){localMove(e,dt,n,vx,vy);return;}
 e.nightKind=d.kind;
 if(e.nightDash>0){nightDashStep(e,d,dt);return;}
 if(e.nightWarn>0){
  if(!nightAllySupport(d)&&nightAimTracking(e)){
   if(!nightAimReachable(e,d)){e.nightWarn=0;e.attackAnim=0;e.nightZones=[];e.nightCD=OrdinaryAim.retry;return;}
   if(e.nightAimX!==p.x||e.nightAimY!==p.y||e.nightOX!==e.x||e.nightOY!==e.y)nightAim(e,d,p,(e.nightSerial||1)-1);
  }else if(d.dash&&nightDashDisplaced(e,e.nightOX,e.nightOY)){nightDashCancel(e,OrdinaryAim.retry);return;}
  e.nightWarn=Math.max(0,e.nightWarn-dt);if(e.nightWarn===0)nightCast(e,d);return;
 }
 if(e.nightActive>0){nightAdvance(e,d,dt);return;}
 if(e.nightCD<=0){
  if(nightAllySupport(d)){let ally=nightChooseAlly(e,d);if(ally){nightStart(e,d,ally);return;}}
  else if(n<d.range&&n>22&&nightAimReachable(e,d)&&enemies.reduce((s,o)=>s+(!o.dead&&o.type===e.type&&(o.nightWarn>0||o.nightActive>0)?1:0),0)<2){nightStart(e,d,p);return;}
 }
 if(typeof FortressSiege!=="undefined"&&FortressSiege.hold(e))return;
 if(nightAllySupport(d)||d.support==="incense"){
  const ally=nightAllySupport(d)?nightChooseAlly(e,d,220):null;
  if(ally&&dist(e,ally)>100){const dx=ally.x-e.x,dy=ally.y-e.y,len=Math.hypot(dx,dy)||1;e.x+=dx/len*e.speed*dt;e.y+=dy/len*e.speed*dt;}
  else if(n<90){e.x-=vx*e.speed*dt*.8;e.y-=vy*e.speed*dt*.8;}else if(n>150){e.x+=vx*e.speed*dt*.65;e.y+=vy*e.speed*dt*.65;}
 }else if(d.ranged){const gap=Math.min(135,d.range*.72),f=n>gap?1:n<gap-26?-.6:0;e.x+=vx*e.speed*dt*f;e.y+=vy*e.speed*dt*f;}
 else if(d.fly){const side=(Math.floor(time*1.6+(e.flankLane||0)*.4)%2)?1:-1;const rad=n>95?1:n<62?-.5:.15,dx=vx*rad-vy*side*.73,dy=vy*rad+vx*side*.73,len=Math.hypot(dx,dy)||1;e.x+=dx/len*e.speed*dt;e.y+=dy/len*e.speed*dt;}
 else localMove(e,dt,n,vx,vy);
}
function updateNightHazards(dt){
 if(map<3||morbiusFight){resetNightHazards();return;}
 nightFieldCD=Math.max(0,nightFieldCD-dt);let write=0,strongest=null;
 for(const q of NightHazards){
  q.life-=dt;if(q.life<=0)continue;NightHazards[write++]=q;
  if(dist(p,q)<q.radius&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){
   if(q.kind==="incense")continue;
   if(q.kind==="bog")p.nightSlowUntil=Math.max(p.nightSlowUntil||0,time+.4);
   else if(!strongest||q.damage>strongest.damage)strongest=q;
  }
 }
 NightHazards.length=write;
 if(strongest&&nightFieldCD<=0&&p.inv<=0){nightFieldCD=.7;takeDamage(strongest.damage,{sourceType:strongest.kind==="venom"?23:strongest.kind==="ember"?27:35,x:strongest.x,y:strongest.y,kind:"night-"+strongest.kind});}
}
for(const [id,d] of Object.entries(NightRules.defs))EnemyTypes.register(Number(id),{stats:t=>[d.stats[0]*(1+.28*clamp(t/900,0,1)),d.stats[1],d.stats[2]*(1+.22*clamp(t/900,0,1))],bossSpeed:Math.min(62,d.stats[1]+6),move:d.late?(...a)=>LateSpecies.move(...a):moveNight,tick:d.late?(...a)=>LateSpecies.tick(...a):nightTick});
