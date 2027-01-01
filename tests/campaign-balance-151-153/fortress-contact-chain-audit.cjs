/* Native actual Guardian contact and ordinary committed chain warning audit.
   Controlled positions only; real input, native geometry, no teleport escape. */
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]),out=process.argv[3],source=fs.readFileSync(path.join(root,'tests','regression.cjs'),'utf8').split('function menuTest(app)')[0];
const load=new Function('require','__dirname',source+';return load;')(require,path.join(root,'tests')),a=load(root),r=a.run;
r(`var qaE,qaHits=[],qaDefended=[],qaOrigin;
GameEvents.on('player:hurt',q=>{const at={x:q.x,y:q.y},z=qaE?.lateChain;qaHits.push({kind:q.kind,type:q.sourceType,big:q.big,damage:q.damage,time,x:at.x,y:at.y,sx:q.sourceX,sy:q.sourceY,actualEnemyDistance:Math.hypot(at.x-qaE.x,at.y-qaE.y),visible:visibleCombatBody(qaE),chainDistance:z?cavePointSegment(at.x,at.y,z.a.x,z.a.y,z.b.x,z.b.y):null,lineToHitBlocked:!!LocationGeometry.firstBlock(map,q.sourceX,q.sourceY,at.x-q.sourceX,at.y-q.sourceY,0)});});
GameEvents.on('player:defended',q=>qaDefended.push(q.kind));
function qaBase(h,tier){main();map=4;hero=h;level=tier;start();encounterPlan=null;sideQuest=sideSecret=null;time=1262;p.need=1e9;p.cool=1e9;p.inv=0;mx=my=0;keys={};enemies=[];enemyShots.length=0;resetNightHazards();resetCaveHazards();resetMapEnemyHazards();qaHits=[];qaDefended=[];qaOrigin=null;}
function qaOpen(d,chain){for(let x=-1000;x<1000&&!qaOrigin;x+=70)for(let y=-1000;y<1000&&!qaOrigin;y+=70){if(LocationGeometry.blocked(4,x,y,24)||LocationGeometry.blocked(4,x+d,y,12)||LocationGeometry.firstBlock(4,x,y,d,0,12))continue;const line=(x,y,dx,dy)=>!LocationGeometry.firstBlock(4,x,y,dx,dy,12);if(!line(x+d,y,100,0))continue;if(chain&&(!line(x+d,y,0,75)||!line(x+d,y+75,80,0)||!line(x+d,y+75,0,-75)||!line(x+d+37,y,0,75)||!line(x+d+37,y,0,-60)))continue;qaOrigin={x,y,d};}if(!qaOrigin)throw Error('no genuine open Fortress corridor');return qaOrigin;}
function qaTick(dt){time+=dt;updatePlayer(dt);updateEnemies(dt);updateMapEnemyHazards(dt);updateCaveHazards(dt);updateNightHazards(dt);updateEnemyShots(dt);if(LocationGeometry.blocked(4,p.x,p.y,12))throw Error('illegal player position');}
function qaWalk(x,y,dt){const dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy),a=n<.001?0:Math.min(1,n/(p.speed*nightSlowFactor()*RegionalGuardianPhases.movement()*dt));mx=n<.001?0:dx/n*a;my=n<.001?0:dy/n*a;qaTick(dt);}
function qaGuardian(h,tier,phase,mode,slow,covered=false){qaBase(h,tier);const d=mode==='stand'?23.3:mode==='outside'?28:26.9;qaOpen(d,false);Object.assign(p,{x:qaOrigin.x+d,y:qaOrigin.y});time=1800;qaE=spawnFinalGuardian();if(!qaE?.finalGuardian)throw Error('native Guardian missing');enemies=[qaE];GuardianArena.reset();GuardianArena.begin(qaE);Object.assign(qaE,{x:qaOrigin.x,y:qaOrigin.y,phase,hp:qaE.max*[.9,.55,.25][phase-1],attack:999,warn:0,specialActive:0});
 if(covered)throw Error('contact cover geometry not needed');if(slow){nightField({x:p.x,y:p.y,r:29,t:0},NightRules.defs[22],{damage:8});updateNightHazards(1/60);}
 const startDistance=dist(p,qaE),speed=p.speed,slowFactor=nightSlowFactor(),visible=visibleCombatBody(qaE);
 if(mode==='retreat'||mode==='dash'){mx=1;if(mode==='dash'){p.dx=1;p.dy=0;dash();}}
 return {startDistance,speed,slowFactor,visible};}
function qaChain(h,covered=false){qaBase(h,1);qaOpen(90,true);spawn(false,47);qaE=enemies[0];if(!qaE||qaE.type!==47)throw Error('ordinary Chain Overseer spawn failed');enemies=[qaE];Object.assign(qaE,{x:qaOrigin.x,y:qaOrigin.y,lateCD:0});p.x=qaOrigin.x+90;p.y=qaOrigin.y;
 if(covered){let wall=null;for(let cx=-3;cx<=3&&!wall;cx++)for(let cy=-3;cy<=3&&!wall;cy++)for(const w of LocationGeometry.cell(4,cx,cy).blocks){const x=w.x-14,y=w.y+w.h*.5,tx=w.x+w.w+14;if(tx-x>=145||!LocationGeometry.firstBlock(4,x,y,tx-x,0,0)||LocationGeometry.blocked(4,x,y,11)||LocationGeometry.blocked(4,tx,y,12))continue;wall={x,y,tx};break;}if(!wall)throw Error('no covered point');Object.assign(qaE,{x:wall.x,y:wall.y});p.x=wall.tx;p.y=wall.y;}
}
function qaGeo(){const q=qaE.lateChain;return q?JSON.stringify([q.a,q.b,q.x,q.y]):null;}
function qaStartChain(dt){for(let i=0;i<6&&!qaE.lateWarn;i++)qaTick(dt);if(!qaE.lateWarn||!qaE.lateChain)throw Error('native chain warning missing');while(OrdinaryAim.tracking(qaE.lateWarn))qaTick(dt);}
function qaChainCounter(dt,mode){const q=qaE.lateChain,geo=qaGeo(),remain=qaE.lateWarn,origin={x:p.x,y:p.y},speed=p.speed,visible=visibleCombatBody(qaE);let x=origin.x,y=origin.y;
 if(mode==='enter-line'){x=q.x;y=q.y;}else if(mode==='endpoint-walk'){x=origin.x;y=q.b.y+16;}else if(mode==='dash-cross'){while(qaE.lateWarn>0)qaTick(dt);mx=1;my=0;p.dx=1;p.dy=0;dash();x=q.x+36;y=q.y;}
 let steps=0;while(qaE.lateWarn>0||qaE.lateChain?.life>0){if(mode==='endpoint-walk'&&Math.abs(p.y-y)<.02)x=q.x+18;qaWalk(x,y,dt);if(qaE.lateChain&&qaGeo()!==geo)throw Error('chain drift');if(++steps>250)throw Error('timing loop');}
 return {mode,remain,speed,visible,geo:JSON.parse(geo),origin,end:{x:p.x,y:p.y},hits:qaHits,defended:qaDefended,steps};}
`);
const rows=[];
for(const hz of [22,60]){const dt=1/hz;
 for(const h of [0,2])for(const tier of [0,1])for(const phase of [1,2,3])for(const mode of ['stand','outside','retreat','dash']){const pre=r(`qaGuardian(${h},${tier},${phase},${JSON.stringify(mode)},false)`);r(`qaTick(${dt})`);const q={hz,id:'guardian',h,tier,phase,mode,...pre,after:r('dist(p,qaE)'),hits:r('qaHits'),defended:r('qaDefended')};rows.push(q);A(q.visible);if(mode==='stand'){A(q.hits.some(x=>x.kind==='contact'&&x.big&&x.visible));A(q.hits.every(x=>x.actualEnemyDistance<27&&!x.lineToHitBlocked));}else A.equal(q.hits.length,0,'legal current-distance counter '+[hz,h,tier,phase,mode]);}
 for(const h of [0,2])for(const mode of ['stand-before','enter-line','endpoint-walk','dash-cross']){
  r(`qaChain(${h});qaStartChain(${dt})`);const geo=r('JSON.parse(qaGeo())'),calls=JSON.parse(a.capture(()=>r('LateSpecies.drawWarning(qaE)'))); // native renderer capsule trace
  A(calls.some(z=>z[0]==='arc'&&z[3]===9));const q=r(`qaChainCounter(${dt},${JSON.stringify(mode)})`);rows.push({hz,id:47,h,renderedCapsule:true,...q});
  const chainHits=q.hits.filter(x=>x.kind==='fortress-chain');A(chainHits.every(x=>x.chainDistance<=9+1e-8&&!x.lineToHitBlocked));if(mode==='enter-line')A.equal(chainHits.length,1);else A.equal(chainHits.length,0,'legal marked chain counter '+[hz,h,mode]);
 }
 r(`qaChain(0,true);qaTick(${dt})`);A.equal(r('qaE.lateWarn||0'),0);rows.push({hz,id:47,mode:'covered-before-warning',hits:r('qaHits')});
}
fs.writeFileSync(out,JSON.stringify(rows,null,2));console.log('PASS '+rows.length+' native Fortress Guardian contact and ordinary chain cases');
