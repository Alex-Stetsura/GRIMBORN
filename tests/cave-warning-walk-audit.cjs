/* Controlled native engine audit. Game code unchanged. Actual player input,
   spawn, updatePlayer/updateEnemies and hazard ticks; no teleport dodges.
   Optional baseline mode reports hit vs no hit instead of assuming fairness. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]),out=process.argv[3],h=fs.readFileSync(path.join(root,'tests','regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',h+';return load;')(require,path.join(root,'tests')),a=load(root),r=a.run;
r(`var qaE,qaHits=[],qaDefended=[],qaOrigin,qaWall,qaInitialSpeed;
GameEvents.on('player:hurt',q=>qaHits.push({kind:q.kind,type:q.sourceType,damage:q.damage,x:q.x,y:q.y,time}));
GameEvents.on('player:defended',q=>qaDefended.push(q.kind));
function qaCorridor(d,clearance=200){
 for(let x=-1000;x<1000;x+=70)for(let y=-1000;y<1000;y+=70){
  if(LocationGeometry.blocked(1,x,y,24)||LocationGeometry.blocked(1,x+d,y,12)||LocationGeometry.firstBlock(1,x,y,d,0,12))continue;
  if(!LocationGeometry.firstBlock(1,x+d,y,160,0,12)&&[-1,1].every(s=>!LocationGeometry.firstBlock(1,x+d,y,0,s*clearance,12)&&!LocationGeometry.blocked(1,x+d,y+s*clearance,12)))return {x,y,d};
 }throw Error('no open Cave corridor');
}
function qaFresh(h,id,at,covered=false){
 main();map=1;hero=h;level=1;start();encounterPlan=null;time=at;p.need=1e9;p.cool=1e9;p.inv=0;mx=my=0;keys={};enemies=[];enemyShots.length=0;resetCaveHazards();resetNightHazards();resetMapEnemyHazards();qaHits=[];qaDefended=[];
 qaE=null;const d=id===8?55:id===17?110:105;qaOrigin=qaCorridor(d,id===9?210:80);
 if(id===8){for(let i=0;i<500;i++){spawn();qaE=enemies.find(e=>e.type===8&&!e.big);if(qaE)break;enemies=[];}}
 else if(id===17){spawn(false,17);qaE=enemies[0];}
 else {bossSpawnCount=1;spawn(true);qaE=boss;}
 if(!qaE||qaE.type!==id)throw Error('wrong native enemy '+id);
 enemies=[qaE];Object.assign(qaE,{x:qaOrigin.x,y:qaOrigin.y,attack:0,caveCD:0,slamCD:0,shootCD:99});p.x=qaOrigin.x+d;p.y=qaOrigin.y;qaInitialSpeed=p.speed;
 if(covered){qaWall=null;
  for(let cx=-3;cx<=3&&!qaWall;cx++)for(let cy=-3;cy<=3&&!qaWall;cy++)for(const w of LocationGeometry.cell(1,cx,cy).blocks){const x=w.x-25,y=w.y+w.h*.5,tx=w.x+w.w+13;if(tx-x>(id===8?84:id===17?200:145)||!LocationGeometry.firstBlock(1,x,y,tx-x,0,0)||LocationGeometry.blocked(1,x,y,id===9?24:11)||LocationGeometry.blocked(1,tx,y,12))continue;qaWall={x,y,tx};break;}
  if(!qaWall)throw Error('no wall cover in reach '+id);qaE.x=qaWall.x;qaE.y=qaWall.y;p.x=qaWall.tx;p.y=qaWall.y;
 }
}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);updateMapEnemyHazards(dt);updateCaveHazards(dt);updateEnemyShots(dt);if(LocationGeometry.blocked(1,p.x,p.y,12))throw Error('illegal player position');}
function qaWarn(){return qaE.type===8?qaE.slamWarn||0:qaE.type===17?qaE.caveWarn||0:qaE.warn||0;}
function qaBegin(dt){for(let i=0;i<6&&!qaWarn();i++)qaTick(dt);if(!qaWarn())throw Error('warning missing '+qaE.type);}
function qaCommit(dt){while(qaWarn()&&OrdinaryAim.tracking(qaWarn()))qaTick(dt);}
function qaHit(kind){return qaHits.filter(h=>h.kind===kind);}
function qaTroll(dt,mode,web){qaFresh(qaHero,8,680);qaBegin(dt);
 if(web){caveAddHazard({kind:'web',x:p.x,y:p.y,radius:30,life:3.2,maxLife:3.2,damage:0});updateCaveHazards(dt);}
 if(mode==='retreat')mx=1;
 qaCommit(dt);const remain=qaWarn(),x=qaE.slamX,y=qaE.slamY,speed=p.speed,slow=caveSlowFactor();
 const cooldown=runDashCooldown();if(mode==='dash-react'){let elapsed=0;while(qaWarn()>0&&elapsed<.28){qaTick(dt);elapsed+=dt;}}
 if(mode==='walk'||mode==='dash'||mode==='dash-react'){mx=0;my=1;if(mode.startsWith('dash')){p.dx=0;p.dy=1;dash();}}
 while(qaWarn()>0)qaTick(dt);
 return {id:8,h:qaHero,mode,web,remain,speed,slow,cooldown,slamCooldown:qaE.slamCD,distance:Math.hypot(p.x-x,p.y-y),hits:qaHit('troll-slam'),defended:qaDefended,blocked:LocationGeometry.blocked(1,p.x,p.y,12),cast:qaE.attackKind};}
function qaRepeatTroll(dt,h){qaFresh(h,8,680);qaBegin(dt);qaCommit(dt);p.dx=0;p.dy=1;mx=0;my=1;dash();
 while(qaWarn()>0)qaTick(dt);const firstCastAt=time,firstDistance=Math.hypot(p.x-qaE.slamX,p.y-qaE.slamY);mx=my=0;
 for(let t=0;t<Math.ceil(7/dt)&&!qaWarn();t++){const dx=qaE.x-p.x,dy=qaE.y-p.y,n=Math.hypot(dx,dy);if(n>60){mx=dx/n;my=dy/n;}else if(n<43){mx=-dx/n;my=-dy/n;}else{mx=my=0;}qaTick(dt);}
 if(!qaWarn())throw Error('same troll second warning missing');const secondWarnAt=time,readyAtWarning=p.dash;mx=my=0;qaCommit(dt);const readyAtCommit=p.dash,remain=qaWarn();
 // Move laterally to the incoming direction, again with the real cooldown.
 const dx=p.x-qaE.x,dy=p.y-qaE.y,n=Math.hypot(dx,dy)||1;mx=-dy/n;my=dx/n;p.dx=mx;p.dy=my;dash();
 while(qaWarn()>0)qaTick(dt);const secondCastAt=time;
 return {id:8,h,mode:'second-cast',firstDistance,firstCastAt,secondWarnAt,secondCastAt,readyAtWarning,readyAtCommit,remain,cooldown:runDashCooldown(),hits:qaHit('troll-slam'),allHits:qaHits};}
function qaCrowdTroll(dt,h,early=false){qaFresh(h,8,680);const one=qaE;let two=null;
 for(let i=0;i<500&&!two;i++){spawn();two=enemies.find(e=>e!==one&&e.type===8&&!e.big);enemies=two?[one,two]:[one];}
 if(!two)throw Error('second ordinary troll spawn failed');let pos;
 for(const dx of [-45,-35,35,45])for(const dy of [50,40,30]){const x=p.x+dx,y=p.y+dy;if(!pos&&!LocationGeometry.blocked(1,x,y,11)&&!LocationGeometry.firstBlock(1,x,y,-dx,-dy,0))pos={x,y};}
 if(!pos)throw Error('open crowd setup missing');Object.assign(two,pos,{slamCD:.70});
 qaBegin(dt);if(early){mx=1;my=0;for(let i=0;i<Math.ceil(1.7/dt);i++)qaTick(dt);return {id:8,h,mode:'staggered-crowd-early-retreat',hits:qaHit('troll-slam'),allHits:qaHits,dashCooldown:p.dash,warns:[one.slamWarn||0,two.slamWarn||0],distance:Math.hypot(p.x-qaOrigin.x,p.y-qaOrigin.y)};}qaCommit(dt);p.dx=0;p.dy=1;mx=0;my=1;dash();let secondWarningAt=null,secondWarningCooldown=null;
 while(qaWarn()>0){qaTick(dt);if(two.slamWarn>0&&secondWarningAt===null){secondWarningAt=time;secondWarningCooldown=p.dash;}}
 const firstCast=time,firstHits=qaHit('troll-slam').length;mx=my=0;
 for(let i=0;i<Math.ceil(2/dt)&&two.slamWarn<=0;i++)qaTick(dt);
 if(secondWarningAt===null&&two.slamWarn>0){secondWarningAt=time;secondWarningCooldown=p.dash;}
 if(two.slamWarn>0){while(OrdinaryAim.tracking(two.slamWarn))qaTick(dt);const commitCooldown=p.dash,x=two.slamX,y=two.slamY;mx=0;my=-1;while(two.slamWarn>0)qaTick(dt);
  return {id:8,h,mode:'staggered-crowd',firstCast,firstHits,secondWarningAt,secondWarningCooldown,commitCooldown,remainingDistance:Math.hypot(p.x-x,p.y-y),hits:qaHit('troll-slam'),allHits:qaHits};}
 return {id:8,h,mode:'staggered-crowd',firstCast,firstHits,secondWarningAt,secondWarningCooldown,hits:qaHit('troll-slam'),allHits:qaHits};}
function qaBeam(dt,mode,covered){qaFresh(0,17,1164,covered);qaBegin(dt);qaCommit(dt);const rays=JSON.parse(JSON.stringify(qaE.caveRays)),remain=qaWarn();if(mode==='walk')my=1;
 while(qaWarn()>0)qaTick(dt);
 return {id:17,mode,covered,remain,speed:p.speed,rays,inside:rays.some(q=>cavePointSegment(p.x,p.y,q.x,q.y,q.tx,q.ty)<q.width),hits:qaHit('cave-beam'),cast:qaE.attackKind};}
function qaAcid(dt,mode,covered){qaFresh(0,9,1091,covered);qaBegin(dt);const warn=qaWarn(),kind=qaE.specialKind,initial=qaE.specialZones.some(q=>insideBossZone(q,p.x,p.y));if(mode==='walk')my=1;
 while(qaWarn()>0)qaTick(dt);const active=qaE.specialActive;while(qaE.specialActive>0)qaTick(dt);
 return {id:9,mode,covered,warn,kind,initial,active,speed:p.speed,hits:qaHit('boss-special'),allHits:qaHits,finalInZone:insideBossSpecial(qaE,p.x,p.y),zoneCount:qaE.specialZones.length};}
`);
const rows=[];
for(const hz of [22,60]){
 const dt=1/hz;
 for(const h of [0,2])for(const web of [false,true])for(const mode of ['stand','walk','dash','dash-react','retreat']){const q=r(`var qaHero=${h};qaTroll(${dt},${JSON.stringify(mode)},${web})`);rows.push({hz,...q});if(mode!=='retreat')assert.equal(q.cast,'troll-slam');if(mode==='stand')assert(q.hits.length||q.defended.length,'standing troll pressure');if(mode.startsWith('dash'))assert.equal(q.hits.length,0,'legal dash remains safe');}
 for(const h of [0,2]){const q=r(`qaRepeatTroll(${dt},${h})`);rows.push({hz,...q});assert.equal(q.readyAtWarning,0);assert.equal(q.readyAtCommit,0);assert.equal(q.hits.length,0);}
 for(const h of [0,2]){const q=r(`qaCrowdTroll(${dt},${h})`);rows.push({hz,...q});assert(q.secondWarningAt!==null&&q.secondWarningCooldown>0,'overlap pressure native stagger');const early=r(`qaCrowdTroll(${dt},${h},true)`);rows.push({hz,...early});assert.equal(early.hits.length,0,'legal earlier retreat in same setup');assert.equal(early.dashCooldown,0);}
 // Same actual map wall; troll must not announce an unreachable initial target.
 r(`qaFresh(0,8,680,true);qaTick(${dt})`);assert.equal(r('qaWarn()'),0);rows.push({hz,id:8,mode:'covered-before-warning',hits:r('qaHits'),warn:r('qaWarn()')});
 for(const covered of [false,true])for(const mode of ['stand','walk']){const q=r(`qaBeam(${dt},${JSON.stringify(mode)},${covered})`);rows.push({hz,...q});assert.equal(q.cast,'cave-beam');assert.equal(q.hits.length>0,q.inside);if(mode==='walk'&&!covered)assert.equal(q.hits.length,0);}
 // A real phase-I Acid salvo, not the later retreat-track pressure; its
 // native radial zones may be magical. Record cover semantics explicitly.
 for(const covered of [false,true])for(const mode of ['stand','walk']){const q=r(`qaAcid(${dt},${JSON.stringify(mode)},${covered})`);rows.push({hz,...q});assert.equal(q.kind,'caveSlime');assert(q.zoneCount>0);if(!covered&&mode==='stand')assert(q.hits.length===1);if(!covered&&mode==='walk')assert.equal(q.hits.length,0);}
}
fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log(JSON.stringify(rows.map(q=>({hz:q.hz,id:q.id,h:q.h,mode:q.mode,web:q.web,covered:q.covered,remain:q.remain,speed:q.speed,slow:q.slow,distance:q.distance,hits:q.hits.length,defended:q.defended,inside:q.inside})),null,2));
