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
if(e.dead||ghostPhased(e)||used.includes(e))continue;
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
if(e.dead||ghostPhased(e))return;
if(e.immortalBy&&!e.immortalBy.dead){
 e.shieldFlash=.14;
 return;
}

let crit=Math.random()<p.crit;
soundtrack.playSfx(effect?.castKind||kind,crit,{evolution:!!effect?.evolution});
damage*=(crit?p.critPower:1)*encounterModifier("damage")*nightPlayerDamageFactor()*nightRelicDamageFactor();
if(e.big&&p.giantRank)damage*=1+p.giantRank*.08;
if(p.farHunt||p.closeOath){const d=dist(e,p);if(d>135)damage*=1+(p.farHunt||0)*.05;else if(d<65)damage*=1+(p.closeOath||0)*.05;}
if(!e.big&&p.execution&&e.hp-damage<=e.max*p.execution*.025)damage=Math.max(damage,e.hp);
damage=EliteEnemies.mitigation(e,nightEnemyProtection(e,damage))*(window.HeraldShouts?.incoming(e)||1);
const enemyHpBefore=Math.max(0,e.hp);
const reaction=ElementReactions.accepted(e,damage,kind,effect);
if(reaction)damage+=reaction.bonus;
e.hp-=damage;
if(kind==="hex")window.ClassTraits?.hexImpact(p,e,Math.max(0,enemyHpBefore-Math.max(0,e.hp)),time);
GameEvents.emit("analytics:damage-dealt",{ownerId:effect?.ownerId||"solo",hero,enemy:e,kind:effect?.analyticsKind||effect?.castKind||kind,baseKind:kind,evolution:!!effect?.evolution,ultimate:!!effect?.ultimate,ultimateKind:effect?.ultimateKind||(effect?.ultimate?p.ultimateState?.kind:undefined),critical:crit,reaction:reaction?.name,lethal:e.hp<=0,appliedDamage:Math.max(0,enemyHpBefore-Math.max(0,e.hp))});
if(e.finalGuardian)maybeDetachGuardianArm(e);
e.hit=.1;
GameEvents.emit("weapon:impact",{kind:effect?.castKind||kind,baseKind:kind,x:e.x,y:e.y,evolution:!!effect?.evolution,critical:crit});

let healed=Math.min(p.classLeechHitLimit??3,(level===0?damage:Math.min(enemyHpBefore,Math.max(0,damage)))*p.leech);
{
 healed=Math.min(healed,p.leechBudget||0);
 p.leechBudget=Math.max(0,(p.leechBudget||0)-healed);
}
const beforeLeech=p.hp;
p.hp=Math.min(p.max,p.hp+healed);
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
e.dead=true;e.killOwnerId=effect?.ownerId||"solo";e.killedByUltimate=!!effect?.ultimate;
if(e.killOwnerId==="solo"&&!e.storyConsequence)window.ClassTraits?.kill(p,e,time);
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
if(!window.DotExpedition?.ownsRun()){save.kills++;save.bestiaryKills[e.type]=(Number(save.bestiaryKills[e.type])||0)+1;}

// Золото времени и награды запланированных боссов ведёт Economy.

gems.push({x:e.x,y:e.y,
value:(e.miniBoss?14:e.big?balanceProfile().bossXP:e.type===3?3:[2,8,13,17,18].includes(e.type)?2:1)*(e.encounterXp||1)});

particle(e.x,e.y,"#b89c75",9);

if(!window.DotExpedition?.ownsRun()){if(save.kills>=1)award(0);if(save.kills>=100)award(1);if(save.kills>=1000)award(2);}

if(e.miniBoss){refreshBossPointer();toast("☠ МИНИ-БОСС ПОВЕРЖЕН");}
if(e.big&&!e.miniBoss){
 p.hp=Math.min(p.max,p.hp+p.max*balanceProfile().bossHeal);
 refreshBossPointer();
 store();
 if(!e.finalGuardian){const bounty=Economy.waveReward(e);toast("☠ БОСС ПОВЕРЖЕН"+(bounty?" · +"+Economy.format(bounty)+" ◈":"")+" · АКТИВНЫХ: "+activeBosses().length+(nextBoss<1800?" · СЛЕДУЮЩИЙ В "+clock(nextBoss):" · ФИНАЛ В 30:00"));}
}
GameEvents.emit("enemy:death",e);
}
}

function updateEnemyShots(dt){
for(let b of enemyShots){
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
function updatePlayerShots(dt){
let grid=shots.length?buildEnemyGrid(enemies):null;
for(let b of shots){
const definition=weaponDefinitions.get(b.kind);definition?.updateProjectile?.(b,dt);
if(b.life<=0)continue;
const travelDT=b.kind==="leinadWeb"?Math.min(dt,b.life):dt;
if(b.kind==="leinadWeb"&&LocationGeometry.firstBlock(map,b.x,b.y,b.vx*travelDT,b.vy*travelDT,0)){b.life=0;continue;}
b.x+=b.vx*travelDT;
b.y+=b.vy*travelDT;
b.life-=dt;

if(grid.source!==enemies)grid=buildEnemyGrid(enemies);
for(let e of grid.query(b.x,b.y,23)){
if(e.dead||ghostPhased(e))continue;

if(!b.hitTargets.includes(e)&&!(b.kind==="leinadWeb"&&(b.webHits?.has(e)||LocationGeometry.firstBlock(map,b.x,b.y,e.x-b.x,e.y-b.y,0)))&&(!definition?.canHit||definition.canHit(b,e))&&dist(b,e)<(e.big?23:10)){
if(b.kind==="leinadWeb"){
 const before=e.hp;
 b.webHits?.add(e);
 hit(e,b.damage*(e.big?.18/.38:1),"leinadWeb",b);
 if(!e.dead&&!e.big&&e.hp<before)e.webSlowUntil=Math.max(e.webSlowUntil||0,time+LEINAD_WEB.slowSeconds);
}else hit(e,b.damage,b.kind|| (b.fire?"fire":"normal"),b);
particle(b.x,b.y,b.kind==="bat"?"#a43d63":b.kind==="arrow"?"#e7bd52":b.kind==="spear"?"#d8d1c0":b.kind==="ice"?"#8ceaff":b.kind==="dragon"?"#85858a":b.kind==="poison"?"#82b84e":b.fire?"#ff8b41":"#96caff");
weaponDefinitions.get(b.kind)?.onHit?.(b,e);
if(b.kind==="hex"){
 const radius=weaponRadius(p.hexRadius||30);
 castCue("hex",e,false,{origin:{x:e.x,y:e.y},radius});
 for(const other of enemies.slice())if(other!==e&&!other.dead&&!ghostPhased(other)&&dist(e,other)<radius)hit(other,b.damage*.35,"hex",{evolution:false,ownerId:b.ownerId});
}
if(b.kind==="ice"){
 e.frozen=Math.max(e.frozen||0,1.1+b.damage*.004+p.ice*.35);
 if(b.evolution){const radius=weaponRadius(34+p.ice*3);castCue("ice",e,false,{origin:{x:e.x,y:e.y},radius,evolution:true});for(const other of enemies.slice())if(other!==e&&!other.dead&&!ghostPhased(other)&&Math.hypot(other.x-e.x,other.y-e.y)<radius){hit(other,b.damage*.38,"ice",{evolution:true,ownerId:b.ownerId});if(!other.big&&!(other.immortalBy&&!other.immortalBy.dead))other.frozen=Math.max(other.frozen||0,.65);}}
}
if(b.kind==="poison")poisonPools.push({x:e.x,y:e.y,radius:weaponRadius((34+p.poison*5)*(b.evolution?1.35:1)),life:3.2+p.poison*.45+(b.evolution?1.6:0),damage:b.damage*(b.evolution?.36:.28),acc:0,evolution:!!b.evolution,ownerId:b.ownerId});
if(b.kind==="spear"||b.kind==="bat"||b.kind==="arrow"){b.hitTargets.push(e);b.pierce--;if(b.pierce<=0)b.life=0;continue;}

if(b.fire){
for(let o of enemies){
if(o!==e&&dist(b,o)<weaponRadius(p.evoFire?52:32))
hit(o,b.damage*(p.evoFire ? .75 : .5),"fire",b);
}
}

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
