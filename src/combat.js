// GRIMBORN | combat
function particle(x,y,color,n=5){

 if(window.gameSettings?.particles===false)return;

if(window.gameSettings?.graphics==="low"){
 n=Math.max(1,Math.floor(n*.3));
}

if(window.gameSettings?.graphics==="medium"){
 n=Math.max(1,Math.floor(n*.65));
}

for(let i=0;i<n;i++){
addEffect({
x,y,color,
vx:rnd(-40,40),vy:rnd(-38,16),
life:rnd(.15,.45)
});
}
}

function nearest(origin=p,used=[]){
let best=null,range=p.range*p.range;

for(let e of enemies){
if(e.dead||ghostPhased(e)||used.includes(e)||origin===p&&!visibleSoloAim(e))continue;
const dx=origin.x-e.x,dy=origin.y-e.y;
let n=dx*dx+dy*dy;

if(n<range){
range=n;
best=e;
}
}
return best;
}

function hit(e,damage,kind="normal",effect=null){
if(e.rootHeart){GuardianTransformations.hitRoot(e,damage);return;}
if(e.dead||ghostPhased(e))return;
if(e.ashOath&&NecropolisAshes.rejects(e))return;
if(e.finalGuardian&&GuardianTransformations.reject(e,damage))return;
if(e.immortalBy&&!e.immortalBy.dead){
 e.shieldFlash=.14;
 return;
}

const terrain=effect?.terrainDamage===true;
let crit=!terrain&&Math.random()<p.crit;
soundtrack.playSfx(effect?.castKind||kind,crit,{evolution:!!effect?.evolution});
if(!terrain){
damage*=(crit?p.critPower:1)*encounterModifier("damage")*nightPlayerDamageFactor()*nightRelicDamageFactor();
if(p.sealRush>time)damage*=1+.06*(p.rushRank||0);
if(p.hp<p.max*.4)damage*=1+.08*(p.emberRank||0);
if(e.hp>=e.max*.9)damage*=1+.09*(p.hunterRank||0);
if(e.big&&p.giantRank)damage*=1+p.giantRank*.08;
if(p.farHunt||p.closeOath){const d=dist(e,p);if(d>135)damage*=1+(p.farHunt||0)*.05;else if(d<65)damage*=1+(p.closeOath||0)*.05;}
if(!e.big&&p.execution&&e.hp-damage<=e.max*p.execution*.025)damage=Math.max(damage,e.hp);
}
damage=EliteEnemies.mitigation(e,nightEnemyProtection(e,damage));
const enemyHpBefore=Math.max(0,e.hp);
const reaction=terrain?null:ElementReactions.accepted(e,damage,kind,effect);
if(reaction)damage+=reaction.bonus;
if(e.finalGuardian&&!terrain)damage*=RegionalGuardianPhases.factor(e);
if(e.finalGuardian)damage=GuardianTransformations.limitHit(e,damage);
e.hp-=damage;
if(!e.boneGuard&&kind==="hex")window.ClassTraits?.hexImpact(p,e,Math.max(0,enemyHpBefore-Math.max(0,e.hp)),time);
if(!e.boneGuard)GameEvents.emit("analytics:damage-dealt",{ownerId:effect?.ownerId||"solo",hero,enemy:e,kind:effect?.analyticsKind||effect?.castKind||kind,baseKind:kind,evolution:!!effect?.evolution,ultimate:!!effect?.ultimate,ultimateKind:effect?.ultimateKind||(effect?.ultimate?p.ultimateState?.kind:undefined),critical:crit,reaction:reaction?.name,lethal:e.hp<=0,appliedDamage:Math.max(0,enemyHpBefore-Math.max(0,e.hp))});
if(e.finalGuardian){maybeDetachGuardianArm(e);GuardianTransformations.hit(e,enemyHpBefore);RegionalGuardianPhases.hit(e,enemyHpBefore);}
e.hit=.1;
GameEvents.emit("weapon:impact",{kind:effect?.castKind||kind,baseKind:kind,x:e.x,y:e.y,evolution:!!effect?.evolution,critical:crit});

let healed=terrain||e.boneGuard?0:Math.min(p.classLeechHitLimit??3,(level===0?damage:Math.min(enemyHpBefore,Math.max(0,damage)))*p.leech);
{
 healed=Math.min(healed,p.leechBudget||0);
 p.leechBudget=Math.max(0,(p.leechBudget||0)-healed);
}
const beforeLeech=p.hp;
p.hp=Math.min(p.max,p.hp+healed*nightCenserFieldFactor());
if(p.hp>beforeLeech&&!challengeNoHeal())window.ClassTraits?.leech(p,p.hp-beforeLeech,time);

if(fx.length<180){
addEffect({
x:e.x,y:e.y-28,
text:Math.ceil(damage),
color:crit?"#ffd45b":"#e8dfcf",
vx:0,vy:-24,life:.45
});
}

if(e.hp<=0){
if(e.boneGuard){retireBoneGuard(e);return;}
e.dead=true;e.killOwnerId=effect?.ownerId||"solo";e.killedByUltimate=!!effect?.ultimate;
if(e.killOwnerId==="solo"&&!e.storyConsequence&&!e.royalRetainer)window.ClassTraits?.kill(p,e,time);
if(e.royalRetainer){GameEvents.emit("guardian:retainerDeath",e);return;}
if(e.trialJudge||e.storyConsequence){GameEvents.emit("enemy:death",e);return;}
if(e.morbiusBoss){save.morbiusHero=true;morbiusEncounterDone=true;morbiusFight=false;enemies=enemies.filter(o=>o!==e);clearEnemyShots();resumeRecurringBosses();if(!save.awards.includes(4))save.awards.push(4);store();toast("☠ МОРБИУС ПОВЕРЖЕН · ВАМПИР ОТКРЫТ");GameEvents.emit("enemy:death",e);return;
}
if(e.type===6){
 for(const ally of enemies){
  if(ally.immortalBy===e)ally.immortalBy=null;
 }
 toast("✧ ОБЕРЕГ РАЗРУШЕН · ЗАЩИТА СНЯТА");
}
kills++;
if(!(typeof GuardianEcho!=="undefined"&&GuardianEcho.active())){save.kills++;save.bestiaryKills[e.type]=(Number(save.bestiaryKills[e.type])||0)+1;}

// Золото времени и награды запланированных боссов ведёт Economy.

gems.push({x:e.x,y:e.y,
value:(e.miniBoss?14:e.big?balanceProfile().bossXP:e.type===3?3:[2,8,13,17,18].includes(e.type)?2:1)*(e.encounterXp||1)});

particle(e.x,e.y,"#b89c75",9);

if(save.kills>=1)award(0);
if(save.kills>=100)award(1);
if(save.kills>=1000)award(2);

if(e.miniBoss){refreshBossPointer();toast("☠ МИНИ-БОСС ПОВЕРЖЕН");}
if(e.big&&!e.miniBoss){
 p.hp=Math.min(p.max,p.hp+p.max*balanceProfile().bossHeal);
 refreshBossPointer();
 store();
 if(!e.finalGuardian){const bounty=Economy.waveReward(e);toast("☠ БОСС ПОВЕРЖЕН"+(bounty?" · +"+Economy.format(bounty)+" ◈":"")+" · АКТИВНЫХ: "+activeBosses().length+(typeof GuardianEcho!=="undefined"&&GuardianEcho.active()?(guardianRun.spawned?" · ЭХО АКТИВНО":" · ВЫЗОВ У ПЕЧАТИ"):nextBoss<1800?" · СЛЕДУЮЩИЙ В "+clock(nextBoss):" · ФИНАЛ В 30:00"));}
}
GameEvents.emit("enemy:death",e);
}
}

// Earliest continuous impact fraction at a circle, including a projectile
// beginning inside it. A projectile does not skip bodies at low frame rates.
function shotCircleT(x,y,dx,dy,target,r){
 const ax=x-target.x,ay=y-target.y,C=ax*ax+ay*ay-r*r;
 if(C<=0)return 0;
 const A=dx*dx+dy*dy;if(A<1e-10)return Infinity;
 const B=ax*dx+ay*dy,disc=B*B-A*C;if(disc<0||B>=0)return Infinity;
 const t=(-B-Math.sqrt(disc))/A;return t>=0&&t<=1?t:Infinity;
}
function physicalShotBlocked(x,y,target){
 return !!LocationGeometry.projectileBlock(map,x,y,target.x-x,target.y-y,0);
}
function advanceEnemyArrow(b,dt){
 if(b.life<=0)return;
 const step=Math.min(dt,b.life),x=b.x,y=b.y,dx=b.vx*step,dy=b.vy*step;
 const wall=LocationGeometry.projectileBlock(map,x,y,dx,dy,1),stop=wall?.t??1;
 // Test shield and body only on the part of the ray before the first wall.
 let wardT=Infinity;
 if(p.boneWard>0&&p.boneCharges>0)wardT=shotCircleT(x,y,dx,dy,p,p.boneRadius);
 const hitT=shotCircleT(x,y,dx,dy,p,13);
 if(wardT<=stop&&(!wall||wardT<stop)&&wardT<=hitT&&!physicalShotBlocked(x+dx*wardT,y+dy*wardT,p)){
  b.x=x+dx*Math.min(stop,wardT+1e-6);b.y=y+dy*Math.min(stop,wardT+1e-6);
  if(interceptBoneShot(b))return;
 }
 if(hitT<=stop&&(!wall||hitT<stop)&&!physicalShotBlocked(x+dx*hitT,y+dy*hitT,p)){
  b.x=x+dx*hitT;b.y=y+dy*hitT;takeDamage(b.damage,b);particle(b.x,b.y,"#e98b55",6);b.life=0;return;
 }
 b.x=x+dx*stop;b.y=y+dy*stop;b.life-=step;
 if(b.kind==="spiderSpit"&&(wall||b.life<=0))ArsenalFX.impact(b.kind,b);
 if(wall){particle(b.x,b.y,"#a99a85",3);b.life=0;}
}
function updateEnemyShots(dt){
for(let b of enemyShots){
 if(b.kind==="abyss-seeker"){if(typeof LateSpecies!=="undefined")LateSpecies.steerSeeker(b,dt);advanceEnemyArrow(b,dt);continue;}
 if(b.kind==="ranged"||b.kind==="rift-shard"){advanceEnemyArrow(b,dt);continue;}
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
 if(b.life>0&&interceptBoneShot(b))continue;
 if(dist(b,p)<13){
  takeDamage(b.damage,b);
  particle(b.x,b.y,"#e98b55",6);
  b.life=0;
 }
}
recycleExpired(enemyShots,enemyShotPool);
}
function hexSplash(b,e){
 const radius=weaponRadius(p.hexRadius||30);
 castCue("hex",e,false,{origin:{x:e.x,y:e.y},radius});
 for(const other of enemies.slice())if(other!==e&&!other.dead&&!ghostPhased(other)&&dist(e,other)<radius)hit(other,b.damage*.35,"hex",{evolution:false,ownerId:b.ownerId});
}
function fireSplash(b,e){
 const radius=weaponRadius(p.evoFire?52:32);
 for(const other of enemies.slice())if(other!==e&&!other.dead&&!ghostPhased(other)&&dist(b,other)<radius)
  hit(other,b.damage*(p.evoFire?.75:.5),"fire",b);
 GameEvents.emit("weapon:elementSplashVisual",{kind:"fire",x:b.x,y:b.y,radius,evolution:!!p.evoFire});
}
function icePoisonImpact(b,e){
 if(b.kind==="ice"){
  if(!e.finalGuardian||GuardianTransformations.factor(e)!==0)e.frozen=Math.max(e.frozen||0,1.1+b.damage*.004+p.ice*.35);
  if(b.evolution){const radius=weaponRadius(34+p.ice*3);castCue("ice",e,false,{origin:{x:e.x,y:e.y},radius,evolution:true});GameEvents.emit("weapon:elementSplashVisual",{kind:"ice",x:e.x,y:e.y,radius,evolution:true});for(const other of enemies.slice())if(other!==e&&!other.dead&&!ghostPhased(other)&&Math.hypot(other.x-e.x,other.y-e.y)<radius){hit(other,b.damage*.38,"ice",{evolution:true,ownerId:b.ownerId});if(!other.big&&!(other.immortalBy&&!other.immortalBy.dead))other.frozen=Math.max(other.frozen||0,.65);}}
 }
 if(b.kind==="poison")poisonPools.push({x:e.x,y:e.y,radius:weaponRadius((34+p.poison*5)*(b.evolution?1.35:1)),life:3.2+p.poison*.45+(b.evolution?1.6:0),damage:b.damage*(b.evolution?.36:.28),acc:0,evolution:!!b.evolution,ownerId:b.ownerId});
}
function advancePlayerDirectShot(b,dt,grid,physical=true){
 const step=Math.min(dt,b.life),x=b.x,y=b.y,dx=b.vx*step,dy=b.vy*step;
 const wall=physical?LocationGeometry.projectileBlock(map,x,y,dx,dy,1):null,stop=wall?.t??1;
 const mx=x+dx*stop*.5,my=y+dy*stop*.5,r=Math.hypot(dx,dy)*stop*.5+23,targets=[];
 for(const e of grid.query(mx,my,r)){
  if(e.dead||ghostPhased(e)||b.hitTargets.includes(e))continue;
  if(b.basicReach&&(e.x-b.basicReach.x)**2+(e.y-b.basicReach.y)**2>b.basicReach.r2)continue;
  const t=shotCircleT(x,y,dx,dy,e,e.big?23:10);
  if(t>stop||wall&&t>=stop||physical&&physicalShotBlocked(x+dx*t,y+dy*t,e))continue;
  targets.push({e,t});
 }
 targets.sort((a,b)=>a.t-b.t);
 const speciesBarrier=physical&&typeof LateSpecies!=="undefined"?LateSpecies.projectileBarrier(x,y,dx,dy,stop):null;
 const armorBarrier=physical&&typeof RecurringLateTurns!=="undefined"?RecurringLateTurns.projectileBarrier(x,y,dx,dy,stop):null;
 const distinctBarrier=physical&&typeof RecurringDistinctTurns!=="undefined"?RecurringDistinctTurns.projectileBarrier(x,y,dx,dy,stop):null;
 const baseBarrier=armorBarrier&&(!speciesBarrier||armorBarrier.t<speciesBarrier.t)?armorBarrier:speciesBarrier,barrier=distinctBarrier&&(!baseBarrier||distinctBarrier.t<baseBarrier.t)?distinctBarrier:baseBarrier,
  hitBarrier=()=>barrier===distinctBarrier?RecurringDistinctTurns.hitBarrier(barrier,b,x,y,dx,dy):barrier===armorBarrier?RecurringLateTurns.hitBarrier(barrier,b,x,y,dx,dy):LateSpecies.hitBarrier(barrier,b,x,y,dx,dy);
 for(const {e,t} of targets){
  if(e.dead||ghostPhased(e))continue;
  if(barrier&&barrier.t<=t&&hitBarrier())return;
  b.x=x+dx*t;b.y=y+dy*t;if(typeof LateSpecies!=="undefined"&&LateSpecies.reflectShot(e,b)){b.hitTargets.push(e);b.pierce=0;b.life=0;return;}if(b.kind==="spiderSpit")ArsenalFX.impact(b.kind,b);hit(e,b.damage,b.kind,b);
  particle(b.x,b.y,b.kind==="arrow"?"#e7bd52":b.kind==="spear"?"#d8d1c0":b.kind==="bat"?"#a43d63":b.kind==="fire"?"#ff8b41":b.kind==="ice"?"#8ceaff":b.kind==="dragon"?"#85858a":(b.kind==="poison"||b.kind==="spiderSpit")?"#82b84e":"#96caff");
  if(!e.rootHeart){weaponDefinitions.get(b.kind)?.onHit?.(b,e);if(b.kind==="hex")hexSplash(b,e);if(b.kind==="fire")fireSplash(b,e);if(b.kind==="ice"||b.kind==="poison")icePoisonImpact(b,e);}b.hitTargets.push(e);b.pierce--;
  if(b.pierce<=0){b.life=0;return;}
 }
 if(barrier&&hitBarrier())return;
 b.x=x+dx*stop;b.y=y+dy*stop;b.life-=step;
 if(b.kind==="spiderSpit"&&(wall||b.life<=0))ArsenalFX.impact(b.kind,b);
 if(wall){particle(b.x,b.y,"#a99a85",3);b.life=0;}
}
// Radial silk uses the same continuous first-contact rule as direct shots,
// but solid terrain (not arrow-only cover) still stops it. A shared set
// prevents several strands of the same volley damaging one enemy twice.
function advanceLeinadWeb(b,dt,grid){
 const step=Math.min(dt,b.life),x=b.x,y=b.y,dx=b.vx*step,dy=b.vy*step;
 const wall=LocationGeometry.firstBlock(map,x,y,dx,dy,0),stop=wall?.t??1;
 const mx=x+dx*stop*.5,my=y+dy*stop*.5,r=Math.hypot(dx,dy)*stop*.5+23;
 let first=null,best=Infinity;
 for(const e of grid.query(mx,my,r)){
  if(e.dead||e.rootHeart||ghostPhased(e)||b.hitTargets.includes(e)||b.webHits?.has(e))continue;
  const t=shotCircleT(x,y,dx,dy,e,e.big?23:10);
  if(t>stop||wall&&t>=stop||t>=best)continue;
  const sx=x+dx*t,sy=y+dy*t;
  if(LocationGeometry.firstBlock(map,sx,sy,e.x-sx,e.y-sy,0))continue;
  first=e;best=t;
 }
 if(first){
  b.x=x+dx*best;b.y=y+dy*best;
  const before=first.hp;
  b.webHits?.add(first);
  hit(first,b.damage*(first.big?.18/.38:1),"leinadWeb",b);
  if(!first.dead&&!first.big&&first.hp<before)first.webSlowUntil=Math.max(first.webSlowUntil||0,time+LEINAD_WEB.slowSeconds);
  particle(b.x,b.y,"#96caff");weaponDefinitions.get(b.kind)?.onHit?.(b,first);
  b.hitTargets.push(first);b.pierce--;if(b.pierce<=0){b.life=0;return;}
 }
 b.x=x+dx*stop;b.y=y+dy*stop;b.life-=step;if(wall)b.life=0;
}
function updatePlayerShots(dt){
let grid=shots.length?buildEnemyGrid(enemies,GuardianTransformations.targets()):null;
for(let b of shots){
const definition=weaponDefinitions.get(b.kind);definition?.updateProjectile?.(b,dt);
if(b.life<=0)continue;
if(b.kind==="leinadWeb"){
 if(grid.source!==enemies)grid=buildEnemyGrid(enemies,GuardianTransformations.targets());
 advanceLeinadWeb(b,dt,grid);continue;
}
// Direct magical bolts, curses, spectral bats, fireballs, ice, poison and dragon bolts use a swept hit path.
// Their inherited terrain traversal, radius, speed, damage and pierce stay unchanged.
const physical=b.kind==="arrow"||b.kind==="spear"||b.kind==="spiderSpit";
if(physical||b.kind==="magic"||b.kind==="ashasArc"||b.kind==="bat"||b.kind==="hex"||b.kind==="fire"||b.kind==="ice"||b.kind==="poison"||b.kind==="dragon"){
 if(grid.source!==enemies)grid=buildEnemyGrid(enemies,GuardianTransformations.targets());
 advancePlayerDirectShot(b,dt,grid,physical);continue;
}
const travelDT=Math.min(dt,b.life);
b.x+=b.vx*travelDT;
b.y+=b.vy*travelDT;
b.life-=travelDT;

if(grid.source!==enemies)grid=buildEnemyGrid(enemies,GuardianTransformations.targets());
for(let e of grid.query(b.x,b.y,23)){
if(e.dead||ghostPhased(e))continue;

if(!b.hitTargets.includes(e)&&(!definition?.canHit||definition.canHit(b,e))&&dist(b,e)<(e.big?23:10)){
hit(e,b.damage,b.kind|| (b.fire?"fire":"normal"),b);
particle(b.x,b.y,b.kind==="bat"?"#a43d63":b.kind==="arrow"?"#e7bd52":b.kind==="spear"?"#d8d1c0":b.kind==="ice"?"#8ceaff":b.kind==="dragon"?"#85858a":(b.kind==="poison"||b.kind==="spiderSpit")?"#82b84e":b.fire?"#ff8b41":"#96caff");
if(!e.rootHeart)weaponDefinitions.get(b.kind)?.onHit?.(b,e);
b.hitTargets.push(e);
b.pierce--;
if(b.pierce<=0)b.life=0;
break;
}
}
}
for(const pool of poisonPools){pool.life-=dt;pool.acc+=dt;if(pool.acc>=.45){pool.acc=0;for(const e of enemies){if(!e.dead&&dist(pool,e)<pool.radius)hit(e,pool.damage,"poison",{evolution:!!pool.evolution,ownerId:pool.ownerId});}}}
poisonPools=poisonPools.filter(v=>v.life>0);
}
