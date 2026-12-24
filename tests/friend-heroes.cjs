const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const a=load(root),r=a.run;
assert(r('heroes.length===10&&[7,8,9].every(heroUnlocked)&&!isMeleeHero(7)&&isMeleeHero(8)&&isMeleeHero(9)'));
assert(r('getClassProgression("ashas").hero===7&&getClassProgression("leinad").hero===8&&getClassProgression("chapaevsk").hero===9'));
r('let castLog=[],impactLog=[],ultLog=[];GameEvents.on("weapon:cast",e=>castLog.push(e));GameEvents.on("weapon:impact",e=>impactLog.push(e));GameEvents.on("player:ultimate-step",e=>ultLog.push(e));');
for(const id of [7,8,9]){
 r(`main();hero=${id};start();if(hero===8)p.archanit.stage=2;p.crit=0;p.need=1e9;spawnCD=999;nextBoss=999;enemies=[];castLog.length=impactLog.length=0;let front${id}={type:0,x:p.x+50,y:p.y,hp:1000,max:1000,dead:false};let back${id}={type:0,x:p.x-65,y:p.y,hp:1000,max:1000,dead:false};enemies=[front${id},back${id}];updateWeapons(.04);`);
 assert(r(`hero===${id}&&p.cool>0&&castLog.length===${id===8?2:1}`));
 if(id===7){
  assert(r('shots.length===2&&shots.every(b=>b.kind==="ashasArc"&&b.damage>0)&&shots[0].y!==shots[1].y&&shots[0].hand!==shots[1].hand'));
  r('for(let i=0;i<20;i++)updatePlayerShots(.04)');
  assert(r('front7.hp<1000&&back7.hp===1000&&impactLog.some(e=>e.kind==="ashasArc")'));
  r('clearProjectiles();p.multi=3;shoot(front7)');assert(r('shots.length===6'));
 }else if(id===8)assert(r('front8.hp<1000&&back8.hp===1000&&castLog.some(e=>e.kind==="leinadClaw"&&e.radius===98)'));
 else assert(r('front9.hp<1000&&back9.hp<1000&&castLog[0].kind==="chapaEcho"&&castLog[0].radius===108'));
 r('p.dash=0;dash()');assert(r('p.dash>0&&p.inv>0'));
 r(`save.morbius=true;p.ultimateReady=true;p.ultimateCharge=100;let oldHP${id}=front${id}.hp;ultimate();updateHeroUltimate(.04)`);
 if(id===9){assert(r("front9.hp===oldHP9&&p.ultimateCharge===0"));r("time+=.7;updateHeroUltimate(.04)");assert(r('p.ultimateState.hero===9&&front9.hp<oldHP9&&ultLog.at(-1).stage==="roar"'));}
 else assert(r(`p.ultimateState.hero===${id}&&p.ultimateCharge===0&&front${id}.hp<oldHP${id}&&ultLog.at(-1).stage==="pulse"`));
 r('time=p.ultimateState.ends+.1;updateHeroUltimate(.04)');assert(r('p.ultimateState===null'));
}
assert(r('HeroUltimateDefs.slice(7).map(d=>d.id).join(",")==="ashasStorm,leinadPounce,chapaRoar"'));
r('hero=7;save.classRanks.ashas.damage=1;start();let boosted=p.damage;hero=8;start()');assert(r('boosted>heroes[7][2]&&p.damage===heroes[8][2]'));
console.log("PASS three open Test2 heroes, real paired directed projectile/claw/360 echo, multishot and melee gating, damage and directional hit, dash, each distinct charged ultimate, class rank isolation");
