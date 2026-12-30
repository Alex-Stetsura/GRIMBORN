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
 const d=NightRules.defs[type];if(!d)return type;const first=21+Math.floor((type-21)/4)*4;
 if(d.support&&enemies.some(e=>!e.dead&&e.type===type))return first;
 if(d.ranged){let count=0,total=0;for(const e of enemies)if(!e.dead&&!e.big){total++;if(NightRules.defs[e.type]?.ranged)count++;}
  if(count>=Math.min(7+level*2,Math.max(1,Math.floor((total+1)*.14))))return first;}
 return type;
}
function nightForcedAllowed(type){const d=NightRules.defs[type];return !!d&&map===3+Math.floor((type-21)/4)&&(!d.support||!enemies.some(e=>!e.dead&&e.type===type));}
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
  if(!e.nightHit&&insideBossZone(q,p.x,p.y)&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){
   e.nightHit=true;nightHurt(e,d);
  }
 }
 e.nightElapsed=to;e.nightActive=Math.max(0,e.nightDuration-to);
}
function nightCast(e,d){
 e.nightWarn=0;e.nightCD=d.cool;e.attackAnim=.42;e.attackKind="night-"+d.kind;
 if(nightAllySupport(d)){nightSupportCast(e,d);return;}
 GameEvents.emit("enemy:attack",e);
 if(d.support==="incense"){e.nightSupportFX=.45;e.attackAnim=.45;}
 if(d.dash){
  const q=e.nightZones[0];e.nightDashSpeed=e.speed*2.45;e.nightDash=q.len/e.nightDashSpeed;e.nightDashHit=false;
  e.nightActive=e.nightDash;e.nightDuration=e.nightDash;return;
 }
 e.nightDuration=e.nightPhysicalDuration||Math.max(0,...e.nightZones.map(q=>q.t+q.d));e.nightElapsed=0;e.nightActive=e.nightDuration;nightAdvance(e,d,0);
}
function nightDashStep(e,d,dt){
 const step=Math.min(dt,e.nightDash)*e.nightDashSpeed,ox=e.x,oy=e.y,dx=Math.cos(e.nightAngle)*step,dy=Math.sin(e.nightAngle)*step;
 if(d.fly){e.x+=dx;e.y+=dy;}else LocationGeometry.move(map,e,dx,dy,11);
 if(!e.nightDashHit&&cavePointSegment(p.x,p.y,ox,oy,e.x,e.y)<e.nightZones[0].w&&!LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0)){e.nightDashHit=true;nightHurt(e,d);}
 e.nightDash=Math.max(0,e.nightDash-dt);e.nightActive=e.nightDash;e.nightElapsed=e.nightDuration-e.nightDash;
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
function moveNight(e,dt,n,vx,vy){
 const d=NightRules.defs[e.type];if(!d||e.big||map<3){localMove(e,dt,n,vx,vy);return;}
 e.nightKind=d.kind;
 if(e.nightDash>0){nightDashStep(e,d,dt);return;}
 if(e.nightWarn>0){
  if(!nightAllySupport(d)&&OrdinaryAim.tracking(e.nightWarn)){
   if(!nightAimReachable(e,d)){e.nightWarn=0;e.attackAnim=0;e.nightZones=[];e.nightCD=OrdinaryAim.retry;return;}
   if(e.nightAimX!==p.x||e.nightAimY!==p.y||e.nightOX!==e.x||e.nightOY!==e.y)nightAim(e,d,p,(e.nightSerial||1)-1);
  }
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
for(const [id,d] of Object.entries(NightRules.defs))EnemyTypes.register(Number(id),{stats:t=>[d.stats[0]*(1+.28*clamp(t/900,0,1)),d.stats[1],d.stats[2]*(1+.22*clamp(t/900,0,1))],bossSpeed:Math.min(62,d.stats[1]+6),move:moveNight,tick:nightTick});
