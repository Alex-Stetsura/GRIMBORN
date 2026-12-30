const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),a=load(path.resolve(__dirname,'..')),r=a.run;
r(`var qaE,qaHits=[];
GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special")qaHits.push(q)});
function qaReset(type=2,dx=1,dy=0){main();hero=2;level=0;map=0;start();encounterPlan=null;time=720;p.x=p.y=0;p.inv=0;p.cool=1e9;p.need=1e9;p.hp=p.max=1e6;p.dx=dx;p.dy=dy;mx=dx;my=dy;keys={};enemies=[];enemyShots.length=0;qaHits=[];bossSpawnCount=[0,1,2,3,5,6].indexOf(type);spawn(true);qaE=boss;Object.assign(qaE,{x:-200*dx,y:-200*dy,attack:.8,shootCD:99});}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);updateEnemyShots(dt);}
function qaBegin(dt){for(let i=0;i<200&&!qaE.warn;i++)qaTick(dt);if(qaE.specialKind!=="emberFront")throw Error("no front: "+qaE.specialKind);}
function qaGeom(){return JSON.stringify(qaE.specialZones.map(({fired,...q})=>q));}
function qaRelease(dt){while(qaE.warn>0)qaTick(dt);if(!qaE.specialActive)throw Error("no release");}
function qaEnd(dt){while(qaE.specialActive>0)qaTick(dt);}
`);
let straight=0,dodge=0,lock=0,render=0,cover=0,native=0,arena=0,crowd=0;
for(const hz of [22,60]){
 const dt=1/hz;
 for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  r(`qaReset(2,${dx},${dy});var original=[qaE.speed,qaE.damage,qaE.max];qaBegin(${dt});var init=qaGeom();var n0=qaE.specialZones.length`);
  assert.equal(r('n0'),17);assert(r('qaE.specialZones.every((q,i,a)=>q.r<=420&&q.arc===.19&&q.shape==="sector"&&(!i||q.r>a[i-1].r&&q.t>a[i-1].t))'));
  assert.equal(r('qaE.specialDamage'),r('recurringProfile(qaE).damage*diff[level][2]*(1+Math.min(.2,(qaE.wave-1)*.02))'));
  const calls=JSON.parse(a.capture(()=>r('bossSpecialShape(qaE,.7)')));assert(calls.filter(z=>z[0]==='arc').length>=33);render++;
  r(`qaRelease(${dt});qaEnd(${dt})`);assert.equal(r('qaHits.length'),1,'straight retreat hit '+[hz,dx,dy]);assert(r('qaE.speed===original[0]&&qaE.damage===original[1]&&qaE.max===original[2]'));straight++;
  r(`qaReset(2,${dx},${dy});qaBegin(${dt});mx=-(${dy});my=${dx};qaRelease(${dt});qaEnd(${dt})`);assert.equal(r('qaHits.length'),0,'turn escape '+[hz,dx,dy]);dodge++;
  r(`qaReset(2,${dx},${dy});qaBegin(${dt});var first=qaGeom();mx=(${dx})*.88-(${dy})*.47;my=(${dy})*.88+(${dx})*.47;qaTick(${dt});`);assert.notEqual(r('first'),r('qaGeom()'));
  r(`while(qaE.warn>RecurringPressure.lock)qaTick(${dt});var fixed=qaGeom();mx=${dy};my=-(${dx});qaRelease(${dt});qaEnd(${dt})`);assert.equal(r('qaGeom()'),r('fixed'));assert.equal(r('qaHits.length'),0,'post-lock side escape '+[hz,dx,dy]);lock++;dodge++;
 }
 r(`qaReset();p.x=-100;p.y=0;mx=my=0;qaE.attack=0;qaTick(${dt})`);assert(r('qaE.specialKind==="flame"&&qaE.specialZones.length===6'));native++;
 r(`qaReset(3);qaE.attack=0;mx=my=0;qaTick(${dt})`);assert(r('qaE.specialKind==="charge"'));native++;
 r(`qaReset();var clipped=null,block=null;
 for(let cx=1;cx<=3&&!clipped;cx++)for(let cy=1;cy<=3&&!clipped;cy++)for(const w of LocationGeometry.cell(0,cx,cy).blocks.filter(q=>q.kind==="stream"))for(let y=w.y+28;y<w.y+w.h-28&&!clipped;y+=14){Object.assign(qaE,{x:w.x-190,y});Object.assign(p,{x:w.x+w.w+20,y});if(LocationGeometry.blocked(0,qaE.x,y,24)||LocationGeometry.blocked(0,p.x,y,12))continue;const q=executionerFrontPlan(qaE,{x:p.speed,y:0,n:dist(qaE,p)},1.04);if(q&&q.travel<420&&q.travel>155){clipped=q;block=w;}}`);
 assert(r('clipped&&clipped.z.every(z=>z.r<=clipped.travel)&&clipped.travel<=190'));
 r('commitRecurringPressurePlan(qaE,clipped);qaE.specialKind="emberFront";qaE.specialDamage=30;qaE.specialElapsed=0;qaE.specialActive=clipped.duration;');r(`while(qaE.specialActive>0)advanceRecurringSpecial(qaE,${dt})`);assert.equal(r('qaHits.length'),0);cover++;
 r(`qaReset();qaBegin(${dt});time=1800;spawnFinalGuardian();`);assert(r('GuardianArena.active()&&!qaE.warn&&!qaE.specialActive'));assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:200})'));arena++;
 r(`qaReset();var other={big:true,dead:false,warn:1,specialKind:"pursuitCharge",specialZones:[]};enemies.push(other)`);assert(!r('beginRecurringPressure(qaE,{x:p.speed,y:0,n:200})'));crowd++;
}
console.log("PASS "+JSON.stringify({straight,dodge,lock,render,cover,native,arena,crowd}));
