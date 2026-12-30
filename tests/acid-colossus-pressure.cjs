const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const h=fs.readFileSync(path.join(__dirname,'regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,__dirname),a=load(path.resolve(__dirname,'..')),r=a.run;
r(`let qaE,qaHits=[],qaBossHits=[];
GameEvents.on("player:hurt",q=>{if(q.kind==="acid"&&q.sourceTitle===qaE?.bossTitle)qaHits.push(q);if(q.kind==="boss-special")qaBossHits.push(q)});
function qaReset(dx=1,dy=0,phase=2,id=2,slow=false){main();map=1;hero=id;level=0;startNormalRun(false);encounterPlan=null;sideQuest=sideSecret=null;time=720;spawnCD=nextBoss=9999;Object.assign(p,{x:0,y:0,dx,dy,inv:0,need:1e9,cool:1e9,hp:1e6,max:1e6});p.caveWebUntil=slow?time+100:0;mx=dx;my=dy;keys={};enemies=[];AcidTrails.length=0;enemyShots.length=0;qaHits=[];qaBossHits=[];bossSpawnCount=1;spawn(true);qaE=boss;Object.assign(qaE,{x:-200*dx,y:-200*dy,attack:.8,shootCD:99,phase,hp:qaE.max*[.9,.55,.25][phase-1]});}
function qaTick(dt,move=true){time+=dt;anim+=dt;if(move)updatePlayer(dt);updateEnemies(dt);updateMapEnemyHazards(dt);updateCaveHazards(dt);updateEnemyShots(dt);}
function qaBegin(dt){for(let i=0;i<200&&!qaE.warn;i++)qaTick(dt);if(qaE.specialKind!=="acidColossusTrack")throw Error("no pressure "+qaE.specialKind);}
function qaGeom(){return JSON.stringify(qaE.specialZones.map(({fired,...q})=>q));}
function qaRelease(dt){while(qaE.warn>0)qaTick(dt);if(!qaE.specialActive)throw Error("no release");}
function qaEnd(dt){while(qaE.specialActive>0)qaTick(dt);}
function qaWalk(at,dt){const x=at.x-p.x,y=at.y-p.y,n=Math.hypot(x,y),f=Math.min(1,n/Math.max(1,p.speed*dt*caveSlowFactor()));mx=n>.2?x/n*f:0;my=n>.2?y/n*f:0;qaTick(dt);}
function qaPools(){return AcidTrails.filter(q=>q.colossus)}
`);
let straight=0,dodge=0,lock=0,render=0,cover=0,native=0,arena=0,crowd=0,slow=0,ttl=0,far=0;
for(const hz of [22,60]){
 const dt=1/hz;
 for(const phase of [2,3])for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])for(const web of [false,true]){
 r(`qaReset(${dx},${dy},${phase},2,${web});var old=[qaE.speed,qaE.damage,qaE.max];qaBegin(${dt})`);
 assert.equal(r('qaE.specialZones.length'),3);assert(r('qaE.specialZones.every(z=>!LocationGeometry.blocked(map,z.x,z.y,z.r))'));
 const calls=JSON.parse(a.capture(()=>r('bossSpecialShape(qaE,.7)')));assert.equal(calls.filter(z=>z[0]==='ellipse').length,6);assert(calls.filter(z=>z[0]==='ellipse').every(z=>z.length===8));render++;
 r(`qaRelease(${dt});qaEnd(${dt})`);assert.equal(r('qaPools().length'),3);assert(r('qaHits.length>=1&&qaHits.length<=2&&qaBossHits.length===0'),'straight pool hit '+[hz,phase,dx,dy,web]);assert(r('qaE.speed===old[0]&&qaE.damage===old[1]&&qaE.max===old[2]'));straight++;
 const ground=JSON.parse(a.capture(()=>r('drawMapHazards()')));assert(ground.filter(z=>z[0]==='ellipse').length>=6);assert(ground.filter(z=>z[0]==='ellipse').every(z=>z.length===8));render++;
 r(`qaReset(${dx},${dy},${phase},2,${web});qaBegin(${dt});var before=qaGeom();mx=(${dx})*.92-(${dy})*.35;my=(${dy})*.92+(${dx})*.35;qaTick(${dt});`);assert.notEqual(r('qaGeom()'),r('before'));
 r(`while(qaE.warn>0&&!qaE.acidTrack.locked)qaTick(${dt});var fixed=qaGeom(),safe={...qaE.acidTrack.safe};while(qaE.warn>0||qaE.specialActive>0){qaWalk(safe,${dt});if(qaGeom()!==fixed)throw Error("retarget after lock");}`);
 assert(r('qaHits.length===0&&qaBossHits.length===0'),'ordinary step escape '+[hz,phase,dx,dy,web]);lock++;dodge++;if(web)slow++;
 }
 // Real mixed cave crowd follows and performs its actual attacks; the
 // Colossus special remains finite with ordinary mob movement preserved.
 r(`qaReset();for(let i=0;i<12;i++){const a=i*Math.PI/6;const o={x:Math.cos(a)*210,y:Math.sin(a)*210,type:i%2?8:9,hp:40,max:40,speed:45,damage:5,dead:false,big:false,attack:0,warn:0,attackAnim:0,flankLane:i%8,shootCD:2,hit:0,bladeCD:0};enemies.push(o)}var live=enemies.slice(1).map(o=>({o,x:o.x,y:o.y}));qaBegin(${dt});qaRelease(${dt});qaEnd(${dt})`);
 assert(r('qaPools().length===3&&enemies.length>=10&&live.some(q=>Math.hypot(q.x-q.o.x,q.y-q.o.y)>8)&&p.hp>0&&AcidTrails.length<=36'));crowd++;
 r(`qaE.attack=999;mx=0;my=1;for(let i=0;i<Math.ceil(3/${dt});i++)qaTick(${dt})`);assert.equal(r('qaPools().length'),0);ttl++;
 r(`qaReset();for(let i=0;i<36;i++){spawn();const o=enemies[enemies.length-1],a=i*Math.PI/18;Object.assign(o,LocationGeometry.free(1,Math.cos(a)*280,Math.sin(a)*280,12));}var live=enemies.slice(1).map(o=>({o,x:o.x,y:o.y}));qaBegin(${dt});qaRelease(${dt});qaEnd(${dt})`);
 assert(r('qaPools().length===3&&enemies.length>=30&&live.some(q=>Math.hypot(q.x-q.o.x,q.y-q.o.y)>8)&&p.hp>0&&AcidTrails.length<=36'));crowd++;
 r(`qaReset();p.x=-100;p.y=0;mx=my=0;qaE.attack=0;var original=JSON.stringify(GuardianRules.attack("caveSlime",qaE.phase,qaE,p,0));BossTypes.update(qaE,${dt},dist(qaE,p));`);assert(r('qaE.specialKind==="caveSlime"&&qaGeom()===original'));native++;
 r(`qaReset();qaE.x=-325;qaBegin(${dt});qaRelease(${dt});qaEnd(${dt})`);assert(r('qaPools().length===3'));far++;
 r(`qaReset();qaBegin(${dt});qaRelease(${dt});time=1800;spawnFinalGuardian();`);assert(r('GuardianArena.active()&&qaPools().length===0&&!qaE.acidTrack&&!qaE.warn&&!qaE.specialActive'));arena++;
 r(`qaReset();var found=false;for(let cx=1;cx<=3&&!found;cx++)for(let cy=1;cy<=3&&!found;cy++)for(const w of LocationGeometry.cell(1,cx,cy).blocks){const x=w.x-170,y=w.y+w.h/2,px=w.x+w.w+35;if(px-x>410||LocationGeometry.blocked(1,x,y,24)||LocationGeometry.blocked(1,px,y,12))continue;Object.assign(qaE,{x,y});Object.assign(p,{x:px,y});const q=AcidColossus.plan(qaE,{x:p.speed,y:0,n:dist(qaE,p)},1.16);if(!q&&LocationGeometry.firstBlock(1,x,y,px-x,0,2)){found=true;break;}}`);assert(r('found'));cover++;
}
console.log("PASS "+JSON.stringify({straight,dodge,lock,render,cover,native,arena,crowd,slow,ttl,far}));
