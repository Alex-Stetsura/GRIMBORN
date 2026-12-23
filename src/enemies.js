// GRIMBORN | enemies
function spawn(big=false){
if(morbiusFight)return;
const forward=Math.atan2(p.dy??0,p.dx??1);
const a=Math.random()<(level===0?.49:.72)
 ? forward+rnd(-1.05,1.05)
 : rnd(0,Math.PI*2);
const r=Math.hypot(W,H)*.68+35;

let type;
if(big){
 const bossTypes=EnemyTypes.bossPool();
 type=bossTypes[bossSpawnCount%bossTypes.length];
 bossSpawnCount++;
}else{
 const guardianAlive=enemies.some(e=>!e.dead&&e.type===6);
 const roll=Math.random();
 if(time>(level===0?90:55)&&!guardianAlive&&roll<(level===0?.045:.075))type=6;
 else if(time>(level===0?55:28)&&roll<(level===0?.17:.24))type=5;
 else type=Math.floor(rnd(0,Math.min(4,2+time/35)));
 type=EnemyTypes.chooseExtra(type,time);
}

const definition=EnemyTypes.get(type);
let values=definition.stats(time);

const realmScale=portalMode?1.65:1;
let hp=values[0]*diff[level][1]*
(1+time/(level===0?340:300))*(map?1.15:1)*realmScale;
if(big)hp=level===0
 ?(850+time*1.3)*diff[level][1]*(1+time/580)*(map?1.15:1)*(1+.15*(bossSpawnCount-1))*realmScale
 :(1050+time*2)*diff[level][1]*(1+time/300)*(map?1.15:1)*(1+.22*(bossSpawnCount-1))*realmScale;
 // Wanderer: mobs have distinct movement speeds. Do not copy the player's
 // upgraded movement speed into all enemies; speed upgrades must create space.
 const easySpeed=[48,72,57,43,59,48,42][type]??55;
 const lateSpeed=Math.min(1,time/900);
 const easyLate=[35,34,36,29,30,25,18][type]??28;
 const heroSpeedFactor=1+(heroes[hero][3]-78)*.003;
 const upgradePace=Math.max(0,p.speed-heroes[hero][3])*.47*lateSpeed;
 const easyMobSpeed=(easySpeed+easyLate*lateSpeed)*heroSpeedFactor+upgradePace;
 const easyBossSpeed=(61+Math.min(26,time/65)+ (type===1?6:type===3?-5:0))*heroSpeedFactor+upgradePace;

const oldBossSpeed=values[1]+Math.min(18,time/30);
let e={
x:p.x+Math.cos(a)*r,
y:p.y+Math.sin(a)*r,
hp,max:hp,type,
speed:level===0?(big?easyBossSpeed:easyMobSpeed)*(portalMode?1.12:1):big
 ? Math.max(oldBossSpeed,p.speed*1.22+10)*.8
 : Math.max(values[1]+Math.min(18,time/30),p.speed*1.02+4)*(portalMode?1.12:1),
damage:values[2]*(big?2.15:1)*diff[level][2]*(level===0?.87*(1+Math.max(0,time-300)/1500*.50):1)*(portalMode?1.4:1),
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

if(!e.big&&n>Math.hypot(W,H)*2+150)e.dead=true;
}
}
