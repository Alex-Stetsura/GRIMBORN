const assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const h=fs.readFileSync(path.join(__dirname,"regression.cjs"),"utf8").split("function menuTest(app)")[0];
const load=new Function("require","__dirname",h+";return load;")(require,__dirname);
const a=load(process.env.GRIMBORN_BASELINE||path.resolve(__dirname,"..")),r=a.run;
r(`let qaE,qaHits=[],qaStart;
GameEvents.on("player:hurt",q=>{if(q.kind==="boss-special"&&q.sourceTitle===qaE?.bossTitle)qaHits.push(q)});
function qaReset(area,type,dx=1,dy=0,phase=2,id=2,slow=false,waveOffset=2){
 main();map=area;hero=id;level=0;startNormalRun(false);encounterPlan=null;sideQuest=sideSecret=null;time=720;spawnCD=nextBoss=9999;
 Object.assign(p,{x:0,y:0,dx,dy,inv:0,need:1e9,cool:1e9,hp:1e6,max:1e6});p.nightSlowUntil=slow?time+100:0;mx=dx;my=dy;keys={};enemies=[];enemyShots.length=0;qaHits=[];bossSpawnCount=(type===[8,10,21,25,29,33,37][area-1]?0:1)+waveOffset;spawn(true);qaE=boss;if(qaE.type!==type)throw Error("wrong native spawn "+qaE.type);
 Object.assign(qaE,{x:-200*dx,y:-200*dy,attack:.8,shootCD:99,phase,hp:qaE.max*[.9,.55,.25][phase-1]});qaStart={x:qaE.x,y:qaE.y};
}
function qaTick(dt,move=true){time+=dt;anim+=dt;if(move)updatePlayer(dt);updateEnemies(dt);updateMapEnemyHazards(dt);updateCaveHazards(dt);updateNightHazards(dt);updateEnemyShots(dt);}
function qaBegin(dt){for(let i=0;i<200&&!qaE.warn;i++)qaTick(dt);}
function qaGeom(){return JSON.stringify(qaE.specialZones.map(({fired,...q})=>q));}
function qaRelease(dt){while(qaE.warn>0)qaTick(dt);}
function qaEnd(dt){while(qaE.specialActive>0)qaTick(dt);}
function qaWalk(at,dt){const x=at.x-p.x,y=at.y-p.y,n=Math.hypot(x,y),f=Math.min(1,n/Math.max(1,p.speed*dt*nightSlowFactor()));mx=n>.2?x/n*f:0;my=n>.2?y/n*f:0;qaTick(dt);}
`);
if(process.env.GRIMBORN_BASELINE||process.env.GRIMBORN_AUDIT){
 const results=[];
 for(const hz of [22,60])for(const [area,types] of [[1,[8,9]],[2,[10,11]],[3,[21,22]],[4,[25,26]],[5,[29,30]],[6,[33,34]],[7,[37,38]]])for(const type of types){
  r(`qaReset(${area},${type});for(let i=0;i<6*${hz};i++)qaTick(1/${hz})`);
  results.push({hz,area,type,special:r('qaE.specialKind'),hits:r('qaHits.length'),path:r('Math.round(p.x)'),gap:r('Math.round(dist(qaE,p))')});
 }
 console.log(JSON.stringify(results));process.exit(0);
}
let straight=0,dodge=0,lock=0,render=0,wall=0,native=0,arena=0,crowd=0,slow=0,flight=0;
for(const hz of [22,60]){
 const dt=1/hz;
 for(const phase of [2,3])for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])for(const web of [false,true]){
  r(`qaReset(5,30,${dx},${dy},${phase},2,${web});var old=[qaE.speed,qaE.damage,qaE.max];qaBegin(${dt});`);
  assert.equal(r('qaE.specialKind'),'gargoyleIntercept');
  assert(r('qaE.specialZones.length===1&&qaE.specialZones[0].r===31&&Math.hypot(qaE.tx-qaE.specialOX,qaE.ty-qaE.specialOY)<=515'));
  assert.equal(r('qaE.specialDamage'),r('qaE.guardianProfile.damage*(1+(qaE.phase-1)*.12)'));
  const calls=JSON.parse(a.capture(()=>r('bossSpecialShape(qaE,.7)')));assert.equal(calls.filter(z=>z[0]==='ellipse').length,1);assert(calls.filter(z=>z[0]==='ellipse').every(z=>z.length===8));assert.equal(calls.filter(z=>z[0]==='quadraticCurveTo').length,1);render++;
  r(`qaRelease(${dt});var q={...qaE.gargoyleIntercept},maxLift=0;while(qaE.specialActive>0&&qaE.specialElapsed<.24)qaTick(${dt});`);
  const bodyCalls=JSON.parse(a.capture(()=>r("BossArtV2.draw(qaE,X(qaE.x),Y(qaE.y))")));assert(bodyCalls.filter(z=>z[0]==="ellipse").every(z=>z.length===8));assert(r("BossArtV2.deathSnapshot(qaE).bob>40"));render++;
  r(`while(qaE.specialActive>0){qaTick(${dt});maxLift=Math.max(maxLift,qaE.gargoyleLift||0);if(qaE.specialElapsed<.56&&qaHits.length)throw Error("damage before landing");}`);
  assert(r('maxLift>46&&Math.hypot(qaE.x-q.tx,qaE.y-q.ty)<.00001&&qaE.gargoyleLift===0'));flight++;
  assert.equal(r('qaHits.length'),1,'straight retreat hit '+[hz,phase,dx,dy,web]);assert(r('qaE.speed===old[0]&&qaE.damage===old[1]&&qaE.max===old[2]'));straight++;
  r(`qaReset(5,30,${dx},${dy},${phase},2,${web});qaBegin(${dt});var before=qaGeom();mx=(${dx})*.92-(${dy})*.35;my=(${dy})*.92+(${dx})*.35;qaTick(${dt});`);assert.notEqual(r('qaGeom()'),r('before'));
  r(`while(qaE.warn>0&&!qaE.gargoyleIntercept.locked)qaTick(${dt});var fixed=qaGeom(),safe={...qaE.gargoyleIntercept.safe},ctrl=[qaE.gargoyleIntercept.cx,qaE.gargoyleIntercept.cy];while(qaE.warn>0||qaE.specialActive>0){qaWalk(safe,${dt});if(qaGeom()!==fixed)throw Error("retarget after lock");if(qaE.gargoyleIntercept&&(qaE.gargoyleIntercept.cx!==ctrl[0]||qaE.gargoyleIntercept.cy!==ctrl[1]))throw Error("path changed");}`);
  assert.equal(r('qaHits.length'),0,'walking escape '+[hz,phase,dx,dy,web]);lock++;dodge++;if(web)slow++;
 }
 // Native moving crowd, not fabricated fixed targets; actual game updates
 // include movement, enemy attacks and boss body-flight.
 for(const count of [12,36]){
  r(`qaReset(5,30);for(let i=0;i<${count};i++){spawn();const o=enemies[enemies.length-1],a=i*Math.PI*2/${count};Object.assign(o,LocationGeometry.free(5,Math.cos(a)*280,Math.sin(a)*280,12));}var live=enemies.slice(1).map(o=>({o,x:o.x,y:o.y}));qaBegin(${dt});qaRelease(${dt});qaEnd(${dt})`);
  assert(r('qaE.specialKind==="gargoyleIntercept"&&enemies.length>='+Math.floor(count*.8)+'&&live.some(q=>Math.hypot(q.x-q.o.x,q.y-q.o.y)>8)&&p.hp>0'));crowd++;
 }
 r(`qaReset(5,30);p.x=-100;p.y=0;mx=my=0;qaE.attack=0;var original=JSON.stringify(GuardianRules.attack("choirDive",qaE.phase,qaE,p,0));BossTypes.update(qaE,${dt},dist(qaE,p));`);assert(r('qaE.specialKind==="choirDive"&&qaGeom()===original'));native++;
 r(`qaReset(5,29);qaBegin(${dt})`);assert.equal(r('qaE.specialKind'),'silentProcession');native++;
 r(`qaReset(5,30);qaBegin(${dt});qaRelease(${dt});time=1800;spawnFinalGuardian();`);assert(r('GuardianArena.active()&&!qaE.gargoyleIntercept&&!qaE.gargoyleLift&&!qaE.warn&&!qaE.specialActive'));arena++;
 // Real Cathedral masonry rejects a curved path/landing if no lane exists.
 r(`qaReset(5,30);var found=false;for(let cx=1;cx<=3&&!found;cx++)for(let cy=1;cy<=3&&!found;cy++)for(const w of LocationGeometry.cell(5,cx,cy).blocks){const x=w.x-170,y=w.y+w.h/2,px=w.x+w.w+35;if(px-x>390||LocationGeometry.blocked(5,x,y,24)||LocationGeometry.blocked(5,px,y,12))continue;Object.assign(qaE,{x,y});Object.assign(p,{x:px,y});const q=GargoyleIntercept.plan(qaE,{x:p.speed,y:0,n:dist(qaE,p)},1.04);if(!q&&LocationGeometry.projectileBlock(5,x,y,px-x,0,12)){found=true;break;}}`);assert(r('found'));wall++;
 // Existing first wave unchanged, explicitly disallow special on wave1.
 r(`qaReset(5,30);qaE.wave=1;qaE.gargoyleRetreat=1;qaE.attack=0;BossTypes.update(qaE,${dt},dist(qaE,p));`);assert.equal(r('qaE.specialKind'),'choirDive');native++;
}
console.log("PASS "+JSON.stringify({straight,dodge,lock,render,wall,native,arena,crowd,slow,flight}));
