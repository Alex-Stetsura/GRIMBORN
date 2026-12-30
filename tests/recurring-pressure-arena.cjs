/* The actual final arena settles prior waves and constrains their bodies.
   New open-world pressure cannot create physically invalid locked paths there. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];const load=new Function('require','__dirname',h+';return load;')(require,__dirname),{run:r}=load(path.resolve(__dirname,'..'));
r(`var qaE,qaG;
function qaSpawn(type){bossSpawnCount=[0,1,2,3,5,6].indexOf(type);spawn(true);if(boss.type!==type)throw Error('wrong native boss');return boss;}
function qaSetup(type,arena=false){main();hero=2;level=0;map=0;start();encounterPlan=null;time=arena?1800:1790;p.x=p.y=0;p.inv=0;p.need=p.cool=1e9;enemies=[];qaE=qaSpawn(type);if(arena){qaG=spawnFinalGuardian();qaG.attack=999;Object.assign(qaE,{x:230,y:-200,attack:.8,shootCD:99});Object.assign(p,{x:380,y:-80});mx=my=.7;keys={};p.dx=p.dy=Math.SQRT1_2;}else{Object.assign(qaE,{x:-200,y:0,attack:.8,shootCD:99});p.x=p.y=0;mx=1;my=0;keys={};p.dx=1;p.dy=0;}}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);}
function qaBegin(dt){for(let i=0;i<200&&!qaE.warn;i++)qaTick(dt);if(!qaE.warn)throw Error('no real boss warning');}
`);
let arena=0,settle=0;
for(const hz of [22,60])for(const type of [1,3,5,6]){
 const dt=1/hz;
 // Exact real arena path which before correction bent a Marshal 63 units
 // out of its 26.875-unit warned strip. New pressure may not start at all.
 r(`qaSetup(${type},true);var stats=[qaE.hp,qaE.max,qaE.speed,qaE.damage];`);
 assert(r('GuardianArena.active()&&GuardianArena.boundBoss(qaE)'));
 assert(!r('beginRecurringPressure(qaE,recurringRetreat(qaE))'));
 r(`qaBegin(${dt})`);assert(!r('recurringPressureKind(qaE)'));
 assert.equal(r('qaE.specialKind'),({1:'spirits',3:'charge',5:'volley',6:'sigils'})[type]);
 assert(r('qaE.hp===stats[0]&&qaE.max===stats[1]&&qaE.speed===stats[2]&&qaE.damage===stats[3]'));
 arena++;
 // Actual arena entry interrupts a pre-existing new warning or active move,
 // once; no reset of that recurring boss HP, damage, or native speed.
 for(const active of [false,true]){
  r(`qaSetup(${type});qaBegin(${dt});var stats=[qaE.hp,qaE.max,qaE.speed,qaE.damage];`);assert(r('recurringPressureKind(qaE)'));
  if(active){r(`while(qaE.warn>0)qaTick(${dt})`);assert(r('qaE.specialActive>0'));}
  r('time=1800;qaG=spawnFinalGuardian();');assert(r('GuardianArena.active()&&GuardianArena.boundBoss(qaE)&&qaE.warn===0&&qaE.specialActive===0&&qaE.specialZones.length===0&&qaE.attack>=1.35'));
  assert(r('qaE.hp===stats[0]&&qaE.max===stats[1]&&qaE.speed===stats[2]&&qaE.damage===stats[3]'));assert(!r('beginRecurringPressure(qaE,recurringRetreat(qaE))'));settle++;
 }
}
console.log(`PASS ${arena} real final-bounded ordinary special patterns; ${settle} actual arena-entry warning/active cancellations, same native boss stats, 22/60Hz.`);
