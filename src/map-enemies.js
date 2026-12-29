// Themed enemy pool and bounded environmental damage for cave/village.
const MapEnemyNames=Object.freeze({8:"Пещерный тролль",9:"Кислотный слизень",10:"Кровавый зомби",11:"Голодный мертвец",12:"Оторванная рука",13:"Каменный голем-метатель",14:"Пещерная горгулья",15:"Пещерный паук",16:"Слепой охотник",17:"Кристальный страж",18:"Грибной заразитель",20:"Грибной шаман-целитель",...Object.fromEntries(Object.entries(NightRules.defs).map(([id,d])=>[id,d.name]))});
const AcidTrails=[];
let acidNextHit=0;
function resetMapEnemyHazards(){AcidTrails.length=0;acidNextHit=0;}
GameEvents.on("run:beforeStart",resetMapEnemyHazards);
GameEvents.on("boss:spawn",e=>{if(e.morbiusBoss)resetMapEnemyHazards();});
function mapMobType(area,roll){return area===1?caveMobType(roll,time):area===2?(roll<.72?10:11):area>=3?nightMapType(area,roll):null;}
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
function trackAcidTrail(e,dt){
 if(e.type!==9||e.dead||morbiusFight||map!==1||e.frozen>0)return;
 e.acidCD=Math.max(0,(e.acidCD||0)-dt);
 const before=e.acidX===undefined?Infinity:Math.hypot(e.x-e.acidX,e.y-e.acidY);
 if(e.acidCD>0||before<16)return;
 const maturity=clamp(time/900,0,1);e.acidCD=e.big?.45:.85-.25*maturity;e.acidX=e.x;e.acidY=e.y;
 // Moved spots only; a stationary slime does not repeatedly stack hazards.
 const maxTrails=e.big?36:Math.floor(16+20*maturity);while(AcidTrails.length>=maxTrails)AcidTrails.shift();
 AcidTrails.push({x:e.x,y:e.y,radius:e.big?24:18,life:2.7,maxLife:2.7,damage:(e.big?7:3+1.5*maturity)*diff[level][2]});
}
function updateMapEnemyHazards(dt){
 if(morbiusFight||map!==1){resetMapEnemyHazards();return;}
 acidNextHit=Math.max(0,acidNextHit-dt);
 let write=0,damage=0,source=null;
 for(const q of AcidTrails){
  q.life-=dt;if(q.life<=0)continue;AcidTrails[write++]=q;
  if(dist(p,q)<q.radius&&q.damage>damage&&!LocationGeometry.firstBlock(map,q.x,q.y,p.x-q.x,p.y-q.y,0)){damage=q.damage;source=q;}
 }
 AcidTrails.length=write;
 // Overlapping acid trails cannot multiply damage. Normal invulnerability still applies.
 if(damage&&acidNextHit<=0&&p.inv<=0){acidNextHit=.60;takeDamage(damage,{sourceType:9,sourceBig:false,x:source.x,y:source.y,kind:"acid"});}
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
BossTypes.register("mapRecurring",updateFinalGuardian);
BossTypes.register("detachedArm",updateFinalGuardian);
EnemyTypes.register(8,{stats:t=>[35+22*clamp(t/900,0,1),43,9+3*clamp(t/900,0,1)],bossSpeed:51,move:moveTroll});
EnemyTypes.register(9,{stats:t=>[22+12*clamp(t/900,0,1),49,5.5+1.5*clamp(t/900,0,1)],bossSpeed:55,move:localMove});
EnemyTypes.register(10,{stats:()=>[50,51,10],bossSpeed:55,move:localMove});
EnemyTypes.register(11,{stats:()=>[28,69,8],bossSpeed:59,move:moveVillageGhoul,tick:villageGrabTick});
EnemyTypes.register(12,{stats:()=>[100,65,13],bossSpeed:65,move:localMove});
