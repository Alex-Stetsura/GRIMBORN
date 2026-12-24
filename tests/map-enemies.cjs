/* Engine integration for cave/village mobs, persistent acid trails and severed arm. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const harness=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",harness+";return load;")(require,__dirname);
const app=load(root),r=app.run;
for(const area of [0,1,2]){
 r(`main();map=${area};start();time=200;for(let i=0;i<60;i++)spawn();`);
 assert(r(area===0?'enemies.every(e=>e.type<8)':area===1?'enemies.every(e=>e.type===8||e.type===9||(e.type>=13&&e.type<=16))&&enemies.some(e=>e.type===8)&&enemies.some(e=>e.type===9)':'enemies.every(e=>e.type===10||e.type===11)&&enemies.some(e=>e.type===10)&&enemies.some(e=>e.type===11)'));
 if(area){r('spawn(true);spawn(true)');assert(r(area===1?'activeBosses().map(e=>e.type).join(",")==="8,9"':'activeBosses().map(e=>e.type).join(",")==="10,11"'));assert(r('activeBosses().every(e=>e.bossKind==="mapRecurring"&&e.guardianProfile&&e.bossTitle)'));}
}
r('main();map=1;start();p.hp=p.max=200;let slime={type:9,x:p.x,y:p.y,dead:false,big:false};trackAcidTrail(slime,.1);');
assert(r('AcidTrails.length===1&&AcidTrails[0].radius===18'));
r('trackAcidTrail(slime,1)');assert.equal(r('AcidTrails.length'),1);
r('slime.x+=20;trackAcidTrail(slime,1);p.inv=0;let acidBefore=p.hp;updateMapEnemyHazards(.01)');
assert(r('AcidTrails.length===2&&p.hp<acidBefore'));
r('let afterAcid=p.hp;p.inv=0;updateMapEnemyHazards(.01)');assert(r('p.hp===afterAcid'));
r('for(let i=0;i<80;i++){slime.x+=20;trackAcidTrail(slime,1)}');assert(r('AcidTrails.length===16'));r('time=900;for(let i=0;i<80;i++){slime.x+=20;trackAcidTrail(slime,1)}');assert(r('AcidTrails.length===36'));
r('updateMapEnemyHazards(3)');assert.equal(r('AcidTrails.length'),0);
r('let troll={type:8,x:p.x+50,y:p.y,big:false,damage:12,speed:43,slamCD:0};moveTroll(troll,.01,50,-1,0);let lockX=troll.slamX,lockY=troll.slamY,pBefore=p.hp;p.x+=100;moveTroll(troll,1,50,-1,0);');
assert(r('p.hp===pBefore&&troll.slamX===lockX&&troll.slamY===lockY'));
r('p.x=lockX;p.y=lockY;p.inv=0;troll.slamCD=0;moveTroll(troll,.01,50,-1,0);moveTroll(troll,1,50,-1,0);');
assert(r('p.hp<pBefore'));
r('main();map=2;start();p.hp=p.max=2000;p.crit=0;nextBoss=1800;time=1800;spawnFinalGuardian();let giant=guardianRun.enemy;');
assert(r('giant.guardianId==="village"&&giant.phase===1&&!giant.armDetached'));
const bothArms=app.capture(()=>r('drawFinalGuardian(giant,100,150)'));
r('hit(giant,giant.max*.35);');
assert(r('giant.armDetached&&guardianRun.arm.type===12&&guardianRun.arm.big&&guardianRun.arm.miniBoss&&guardianRun.arm.hp===Math.round(giant.max*.18)'));
const oneArm=app.capture(()=>r('drawFinalGuardian(giant,100,150)'));
assert.notEqual(bothArms,oneArm);
r('let arm=guardianRun.arm;hit(giant,giant.max*.35);updateFinalGuardian(giant,.01,80);');
assert(r('giant.phase===3&&guardianRun.arm===arm&&activeBosses().filter(e=>e.type===12).length===1'));
r('arm.x=p.x+100;arm.y=p.y;let armStart=arm.x;arm.attack=999;updateEnemies(.1);');
assert(r('arm.x<armStart'));
r('beginGuardianWarning(arm)');assert(r('arm.warn>0&&arm.specialKind==="guardianArm"&&arm.specialZones.length>0'));
r('hit(giant,1e9);completeGuardianVictory()');assert(r('state==="play"&&guardianRun.mainDefeated&&!guardianRun.defeated&&!save.relics.ashenCrown'));
r('hit(arm,1e9);completeGuardianVictory()');assert(r('state==="over"&&save.relics.ashenCrown&&guardianRun.defeated'));
r('main();map=2;start();time=1800;spawnFinalGuardian();hit(guardianRun.enemy,1e9);');
assert(r('guardianRun.arm&&!guardianRun.arm.dead&&!guardianRun.defeated&&activeBosses().filter(e=>e.miniBoss).length===1'));
r('hit(guardianRun.arm,1e9);completeGuardianVictory()');assert(r('state==="over"&&guardianRun.defeated&&guardianRun.unlocked===null'));
const art=new Set();for(const type of [8,9,10,11,12])art.add(app.capture(()=>r(`drawMapCreature({type:${type},x:0,y:0,hit:0},60,90)`)));
assert.equal(art.size,5);
r('main();map=1;start();trackAcidTrail({type:9,x:p.x,y:p.y},.1);main();start();');assert.equal(r('AcidTrails.length'),0);
console.log("PASS forest unchanged, two themed enemy pools/recurring bosses, real acid damage/cap/expiry/reset, dodgeable troll slam, detached arm threshold/one-shot/one instance/movement/telegraph/dual victory and 5 distinct creature models");
