// GRIMBORN | enemies
// Difficulty changes encounter density, durability, damage and recovery.
// Enemy movement speeds are fixed by species, never by difficulty or player stats.
const DifficultyBalance=Object.freeze([
 {front:.60,guardAfter:90,guardChance:.050,archerAfter:55,archerChance:.11,archerMax:6,archerShare:.10,spawnStart:.75,spawnMin:.13,spawnRamp:.00105,capStart:64,capRamp:25,hpClock:280,bossBase:850,bossTime:1.3,bossClock:620,bossWave:.105,damageStart:.86,damageLate:.90,regen:.28,levelHeal:.035,bossHeal:.14,inv:.74,xpRamp:1.093,xpScale:.79,bossXP:48,leechBase:.50,leechFactor:15,leechMax:.65,arrowGap:3.15,arrowWarn:.8,bossGap:118,bossRetreat:88,guardRetreat:82},
 {front:.70,guardAfter:80,guardChance:.060,archerAfter:50,archerChance:.135,archerMax:8,archerShare:.11,spawnStart:.68,spawnMin:.115,spawnRamp:.00115,capStart:67,capRamp:24,hpClock:285,bossBase:890,bossTime:1.40,bossClock:570,bossWave:.120,damageStart:.77,damageLate:.82,regen:.15,levelHeal:.020,bossHeal:.060,inv:.70,xpRamp:1.096,xpScale:.74,bossXP:46,leechBase:.46,leechFactor:14,leechMax:.60,arrowGap:3,arrowWarn:.76,bossGap:108,bossRetreat:80,guardRetreat:78},
 {front:.80,guardAfter:70,guardChance:.070,archerAfter:45,archerChance:.16,archerMax:10,archerShare:.12,spawnStart:.61,spawnMin:.085,spawnRamp:.00125,capStart:76,capRamp:23,hpClock:225,bossBase:970,bossTime:1.55,bossClock:500,bossWave:.145,damageStart:.93,damageLate:1.34,regen:.075,levelHeal:.008,bossHeal:.025,inv:.58,xpRamp:1.102,xpScale:.65,bossXP:44,leechBase:.42,leechFactor:13,leechMax:.55,arrowGap:2.85,arrowWarn:.72,bossGap:106,bossRetreat:78,guardRetreat:76}
].map(Object.freeze));
function balanceProfile(){return DifficultyBalance[level];}
function mapThreat(){return [1,1.12,1.23,1.28,1.34,1.39,1.44,1.50][map]??1;}
// Original distinct species pacing. Neither a tier, map, elapsed time, portal
// nor a hero's speed rank can ever increase the movement speed of the same mob.
const FixedEnemySpeed=Object.freeze([48,72,57,43,59,48,42]);
function enemyMovementSpeed(type,big,values){
 if(type>=FixedEnemySpeed.length)return Math.max(1,Number((big?EnemyTypes.get(type)?.bossSpeed:null)??EnemyTypes.get(type)?.stats(0)?.[1]??values?.[1])||55);
 return big?61+(type===1?6:type===3?-5:0):FixedEnemySpeed[type];
}
// Spawn on the ray just beyond the viewport border. A single circular spawn
// radius puts lateral spawns hundreds of units away on narrow phones, making
// faster respawns ineffective. Use a generous, invisible projected margin.
function enemySpawnDistance(angle,big=false){
 const margin=big?85:65;
 return Math.min((W/2+margin)/Math.max(.0001,Math.abs(Math.cos(angle))),
 (H/2+margin)/Math.max(.0001,.72*Math.abs(Math.sin(angle))));
}
// Ordinary ranged attacks are supplementary to the melee wave. A capped
// archer slot falls through to a normal melee spawn, never an empty spawn.
function canSpawnOrdinaryArcher(bp){
 let ordinary=0,archers=0;
 for(const e of enemies)if(!e.dead&&!e.big){ordinary++;if(e.type===5)archers++;}
 const cap=Math.min(bp.archerMax,Math.max(1,Math.floor((ordinary+1)*bp.archerShare)));
 return archers<cap;
}
let mobFlankSerial=0;
function spawnBoneGuard(caster,x,y){
 const bp=balanceProfile(),values=EnemyTypes.get(0).stats(time),hp=values[0]*diff[level][1]*(1+time/bp.hpClock)*mapThreat()*(portalMode?1.65:1);
 const e={x,y,hp,max:hp,type:0,speed:enemyMovementSpeed(0,false,values),damage:values[2]*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(portalMode?1.4:1)*(1+(mapThreat()-1)*.35),hit:0,bladeCD:0,dead:false,big:false,attack:0,warn:0,specialType:0,specialAngle:0,attackAnim:0,shootCD:1.6,shootWarn:0,immortalBy:null,shieldFlash:0,flankLane:(mobFlankSerial++)%8,flankWorldAngle:Math.atan2(y-p.y,x-p.x),boneGuard:true,boneRiseUntil:time+BoneMuster.rise,boneUntil:time+BoneMuster.lifetime};
 Object.defineProperty(e,"boneCaster",{value:caster});EnemyTypes.get(0).init?.(e,{big:false,time,level,map});enemies.push(e);return e;
}
function retireBoneGuard(e){if(!e.dead){retireEnemy(e);GameEvents.emit("boneGuard:death",e);}}
function spawn(big=false,forcedType=null){
if(morbiusFight)return;
if(forcedType!==null&&(big||!(map===1&&CaveEnemyRules[forcedType]&&!(Number(forcedType)===20&&enemies.some(e=>!e.dead&&e.type===20))||VillageSpecials.forced(Number(forcedType))||nightForcedAllowed(Number(forcedType)))))return;
const bp=balanceProfile();
const forward=Math.atan2(p.dy??0,p.dx??1);
// Strannik retains its existing stochastic spawn distribution. Higher
// difficulties rotate through all eight sectors with small seeded jitter.
const a=level===0?(Math.random()<bp.front?forward+rnd(-1.05,1.05):rnd(0,Math.PI*2))
 :forward+((big?bossSpawnCount*3:mobFlankSerial*3)%8)*Math.PI/4+rnd(-.19,.19);
const r=enemySpawnDistance(a,big);

let type;
if(big){
 const bossTypes=EnemyTypes.bossPool();
 type=(map===0?null:mapBossType(map,bossSpawnCount+1))??bossTypes[bossSpawnCount%bossTypes.length];
 bossSpawnCount++;
}else if(forcedType!==null){
 type=Number(forcedType);
}else if(map!==0){
 type=EnemyTypes.chooseExtra(mapMobType(map,Math.random())??0,time);if(map===1)type=capCaveSpawn(type);else if(map===2)type=VillageSpecials.spawnCap(type);else if(map>=3)type=nightSpawnCap(type);
}else{
 const guardianAlive=enemies.some(e=>!e.dead&&e.type===6);
 const roll=Math.random();
 if(time>bp.guardAfter&&!guardianAlive&&roll<bp.guardChance)type=6;
 else if(time>bp.archerAfter&&roll<bp.archerChance&&canSpawnOrdinaryArcher(bp))type=5;
 else type=Math.floor(rnd(0,Math.min(4,2+time/35)));
 type=EnemyTypes.chooseExtra(type,time);
}

const definition=EnemyTypes.get(type);
let values=definition.stats(time);

const realmScale=portalMode?1.65:1;
let hp=values[0]*diff[level][1]*
(1+time/bp.hpClock)*mapThreat()*realmScale;
if(big)hp=(bp.bossBase+time*bp.bossTime)*diff[level][1]*(1+time/bp.bossClock)*mapThreat()*(1+bp.bossWave*(bossSpawnCount-1))*realmScale;
 const speed=enemyMovementSpeed(type,big,values);

let e={
x:p.x+Math.cos(a)*r,
y:p.y+Math.sin(a)*r,
hp,max:hp,type,
speed,
damage:values[2]*(big?2.15:1)*diff[level][2]*bp.damageStart*(1+Math.max(0,time-300)/1500*bp.damageLate)*(portalMode?1.4:1)*(1+(mapThreat()-1)*.35),
hit:0,bladeCD:0,
dead:false,big,
attack:big?3.5:0,warn:0,
specialType:0,specialAngle:0,attackAnim:0,
shootCD:rnd(1.2,2.1),shootWarn:0,
immortalBy:null,shieldFlash:0
};

// Move only farther along the original spawn ray if it crosses a solid feature.
for(let extra=0;LocationGeometry.blocked(map,e.x,e.y,big?24:11)&&extra<800;extra+=16){e.x+=Math.cos(a)*16;e.y+=Math.sin(a)*16;}
if(LocationGeometry.blocked(map,e.x,e.y,big?24:11)){const pos=LocationGeometry.free(map,e.x,e.y,big?24:11);e.x=pos.x;e.y=pos.y;}
if(type===5&&!big)e.archerCadence=.95+.20*clamp((e.shootCD-1.2)/.9,0,1);
if(big){if(map===0||!(map>=3?initNightBoss(e,bossSpawnCount):initMapRecurringBoss(e,bossSpawnCount))){e.bossKind=definition.bossKind||"martyr";if(e.bossKind==="martyr")initRecurringBoss(e,bossSpawnCount);}}
 if(!big){e.flankLane=(mobFlankSerial++)%8;e.flankWorldAngle=a;}else e.flankWorldAngle=a;
 definition.init?.(e,{big,time,level,map});
 if(!big&&forcedType===null)EliteEnemies.onSpawn(e);
 enemies.push(e);

if(type===6){
 const candidates=enemies.filter(o=>o!==e&&!o.dead&&!o.big&&o.type!==6&&!o.boneGuard&&!o.immortalBy);
 if(candidates.length){
  const target=candidates[Math.floor(Math.random()*candidates.length)];
  target.immortalBy=e;
  e.shieldTarget=target;
  e.attackAnim=.4;e.attackKind="shield";e.attackTX=target.x;e.attackTY=target.y;GameEvents.emit("enemy:attack",e);
 }else{
  e.pendingShield=true;
 }
 toast("✧ ХРАНИТЕЛЬ ОБЕРЕГА");
}else if(!big){
 const guardian=enemies.find(o=>!o.dead&&o.type===6&&o.pendingShield);
 if(guardian){
  e.immortalBy=guardian;
  guardian.shieldTarget=e;
  guardian.pendingShield=false;
  guardian.attackAnim=.4;guardian.attackKind="shield";guardian.attackTX=e.x;guardian.attackTY=e.y;GameEvents.emit("enemy:attack",guardian);
 }
}

if(big){
boss=e;
soundtrack.setMode("boss");
toast("☠ "+(e.bossTitle||definition.bossName||"ЛЕСНОЙ МУЧЕНИК")+" · УГРОЗА "+bossSpawnCount);
GameEvents.emit("boss:spawn",e);
}else GameEvents.emit("enemy:spawn",e);
}

function retireEnemy(e){
 if(typeof LateSpecies!=="undefined")LateSpecies.release(e,true);
 // A retired enemy is not killed: no rewards, kill counts or death events.
 if(e.type===6){
  for(const other of enemies)if(other.immortalBy===e)other.immortalBy=null;
  e.shieldTarget=null;e.pendingShield=false;
 }
 const guardian=e.immortalBy;
 if(guardian&&!guardian.dead&&guardian.shieldTarget===e){
  guardian.shieldTarget=null;guardian.pendingShield=true;
 }
 e.immortalBy=null;e.dead=true;
}
// A small spatial grid keeps avoidance bounded in crowded fights. Ordinary
// melee mobs aim at different positions around the PLAYER, not any boss.
const meleeGrid=new Map(),MELEE_CELL=40;
function gridKey(x,y){return x+","+y;}
function rebuildMeleeGrid(){
 meleeGrid.clear();
 for(const e of enemies){
  if(e.dead||e.morbiusBoss)continue;
  const key=gridKey(Math.floor(e.x/MELEE_CELL),Math.floor(e.y/MELEE_CELL));
  let cell=meleeGrid.get(key);if(!cell){cell=[];meleeGrid.set(key,cell);}
  if(cell.length<8)cell.push(e);
 }
}
function moveFlankingMelee(e,dt,n,vx,vy){
 // The first-map Fallen Knight is an armoured body. When it is embedded
 // in at least two other bodies, release only the overlapping stack.
 const closeKnight=map===0&&e.type===3&&!e.big&&n<36;
 if(n<=10&&!closeKnight)return;
 if(e.flankLane===undefined)e.flankLane=(mobFlankSerial++)%8;
 const lane=e.flankLane,heading=Math.atan2(p.dy||0,p.dx||1);
 const a=level===0?heading+lane*Math.PI/4:(e.flankWorldAngle??(lane*Math.PI/4));
 // A stable assigned world sector prevents an entire swarm rotating behind
 // the player when they turn at a bridge. Lead is limited, never a speed boost.
 const radius=(level===0?40:level===1?70:96)*clamp((n-28)/(level===0?65:85),0,1);
 const moving=Math.hypot(mx||0,my||0)>.05||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight;
 const lead=level>0&&moving?Math.min(level===2?55:34,p.speed*.44)*clamp((n-35)/100,0,1):0;
 let dx=p.x+Math.cos(a)*radius+(p.dx||0)*lead-e.x,dy=p.y+Math.sin(a)*radius+(p.dy||0)*lead-e.y,len=Math.hypot(dx,dy)||1;
 dx/=len;dy/=len;
 let sx=0,sy=0,overlapBodies=0;
 const gx=Math.floor(e.x/MELEE_CELL),gy=Math.floor(e.y/MELEE_CELL);
 for(let iy=-1;iy<=1;iy++)for(let ix=-1;ix<=1;ix++){
  const cell=meleeGrid.get(gridKey(gx+ix,gy+iy));if(!cell)continue;
  for(const other of cell){
   if(other===e||other.dead)continue;
   let ox=e.x-other.x,oy=e.y-other.y,d=Math.hypot(ox,oy);
   const gap=other.big?35:22;
   if(d>=gap)continue;
   if(closeKnight&&d<10)overlapBodies++;
   if(d<.01){ox=Math.cos(a);oy=Math.sin(a);d=1;}
   const force=(1-d/gap)*(other.big?.85:.46);sx+=ox/d*force;sy+=oy/d*force;
  }
 }
 const rep=Math.hypot(sx,sy);
 if(rep>.65){sx*=.65/rep;sy*=.65/rep;}
 if(closeKnight&&overlapBodies>=2){
  // Reposition a packed body along separation, keeping its ordinary
  // contact reach and speed cap. Never drag it further into the player.
  let rx=sx,ry=sy;
  if(-rx*vx-ry*vy<.20){rx-=vx*.75;ry-=vy*.75;}
  if(Math.hypot(rx,ry)<.001){rx=Math.cos(a);ry=Math.sin(a);}
  const step=.65*e.speed*dt,scale=step/Math.hypot(rx,ry);
  e.x+=rx*scale;e.y+=ry*scale;return;
 }
 if(n<=10)return;
 const fade=clamp((n-14)/30,.15,1);
 dx+=sx*fade;dy+=sy*fade;
 len=Math.hypot(dx,dy)||1;
 e.x+=dx/len*e.speed*dt;e.y+=dy/len*e.speed*dt;
}
// These recurring models visibly float or fly. Ground guardians, hands,
 // cave/village bosses and the trial judge remain bound to solid geometry.
function enemyFlies(e){return !!(nightFlies(e)||(!e.big&&e.type===14)||e.big&&!e.finalGuardian&&!e.miniBoss&&(e.morbiusBoss||e.type===1||e.type===2||e.type===6));}
function separateBossStep(e,dx,dy,dt,n){
 if(!e.big||e.morbiusBoss||typeof CryptRecurringTurns!=="undefined"&&CryptRecurringTurns.hold(e)||typeof RecurringDistinctTurns!=="undefined"&&RecurringDistinctTurns.hold(e)||typeof RecurringSiegeShell!=="undefined"&&RecurringSiegeShell.hold(e)||typeof RecurringLateTurns!=="undefined"&&RecurringLateTurns.hold(e)||typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.hold(e)||typeof RecurringBossShifts!=="undefined"&&RecurringBossShifts.hold(e)||typeof RecurringTurningPoints!=="undefined"&&RecurringTurningPoints.hold(e)||e.warn>0||e.specialActive>0||e.mWarn>0||e.mMove>0)return {dx,dy};
 let sx=0,sy=0;
 for(const o of enemies){
  if(o===e||o.dead||!o.big||o.morbiusBoss)continue;
  let x=e.x-o.x,y=e.y-o.y,d=Math.hypot(x,y);
  const gap=level===0?46:level===1?58:70;
  if(d>=gap)continue;
  if(d<.001){const a=e.flankWorldAngle??(e.wave||1)*2.399963;x=Math.cos(a);y=Math.sin(a);d=1;}
  const weight=Math.max(0,1-d/gap);sx+=x/d*weight;sy+=y/d*weight;
 }
 const budget=Math.min(e.speed*dt,Math.max(Math.hypot(dx,dy),Math.min(1,Math.hypot(sx,sy))*e.speed*dt*.66));
 if(budget<=1e-8)return {dx,dy};
 let vx=dx/budget+sx*(level===0?.85:1.55),vy=dy/budget+sy*(level===0?.85:1.55);
 // Non-ranged bosses approach distinct flanks at longer distances.
 if(level>0&&n>100&&e.type!==5&&e.type!==6){
  const a=e.flankWorldAngle??(e.wave||1)*2.399963,rad=level===2?65:45;
  const ax=p.x+Math.cos(a)*rad-e.x,ay=p.y+Math.sin(a)*rad-e.y,len=Math.hypot(ax,ay)||1;
  vx+=ax/len*.65;vy+=ay/len*.65;
 }
 const len=Math.max(1,Math.hypot(vx,vy));return {dx:vx/len*budget,dy:vy/len*budget};
}
function updateEnemies(dt){
if(typeof ChoirGate!=="undefined")ChoirGate.sweep();
if(typeof BonePrisoner!=="undefined")BonePrisoner.sweep();
if(typeof RiftCarrier!=="undefined")RiftCarrier.sweep();
if(typeof VillageSpecials!=="undefined")VillageSpecials.sweep();
if(typeof VillageHunters!=="undefined")VillageHunters.sweep(dt);
VillageCenser.sweep(dt);
if(typeof RecurringTurningPoints!=="undefined")RecurringTurningPoints.sweep();
if(typeof RecurringBossShifts!=="undefined")RecurringBossShifts.sweep(dt);
if(typeof RecurringBossPressures!=="undefined")RecurringBossPressures.sweep(dt);
if(typeof RecurringLateTurns!=="undefined")RecurringLateTurns.sweep();
if(typeof RecurringSiegeShell!=="undefined")RecurringSiegeShell.sweep();
if(typeof RecurringDistinctTurns!=="undefined")RecurringDistinctTurns.sweep(dt);
if(typeof CryptRecurringTurns!=="undefined")CryptRecurringTurns.sweep();
if(typeof LateRecurringPursuit!=="undefined")LateRecurringPursuit.sweep();
rebuildMeleeGrid();
for(let e of enemies){
if(p.hp<=0)return;
if(e.dead)continue;
if(e.boneGuard){if(!boneMusterOpen()||e.boneCaster.dead||!enemies.includes(e.boneCaster)||time>=e.boneUntil){retireBoneGuard(e);continue;}if(time<e.boneRiseUntil)continue;}
if(e.royalRetainer&&time>=e.royalUntil){retireEnemy(e);continue;}

let n=dist(e,p)||.01;
let size=e.big?24:e.type===8?15:e.type===6?12:10;
e.hit-=dt;
e.bladeCD-=dt;
e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);
e.shieldFlash=Math.max(0,(e.shieldFlash||0)-dt);

if(e.frozen>0)e.frozen=Math.max(0,e.frozen-dt);
if(e.big||typeof RecurringLateTurns==="undefined"||!RecurringLateTurns.hold(e))EnemyTypes.get(e.type)?.tick?.(e,dt);
EliteEnemies.tick(e,dt);
if(p.hp<=0)return;
if(!(e.frozen>0)&&!(e.big&&(e.warn>0||(e.specialKind==="charge"||e.specialKind==="pursuitCharge"||e.specialKind==="gargoyleIntercept"||!!e.latePursuit||e.specialKind==="guardianAbyssJudgment")&&e.specialActive>0||typeof SwampPatriarch!=="undefined"&&SwampPatriarch.locked(e)))){
 const oldX=e.x,oldY=e.y,lockedMovement=!e.big&&(e.nightDash>0||e.type===1&&e.pursuitDash>0||(e.type===14||e.type===16)&&e.caveDash>0);
 const vx=(p.x-e.x)/n,vy=(p.y-e.y)/n;
 const definition=EnemyTypes.get(e.type);
 const eventGoal=GuardianBattleShifts.marshalGoal(e)||VillageSpecials.goal(e)||encounterMobGoal(e)||(map===2&&typeof VillageWitnesses!=="undefined"?VillageWitnesses.goal(e):null);
 if(EncounterEliteAim.holding(e)){}
 else if(eventGoal){const ad=dist(e,eventGoal);if(ad>19){const step=Math.min(ad-19,e.speed*dt);e.x+=(eventGoal.x-e.x)/ad*step;e.y+=(eventGoal.y-e.y)/ad*step;}}
 else if(typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.hold(e)){}
 else if(typeof RecurringBossShifts!=="undefined"&&RecurringBossShifts.hold(e)){}
 else if(typeof RecurringLateTurns!=="undefined"&&RecurringLateTurns.hold(e)){}
 else if(typeof RecurringSiegeShell!=="undefined"&&RecurringSiegeShell.hold(e)){}
 else if(typeof RecurringDistinctTurns!=="undefined"&&RecurringDistinctTurns.hold(e)){}
 else if(typeof CryptRecurringTurns!=="undefined"&&CryptRecurringTurns.hold(e)){}
 else if(typeof RecurringTurningPoints!=="undefined"&&RecurringTurningPoints.hold(e)){}
 else if(e.big&&(GuardianTransformations.hold(e)||typeof FortressSiege!=="undefined"&&FortressSiege.hold(e))){}
 else if(definition?.move)definition.move(e,dt,n,vx,vy);
 else if(!e.big&&e.type<5)moveFlankingMelee(e,dt,n,vx,vy);
 else if(n>size&&!e.morbiusBoss){e.x+=vx*e.speed*dt;e.y+=vy*e.speed*dt;}
 if(!lockedMovement){let stepX=e.x-oldX,stepY=e.y-oldY;e.x=oldX;e.y=oldY;
 if(!e.big){const slow=Math.min(time<Math.max(e.chainSlowUntil||0,e.webSlowUntil||0)?LEINAD_WEB.slow:1,time<(e.relicSlowUntil||0)?.65:1);stepX*=slow;stepY*=slow;}
 if(e.big&&GuardianTransformations.hold(e)){stepX=stepY=0;}else if(e.big){const step=separateBossStep(e,stepX,stepY,dt,n);stepX=step.dx*GuardianArena.speedFactor(e);stepY=step.dy*GuardianArena.speedFactor(e);}
 if(stepX||stepY){if(enemyFlies(e)){e.x+=stepX;e.y+=stepY;}else LocationGeometry.steer(map,e,stepX,stepY,e.big?24:11,level>0?((e.flankLane??e.wave??0)%2?1:-1):0);}
 if(GuardianArena.boundBoss(e))GuardianArena.constrain(e,oldX,oldY,24,enemyFlies(e));}
}

if(e.type===9)trackAcidTrail(e,dt);
// An ordinary frozen body cannot launch a new contact attack. Use the
// actual post-movement overlap (including retreat) with the unchanged reach.
// Keep the special large-boss contact cadence, existing projectiles and fields.
const contactReach=size+3,contactInRange=n<contactReach&&(e.big||(e.x-p.x)**2+(e.y-p.y)**2<contactReach*contactReach);
if(!e.dead&&!e.morbiusBoss&&!(typeof CryptRecurringTurns!=="undefined"&&CryptRecurringTurns.hold(e))&&!(typeof RecurringDistinctTurns!=="undefined"&&RecurringDistinctTurns.hold(e))&&!(typeof RecurringSiegeShell!=="undefined"&&RecurringSiegeShell.hold(e))&&!(typeof RecurringLateTurns!=="undefined"&&RecurringLateTurns.hold(e))&&!(typeof RecurringBossPressures!=="undefined"&&RecurringBossPressures.hold(e))&&!(typeof RecurringBossShifts!=="undefined"&&RecurringBossShifts.hold(e))&&!GuardianTransformations.noContact(e)&&!VillageSpecials.noContact(e)&&!VillageHunters.noContact(e)&&!VillageCenser.noContact(e)&&!EncounterEliteAim.holding(e)&&!(e.big&&typeof RecurringTurningPoints!=="undefined"&&RecurringTurningPoints.hold(e))&&(e.big||!(e.frozen>0))&&!(typeof SwampPatriarch!=="undefined"&&SwampPatriarch.active(e))&&contactInRange&&!(e.caveDash>0)&&!(e.nightDash>0)&&!(e.villageGrabWarn>0||e.villageGrabFX>0)&&!ghostPhased(e)&&!(e.big&&(e.warn>0||(e.specialKind==="pursuitCharge"||e.specialKind==="gargoyleIntercept"||!!e.latePursuit)&&e.specialActive>0))&&!LocationGeometry.firstBlock(map,e.x,e.y,p.x-e.x,p.y-e.y,0)){
 if(p.inv<=0){e.attackAnim=e.big?.36:.28;e.attackKind="contact";e.attackTX=p.x;e.attackTY=p.y;GameEvents.emit("enemy:attack",e);}
 takeDamage(e.damage,e);
 if(p.hp<=0)return;
}

if(e.big&&!e.dead){const ox=e.x,oy=e.y;BossTypes.update(e,dt,n);const dx=e.x-ox,dy=e.y-oy;e.x=ox;e.y=oy;if(dx||dy){if(typeof SwampPatriarch!=="undefined"&&SwampPatriarch.commit(e,ox,oy,dx,dy)){}else if(enemyFlies(e)){e.x+=dx;e.y+=dy;}else LocationGeometry.move(map,e,dx,dy,24);}if(GuardianArena.boundBoss(e))GuardianArena.constrain(e,ox,oy,24,enemyFlies(e));}

if(p.hp<=0)return;
updateBladeHits(e,size);

// Do not let old offscreen pursuers occupy the entire spawn budget. They
// leave without a kill, XP or a death effect, only well outside the viewport.
if(!e.big&&!e.ashOath&&n>Math.hypot(W,H)*1.25+80)retireEnemy(e);
}
}
