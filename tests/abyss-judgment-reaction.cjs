/* Native controlled judgment probes, simulated reaction delay after solid lock. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dir=process.argv[2]||root;
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),a=load(dir,[390,844]),r=a.run;
r(`let qaG,qaAr,qaHurt=0;
GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special")qaHurt++});
function setup(id,originX,originY,angle,radius,guardianRadius,guardianOffset,phase){
 main();map=7;hero=id;level=0;save.campaign.unlocked.fill(true);save.challengeHeroes[5]=true;if(${process.env.QA_STONE==="1"}){openCursedVows();if(!CursedVows.choose("stone"))throw Error("vow selection failed");main();}startNormalRun(false);if(${process.env.QA_STONE==="1"}&&CursedVows.current().id!=="stone")throw Error("stone vow not applied");
 p.need=p.cool=1e9;p.hp=p.max=2000;p.crit=0;p.inv=0;encounterPlan=null;sideQuest=sideSecret=null;spawnCD=nextBoss=9999;enemies=[];
 Object.assign(p,LocationGeometry.free(7,originX,originY,12));time=1800;qaG=spawnFinalGuardian();qaAr=GuardianArena.snapshot();qaG.hp=qaG.max*(phase===2?.5:.2);qaG.phase=phase;qaG.guardianAttackSerial=1;qaG.warn=qaG.specialActive=0;qaG.attack=0;
 const gx=qaAr.x+Math.cos(angle+guardianOffset)*guardianRadius,gy=qaAr.y+Math.sin(angle+guardianOffset)*guardianRadius,px0=qaAr.x+Math.cos(angle)*radius,py0=qaAr.y+Math.sin(angle)*radius;
 if(LocationGeometry.blocked(7,px0,py0,12)||LocationGeometry.blocked(7,gx,gy,24))return false;
 Object.assign(qaG,{x:gx,y:gy});Object.assign(p,{x:px0,y:py0});
 qaHurt=0;p.burst=0;mx=my=0;keys={};qaG.abyssRiftMotion=null;return true;
}
function tick(dt){time+=dt;anim+=dt;updatePlayer(dt);BossTypes.update(qaG,dt,dist(p,qaG));}
function lock(dt){tick(dt);if(!qaG.abyssJudgment)return false;while(qaG.warn>0&&!qaG.abyssJudgment.locked)tick(dt);return !!qaG.abyssJudgment?.locked;}
function legal(x,y){return Math.hypot(x-qaAr.x,y-qaAr.y)<=qaAr.radius-13&&!LocationGeometry.blocked(7,x,y,12)&&!LocationGeometry.firstBlock(7,p.x,p.y,x-p.x,y-p.y,12);}
function inside(zones,x,y){return zones.some(q=>insideBossZone(q,x,y));}
function nearestSafe(zones,budget){const clear=(x,y)=>!inside(zones,x,y)&&[0,Math.PI/2,Math.PI,Math.PI*1.5].every(a=>!inside(zones,x+${process.env.QA_MARGIN==="0"?0:3}*Math.cos(a),y+${process.env.QA_MARGIN==="0"?0:3}*Math.sin(a)));if(clear(p.x,p.y))return {x:p.x,y:p.y,d:0};
 for(const d of [...Array.from({length:Math.max(0,Math.floor((budget-4)/2)+1)},(_,i)=>4+i*2),budget])for(let k=0;k<64;k++){const a=k*Math.PI/32,x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(legal(x,y)&&clear(x,y))return {x,y,d};}return null;}
function walkTo(at,dt){let dx=at.x-p.x,dy=at.y-p.y,n=Math.hypot(dx,dy);let norm=Math.min(1,n/Math.max(1,p.speed*dt*nightSlowFactor()*CursedVows.movement()));mx=n>.4?dx/n*norm:0;my=n>.4?dy/n*norm:0;keys={};tick(dt);}
`);
let plans=0,unsafe=[],walks=0,skips=0;
for(const hz of [22,60])for(const hero of [1,5])for(const phase of (process.env.QA_FULL==="1"?[2,3]:[3]))for(const pos of [[0,0],[410,420]])for(const radius of (process.env.QA_FULL==="1"?[160,325,435]:[325,435]))for(let a0=0;a0<12;a0++)for(const gOffset of [0,.45]){
 const dt=1/hz,angle=a0*Math.PI/6;
 if(!r(`setup(${hero},${pos[0]},${pos[1]},${angle},${radius},${Math.max(30,radius-125)},${gOffset},${phase})&&lock(${dt})`)){skips++;continue;}
 plans++;const q=r('({x:p.x,y:p.y,remaining:qaG.warn,zones:qaG.specialZones.length,speed:p.speed})');
 // A player can react to the solid committed cue after .28s. Count
 // exact frame rounding, real speed, and all visibly marked future beats.
 r(`var geometry=()=>JSON.stringify(qaG.specialZones.map(({fired,...q})=>q));var locked=geometry();var reactAt=time+.28;while(time<reactAt-1e-8&&qaG.warn>0)tick(${dt});var budget=p.speed*nightSlowFactor()*CursedVows.movement()*qaG.warn;var target=nearestSafe(qaG.specialZones,budget);`);
 const hitNow=r('inside(qaG.specialZones,p.x,p.y)');
 const target=r('target');
 if(!target){unsafe.push({hz,hero,phase,pos,radius,a0,gOffset,...q,budget:r('budget'),hitNow});continue;}
 r(`while(qaG.warn>0){walkTo(target,${dt});if(geometry()!==locked)throw Error('locked beam retargeted');}while(qaG.specialActive>0)walkTo(target,${dt});`);
 if(r('qaHurt>0'))unsafe.push({hz,hero,phase,pos,radius,a0,gOffset,...q,budget:r('budget'),hitNow,walkHit:true,target,final:r("({x:p.x,y:p.y})")});else walks++;
 if(plans>6000)throw Error('bound');
}
console.log(JSON.stringify({stone:process.env.QA_STONE==="1",plans,skips,walks,unsafe:unsafe.length,examples:unsafe.slice(0,20)},null,2));
if(process.env.QA_REQUIRE_SAFE==='1')A.equal(unsafe.length,0);
