// Themed enemy pool and bounded environmental damage for cave/village.
const MapEnemyNames=Object.freeze({8:"Пещерный тролль",9:"Кислотный слизень",10:"Кровавый зомби",11:"Голодный мертвец",12:"Оторванная рука",13:"Каменный голем-метатель",14:"Пещерная горгулья",15:"Пещерный паук",16:"Слепой охотник",17:"Кристальный страж",18:"Грибной заразитель",20:"Грибной шаман-целитель",41:"Звонарь могил",42:"Гробовщик-заслонщик",43:"Праховик",44:"Ночной вылазчик",60:"Моровой кадильщик",...Object.fromEntries(Object.entries(NightRules.defs).map(([id,d])=>[id,d.name]))});
const AcidTrails=[];
let acidNextHit=0;
function resetMapEnemyHazards(){AcidTrails.length=0;acidNextHit=0;}
GameEvents.on("run:beforeStart",resetMapEnemyHazards);
GameEvents.on("boss:spawn",e=>{if(e.morbiusBoss)resetMapEnemyHazards();});
function mapMobType(area,roll){if(area===2&&time>=VillageCenser.R.minTime&&roll>=.375&&roll<.39)return 60;return area===1?caveMobType(roll,time):area===2?(time<150?(roll<.72?10:11):(time<240?(roll<.61?10:roll<.85?11:41):(time<360?(roll<.52?10:roll<.75?11:roll<.87?41:42):time<480?(roll<.45?10:roll<.67?11:roll<.78?41:roll<.89?42:43):(roll<.39?10:roll<.60?11:roll<.70?41:roll<.80?42:roll<.90?43:44)))):area>=3?nightMapType(area,roll):null;}
function mapBossType(area,wave){return area===1?[8,9][(wave-1)%2]:area===2?[10,11][(wave-1)%2]:area>=3?nightBossType(area,wave):null;}
function localMove(e,dt,n,vx,vy){
 if(e.big){if(n>24){e.x+=vx*e.speed*dt;e.y+=vy*e.speed*dt;}return;}
 moveFlankingMelee(e,dt,n,vx,vy);
}
function moveTroll(e,dt,n,vx,vy){
 if(e.big){localMove(e,dt,n,vx,vy);return;}
 e.slamCD=Math.max(0,(e.slamCD??2.3)-dt);
 if(e.slamWarn>0){
  if(OrdinaryAim.tracking(e.slamWarn)){
   if(!OrdinaryAim.reachable(e,p,85)){e.slamWarn=0;e.attackAnim=0;e.slamCD=OrdinaryAim.retry;return;}
   e.slamX=p.x;e.slamY=p.y;
  }
  e.slamWarn=Math.max(0,e.slamWarn-dt);
  if(e.slamWarn===0){e.slamCD=3.6;e.attackAnim=.4;e.attackKind="troll-slam";e.attackTX=e.slamX;e.attackTY=e.slamY;
   GameEvents.emit("enemy:attack",e);
   if(Math.hypot(p.x-e.slamX,p.y-e.slamY)<34&&!LocationGeometry.firstBlock(map,e.slamX,e.slamY,p.x-e.slamX,p.y-e.slamY,0))takeDamage(e.damage*1.35,e);}
  return;
 }
 if(e.slamCD<=0&&n<85&&OrdinaryAim.reachable(e,p,85)){e.slamX=p.x;e.slamY=p.y;e.slamWarn=e.slamWarnMax=.9;e.attackAnim=.9;return;}
 localMove(e,dt,n,vx,vy);
}
// The Blood Village's hungry ghoul has a genuine short claw tether. It
// tracks during preparation, commits during the final readable warning,
// then can drag only a player who actually accepts contact-sized damage.
// Assigned witnesses/encounters and recurring bosses keep their own rules.
const VillageGrabRules=Object.freeze({range:94,min:26,width:12,warn:.98,cool:6,recover:.32,pull:24,space:18,maxActive:1,minTime:75});
function villageGrabOrdinary(e){return map===2&&e.type===11&&!e.big&&!e.dead&&!e.elite&&!e.encounterId&&!e.storyConsequence&&e.witnessIndex===undefined;}
function villageGrabAim(e){e.villageGrabOX=e.x;e.villageGrabOY=e.y;e.villageGrabTX=p.x;e.villageGrabTY=p.y;e.attackTX=p.x;e.attackTY=p.y;}
function villageGrabCancel(e){e.villageGrabWarn=0;e.villageGrabFX=0;e.attackAnim=0;e.villageGrabCD=OrdinaryAim.retry;}
function villageGrabTick(e,dt){
 if(!villageGrabOrdinary(e))return;
 e.villageGrabCD=Math.max(0,(e.villageGrabCD??(1.7+(e.shootCD||1.5)))-dt);
 e.villageGrabFX=Math.max(0,(e.villageGrabFX||0)-dt);
 if(e.villageGrabWarn>0&&e.frozen>0)villageGrabCancel(e);
}
function villageGrabCast(e){
 const d=VillageGrabRules,x=e.villageGrabOX,y=e.villageGrabOY,tx=e.villageGrabTX,ty=e.villageGrabTY;
 e.villageGrabWarn=0;e.villageGrabCD=d.cool;e.villageGrabFX=d.recover;e.attackAnim=d.recover;e.attackKind="village-grab";e.villageGrabLanded=false;e.villageGrabPullX=tx;e.villageGrabPullY=ty;
 // Only the actual committed capsule and unobstructed line may hit. Damage
 // and dodge/invulnerability are the ordinary authoritative player rules.
 if(cavePointSegment(p.x,p.y,x,y,tx,ty)<=d.width&&!LocationGeometry.firstBlock(map,x,y,p.x-x,p.y-y,0)){
  const hp=p.hp,px=p.x,py=p.y;
  takeDamage(e.damage,{sourceType:e.type,x,y,kind:"village-grab"});
  if(p.hp<hp&&p.hp>0&&!e.dead&&!(p.burst>0)){
   const dx=e.x-p.x,dy=e.y-p.y,n=Math.hypot(dx,dy),step=Math.max(0,Math.min(d.pull,n-d.space));
   if(step>0)LocationGeometry.move(map,p,dx/(n||1)*step,dy/(n||1)*step,12);
   e.villageGrabLanded=true;e.villageGrabHitX=px;e.villageGrabHitY=py;e.villageGrabPullX=p.x;e.villageGrabPullY=p.y;
  }
 }
 e.attackTX=tx;e.attackTY=ty;GameEvents.emit("enemy:attack",e);
 GameEvents.emit("enemy:village-grab",{source:e,landed:e.villageGrabLanded,x,y,tx,ty,pullX:e.villageGrabPullX,pullY:e.villageGrabPullY});
}
function moveVillageGhoul(e,dt,n,vx,vy){
 if(!villageGrabOrdinary(e)){localMove(e,dt,n,vx,vy);return;}
 const d=VillageGrabRules;
 if(e.villageGrabWarn>0){
  if(OrdinaryAim.tracking(e.villageGrabWarn)){
   if(!OrdinaryAim.reachable(e,p,d.range)){villageGrabCancel(e);return;}
   villageGrabAim(e);
  }else if(Math.hypot(e.x-e.villageGrabOX,e.y-e.villageGrabOY)>1.5){villageGrabCancel(e);return;} // a displaced caster cannot lash from its old position
  e.villageGrabWarn=Math.max(0,e.villageGrabWarn-dt);
  if(e.villageGrabWarn===0)villageGrabCast(e);
  return;
 }
 if(e.villageGrabFX>0)return;
 if(time>=d.minTime&&(e.villageGrabCD??2.5)<=0&&n>=d.min&&n<=d.range&&OrdinaryAim.reachable(e,p,d.range)&&enemies.filter(m=>villageGrabOrdinary(m)&&(m.villageGrabWarn>0||m.villageGrabFX>0)).length<d.maxActive){
  villageGrabAim(e);e.villageGrabWarn=e.villageGrabWarnMax=d.warn;e.attackAnim=d.warn;e.attackKind="village-grab-warn";GameEvents.emit("enemy:attack",e);return;
 }
 localMove(e,dt,n,vx,vy);
}
// Open-world Colossus pressure: a spit deposits three staggered persistent
// pools in the retreating hero's path. Use the existing acid lifecycle and
// non-stacking hit cooldown, not an instant overlapping boss damage circle.
const AcidColossus=(()=>{
 const R=Object.freeze({warn:1.16,lock:.50,retreat:.52,maxRange:535,radius:24,life:2.7,cool:4.2,maxPools:3});
 const eligible=e=>map===1&&e?.type===9&&e.big&&e.bossKind==="mapRecurring"&&!e.dead&&!e.finalGuardian&&!e.miniBoss&&!e.trialJudge&&!morbiusFight&&!portalMode&&!Expedition.active()&&!GuardianArena.active()&&!window.CampaignCoop?.active;
 const available=e=>eligible(e)&&!AcidTrails.some(q=>q.colossus)&&!enemies.some(o=>o!==e&&!o.dead&&o.specialKind==="acidColossusTrack"&&(o.warn>0||o.specialActive>0));
 function sample(e,dt){
  if(!eligible(e)){e.acidRetreat=0;return;}
  const v=recurringRetreat(e);
  e.acidRetreat=v?Math.min(R.retreat,(e.acidRetreat||0)+dt):0;
 }
 function plan(e,v,remaining){
  if(!available(e)||!v||v.n<140||v.n>410)return null;
  const speed=Math.hypot(v.x,v.y)*caveSlowFactor(),a=Math.atan2(v.y,v.x),ux=Math.cos(a),uy=Math.sin(a);
  if(!pressureAllowed(e,a))return null;
  const side=e.wave%2?1:-1,z=[];
  for(const [k,beat,lateral] of [[0,0,0],[1,.24,side*16],[2,.48,side*25]]){
   const lead=Math.min(170,speed*(remaining+beat+.09))+k*11,x=p.x+ux*lead-uy*lateral,y=p.y+uy*lead+ux*lateral;
   // Ground cover blocks both spittle and the footprint of a landed pool.
   if(Math.hypot(x-e.x,y-e.y)>R.maxRange||LocationGeometry.blocked(map,x,y,R.radius)||LocationGeometry.firstBlock(map,e.x,e.y,x-e.x,y-e.y,2))return null;
   z.push({shape:"disc",x,y,r:R.radius,t:beat,d:.22,acidBeat:k});
  }
  // One side must provide a real short walking escape at the final lock,
  // clear of cover, acid already on the ground, and visible competing marks.
  let safe=null;
  for(const sign of [-side,side]){
   const d=Math.min(54,p.speed*caveSlowFactor()*Math.max(R.lock,remaining)),x=p.x-uy*d*sign,y=p.y+ux*d*sign;
   if(d<26||LocationGeometry.blocked(map,x,y,12)||LocationGeometry.firstBlock(map,p.x,p.y,x-p.x,y-p.y,12))continue;
   if(z.some(q=>insideBossZone({...q,r:q.r+3},x,y))||AcidTrails.some(q=>Math.hypot(x-q.x,y-q.y)<q.radius+5)||enemies.some(o=>o!==e&&!o.dead&&o.big&&(o.warn>0||o.specialActive>0)&&(o.specialZones||[]).some(q=>insideBossZone(q,x,y))))continue;
   safe={x,y};break;
  }
  if(!safe)return null;
  return {z,safe,a};
 }
 function commit(e,q){e.acidTrack.safe=q.safe;e.specialZones=q.z;e.specialAngle=q.a;e.tx=q.z[0].x;e.ty=q.z[0].y;}
 function begin(e){
  if((e.acidRetreat||0)<R.retreat)return false;
  const q=plan(e,recurringRetreat(e),R.warn);if(!q)return false;
  e.acidTrack={locked:false};commit(e,q);
  e.specialKind="acidColossusTrack";e.specialName="КИСЛОТНЫЙ СЛЕД";e.specialType=e.phase;
  e.specialOX=e.x;e.specialOY=e.y;e.specialDamage=e.guardianProfile.damage*(1+(e.phase-1)*.12);e.specialColor=e.guardianProfile.color;
  e.specialDuration=.70;e.specialElapsed=0;e.specialHit=false;e.specialActive=0;e.warnMax=e.warn=R.warn;e.attackAnim=0;e.acidRetreat=0;
  e.guardianAttackSerial++;GameEvents.emit("boss:warn",e);return true;
 }
 function cancel(e){e.acidTrack=null;e.warn=e.specialActive=e.attackAnim=0;e.specialZones=[];e.attack=.9;}
 function aim(e,remaining){
  if(!eligible(e)){cancel(e);return false;}
  if(e.acidTrack.locked)return true;
  const q=plan(e,recurringRetreat(e),Math.max(R.lock,remaining));
  // If the player turned out of the predicted route, hold the last legal
  // marked pools rather than following into a wall or onto the new position.
  if(q)commit(e,q);
  if(remaining<=R.lock)e.acidTrack.locked=true;
  return true;
 }
 function advance(e,dt){
  if(!eligible(e)){cancel(e);return;}
  const to=Math.min(e.specialDuration,e.specialElapsed+dt);
  for(const q of e.specialZones)if(!q.fired&&q.t<=to){
   q.fired=true;
   if(AcidTrails.filter(a=>a.colossus).length>=R.maxPools||LocationGeometry.blocked(map,q.x,q.y,q.r))continue;
   while(AcidTrails.length>=36){const i=AcidTrails.findIndex(a=>!a.colossus);if(i<0)break;AcidTrails.splice(i,1);}
   AcidTrails.push({x:q.x,y:q.y,radius:q.r,life:R.life,maxLife:R.life,damage:7*diff[level][2],colossus:e});
   particle(q.x,q.y,e.specialColor,4);
  }
  e.specialElapsed=to;e.specialActive=Math.max(0,e.specialDuration-to);e.attackAnim=e.specialActive;
  if(e.specialActive===0)e.acidTrack=null;
 }
 function remove(caster){for(let i=AcidTrails.length-1;i>=0;i--)if(AcidTrails[i].colossus&&(!caster||AcidTrails[i].colossus===caster))AcidTrails.splice(i,1);}
 GameEvents.on("guardian:arena",()=>{remove();for(const e of enemies)if(e.acidTrack)e.acidTrack=null;});
 GameEvents.on("enemy:death",e=>{if(e.type===9&&e.big)remove(e);});
 return Object.freeze({eligible,sample,begin,aim,advance,cancel,plan});
})();
function trackAcidTrail(e,dt){
 if(e.type!==9||e.dead||morbiusFight||map!==1||e.frozen>0)return;
 e.acidCD=Math.max(0,(e.acidCD||0)-dt);
 const before=e.acidX===undefined?Infinity:Math.hypot(e.x-e.acidX,e.y-e.acidY);
 if(e.acidCD>0||before<16)return;
 const maturity=clamp(time/900,0,1);e.acidCD=e.big?.45:.85-.25*maturity;e.acidX=e.x;e.acidY=e.y;
 // Moved spots only; a stationary slime does not repeatedly stack hazards.
 const maxTrails=e.big?36:Math.floor(16+20*maturity);while(AcidTrails.length>=maxTrails){const i=AcidTrails.findIndex(q=>!q.colossus);if(i<0)return;AcidTrails.splice(i,1);}
 AcidTrails.push({x:e.x,y:e.y,radius:e.big?24:18,life:2.7,maxLife:2.7,damage:(e.big?7:3+1.5*maturity)*diff[level][2]});
}
function updateMapEnemyHazards(dt){
 if(morbiusFight||map!==1){resetMapEnemyHazards();return;}
 acidNextHit=Math.max(0,acidNextHit-dt);
 let write=0,damage=0,source=null;
 for(const q of AcidTrails){
  q.life-=dt;if(q.life<=0||q.colossus&&!AcidColossus.eligible(q.colossus))continue;AcidTrails[write++]=q;
  if(dist(p,q)<q.radius&&q.damage>damage&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){damage=q.damage;source=q;}
 }
 AcidTrails.length=write;
 // Overlapping acid trails cannot multiply damage. Normal invulnerability still applies.
 if(damage&&acidNextHit<=0&&p.inv<=0){acidNextHit=.60;takeDamage(damage,{sourceType:9,sourceBig:!!source.colossus,sourceTitle:source.colossus?.bossTitle,sourceBoss:source.colossus,x:source.x,y:source.y,kind:"acid"});}
}
const MapRecurringProfiles=Object.freeze({
 8:{title:"КАМЕННЫЙ ТРОЛЛЬ",kind:"caveTroll",color:"#9cc18b",damage:30,names:["Каменный таран","Обрушение свода","Грохот глубин"]},
 9:{title:"КИСЛОТНЫЙ КОЛОСС",kind:"caveSlime",color:"#a4e15c",damage:30,names:["Кислотный залп","Лопнувшие пузыри","Ядовитая волна"]},
 10:{title:"ПАЛАЧ КРОВАВОЙ ДЕРЕВНИ",kind:"villageZombie",color:"#d16a64",damage:31,names:["Мясницкий размах","Кровавая жатва","Раскол мостовой"]},
 11:{title:"НЕСЫТЫЙ МЕРТВЕЦ",kind:"villageGhoul",color:"#b48c91",damage:30,names:["Мёртвые когти","Охота в переулках","Пир мёртвых"]}
});
function initMapRecurringBoss(e,wave){
 const d=MapRecurringProfiles[e.type];if(!d)return false;
 Object.assign(e,{wave,phase:1,bossKind:"mapRecurring",bossTitle:d.title,guardianProfile:{...d,damage:d.damage*diff[level][2]},guardianAttackSerial:0,specialZones:[],specialActive:0,specialColor:d.color,warn:0,attackAnim:0});return true;
}
BossTypes.register("mapRecurring",(e,dt,n)=>{
 if(RecurringTurningPoints.update(e,dt))return;
 updateFinalGuardian(e,dt,n);RecurringTurningPoints.begin(e);
});
BossTypes.register("detachedArm",updateFinalGuardian);
EnemyTypes.register(8,{stats:t=>[35+22*clamp(t/900,0,1),43,9+3*clamp(t/900,0,1)],bossSpeed:51,move:moveTroll});
EnemyTypes.register(9,{stats:t=>[22+12*clamp(t/900,0,1),49,5.5+1.5*clamp(t/900,0,1)],bossSpeed:55,move:localMove});
EnemyTypes.register(10,{stats:()=>[50,51,10],bossSpeed:55,move:localMove});
EnemyTypes.register(11,{stats:()=>[28,69,8],bossSpeed:59,move:moveVillageGhoul,tick:villageGrabTick});
EnemyTypes.register(12,{stats:()=>[100,65,13],bossSpeed:65,move:localMove});

EnemyTypes.register(41,{stats:()=>[34,47,7],move:VillageSpecials.move,tick:VillageSpecials.tick});

EnemyTypes.register(42,{stats:()=>[62,40,9],move:VillageSpecials.moveSlab,tick:VillageSpecials.tick});

EnemyTypes.register(43,{stats:()=>[36,49,9],move:VillageHunters.moveBone,tick:VillageHunters.tick});
EnemyTypes.register(44,{stats:()=>[32,68,9],move:VillageHunters.moveStalk,tick:VillageHunters.tick});
EnemyTypes.register(60,{stats:()=>[50,51,10],move:VillageCenser.move,tick:VillageCenser.tick});
