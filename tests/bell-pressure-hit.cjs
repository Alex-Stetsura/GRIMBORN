const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,".."),baseline=process.argv[2]||process.env.GRIMBORN_BASELINE,h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0],load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(root),old=baseline&&load(baseline),r=a.run;
const setup=(app,evo,rank,area,wall)=>{
 const t=app.run;app.resetSeed();
 t(`main();hero=2;map=${wall?4:0};level=0;start();p.crit=0;p.damage=30;p.need=1e9;spawnCD=999;nextBoss=999;p.cool=999;p.dx=1;p.dy=0;mx=0;my=0;keys={};p.tollBell=${rank};p.tollBellCD=0;p.areaRank=${area};p.curseArea=1.07;if(${evo}){p.tollBell=5;p.veilRank=3;evolveRunWeapon('tollBell');}var radius=weaponRadius(48+4*p.tollBell+(isWeaponEvolved("tollBell")?20:0));
 var dummy=(x,y)=>({type:0,x,y,hp:10000,max:10000,dead:false,big:false,speed:0,damage:0,inv:0,hit:0,attackAnim:0});
 var tx=60,ty=0;
 if(${wall}){var block=LocationGeometry.cell(4,1,0).blocks.find(o=>o.kind==="fortWall");tx=block.x+block.w/2;ty=block.y+block.h+10;Object.assign(p,{x:tx,y:ty+40});}
 var target=dummy(tx,ty),edge=dummy(tx+radius-.05,ty),outside=dummy(tx+radius+.05,ty),near=${wall}?dummy(tx-22,ty):dummy(tx,ty+22),shadow=${wall}?dummy(tx,block.y-6):dummy(tx,ty-radius-.1);enemies=[target,edge,outside,near,shadow];time=5;var castAt=null,casts=0,damageEvents=[];if(typeof installedBellTrace==="undefined"){var installedBellTrace=true;GameEvents.on("weapon:cast",v=>{if(v.kind==="tollBell"){casts++;castAt=time;}});GameEvents.on("analytics:damage-dealt",v=>{if(v.kind==="tollBell")damageEvents.push({at:time,amount:v.appliedDamage,x:v.enemy.x,y:v.enemy.y})});}var originalRandom=typeof originalRandom==="function"?originalRandom:Math.random,rngCalls=0;Math.random=()=>{rngCalls++;return originalRandom()};`);
};
const trace=app=>app.run('JSON.stringify({time,castAt,casts,rngCalls,damageEvents,hp:enemies.map(e=>e.hp),cd:p.tollBellCD,burst:p.weaponBursts?.map(({id,evo,target,origin,angle,at,rays,marks,life,radius})=>({id,evo,target,origin,angle,at,rays,marks,life,radius})),sparks:p.weaponSparks})');
let matched=0,proof=[];
for(const wall of [false,true])for(const evo of [false,true])for(const rank of (evo?[5]:[1,3,5]))for(const area of [0,4])for(const schedule of [[1/22],[1/60],[.018,.044,.023,.039,.011]]){
 setup(a,evo,rank,area,wall);if(old)setup(old,evo,rank,area,wall);
 const r0=r('radius');
 if(wall)assert(r('LocationGeometry.firstBlock(map,tx,ty,shadow.x-tx,shadow.y-ty,0)!==null&&dist(target,shadow)<=radius'));
 let df=0;
 for(;df<80&&!r('p.weaponBursts?.length');df++){
  const dt=schedule[df%schedule.length];const step='time+='+dt+';updateWeapons('+dt+')';r(step);if(old){old.run(step);assert.equal(trace(a),trace(old),"native timing or damage changed");matched++;}
  if(!r('p.weaponBursts?.length')){
   assert(r('enemies.every(e=>e.hp===e.max)&&p.weaponDraw.tollBell.radius===radius'));
   const wind=a.capture(()=>r("ArsenalFX.ground()"));assert(wind.includes("drawImage")&&wind.includes('ellipse'));
  }
 }
 assert(df<80&&r('castAt===time&&casts===1&&target.hp<target.max&&edge.hp<edge.max&&near.hp<near.max&&outside.hp===outside.max&&shadow.hp===shadow.max'),JSON.stringify({wall,evo,rank,area,schedule,df,state:JSON.parse(r('JSON.stringify({time,castAt,casts,hp:enemies.map(e=>e.hp),target:p.weaponBursts?.[0]?.target,radius,tx,ty})'))}));
 assert(r('p.weaponBursts[0].radius===radius&&p.weaponBursts[0].at===castAt'));
 const impact=JSON.parse(a.capture(()=>r("ArsenalFX.ground()")));
 assert(impact.some(c=>c[0]==="ellipse"&&Math.abs(c[3]-r0)<1e-6&&Math.abs(c[4]-r0*.72)<1e-6));
 assert(impact.some(c=>c[0]==="drawImage"&&Math.abs(c.at(-2)-r0*2)<1e-6&&Math.abs(c.at(-1)-r0*1.44)<1e-6));
 if(wall){
  assert(impact.some(c=>c[0]==="clip"));
  assert(r('BellPressureArt.cover(p.weaponBursts[0])===BellPressureArt.cover(p.weaponBursts[0])'));
  assert(r('BellPressureArt.cover(p.weaponBursts[0]).length>=32'));
 }else assert(r('BellPressureArt.cover(p.weaponBursts[0])===null'));
 const beforeHp=r('JSON.stringify(enemies.map(e=>e.hp))');
 r('time+=.15;updateWeapons(.04)');assert.equal(r('JSON.stringify(enemies.map(e=>e.hp))'),beforeHp);
 if(old){old.run('time+=.15;updateWeapons(.04)');assert.equal(trace(a),trace(old));matched++;}
 proof.push({wall,evo,rank,area,schedule,radius:r0,castAt:r('castAt'),edgeHp:r('edge.hp'),outsideHp:r('outside.hp'),shadowHp:r('shadow.hp')});
}
console.log("PASS exact old native attack traces",matched,"frames,",proof.length,"actual cast configurations; full-radius wind-up/hit, real edge/cover/variable dt, no delayed hit");
console.log(JSON.stringify(proof.slice(0,8)));
// The target and legal upgrade may change during wind-up. The ground cue
// must follow the actual new target/radius, never invent a second cast.
setup(a,false,5,0,false);if(old)setup(old,false,5,0,false);
for(const app of [a,old].filter(Boolean))app.run("time+=.04;updateWeapons(.04);p.areaRank=4;p.veilRank=3;evolveRunWeapon('tollBell');enemies[0].x-=8;time+=.12;updateWeapons(.04)");
assert(r("p.weaponDraw.tollBell.evo===true&&p.weaponDraw.tollBell.radius===tollBellRadius()&&p.weaponDraw.tollBell.target.x===enemies[0].x&&casts===0"));
for(const app of [a,old].filter(Boolean))app.run("time+=.25;updateWeapons(.04)");
assert(r("casts===1&&p.weaponBursts[0].evo&&p.weaponBursts[0].radius===tollBellRadius()"));
if(old)assert.equal(trace(a),trace(old));
setup(a,false,5,0,false);r("time+=.04;updateWeapons(.04);enemies=[];time+=.1;updateWeapons(.04)");
assert(r("!p.weaponDraw.tollBell&&!p.weaponBursts?.length&&casts===0"));
assert(!a.capture(()=>r("ArsenalFX.ground()")).includes("drawImage"));
console.log("PASS actual moving target and evolution/radius change mid-windup sync, empty target cancels footprint without cast");
