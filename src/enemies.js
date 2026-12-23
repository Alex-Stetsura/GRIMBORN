// GRIMBORN | enemies
// Difficulty changes encounter density, durability, damage and recovery.
// Enemy movement speeds are fixed by species, never by difficulty or player stats.
const DifficultyBalance=Object.freeze([
 {front:.60,guardAfter:90,guardChance:.050,archerAfter:55,archerChance:.19,spawnStart:.75,spawnMin:.13,spawnRamp:.00105,capStart:64,capRamp:25,hpClock:315,bossBase:850,bossTime:1.3,bossClock:550,bossWave:.15,damageStart:.86,damageLate:.83,regen:.25,levelHeal:.030,bossHeal:.10,inv:.72,xpRamp:1.093,xpScale:.92,bossXP:48,leechBase:.58,leechFactor:15,leechMax:.8,arrowGap:3.15,arrowWarn:.8,bossGap:118,bossRetreat:88,guardRetreat:82},
 {front:.70,guardAfter:80,guardChance:.060,archerAfter:50,archerChance:.23,spawnStart:.68,spawnMin:.105,spawnRamp:.00115,capStart:70,capRamp:24,hpClock:295,bossBase:890,bossTime:1.35,bossClock:535,bossWave:.16,damageStart:.88,damageLate:.79,regen:.24,levelHeal:.029,bossHeal:.097,inv:.69,xpRamp:1.096,xpScale:.84,bossXP:46,leechBase:.54,leechFactor:14,leechMax:.7,arrowGap:3,arrowWarn:.76,bossGap:108,bossRetreat:80,guardRetreat:78},
 {front:.80,guardAfter:70,guardChance:.070,archerAfter:45,archerChance:.27,spawnStart:.61,spawnMin:.085,spawnRamp:.00125,capStart:76,capRamp:23,hpClock:280,bossBase:930,bossTime:1.4,bossClock:520,bossWave:.17,damageStart:.90,damageLate:.75,regen:.20,levelHeal:.025,bossHeal:.085,inv:.66,xpRamp:1.102,xpScale:.76,bossXP:44,leechBase:.50,leechFactor:13,leechMax:.6,arrowGap:2.85,arrowWarn:.72,bossGap:106,bossRetreat:78,guardRetreat:76}
].map(Object.freeze));
function balanceProfile(){return DifficultyBalance[level];}
function mapThreat(){return [1,1.12,1.23][map]??1;}
// Original distinct species pacing. Neither a tier, map, elapsed time, portal
// nor a hero's speed rank can ever increase the movement speed of the same mob.
const FixedEnemySpeed=Object.freeze([48,72,57,43,59,48,42]);
function enemyMovementSpeed(type,big,values){
 if(type>=FixedEnemySpeed.length)return Math.max(1,Number(EnemyTypes.get(type)?.stats(0)?.[1]??values?.[1])||55);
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
function spawn(big=false){
if(morbiusFight)return;
const bp=balanceProfile();
const forward=Math.atan2(p.dy??0,p.dx??1);
const a=Math.random()<bp.front
 ? forward+rnd(-1.05,1.05)
 : rnd(0,Math.PI*2);
const r=enemySpawnDistance(a,big);

let type;
if(big){
 const bossTypes=EnemyTypes.bossPool();
 type=bossTypes[bossSpawnCount%bossTypes.length];
 bossSpawnCount++;
}else{
 const guardianAlive=enemies.some(e=>!e.dead&&e.type===6);
 const roll=Math.random();
 if(time>bp.guardAfter&&!guardianAlive&&roll<bp.guardChance)type=6;
 else if(time>bp.archerAfter&&roll<bp.archerChance)type=5;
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

if(big){e.bossKind=definition.bossKind||"martyr";if(e.bossKind==="martyr")initRecurringBoss(e,bossSpawnCount);}
 definition.init?.(e,{big,time,level,map});
 enemies.push(e);

if(type===6){
 const candidates=enemies.filter(o=>o!==e&&!o.dead&&!o.big&&o.type!==6&&!o.immortalBy);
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
function updateEnemies(dt){
for(let e of enemies){
if(e.dead)continue;

let n=dist(e,p)||.01;
let size=e.big?24:e.type===6?12:10;
e.hit-=dt;
e.bladeCD-=dt;
e.attackAnim=Math.max(0,(e.attackAnim||0)-dt);
e.shieldFlash=Math.max(0,(e.shieldFlash||0)-dt);

if(e.frozen>0)e.frozen=Math.max(0,e.frozen-dt);
if(!(e.frozen>0)&&!(e.big&&e.warn>0)){
 const vx=(p.x-e.x)/n,vy=(p.y-e.y)/n;
 const definition=EnemyTypes.get(e.type);
 if(definition?.move)definition.move(e,dt,n,vx,vy);
 else if(n>size&&!e.morbiusBoss){e.x+=vx*e.speed*dt;e.y+=vy*e.speed*dt;}
}

if(!e.morbiusBoss&&n<size+3&&!(e.big&&e.warn>0)){
 if(p.inv<=0){e.attackAnim=e.big?.36:.28;e.attackKind="contact";e.attackTX=p.x;e.attackTY=p.y;GameEvents.emit("enemy:attack",e);}
 takeDamage(e.damage,e);
}

if(e.big&&!e.dead)BossTypes.update(e,dt,n);

updateBladeHits(e,size);

// Do not let old offscreen pursuers occupy the entire spawn budget. They
// leave without a kill, XP or a death effect, only well outside the viewport.
if(!e.big&&n>Math.hypot(W,H)*1.25+80)retireEnemy(e);
}
}
