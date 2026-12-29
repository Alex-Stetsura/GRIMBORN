/* Engine-linked integration, with deterministic terrain across eight map types. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),r=app.run;
for(let m=0;m<8;m++){
 r(`main();map=${m};level=0;start();encounterPlan=null;nextBoss=1800;time=1799;spawnCD=1e9;p.hp=p.max=1e8;p.need=1e9;p.cool=1e9;Object.assign(p,LocationGeometry.free(map,950+map*31,-670,12));`);
 assert(r('!GuardianArena.snapshot().active'));
 r('var oldBosses=[];for(let i=0;i<9;i++){spawn(true);var eb=boss;Object.assign(eb,{x:p.x+2000+i*50,y:p.y-2000,hp:eb.max*.55,phase:2,attack:3+i*.05});oldBosses.push(eb);}var oldBossStats=JSON.stringify(oldBosses.map(({hp,max,phase,attack,speed,damage})=>({hp,max,phase,attack,speed,damage})));var originX=p.x,originY=p.y;time=1800;spawnFinalGuardian();');
 assert(r('GuardianArena.snapshot().active&&GuardianArena.snapshot().radius===470&&GuardianArena.snapshot().x===originX&&GuardianArena.snapshot().y===originY'));
 assert(r('JSON.stringify(oldBosses.map(({hp,max,phase,attack,speed,damage})=>({hp,max,phase,attack,speed,damage})))===oldBossStats'));
 assert(r('oldBosses.every(e=>Math.hypot(e.x-originX,e.y-originY)<446&&!LocationGeometry.blocked(map,e.x,e.y,24))'));
 assert(r('oldBosses.every((e,i)=>oldBosses.every((o,j)=>i===j||dist(e,o)>=57.9))'));
 assert(r('!GuardianArena.snapshot().auraActive&&oldBosses.every(e=>GuardianArena.speedFactor(e)===1)'));
 // Exercise real updatePlayer movement and a real dash repeatedly toward edge.
 r('keys.KeyD=true;for(let i=0;i<500;i++){if(i%25===0){p.dash=0;dash();}updatePlayer(.08);}keys.KeyD=false');
 assert(r('Math.hypot(p.x-originX,p.y-originY)<458.01&&!LocationGeometry.blocked(map,p.x,p.y,12)'));
 // Force outward movement across the boundary from center, and validate collision.
 r('p.x=originX;p.y=originY;var oxA=p.x,oyA=p.y;LocationGeometry.move(map,p,10000,0,12);GuardianArena.constrain(p,oxA,oyA,12)');
 assert(r('Math.hypot(p.x-originX,p.y-originY)<458.01&&!LocationGeometry.blocked(map,p.x,p.y,12)'));
 // Aura timing and range, and actual central damage (including special metadata).
 r('var gx=guardianRun.enemy.x,gy=guardianRun.enemy.y;var candidate=oldBosses[0];candidate.x=gx+30;candidate.y=gy;time=1949.999');
 assert(r('!GuardianArena.snapshot().auraActive&&GuardianArena.damageFactor(candidate)===1'));
 r('time=1950;GuardianArena.tick();');
 assert(r('GuardianArena.snapshot().auraActive&&GuardianArena.buffed(candidate)&&GuardianArena.speedFactor(candidate)===1.15&&GuardianArena.damageFactor(candidate)===1.25'));
 r('var distant=oldBosses[1];distant.x=gx+341;distant.y=gy;var ordinary={big:false,dead:false,x:gx,y:gy};');
 assert(r('!GuardianArena.buffed(distant)&&!GuardianArena.buffed(ordinary)&&!GuardianArena.buffed(guardianRun.enemy)'));
 r('p.inv=0;var before=p.hp;takeDamage(40,{sourceBoss:candidate,sourceType:candidate.type,sourceBig:true,x:gx,y:gy,kind:"boss-special"});');
 assert(r('Math.abs(before-p.hp-50*(1-p.armor))<1e-5'));
 // Ordinary enemies remain free to move across the boundary; no arena clamp.
 r('enemies=[];spawn();var mob=enemies[0];var a=GuardianArena.snapshot();p.x=a.x;p.y=a.y;var gap=LocationGeometry.free(map,a.x+520,a.y,11);Object.assign(mob,gap);mob.type=1;mob.speed=72;var prior=dist(mob,p);for(let i=0;i<120;i++){updateEnemies(.1);if(mob.dead)break;}');
 // Map terrain can prevent a given approach but there is no arena membership restriction.
 assert(r('!GuardianArena.boundBoss(mob)'));
 assert(r('!mob.dead&&dist(mob,p)<prior'));
 r('guardianRun.enemy.dead=true;');
 assert(r('!GuardianArena.snapshot().auraActive&&GuardianArena.speedFactor(candidate)===1'));
 r('finish(false);');
 assert(r('!GuardianArena.snapshot().active'));
}
r('main();start();time=100;spawnFinalGuardian();');
assert(r('!GuardianArena.snapshot().active'));
r('main();start();time=1800;spawnFinalGuardian();main();');
assert(r('!GuardianArena.snapshot().active'));
console.log("PASS 8-map final circle: 9 surviving bosses preserved/separated; terrain-safe dash and movement; mobile-size enemy approach unblocked; aura timing/range/damage/expiry; death and new-run reset; no early arena.");
// Final arena cannot be bypassed with a new portal or secret duel.
r('main();start();level=2;time=1800;portalMode=false;portal={x:p.x,y:p.y};spawnFinalGuardian();portal={x:p.x,y:p.y};enterPortal();startMorbiusEncounter();');
assert(r('!portalMode&&!morbiusFight&&GuardianArena.active()'));
r('main();start();level=2;time=1800;portalMode=true;spawnFinalGuardian();');
assert(r('portalMode&&GuardianArena.active()'));
r('main();map=2;start();time=1800;spawnFinalGuardian();hit(guardianRun.enemy,1e9);');
assert(r('guardianRun.arm&&!guardianRun.arm.dead&&GuardianArena.active()&&!GuardianArena.snapshot().auraActive'));
r('hit(guardianRun.arm,1e9);');
assert(r('guardianRun.defeated&&!GuardianArena.active()'));
console.log("PASS portal gating, retained nightmare portal state, secret duel blocked, Village arena remains until detached arm defeat");
// Confirm aura is wired through the actual timed attack and ranged cast paths,
// not just the exported factor. Guardian reward/settlement are covered by
// unchanged T2 economy and seal-cinematics suites.
r('main();map=0;level=0;start();time=1799;spawn(true);var actualBoss=boss;time=1800;spawnFinalGuardian();time=1950;var g=guardianRun.enemy;actualBoss.x=g.x+40;actualBoss.y=g.y;actualBoss.specialKind="test";actualBoss.specialZones=[{shape:"disc",x:p.x,y:p.y,r:100,t:0,d:1}];actualBoss.specialDuration=1;actualBoss.specialElapsed=0;actualBoss.specialDamage=40;actualBoss.specialHit=false;p.hp=p.max=1e6;p.inv=0;var prevHP=p.hp;advanceRecurringSpecial(actualBoss,.1)');
assert(r('Math.abs(prevHP-p.hp-50*(1-p.armor))<1e-5'));
r('actualBoss.type=5;actualBoss.shootWarn=.01;actualBoss.shootCD=0;actualBoss.shotTX=p.x;actualBoss.shotTY=p.y;var shotCount=enemyShots.length;EnemyTypes.get(5).move(actualBoss,.02,80,0,1);');
assert(r('enemyShots.length===shotCount+1&&Math.abs(enemyShots.at(-1).damage-7*diff[level][2]*1.25)<1e-8'));
// The shooter now correctly cancels a stale target if actual range/LOS
// is lost. Use a genuine in-arena, out-of-aura shooter and legal current
// target, rather than a synthetic n=80 while p remains far away/covered.
r(`var archerArena=GuardianArena.snapshot(),legalShot=null;outer:for(let i=0;i<32;i++){const a=i*Math.PI/16,x=archerArena.x+Math.cos(a)*400,y=archerArena.y+Math.sin(a)*400;if(dist({x,y},g)<=340||LocationGeometry.blocked(map,x,y,24))continue;for(let j=0;j<16;j++){const b=j*Math.PI/8,tx=x+Math.cos(b)*100,ty=y+Math.sin(b)*100;if(Math.hypot(tx-archerArena.x,ty-archerArena.y)>458||LocationGeometry.blocked(map,tx,ty,12)||LocationGeometry.projectileBlock(map,x,y,tx-x,ty-y,1))continue;legalShot={x,y,tx,ty};break outer;}}if(!legalShot)throw Error("no legal out-of-aura cast");Object.assign(actualBoss,{x:legalShot.x,y:legalShot.y,shootWarn:.01});p.x=legalShot.tx;p.y=legalShot.ty;var actualN=dist(actualBoss,p),newCount=enemyShots.length;EnemyTypes.get(5).move(actualBoss,.02,actualN,(p.x-actualBoss.x)/actualN,(p.y-actualBoss.y)/actualN)`);
assert(r('!GuardianArena.buffed(actualBoss)&&enemyShots.length===newCount+1&&Math.abs(enemyShots.at(-1).damage-7*diff[level][2])<1e-8'));
console.log("PASS actual attack zone and archer cast damage +25% only inside active aura");
